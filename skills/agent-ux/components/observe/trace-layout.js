// Layout math of <vg-trace>: tree order, time to x, zoom window, lanes, totals. DOM-free.
import { niceTimeStep, clamp } from './_util.js';

/** [start, end] of a trace in ms from its start. An empty trace is one second long so scales never divide by zero. */
export function traceBounds(trace) {
  const spans = trace?.spans || [];
  if (!spans.length) return { start: 0, end: 1000 };
  const start = Math.min(...spans.map((s) => s.startMs));
  const end = Math.max(...spans.map((s) => s.endMs ?? s.startMs));
  return { start, end: end > start ? end : start + 1 };
}

/** Children by parent id, each list in start order. A span whose parent is missing is treated as a root. */
export function childrenOf(spans) {
  const ids = new Set(spans.map((s) => s.id));
  const by = new Map();
  for (const s of spans) {
    const p = s.parentId != null && ids.has(s.parentId) && s.parentId !== s.id ? s.parentId : null;
    if (!by.has(p)) by.set(p, []);
    by.get(p).push(s);
  }
  for (const list of by.values()) list.sort((a, b) => a.startMs - b.startMs || (a.endMs ?? 0) - (b.endMs ?? 0));
  return by;
}

/**
 * The rows of the waterfall in display order, skipping the descendants of collapsed spans.
 * -> [{ span, depth, hasChildren, expanded, parentId, pos, size }]   (pos/size feed aria-posinset/aria-setsize)
 */
export function buildRows(spans, collapsed = new Set()) {
  const by = childrenOf(spans || []);
  const rows = [];
  const seen = new Set();
  const walk = (parentId, depth) => {
    const kids = by.get(parentId) || [];
    kids.forEach((span, i) => {
      if (seen.has(span.id)) return; // a cycle in bad data must not hang the page
      seen.add(span.id);
      const hasChildren = (by.get(span.id) || []).length > 0;
      const expanded = hasChildren && !collapsed.has(span.id);
      rows.push({ span, depth, hasChildren, expanded, parentId, pos: i + 1, size: kids.length });
      if (expanded) walk(span.id, depth + 1);
    });
  };
  walk(null, 0);
  return rows;
}

/** Time (ms) to x in a box `width` wide showing the window `win`. */
export function timeToX(ms, win, width) {
  return ((ms - win.start) / (win.end - win.start)) * width;
}
/** The inverse of timeToX. */
export function xToTime(x, win, width) {
  return win.start + (x / width) * (win.end - win.start);
}

/**
 * The box of a span inside the window: x and w in the same unit as `width` (pass 100 for percent).
 * Spans outside the window are not visible; spans cut by an edge say which; no span is thinner than minW.
 */
export function spanBox(span, win, width, minW = 0.4) {
  const end = span.endMs ?? span.startMs;
  if (end < win.start || span.startMs > win.end) return { x: 0, w: 0, visible: false, cutLeft: false, cutRight: false };
  const x0 = clamp(timeToX(span.startMs, win, width), 0, width);
  const x1 = clamp(timeToX(end, win, width), 0, width);
  const w = Math.max(minW, x1 - x0);
  return { x: Math.min(x0, width - w), w, visible: true, cutLeft: span.startMs < win.start, cutRight: end > win.end };
}

/** Keep a window inside the bounds and at least minSpan long. */
export function clampWindow(win, bounds, minSpan = 50) {
  const full = bounds.end - bounds.start;
  const len = clamp(win.end - win.start, Math.min(minSpan, full), full);
  const start = clamp(win.start, bounds.start, bounds.end - len);
  return { start, end: start + len };
}

/** Zoom by `factor` (2 = twice closer, 0.5 = twice further) keeping `anchorMs` at the same place on screen. */
export function zoomWindow(win, factor, anchorMs, bounds, minSpan = 50) {
  const len = win.end - win.start;
  const anchor = anchorMs ?? win.start + len / 2;
  const ratio = (anchor - win.start) / len;
  const next = len / factor;
  return clampWindow({ start: anchor - ratio * next, end: anchor + (1 - ratio) * next }, bounds, minSpan);
}

