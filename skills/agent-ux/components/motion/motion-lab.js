// <vg-motion-lab> — a review tool for docs and development. It plots an easing (the spring
// presets and the token easings), plays it on a ball, reads out its duration, and holds two
// switches that act on the whole page: slow motion (duration tokens scaled on :root) and a
// simulated reduced-motion preference (data-reduce-motion on :root).
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { PRESETS, spring, springLinear, parseEasing, dampingRatio } from './spring.js';
import { tokenMs, tokenValue, play, motionSpeed, setMotionSpeed, setReducedMotion, reducedMotionSimulated } from './_util.js';

const CURVES = [
  { id: 'snappy', label: 'Snappy', kind: 'spring', token: '--vg-spring-snappy', dur: '--vg-spring-snappy-dur', use: 'State swaps, rolling digits' },
  { id: 'gentle', label: 'Gentle', kind: 'spring', token: '--vg-spring-gentle', dur: '--vg-spring-gentle-dur', use: 'List items moving to a new place' },
  { id: 'firm', label: 'Firm', kind: 'spring', token: '--vg-spring-firm', dur: '--vg-spring-firm-dur', use: 'Panels and sheets a host builds' },
  { id: 'playful', label: 'Overshoot', kind: 'spring', token: '--vg-brand-overshoot', dur: '--vg-brand-overshoot-dur', use: 'Brand knob, off by default' },
  { id: 'ease-out', label: 'Ease out', kind: 'token', token: '--vg-ease-out', dur: '--vg-dur-2', base: 200, use: 'Enter, exit, collapse, press' },
  { id: 'ease-in-out', label: 'Ease in-out', kind: 'token', token: '--vg-ease-in-out', dur: '--vg-dur-3', base: 320, use: 'View transitions, morphs' },
];
const SPEEDS = [1, 0.25, 0.1];
const TRAVEL = 0.76; // share of the track the ball crosses; the rest is room for overshoot
const N = 96;

