// The arithmetic of an action seen on screen: where the dot is, what is lit, what is dimmed, at a given time.
// DOM-free, so tests/act.test.mjs checks it in node.
import { parseEasing, cubicBezier, clamp } from '../motion/spring.js';

export { clamp };

/** The figures every action starts from, in the default brand (ms). */
export const BASE = { glow: 240, fly: 260, step: 60, scroll: 180, ring: 1400 };
/** At most this many dots fly in one burst; the targets after them settle one after the other. */
export const MAX_DOTS = 3;
/** Where a costly dot stops and waits, as a share of the way: a finger's width short of its target. */
export const gateAt = (dist) => 1 - clamp(46 / Math.max(1, dist), 0.05, 0.3);

/** steps(3, end) -> { n: 3, start: false }; null for any other easing. */
export function stepsOf(value) {
  const v = String(value || '').trim();
  if (/^step-(start|end)$/.test(v)) return { n: 1, start: v === 'step-start' };
  const m = v.match(/^steps\(\s*(\d+)\s*(?:,\s*([a-z-]+)\s*)?\)$/);
  return m ? { n: Math.max(1, Number(m[1])), start: /start/.test(m[2] || '') } : null;
}

const SOFT = cubicBezier(0.45, 0, 0.2, 1);

/** A CSS easing as a function, steps() included. An easing nobody understands becomes a soft in and out. */
export function easeFn(value) {
  const s = stepsOf(value);
  if (s) return (t) => (t >= 1 ? 1 : t <= 0 ? 0 : (s.start ? Math.ceil(t * s.n) : Math.floor(t * s.n)) / s.n);
  return parseEasing(value) || SOFT;
}

/** How far past 1 an easing goes: 0 for a curve that stops where it should. */
export function overshoot(value) {
  const f = parseEasing(value);
  if (!f) return 0;
  let top = 1;
  for (let i = 1; i < 60; i++) top = Math.max(top, f(i / 60));
  return top - 1;
}

/** Turns what the brand's tokens say into the timings and manners of an action. Every field has a default. */
export function manners(tok = {}) {
  const dur3 = tok.dur3 > 0 ? tok.dur3 : 320;
  const k = dur3 / 320;
  const stepped = !!stepsOf(tok.easeOut);
  const enter = Number.isFinite(tok.enter) ? tok.enter : 8;
  const over = overshoot(tok.spring) > 0.03 || overshoot(tok.easeOut) > 0.03;
  return {
    stepped,
    over,
    glow: tok.glow > 0 ? tok.glow : Math.round(clamp(BASE.glow * k, 140, 420)),
    fly: tok.fly > 0 ? tok.fly : Math.round(clamp(BASE.fly * k, 220, 620)),
    step: Math.max(BASE.step, tok.step || 0),
    settle: Math.round(Math.max(BASE.fly * k, tok.springDur || 0)),
    rise: Math.round(Math.min(9, (3 * enter) / 8) * 10) / 10,
    ring: tok.ring > 0 ? tok.ring : BASE.ring,
    arc: Number.isFinite(tok.arc) ? tok.arc : stepped ? 0 : over ? 0.42 : 0.26,
    sway: tok.sway || 0,
    cell: stepped ? Math.max(6, enter || 12) : 0,
    stretch: stepped ? 0 : over ? 0.3 : 0.12,
  };
}

/** How many hops a stepped dot makes over a distance: enough to be followed, few enough to stay quick. */
export const hopsFor = (dist, cell) => Math.round(clamp(dist / Math.max(1, cell * 4), 5, 10));

/** A long way takes a little longer, up to half as much again. */
export const flightMs = (m, dist) => (m.stepped ? Math.max(m.fly, hopsFor(dist, m.cell) * 38) : Math.round(m.fly * clamp(dist / 480, 1, 1.5)));

/**
 * The dot at progress p between a and b. The path bows upward (sideways when the way is vertical). Past 1 it does
 * not run through the target, it bounces off it; before 0 it draws back, like an arm before a throw.
 * With `cell` it only ever stands on a grid whose origin is the target.
 */
