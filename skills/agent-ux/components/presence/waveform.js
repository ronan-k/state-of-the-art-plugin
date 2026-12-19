// <vg-waveform> — the recent history of a voice level, as bars or as a trace. It only draws levels
// it was given: when samples stop it freezes and says so, it never invents movement.
import { VgElement, define, html, css, raw } from '../core/element.js';
import { clamp01, rmsLevel } from './_util.js';

const BAR = 3; // px
const GAP = 2; // px
const TRACE_STEP = 4; // px between trace samples
const SAMPLE_EVERY = 50; // ms between analyser samples
const FREEZE_AFTER = 600; // ms without a sample before the display is marked as paused
const METER_SEGMENTS = 12;
const MAX_HISTORY = 600;
const NS = 'http://www.w3.org/2000/svg';

export class VgWaveform extends VgElement {
  static props = {
    /** Levels 0..1, oldest first. Setting it replaces the history (a recorded clip, not a live source). */
    levels: Array,
    /** bars | trace */
    mode: { type: String, default: 'bars', reflect: true },
    /** Height in px */
    height: { type: Number, default: 40 },
    /** What is being measured, for assistive tech: "Your microphone" */
    label: { type: String, default: 'Audio level' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .wf { position: relative; display: flex; align-items: center; gap: var(--vg-s-4); }
    svg { display: block; flex: 1 1 auto; min-width: 0; width: 100%; overflow: hidden; }
    .bar { fill: var(--vg-ink); }
    .bar.none { fill: var(--vg-line-strong); }
    .trace { fill: none; stroke: var(--vg-ink); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
    .base { stroke: var(--vg-line-strong); stroke-width: 1; }
    .seg { fill: var(--vg-line); }
    .seg.on { fill: var(--vg-ink); }
    :host([data-frozen]) .bar:not(.none), :host([data-frozen]) .seg.on { fill: var(--vg-fg-3); }
    :host([data-frozen]) .trace { stroke: var(--vg-fg-3); }
    .tag { flex: none; font-size: var(--vg-text-2xs); color: var(--vg-fg-3); white-space: nowrap; }
  `;

  constructor() {
    super();
    this._hist = [];
    this._live = false; // true once push() or attach() fed it
    this._lastPush = 0;
    this._w = 0;
    this._drawQueued = false;
  }

  connected() {
    this._mq = matchMedia('(prefers-reduced-motion: reduce)');
    this._onMq = () => this._draw();
    this._mq.addEventListener('change', this._onMq);
    this._ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[entries.length - 1].contentRect.width);
      if (w !== this._w) { this._w = w; this._draw(); }
    });
    this._ro.observe(this);
    this._freezeTimer = setInterval(() => this._checkFrozen(), 200);
    this._onVis = () => { if (!document.hidden && this._analyser) this._sampleLoop(); };
    document.addEventListener('visibilitychange', this._onVis);
  }

  disconnected() {
    this._mq?.removeEventListener('change', this._onMq);
    this._ro?.disconnect();
    clearInterval(this._freezeTimer);
    document.removeEventListener('visibilitychange', this._onVis);
    this.detach();
  }

  changed(name, value) {
    if (name === 'levels' && Array.isArray(value)) {
      this._hist = value.map((v) => clamp01(Number(v))).slice(-MAX_HISTORY);
      this._live = false;
      this._setFrozen(false);
    }
    this._queueDraw();
  }

  /** Add one level sample (0..1). Call it at a steady rate, around 20 per second. */
  push(level) {
    if (!this._hist.length) this.requestUpdate(); // the "No audio yet" note goes away
    this._hist.push(clamp01(Number(level)));
    if (this._hist.length > MAX_HISTORY) this._hist.splice(0, this._hist.length - MAX_HISTORY);
    this._live = true;
    this._lastPush = performance.now();
    this._setFrozen(false);
    this._queueDraw();
  }

  /** Forget the history. */
  clear() {
    this._hist = [];
    this._live = false;
    this._setFrozen(false);
    this.requestUpdate();
    this._queueDraw();
  }

  /** Read levels from a MediaStream the host already obtained. This never asks for the microphone.
   *  Returns false when Web Audio is not available. Fires vg-level { level } for each sample. */
  attach(stream) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !stream || typeof stream.getAudioTracks !== 'function' || !stream.getAudioTracks().length) return false;
    this.detach();
    try {
      this._ctx = new AC();
      this._source = this._ctx.createMediaStreamSource(stream);
      this._analyser = this._ctx.createAnalyser();
      this._analyser.fftSize = 512;
      this._source.connect(this._analyser);
      this._buf = new Uint8Array(this._analyser.fftSize);
    } catch {
      this.detach();
      return false;
    }
    this._sampleAt = 0;
    this._sampleLoop();
    return true;
  }

  /** Stop reading the stream (the stream itself is the host's to stop). */
  detach() {
    cancelAnimationFrame(this._sampleRaf);
    this._sampleRaf = 0;
    try { this._source?.disconnect(); } catch { /* already gone */ }
    try { this._ctx?.close(); } catch { /* already closed */ }
    this._ctx = this._source = this._analyser = this._buf = null;
  }

  _sampleLoop() {
    if (this._sampleRaf || !this._analyser) return;
    const step = (now) => {
      this._sampleRaf = 0;
      if (!this._analyser || !this._connected || document.hidden) return;
      if (now - this._sampleAt >= SAMPLE_EVERY) {
        this._sampleAt = now;
        this._analyser.getByteTimeDomainData(this._buf);
        const level = rmsLevel(this._buf);
        this.push(level);
        this.emit('vg-level', { level });
      }
      this._sampleRaf = requestAnimationFrame(step);
    };
    this._sampleRaf = requestAnimationFrame(step);
  }

  _checkFrozen() {
    if (this._live && this._hist.length && performance.now() - this._lastPush > FREEZE_AFTER) this._setFrozen(true);
  }

  _setFrozen(on) {
    if (this.hasAttribute('data-frozen') === on) return;
    this.toggleAttribute('data-frozen', on);
    this.requestUpdate();
    this._queueDraw();
  }

  get _note() {
    if (!this._hist.length) return 'No audio yet';
    return this.hasAttribute('data-frozen') ? 'Paused' : '';
  }

  render() {
    const h = Math.max(16, this.height || 40);
    const note = this._note;
    const name = note ? `${this.label}: ${note.toLowerCase()}` : this.label;
    return html`
      <div class="wf">
        <svg data-keep height="${h}" role="img" aria-label="${name}">${raw('<g></g>')}</svg>
        ${note ? html`<span class="tag">${note}</span>` : ''}
      </div>
    `;
  }

  updated() {
    this._g = this.$('g');
    this._queueDraw();
  }

  _queueDraw() {
    if (this._drawQueued) return;
    this._drawQueued = true;
    requestAnimationFrame(() => { this._drawQueued = false; this._draw(); });
  }

  _pool(tag, cls, n) {
    const g = this._g;
    if (g.dataset.kind !== tag + cls) { g.textContent = ''; g.dataset.kind = tag + cls; }
    while (g.childElementCount < n) {
      const el = document.createElementNS(NS, tag);
      el.setAttribute('class', cls);
      g.append(el);
    }
    while (g.childElementCount > n) g.lastElementChild.remove();
    return g.children;
  }

  _draw() {
    if (!this._g || !this._connected) return;
    const svg = this._g.ownerSVGElement;
    const w = Math.floor(svg.getBoundingClientRect().width) || this._w;
    const h = Math.max(16, this.height || 40);
    if (!w) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    if (this._mq?.matches) return this._drawMeter(w, h);
    return this.mode === 'trace' ? this._drawTrace(w, h) : this._drawBars(w, h);
  }

  _drawBars(w, h) {
    const n = Math.max(1, Math.floor((w + GAP) / (BAR + GAP)));
    const bars = this._pool('rect', 'bar', n);
    const data = this._hist.slice(-n);
    const pad = n - data.length;
    for (let i = 0; i < n; i++) {
      const el = bars[i];
      const has = i >= pad;
      const v = has ? data[i - pad] : 0;
      const bh = Math.max(2, Math.round((v * (h - 2)) / 2) * 2);
      el.setAttribute('x', i * (BAR + GAP));
      el.setAttribute('y', (h - bh) / 2);
      el.setAttribute('width', BAR);
      el.setAttribute('height', bh);
      el.setAttribute('class', has ? 'bar' : 'bar none');
    }
  }

  _drawTrace(w, h) {
    const n = Math.max(2, Math.floor(w / TRACE_STEP) + 1);
    const [base, line] = this._poolTrace();
    const y0 = h - 1.5;
    base.setAttribute('x1', 0); base.setAttribute('x2', w);
    base.setAttribute('y1', y0); base.setAttribute('y2', y0);
    const data = this._hist.slice(-n);
    const pad = n - data.length;
    const pts = data.map((v, i) => `${(pad + i) * TRACE_STEP},${(y0 - 1 - v * (h - 5)).toFixed(1)}`);
    line.setAttribute('points', pts.join(' '));
  }

  _poolTrace() {
    const g = this._g;
    if (g.dataset.kind !== 'trace') {
      g.textContent = '';
      g.dataset.kind = 'trace';
      const base = document.createElementNS(NS, 'line');
      base.setAttribute('class', 'base');
      const line = document.createElementNS(NS, 'polyline');
      line.setAttribute('class', 'trace');
      g.append(base, line);
    }
    return g.children;
  }

  // Reduced motion: no scrolling history, one still meter of the latest level.
  _drawMeter(w, h) {
    const segs = this._pool('rect', 'seg', METER_SEGMENTS);
    const now = performance.now();
    if (this._live && now - (this._meterAt || 0) < 250 && this._meterOn != null) return;
    this._meterAt = now;
    const level = this._hist.length ? this._hist[this._hist.length - 1] : 0;
    const on = Math.round(level * METER_SEGMENTS);
    this._meterOn = on;
    const sw = Math.max(4, Math.min(18, Math.floor((w - (METER_SEGMENTS - 1) * GAP) / METER_SEGMENTS)));
    const sh = Math.min(h, 12);
    for (let i = 0; i < METER_SEGMENTS; i++) {
      const el = segs[i];
      el.setAttribute('x', i * (sw + GAP));
      el.setAttribute('y', (h - sh) / 2);
      el.setAttribute('width', sw);
      el.setAttribute('height', sh);
      el.setAttribute('class', i < on ? 'seg on' : 'seg');
    }
  }
}

define('vg-waveform', VgWaveform);