export class VgMotionLab extends VgElement {
  static props = {
    /** Which curve is plotted: snappy | gentle | firm | playful | ease-out | ease-in-out */
    curve: { type: String, default: 'snappy', reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .lab { border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-surface); }
    .page {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-7);
      padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); background: var(--vg-surface-2);
      border-radius: var(--vg-radius) var(--vg-radius) 0 0;
    }
    .page .caps { margin-right: auto; }
    fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
    legend { padding: 0; }
    .speeds { display: flex; align-items: center; gap: var(--vg-s-2); }
    .speeds legend { float: left; margin-right: var(--vg-s-4); font-size: var(--vg-text-xs); color: var(--vg-fg-2); line-height: var(--vg-control-h-sm); }
    .seg { position: relative; }
    .seg input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
    .seg span {
      display: grid; place-items: center; min-width: 52px; height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4);
      border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line-strong); border-radius: var(--vg-radius); background: var(--vg-surface);
      font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2);
    }
    .seg input:checked + span { background: var(--vg-ink); border-color: var(--vg-ink); color: var(--vg-on-ink); }
    .seg input:focus-visible + span { box-shadow: var(--vg-focus); }
    .check { display: inline-flex; align-items: center; gap: var(--vg-s-3); min-height: var(--vg-control-h-sm); font-size: var(--vg-text-xs); color: var(--vg-fg-2); cursor: pointer; }
    .check input { width: 16px; height: 16px; margin: 0; accent-color: var(--vg-ink); }

    .body { display: grid; grid-template-columns: 236px minmax(0, 1fr); }
    .curves { padding: var(--vg-s-5) var(--vg-s-4); border-right: var(--vg-border); }
    .curves legend { float: left; width: 100%; margin: 0 0 var(--vg-s-3); padding: 0 var(--vg-s-4); box-sizing: border-box; }
    .curves legend.caps { margin: 0 0 var(--vg-s-3); }
    .curves legend + * { clear: both; }
    .curves .group + .caps { margin-top: var(--vg-s-5); }
    .curves .caps { display: block; margin: 0 var(--vg-s-4) var(--vg-s-3); }
    .opt { position: relative; display: block; }
    .opt input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
    .opt .o {
      display: grid; grid-template-columns: 1fr auto; gap: 0 var(--vg-s-4); align-items: baseline;
      padding: var(--vg-s-3) var(--vg-s-4); border-radius: var(--vg-radius); border-left: 2px solid transparent;
    }
    .opt .name { font-weight: 550; font-size: var(--vg-text-sm); }
    .opt .ms { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .opt .use { grid-column: 1 / -1; font-size: var(--vg-text-2xs); color: var(--vg-fg-3); line-height: var(--vg-leading-tight); }
    .opt input:checked + .o { background: var(--vg-ink-soft); }
    .opt input:checked + .o .name { color: var(--vg-ink); }
    .opt input:focus-visible + .o { box-shadow: var(--vg-focus); }
    @media (hover: hover) and (pointer: fine) { .opt input:not(:checked):hover + .o { background: var(--vg-surface-2); } }

    .stage { padding: var(--vg-s-6); min-width: 0; }
    .graph { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 0 var(--vg-s-3); }
    .ylabs { position: relative; }
    .ylabs span { position: absolute; right: 0; transform: translateY(-50%); font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    .plot { position: relative; height: 176px; }
    .plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .plot line { stroke: var(--vg-line); stroke-width: 1; vector-effect: non-scaling-stroke; }
    .plot line.one { stroke: var(--vg-line-strong); stroke-dasharray: 3 3; }
    .plot polyline { fill: none; stroke: var(--vg-ink); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }
    .dotx, .doty { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
    .dot {
      position: absolute; left: -5px; width: 10px; height: 10px; margin-top: -5px; border-radius: var(--vg-radius-pill);
      background: var(--vg-surface); border: 2px solid var(--vg-ink);
    }
    .xlabs { grid-column: 2; display: flex; justify-content: space-between; margin-top: var(--vg-s-2); font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    .track {
      grid-column: 2; position: relative; height: 28px; margin-top: var(--vg-s-5);
      border-top: 1px solid var(--vg-line); border-bottom: 1px solid var(--vg-line);
    }
    .tick { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--vg-line-strong); }
    .ball {
      position: absolute; left: 0; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px;
      border-radius: var(--vg-radius-pill); background: var(--vg-ink);
    }
    .read { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--vg-s-5) var(--vg-s-8); margin-top: var(--vg-s-6); }
    .read dl { display: flex; flex-wrap: wrap; gap: var(--vg-s-5) var(--vg-s-8); margin: 0; flex: 1 1 auto; }
    .read dt { font-size: var(--vg-text-2xs); font-weight: 600; letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; color: var(--vg-fg-3); }
    .read dd { margin: 0; font-size: var(--vg-text-sm); }
    .read .big { font: 600 var(--vg-text-xl) / var(--vg-leading-tight) var(--vg-font-mono); font-variant-numeric: tabular-nums; }
    .read .sub { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .note { margin-top: var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border-left: 2px solid var(--vg-warn); background: var(--vg-warn-soft); color: var(--vg-fg); font-size: var(--vg-text-xs); border-radius: 0 var(--vg-radius) var(--vg-radius) 0; }

    @container (max-width: 620px) {
      .body { grid-template-columns: 1fr; }
      .curves { border-right: 0; border-bottom: var(--vg-border); }
      .curves .group { display: grid; grid-template-columns: 1fr 1fr; gap: var(--vg-s-1); }
      .opt .use { display: none; }
      .page .caps { flex-basis: 100%; }
    }
  `;

  connected() {
    this._side = 0;
    this._onSettings = () => this.requestUpdate();
    document.documentElement.addEventListener('vg-motion-settings', this._onSettings);
    this._mq = matchMedia('(prefers-reduced-motion: reduce)');
    this._mq.addEventListener?.('change', this._onSettings);
    if (this._mq.matches) this.requestUpdate(); // first render ran before the query existed
  }

  disconnected() {
    document.documentElement.removeEventListener('vg-motion-settings', this._onSettings);
    this._mq?.removeEventListener?.('change', this._onSettings);
    for (const a of this._anims || []) a.cancel();
  }

  get _curve() {
    return CURVES.find((c) => c.id === this.curve) || CURVES[0];
  }

  // Everything the plot and the readout need for one curve.
  _data(c) {
    const now = tokenMs(this, c.dur, NaN); // what the page will really use, slow motion included
    let fn;
    let baseMs;
    let overshoot = 0;
    let stops = null;
    if (c.kind === 'spring') {
      const s = spring(PRESETS[c.id]);
      const sl = springLinear(c.id);
      baseMs = sl.durationMs;
      overshoot = sl.overshoot;
      stops = sl.points.length;
      fn = (t) => s.position((t * baseMs) / 1000);
    } else {
      fn = parseEasing(tokenValue(this, c.token)) || ((t) => t);
      baseMs = now > 0 ? Math.round(now * motionSpeed()) : c.base;
    }
    const pts = [];
    let lo = 0;
    let hi = 1;
    for (let i = 0; i <= N; i++) {
      const v = i === N ? 1 : fn(i / N);
      pts.push(v);
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    return { pts, lo: lo - 0.06, hi: hi + 0.08, baseMs, nowMs: Number.isFinite(now) ? now : baseMs, overshoot, stops };
  }

  render() {
    const c = this._curve;
    const d = this._data(c);
    const y = (v) => ((d.hi - v) / (d.hi - d.lo)) * 100;
    const line = d.pts.map((v, i) => `${((i / N) * 100).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
    const speed = motionSpeed();
    const osReduced = this._mq?.matches;
    const reduced = osReduced || reducedMotionSimulated();
    const group = (kind) => CURVES.filter((x) => x.kind === kind).map((x) => {
      const ms = x.kind === 'spring' ? springLinear(x.id).durationMs : x.base;
      return html`<label class="opt">
        <input type="radio" name="curve" value="${x.id}" ${x.id === c.id ? 'checked' : ''} data-change="pick">
        <span class="o"><span class="name">${x.label}</span><span class="ms mono">${ms} ms</span><span class="use">${x.use}</span></span>
      </label>`;
    });
    const zeta = c.kind === 'spring' ? dampingRatio(c.id) : null;
    const summary = `${c.label}: ${d.baseMs} ms${c.kind === 'spring' ? `, overshoot ${(d.overshoot * 100).toFixed(1)} percent` : ''}`;
    return html`
      <section class="lab" aria-label="Motion lab">
        <div class="page">
          <span class="caps">Whole page</span>
          <fieldset class="speeds">
            <legend>Speed</legend>
            ${SPEEDS.map((s) => html`<label class="seg">
              <input type="radio" name="speed" value="${s}" ${s === speed ? 'checked' : ''} data-change="setSpeed">
              <span class="mono">×${s}</span>
            </label>`)}
          </fieldset>
          <label class="check">
            <input type="checkbox" ${reduced ? 'checked' : ''} ${osReduced ? 'disabled' : ''} data-change="setReduced">
            Reduced motion
          </label>
        </div>
        <div class="body">
          <fieldset class="curves">
            <legend class="caps">Springs</legend>
            <div class="group">${group('spring')}</div>
            <span class="caps">Token easings</span>
            <div class="group">${group('token')}</div>
          </fieldset>
          <div class="stage">
            <div class="graph">
              <div class="ylabs" aria-hidden="true">
                <span class="mono" style="top:${y(1).toFixed(2)}%">1</span>
                <span class="mono" style="top:${y(0).toFixed(2)}%">0</span>
              </div>
              <div class="plot" role="img" aria-label="Easing curve, progress over time. ${summary}.">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <line x1="0" x2="100" y1="${y(0).toFixed(2)}" y2="${y(0).toFixed(2)}"></line>
                  <line class="one" x1="0" x2="100" y1="${y(1).toFixed(2)}" y2="${y(1).toFixed(2)}"></line>
                  <polyline points="${line}"></polyline>
                </svg>
                <div class="dotx"><div class="doty"><div class="dot" style="top:${y(0).toFixed(2)}%"></div></div></div>
              </div>
              <div class="xlabs mono" aria-hidden="true"><span>0</span><span>${d.baseMs} ms</span></div>
              <div class="track" aria-hidden="true">
                <span class="tick" style="left:0"></span>
                <span class="tick" style="left:${TRAVEL * 100}%"></span>
                <span class="ball"></span>
              </div>
            </div>
            <div class="read">
              <dl>
                <div><dt>Duration</dt><dd><span class="big">${reduced ? 0 : d.nowMs} ms</span>
                  <div class="sub">${reduced ? 'reduced motion: instant' : speed !== 1 ? `${d.baseMs} ms at ×${speed}` : c.kind === 'spring' ? 'time to settle within 0.1%' : 'from the duration token'}</div></dd></div>
                ${c.kind === 'spring'
                  ? html`<div><dt>Overshoot</dt><dd><span class="big">${(d.overshoot * 100).toFixed(1)}%</span>
                      <div class="sub">damping ratio ${zeta.toFixed(2)}, ${d.stops} stops</div></dd></div>`
                  : ''}
                <div><dt>Tokens</dt><dd><code class="mono">${c.token}</code><div class="sub mono">${c.dur}</div></dd></div>
              </dl>
              <button class="btn" data-click="play">${icon('play', 14)} Play</button>
            </div>
            ${c.id === 'playful' ? html`<p class="note">A brand knob, not a default. It passes the target by about ${Math.round(d.overshoot * 100)}% and still settles in ${d.baseMs} ms. No kit component uses it, and <code class="mono">--vg-spring-playful</code> is the gentle curve until a brand pack or <code class="mono">data-overshoot</code> opts in.</p>` : ''}
            ${osReduced ? html`<p class="note">Your system asks for reduced motion, so kit motion is already off and the ball jumps.</p>` : ''}
          </div>
        </div>
      </section>
    `;
  }

  updated() {
    // After a curve change the dot and ball sit where the last play left them: re-seat them.
    if (this._seated !== this.curve) {
      this._seated = this.curve;
      this._seat();
    }
  }

  _seat() {
    for (const a of this._anims || []) a.cancel();
    this._anims = [];
    const track = this.$('.track');
    const plot = this.$('.plot');
    if (!track || !plot) return;
    const d = this._data(this._curve);
    const rise = (plot.clientHeight * 1) / (d.hi - d.lo);
    this.$('.ball').style.transform = `translateX(${this._side * track.clientWidth * TRAVEL}px)`;
    this.$('.dotx').style.transform = `translateX(${this._side * plot.clientWidth}px)`;
    this.$('.doty').style.transform = `translateY(${-this._side * rise}px)`;
  }

  pick(e, el) {
    if (!el.checked) return;
    this.curve = el.value;
    this._side = 0;
    this.emit('vg-curve-change', { curve: this.curve });
    queueMicrotask(() => queueMicrotask(() => this.play()));
  }

  /** Play the selected curve once. The ball goes to the other end and stays: a change of state, not a loop. */
  play() {
    const c = this._curve;
    const track = this.$('.track');
    const plot = this.$('.plot');
    if (!track || !plot) return;
    for (const a of this._anims || []) a.cancel();
    this._anims = [];
    const d = this._data(c);
    const duration = tokenMs(this, c.dur, d.baseMs);
    const easing = tokenValue(this, c.token) || (c.kind === 'spring' ? springLinear(c.id).css : '');
    const from = this._side;
    const to = from ? 0 : 1;
    this._side = to;
    const w = track.clientWidth * TRAVEL;
    const rise = plot.clientHeight / (d.hi - d.lo);
    const ball = this.$('.ball');
    const dotx = this.$('.dotx');
    const doty = this.$('.doty');
    // The dot always reads the curve left to right; the ball goes there and back.
    const anims = [
      play(ball, [{ transform: `translateX(${from * w}px)` }, { transform: `translateX(${to * w}px)` }], { duration, easing, fill: 'none' }),
      // linear on purpose: this dot is the time axis of the plot, it must advance at constant speed.
      play(dotx, [{ transform: 'translateX(0px)' }, { transform: `translateX(${plot.clientWidth}px)` }], { duration, easing: 'linear', fill: 'none' }),
      play(doty, [{ transform: 'translateY(0px)' }, { transform: `translateY(${-rise}px)` }], { duration, easing, fill: 'none' }),
    ];
    this._anims = anims.filter(Boolean);
    ball.style.transform = `translateX(${to * w}px)`;
    dotx.style.transform = `translateX(${plot.clientWidth}px)`;
    doty.style.transform = `translateY(${-rise}px)`;
  }

  setSpeed(e, el) {
    if (el.checked) setMotionSpeed(Number(el.value));
  }

  setReduced(e, el) {
    setReducedMotion(el.checked);
  }
}

define('vg-motion-lab', VgMotionLab);