export function pointAt(a, b, p, { arc = 0.26, sway = 0, cell = 0, maxArc = 190, side = 1 } = {}) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const q = p > 1 ? Math.max(0, 1 - (p - 1) * 0.7) : Math.max(-0.2, p);
  let nx = dy / d;
  let ny = -dx / d;
  if (ny > 0.02 || (Math.abs(ny) <= 0.02 && nx * side < 0)) { nx = -nx; ny = -ny; }
  const h = Math.min(d * arc, maxArc) * 2;
  const cx = (a.x + b.x) / 2 + nx * h;
  const cy = (a.y + b.y) / 2 + ny * h - Math.min(h * 0.25, 40);
  const u = 1 - q;
  let x = u * u * a.x + 2 * u * q * cx + q * q * b.x;
  let y = u * u * a.y + 2 * u * q * cy + q * q * b.y;
  if (sway) {
    const w = Math.sin(q * Math.PI * 3) * Math.sin(Math.PI * clamp(q)) * sway;
    x += (dy / d) * w + w * 0.4;
    y += (-dx / d) * w;
  }
  if (cell) {
    x = b.x + Math.round((x - b.x) / cell) * cell;
    y = b.y + Math.round((y - b.y) / cell) * cell;
  }
  return { x, y };
}

/**
 * When everything happens in one burst. `items`: [{ dist, costly }]. Returns { items: [{ at, launch, land, dot, gate }], length }.
 * The source lights up, then the dot leaves; the next targets follow every `step`; past three dots they settle in turn.
 */
export function schedule(items, m) {
  let last = 0;
  const out = items.map((it, i) => {
    if (i >= MAX_DOTS && !it.costly) {
      last += m.step;
      return { at: i * m.step, launch: last, land: last, dot: false, gate: null, stop: 1 };
    }
    const at = i * m.step;
    const launch = at + m.glow;
    const fly = flightMs(m, it.dist || 0);
    // A costly dot takes its whole flight to reach the gate, then a short hop once you say yes.
    const gate = it.costly ? launch + fly : null;
    const land = it.costly ? gate + Math.round(fly * 0.7) : Math.max(last, launch + fly);
    last = Math.max(last, land);
    return { at, launch, land, dot: true, gate, stop: it.costly ? gateAt(it.dist || 0) : 1 };
  });
  return { items: out, length: last };
}

/** What one target looks like at time t: how lit its source is, how dimmed it is, where its dot is (null: not flying). */
export function poseAt(s, t, m) {
  const lit = clamp((t - s.at) / m.glow);
  const gone = s.dot ? clamp((t - s.launch) / Math.max(1, s.land - s.launch)) : clamp((t - s.land) / 200);
  let fly = null;
  if (s.dot && t >= s.launch && t < s.land) {
    if (s.gate == null) fly = { t: gone, from: 0, to: 1 };
    else if (t <= s.gate) fly = { t: (t - s.launch) / (s.gate - s.launch), from: 0, to: s.stop };
    else fly = { t: (t - s.gate) / (s.land - s.gate), from: s.stop, to: 1 };
  }
  return {
    glow: s.gate != null && t <= s.gate ? lit : lit * (1 - gone),
    dim: t >= s.at && t < s.land ? clamp((t - s.at) / (m.glow * 0.7)) : 0,
    fly,
  };
}

/** Progress along the way for a flight pose: eased for most brands, whole hops for a stepped one. */
export function progress(fly, m, ease, hops) {
  const k = m.stepped ? Math.floor(fly.t * hops + 1e-6) / hops : ease(fly.t);
  return fly.from + (fly.to - fly.from) * k;
}

