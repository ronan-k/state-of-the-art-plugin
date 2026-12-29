// <vg-act-layer> — the sheet of glass the assistant's gestures are drawn on: halos around what was said, dots in
// flight, rings around what changed. It covers the window, never takes a click, and shows only while something moves.
// One is made for you by the first act(); put your own in the page to set its props or listen to its events.
import { VgElement, define, css } from '../core/element.js';
import { tokenValue, tokenMs, tokenPx, motionOff, play } from '../motion/_util.js';
import { manners, easeFn, pointAt, hopsFor, progress, clamp } from './_math.js';
import { rectsOf, seen, clippers, isEl } from './_dom.js';
import { act, runs } from './engine.js';

// What a gesture wears is read where the action takes place, then written on its drawing: the layer sits above
// the page, so a brand scoped to one part of the page would not reach it.
const WORN = ['--vg-ink', '--vg-on-ink', '--vg-surface', '--vg-costly', '--vg-fail', '--vg-radius-sm',
  '--vg-act-dot-shape', '--vg-act-dot-radius', '--vg-act-dot-size', '--vg-act-dot-bg', '--vg-act-halo', '--vg-act-ring-style', '--vg-act-ring-w', '--vg-act-dash'];
const NS = 'http://www.w3.org/2000/svg';
const GHOSTS = 4;
const px = (n) => `${Math.round(n * 100) / 100}px`;

/** Everything the brand says about how an action moves, read on `el`. */
export function readManners(el) {
  const num = (name) => { const v = parseFloat(tokenValue(el, name)); return Number.isFinite(v) ? v : undefined; };
  const easeOut = tokenValue(el, '--vg-ease-out') || 'ease-out';
  const spring = tokenValue(el, '--vg-spring-snappy') || easeOut;
  const m = manners({
    dur3: tokenMs(el, '--vg-dur-3', 320), springDur: tokenMs(el, '--vg-spring-snappy-dur', 0), step: tokenMs(el, '--vg-stagger-step', 0),
    enter: tokenPx(el, '--vg-enter-distance', 8), easeOut, spring,
    glow: tokenMs(el, '--vg-act-glow', 0), fly: tokenMs(el, '--vg-act-fly', 0), ring: tokenMs(el, '--vg-act-ring', 0), arc: num('--vg-act-arc'), sway: num('--vg-act-sway'),
  });
  const turn = tokenValue(el, '--vg-act-turn');
  return Object.assign(m, {
    still: motionOff(el),
    spring,
    easeOut,
    travel: easeFn(tokenValue(el, '--vg-ease-in-out')),
    trail: tokenValue(el, '--vg-act-trail') || (m.stepped ? 'ghost' : 'none'),
    turn: turn === 'path' ? 'path' : parseFloat(turn) || 0,
    shaped: !['', 'none'].includes(tokenValue(el, '--vg-act-dot-shape')),
    dur2: tokenMs(el, '--vg-dur-2', 200),
  });
}

export class VgActLayer extends VgElement {
  static props = {
    /** How the source is marked: auto (a halo around a word, a line under a sentence), halo, underline or none */
    mark: { type: String, default: 'auto' },
    /** Keep the rings around what changed until the layer is cleared, instead of letting them fade: for a tour or a film */
    hold: { type: Boolean, default: false },
  };