/** Slide the window by a share of its own length (0.25 = a quarter to the right). */
export function panWindow(win, share, bounds) {
  const d = (win.end - win.start) * share;
  return clampWindow({ start: win.start + d, end: win.end + d }, bounds);
}

export const isFullWindow = (win, bounds) => win.start <= bounds.start && win.end >= bounds.end;

/** Tick values (ms) for the window, on round durations. */
export function timeTicks(win, target = 5) {
  const step = niceTimeStep((win.end - win.start) / target);
  const out = [];
  for (let t = Math.ceil(win.start / step - 1e-9) * step; t <= win.end + 1e-6; t += step) out.push(t + 0); // + 0 turns -0 into 0
  return out;
}

/**
 * Pack spans into the fewest lanes where no two spans of a lane overlap (first fit, in start order).
 * Used by the minimap, which has no room for one row per span. -> { lane: Map<id, n>, count }
 */
export function assignLanes(spans) {
  const sorted = [...spans].sort((a, b) => a.startMs - b.startMs || (a.endMs ?? 0) - (b.endMs ?? 0));
  const ends = [];
  const lane = new Map();
  for (const s of sorted) {
    let i = ends.findIndex((e) => e <= s.startMs);
    if (i === -1) i = ends.length;
    ends[i] = Math.max(s.endMs ?? s.startMs, s.startMs);
    lane.set(s.id, i);
  }
  return { lane, count: ends.length };
}

/** Total length covered by a set of intervals, counting overlaps once. */
export function unionMs(intervals) {
  const list = intervals.map(([a, b]) => [a, Math.max(a, b)]).sort((x, y) => x[0] - y[0]);
  let total = 0;
  let cur = null;
  for (const [a, b] of list) {
    if (!cur) cur = [a, b];
    else if (a <= cur[1]) cur[1] = Math.max(cur[1], b);
    else {
      total += cur[1] - cur[0];
      cur = [a, b];
    }
  }
  if (cur) total += cur[1] - cur[0];
  return total;
}

/**
 * What a trace adds up to. Waiting time is the union of the wait spans: the run was not working then,
 * a person was. -> { durationMs, waitMs, activeMs, tokens: { in, out }, cost, failed, retried, spans }
 */
export function traceTotals(trace) {
  const spans = trace?.spans || [];
  const b = traceBounds(trace);
  const waitMs = unionMs(spans.filter((s) => s.kind === 'wait').map((s) => [s.startMs, s.endMs ?? s.startMs]));
  const leaf = spans.filter((s) => s.kind === 'model' || s.kind === 'tool');
  const tokens = { in: 0, out: 0 };
  let cost = 0;
  for (const s of leaf) {
    tokens.in += s.tokens?.in || 0;
    tokens.out += s.tokens?.out || 0;
    cost += s.cost || 0;
  }
  if (!leaf.some((s) => s.cost)) cost = spans.find((s) => s.kind === 'run')?.cost || 0;
  const durationMs = spans.length ? b.end - b.start : 0;
  return {
    durationMs, waitMs, activeMs: Math.max(0, durationMs - waitMs), tokens, cost,
    failed: spans.filter((s) => s.status === 'failed' && s.kind !== 'run' && s.kind !== 'step').length,
    retried: spans.filter((s) => s.status === 'retried').length,
    spans: spans.length,
  };
}

/** Tokens and cost of every span including its descendants: Map<id, { in, out, cost }>. */
export function rollup(spans) {
  const by = childrenOf(spans || []);
  const out = new Map();
  const visit = (s, trail) => {
    if (out.has(s.id)) return out.get(s.id);
    const acc = { in: s.tokens?.in || 0, out: s.tokens?.out || 0, cost: 0 };
    const kids = (by.get(s.id) || []).filter((k) => !trail.has(k.id));
    let kidCost = 0;
    for (const k of kids) {
      const r = visit(k, new Set([...trail, s.id]));
      acc.in += r.in;
      acc.out += r.out;
      kidCost += r.cost;
    }
    // A parent that states its own cost and has costed children is a total, not an extra.
    acc.cost = kids.length && kidCost > 0 ? kidCost : s.cost || 0;
    out.set(s.id, acc);
    return acc;
  };
  for (const s of spans || []) visit(s, new Set());
  return out;
}

