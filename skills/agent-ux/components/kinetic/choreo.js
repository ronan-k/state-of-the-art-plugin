// Nine brands, nine choreographies. Not one flight with different settings: each brand has its own
// way of turning a word into an action.
//   base      trace   a hairline is drawn from the word to its target, a dot runs along it, the target gets a ring
//   bonk      cartoon the word is thrown, squashes, hits with impact stars, the phone jolts, coins burst
//   orvelle   ink     a needle sews a row of stitches to the target, then the word is written by hand at its destination, a wax seal
//   segfault  terminal the word glitches out, teleports, is typed at its target with a cursor, stepped payment bar
//   overprint print   the word is a paper cut-out slid flat, printed with a misregistered second plate, rubber stamp
//   fern      drift   the word comes apart into petals that drift on a breeze and re-form, the seal blooms
//   wobble    jelly   the word squashes into a trampoline, bounces over on a high arc, lands with a jelly squish,
//                     gumballs roll down a candy chute, a sticker is peeled off its backing and slapped on
//   atlas     flight  the word taxis, takes off on a dotted flight path behind a tiny plane, lands on a lit runway,
//                     a boarding pass tears off its stub, a passport visa stamp comes down with today's date
//   lapcount  playhead the sentence is recorded on a timeline; each key word is cut out as a clip, slides along its lane and stops
//                     dead on a tick at its target; the playhead waits at a marker for your OK (_playhead.js, _tracks.js)
// Every hook uses the scene's recorder (s._a), so Undo plays any of them backward.

import { flightFrames, anticipationFrames } from './_path.js';
import { NS, r2, add, svgPath } from './_layer.js';
import { playhead, playheadCss } from './_playhead.js';

/** Where the flying copy must sit to land centred on b, from its start centred on a. */
const at = (a, b, scale = 1, extra = '') => `translate(${r2(b.x - a.x)}px, ${r2(b.y - a.y)}px) ${extra} scale(${r2(scale)})`;

function ring(s, b, tier, { pad = 6, radius = 10 } = {}) {
  return add(s, 'i', 'ring-hit', {
    tier,
    style: { left: `${b.left - pad}px`, top: `${b.top - pad}px`, width: `${b.w + pad * 2}px`, height: `${b.h + pad * 2}px`, borderRadius: `${radius}px` },
  });
}

function jolt(s, amount = 6) {
  const ph = s.$('.phone');
  s._a(ph, [
    { transform: 'translate(0,0) rotate(0)' },
    { transform: `translate(${-amount}px, ${amount * 0.4}px) rotate(-0.8deg)` },
    { transform: `translate(${amount * 0.7}px, ${-amount * 0.3}px) rotate(0.6deg)` },
    { transform: `translate(${-amount * 0.3}px, 0) rotate(-0.2deg)` },
    { transform: 'translate(0,0) rotate(0)' },
  ], { duration: 320, easing: 'ease-out' });
}

function burst(s, c, tier, n = 8, dist = 46) {
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + 0.3;
    const st = add(s, 'i', 'spark', { tier, style: { left: `${c.x}px`, top: `${c.y}px` } });
    const dx = Math.cos(ang) * dist;
    const dy = Math.sin(ang) * dist;
    s._a(st, [
      { opacity: 0, transform: `translate(0,0) rotate(${(ang * 180) / Math.PI}deg) scaleX(0.2)` },
      { opacity: 1, transform: `translate(${r2(dx * 0.6)}px, ${r2(dy * 0.6)}px) rotate(${(ang * 180) / Math.PI}deg) scaleX(1)`, offset: 0.4 },
      { opacity: 0, transform: `translate(${r2(dx)}px, ${r2(dy)}px) rotate(${(ang * 180) / Math.PI}deg) scaleX(0.4)` },
    ], { duration: 460, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' });
  }
}

const cssVar = (el, name, value) => { el.style.setProperty(name, value); return el; };
const CANDY = ['var(--vg-candy-1, #ff6fb5)', 'var(--vg-candy-2, #4fd8a8)', 'var(--vg-candy-3, #ffd23f)', 'var(--vg-candy-4, #6aa8ff)'];

/** Wobble: candy bits that splash out from a point and fall, like a gummy dropped on a table. */
function splash(s, c, { n = 6, spread = 26, rise = 30, cls = 'drop', duration = 620 } = {}) {
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const k = Math.floor(i / 2) + 1;
    const el = cssVar(add(s, 'i', cls, { style: { left: `${c.x}px`, top: `${c.y}px` } }), '--c', CANDY[i % CANDY.length]);
    const dx = side * (spread * k * 0.8 + 6);
    const up = rise * (1.1 - k * 0.18);
    const spin = side * (90 + k * 60);
    s._a(el, [
      { offset: 0, opacity: 0, transform: 'translate(0px, 0px) rotate(0deg) scale(0.4)' },
      { offset: 0.12, opacity: 1, transform: `translate(${r2(dx * 0.25)}px, ${r2(-up * 0.6)}px) rotate(${r2(spin * 0.2)}deg) scale(1)` },
      { offset: 0.45, opacity: 1, transform: `translate(${r2(dx * 0.7)}px, ${r2(-up)}px) rotate(${r2(spin * 0.6)}deg) scale(1)` },
      { offset: 0.8, opacity: 1, transform: `translate(${r2(dx)}px, ${r2(up * 0.35)}px) rotate(${r2(spin)}deg) scale(0.9)` },
      { offset: 1, opacity: 0, transform: `translate(${r2(dx * 1.05)}px, ${r2(up * 0.5)}px) rotate(${r2(spin)}deg) scale(0.6)` },
    ], { duration: duration + k * 40, easing: 'linear' });
  }
}

/** Point on a cubic Bézier at t. */
function cubic(p0, c1, c2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p3.y,
  };
}

const PLANE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path transform="rotate(90 12 12)" d="M11 3.4a1 1 0 012 0V8.6l9 4.9v2.1l-9-2.7v5l2.6 1.8v1.5L12 20.3l-3.6.9v-1.5l2.6-1.8v-5l-9 2.7v-2.1l9-4.9z"/></svg>';
const reveal = (from = '100%') => [{ clipPath: `inset(-20% ${from} -20% 0)` }, { clipPath: 'inset(-20% 0 -20% 0)' }];

/** Orvelle: a needle runs along `d` and leaves stitches behind it. Returns the parts to animate. */
function sew(s, d, tier, cls = '') {
  const { svg, path, len } = svgPath(s, d, tier, `trace sew ${cls}`);
  // The stitches are a dashed copy, uncovered by the solid line in the mask as it is drawn.
  const id = `sew${s.$$('.layer svg').length}`;
  const mask = document.createElementNS(NS, 'mask');
  mask.id = id;
  mask.setAttribute('maskUnits', 'userSpaceOnUse');
  for (const [k, v] of Object.entries({ x: 0, y: 0, width: 4000, height: 4000 })) mask.setAttribute(k, v);
  const stitches = document.createElementNS(NS, 'path');
  stitches.setAttribute('d', d);
  stitches.setAttribute('class', 'stitches');
  stitches.setAttribute('mask', `url(#${id})`);
  path.setAttribute('class', 'cover');
  mask.append(path);
  svg.append(mask, stitches);
  const needle = add(s, 'i', 'needle', { style: { offsetPath: `path('${d}')` } });
  const draw = (duration, easing) => {
    s._a(needle, [{ offsetDistance: '0%', opacity: 1 }, { offsetDistance: '100%', opacity: 1, offset: 0.97 }, { offsetDistance: '100%', opacity: 0 }], { duration, easing });
    return s._a(path, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: duration * 0.97, easing });
  };
  return { svg, draw };
}

/* ---------------- speak: how the sentence appears ---------------- */