  static styles = css`
    :host, :host(:popover-open) {
      position: fixed; inset: 0; width: auto; height: auto; max-width: none; max-height: none; margin: 0; padding: 0; border: 0;
      background: none; overflow: hidden; pointer-events: none; z-index: 2147483000; contain: strict; color: inherit;
    }
    div, i, svg { position: absolute; left: 0; top: 0; }
    svg { width: 100%; height: 100%; overflow: visible; }
    .skin { inset: 0; --size: var(--vg-act-dot-size, 12px); }
    .skin > * { --tone: var(--vg-ink); }
    .skin > [data-tone="costly"] { --tone: var(--vg-costly); }
    .skin > [data-tone="fail"] { --tone: var(--vg-fail); }

    .halo {
      border-radius: calc(var(--vg-radius-sm, 2px) + 4px); background: color-mix(in srgb, var(--tone) 14%, transparent);
      box-shadow: 0 0 0 var(--g, 0px) color-mix(in srgb, var(--tone) 28%, transparent), inset 0 0 0 1.5px color-mix(in srgb, var(--tone) 70%, transparent);
    }
    .halo.under { border-radius: 0; box-shadow: none; background: var(--tone); transform-origin: 0 50%; }

    .dot { width: var(--size); height: var(--size); margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2); will-change: transform; }
    .dot i { inset: 0; border-radius: var(--vg-act-dot-radius, 50%); clip-path: var(--vg-act-dot-shape, none); background: var(--vg-act-dot-bg, var(--tone)); }
    .dot[data-tone] i { background: var(--tone); }
    .dot i.aura { inset: calc(var(--vg-act-halo, 4px) * -1); background: color-mix(in srgb, var(--tone) 28%, transparent); }
    .dot.ghost .aura { display: none; }
    path { fill: none; stroke: var(--tone); stroke-width: 1.5; stroke-linecap: round; }
    svg.dash path { stroke-width: 2.5; stroke-dasharray: var(--vg-act-dash, 0.5 7); }

    .ring { border: var(--vg-act-ring-w, 2px) var(--vg-act-ring-style, solid) var(--tone); }
    .ring[data-tone="costly"] { border-style: dashed; }
  `;

  constructor() {
    super();
    this._live = new Set();
    this._raf = 0;
  }

  render() { return null; }

  connected() {
    this.setAttribute('aria-hidden', 'true');
    if ('popover' in HTMLElement.prototype) this.setAttribute('popover', 'manual');
  }

  disconnected() {
    // Taken out of the page mid-action: the actions still happen, nobody sees them travel.
    for (const r of runs()) if (r.layer === this) r.finish();
    this.clear();
  }

  /** Same as act() from act/index.js, drawn on this layer. */
  act(source, targets, options = {}) { return act(source, targets, { ...options, layer: this }); }

  /** Wipe the glass. Runs in progress go on. */
  clear() {
    this._live.forEach((fx) => { if (fx.ring) this._live.delete(fx); });
    this.shadowRoot.querySelectorAll('.skin[data-ring]').forEach((s) => s.remove());
    this.rest();
  }

  /** Called by a run as it goes, so a page can listen in one place. */
  started(run) { this.emit('vg-act-start', { run, items: run.items }); }
  landed(run, item) { this.emit('vg-act-land', { run, item }); }
  waits(run, item) { this.emit('vg-act-wait', { run, item }); }
  ended(run) { this.emit('vg-act-end', { run, status: run.status, items: run.items }); }

  /** Bring the glass above everything, a dialog opened a moment ago included. */
  raise() {
    if (!this.showPopover || !this.isConnected) return;
    try {
      if (this.matches(':popover-open')) this.hidePopover();
      this.showPopover();
    } catch { /* the page cannot show it now; the fixed layer still draws */ }
  }

  /** Leave the top of the page once nothing is drawn. */
  rest() {
    if (this.shadowRoot.childElementCount || this._live.size) return;
    try { if (this.matches(':popover-open')) this.hidePopover(); } catch { /* already away */ }
  }

  /** A drawing surface dressed like `el`. */
  skin(el) {
    const s = document.createElement('div');
    s.className = 'skin';
    const cs = getComputedStyle(el);
    for (const n of WORN) {
      const v = cs.getPropertyValue(n).trim();
      if (v) s.style.setProperty(n, v);
    }
    this.shadowRoot.append(s);
    return s;
  }

  /** Run fn(ms since it began, now) every frame until it returns false. */
  live(fn, ring = false) {
    const fx = { fn, ring, t0: performance.now(), stop: () => { this._live.delete(fx); } };
    this._live.add(fx);
    if (!this._raf) this._raf = requestAnimationFrame((n) => this._tick(n));
    return fx;
  }

  _tick(now) {
    this._raf = 0;
    for (const fx of [...this._live]) if (this._live.has(fx) && fx.fn(Math.max(0, now - fx.t0), now) === false) this._live.delete(fx);
    if (this._live.size) this._raf ||= requestAnimationFrame((n) => this._tick(n));
    else this.rest();
  }

