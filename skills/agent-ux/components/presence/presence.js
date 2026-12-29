// <vg-presence> — the agent's mark. One trace in the agent's colour; each state is a different
// geometry of the same seven strokes (see _poses.js), so a state is recognisable without motion
// and without colour. Motion only interpolates between poses or follows a real level.
import { VgElement, define, html, css, raw, announce } from '../core/element.js';
import { STATES, STATE_LABELS } from './state-machine.js';
import { SEGMENTS, STRIDE, POSE_LEN, STROKE_PX, BOX, snapSize, snapOffset, snapUnit, poseFor, lerpPose, loops, usesLevel, loopTiming, TIMING } from './_poses.js';
import { clamp01, smoothLevel, parseEasing, parseMs } from './_util.js';

// Signal sampling, not motion: how often the level meter is sampled for the outer speaking bars.
// (The envelope constants of smoothLevel in _util.js are of the same kind.) Every duration of a
// movement in this file comes from --vg-dur-1/2/3 through _tokens().
const HISTORY_EVERY = 70;
const LINES = '<polygon/>' + Array.from({ length: SEGMENTS }, () => '<line/>').join('');

export class VgPresence extends VgElement {
  static props = {
    /** idle | listening | thinking | speaking | acting | waiting | error | offline */
    state: { type: String, default: 'idle', reflect: true },
    /** 0..1 input level (listening) or output level (speaking). Smoothed here; pass raw values. */
    level: { type: Number, default: 0 },
    /** What the state means right now, in plain words: "Searching order history". Defaults to the state's name. */
    label: String,
    /** 16 | 24 | 40 | 96 (px). Other values snap to the nearest. */
    size: { type: Number, default: 24, reflect: true },
    /** 0..1 progress of the current action when it is known; leave unset for unknown. */
    progress: { type: Number, default: -1 },
    /** Show the static pose only: no loop, no level following. For galleries and dense lists. */
    still: { type: Boolean, default: false, reflect: true },
    /** The label is already written next to the mark: hide the mark from assistive tech and do not announce. */
    decorative: { type: Boolean, default: false },
  };

  static styles = css`
    :host { display: inline-flex; flex: none; vertical-align: middle; line-height: 0; color: var(--vg-ink); }
    :host([state="offline"]) { color: var(--vg-fg-3); }
    svg { display: block; overflow: hidden; fill: none; stroke: currentColor; stroke-linecap: round; }
    polygon { fill: currentColor; stroke: none; }
  `;

  constructor() {
    super();
    this._cur = new Float64Array(POSE_LEN);
    this._target = new Float64Array(POSE_LEN);
    this._from = null;
    this._lvl = 0;
    this._prog = 0;
    this._hist = [0, 0, 0];
    this._histAt = 0;
    this._raf = 0;
    this._last = 0;
    this._phase0 = 0;
    this._t0 = 0;
    this._visible = true;
    this._frame = this._frame.bind(this);
    this._wake = () => this._kick();
    this._timing = TIMING;
    this._d1 = 120;
  }

  // Read the duration tokens once per state change: they set the transition between poses, the
  // cadence of the two loops and how fast a known progress catches up.
  _tokens() {
    const cs = getComputedStyle(this);
    const d1 = parseMs(cs.getPropertyValue('--vg-dur-1'), 120);
    const d2 = parseMs(cs.getPropertyValue('--vg-dur-2'), 200);
    const d3 = parseMs(cs.getPropertyValue('--vg-dur-3'), 320);
    this._d1 = d1;
    this._timing = loopTiming({ d1, d2, d3 });
    this._dur = snapSize(this.size) >= 40 ? d3 : d2;
    this._ease = parseEasing(cs.getPropertyValue('--vg-ease-out'));
  }

  connected() {
    this._mq = matchMedia('(prefers-reduced-motion: reduce)');
    this._mq.addEventListener('change', this._wake);
    document.addEventListener('visibilitychange', this._wake);
    if ('IntersectionObserver' in window) {
      this._io = new IntersectionObserver((entries) => {
        this._visible = entries[entries.length - 1].isIntersecting;
        this._kick();
      });
      this._io.observe(this);
    }
    this._kick();
  }

  disconnected() {
    cancelAnimationFrame(this._raf);
    clearTimeout(this._settleTimer);
    this._raf = 0;
    this._mq?.removeEventListener('change', this._wake);
    document.removeEventListener('visibilitychange', this._wake);
    this._io?.disconnect();
  }

  get _state() { return STATES.includes(this.state) ? this.state : 'idle'; }
  get _static() { return this.still || !!this._mq?.matches; }
  /** The label read by assistive tech. */
  get currentLabel() { return this.label || STATE_LABELS[this._state]; }

  changed(name, value, old) {
    if (!this._lines) return;
    if (name === 'state' && value !== old) {
      // Interruptible: the new transition starts from wherever the strokes are now.
      this._from = Float64Array.from(this._cur);
      this._t0 = -1; // stamped by the next frame, so it shares the frame clock
      this._tokens();
      // Safety net: if frames are throttled, land on the new pose anyway once the transition is due.
      clearTimeout(this._settleTimer);
      this._settleTimer = setTimeout(() => this._settle(), this._dur + this._d1);
      if (!this.decorative && (this._state === 'waiting' || this._state === 'error')) {
        queueMicrotask(() => announce(this.currentLabel, 'polite'));
      }
    }
    if (name === 'label' && value !== old && !this.decorative && (this._state === 'waiting' || this._state === 'error') && value) {
      announce(value, 'polite');
    }
    this._kick();
  }

