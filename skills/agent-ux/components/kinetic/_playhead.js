// Lapcount's choreography, "playhead". The sentence is recorded on a timeline. Each key word is cut out of the recording
// as a coloured clip, falls onto the lane of its kind, slides along it and stops dead on a tick at its target. The one
// that costs money stops at a marker, and so does the playhead, until you hold to approve. One speed, no ease, no bounce.
// The timeline itself is drawn by _tracks.js. Without one (voice mode) the clip carries the playhead across the stage.
import { add, r2, svgPath } from './_layer.js';
import { REC, MARKER, atOneSpeed, clock, rails } from './_tracks.js';

const PX_PER_MS = 1.1;
const END = 99.6; // % of the timeline: the line is still inside it
/** The mood's tempo, read back from the flight time it scaled (Lapcount's own is 684 ms). */
const tempo = (p) => (p?.flight || 684) / 684;

/**
 * One move, kept for Undo: when it has been played backward it steps aside (`seek`), so the move before it shows again.
 * What this file adds to the layer is therefore invisible unless a move is showing it.
 */
function move(s, el, frames, opts) {
  const a = s._a(el, frames, opts);
  a.persist?.();
  a.seek = true;
  return a;
}
/** On, or off, all at once. */
const on = (s, el, delay = 0) => move(s, el, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay, easing: 'steps(1, start)' });
const off = (s, el, delay = 0) => move(s, el, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay, fill: 'forwards' });

/** Run the playhead from one place to another (in %). */
function seek(s, from, to, { duration, delay = 0 }, amber = false) {
  const head = s.$('.lc-head');
  move(s, head, [{ transform: `translateX(${r2(from)}%)` }, { transform: `translateX(${r2(to)}%)` }], { duration, delay, easing: 'linear' });
  move(s, head.querySelector('.amber'), [{ opacity: amber ? 1 : 0 }, { opacity: amber ? 1 : 0 }], { duration: 1, delay: amber ? delay + duration : 0, fill: amber ? 'forwards' : 'both' });
}

/** The counter in the toolbar reads the playhead, so it is right when the scene is paused, and runs back on Undo. */
function runClock(s) {
  const out = s.$('[data-clock]');
  const head = s.$('.lc-head');
  const ms = Number(s.$('.lc-tracks').dataset.ms);
  if (!out || out.dataset.running) return;
  out.dataset.running = '';
  const tick = () => {
    if (!out.isConnected) return;
    const x = new DOMMatrixReadOnly(getComputedStyle(head).transform).m41;
    const t = clock((x / (head.offsetWidth || 1)) * 100, ms);
    if (out.textContent !== t) out.textContent = t;
    requestAnimationFrame(tick);
  };
  tick();
}

/** A short ruler under a target, with one long tick where the clip stops. */
function ticks(s, b, tier) {
  const w = Math.max(58, b.w + 16);
  return add(s, 'i', 'lc-ticks', { tier, style: { left: `${r2(b.x - w / 2)}px`, top: `${r2(b.top - 5)}px`, width: `${r2(w)}px`, height: `${r2(b.h + 16)}px` } });
}

const shift = (x, y) => `translate(${r2(x)}px, ${r2(y)}px) translate(-50%, -50%)`;