  /** A frame around `get()` (an element, a range) that tightens onto it, stays, then goes. It follows when the thing moves. */
  ring(get, m, { tone = '', stay = false } = {}) {
    const first = get();
    if (!first) return { remove() {} };
    const skin = this.skin(isEl(first) ? first : document.documentElement);
    skin.dataset.ring = '';
    const el = document.createElement('i');
    el.className = 'ring';
    if (tone) el.dataset.tone = tone;
    skin.append(el);
    const clips = clippers(first);
    const radius = isEl(first) ? parseFloat(getComputedStyle(first).borderTopLeftRadius) || 0 : 0;
    const ease = easeFn(m.spring);
    const into = m.still || m.stepped ? 0 : Math.max(200, m.settle);
    const out = m.stepped ? 1 : m.still ? 120 : 320;
    let gone = false;
    const drop = () => { gone = true; skin.remove(); };
    const draw = (t) => {
      const r = gone ? null : rectsOf(get())[0];
      if (!r) { drop(); return false; }
      // From 106 % of its size, at most 14 px a side, down to a 4 px gap.
      const p = into ? ease(clamp(t / into)) : 1;
      const gx = 4 + (1 - p) * clamp(r.width * 0.03 + 6, 0, 14);
      const gy = 4 + (1 - p) * clamp(r.height * 0.03 + 6, 0, 14);
      const leaving = !stay && !this.hold && t >= m.ring - out;
      const o = !leaving ? (into ? clamp(t / 90) : 1) : 1 - clamp((t - m.ring + out) / out);
      const s = el.style;
      s.transform = `translate(${px(r.left - gx)},${px(r.top - gy)})`;
      s.width = px(r.width + gx * 2);
      s.height = px(r.height + gy * 2);
      s.borderRadius = px(radius ? radius + 4 : 0);
      s.opacity = o;
      const v = seen(r, clips);
      skin.style.visibility = v ? '' : 'hidden';
      if (v) {
        const cut = (by, gap) => (by > 0.5 ? px(by + gap) : '-20px');
        s.clipPath = `inset(${cut(v.top - r.top, gy)} ${cut(r.right - v.right, gx)} ${cut(r.bottom - v.bottom, gy)} ${cut(v.left - r.left, gx)})`;
      }
      if (leaving && o <= 0) { drop(); return false; }
      return true;
    };
    draw(0); // placed before it is ever painted
    this.live(draw, true);
    return { remove: drop };
  }

  /** Marks a source: set(g) with g from 0 (nothing) to 1 (lit). */
  source(skin, get, tone) {
    let els = [];
    return {
      set: (g) => {
        const rects = g > 0.001 && this.mark !== 'none' ? rectsOf(get()) : [];
        const under = this.mark === 'underline' || (this.mark === 'auto' && rects.length > 1);
        while (els.length > rects.length) els.pop().remove();
        while (els.length < rects.length) {
          const e = document.createElement('i');
          if (tone) e.dataset.tone = tone;
          skin.append(e);
          els.push(e);
        }
        const total = rects.reduce((n, r) => n + r.width, 0) || 1;
        let before = 0;
        rects.forEach((r, i) => {
          const e = els[i];
          e.className = under ? 'halo under' : 'halo';
          if (under) {
            // The line is drawn as it is read: the first row to its end, then the next one.
            const own = clamp((g * total - before) / r.width);
            before += r.width;
            e.style.cssText = `transform:translate(${px(r.left)},${px(r.bottom - 1)}) scaleX(${own});width:${px(r.width)};height:2px`;
          } else e.style.cssText = `transform:translate(${px(r.left - 4)},${px(r.top - 1)});width:${px(r.width + 8)};height:${px(r.height + 2)};opacity:${g};--g:${px(4 * g)}`;
        });
      },
      remove: () => { els.forEach((e) => e.remove()); els = []; },
    };
  }