  render() {
    const size = snapSize(this.size);
    const sw = ((STROKE_PX[size] * BOX) / size).toFixed(3);
    const a11y = this.decorative ? raw('aria-hidden="true"') : html`role="img" aria-label="${this.currentLabel}"`;
    return html`<svg data-keep width="${size}" height="${size}" viewBox="0 0 ${BOX} ${BOX}" stroke-width="${sw}" ${a11y}>${raw(LINES)}</svg>`;
  }

  updated() {
    if (this._lines) return;
    this._lines = this.$$('line');
    this._flag = this.$('polygon');
    this._flagSeen = '';
    this._painted = this._lines.map(() => ['', '', '', '', '']);
    poseFor(this._state, { still: true, size: snapSize(this.size) }, this._cur);
    this._paint();
    this._tokens();
    this._kick();
  }

  _canRun() {
    return this._connected && this._visible && !document.hidden;
  }

  _kick() {
    if (!this._lines) return;
    if (this._static) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      this._from = null;
      this._last = 0;
      poseFor(this._state, { still: true, size: snapSize(this.size) }, this._cur);
      this._paint();
      return;
    }
    if (!this._raf && this._canRun()) this._raf = requestAnimationFrame(this._frame);
  }

  _frame(now) {
    this._raf = 0;
    const state = this._state;
    const dt = this._last ? Math.min(64, now - this._last) : 16;
    this._last = now;
    if (this._t0 < 0) { this._t0 = now; this._phase0 = now; }

    const goal = clamp01(this.level);
    let settling = false;
    if (usesLevel(state)) {
      this._lvl = smoothLevel(this._lvl, goal, dt);
      if (now - this._histAt >= HISTORY_EVERY) {
        this._histAt = now;
        this._hist[2] = this._hist[1];
        this._hist[1] = this._hist[0];
      }
      this._hist[0] = this._lvl;
      settling = this._lvl !== goal || Math.abs(this._hist[1] - this._lvl) > 0.004 || Math.abs(this._hist[2] - this._hist[1]) > 0.004;
    } else {
      this._lvl = goal;
      this._hist[0] = this._hist[1] = this._hist[2] = goal;
    }

    // Known progress eases to its new value instead of jumping.
    let progress = this.progress;
    if (state === 'acting' && progress >= 0) {
      this._prog = smoothLevel(this._prog, progress, dt, { attack: this._d1, release: this._d1 });
      settling = settling || this._prog !== clamp01(progress);
      progress = this._prog;
    } else this._prog = 0;

    const target = poseFor(state, { level: this._lvl, history: this._hist, t: now - this._phase0, progress, size: snapSize(this.size), timing: this._timing }, this._target);
    let moving = false;
    if (this._from) {
      const k = this._dur > 0 ? (now - this._t0) / this._dur : 1;
      if (k >= 1) this._from = null;
      else {
        lerpPose(this._from, target, this._ease(k), this._cur);
        moving = true;
      }
    }
    if (!this._from) this._cur.set(target);
    this._paint();

    if ((moving || settling || loops(state, this.progress)) && this._canRun()) this._raf = requestAnimationFrame(this._frame);
    else this._last = 0;
  }

  _settle() {
    if (!this._from || !this._lines || this._static) return;
    this._from = null;
    this._lvl = clamp01(this.level);
    this._hist[0] = this._hist[1] = this._hist[2] = this._lvl;
    poseFor(this._state, { level: this._lvl, history: this._hist, t: 0, progress: this.progress, size: snapSize(this.size) }, this._cur);
    this._paint();
    this._kick();
  }

  _paint() {
    const names = ['x1', 'y1', 'x2', 'y2', 'stroke-opacity'];
    // Endpoints sit on the pixel grid of this size, so horizontal and vertical strokes stay crisp.
    const size = snapSize(this.size);
    const off = snapOffset(STROKE_PX[size]);
    const c = this._snapped || (this._snapped = new Float64Array(POSE_LEN));
    c.set(this._cur);
    for (let i = 0; i < SEGMENTS; i++) {
      const o = i * STRIDE;
      const dot = Math.abs(c[o] - c[o + 2]) + Math.abs(c[o + 1] - c[o + 3]) < 0.1;
      for (let j = 0; j < 4; j++) c[o + j] = snapUnit(c[o + j], size, off);
      if (dot) { c[o] -= 0.01; c[o + 2] = c[o] + 0.02; c[o + 3] = c[o + 1]; }
    }
    for (let i = 0; i < SEGMENTS; i++) {
      const line = this._lines[i];
      const seen = this._painted[i];
      for (let j = 0; j < STRIDE; j++) {
        const v = c[i * STRIDE + j].toFixed(3);
        if (seen[j] !== v) {
          seen[j] = v;
          line.setAttribute(names[j], v);
        }
      }
    }
    // The flag: the triangle between strokes 3 and 4, solid only while waiting.
    const a = 3 * STRIDE, b = 4 * STRIDE;
    const fill = c[SEGMENTS * STRIDE];
    const flag = fill < 0.01 ? '' : `${c[a].toFixed(2)},${c[a + 1].toFixed(2)} ${c[a + 2].toFixed(2)},${c[a + 3].toFixed(2)} ${c[b + 2].toFixed(2)},${c[b + 3].toFixed(2)}|${fill.toFixed(2)}`;
    if (flag !== this._flagSeen) {
      this._flagSeen = flag;
      const [points = '', opacity = '0'] = flag.split('|');
      this._flag.setAttribute('points', points);
      this._flag.setAttribute('fill-opacity', opacity);
    }
  }
}

define('vg-presence', VgPresence);
