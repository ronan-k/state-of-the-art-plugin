// <vg-trace> — one run, dissected: nested spans (run → step → model call / tool call) on a time axis.
// What an agent trace has that a server trace does not is the time the run stood still for a person;
// those spans are hatched and named "waiting for you", and the summary says how much of the run they were.
// The rows are a treegrid: arrows move and fold, Enter selects, and every figure is text in a cell.
import { define, html, css, announce } from '../core/element.js';
import { tierLabel, tierName } from '../agent/_tiers.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, tipNode, valueTree, fmtCost, clock, fmtMs, fmtMsAxis, fmtTokens, fmtCount } from './_base.js';
import { plural, pct, argChanges } from './_util.js';
import { traceBounds, buildRows, spanBox, zoomWindow, panWindow, isFullWindow, clampWindow, timeTicks, timeToX, traceTotals, rollup, treeKey, waitGaps, waitsDominate, compressTime, gapLength, compressedTicks } from './trace-layout.js';

const KIND = { run: 'Run', step: 'Step', model: 'Model call', tool: 'Tool call', wait: 'Waiting for you' };
const STATUS = {
  ok: { label: 'Done', s: 'ok', icon: 'circle-check' },
  failed: { label: 'Failed', s: 'failed', icon: 'circle-x', mark: 'failed' },
  retried: { label: 'Failed, then retried', s: 'warn', icon: 'refresh', mark: 'retried' },
  cancelled: { label: 'Refused', s: 'queued', icon: 'x', mark: 'refused' },
  skipped: { label: 'Skipped', s: 'queued', icon: 'minus', mark: 'skipped' },
  stopped: { label: 'Stopped', s: 'queued', icon: 'stop', mark: 'stopped' },
  running: { label: 'Running', s: 'running', icon: 'circle-dot' },
};
const statusOf = (s) => {
  const st = STATUS[s.status] || STATUS.ok;
  if (s.kind === 'wait' && s.status === 'cancelled' && s.attrs?.decision === 'expired') return { ...st, label: 'Expired', mark: 'expired' };
  if (s.kind === 'wait' && s.status === 'ok') return { ...st, label: 'Answered' };
  return st;
};
const ROW_H = 28;

/** Axis labels: "40 s", "2 min", "2 min 20 s" (never "2.3 min", which nobody reads as 2:20). */
const tickLabel = (ms) => {
  if (ms < 60_000 || ms % 60_000 === 0) return fmtMsAxis(ms);
  const sec = Math.round(ms / 1000);
  return sec % 60 ? `${Math.floor(sec / 60)} min ${sec % 60} s` : `${sec / 60} min`;
};

/** A call that was attempted is on the record: its tier is told in the past ("Needed approval"). */
const ranAlready = (s) => s.kind === 'tool' && s.status !== 'cancelled' && s.status !== 'skipped';

