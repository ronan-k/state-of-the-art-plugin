// <vg-timer> — minutes going by, as figures and as a gauge that fills. At the end it changes colour, says so,
// and rings until someone answers, thirty seconds at most. It rings only if a person pressed Start or turned
// the sound on: a page never makes a noise by itself.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { licon } from './_icons.js';
import { surfaceStyles } from './_styles.js';
import { createDrain, clockText, spokenClock } from './_logic.js';

const BEEP_EVERY = 1400; // ms
const RING_FOR = 30000; // ms

export class VgTimer extends VgElement {
  static props = {
    /** What is being timed: "Rice" */
    label: { type: String, default: 'Timer' },
    /** Length in seconds */
    seconds: { type: Number, default: 300 },
    /** idle | running | paused | done */
    state: { type: String, default: 'idle', reflect: true },
    /** No sound at the end */
    muted: { type: Boolean, reflect: true },
    /** One line: for a header or a corner of the screen */
    compact: { type: Boolean, reflect: true },
  };

  static styles = [surfaceStyles, css`
    :host { display: block; container-type: inline-size; }
    .frame { overflow: hidden; transition: background-color var(--vg-dur-2) var(--vg-ease-out); }
    .in { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); }
    .label { grid-column: 1; font-weight: 600; overflow-wrap: anywhere; line-height: var(--vg-leading-tight); }
    .clock { grid-column: 1; font: var(--vg-heading-weight, 650) min(calc(var(--vg-text-2xl) * 1.6), 20cqi) / 1 var(--vg-font-display); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
    .acts { display: flex; align-items: center; gap: var(--vg-s-3); grid-column: 2; grid-row: 1 / span 2; }
    .gauge { grid-column: 1 / -1; margin-top: var(--vg-s-4); height: calc(6px + 2 * var(--vg-border-w, 1px)); }
    .fill { transition: transform 250ms linear; }
    .idle .fill { transition: none; }
    .over { color: var(--vg-fail); }
    .done.frame { background: var(--vg-fail-soft); }
    .done .clock, .done .label { color: var(--vg-fail); }
    .done .fill { --gauge: var(--vg-fail); }
    /* Each ring is seen as well as heard: some people cannot hear it, and some rooms are loud */
    .ring .clock { animation: ring 1400ms var(--vg-ease-in-out) infinite; }
    @keyframes ring { 0%, 60%, 100% { transform: none; } 15% { transform: translateX(var(--shake)); } 30% { transform: translateX(calc(var(--shake) * -1)); } 45% { transform: translateX(var(--shake)); } }
    .frame { --shake: min(4px, calc(var(--vg-enter-distance, 8px) * 0.4)); }

    :host([compact]) .in { grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; padding: var(--vg-s-3) var(--vg-s-3) var(--vg-s-3) var(--vg-s-5); gap: 0 var(--vg-s-4); }
    :host([compact]) .frame { border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 20px); }
    :host([compact]) .clock { grid-column: 1; grid-row: 1; font-size: var(--vg-text-xl); }
    :host([compact]) .label { grid-column: 2; grid-row: 1; font-size: var(--vg-text-sm); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([compact]) .acts { grid-column: 3; grid-row: 1; }
    :host([compact]) .gauge { position: absolute; inset: auto 0 0; margin: 0; height: 4px; border-width: 0; border-radius: 0; }
    :host([compact]) .frame { position: relative; }
    @container (max-width: 330px) { :host(:not([compact])) .acts { grid-column: 1; grid-row: auto; margin-top: var(--vg-s-4); } }
    @media (prefers-reduced-motion: reduce) { .fill { transition: none; } }
  `];

  connected() {
    this._onVis = () => this._step();
    document.addEventListener('visibilitychange', this._onVis);
    if (this.state === 'running') this._run();
  }

  disconnected() {
    document.removeEventListener('visibilitychange', this._onVis);
    clearInterval(this._tick);
    this._quiet();
  }

  changed(name, value, old) {
    if (value === old || !this._connected) return;
    if (name === 'state' && !this._own) {
      // Set from outside: follow, without sound (no person pressed anything here).
      if (value === 'running') this._run(); else if (value === 'paused') this._drain?.pause(); else if (value === 'idle') this.reset();
    }
    if (name === 'seconds' && this.state === 'idle') this._drain = null;
    if (name === 'muted' && value) this._quiet();
  }

  _go(state) { this._own = true; this.state = state; this._own = false; }

  /** Seconds left */
  get left() { return this._drain ? this._drain.left() / 1000 : this.state === 'done' ? 0 : this.seconds; }

  _run() {
    if (this._drain?.held) this._drain.resume(); else this._drain = createDrain(this.seconds * 1000);
    clearInterval(this._tick);
    this._tick = setInterval(() => this._step(), 250);
  }

