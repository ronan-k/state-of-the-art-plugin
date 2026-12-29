// <vg-stepper> — how many: a disc with minus, the number, a disc with plus. Digits roll up when it grows and down when
// it shrinks. Holding a disc keeps counting; at the end of the range the number leans against the wall and comes back.
import { define, html, css, announce } from '../core/element.js';
import '../motion/number.js';
import { VgControl, controlStyles, play, tokenMs, tokenPx, motionOff } from './_util.js';
import { glyph } from './_icons.js';
import { snap } from './_logic.js';

const HOLD = 420; // before a held disc starts repeating: longer than a click
const REPEAT = 110;

export class VgStepper extends VgControl {
  static props = {
    /** The number */
    value: { type: Number, default: 1, reflect: true },
    /** Smallest value */
    min: { type: Number, default: 0 },
    /** Largest value */
    max: { type: Number, default: 99 },
    /** How much one press adds */
    step: { type: Number, default: 1 },
    /** What is counted: "Guests". Shown before the discs and used as the spoken name. */
    label: String,
    /** Word after the number, plural: "guests" */
    unit: String,
    /** The same word for exactly one: "guest" */
    unitOne: String,
    /** sm | md | lg */
    size: { type: String, default: 'md', reflect: true },
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-block; max-width: 100%; vertical-align: middle; }
    .g { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-6); }
    .l { font-weight: 550; overflow-wrap: anywhere; }
    .s { display: inline-flex; align-items: center; gap: var(--vg-s-4); }
    .k {
      display: grid; place-items: center; flex: none; width: var(--h); height: var(--h); padding: 0; color: var(--vg-fg); border: var(--bw) solid var(--vg-line-strong);
      border-radius: var(--vg-radius-pill); background: var(--vg-frame-bg, var(--vg-surface)); box-shadow: var(--vg-btn-shadow, none);
    }
    .k:focus-visible { border-radius: var(--vg-radius-pill); box-shadow: var(--vg-btn-shadow, none); }
    .k[data-down]:not([aria-disabled="true"]) { box-shadow: var(--vg-btn-shadow-active, var(--vg-btn-shadow, none)); }
    @media (hover: hover) { .k:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); } }
    .v { display: grid; justify-items: center; min-width: 3.2em; text-align: center; }
    .n { font: var(--vg-heading-weight, 650) var(--vg-text-xl) / 1.2 var(--vg-font-display); }
    .u { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
  `];

  get _range() { return { min: this.min, max: this.max, step: this.step }; }
  get _word() { return this.value === 1 && this.unitOne ? this.unitOne : this.unit; }
  disconnected() { this._release(); }

  render() {
    const v = this.value;
    const low = this.disabled || snap(v - this.step, this._range) >= v;
    const high = this.disabled || snap(v + this.step, this._range) <= v;
    const what = this.unit || this.label || 'one';
    return html`<div class="g" role="group" aria-label="${this.label || this.unit}" data-keydown="onKey">
      ${this.label ? html`<span class="l" aria-hidden="true">${this.label}</span>` : ''}
      <span class="s">
        <button type="button" class="k press" data-d="-1" aria-label="Fewer ${what}" aria-disabled="${low ? 'true' : 'false'}" data-click="onStep">${glyph('minus', 18)}</button>
        <span class="v"><span class="n"><vg-number value="${v}"></vg-number></span>${this._word ? html`<span class="u">${this._word}</span>` : ''}</span>
        <button type="button" class="k press" data-d="1" aria-label="More ${what}" aria-disabled="${high ? 'true' : 'false'}" data-click="onStep">${glyph('plus', 18)}</button>
      </span>
    </div>`;
  }

  updated() {
    if (this._wired) return;
    this._wired = true;
    for (const b of this.$$('.k')) {
      b.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        this._release();
        this._held = false;
        const go = () => {
          this._held = true;
          if (this.by(Number(b.dataset.d), { quiet: true })) this._timer = setTimeout(go, REPEAT);
        };
        this._timer = setTimeout(go, HOLD);
      });
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => this._release());
    }
  }

  _release() {
    clearTimeout(this._timer);
    this._timer = 0;
    if (this._held && this._quiet) { this._quiet = false; this._say(); }
  }

  _say() { announce(`${this.value}${this._word ? ` ${this._word}` : ''}`); }

  onStep(e, b) {
    // The click that ends a long press has already been counted.
    if (this._held) { this._held = false; return; }
    this.by(Number(b.dataset.d));
  }

  onKey(e) {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); this.by(d); }
    else if (e.key === 'Home') { e.preventDefault(); this._to(this.min); }
    else if (e.key === 'End' && Number.isFinite(this.max)) { e.preventDefault(); this._to(this.max); }
  }

  /** Move by `n` steps, as a press would. Returns false at the end of the range or when refused. */
  by(n, { quiet = false } = {}) {
    if (this.disabled) return false;
    const ok = this._to(this.value + n * this.step, quiet);
    if (!ok) this._lean(Math.sign(n));
    return ok;
  }

  _to(raw, quiet = false) {
    const value = snap(raw, this._range);
    if (this.disabled || value === this.value) return false;
    if (!this.emit('vg-stepper-change', { value, previous: this.value }, { cancelable: true })) return false;
    this.value = value;
    if (quiet) this._quiet = true; else this._say();
    return true;
  }

  _lean(dir) {
    const v = this.$('.v');
    const d = tokenPx(this, '--vg-swap-distance', 6) * dir;
    if (!d || motionOff(this)) return;
    v._lean?.cancel();
    v._lean = play(v, [{ transform: 'none' }, { transform: `translateX(${d}px)`, offset: 0.3 }, { transform: 'none' }], { duration: tokenMs(this, '--vg-dur-2', 200), easing: 'ease-out', fill: 'none' });
  }
}

define('vg-stepper', VgStepper);