/** Cuts a list of targets into bursts that fit one screen. boxes: [{ top, bottom, group, alone }] -> [[0, 1], [2]] */
export function legs(boxes, room) {
  const out = [];
  let cur = null;
  boxes.forEach((b, i) => {
    const top = cur ? Math.min(cur.top, b.top) : b.top;
    const bottom = cur ? Math.max(cur.bottom, b.bottom) : b.bottom;
    if (!cur || b.alone || cur.alone || b.group !== cur.group || bottom - top > room) {
      cur = { top: b.top, bottom: b.bottom, group: b.group, alone: b.alone, list: [i] };
      out.push(cur);
    } else {
      cur.top = top;
      cur.bottom = bottom;
      cur.list.push(i);
    }
  });
  return out.map((l) => l.list);
}

/** How far to scroll a view [0, height] so that [top, bottom] sits comfortably in it. 0 when it already does. */
export function scrollDelta(top, bottom, height, { before = 24, after = 24 } = {}) {
  if (top >= before && bottom <= height - after) return 0;
  const room = height - before - after;
  if (bottom - top >= room) return top - before;
  return top - before - (room - (bottom - top)) / 2;
}

/** Finds each phrase in the text, without overlap and ignoring case. -> [{ start, end, i }] sorted by place. */
export function findPhrases(text, phrases) {
  const hay = String(text).toLowerCase();
  const taken = [];
  const letter = (c) => !!c && /[\p{L}\p{N}]/u.test(c);
  phrases.forEach((p, i) => {
    const needle = String(p || '').toLowerCase().trim();
    let start = needle ? hay.indexOf(needle) : -1;
    while (start >= 0) {
      const end = start + needle.length;
      const free = !taken.some((x) => start < x.end && end > x.start);
      if (free && !letter(hay[start - 1]) && !letter(hay[end])) { taken.push({ start, end, i }); break; }
      start = hay.indexOf(needle, start + 1);
    }
  });
  return taken.sort((a, b) => a.start - b.start);
}

/** The text cut into plain pieces and recognised ones. -> [{ text, i }] where i is the phrase, or -1. */
export function pieces(text, phrases) {
  const out = [];
  let at = 0;
  for (const f of findPhrases(text, phrases)) {
    if (f.start > at) out.push({ text: text.slice(at, f.start), i: -1 });
    out.push({ text: text.slice(f.start, f.end), i: f.i });
    at = f.end;
  }
  if (at < text.length) out.push({ text: text.slice(at), i: -1 });
  return out;
}

/** One sentence for a finished run, for people who cannot see it. items: [{ status, label }] */
export function spoken(items, back = false) {
  const done = items.filter((i) => i.status === (back ? 'back' : 'done'));
  const bad = items.filter((i) => i.status === 'failed').length;
  const names = done.map((i) => i.label).filter(Boolean);
  const n = done.length;
  const what = names.length === n ? names.join(', ') : `${n} ${n === 1 ? 'change' : 'changes'}`;
  const main = n ? `${back ? 'Taken back' : 'Done'}: ${what}.` : back ? 'Nothing was taken back.' : 'Nothing was changed.';
  const kept = back ? items.filter((i) => i.status === 'done').length : 0;
  return main + (bad ? ` ${bad} could not be done.` : '') + (kept ? ` ${kept} cannot be taken back.` : '');
}

/** A flight as keyframes for an element that already stands at b: used by chips, which travel themselves. */
export function flyFrames(a, b, m, { steps = 20 } = {}) {
  const hops = hopsFor(Math.hypot(b.x - a.x, b.y - a.y), m.cell || 1);
  const way = { arc: m.arc * 0.6, sway: m.sway, cell: m.cell };
  const out = [];
  const n = m.stepped ? hops * 2 : steps;
  for (let i = 0; i <= n; i++) {
    const p = i === n ? 1 : progress({ t: i / n, from: 0, to: 1 }, m, m.travel, hops);
    const q = pointAt(a, b, p, way);
    const k = clamp(p);
    out.push({
      offset: i / n,
      translate: `${(q.x - b.x).toFixed(1)}px ${(q.y - b.y).toFixed(1)}px`,
      scale: (m.stepped ? 1 : 0.8 + 0.2 * k).toFixed(3),
      opacity: Math.min(1, 0.35 + k * 3),
      ...(m.stepped ? { easing: 'steps(1, end)' } : {}),
    });
  }
  return out;
}