  /** A dot and what it leaves behind. set(a, b, fly, now) places it; without `fly` it is hidden. */
  dot(skin, m, tone) {
    const make = (ghost) => {
      const d = document.createElement('div');
      d.className = ghost ? 'dot ghost' : 'dot';
      if (tone) d.dataset.tone = tone;
      const aura = document.createElement('i');
      aura.className = 'aura';
      d.append(aura, document.createElement('i'));
      skin.append(d);
      return d;
    };
    let svg = null;
    let path = null;
    if (m.trail === 'line' || m.trail === 'dash') {
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', m.trail);
      if (tone) svg.dataset.tone = tone;
      path = document.createElementNS(NS, 'path');
      svg.append(path);
      skin.append(svg);
    }
    const ghosts = m.trail === 'ghost' ? Array.from({ length: GHOSTS }, () => make(true)) : [];
    const head = make(false);
    const all = [head, ...ghosts];
    const hide = () => {
      for (const e of all) e.style.visibility = 'hidden';
      path?.removeAttribute('d');
    };
    hide();
    return {
      set: (a, b, fly, now = 0) => {
        if (!fly || !a || !b) { hide(); return; }
        const way = { arc: m.arc, sway: m.sway, cell: m.cell, side: b.x > innerWidth / 2 ? -1 : 1 };
        const hops = hopsFor(Math.hypot(b.x - a.x, b.y - a.y), m.cell || 1);
        const at = (f) => progress(f, m, m.travel, hops);
        const p = at(fly);
        const c = pointAt(a, b, p, way);
        if (fly.wait && !m.stepped) c.y += Math.sin(now / 420) * 3;
        // Small where it leaves, full size in the air, a little larger half way.
        const swell = m.stepped ? 1 : (fly.from ? 1 : clamp(fly.t / 0.18, 0.35, 1)) * (1 + 0.15 * Math.sin(Math.PI * clamp(p)));
        const n = pointAt(a, b, Math.min(1, p + 0.02), way);
        const o = pointAt(a, b, Math.min(0.98, Math.max(0, p - 0.02)), way);
        const angle = (Math.atan2(n.y - o.y, n.x - o.x) * 180) / Math.PI;
        const pull = m.shaped || fly.wait ? 0 : m.stretch * Math.sin(Math.PI * clamp(fly.t));
        const rot = Math.round(m.turn === 'path' ? angle : m.turn ? m.turn * p : pull ? angle : 0);
        head.style.visibility = '';
        head.style.opacity = fly.wait && m.stepped && Math.floor(now / 500) % 2 ? 0.25 : 1;
        head.style.transform = `translate(${px(c.x)},${px(c.y)}) rotate(${rot}deg) scale(${(swell * (1 + pull)).toFixed(3)},${(swell * (1 - pull * 0.6)).toFixed(3)})`;
        ghosts.forEach((g, i) => {
          const back = fly.t - (m.stepped ? (i + 1) / hops : (i + 1) * 0.055);
          g.style.visibility = back <= 0 || fly.wait ? 'hidden' : '';
          const q = pointAt(a, b, at({ ...fly, t: Math.max(0, back) }), way);
          g.style.opacity = 0.5 - i * 0.11;
          g.style.transform = `translate(${px(q.x)},${px(q.y)}) rotate(${rot}deg) scale(${m.stepped ? 1 : (swell * (1 - (i + 1) * 0.15)).toFixed(3)})`;
        });
        if (path) {
          let d = '';
          for (let i = 0; i <= 28; i++) {
            const q = pointAt(a, b, clamp(p) * (i / 28), way);
            d += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
          }
          path.setAttribute('d', d);
        }
      },
      /** The dot meets its target: it spreads and is gone, its line fades behind it. */
      burst: () => {
        if (head.style.visibility === 'hidden') return;
        const leave = (e, frames, opts) => {
          skin.append(e);
          const f = play(e, frames, opts);
          if (f) f.finished.catch(() => {}).then(() => e.remove());
          else e.remove();
        };
        const base = head.style.transform.replace(/ scale\([^)]*\)/, '');
        if (path?.getAttribute('d')) leave(svg.cloneNode(true), [{ opacity: 0.9 }, { opacity: 0 }], { duration: Math.max(200, m.settle), easing: 'linear' });
        leave(head.cloneNode(true), [{ transform: `${base} scale(1)`, opacity: 1 }, { transform: `${base} scale(1.9)`, opacity: 0 }], { duration: Math.max(120, m.dur2), easing: m.easeOut });
        hide();
      },
      remove: () => { all.forEach((e) => e.remove()); svg?.remove(); },
    };
  }
}

define('vg-act-layer', VgActLayer);

/** The page's layer: the one you placed, or one made on the first call. */
export function actLayer() {
  const have = document.querySelector('vg-act-layer');
  if (have) return have;
  const made = document.createElement('vg-act-layer');
  document.body.append(made);
  return made;
}