const speak = {
  base: (s, toks) => {
    toks.forEach((t, i) => s._a(t, [{ opacity: 0.16 }, { opacity: 1 }], { duration: 220, delay: i * 70, easing: 'linear' }));
    return toks.length * 70 + 220;
  },
  bonk: (s, toks) => {
    toks.forEach((t, i) => s._a(t, [
      { opacity: 0.16, transform: 'translateY(0.35em) scale(0.5)' },
      { opacity: 1, transform: 'translateY(-0.12em) scale(1.14)', offset: 0.55 },
      { opacity: 1, transform: 'translateY(0.03em) scale(0.97)', offset: 0.8 },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], { duration: 520, delay: i * 115, easing: 'ease-out' }));
    return toks.length * 115 + 520;
  },
  orvelle: (s, toks) => {
    let d = 0;
    toks.forEach((t) => {
      const ms = 160 + t.textContent.length * 55;
      s._a(t, [
        { opacity: 1, filter: 'blur(3px)', clipPath: 'inset(-20% 100% -20% 0)' },
        { opacity: 1, filter: 'blur(0)', clipPath: 'inset(-20% 0 -20% 0)' },
      ], { duration: ms, delay: d, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
      d += ms * 0.62;
    });
    return d + 400;
  },
  segfault: (s, toks) => {
    let d = 0;
    toks.forEach((t) => {
      const n = Math.max(1, t.textContent.length);
      const ms = n * 38;
      s._a(t, [
        { opacity: 1, clipPath: 'inset(-20% 100% -20% 0)', easing: `steps(${n}, jump-none)` },
        { opacity: 1, clipPath: 'inset(-20% 0 -20% 0)', offset: 0.98 },
        { opacity: 1, clipPath: 'inset(-20% 0 -20% 0)' },
      ], { duration: ms, delay: d });
      d += ms + 40;
    });
    return d + 200;
  },
  overprint: (s, toks) => {
    toks.forEach((t, i) => s._a(t, [
      { opacity: 0.16, transform: 'translateY(-0.08em)', textShadow: '0.12em 0.07em 0 var(--vg-costly-soft, #f6b)' },
      { opacity: 1, transform: 'translate(0,0) scale(1)', textShadow: '0.04em 0.02em 0 var(--vg-costly-soft, #f6b)', offset: 0.7 },
      { opacity: 1, transform: 'translate(0,0) scale(1)', textShadow: '0 0 0 transparent' },
    ], { duration: 300, delay: i * 95, easing: 'cubic-bezier(0.7, 0, 0.2, 1)' }));
    return toks.length * 95 + 300;
  },
  fern: (s, toks) => {
    toks.forEach((t, i) => s._a(t, [
      { opacity: 0.1, filter: 'blur(8px)', transform: 'translateY(0.18em)' },
      { opacity: 1, filter: 'blur(0)', transform: 'translateY(0)' },
    ], { duration: 900, delay: i * 170, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }));
    return toks.length * 170 + 900;
  },
  wobble: (s, toks) => {
    // Each word drops in like a gummy: squashes on the floor, stretches back up and wobbles to rest.
    toks.forEach((t, i) => {
      t.style.transformOrigin = '50% 100%';
      s._a(t, [
        { offset: 0, opacity: 0.16, transform: 'translateY(-0.45em) scale(0.75, 1.3)' },
        { offset: 0.26, opacity: 1, transform: 'translateY(0) scale(1.38, 0.6)' },
        { offset: 0.44, opacity: 1, transform: 'translateY(-0.1em) scale(0.84, 1.2)' },
        { offset: 0.6, opacity: 1, transform: 'translateY(0) scale(1.12, 0.9)' },
        { offset: 0.76, opacity: 1, transform: 'translateY(0) scale(0.95, 1.05)' },
        { offset: 0.9, opacity: 1, transform: 'translateY(0) scale(1.02, 0.98)' },
        { offset: 1, opacity: 1, transform: 'translateY(0) scale(1, 1)' },
      ], { duration: 760, delay: i * 95, easing: 'ease-out' });
    });
    return toks.length * 95 + 760;
  },
  atlas: (s, toks) => {
    // A departures board: every word flips through a few flaps before it settles.
    const flip = 'cubic-bezier(0.55, 0, 1, 0.45)';
    toks.forEach((t, i) => s._a(t, [
      { offset: 0, opacity: 0.16, transform: 'perspective(420px) rotateX(88deg)', easing: flip },
      { offset: 0.2, opacity: 0.7, transform: 'perspective(420px) rotateX(0deg)', easing: 'steps(1, end)' },
      { offset: 0.21, opacity: 0.7, transform: 'perspective(420px) rotateX(88deg)', easing: flip },
      { offset: 0.42, opacity: 0.85, transform: 'perspective(420px) rotateX(0deg)', easing: 'steps(1, end)' },
      { offset: 0.43, opacity: 0.85, transform: 'perspective(420px) rotateX(88deg)', easing: flip },
      { offset: 0.7, opacity: 1, transform: 'perspective(420px) rotateX(0deg)' },
      { offset: 0.84, opacity: 1, transform: 'perspective(420px) rotateX(-14deg)' },
      { offset: 1, opacity: 1, transform: 'perspective(420px) rotateX(0deg)' },
    ], { duration: 620, delay: i * 75, easing: 'linear' }));
    return toks.length * 75 + 620;
  },
  lapcount: playhead.speak,
};

/* ---------------- travel: how a word gets to where it acts ----------------
   ctx: { fly, src, target, tier, a, b, tfs, run, p, t }. Resolves with { end, leave? } once the word has arrived. */

async function arc(s, { fly, a, b, tfs, run, p, tier }, { anticipate = true, lift = p.lift, stretch = p.stretch, tilt = p.tilt, dur } = {}) {
  if (anticipate && !p.stepped) {
    const ant = s._a(fly, anticipationFrames(p.squash * 0.5), { duration: 220, easing: 'ease-in-out', fill: 'none' });
    await ant.finished;
    s._alive(run);
  }
  const frames = flightFrames(a, b, { lift, stretch, tilt, scaleTo: tfs });
  if (tier === 'read') frames.forEach((f, i) => { f.opacity = i === 0 ? 1 : 0.7; });
  const flight = s._a(fly, frames, { duration: dur ?? p.flight + Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 0.25), easing: s._flyEase });
  await flight.finished;
  s._alive(run);
  return frames.at(-1).transform;
}

/**
 * The way from a word to its target that crosses no other word: along the word's own underline to the edge of the text, then over.
 * Beside the text (target to the right) it curves across the gap; below it (one column) it goes down the margin and in from above.
 *   word { x, y } where the line leaves; edge: right end of the text; b: the target's box; width: the scene's
 */
export function wayAround(word, edge, b, width) {
  const { x, y } = word;
  if (b.left > edge + 16) {
    const mx = (edge + b.left) / 2;
    return `M ${r2(x)} ${r2(y)} L ${r2(edge)} ${r2(y)} C ${r2(mx)} ${r2(y)}, ${r2(mx)} ${r2(b.y)}, ${r2(b.left - 4)} ${r2(b.y)}`;
  }
  const out = Math.min(width - 5, edge + 9);
  const over = b.top - 9;
  const r = Math.max(0, Math.min(10, (over - y) / 2, out - x, Math.abs(out - b.x) / 2));
  const side = b.x < out ? -1 : 1;
  return `M ${r2(x)} ${r2(y)} L ${r2(out - r)} ${r2(y)} Q ${r2(out)} ${r2(y)}, ${r2(out)} ${r2(y + r)} L ${r2(out)} ${r2(over - r)} Q ${r2(out)} ${r2(over)}, ${r2(out + side * r)} ${r2(over)} L ${r2(b.x - side * 6)} ${r2(over)} Q ${r2(b.x)} ${r2(over)}, ${r2(b.x)} ${r2(b.top - 3)}`;
}

/** That way for a word of the scene: measured from its underline and the words around it. */
function clearWay(s, { src, a, b }) {
  const mark = src.querySelector?.('.mark');
  const words = [...(src.parentElement?.querySelectorAll('.tok') || [])].map((t) => s._center(t));
  const y = mark ? s._center(mark).y : a.y + a.h * 0.42;
  const edge = Math.max(a.left + a.w, ...words.map((w) => w.left + w.w));
  return wayAround({ x: a.x, y }, edge, b, s.$('.layer').clientWidth || Infinity);
}

const travel = {
  base: async (s, ctx) => {
    const { fly, b, tier, run, p } = ctx;
    s._a(fly, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 });
    const { svg, path, len } = svgPath(s, clearWay(s, ctx), tier);
    const dur = Math.round(p.flight * 0.85);
    s._a(path, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: dur, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    const dot = add(s, 'i', 'dot', { tier, style: { left: '0px', top: '0px', offsetPath: `path('${path.getAttribute('d')}')` } });
    const run1 = s._a(dot, [{ offsetDistance: '0%', opacity: 1 }, { offsetDistance: '100%', opacity: 1 }], { duration: dur, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    await run1.finished;
    s._alive(run);
    const rg = ring(s, b, tier);
    s._a(rg, [{ opacity: 0, transform: 'scale(1.12)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
    return {
      end: 'translate(0,0)',
      leave: () => {
        s._a(path, [{ strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -len, opacity: 0.4 }], { duration: 420, delay: 260, easing: 'ease-in' });
        s._a(dot, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 200 });
        s._a(rg, [{ opacity: 1 }, { opacity: tier === 'costly' ? 1 : 0 }], { duration: 400, delay: 600 });
        void svg;
      },
    };
  },

  bonk: async (s, ctx) => {
    const end = await arc(s, ctx, { lift: ctx.p.lift * 1.3, tilt: ctx.p.tilt * 1.4, stretch: ctx.p.stretch * 1.2 });
    burst(s, ctx.b, ctx.tier, ctx.tier === 'costly' ? 10 : 7, ctx.tier === 'costly' ? 58 : 44);
    if (ctx.tier !== 'read') jolt(s, ctx.tier === 'costly' ? 7 : 4);
    return { end };
  },

  orvelle: async (s, ctx) => {
    const { fly, a, b, tfs, tier, run, p } = ctx;
    fly.classList.add('ink');
    s._a(fly, [{ opacity: 0, transform: at(a, b, tfs) }, { opacity: 0, transform: at(a, b, tfs) }], { duration: 1 });
    // A needle sews from the word to its place, slowly, one row of stitches.
    const seam = sew(s, clearWay(s, ctx), tier);
    const th = seam.draw(Math.round(p.flight * 1.35), 'cubic-bezier(0.45, 0, 0.25, 1)');
    await th.finished;
    s._alive(run);
    // Then the word is written by hand where it acts.
    const n = Math.max(3, fly.textContent.length);
    const w = s._a(fly, [
      { opacity: 1, transform: at(a, b, tfs), clipPath: 'inset(-30% 100% -30% 0)', filter: 'blur(1.5px)' },
      { opacity: 1, transform: at(a, b, tfs), clipPath: 'inset(-30% 0 -30% 0)', filter: 'blur(0)' },
    ], { duration: 120 + n * 60, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' });
    s._a(seam.svg, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 100 });
    await w.finished;
    s._alive(run);
    return { end: at(a, b, tfs) };
  },

  segfault: async (s, ctx) => {
    const { fly, a, b, tfs, tier, run } = ctx;
    fly.classList.add('term');
    const j = (x, y) => `translate(${x}px, ${y}px)`;
    // Glitch out at the source, in hard steps.
    const g = s._a(fly, [
      { opacity: 1, transform: j(0, 0), textShadow: '0 0 0 transparent', easing: 'steps(1, end)' },
      { opacity: 1, transform: j(-5, 1), textShadow: '3px 0 0 #ff3b6b, -3px 0 0 #36f', offset: 0.2, easing: 'steps(1, end)' },
      { opacity: 0.4, transform: j(4, -2), textShadow: '-4px 0 0 #ff3b6b, 4px 0 0 #36f', offset: 0.45, easing: 'steps(1, end)' },
      { opacity: 1, transform: j(-2, 2), textShadow: '2px 0 0 #ff3b6b, -2px 0 0 #36f', offset: 0.7, easing: 'steps(1, end)' },
      { opacity: 0, transform: j(0, 0), textShadow: '0 0 0 transparent' },
    ], { duration: 300 });
    await g.finished;
    s._alive(run);
    // Reappear at the target, typed one character at a time, with a block cursor.
    const n = Math.max(1, fly.textContent.length);
    const typing = n * 45;
    const ty = s._a(fly, [
      { opacity: 1, transform: at(a, b, tfs), clipPath: 'inset(-20% 100% -20% 0)', easing: `steps(${n}, jump-none)` },
      { opacity: 1, transform: at(a, b, tfs), clipPath: 'inset(-20% 0 -20% 0)', offset: 0.98 },
      { opacity: 1, transform: at(a, b, tfs), clipPath: 'inset(-20% 0 -20% 0)' },
    ], { duration: typing });
    const cur = add(s, 'i', 'cursor', { tier, style: { left: `${b.left}px`, top: `${b.top}px`, height: `${Math.max(12, b.h)}px` } });
    s._a(cur, [
      { opacity: 1, transform: 'translateX(0)', easing: `steps(${n}, end)` },
      { opacity: 1, transform: `translateX(${r2(b.w)}px)`, offset: 0.7 },
      { opacity: 0, transform: `translateX(${r2(b.w)}px)`, offset: 0.78 },
      { opacity: 1, transform: `translateX(${r2(b.w)}px)`, offset: 0.86 },
      { opacity: 0, transform: `translateX(${r2(b.w)}px)` },
    ], { duration: typing / 0.7, easing: 'steps(1, end)' });
    await ty.finished;
    s._alive(run);
    return { end: at(a, b, tfs) };
  },

  overprint: async (s, ctx) => {
    const { fly, a, b, tfs, tier, run, p } = ctx;
    fly.classList.add('paper');
    // A paper cut-out, slid flat across the table: a straight line, a little turn, no arc.
    const dur = Math.round(p.flight * 0.8);
    const sl = s._a(fly, [
      { transform: 'translate(0,0) rotate(-7deg) scale(1)', offset: 0 },
      { transform: `${at(a, b, tfs * 1.05, 'rotate(4deg)')}`, offset: 0.85 },
      { transform: `${at(a, b, tfs, 'rotate(0deg)')}` },
    ], { duration: dur, easing: 'cubic-bezier(0.6, 0, 0.1, 1)' });
    await sl.finished;
    s._alive(run);
    // Printed: a second plate lands off register and snaps into place.
    const ghost = add(s, 'span', 'fly paper plate', { tier, text: fly.textContent, style: { left: fly.style.left, top: fly.style.top, '--fs': fly.style.getPropertyValue('--fs') } });
    ghost.style.setProperty('--fs', fly.style.getPropertyValue('--fs'));
    s._a(ghost, [
      { opacity: 0.9, transform: `${at({ x: a.x - 7, y: a.y - 5 }, b, tfs * 1.2)}` },
      { opacity: 0.9, transform: `${at({ x: a.x - 2, y: a.y - 1 }, b, tfs)}`, offset: 0.6 },
      { opacity: 0, transform: `${at(a, b, tfs)}` },
    ], { duration: 340, easing: 'cubic-bezier(0.8, 0, 0.2, 1)' });
    s._a(ctx.target, [{ transform: 'scale(1)' }, { transform: 'scale(0.94)', offset: 0.3 }, { transform: 'scale(1)' }], { duration: 220 });
    return { end: at(a, b, tfs) };
  },

  fern: async (s, ctx) => {
    const { fly, a, b, tfs, tier, run, p } = ctx;
    s._a(fly, [{ opacity: 0, transform: at(a, b, tfs) }, { opacity: 0, transform: at(a, b, tfs) }], { duration: 1 });
    // The word comes apart into a few petals that ride a breeze to where they act.
    const n = 7;
    const dur = Math.round(p.flight * 1.5);
    const petals = [];
    for (let i = 0; i < n; i++) {
      const pt = add(s, 'i', 'petal', { tier, style: { left: `${a.left + (a.w * (i + 0.5)) / n}px`, top: `${a.y}px` } });
      const sx = a.left + (a.w * (i + 0.5)) / n;
      const steps = 14;
      const frames = [];
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const e = t * t * (3 - 2 * t);
        const x = sx + (b.x - sx) * e;
        const y = a.y + (b.y - a.y) * e - Math.sin(Math.PI * t) * (40 + i * 9) + Math.sin(t * Math.PI * 3 + i) * 10;
        frames.push({ offset: t, transform: `translate(${r2(x - sx)}px, ${r2(y - a.y)}px) rotate(${r2(t * (120 + i * 30))}deg) scale(${r2(1 - t * 0.35)})`, opacity: t < 0.08 ? t / 0.08 : t > 0.9 ? (1 - t) / 0.1 : 1 });
      }
      petals.push(s._a(pt, frames, { duration: dur + i * 40, delay: i * 55, easing: 'linear' }));
    }
    s._a(ctx.src, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0.55, filter: 'blur(1px)', offset: 0.5 }, { opacity: 1, filter: 'blur(0)' }], { duration: dur });
    await petals.at(-1).finished;
    s._alive(run);
    // and gather back into the word, softly.
    const g = s._a(fly, [
      { opacity: 0, transform: at(a, b, tfs * 0.92), filter: 'blur(6px)' },
      { opacity: 1, transform: at(a, b, tfs), filter: 'blur(0)' },
    ], { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    const rp = ring(s, b, tier, { pad: 4, radius: 999 });
    s._a(rp, [{ opacity: 0.8, transform: 'scale(0.8)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 900, easing: 'ease-out' });
    await g.finished;
    s._alive(run);
    return { end: at(a, b, tfs) };
  },

  wobble: async (s, ctx) => {
    const { fly, a, b, tfs, tier, run, p } = ctx;
    fly.classList.add('jelly');
    const h = fly.offsetHeight || a.h;
    const T = (x, y) => `translate(${r2(x)}px, ${r2(y)}px)`;
    // Scale is around the centre: shift down by what the squash takes off, so the bottom stays planted.
    const sq = (x, y, k, sx, sy, rot = 0) => `${T(x, y + (h * k * (1 - sy)) / 2)} rotate(${r2(rot)}deg) scale(${r2(k * sx)}, ${r2(k * sy)})`;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dir = dx >= 0 ? 1 : -1;

    // A little trampoline pops up under the word.
    const tw = Math.max(84, Math.min(220, a.w * 0.95));
    const x0 = a.x - tw / 2;
    const x1 = a.x + tw / 2;
    const y = a.y + h / 2 + 6;
    const bed = (d) => `path("M ${r2(x0)} ${r2(y)} Q ${r2(a.x)} ${r2(y + d)} ${r2(x1)} ${r2(y)}")`;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'tramp');
    svg.dataset.tier = tier;
    svg.style.transformOrigin = `${r2(a.x)}px ${r2(y)}px`;
    const legs = document.createElementNS(NS, 'path');
    legs.setAttribute('class', 'legs');
    legs.setAttribute('d', `M ${r2(x0 + 6)} ${r2(y)} l -9 20 M ${r2(x1 - 6)} ${r2(y)} l 9 20`);
    const net = document.createElementNS(NS, 'path');
    net.setAttribute('class', 'bed');
    net.setAttribute('d', `M ${r2(x0)} ${r2(y)} Q ${r2(a.x)} ${r2(y)} ${r2(x1)} ${r2(y)}`);
    svg.append(legs, net);
    s.$('.layer').append(svg);
    s._a(svg, [{ opacity: 0, transform: 'scale(0.2, 0.2)' }, { opacity: 1, transform: 'scale(1, 1)' }], { duration: 240, easing: 'cubic-bezier(0.3, 1.8, 0.5, 1)' });

    // Crouch: the word sinks into the net and the net dips with it.
    const crouch = Math.round(220 + p.squash * 400);
    const dip = 20;
    s._a(net, [{ d: bed(0) }, { d: bed(dip) }], { duration: crouch, delay: 120, easing: 'cubic-bezier(0.45, 0, 0.6, 1)' });
    const c1 = s._a(fly, [{ transform: sq(0, 0, 1, 1, 1) }, { transform: sq(0, dip, 1, 1.3, 0.68) }], { duration: crouch, delay: 120, easing: 'cubic-bezier(0.45, 0, 0.6, 1)' });
    await c1.finished;
    s._alive(run);

    // Boing: the net throws the word up on a high arc (a parabola, so constant speed across).
    s._a(net, [{ d: bed(dip) }, { d: bed(-16), offset: 0.22 }, { d: bed(8), offset: 0.45 }, { d: bed(-4), offset: 0.68 }, { d: bed(0) }], { duration: 640, easing: 'ease-out' });
    s._a(svg, [{ opacity: 1 }, { opacity: 0 }], { duration: 280, delay: 560 });
    const p0 = { x: 0, y: dip };
    const p1 = { x: dx, y: dy };
    const c = { x: dx / 2, y: Math.min(p0.y, p1.y) - (Math.hypot(dx, dy) * 0.42 + 70) };
    const steps = 28;
    const frames = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x = u * u * p0.x + 2 * u * t * c.x + t * t * p1.x;
      const yy = u * u * p0.y + 2 * u * t * c.y + t * t * p1.y;
      const k = 1 + (tfs - 1) * t;
      const v = Math.abs(Math.cos(Math.PI * t)) * 0.9 * (p.overshoot ? 1 : 0.5);
      frames.push({ offset: t, transform: `${T(x, yy)} rotate(${r2(dir * 14 * Math.sin(Math.PI * t))}deg) scale(${r2(k * (1 - 0.24 * v))}, ${r2(k * (1 + 0.3 * v))})` });
    }
    const air = s._a(fly, frames, { duration: p.flight + Math.round(Math.hypot(dx, dy) * 0.3), easing: 'linear' });
    await air.finished;
    s._alive(run);

    // Splat: a jelly squish, one small hop, and it wobbles to rest; candy bits splash out.
    const k = tfs;
    const end = `${T(dx, dy)} rotate(0deg) scale(${r2(k)}, ${r2(k)})`;
    splash(s, { x: b.x, y: b.y + (h * k) / 2 }, { n: 6, spread: Math.max(16, b.w * 0.25), rise: 26 });
    const sv = p.overshoot ? 1 : 0.5;
    const land = s._a(fly, [
      { offset: 0, transform: frames.at(-1).transform },
      { offset: 0.16, transform: sq(dx, dy, k, 1 + 0.48 * sv, 1 - 0.42 * sv) },
      { offset: 0.34, transform: sq(dx, dy, k, 1 - 0.2 * sv, 1 + 0.24 * sv) },
      { offset: 0.5, transform: sq(dx, dy - 16 * sv, k, 0.96, 1.06) },
      { offset: 0.64, transform: sq(dx, dy, k, 1 + 0.18 * sv, 1 - 0.16 * sv) },
      { offset: 0.78, transform: sq(dx, dy, k, 1 - 0.06 * sv, 1 + 0.06 * sv) },
      { offset: 0.9, transform: sq(dx, dy, k, 1 + 0.02 * sv, 1 - 0.02 * sv) },
      { offset: 1, transform: end },
    ], { duration: 680, easing: 'ease-out' });
    await land.finished;
    s._alive(run);
    return { end };
  },

  atlas: async (s, ctx) => {
    const { fly, a, b, tfs, tier, run, p } = ctx;
    fly.classList.add('flight');
    const dir = b.x >= a.x ? 1 : -1;
    const T = (x, y) => `translate(${r2(x)}px, ${r2(y)}px)`;

    // Taxi: roll a short way along a runway centreline, gathering speed.
    const taxi = 30 * dir;
    const line = add(s, 'i', 'cline', { tier, style: { left: `${r2(dir > 0 ? a.left : a.left + a.w - 160)}px`, top: `${r2(a.y + a.h * 0.5 + 8)}px` } });
    s._a(line, [{ opacity: 0, backgroundPositionX: '0px' }, { opacity: 1, backgroundPositionX: `${-dir * 36}px`, offset: 0.6 }, { opacity: 0, backgroundPositionX: `${-dir * 60}px` }], { duration: 900, easing: 'linear' });
    const tx = s._a(fly, [
      { transform: `${T(0, 0)} rotate(0deg) scale(1, 1)` },
      { transform: `${T(taxi * 0.25, 0)} rotate(0deg) scale(1, 1)`, offset: 0.5 },
      { transform: `${T(taxi, 0)} rotate(0deg) scale(1, 1)` },
    ], { duration: 380, easing: 'cubic-bezier(0.5, 0, 0.9, 0.7)' });
    await tx.finished;
    s._alive(run);

    // Take-off: a long climb, a level cruise and a descent onto the target, along a cubic flight path.
    const p0 = { x: a.x + taxi, y: a.y };
    const p3 = { x: b.x, y: b.y };
    const span = Math.abs(p3.x - p0.x);
    const top = Math.min(p0.y, p3.y) - Math.max(80, span * 0.3);
    const c1 = { x: p0.x + (p3.x - p0.x) * 0.42, y: top };
    const c2 = { x: p0.x + (p3.x - p0.x) * 0.72, y: top };
    const dur = Math.round(p.flight * 1.25 + Math.hypot(p3.x - p0.x, p3.y - p0.y) * 0.35);
    const steps = 36;
    const pts = Array.from({ length: steps + 1 }, (_, i) => cubic(p0, c1, c2, p3, i / steps));
    const heading = (i) => {
      const q = pts[Math.min(steps, i + 1)];
      const r = pts[Math.max(0, i - 1)];
      return Math.atan2(q.y - r.y, q.x - r.x) * (180 / Math.PI);
    };
    // Bank with the climb and the descent, level at both ends.
    const bankAt = (i) => {
      const h = heading(i);
      const rel = dir > 0 ? h : (h > 0 ? 180 - h : -180 - h);
      return Math.max(-12, Math.min(12, rel)) * dir * Math.sqrt(Math.sin((Math.PI * i) / steps));
    };
    const frames = pts.map((pt, i) => {
      const t = i / steps;
      const alt = Math.sin(Math.PI * t);
      const k = 1 + (tfs - 1) * t * t;
      return {
        offset: t,
        transform: `${T(pt.x - a.x, pt.y - a.y)} rotate(${r2(i === steps ? 0 : bankAt(i))}deg) scale(${r2(k * (1 - 0.08 * alt))}, ${r2(k * (1 - 0.08 * alt))})`,
        filter: `drop-shadow(0px ${r2(14 * alt)}px ${r2(6 * alt)}px rgb(6 22 51 / ${r2(0.35 * alt)}))`,
      };
    });
    const flight = s._a(fly, frames, { duration: dur, easing: 'cubic-bezier(0.42, 0, 0.3, 1)' });

    // The plane flies a beat ahead of the word, and lays the dotted path behind it.
    const plane = add(s, 'i', 'plane', { tier });
    plane.innerHTML = PLANE;
    const lead = 3;
    const pf = pts.map((_, i) => {
      const j = Math.min(steps, i + lead);
      const pt = pts[j];
      const t = i / steps;
      return {
        offset: t,
        transform: `${T(pt.x, pt.y)} rotate(${r2(heading(j))}deg) scale(1, ${dir})`,
        opacity: t < 0.06 ? t / 0.06 : t > 0.9 ? (1 - t) / 0.1 : 1,
      };
    });
    s._a(plane, pf, { duration: dur, easing: 'cubic-bezier(0.42, 0, 0.3, 1)' });
    const hold = dur + 520;
    for (let i = 2; i < steps - 1; i += 2) {
      const pt = pts[i];
      const dot = add(s, 'i', 'fdot', { tier, style: { left: `${r2(pt.x)}px`, top: `${r2(pt.y)}px` } });
      // Roughly when the plane passes over it (the flight is eased, so this is approximate on purpose).
      const on = Math.min(0.9, Math.max(0, ((i - lead) / steps) * (dur / hold)));
      s._a(dot, [
        { offset: 0, opacity: 0, transform: 'scale(0)' },
        { offset: on, opacity: 0, transform: 'scale(0)' },
        { offset: on + 0.03, opacity: 1, transform: 'scale(1.4)' },
        { offset: on + 0.06, opacity: 0.85, transform: 'scale(1)' },
        { offset: Math.max(on + 0.07, 0.86), opacity: 0.85, transform: 'scale(1)' },
        { offset: 1, opacity: 0, transform: 'scale(0.6)' },
      ], { duration: hold, easing: 'linear' });
    }
    await flight.finished;
    s._alive(run);

    // Touchdown: the runway lights run under the target in the direction of landing, and a ripple spreads.
    const n = Math.max(5, Math.min(9, Math.round(b.w / 14)));
    for (let i = 0; i < n; i++) {
      const xi = b.left - 6 + ((b.w + 12) * (dir > 0 ? i : n - 1 - i)) / (n - 1);
      const lt = add(s, 'i', 'rlight', { tier, style: { left: `${r2(xi)}px`, top: `${r2(b.top + b.h + 7)}px` } });
      s._a(lt, [
        { opacity: 0, transform: 'scale(0.4)' },
        { opacity: 1, transform: 'scale(1.5)', offset: 0.18 },
        { opacity: 1, transform: 'scale(1)', offset: 0.4 },
        { opacity: 0.9, transform: 'scale(1)', offset: 0.75 },
        { opacity: 0, transform: 'scale(0.8)' },
      ], { duration: 1000, delay: i * 45, easing: 'ease-out' });
    }
    const rg = ring(s, b, tier, { pad: 5, radius: 6 });
    rg.classList.add('runway');
    s._a(rg, [{ opacity: 0.9, transform: 'scale(1, 1)' }, { opacity: 0, transform: 'scale(1.35, 1.6)' }], { duration: 700, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' });
    return { end: frames.at(-1).transform };
  },

  lapcount: playhead.travel,
};

/* ---------------- pay: how the money moves ---------------- */

const pay = {
  base: async (s, from, to, run, sym) => {
    // Approved: the rings that marked what was waiting go, or they would hang over the receipt.
    for (const rg of s.shadowRoot.querySelectorAll('.layer .ring-hit[data-tier="costly"]')) s._a(rg, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
    const { path, len } = svgPath(s, `M ${r2(from.x)} ${r2(from.y)} L ${r2(to.x)} ${r2(to.y)}`, 'write');
    const a1 = s._a(path, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 500, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    const tag = add(s, 'i', 'tick', { text: sym, style: { left: `${to.x}px`, top: `${to.y}px` } });
    await a1.finished; s._alive(run);
    s._a(tag, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(-18px)' }], { duration: 300, easing: 'ease-out' });
    s._a(path, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 300 });
    await s._wait(500, run);
    s._a(tag, [{ opacity: 1, transform: 'translateY(-18px)' }, { opacity: 0, transform: 'translateY(-26px)' }], { duration: 240, easing: 'ease-in' });
  },
  bonk: async (s, from, to, run, sym, p) => {
    const coins = Array.from({ length: 9 }, (_, i) => {
      const c = add(s, 'i', 'coin', { text: sym, style: { left: `${from.x}px`, top: `${from.y}px` } });
      const frames = flightFrames(from, { x: to.x + (i % 3 - 1) * 14, y: to.y }, { lift: 0.8 + (i % 4) * 0.35, stretch: 0, tilt: 0, steps: 20 });
      frames.forEach((f, k) => { f.transform += ` rotate(${k * 36}deg)`; });
      frames[0].opacity = 0; frames[2].opacity = 1; frames.at(-2).opacity = 1; frames.at(-1).opacity = 0;
      return s._a(c, frames, { duration: Math.round(p.flight * 0.75), delay: i * 70, easing: s._flyEase });
    });
    coins.forEach((a) => a.finished.then(() => { if (s._run === run) jolt(s, 2); }).catch(() => {}));
    await Promise.all(coins.map((c) => c.finished)); s._alive(run);
    burst(s, to, 'write', 10, 50);
  },
  orvelle: async (s, from, to, run) => {
    const seam = sew(s, `M ${r2(from.x)} ${r2(from.y)} Q ${r2((from.x + to.x) / 2 + 60)} ${r2((from.y + to.y) / 2)}, ${r2(to.x)} ${r2(to.y)}`, 'write', 'gold');
    const a1 = seam.draw(1300, 'cubic-bezier(0.45, 0, 0.25, 1)');
    await a1.finished; s._alive(run);
    s._a(s.$('[data-card]'), [{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: '0 0 0 6px color-mix(in srgb, var(--vg-ok) 25%, transparent)', offset: 0.4 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1100 });
    s._a(seam.svg, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 300 });
    await s._wait(600, run);
  },
  segfault: async (s, from, to, run) => {
    const bar = add(s, 'i', 'tbar', { text: '', style: { left: `${to.x - 70}px`, top: `${to.y - 36}px` } });
    const fillEl = document.createElement('b'); bar.append('[', fillEl, ']');
    const a1 = s._a(fillEl, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'steps(10, end)' });
    s._a(bar, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, easing: 'steps(1)' });
    await a1.finished; s._alive(run);
    s._a(bar, [{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 360, easing: 'steps(1, end)' });
    await s._wait(300, run);
  },
  overprint: async (s, from, to, run, sym) => {
    const tickets = Array.from({ length: 4 }, (_, i) => {
      const tk = add(s, 'i', 'ticket', { text: `${sym}`, style: { left: `${from.x}px`, top: `${from.y}px` } });
      return s._a(tk, [
        { opacity: 0, transform: 'translate(0,0) rotate(-10deg)' },
        { opacity: 1, transform: 'translate(0,0) rotate(-10deg)', offset: 0.1 },
        { opacity: 1, transform: `translate(${r2(to.x - from.x)}px, ${r2(to.y - from.y - i * 5)}px) rotate(${(i % 2 ? 6 : -4)}deg)`, offset: 0.85 },
        { opacity: 0, transform: `translate(${r2(to.x - from.x)}px, ${r2(to.y - from.y - i * 5)}px) rotate(${(i % 2 ? 6 : -4)}deg)` },
      ], { duration: 520, delay: i * 120, easing: 'cubic-bezier(0.7, 0, 0.1, 1)' });
    });
    await Promise.all(tickets.map((t) => t.finished)); s._alive(run);
  },
  fern: async (s, from, to, run) => {
    const seeds = Array.from({ length: 6 }, (_, i) => {
      const pt = add(s, 'i', 'petal', { tier: 'write', style: { left: `${from.x}px`, top: `${from.y}px` } });
      const frames = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12; const e = t * t * (3 - 2 * t);
        frames.push({ offset: t, transform: `translate(${r2((to.x - from.x) * e + Math.sin(t * 6 + i) * 12)}px, ${r2((to.y - from.y) * e - Math.sin(Math.PI * t) * (30 + i * 8))}px)`, opacity: t > 0.9 ? (1 - t) * 10 : 1 });
      }
      return s._a(pt, frames, { duration: 1500, delay: i * 90, easing: 'linear' });
    });
    await Promise.all(seeds.map((a) => a.finished)); s._alive(run);
    const rp = add(s, 'i', 'ring-hit', { tier: 'write', style: { left: `${to.x - 30}px`, top: `${to.y - 30}px`, width: '60px', height: '60px', borderRadius: '999px' } });
    s._a(rp, [{ opacity: 0.8, transform: 'scale(0.5)' }, { opacity: 0, transform: 'scale(1.8)' }], { duration: 1000, easing: 'ease-out' });
  },
  wobble: async (s, from, to, run) => {
    // A gumball machine pops up over the money and a candy chute curls down to where it goes.
    const top = { x: from.x + (to.x - from.x) * 0.1, y: Math.min(from.y, to.y) - 128 };
    const globe = add(s, 'i', 'globe', { style: { left: `${r2(top.x)}px`, top: `${r2(top.y)}px` } });
    s._a(globe, [
      { offset: 0, opacity: 0, transform: 'scale(0.2, 0.2)' },
      { offset: 0.45, opacity: 1, transform: 'scale(1.25, 0.78)' },
      { offset: 0.7, opacity: 1, transform: 'scale(0.9, 1.12)' },
      { offset: 0.86, opacity: 1, transform: 'scale(1.04, 0.97)' },
      { offset: 1, opacity: 1, transform: 'scale(1, 1)' },
    ], { duration: 560, easing: 'ease-out' });
    const sx = top.x;
    const sy = top.y + 36;
    const ex = to.x;
    const ey = to.y - 16;
    const d = `M ${r2(sx)} ${r2(sy)} C ${r2(sx)} ${r2(sy + 70)}, ${r2(ex + (sx - ex) * 0.15)} ${r2(ey - 110)}, ${r2(ex)} ${r2(ey)}`;
    const rim = svgPath(s, d, 'write', 'trace chute rim');
    const lane = svgPath(s, d, 'write', 'trace chute');
    s._a(rim.path, [{ strokeDashoffset: rim.len }, { strokeDashoffset: 0 }], { duration: 420, delay: 200, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    const drawn = s._a(lane.path, [{ strokeDashoffset: lane.len }, { strokeDashoffset: 0 }], { duration: 420, delay: 200, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    await drawn.finished;
    s._alive(run);
    // Gumballs drop out one by one, roll down faster and faster, bounce at the bottom and pop in.
    const balls = Array.from({ length: 7 }, (_, i) => {
      const g = cssVar(add(s, 'i', 'gumball', { style: { offsetPath: `path('${d}')` } }), '--c', CANDY[i % CANDY.length]);
      const px = ((i % 3) - 1) * 12;
      return s._a(g, [
        { offset: 0, opacity: 0, offsetDistance: '0%', translate: '0px -10px' },
        { offset: 0.1, opacity: 1, offsetDistance: '0%', translate: '0px 0px', easing: 'cubic-bezier(0.55, 0, 0.85, 0.55)' },
        { offset: 0.68, opacity: 1, offsetDistance: '100%', translate: '0px 0px', easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' },
        { offset: 0.8, opacity: 1, offsetDistance: '100%', translate: `${px}px -22px`, easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)' },
        { offset: 0.9, opacity: 1, offsetDistance: '100%', translate: `${px}px 6px` },
        { offset: 1, opacity: 0, offsetDistance: '100%', translate: `${px}px 10px` },
      ], { duration: 1050, delay: i * 120, easing: 'linear' });
    });
    balls.forEach((b, i) => b.finished.then(() => {
      if (s._run === run && i % 2 === 0) splash(s, to, { n: 2, spread: 14, rise: 18, cls: 'sprinkle', duration: 420 });
    }).catch(() => {}));
    await Promise.all(balls.map((b) => b.finished));
    s._alive(run);
    s._a(s.$('[data-card]'), [
      { transform: 'scale(1, 1)' }, { transform: 'scale(1.25, 0.8)', offset: 0.25 }, { transform: 'scale(0.9, 1.12)', offset: 0.5 },
      { transform: 'scale(1.05, 0.96)', offset: 0.75 }, { transform: 'scale(1, 1)' },
    ], { duration: 520, easing: 'ease-out' });
    s._a(globe, [{ opacity: 1, transform: 'scale(1, 1)' }, { opacity: 0, transform: 'scale(0.3, 0.3)' }], { duration: 320, delay: 120, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' });
    s._a(rim.svg, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 120 });
    s._a(lane.svg, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 120 });
    await s._wait(420, run);
  },
  atlas: async (s, from, to, run) => {
    // A boarding pass slides up, its stub is torn along the perforation and flies to where the money goes.
    const w = s._world();
    const amt = s.$('[data-slot="amount"] .v')?.textContent || '';
    const pass = add(s, 'i', 'bpass', { style: { left: `${r2(from.x - 70)}px`, top: `${r2(from.y - 76)}px` } });
    const part = (cls, kicker, value) => {
      const el = document.createElement('span');
      el.className = cls;
      const k = document.createElement('small');
      k.textContent = kicker;
      const v = document.createElement('b');
      v.textContent = value;
      el.append(k, v);
      return el;
    };
    const main = part('main', 'Boarding pass', w.order);
    const stub = part('stub', w.actionLabel, amt);
    pass.append(main, stub);
    const inn = s._a(pass, [
      { opacity: 0, transform: 'translateY(26px) rotate(-5deg) scale(0.9)' },
      { opacity: 1, transform: 'translateY(0px) rotate(-2deg) scale(1)' },
    ], { duration: 380, easing: 'cubic-bezier(0.16, 0.84, 0.3, 1)' });
    await inn.finished;
    s._alive(run);
    // Two tugs, then it tears.
    const tear = s._a(stub, [
      { offset: 0, transform: 'translate(0px, 0px) rotate(0deg)' },
      { offset: 0.25, transform: 'translate(1px, 0px) rotate(4deg)' },
      { offset: 0.4, transform: 'translate(0px, 0px) rotate(1deg)' },
      { offset: 0.65, transform: 'translate(2px, 0px) rotate(7deg)' },
      { offset: 1, transform: 'translate(12px, 6px) rotate(16deg)' },
    ], { duration: 460, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' });
    await tear.finished;
    s._alive(run);
    const sc = s._center(stub);
    const arcF = flightFrames(sc, to, { lift: 0.4, stretch: 0, tilt: 0, steps: 20 });
    const flyStub = s._a(stub, arcF.map((f, i) => {
      const t = i / (arcF.length - 1);
      const tr = f.transform.replace(/ rotate\([^)]*\) scale\([^)]*\)$/, '');
      return { offset: f.offset, transform: `${tr} translate(12px, 6px) rotate(${r2(16 - t * 26)}deg) scale(${r2(1 - t * 0.45)})` };
    }), { duration: 720, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
    s._a(main, [{ opacity: 1, transform: 'translateX(0px)' }, { opacity: 0, transform: 'translateX(-24px)' }], { duration: 360, delay: 120, easing: 'ease-in' });
    await flyStub.finished;
    s._alive(run);
    s._a(pass, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
    s._a(s.$('[data-card]'), [{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: '0 0 0 5px var(--vg-signal, #ffd400)', offset: 0.3 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 700 });
    await s._wait(420, run);
  },
  lapcount: playhead.pay,
};

/* ---------------- stamp: how "done" lands ---------------- */

const stamp = {
  base: (s, el) => s._a(el, [{ opacity: 0, transform: 'rotate(-8deg)', clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, transform: 'rotate(-8deg)', clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }),
  bonk: (s, el, p) => {
    const a = s._a(el, [
      { opacity: 0, transform: 'rotate(-30deg) scale(2.6)' },
      { opacity: 1, transform: 'rotate(-8deg) scale(1)', offset: 0.5 },
      { opacity: 1, transform: `rotate(-8deg) scale(${1 + p.squash * 0.7}, ${1 - p.squash * 0.7})`, offset: 0.7 },
      { opacity: 1, transform: 'rotate(-8deg) scale(1)' },
    ], { duration: 520, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' });
    a.finished.then(() => { jolt(s, 8); burst(s, s._center(el), 'write', 12, 70); }).catch(() => {});
    return a;
  },
  orvelle: (s, el) => s._a(el, [
    { opacity: 0, transform: 'rotate(-8deg) scale(1.08)', filter: 'blur(8px)' },
    { opacity: 1, transform: 'rotate(-8deg) scale(1)', filter: 'blur(0)' },
  ], { duration: 1200, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }),
  segfault: (s, el) => s._a(el, [
    { opacity: 0, transform: 'rotate(0deg)', easing: 'steps(1, end)' },
    { opacity: 1, transform: 'rotate(0deg)', offset: 0.2, easing: 'steps(1, end)' },
    { opacity: 0, transform: 'rotate(0deg)', offset: 0.35, easing: 'steps(1, end)' },
    { opacity: 1, transform: 'rotate(0deg) translateX(2px)', offset: 0.5, easing: 'steps(1, end)' },
    { opacity: 1, transform: 'rotate(0deg)' },
  ], { duration: 420 }),
  overprint: (s, el) => s._a(el, [
    { opacity: 0, transform: 'rotate(-18deg) scale(1.5)', boxShadow: '0 0 0 0 transparent' },
    { opacity: 1, transform: 'rotate(-8deg) scale(0.94)', boxShadow: '0 0 0 5px color-mix(in srgb, var(--vg-ok) 35%, transparent)', offset: 0.45 },
    { opacity: 1, transform: 'rotate(-8deg) scale(1)', boxShadow: '0 0 0 0 transparent' },
  ], { duration: 380, easing: 'cubic-bezier(0.9, 0, 0.2, 1)' }),
  fern: (s, el) => {
    const c = s._center(el);
    const rp = add(s, 'i', 'ring-hit', { tier: 'write', style: { left: `${c.x - 48}px`, top: `${c.y - 48}px`, width: '96px', height: '96px', borderRadius: '999px' } });
    s._a(rp, [{ opacity: 0.7, transform: 'scale(0.7)' }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 1400, easing: 'ease-out', delay: 200 });
    return s._a(el, [
      { opacity: 0, transform: 'rotate(-8deg) scale(0.82)', filter: 'blur(5px)' },
      { opacity: 1, transform: 'rotate(-8deg) scale(1)', filter: 'blur(0)' },
    ], { duration: 1100, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
  },
  wobble: (s, el) => {
    // A big sticker: peeled off its backing (which flutters away), swung over and slapped on, then it wobbles.
    const c = s._center(el);
    const run = s._run;
    const liner = add(s, 'i', 'liner', { style: { left: `${r2(c.x - 52)}px`, top: `${r2(c.y - 52)}px` } });
    const lx = -60;
    const ly = -150;
    const held = `translate(${lx}px, ${ly}px) rotate(-20deg) scale(1.45)`;
    s._a(liner, [
      { offset: 0, opacity: 0, transform: held },
      { offset: 0.12, opacity: 1, transform: held },
      { offset: 0.3, opacity: 1, transform: held },
      { offset: 0.65, opacity: 0.9, transform: `translate(${lx - 120}px, ${ly + 40}px) rotate(-120deg) scale(1.1)` },
      { offset: 1, opacity: 0, transform: `translate(${lx - 170}px, ${ly + 260}px) rotate(-200deg) scale(0.9)` },
    ], { duration: 1300, easing: 'cubic-bezier(0.3, 0, 0.6, 1)' });
    const none = 'polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)';
    const all = 'polygon(0% 0%, 200% 0%, 200% 200%, 0% 200%)';
    const flat = 'drop-shadow(0px 3px 0px rgb(40 0 60 / 0.25))';
    const a = s._a(el, [
      { offset: 0, opacity: 0, transform: held, clipPath: none, filter: 'drop-shadow(0px 0px 0px rgb(40 0 60 / 0))' },
      { offset: 0.12, opacity: 1, transform: held, clipPath: none, filter: 'drop-shadow(0px 0px 0px rgb(40 0 60 / 0))' },
      { offset: 0.3, opacity: 1, transform: `translate(${lx + 8}px, ${ly - 18}px) rotate(-12deg) scale(1.5)`, clipPath: 'polygon(0% 0%, 140% 0%, 0% 140%, 0% 140%)', filter: 'drop-shadow(0px 22px 14px rgb(40 0 60 / 0.3))' },
      { offset: 0.44, opacity: 1, transform: `translate(${lx * 0.4}px, ${ly * 0.5}px) rotate(-2deg) scale(1.55)`, clipPath: all, filter: 'drop-shadow(0px 30px 18px rgb(40 0 60 / 0.28))' },
      { offset: 0.56, opacity: 1, transform: 'translate(0px, 0px) rotate(-10deg) scale(1.28, 0.74)', clipPath: all, filter: flat },
      { offset: 0.68, opacity: 1, transform: 'translate(0px, 0px) rotate(-7deg) scale(0.86, 1.14)', clipPath: all, filter: flat },
      { offset: 0.8, opacity: 1, transform: 'translate(0px, 0px) rotate(-8.5deg) scale(1.07, 0.94)', clipPath: all, filter: flat },
      { offset: 0.9, opacity: 1, transform: 'translate(0px, 0px) rotate(-7.8deg) scale(0.98, 1.02)', clipPath: all, filter: flat },
      { offset: 1, opacity: 1, transform: 'translate(0px, 0px) rotate(-8deg) scale(1, 1)', clipPath: all, filter: flat },
    ], { duration: 1300, easing: 'linear' });
    // Slap: candy sprinkles fly out and the big number wobbles.
    s._wait(1300 * 0.56, run).then(() => {
      splash(s, c, { n: 10, spread: 30, rise: 40, cls: 'sprinkle', duration: 640 });
      const big = s.$('.receipt .big');
      if (big) s._a(big, [{ transform: 'scale(1, 1)' }, { transform: 'scale(1.12, 0.86)', offset: 0.3 }, { transform: 'scale(0.95, 1.06)', offset: 0.6 }, { transform: 'scale(1, 1)' }], { duration: 480, easing: 'ease-out' });
    }).catch(() => {});
    return a;
  },
  atlas: (s, el) => {
    // The passport stamp comes down from above, hits, lifts away; the visa is left in ink, dated today.
    const c = s._center(el);
    const tool = add(s, 'i', 'stool', { style: { left: `${r2(c.x - c.w / 2 - 6)}px`, top: `${r2(c.y - c.h / 2 - 6)}px`, width: `${r2(c.w + 12)}px`, height: `${r2(c.h + 12)}px` } });
    s._a(tool, [
      { offset: 0, opacity: 0, transform: 'translate(18px, -60px) rotate(-14deg) scale(1.5)', boxShadow: '0px 60px 40px -20px rgb(6 22 51 / 0.1)' },
      { offset: 0.18, opacity: 1, transform: 'translate(12px, -46px) rotate(-12deg) scale(1.38)', boxShadow: '0px 50px 34px -20px rgb(6 22 51 / 0.2)' },
      { offset: 0.42, opacity: 1, transform: 'translate(0px, 0px) rotate(-6deg) scale(1)', boxShadow: '0px 4px 6px -2px rgb(6 22 51 / 0.5)' },
      { offset: 0.5, opacity: 1, transform: 'translate(0px, 1px) rotate(-6deg) scale(0.98)', boxShadow: '0px 2px 3px -1px rgb(6 22 51 / 0.5)' },
      { offset: 0.78, opacity: 0.8, transform: 'translate(-14px, -50px) rotate(-2deg) scale(1.35)', boxShadow: '0px 50px 34px -20px rgb(6 22 51 / 0.2)' },
      { offset: 1, opacity: 0, transform: 'translate(-20px, -70px) rotate(0deg) scale(1.45)', boxShadow: '0px 60px 40px -20px rgb(6 22 51 / 0.1)' },
    ], { duration: 1150, easing: 'cubic-bezier(0.5, 0, 0.75, 0.4)' });
    return s._a(el, [
      { offset: 0, opacity: 0, transform: 'rotate(-6deg) scale(1.04)', filter: 'blur(0px)' },
      { offset: 0.42, opacity: 0, transform: 'rotate(-6deg) scale(1.04)', filter: 'blur(0px)' },
      { offset: 0.44, opacity: 1, transform: 'rotate(-6deg) scale(1.02)', filter: 'blur(0.8px)' },
      { offset: 0.7, opacity: 0.95, transform: 'rotate(-6deg) scale(1)', filter: 'blur(0px)' },
      { offset: 1, opacity: 0.92, transform: 'rotate(-6deg) scale(1)', filter: 'blur(0px)' },
    ], { duration: 1150, easing: 'linear' });
  },
  lapcount: playhead.stamp,
};

export const CHOREO_NAMES = { base: 'trace', bonk: 'cartoon', orvelle: 'ink', segfault: 'terminal', overprint: 'print', fern: 'drift', wobble: 'jelly', atlas: 'flight', lapcount: 'playhead' };

export function choreo(id) {
  const k = id in CHOREO_NAMES ? id : 'base';
  return { name: CHOREO_NAMES[k], speak: speak[k], travel: travel[k], pay: pay[k], stamp: stamp[k] };
}

/** Styles for the elements the choreographies add to the scene's layer. */
export const choreoCss = `
  .layer [data-tier="read"] { --tc: var(--vg-read); --tc-soft: var(--vg-read-soft); }
  .layer [data-tier="write"] { --tc: var(--vg-write); --tc-soft: var(--vg-write-soft); }
  .layer [data-tier="costly"] { --tc: var(--vg-costly); --tc-soft: var(--vg-costly-soft); }
  .layer svg.trace { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .layer svg.trace path { fill: none; stroke: var(--tc); stroke-width: 2; stroke-linecap: round; }
  .layer svg.sew .stitches { stroke: var(--vg-fg); stroke-width: 2.4; stroke-dasharray: 9 6; }
  .layer svg.sew.gold .stitches { stroke: var(--vg-ok); }
  .layer svg.sew .cover { stroke: #fff; stroke-width: 8; stroke-linecap: butt; }
  .layer .needle { position: absolute; left: 0; top: 0; width: 46px; height: 5px; margin: -2.5px 0 0 -4px; offset-anchor: 0 50%; opacity: 0; color: var(--vg-fg);
    background: radial-gradient(ellipse 5px 1.2px at 8px 50%, var(--vg-bg) 98%, transparent) no-repeat, currentColor; clip-path: polygon(0 50%, 5% 0, 22% 0, 100% 50%, 22% 100%, 5% 100%); }
  .layer .dot { position: absolute; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: var(--tc); box-shadow: 0 0 0 4px var(--tc-soft); offset-rotate: 0deg; }
  .layer .ring-hit { position: absolute; border: 2px solid var(--tc); opacity: 0; }
  .layer .spark { position: absolute; width: 26px; height: 7px; margin: -3.5px 0 0 -13px; border-radius: 7px; border: 2px solid var(--vg-fg); background: var(--tc); transform-origin: center; opacity: 0; }
  .layer .fly.ink { background: transparent; border-color: transparent; color: var(--vg-fg); font-style: italic; }
  .layer .fly.term { background: transparent; border: 0; color: var(--tc); border-radius: 0; }
  .layer .cursor { position: absolute; width: 0.6em; background: var(--tc); opacity: 0; font-size: 14px; }
  .layer .fly.paper { background: var(--vg-surface); color: var(--vg-fg); border: 1.5px solid var(--vg-fg); border-radius: 1px; box-shadow: 6px 6px 0 var(--tc); }
  .layer .fly.plate { background: transparent; color: var(--tc); box-shadow: none; mix-blend-mode: multiply; }
  .layer .petal { position: absolute; width: 15px; height: 10px; margin: -5px 0 0 -7px; border-radius: 60% 0 60% 0; background: var(--tc); opacity: 0; }
  .layer .tick { position: absolute; font: 700 18px/1 var(--vg-font-display); color: var(--vg-ok); opacity: 0; transform: translate(-50%, 0); }
  .layer .tbar { position: absolute; font: 600 15px/1 var(--vg-font-mono); color: var(--vg-ok); opacity: 0; white-space: pre; }
  .layer .tbar b { display: inline-block; width: 10ch; height: 0.8em; vertical-align: -0.05em; background: repeating-linear-gradient(90deg, var(--vg-ok) 0 0.8ch, transparent 0.8ch 1ch); }
  .layer .ticket { position: absolute; width: 46px; height: 28px; margin: -14px 0 0 -23px; display: grid; place-items: center; background: var(--vg-surface); color: var(--vg-ok);
    border: 2px solid var(--vg-ok); font: 800 14px/1 var(--vg-font-display); box-shadow: 3px 3px 0 var(--vg-ok); opacity: 0; }

  /* Wobble: jelly */
  .layer .fly.jelly { border-radius: 999px; border-width: 3px; padding: 0.02em 0.34em 0.08em;
    box-shadow: inset 0 0.14em 0 rgb(255 255 255 / 0.6), inset 0 -0.12em 0 rgb(0 0 0 / 0.12), 0 0.09em 0 var(--tc); }
  .layer svg.tramp { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; opacity: 0; }
  .layer svg.tramp .bed { fill: none; stroke: var(--vg-candy-1, var(--tc)); stroke-width: 7; stroke-linecap: round; }
  .layer svg.tramp .legs { fill: none; stroke: var(--vg-line-strong, var(--vg-fg)); stroke-width: 4; stroke-linecap: round; }
  .layer svg.chute path { stroke: var(--vg-candy-3, #ffd23f); stroke-width: 16; }
  .layer svg.chute.rim path { stroke: var(--vg-line-strong, var(--vg-fg)); stroke-width: 23; }
  .layer .drop, .layer .sprinkle, .layer .gumball { position: absolute; background: var(--c, var(--tc)); opacity: 0; }
  .layer .drop { width: 13px; height: 13px; margin: -6.5px 0 0 -6.5px; border-radius: 50%; box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.6); }
  .layer .sprinkle { width: 15px; height: 6px; margin: -3px 0 0 -7.5px; border-radius: 6px; }
  .layer .gumball { left: 0; top: 0; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%; offset-rotate: 0deg;
    background: radial-gradient(circle at 34% 30%, rgb(255 255 255 / 0.9) 0 3px, transparent 3.5px), var(--c); border: 2.5px solid var(--vg-line-strong, var(--vg-fg)); }
  .layer .globe { position: absolute; width: 70px; height: 70px; margin: -35px 0 0 -35px; border-radius: 50%; opacity: 0;
    border: 3px solid var(--vg-line-strong, var(--vg-fg)); box-shadow: 0 5px 0 var(--vg-line-strong, var(--vg-fg));
    background:
      radial-gradient(circle at 30% 26%, rgb(255 255 255 / 0.85) 0 6px, transparent 7px),
      radial-gradient(circle at 30% 62%, var(--vg-candy-1, #ff6fb5) 0 9px, transparent 10px),
      radial-gradient(circle at 58% 70%, var(--vg-candy-2, #4fd8a8) 0 9px, transparent 10px),
      radial-gradient(circle at 70% 40%, var(--vg-candy-3, #ffd23f) 0 9px, transparent 10px),
      radial-gradient(circle at 46% 42%, var(--vg-candy-4, #6aa8ff) 0 8px, transparent 9px),
      color-mix(in srgb, var(--vg-surface) 70%, transparent); }
  .layer .liner { position: absolute; width: 104px; height: 104px; border-radius: 50%; opacity: 0;
    background: repeating-linear-gradient(45deg, #f6f2ea 0 6px, #ebe5d9 6px 12px); border: 2px dashed #c4b9a6; }

  /* Atlas Air: flight */
  .layer .fly.flight { border-radius: 4px; border: 0; background: var(--vg-ink); color: var(--vg-on-ink);
    box-shadow: inset 0.16em 0 0 var(--tc); padding-left: 0.42em; text-transform: uppercase; letter-spacing: 0.02em; }
  .layer .cline { position: absolute; width: 160px; height: 3px; margin-top: -1.5px; opacity: 0;
    background: repeating-linear-gradient(90deg, var(--vg-signal, var(--vg-ink)) 0 16px, transparent 16px 28px); }
  .layer .plane { position: absolute; left: 0; top: 0; width: 28px; height: 28px; margin: -14px 0 0 -14px; opacity: 0;
    color: var(--vg-signal, var(--vg-ink)); filter: drop-shadow(0 0 1.5px var(--vg-flap, #0a1c3c)) drop-shadow(0 3px 2px rgb(6 22 51 / 0.35)); }
  .layer .plane svg { display: block; width: 100%; height: 100%; }
  .layer .fdot { position: absolute; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: var(--vg-fg); opacity: 0; }
  .layer .rlight { position: absolute; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%; opacity: 0;
    background: var(--vg-signal, #ffd400); box-shadow: 0 0 0 1.5px var(--vg-flap, #0a1c3c), 0 0 10px 3px color-mix(in srgb, var(--vg-signal, #ffd400) 70%, transparent); }
  .layer .ring-hit.runway { border: 3px solid var(--vg-signal, var(--tc)); }
  .layer .bpass { position: absolute; display: flex; height: 64px; opacity: 0; filter: drop-shadow(0 10px 14px rgb(6 22 51 / 0.35)); }
  .layer .bpass > span { display: grid; align-content: center; gap: 4px; padding: 0 12px; }
  .layer .bpass small { font: 700 9px / 1 var(--vg-font-display); letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.85; }
  .layer .bpass b { font: 700 17px / 1 var(--vg-font-mono); white-space: nowrap; }
  .layer .bpass .main { width: 120px; background: var(--vg-flap, #0a1c3c); color: #fff; border-radius: 6px 0 0 6px; }
  .layer .bpass .stub { position: relative; min-width: 78px; background: var(--vg-signal, #ffd400); color: var(--vg-flap, #0a1c3c); border-radius: 0 6px 6px 0;
    border-left: 2px dashed var(--vg-flap, #0a1c3c); transform-origin: 0 0; }
  .layer .stool { position: absolute; border-radius: 12px; opacity: 0;
    background: linear-gradient(160deg, #36507e, #0b1f42 60%); border: 2px solid #061633; }
${playheadCss}`;
