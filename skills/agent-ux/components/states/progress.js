// <vg-progress> — how far along a process is, in words and numbers, never a lone spinner.
// Determinate bar ("7 of 12 refunds"), indeterminate with elapsed time, or named steps.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { progressText } from './format.js';
import { toMs } from './_util.js';

export class VgProgress extends VgElement {
  static props = {
    /** bar | indeterminate | steps */
    variant: { type: String, default: 'bar', reflect: true },
    /** What is in progress: "Sending refunds" */
    label: String,
    /** bar: how many are done */
    value: { type: Number, default: 0 },
    /** bar: out of how many */
    max: { type: Number, default: 100 },
    /** bar: what is counted, singular: "refund". Without it the bar shows a percentage. */
    unit: String,
    /** bar: irregular plural of unit: "entries" */
    units: String,
    /** steps: the step names, in order */
    steps: Array,
    /** steps: the current step, 1-based */
    step: { type: Number, default: 1 },
    /** running | done | failed */
    state: { type: String, default: 'running', reflect: true },
    /** indeterminate: when it started (ms or ISO). Default: when the element appeared. */
    startedAt: String,
    /** A line under the bar: what is happening now, or why it stopped */
    note: String,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--vg-s-5); margin-bottom: var(--vg-s-3); }
    .label { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-weight: 550; font-size: var(--vg-text-sm); min-width: 0; overflow-wrap: anywhere; }
    .label svg { align-self: center; }
    .nums { font-size: var(--vg-text-xs); color: var(--vg-fg-2); white-space: nowrap; }
    :host([state="done"]) .label svg { color: var(--vg-ok); }
    :host([state="failed"]) .label svg, :host([state="failed"]) .nums { color: var(--vg-fail); }

    .track { height: 6px; background: var(--vg-line); border-radius: var(--vg-radius-sm); overflow: hidden; position: relative; }
    .fill {
      display: block; height: 100%; width: 100%; background: var(--vg-ink); transform-origin: left;
      transition: transform var(--vg-dur-3) var(--vg-ease-out);
    }
    :host([state="done"]) .fill { background: var(--vg-ok); }
    :host([state="failed"]) .fill { background: var(--vg-fail); }

    /* Unknown length: a segment travels. Under reduced motion it rests at the start; label and time still tell the story. */
    .roam { width: 32%; animation: roam calc(var(--vg-dur-3) * 5) var(--vg-ease-in-out) infinite; }
    @keyframes roam { from { transform: translateX(-100%); } to { transform: translateX(315%); } }
    @media (prefers-reduced-motion: reduce) { .roam { animation: none; transform: none; } }

    .segs { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: var(--vg-s-2); }
    .seg { height: 6px; background: var(--vg-line); border-radius: var(--vg-radius-sm); }
    .seg[data-s="done"] { background: var(--vg-ink); }
    /* The step in progress is half filled: two flat halves, no dimmed colour. */
    .seg[data-s="current"] { background: linear-gradient(90deg, var(--vg-ink) 50%, var(--vg-line) 50%); }
    .seg[data-s="failed"] { background: var(--vg-fail); }
    :host([state="done"]) .seg { background: var(--vg-ok); }
    .names { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: var(--vg-s-2); margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .names li { min-width: 0; overflow-wrap: anywhere; line-height: var(--vg-leading-tight); }
    .names li[data-s="current"] { color: var(--vg-fg); font-weight: 550; }
    .names li[data-s="done"] { color: var(--vg-fg-2); }
    .names li[data-s="failed"] { color: var(--vg-fail); font-weight: 550; }
    .now { display: none; margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); }
    .note { margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); overflow-wrap: anywhere; }
    :host([state="failed"]) .note { color: var(--vg-fg); }
    @container (max-width: 380px) {
      .names { display: none; }
      .now { display: block; }
      .top { flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-5); }
    }
  `;

  connected() {
    this._t0 = Date.now();
    this._tick = setInterval(() => {
      if (this.variant === 'indeterminate' && this.state === 'running') this.requestUpdate();
    }, 1000);
  }
  disconnected() { clearInterval(this._tick); }

  changed(name, value, old) {
    if (name !== 'state' || !this._connected || value === old) return;
    if (value !== 'running') this._frozen = this._elapsed();
    if (value === 'done') announce(`${this.label}: done`);
    else if (value === 'failed') announce(`${this.label}: stopped. ${this.note || ''}`, 'assertive');
    else { this._t0 = Date.now(); this._frozen = null; }
  }

  _elapsed() {
    if (this._frozen != null && this.state !== 'running') return this._frozen;
    return Date.now() - (toMs(this.startedAt) || this._t0 || Date.now());
  }

  render() {
    const v = this.variant;
    const steps = this.steps || [];
    const t = progressText({
      variant: v, state: this.state, value: this.value, max: this.max, unit: this.unit, units: this.units,
      label: this.label, elapsedMs: this._elapsed(), steps, step: this.step,
    });
    const mark = this.state === 'done' ? icon('circle-check', 14) : this.state === 'failed' ? icon('circle-x', 14) : '';
    const head = html`<div class="top"><span class="label" id="l">${mark}${this.label}</span><span class="nums num" aria-hidden="true">${t.numbers}</span></div>`;

    if (v === 'steps') {
      const n = steps.length || this.max;
      const cur = Math.min(Math.max(this.step, 1), n);
      const st = (i) => (this.state === 'done' || i < cur ? 'done' : i === cur ? (this.state === 'failed' ? 'failed' : 'current') : 'todo');
      return html`
        ${head}
        <div class="segs" role="progressbar" aria-labelledby="l" aria-valuemin="0" aria-valuemax="${n}"
          aria-valuenow="${this.state === 'done' ? n : cur - 1}" aria-valuetext="${t.valueText}">
          ${Array.from({ length: n }, (_, i) => html`<span class="seg" data-s="${st(i + 1)}"></span>`)}
        </div>
        ${steps.length
          ? html`<ol class="names" aria-hidden="true">${steps.map((s, i) => html`<li data-s="${st(i + 1)}">${s}</li>`)}</ol>
              <p class="now" aria-hidden="true">${steps[cur - 1]}</p>`
          : ''}
        ${this.note ? html`<p class="note">${this.note}</p>` : ''}
      `;
    }

    const roam = v === 'indeterminate' && this.state === 'running';
    const scale = v === 'indeterminate' ? (this.state === 'done' ? 1 : 0.32) : t.percent / 100;
    return html`
      ${head}
      <div class="track" role="progressbar" aria-labelledby="l" aria-valuetext="${t.valueText}"
        ${roam ? '' : html`aria-valuemin="0" aria-valuemax="${v === 'indeterminate' ? 100 : this.max}" aria-valuenow="${v === 'indeterminate' ? t.percent : Math.min(Math.max(this.value, 0), this.max)}"`}>
        ${roam ? html`<span class="fill roam" data-key="roam"></span>` : html`<span class="fill" data-key="fill" style="transform:scaleX(${scale})"></span>`}
      </div>
      ${this.note ? html`<p class="note">${this.note}</p>` : ''}
    `;
  }
}

define('vg-progress', VgProgress);