export class VgTrace extends VgObserveElement {
  static props = {
    /** { id, startedAt, goal?, spans: [{ id, parentId, kind: 'run'|'step'|'model'|'tool'|'wait', name, label, tier?, startMs, endMs, status, tokens?: { in, out }, cost?, error?, attrs? }] } */
    trace: Object,
    /** Id of the selected span */
    selected: String,
    /** Currency of span costs */
    currency: { type: String, default: 'EUR' },
    /** How waits are drawn: 'auto' (short breaks when waiting is at least half of the run), 'compress' or 'scale' */
    waits: { type: String, default: 'auto' },
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .head { align-items: flex-start; }
    .head .grow { display: grid; gap: var(--vg-s-2); }
    .goal { font: 600 var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; }
    .idline { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr); }
    .grid { --name-w: clamp(220px, 30%, 360px); min-width: 0; }
    .row, .hrow { display: grid; grid-template-columns: var(--name-w) minmax(0, 1fr) 84px 78px 88px; align-items: center; }
    .hrow { border-bottom: var(--vg-border); background: var(--vg-surface); }
    .hrow > div { padding: var(--vg-s-3) var(--vg-s-4); }
    .hrow > .c-num { padding: var(--vg-s-3) var(--vg-s-4) var(--vg-s-3) 0; letter-spacing: 0; }
    .hrow .c-name { padding-left: var(--vg-s-6); }
    .hrow .c-time { padding: var(--vg-s-3) 0 0; align-self: end; }
    .row { height: ${ROW_H}px; cursor: pointer; border-radius: 0; gap: 0; } /* gap: the shared .row utility sets one */
    .row:hover { background: var(--vg-surface-2); }
    .row[aria-selected="true"] { background: var(--vg-ink-soft); }
    .row:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .c-name { display: flex; align-items: center; gap: var(--vg-s-2); min-width: 0; padding: 0 var(--vg-s-4) 0 var(--vg-s-5); font-size: var(--vg-text-sm); }
    .c-name .txt { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .row[data-kind="run"] .txt, .row[data-kind="step"] .txt { font-weight: 550; }
    .row[data-kind="model"] .txt { color: var(--vg-fg-2); }
    .tw { flex: none; width: 20px; height: 24px; display: inline-flex; align-items: center; justify-content: center; border: 0; background: none; padding: 0; color: var(--vg-fg-3); cursor: pointer; border-radius: var(--vg-radius-sm); }
    .tw:hover { color: var(--vg-fg); background: var(--vg-surface-2); }
    .tw svg { transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    .row[aria-expanded="true"] .tw svg { transform: rotate(90deg); }
    .sp { flex: none; width: 20px; }
    .flip svg { transform: rotate(180deg); }
    .sw { flex: none; width: 10px; height: 10px; margin-right: var(--vg-s-2); display: block; }
    .row .c-time { height: ${ROW_H}px; min-width: 0; }
    .row .c-time svg { display: block; width: 100%; height: ${ROW_H}px; overflow: visible; }
    .c-num { text-align: right; padding: 0 var(--vg-s-4); font-size: var(--vg-text-xs); font-variant-numeric: tabular-nums; color: var(--vg-fg-2); white-space: nowrap; }
    .c-num:last-child { padding-right: var(--vg-s-6); }
    .hrow .c-num { text-align: right; }

    /* Marks. Kind is colour AND shape; a tool call takes the colour of its risk tier. */
    .b-run { fill: var(--vg-fg-3); }
    .b-step { fill: var(--vg-surface-2); stroke: var(--vg-line-strong); stroke-width: 1; }
    .b-model { fill: var(--vg-ink); }
    .b-tool { fill: var(--vg-read); }
    .b-tool[data-tier="write"] { fill: var(--vg-write); }
    .b-tool[data-tier="costly"] { fill: var(--vg-costly); }
    /* Waiting is neither the agent nor a tool: a neutral hatch, the only hatched mark, so it cannot be
       taken for the orange of a call that needs approval in any theme. */
    .b-wait { fill: url(#vg-trace-hatch); stroke: var(--vg-fg-2); stroke-width: 1; }
    .hatch-bg { fill: var(--vg-surface-2); }
    .hatch-line { stroke: var(--vg-fg-2); stroke-width: 1.5; }
    .brk { fill: var(--vg-surface-2); }
    .brk-mark { fill: none; stroke: var(--vg-fg-2); stroke-width: 1.4; stroke-linecap: round; }
    .axnote { display: block; font-size: var(--vg-text-2xs); color: var(--vg-fg-3); padding-bottom: var(--vg-s-2); overflow-wrap: anywhere; }
    .tools .btn[aria-pressed="true"] { background: var(--vg-ink-soft); border-color: var(--vg-ink); color: var(--vg-ink); }
    .axnote svg { display: inline-block; vertical-align: -2px; margin-right: var(--vg-s-1); }
    [data-status="retried"] > rect.bar, [data-status="cancelled"] > rect.bar, [data-status="skipped"] > rect.bar { fill-opacity: 0.25; stroke: currentColor; stroke-width: 1; stroke-dasharray: 3 2; }
    [data-status="failed"] > rect.bar { stroke: var(--vg-fail); stroke-width: 2; }
    g.span { color: var(--vg-fg-2); }
    g.span[data-status="failed"] { color: var(--vg-fail); }
    g.span[data-status="retried"] { color: var(--vg-warn); }
    .glyph { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    svg text.mk { fill: currentColor; font-weight: 600; }
    svg text.wl { fill: var(--vg-fg); font-weight: 600; }
    .brush { fill: color-mix(in oklab, var(--vg-fg) 10%, transparent); stroke: var(--vg-fg); stroke-width: 1; }
    .mini { display: block; width: 100%; height: 14px; overflow: visible; margin-bottom: var(--vg-s-2); }
    .ticks { display: block; width: 100%; height: 14px; overflow: visible; }

    .legend { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); padding: var(--vg-s-4) var(--vg-s-6); border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .legend span { display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    .legend .kbd { margin-left: auto; color: var(--vg-fg-3); }

    /* Detail */
    .detail { border-top: var(--vg-border); padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); display: grid; gap: var(--vg-s-5); align-content: start; min-width: 0; }
    .detail header { display: flex; align-items: flex-start; gap: var(--vg-s-4); }
    .detail h4 { font-size: var(--vg-text-md); font-weight: 600; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .detail .meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-4); margin-top: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .facts { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: var(--vg-s-1) var(--vg-s-5); font-size: var(--vg-text-sm); margin: 0; }
    .facts dt { color: var(--vg-fg-3); }
    .facts dd { font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
    .waitnote { padding: var(--vg-s-4) var(--vg-s-5); background: var(--vg-warn-soft); border-left: 3px solid var(--vg-warn); border-radius: var(--vg-radius-sm); font-size: var(--vg-text-sm); }
    .err { padding: var(--vg-s-4) var(--vg-s-5); background: var(--vg-fail-soft); border-left: 3px solid var(--vg-fail); border-radius: var(--vg-radius-sm); font-size: var(--vg-text-sm); display: flex; gap: var(--vg-s-3); }
    .err svg { color: var(--vg-fail); margin-top: 2px; }
    .sec h5 { margin: 0 0 var(--vg-s-3); }
    .chg { display: grid; gap: var(--vg-s-2); font-size: var(--vg-text-xs); }
    .chg del { color: var(--vg-fg-2); }
    .chg ins { text-decoration: none; font-weight: 600; }
    .tries { display: grid; gap: var(--vg-s-2); }
    .tries .btn { justify-content: flex-start; height: auto; min-height: var(--vg-control-h-sm); padding: var(--vg-s-2) var(--vg-s-4); white-space: normal; text-align: left; font-weight: 500; }
    .hint { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }

    @container (min-width: 1180px) {
      .layout[data-detail] { grid-template-columns: minmax(0, 1fr) 320px; }
      .layout[data-detail] .detail { border-top: 0; border-left: var(--vg-border); }
    }
    @container (max-width: 700px) {
      .grid { --name-w: 210px; }
      .row, .hrow { grid-template-columns: var(--name-w) minmax(0, 1fr) 88px; }
      .c-tok, .c-cost { display: none; }
      .c-dur { padding-right: var(--vg-s-5); }
    }
    @container (max-width: 460px) {
      .grid { --name-w: 128px; }
      .row, .hrow { grid-template-columns: var(--name-w) minmax(0, 1fr) 80px; }
      .sw { margin-right: 0; }
      .head, .detail, .legend { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .hrow .c-name { padding-left: var(--vg-s-5); }
      .c-name { padding-left: var(--vg-s-3); font-size: var(--vg-text-xs); }
      .c-num { padding: 0 var(--vg-s-3); }
      .wl, .mk { display: none; }
      .legend .kbd { display: none; }
    }
  `];

  changed(name) {
    if (name === 'trace') {
      this._win = null;
      this._collapsed = new Set();
      this._focusId = null;
      this._waits = null;
    }
    if (name === 'waits') this._waits = null;
  }

  get bounds() { return traceBounds(this.trace); }
  get win() { return this._win || this.bounds; }
  /** Are waits drawn as short breaks right now? */
  get compressing() {
    const mode = this._waits || this.waits;
    const spans = this.trace?.spans || [];
    return mode === 'compress' ? waitGaps(spans).length > 0 : mode === 'scale' ? false : waitsDominate(spans, this.bounds);
  }
  /** Run time -> drawn time. The identity unless waits are compressed. */
  get timeMap() {
    const spans = this.trace?.spans || [];
    return compressTime(waitGaps(spans), this.compressing ? gapLength(spans, this.bounds) : null);
  }
  get rows() { return buildRows(this.trace?.spans || [], this._collapsed || new Set()); }
  spanById(id) { return (this.trace?.spans || []).find((s) => s.id === id) || null; }

  /* ---------- drawing ---------- */

  swatch(s) {
    const cls = `b-${s.kind}`;
    if (s.kind === 'run') return html`<svg class="sw" viewBox="0 0 10 10" aria-hidden="true"><rect class="${cls}" x="0" y="3.5" width="10" height="3"/></svg>`;
    return html`<svg class="sw" viewBox="0 0 10 10" aria-hidden="true"><rect class="${cls}" data-tier="${s.tier || ''}" x="0.5" y="0.5" width="9" height="9" rx="1"/></svg>`;
  }

  bar(s, ticks, trackPx) {
    const T = this._map;
    const box = spanBox({ startMs: T.v(s.startMs), endMs: T.v(s.endMs ?? s.startMs) }, this._vwin, 100, 0.4);
    const st = statusOf(s);
    const h = s.kind === 'run' ? 4 : s.kind === 'step' ? 10 : 14;
    const y = (ROW_H - h) / 2;
    const end = box.x + box.w;
    const dur = fmtMs((s.endMs ?? s.startMs) - s.startMs);
    const label = s.kind === 'wait' ? `waiting for you · ${dur}` : st.mark || '';
    const glyph = st.mark === 'failed' ? 'M2 2l8 8M10 2l-8 8' : st.mark === 'retried' ? 'M10 6a4 4 0 11-1.2-2.8M10 1.5v2.7H7.3' : '';
    // The label goes where it fits: after the bar, else before it, else nowhere (the row already names it).
    const need = label.length * 6.4 + (glyph ? 22 : 6) + 6;
    const after = ((100 - end) / 100) * trackPx >= need;
    const fits = after || (box.x / 100) * trackPx >= need;
    return html`<svg aria-hidden="true">
      ${this._breaks.map((b) => html`<rect class="brk" x="${b.x.toFixed(3)}%" y="0" width="${b.w.toFixed(3)}%" height="${ROW_H}"/>`)}
      ${ticks.map((t) => html`<line class="gridline" x1="${t.toFixed(3)}%" x2="${t.toFixed(3)}%" y1="0" y2="${ROW_H}"/>`)}
      ${box.visible
        ? html`<g class="span" data-status="${s.status}" data-tip-anchor>
            <rect class="bar b-${s.kind}" data-tier="${s.tier || ''}" x="${box.x.toFixed(3)}%" y="${y}" width="${box.w.toFixed(3)}%" height="${h}" rx="${s.kind === 'run' ? 0 : 2}"/>
            ${glyph && fits ? html`<svg x="${(after ? end : box.x).toFixed(3)}%" y="${ROW_H / 2 - 6}" width="12" height="12" overflow="visible"><path class="glyph" transform="translate(${after ? 5 : -17}, 0)" d="${glyph}"/></svg>` : ''}
            ${label && fits
              ? html`<text class="${s.kind === 'wait' ? 'wl' : 'mk'}" x="${(after ? end : box.x).toFixed(3)}%" dx="${after ? (glyph ? 22 : 6) : glyph ? -22 : -6}" y="${ROW_H / 2 + 4}" text-anchor="${after ? 'start' : 'end'}">${label}</text>`
              : ''}
          </g>`
        : ''}
    </svg>`;
  }

  tipText(s, roll) {
    const win = s.endMs - s.startMs;
    const lines = [`${KIND[s.kind] || s.kind}: ${s.label}`, `${fmtMsAxis(s.startMs)} → ${fmtMsAxis(s.endMs)} · ${fmtMs(win)}`];
    const r = roll.get(s.id);
    if (r && (r.in || r.out)) lines.push(`${fmtTokens(r.in)} tokens in, ${fmtTokens(r.out)} out`);
    if (r && r.cost) lines.push(fmtCost(r.cost, this.currency));
    const st = statusOf(s);
    if (s.status !== 'ok') lines.push(st.label + (s.error ? `: ${s.error}` : ''));
    return lines.join('\n');
  }

  render() {
    const trace = this.trace;
    const spans = trace?.spans || [];
    if (!spans.length) {
      return html`<section class="panel" aria-label="Run trace"><p class="empty"><strong>No trace to show</strong>A trace appears once a run has recorded at least one span.</p></section>${tipNode()}`;
    }
    const totals = traceTotals(trace);
    const roll = rollup(spans);
    const rows = this.rows;
    const win = this.win;
    const bounds = this.bounds;
    const full = isFullWindow(win, bounds);
    // The time column in pixels: the same widths as .row in the styles above.
    const paneW = this.hostWidth - (this.hostWidth >= 1180 && this.selected ? 320 : 0);
    const others = this.hostWidth <= 460 ? 202 : this.hostWidth <= 700 ? 282 : Math.min(360, Math.max(220, paneW * 0.3)) + 250;
    const trackPx = Math.max(120, paneW - others);
    const T = (this._map = this.timeMap);
    const vwin = (this._vwin = { start: T.v(win.start), end: T.v(win.end) });
    const vbounds = { start: T.v(bounds.start), end: T.v(bounds.end) };
    const want = Math.max(2, Math.min(6, Math.floor(trackPx / 90)));
    // On a compressed axis the labels are still run time, so they are not evenly spaced: keep those with room.
    let lastX = -Infinity;
    const tickMs = (T.compressed ? compressedTicks(win, T, want) : timeTicks(win, want)).filter((t) => {
      const x = (timeToX(T.v(t), vwin, 100) / 100) * trackPx;
      if (x - lastX < 64) return false;
      // ...and those that do not sit on a break mark
      if (T.gaps.some((g) => Math.abs((timeToX(T.v((g.start + g.end) / 2), vwin, 100) / 100) * trackPx - x) < 30)) return false;
      lastX = x;
      return true;
    });
    // Too narrow for any of them: say at least where the axis starts, and where it ends if there is room.
    if (!tickMs.length) {
      const near = (g) => ((100 - timeToX(T.v((g.start + g.end) / 2), vwin, 100)) / 100) * trackPx < 70;
      const nearStart = (g) => (timeToX(T.v((g.start + g.end) / 2), vwin, 100) / 100) * trackPx < 24;
      tickMs.push(...(T.gaps.some(nearStart) ? [] : [win.start]), ...(T.gaps.some(near) ? [] : [win.end]));
    }
    const ticks = tickMs.map((t) => timeToX(T.v(t), vwin, 100));
    const breaks = (this._breaks = T.gaps
      .map((g) => ({ ...g, ...spanBox({ startMs: T.v(g.start), endMs: T.v(g.end) }, vwin, 100, 0) }))
      .filter((b) => b.visible && b.w > 0));
    const gapsAll = waitGaps(spans);
    const focusId = rows.some((r) => r.span.id === this._focusId) ? this._focusId : rows.some((r) => r.span.id === this.selected) ? this.selected : rows[0].span.id;
    const sel = this.selected ? this.spanById(this.selected) : null;
    const root = spans.find((s) => s.kind === 'run') || spans[0];
    const leaves = spans.filter((s) => s.kind === 'model' || s.kind === 'tool' || s.kind === 'wait');
    const waitShare = pct(totals.waitMs, totals.durationMs);

    return html`
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
        <pattern id="vg-trace-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect class="hatch-bg" width="6" height="6"/><line class="hatch-line" x1="0" y1="0" x2="0" y2="6"/>
        </pattern>
      </defs></svg>
      <section class="panel" aria-label="Run trace">
        <header class="head">
          <div class="grow">
            <h3 class="goal">${trace.goal || root.label}</h3>
            <p class="lead">
              <strong>${fmtMs(totals.durationMs)}</strong> from start to end: <strong>${fmtMs(totals.activeMs)}</strong> of work${totals.waitMs
                ? html` and <strong>${fmtMs(totals.waitMs)}</strong> waiting for you (${waitShare}%)`
                : ', no waiting'}.
              ${totals.tokens.in ? html`${fmtTokens(totals.tokens.in)} tokens in, ${fmtTokens(totals.tokens.out)} out.` : ''}
              ${totals.cost ? html`${fmtCost(totals.cost, this.currency)}.` : ''}
              ${totals.failed ? html`${plural(totals.failed, 'call')} failed.` : ''}
              ${totals.retried ? html`${plural(totals.retried, 'call')} retried.` : ''}
            </p>
            <p class="idline"><span class="mono">${trace.id}</span>${trace.startedAt ? html` · started ${clock(trace.startedAt)}` : ''} · ${plural(spans.length, 'span')}</p>
          </div>
          <div class="tools" role="group" aria-label="Time axis">
            ${gapsAll.length
              ? html`<button class="btn btn-sm" data-click="onTraceWaits" aria-pressed="${T.compressed ? 'true' : 'false'}" title="Draw each wait as a short break, so the agent's own work gets the width">${icon('clock', 14)} Cut waits short</button>`
              : ''}
            <button class="btn btn-sm btn-icon flip" data-click="onTracePanLeft" aria-label="Earlier" ${full || win.start <= bounds.start ? 'disabled' : ''}>${icon('chevron-right', 14)}</button>
            <button class="btn btn-sm btn-icon" data-click="onTraceZoomOut" aria-label="Zoom out" ${full ? 'disabled' : ''}>${icon('minus', 14)}</button>
            <button class="btn btn-sm btn-icon" data-click="onTraceZoomIn" aria-label="Zoom in">${icon('plus', 14)}</button>
            <button class="btn btn-sm btn-icon" data-click="onTracePanRight" aria-label="Later" ${full || win.end >= bounds.end ? 'disabled' : ''}>${icon('chevron-right', 14)}</button>
            <button class="btn btn-sm" data-click="onTraceZoomReset" ${full ? 'disabled' : ''}>Whole run</button>
          </div>
        </header>

        <div class="layout" ${sel ? html`data-detail` : ''}>
          <div class="grid" role="treegrid" aria-label="Spans of this run. Arrow keys move and fold, Enter selects." aria-rowcount="${rows.length + 1}" data-keydown="onGridKeydown">
            <div class="hrow" role="row">
              <div class="c-name caps" role="columnheader">Span</div>
              <div class="c-time" role="columnheader">
                <span class="sr-only">Timeline, ${fmtMsAxis(win.start)} to ${fmtMsAxis(win.end)}${T.compressed ? `. Not to scale: ${plural(T.gaps.length, 'wait')} drawn as short breaks.` : ''}</span>
                <svg class="mini" aria-hidden="true">
                  ${leaves.map((s) => {
                    const b = spanBox({ startMs: T.v(s.startMs), endMs: T.v(s.endMs ?? s.startMs) }, vbounds, 100, 0.3);
                    return html`<rect class="b-${s.kind}" data-tier="${s.tier || ''}" x="${b.x.toFixed(3)}%" y="2" width="${b.w.toFixed(3)}%" height="10"/>`;
                  })}
                  ${full ? '' : html`<rect class="brush" x="${timeToX(vwin.start, vbounds, 100).toFixed(3)}%" y="0" width="${(timeToX(vwin.end, vbounds, 100) - timeToX(vwin.start, vbounds, 100)).toFixed(3)}%" height="14"/>`}
                </svg>
                <svg class="ticks" aria-hidden="true">
                  ${tickMs.map((t, i) => {
                    const x = ticks[i];
                    return html`<text x="${x.toFixed(3)}%" y="11" text-anchor="${x < 4 ? 'start' : x > 96 ? 'end' : 'middle'}">${tickLabel(t)}</text>`;
                  })}
                  ${breaks.map((b) => html`<svg x="${(b.x + b.w / 2).toFixed(3)}%" y="1" width="1" height="12" overflow="visible"><path class="brk-mark" d="M-4.5 11l3-10M1.5 11l3-10"/></svg>`)}
                </svg>
                ${T.compressed
                  ? html`<span class="axnote"><svg width="12" height="12" viewBox="-6 0 12 12" aria-hidden="true"><path class="brk-mark" d="M-4.5 11l3-10M1.5 11l3-10"/></svg>${plural(T.gaps.length, 'wait')} cut short: ${fmtMs(T.savedMs)} not drawn</span>`
                  : ''}
              </div>
              <div class="c-num c-dur caps" role="columnheader">Took</div>
              <div class="c-num c-tok caps" role="columnheader">Tokens</div>
              <div class="c-num c-cost caps" role="columnheader">Cost</div>
            </div>
            ${rows.map((r) => {
              const s = r.span;
              const st = statusOf(s);
              const ro = roll.get(s.id) || { in: 0, out: 0, cost: 0 };
              return html`<div class="row" role="row" data-key="r-${s.id}" data-id="${s.id}" data-kind="${s.kind}" data-click="onTraceSelect" data-tip-within
                  aria-level="${r.depth + 1}" aria-posinset="${r.pos}" aria-setsize="${r.size}" aria-selected="${s.id === this.selected ? 'true' : 'false'}"
                  ${r.hasChildren ? html`aria-expanded="${r.expanded ? 'true' : 'false'}"` : ''} tabindex="${s.id === focusId ? '0' : '-1'}">
                <div class="c-name" role="gridcell" style="padding-left: calc(var(--vg-s-4) + ${r.depth * (this.hostWidth <= 460 ? 6 : 14)}px)">
                  ${r.hasChildren
                    ? html`<button class="tw" tabindex="-1" data-click="onTraceTwisty" data-id="${s.id}" aria-label="${r.expanded ? 'Collapse' : 'Expand'} ${s.label}">${icon('chevron-right', 12)}</button>`
                    : html`<span class="sp"></span>`}
                  ${this.swatch(s)}
                  <span class="txt" title="${s.label}">${s.label}</span>
                  <span class="sr-only">, ${KIND[s.kind] || s.kind}${s.tier ? `, ${tierLabel(s.tier, { ran: ranAlready(s) })}` : ''}, ${st.label}</span>
                </div>
                <div class="c-time" role="gridcell" data-tip="${this.tipText(s, roll)}">
                  ${this.bar(s, ticks, trackPx)}
                  <span class="sr-only">from ${fmtMsAxis(s.startMs)} to ${fmtMsAxis(s.endMs)}</span>
                </div>
                <div class="c-num c-dur" role="gridcell">${fmtMs(s.endMs - s.startMs)}</div>
                <div class="c-num c-tok" role="gridcell">${ro.in || ro.out ? fmtTokens(ro.in + ro.out) : html`<span aria-label="none">·</span>`}</div>
                <div class="c-num c-cost" role="gridcell">${ro.cost ? fmtCost(ro.cost, this.currency) : html`<span aria-label="none">·</span>`}</div>
              </div>`;
            })}
          </div>
          ${sel ? this.detail(sel, roll) : ''}
        </div>

        <footer class="legend">
          <span><svg class="sw" viewBox="0 0 10 10" aria-hidden="true"><rect class="b-wait" x="0.5" y="0.5" width="9" height="9" rx="1"/></svg>Waiting for you</span>
          <span><svg class="sw" viewBox="0 0 10 10" aria-hidden="true"><rect class="b-model" x="0.5" y="0.5" width="9" height="9" rx="1"/></svg>Model call</span>
          ${['read', 'write', 'costly'].map((t) => html`<span><svg class="sw" viewBox="0 0 10 10" aria-hidden="true"><rect class="b-tool" data-tier="${t}" x="0.5" y="0.5" width="9" height="9" rx="1"/></svg>Tool call · ${tierLabel(t)}</span>`)}
          <span class="kbd">Arrows move and fold · Enter selects · + and − zoom</span>
        </footer>
      </section>
      ${tipNode()}
    `;
  }

  detail(s, roll) {
    const st = statusOf(s);
    const a = s.attrs || {};
    const r = roll.get(s.id) || { in: 0, out: 0, cost: 0 };
    const dur = s.endMs - s.startMs;
    const tries = (this.trace.spans || []).filter((x) => x.parentId === s.parentId && x.kind === s.kind && x.name === s.name && s.kind === 'tool').sort((x, y) => x.startMs - y.startMs);
    const changes = argChanges(a.args, a.argsAfter);
    const decisionText = { approved: 'approved it', approve: 'approved it', edited: 'changed it, then approved', edit: 'changed it, then approved', refused: 'refused it', cancel: 'refused it', expired: 'did not answer in time', go: 'approved the plan' }[a.decision];
    const shown = new Set(['args', 'argsAfter', 'result', 'reason', 'decision', 'by', 'attempt', 'retryOf', 'receiptId', 'stepId', 'approvalId', 'messageId']);
    const rest = Object.fromEntries(Object.entries(a).filter(([k]) => !shown.has(k)));
    return html`
      <aside class="detail" role="region" aria-label="Details of the selected span" data-key="detail">
        <header>
          <div class="grow">
            <p class="caps">${KIND[s.kind] || s.kind}</p>
            <h4>${s.label}</h4>
            <div class="meta">
              <span class="state" data-s="${st.s}">${icon(st.icon, 14)} ${st.label}</span>
              ${s.tier ? html`<span class="tier" data-tier="${tierName(s.tier)}">${tierLabel(s.tier, { ran: ranAlready(s) })}</span>` : ''}
              ${s.kind === 'tool' || s.kind === 'step' ? html`<span class="mono">${s.name}</span>` : ''}
            </div>
          </div>
          <button class="btn btn-ghost btn-sm btn-icon" data-click="onTraceDeselect" aria-label="Close details">${icon('x', 14)}</button>
        </header>

        ${s.kind === 'wait'
          ? html`<p class="waitnote">The run stood still for <strong>${fmtMs(dur)}</strong>${a.by ? html` until ${a.by} ${decisionText || 'answered'}` : decisionText ? html` until someone ${decisionText}` : ''}. The agent was not working during that time.</p>`
          : ''}
        ${s.error ? html`<p class="err" role="note">${icon('alert', 14)}<span>${s.error}</span></p>` : ''}

        <dl class="facts">
          <dt>Started</dt><dd>${fmtMsAxis(s.startMs)} into the run${this.trace.startedAt ? html` <span class="faint">(${clock(this.trace.startedAt + s.startMs)})</span>` : ''}</dd>
          <dt>Took</dt><dd>${fmtMs(dur)}</dd>
          ${r.in || r.out ? html`<dt>Tokens</dt><dd>${fmtCount(r.in)} in, ${fmtCount(r.out)} out</dd>` : ''}
          ${r.cost ? html`<dt>Cost</dt><dd>${fmtCost(r.cost, this.currency)}</dd>` : ''}
          ${a.reason && s.kind !== 'wait' ? html`<dt>Why</dt><dd>${a.reason}</dd>` : ''}
          ${a.receiptId ? html`<dt>Receipt</dt><dd class="mono">${a.receiptId}</dd>` : ''}
          ${a.attempt ? html`<dt>Attempt</dt><dd>${a.attempt}</dd>` : ''}
        </dl>

        ${tries.length > 1
          ? html`<div class="sec"><h5 class="caps">Attempts</h5><div class="tries">
              ${tries.map((t, i) => html`<button class="btn btn-sm" data-click="onTraceAttempt" data-id="${t.id}" aria-pressed="${t.id === s.id ? 'true' : 'false'}">
                ${i + 1}. ${statusOf(t).label} after ${fmtMs(t.endMs - t.startMs)}${t.error ? `: ${t.error}` : ''}</button>`)}
            </div></div>`
          : ''}
        ${a.args !== undefined ? html`<div class="sec"><h5 class="caps">${s.kind === 'wait' ? 'What was asked' : 'Input'}</h5>${valueTree(a.args)}</div>` : ''}
        ${changes.length
          ? html`<div class="sec"><h5 class="caps">Changed before approval</h5><div class="chg">
              ${changes.map((c) => html`<div><span class="mono faint">${c.key}</span> <del>${typeof c.before === 'object' ? JSON.stringify(c.before) : String(c.before ?? 'none')}</del> ${icon('arrow-right', 12)} <ins>${typeof c.after === 'object' ? JSON.stringify(c.after) : String(c.after)}</ins></div>`)}
            </div></div>`
          : ''}
        ${a.result !== undefined ? html`<div class="sec"><h5 class="caps">Output</h5>${valueTree(a.result)}</div>` : ''}
        ${Object.keys(rest).length ? html`<div class="sec"><h5 class="caps">Recorded with the span</h5>${valueTree(rest)}</div>` : ''}
      </aside>`;
  }

  /* ---------- behaviour ---------- */

  select(id, focus = false) {
    const span = this.spanById(id);
    if (!span) return;
    this.selected = id;
    this._focusId = id;
    this.emit('vg-span-select', { id, span, traceId: this.trace?.id });
    if (focus) this.focusRow(id);
  }

  focusRow(id) {
    this._focusId = id;
    this.update();
    this.$(`.row[data-id="${CSS.escape(id)}"]`)?.focus();
  }

  toggleSpan(id) {
    const c = (this._collapsed ||= new Set());
    const open = c.has(id);
    if (open) c.delete(id);
    else c.add(id);
    announce(`${this.spanById(id)?.label || 'Span'} ${open ? 'expanded' : 'collapsed'}`);
    this.requestUpdate();
  }

  onTraceSelect(e, el) { this.select(el.dataset.id); }
  onTraceAttempt(e, el) { this.select(el.dataset.id); }
  onTraceTwisty(e, el) { this.toggleSpan(el.dataset.id); }
  onTraceDeselect() {
    const id = this.selected;
    this.selected = '';
    this.emit('vg-span-select', { id: null, span: null, traceId: this.trace?.id });
    this.focusRow(id);
  }

  onGridKeydown(e) {
    const rowEl = e.target.closest?.('.row');
    if (!rowEl || e.target !== rowEl) return;
    const rows = this.rows;
    const i = rows.findIndex((r) => r.span.id === rowEl.dataset.id);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.select(rowEl.dataset.id);
      return;
    }
    if (e.key === '+' || e.key === '=') return this.zoom(2, rows[i]?.span);
    if (e.key === '-') return this.zoom(0.5);
    if (e.key === '0') return this.onTraceZoomReset();
    const act = treeKey(rows, i, e.key);
    if (!act) return;
    e.preventDefault();
    if (act.toggle) this.toggleSpan(act.toggle);
    else this.focusRow(rows[act.index].span.id);
  }

  zoom(factor, around) {
    const sel = around || (this.selected ? this.spanById(this.selected) : null);
    const anchor = sel ? (sel.startMs + sel.endMs) / 2 : undefined;
    const b = this.bounds;
    let next = zoomWindow(this.win, factor, anchor, b, Math.max(20, (b.end - b.start) / 2000));
    // Zooming in on a span that is off screen brings it into view first.
    if (sel && factor > 1 && (anchor < next.start || anchor > next.end)) {
      const len = next.end - next.start;
      next = clampWindow({ start: anchor - len / 2, end: anchor + len / 2 }, b);
    }
    this._win = isFullWindow(next, b) ? null : next;
    announce(this._win ? `Showing ${fmtMsAxis(this._win.start)} to ${fmtMsAxis(this._win.end)}` : 'Showing the whole run');
    this.requestUpdate();
  }
  onTraceWaits() {
    this._waits = this.compressing ? 'scale' : 'compress';
    this._win = null;
    announce(this._waits === 'compress' ? 'Waits are drawn as short breaks. The axis is not to scale.' : 'Waits are drawn to scale.');
    this.requestUpdate();
  }
  onTraceZoomIn() { this.zoom(2); }
  onTraceZoomOut() { this.zoom(0.5); }
  onTraceZoomReset() {
    this._win = null;
    announce('Showing the whole run');
    this.requestUpdate();
  }
  pan(share) {
    this._win = panWindow(this.win, share, this.bounds);
    this.requestUpdate();
  }
  onTracePanLeft() { this.pan(-0.5); }
  onTracePanRight() { this.pan(0.5); }
}

define('vg-trace', VgTrace);
