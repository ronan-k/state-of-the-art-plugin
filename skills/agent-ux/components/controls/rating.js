// <vg-rating> — five numbered steps, the chosen one solid, the way up to it tinted one step after the other.
// Numbers rather than stars: "4 out of 5" reads the same to everyone, and to a screen reader.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles, bounce } from './_util.js';
import { rove } from './_logic.js';

export class VgRating extends VgControl {
  static props = {
    /** 1 to `max`; 0 when nothing is chosen */
    value: { type: Number, default: 0, reflect: true },
    /** Number of steps, 2 to 10 */
    max: { type: Number, default: 5 },
    /** The question: "How was the delivery?" */
    label: String,
    /** Word under the first step: "Poor" */
    low: String,
    /** Word under the last step: "Excellent" */
    high: String,
    /** Show the answer, take no new one */
    readonly: { type: Boolean, reflect: true },
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: block; }
    .q { margin-bottom: var(--vg-s-4); font-weight: 550; }
    .g { display: grid; grid-template-columns: repeat(var(--n), minmax(0, var(--h))); gap: var(--vg-s-3); }
    .btn.ctl { min-width: 0; padding: 0; font-variant-numeric: tabular-nums; }
    .btn.ctl::before, .btn.ctl::after { content: none; }
    .btn.ctl[data-in] { background: var(--vg-ink-soft); border-color: var(--vg-ink); transition-delay: calc(var(--i) * var(--vg-stagger-step, 40ms)); }
    .btn.ctl[data-down] { transition-delay: 0s; }
    .btn.ctl[data-on] { color: var(--vg-on-ink); border-color: var(--vg-ink); }
    @media (hover: hover) { .btn.ctl[data-in]:hover:not([aria-disabled="true"]), .btn.ctl[data-on]:hover:not([aria-disabled="true"]) { background: var(--vg-ink-soft); } }
    :host([readonly]) .btn { cursor: default; opacity: 1; pointer-events: none; }
    .ends { max-width: calc(var(--n) * var(--h) + (var(--n) - 1) * var(--vg-s-3)); display: flex; justify-content: space-between; gap: var(--vg-s-5); margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
  `];

  get _n() { return Math.min(10, Math.max(2, Math.round(this.max) || 5)); }
  get formValue() { return this.value > 0 ? String(this.value) : null; }
  focus(o) { this.$('[tabindex="0"]')?.focus(o); }

  render() {
    const n = this._n;
    const v = this.value;
    const word = (i) => (i === 1 && this.low ? `, ${this.low}` : i === n && this.high ? `, ${this.high}` : '');
    const steps = Array.from({ length: n }, (_, k) => k + 1);
    return html`
      ${this.label ? html`<p class="q" id="q">${this.label}</p>` : ''}
      <div class="g" style="--n: ${n}" role="radiogroup" ${this.label ? html`aria-labelledby="q"` : html`aria-label="Rating"`} aria-readonly="${this.readonly ? 'true' : 'false'}" data-keydown="onKey">
        ${steps.map((i) => html`<button type="button" class="btn ctl press" role="radio" value="${i}" style="--i: ${i - 1}" aria-checked="${i === v ? 'true' : 'false'}" aria-label="${i} out of ${n}${word(i)}"
          tabindex="${i === (v || 1) ? 0 : -1}" aria-disabled="${this.disabled ? 'true' : 'false'}" ${i < v ? 'data-in' : ''} ${i === v ? 'data-on' : ''} data-click="onPick"><span class="fill"></span>${i}</button>`)}
      </div>
      ${this.low || this.high ? html`<div class="ends" style="--n: ${n}" aria-hidden="true"><span>${this.low}</span><span>${this.high}</span></div>` : ''}`;
  }

  onPick(e, b) { this.select(Number(b.value)); }

  onKey(e) {
    const i = rove(e.key, this.value - 1, Array(this._n).fill(!this.disabled && !this.readonly));
    if (i < 0) return;
    e.preventDefault();
    this.select(i + 1);
    this.update();
    this.focus();
  }

  /** Choose a step as a person would. */
  select(value) {
    if (this.disabled || this.readonly || value === this.value || !(value >= 1 && value <= this._n)) return;
    if (!this.emit('vg-rating-change', { value, previous: this.value }, { cancelable: true })) return;
    this.value = value;
    bounce(this.$$('.btn')[value - 1]);
  }
}

define('vg-rating', VgRating);