  _step() {
    if (this.state !== 'running' || !this._drain) return;
    if (this._drain.left() > 0) { this.requestUpdate(); return; }
    clearInterval(this._tick);
    this._drain = null;
    this._go('done');
    announce(`${this.label}: time is up`, 'assertive');
    this._ring();
    this.emit('vg-done', { label: this.label });
  }

  /** Start, or carry on. Called from a click, it also gets the right to ring. */
  start() {
    this._arm();
    this._run();
    this._go('running');
    this.emit('vg-start', { left: this.left });
  }

  pause() {
    this._drain?.pause();
    this._go('paused');
    this.emit('vg-pause', { left: this.left });
  }

  /** Back to the full length, silent. */
  reset() {
    clearInterval(this._tick);
    this._quiet();
    this._drain = null;
    this._go('idle');
    this.requestUpdate();
  }

  toggle() { this.state === 'running' ? this.pause() : this.start(); }

  /** Answer the bell. */
  stop() {
    this.reset();
    this.emit('vg-stop');
    this.update();
    this.$('[data-click="toggle"]')?.focus();
  }

  sound() {
    this.muted = !this.muted;
    if (!this.muted) this._arm();
    announce(this.muted ? 'Sound off' : 'Sound on');
  }

  /* ---------- sound ---------- */

  _arm() {
    if (this.muted || !navigator.userActivation?.isActive) return;
    try {
      this._audio ||= new AudioContext();
      this._audio.resume();
    } catch { this._audio = null; }
  }

  _ring() {
    this._ringing = true;
    const beat = () => {
      if (navigator.userActivation?.hasBeenActive && !this.muted && this._audio) navigator.vibrate?.(180);
      if (this.muted || !this._audio) return;
      const t = this._audio.currentTime;
      for (const [at, hz] of [[0, 880], [0.16, 1175]]) {
        const osc = this._audio.createOscillator();
        const vol = this._audio.createGain();
        osc.frequency.value = hz;
        vol.gain.setValueAtTime(0, t + at);
        vol.gain.linearRampToValueAtTime(0.16, t + at + 0.01);
        vol.gain.exponentialRampToValueAtTime(0.001, t + at + 0.14);
        osc.connect(vol).connect(this._audio.destination);
        osc.start(t + at);
        osc.stop(t + at + 0.15);
      }
    };
    beat();
    this._beat = setInterval(beat, BEEP_EVERY);
    this._hush = setTimeout(() => this._quiet(), RING_FOR);
  }

  _quiet() {
    clearInterval(this._beat);
    clearTimeout(this._hush);
    if (this._ringing) { this._ringing = false; this.requestUpdate(); }
  }

  render() {
    const left = this.left;
    const done = this.state === 'done';
    const at = this.seconds > 0 ? Math.min(1, Math.max(0, 1 - left / this.seconds)) : 1;
    const verb = { idle: 'Start', running: 'Pause', paused: 'Resume' }[this.state] || 'Start';
    return html`
      <section class="frame ${this.state} ${this._ringing ? 'ring' : ''}" aria-label="${this.label}">
        <div class="in">
          <p class="label">${this.label}${done ? ': time is up' : ''}</p>
          <p class="clock" role="timer" aria-label="${spokenClock(left)} left">${clockText(left)}</p>
          <div class="acts">
            ${done
              ? html`<button type="button" class="btn btn-primary" data-click="stop" data-key="stop">${icon('check', 14)}Stop</button>`
              : html`
                ${this.compact ? '' : html`<button type="button" class="btn btn-ghost btn-icon" data-key="snd" data-click="sound" aria-label="Sound at the end" aria-pressed="${String(!this.muted)}">${licon(this.muted ? 'mute' : 'sound', 18)}</button>`}
                ${this.compact || this.state === 'idle' ? '' : html`<button type="button" class="btn btn-ghost btn-icon" data-key="rst" data-click="reset" aria-label="Start again from ${spokenClock(this.seconds)}">${icon('refresh', 16)}</button>`}
                ${this.compact
                  ? html`<button type="button" class="btn btn-ghost btn-icon" data-key="go" data-click="toggle" aria-label="${verb}">${icon(this.state === 'running' ? 'pause' : 'play', 16)}</button>`
                  : html`<button type="button" class="btn ${this.state === 'running' ? '' : 'btn-primary'}" data-key="go" data-click="toggle">${icon(this.state === 'running' ? 'pause' : 'play', 14)}${verb}</button>`}`}
          </div>
          <div class="gauge" aria-hidden="true"><div class="fill" style="--at:${at.toFixed(4)}"></div></div>
        </div>
      </section>`;
  }
}

define('vg-timer', VgTimer);