export const playhead = {
  /** Recorded: the playhead crosses the timeline, the voice is drawn behind it, each word lights when it is reached. */
  speak(s, toks) {
    const lens = toks.map((t) => Math.max(3, t.textContent.trim().length) + 1);
    const total = lens.reduce((a, b) => a + b, 0);
    const wave = s.$('.lc-wave');
    const ms = (wave ? Number(s.$('.lc-tracks').dataset.ms) : total * 38) * tempo(s._p);
    let at = 0;
    toks.forEach((t, i) => {
      move(s, t, [{ opacity: 0.16 }, { opacity: 1 }], { duration: 60, delay: (at / total) * ms, easing: 'linear' });
      at += lens[i];
    });
    if (wave) {
      move(s, wave, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: `inset(0 ${100 - REC}% 0 0)` }], { duration: ms, easing: 'linear' });
      seek(s, 0, REC, { duration: ms });
      runClock(s);
    }
    return ms + 60;
  },

  async travel(s, { fly, src, a, b, tier, run, p }) {
    fly.style.display = 'none';
    const speed = PX_PER_MS / tempo(p);
    const costly = tier === 'costly';
    const role = src.dataset.role;
    const lane = s.$(`.lc-clip[data-take="${role}"]`);
    const clip = add(s, 'span', 'lc-go', { tier, text: fly.textContent });
    // The gutter between the words and the phone. When the phone is under them there is none, and the way goes straight down.
    const ph = s._center(s.$('.phone'));
    const beside = ph.left > (lane ? s._center(lane.parentElement) : a).left + 60;
    const gutter = beside ? ph.left - 18 : Infinity;
    // Cut: a frame of blades around the word in the sentence.
    const frame = add(s, 'i', 'lc-blade', { tier, style: { left: `${r2(a.left - 4)}px`, top: `${r2(a.top - 2)}px`, width: `${r2(a.w + 8)}px`, height: `${r2(a.h + 4)}px` } });
    on(s, frame);
    off(s, frame, 420);

    let start = a;
    let points = rails(a, b, gutter);
    if (lane) {
      // The same piece lights up in the recording, falls onto its lane and stays there; a copy goes to work.
      const c = s._center(lane);
      const row = s._center(lane.parentElement);
      const down = { x: c.x, y: c.y };
      start = { x: c.x, y: s._center(s.$('.lc-voice .lc-row')).y };
      const drop = 90 + (c.y - start.y) / speed;
      on(s, s.$(`.lc-cut[data-cut="${role}"]`));
      on(s, lane, drop);
      const stop = row.left + (row.w * MARKER) / 100 - clip.offsetWidth / 2 - 3;
      points = costly ? [start, down, { x: Math.max(c.x, stop), y: c.y }] : [start, ...rails(down, b, gutter)];
      // The playhead rides on the clip's front edge. Once it waits at the marker, later clips pass without it.
      const head = s.$('.lc-head');
      if (!s._lcParked) {
        const edge = ((c.x + clip.offsetWidth / 2 - row.left) / row.w) * 100;
        const to = costly ? MARKER : END;
        seek(s, Math.min(edge, to), to, { duration: Math.max(1, ((to - edge) / 100) * (head.offsetWidth / speed)), delay: drop }, costly);
      }
    }
    clip.style.left = `${r2(start.x)}px`;
    clip.style.top = `${r2(start.y)}px`;
    const { offsets, ms } = atOneSpeed(points, speed);
    const slide = move(s, clip, points.map((q, i) => ({ offset: offsets[i], opacity: 1, transform: shift(q.x - start.x, q.y - start.y) })), { duration: ms, delay: 90, easing: 'linear' });
    if (!lane) {
      const line = add(s, 'i', 'lc-line', { tier });
      move(s, line, points.map((q, i) => ({ offset: offsets[i], transform: `translateX(${r2(q.x + clip.offsetWidth / 2)}px)`, opacity: 1 })), { duration: ms, delay: 90, easing: 'linear' });
      off(s, line, ms + 330);
    }
    await slide.finished;
    s._alive(run);

    if (costly && lane) {
      // Stopped at the marker. A cue runs from there to the button that can release it.
      on(s, s.$('.lc-marker'));
      const last = points.at(-1);
      const edge = last.x + clip.offsetWidth / 2;
      const way = beside
        ? rails({ x: edge, y: last.y }, { ...b, x: b.left - 6 }, gutter)
        : [{ x: edge + 3, y: last.y }, { x: edge + 3, y: b.y }, { x: Math.min(edge + 3, ph.left + ph.w - 14), y: b.y }];
      const { path, len } = svgPath(s, `M ${way.map((q) => `${r2(q.x)} ${r2(q.y)}`).join(' L ')}`, tier, 'trace lc-cue');
      const cue = move(s, path, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: len / speed, easing: 'linear' });
      await cue.finished;
      s._alive(run);
      s._lcParked = { clip, path, x: last.x - start.x, y: last.y - start.y };
    }
    const tk = ticks(s, b, tier);
    on(s, tk);
    return {
      end: 'none',
      leave: () => {
        if (!(costly && lane)) off(s, clip, 60);
        off(s, tk, costly ? 700 : 420);
      },
    };
  },

  /** Released: the playhead leaves the marker and runs to the end while the phone draws the money going from one side to the other. */
  async pay(s, from, to, run, sym, p) {
    const ms = 1000 * tempo(p);
    const head = s.$('.lc-head');
    if (head) {
      seek(s, MARKER, END, { duration: ms });
      off(s, s.$('.lc-marker b'));
      const q = s._lcParked;
      s._lcParked = null;
      if (q) {
        off(s, q.path);
        move(s, q.clip, [{ transform: shift(q.x, q.y) }, { transform: shift(q.x + head.offsetWidth * ((END - MARKER) / 100) - 4, q.y) }], { duration: ms, easing: 'linear' });
      }
    }
    const mid = (from.x + to.x) / 2;
    const w = Math.max(250, Math.abs(to.x - from.x) + 70);
    const max = s.$('.layer').clientWidth;
    const g = add(s, 'div', 'lc-graph', { style: { width: `${r2(w)}px`, left: `${r2(Math.max(4, Math.min(max - w - 4, mid - w / 2)))}px`, top: `${r2(Math.min(from.y, to.y) - 162)}px` } });
    const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
    const card = s.$('[data-card]')?.textContent.trim() || '';
    const top = el('p', '');
    top.append(el('span', '', `${s._world().flow === 'out' ? 'From' : 'To'} ${card}`), el('b', '', s.$('[data-slot="amount"] .v')?.textContent || sym));
    const plot = el('div', 'lc-plot');
    const area = el('i', 'lc-area');
    const line = el('i', 'lc-ph');
    plot.append(area, line);
    g.append(top, plot);
    on(s, g);
    move(s, area, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: ms, easing: 'linear' });
    await move(s, line, [{ left: '0%' }, { left: '100%' }], { duration: ms, easing: 'linear' }).finished;
    s._alive(run);
    const tk = ticks(s, to, 'write');
    on(s, tk);
    off(s, tk, 480);
    await s._wait(520, run);
    off(s, g);
  },

  /** The playhead crosses the result once and leaves it printed. */
  stamp(s, el) {
    const c = s._center(el);
    const line = add(s, 'i', 'lc-wipe', { style: { left: `${r2(c.left)}px`, top: `${r2(c.top - 10)}px`, height: `${r2(c.h + 20)}px` } });
    move(s, line, [{ opacity: 1, transform: 'translateX(0px)' }, { opacity: 1, transform: `translateX(${r2(c.w)}px)`, offset: 0.98 }, { opacity: 0, transform: `translateX(${r2(c.w)}px)` }], { duration: 420, easing: 'linear' });
    return move(s, el, [{ opacity: 1, transform: 'none', clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0% 0 0)' }], { duration: 420, easing: 'linear' });
  },
};

/** What the choreography adds to the layer, in the scene and in voice mode. */
export const playheadCss = `
  /* Lapcount: playhead */
  .layer .lc-go { position: absolute; opacity: 0; display: grid; align-content: center; height: 36px; padding: 0 12px 0 11px; border-radius: 4px; white-space: nowrap;
    font: 600 15px / 1 var(--vg-font-sans); color: var(--vg-bg); background: var(--tc); box-shadow: 0 0 0 1px var(--vg-bg), 0 6px 16px rgb(0 0 0 / 0.3); }
  .layer .lc-blade { position: absolute; border: 2px solid var(--tc); border-radius: 2px; opacity: 0; }
  .layer .lc-ticks { position: absolute; opacity: 0; box-sizing: border-box; border: 1.5px solid var(--tc); border-top: 0;
    background: linear-gradient(var(--tc), var(--tc)) 50% 100% / 2px 11px no-repeat, repeating-linear-gradient(90deg, var(--tc) 0 1px, transparent 1px 6px) 0 100% / 100% 5px no-repeat; }
  .layer .lc-line { position: absolute; opacity: 0; left: 0; top: 0; bottom: 0; width: 2px; background: var(--vg-ink); }
  .layer .lc-line[data-tier="costly"] { background: var(--vg-costly); }
  .layer .lc-line::before, .lc-head i::before { content: ''; position: absolute; left: -6px; top: 0; width: 14px; height: 13px; background: inherit; clip-path: polygon(0 0, 100% 0, 100% 45%, 50% 100%, 0 45%); }
  .layer svg.lc-cue path { stroke-width: 2; stroke-linecap: butt; stroke-linejoin: miter; }
  .layer .lc-wipe { position: absolute; width: 2px; margin-left: -1px; background: var(--vg-ink); opacity: 0; }
  .layer .lc-graph { position: absolute; box-sizing: border-box; padding: 9px 11px 10px; border-radius: 7px; opacity: 0; background: var(--vg-surface-2); border: 1px solid var(--vg-line-strong); box-shadow: 0 14px 30px rgb(0 0 0 / 0.3); }
  .layer .lc-graph p { display: flex; justify-content: space-between; margin: 0 0 7px; font: 500 11.5px / 1.2 var(--vg-font-sans); color: var(--vg-fg-2); }
  .layer .lc-graph p b { font: 600 12px / 1.2 var(--vg-font-mono); color: var(--vg-fg); }
  .layer .lc-plot { position: relative; height: 54px; background: repeating-linear-gradient(90deg, var(--vg-line) 0 1px, transparent 1px 12.5%), var(--vg-surface); border-bottom: 1px solid var(--vg-line-strong); }
  .layer .lc-area { position: absolute; inset: 0; background: linear-gradient(var(--vg-write), var(--vg-write)) 0 100% / 100% 8% no-repeat, linear-gradient(var(--vg-write), var(--vg-write)) 100% 100% / 82% 24% no-repeat,
      linear-gradient(var(--vg-write), var(--vg-write)) 100% 100% / 64% 42% no-repeat, linear-gradient(var(--vg-write), var(--vg-write)) 100% 100% / 46% 63% no-repeat, linear-gradient(var(--vg-write), var(--vg-write)) 100% 100% / 28% 86% no-repeat; }
  .layer .lc-ph { position: absolute; top: -4px; bottom: 0; left: 0; width: 2px; background: var(--vg-ink); }
`;
