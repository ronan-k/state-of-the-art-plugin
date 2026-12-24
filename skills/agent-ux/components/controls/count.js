// <vg-count> — a number on a badge. Digits roll the way the number goes, the badge gives a little when it grows,
// and it leaves when there is nothing left to count.
import { VgElement, define, html, css } from '../core/element.js';
import '../motion/number.js';
import { play, tokenMs, tokenEasing, motionOff, give, bounce } from './_util.js';
import { countParts } from './_logic.js';

export class VgCount extends VgElement {
  static props = {
    /** How many */
    value: { type: Number, default: 0 },
    /** Above this it reads "99+" */
    max: { type: Number, default: 99 },
    /** alert (waits for you) | neutral (just a number) */
    tone: { type: String, default: 'neutral', reflect: true },
    /** What is counted, for screen readers: "unread alerts" */
    label: String,
    /** Show 0 instead of leaving */
    showZero: Boolean,
  };

  static styles = css`
    :host { display: inline-flex; vertical-align: middle; }
    .b {
      display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 5px;
      border-radius: var(--vg-radius-pill); font: 700 var(--vg-text-2xs) / 1.3 var(--vg-font-mono); font-variant-numeric: tabular-nums;
      background: var(--vg-surface-2); color: var(--vg-fg-2); box-shadow: inset 0 0 0 1px var(--vg-line-strong);
    }
    :host([tone="alert"]) .b { background: var(--vg-costly); color: var(--vg-surface); box-shadow: none; }
    /* The viewport, not a container: a badge has no width of its own to ask */
    @media (max-width: 480px) { .b { min-width: 18px; height: 18px; padding: 0 4px; } }
  `;

  constructor() {
    super();
    this._last = 0;
  }

  get _empty() { return !this.showZero && countParts(this.value, this.max).value === 0; }

  render() {
    const c = countParts(this.value, this.max);
    if (!this._empty) { this._last = c.shown; this._over = c.over; }
    // On its way out it keeps the last number: a badge that says 0 while it fades reads as an error.
    return html`<span class="b" aria-hidden="true" ${this._empty && !this._leaving ? 'hidden' : ''}><vg-number value="${this._last}"></vg-number>${this._over ? '+' : ''}</span><span class="sr-only">${this._empty ? '' : `${c.value}${this.label ? ` ${this.label}` : ''}`}</span>`;
  }

  changed(name, value, old) {
    if (name !== 'value' || !this._connected) return;
    const was = countParts(old).value;
    const is = countParts(value).value;
    if (is === was) return;
    this._move = !this.showZero && is === 0 ? 'out' : !this.showZero && was === 0 ? 'in' : is > was ? 'up' : '';
    this._leaving = this._move === 'out' && !motionOff(this);
  }

  updated() {
    const b = this.$('.b');
    const move = this._move;
    this._move = '';
    if (!b || !move) return;
    if (move === 'up') { bounce(b, { by: 1.5 }); return; }
    const small = give(this) > 0 ? 0.4 : 1;
    const easing = tokenEasing(this, '--vg-ease-out');
    this._io?.cancel();
    if (move === 'in') {
      this._io = play(b, [{ opacity: 0, transform: `scale(${small})` }, { opacity: 1, transform: 'none' }], { duration: tokenMs(this, '--vg-dur-2', 200), easing, fill: 'none' });
      return;
    }
    const a = play(b, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `scale(${small})` }], { duration: tokenMs(this, '--vg-dur-1', 120), easing: 'ease-out', fill: 'forwards' });
    this._io = a;
    const end = () => {
      if (this._io !== a) return;
      this._leaving = false;
      this.update();
      a?.cancel();
    };
    if (a) a.finished.then(end, () => {});
    else end();
  }
}

define('vg-count', VgCount);