/** Next row to focus for a key in a treegrid. Returns { index } to move, { toggle: id } to expand/collapse, or null. */
export function treeKey(rows, index, key) {
  const row = rows[index];
  if (!row) return null;
  switch (key) {
    case 'ArrowDown': return index < rows.length - 1 ? { index: index + 1 } : null;
    case 'ArrowUp': return index > 0 ? { index: index - 1 } : null;
    case 'Home': return { index: 0 };
    case 'End': return { index: rows.length - 1 };
    case 'ArrowRight':
      if (row.hasChildren && !row.expanded) return { toggle: row.span.id };
      if (row.hasChildren && index < rows.length - 1) return { index: index + 1 };
      return null;
    case 'ArrowLeft': {
      if (row.hasChildren && row.expanded) return { toggle: row.span.id };
      const p = rows.findIndex((r) => r.span.id === row.parentId);
      return p >= 0 ? { index: p } : null;
    }
    default: return null;
  }
}

/* ---------- waits, compressed ----------
 * A run that waited two minutes for a person and worked for forty seconds draws its work as hairlines
 * if the axis is to scale. Compressing draws each wait as a short break of fixed length instead, and
 * says so on the axis. Everything is still positioned through one function, v(t): "drawn time".
 */

/** The intervals during which the run waited for a person, merged and in order: [{ start, end, ms }] */
export function waitGaps(spans) {
  const iv = (spans || []).filter((s) => s.kind === 'wait').map((s) => [s.startMs, s.endMs ?? s.startMs]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [a, b] of iv) {
    const last = out[out.length - 1];
    if (last && a <= last.end) last.end = Math.max(last.end, b);
    else out.push({ start: a, end: b });
  }
  return out.map((g) => ({ ...g, ms: g.end - g.start }));
}

/** Should waits be compressed when nobody chose? Yes when they are at least half of the run. */
export function waitsDominate(spans, bounds, share = 0.5) {
  const total = bounds.end - bounds.start;
  const wait = waitGaps(spans).reduce((s, g) => s + g.ms, 0);
  return total > 0 && wait / total >= share;
}

/**
 * A map from run time to drawn time in which every gap longer than gapMs takes exactly gapMs.
 * -> { v(t), gaps: [{ start, end, ms, drawn }], savedMs, compressed }
 * With no gaps (or gapMs null) v is the identity.
 */
export function compressTime(gaps, gapMs) {
  const list = (gapMs == null ? [] : gaps || []).filter((g) => g.ms > gapMs).map((g) => ({ ...g, drawn: gapMs }));
  const v = (t) => {
    let cut = 0;
    for (const g of list) {
      if (t <= g.start) break;
      cut += t >= g.end ? g.ms - g.drawn : (t - g.start) * (1 - g.drawn / g.ms);
    }
    return t - cut;
  };
  return { v, gaps: list, savedMs: list.reduce((s, g) => s + g.ms - g.drawn, 0), compressed: list.length > 0 };
}

/** The length each compressed wait is drawn at: a fixed share of the working time in view. */
export function gapLength(spans, bounds, share = 0.07) {
  const gaps = waitGaps(spans);
  const active = Math.max(1, bounds.end - bounds.start - gaps.reduce((s, g) => s + g.ms, 0));
  return Math.max(1, Math.round(active * share));
}

/** Tick times for a compressed axis: steps sized for the working time, none inside a break. */
export function compressedTicks(win, map, target = 5) {
  const drawn = map.v(win.end) - map.v(win.start);
  const step = niceTimeStep(drawn / target);
  const out = [];
  for (let t = Math.ceil(win.start / step - 1e-9) * step; t <= win.end + 1e-6; t += step) {
    if (!map.gaps.some((g) => t > g.start && t < g.end)) out.push(t + 0);
  }
  return out;
}
