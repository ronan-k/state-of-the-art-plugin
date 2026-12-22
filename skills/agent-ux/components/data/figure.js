// <vg-figure> — a small label over a large value, alone or several side by side. When a value changes, the new one takes
// its place from below. For a number that counts or rolls digit by digit, put a vg-number in the slot.
import { VgElement, define, html, css } from '../core/element.js';
import { play, motionOff, snappy, tokenPx } from '../inputs/_util.js';

export class VgFigure extends VgElement {
  static props = {
    /** What it counts: "Preparation" */
    label: String,
    /** The value as it should read: "25", "1 h 10" */
    value: String,
    /** Its unit, set small: "min" */
    unit: String,
    /** A line under it: "10 less than last time" */
    note: String,
    /** [{ label, value, unit?, note? }]: several figures in one row, instead of the four props above */
    items: Array,
    /** Drawn as a card */
    framed: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    dl { display: grid; grid-template-columns: repeat(var(--n, 1), minmax(0, auto)); gap: var(--vg-s-6) 0; margin: 0; }
    :host([framed]) .fr { padding: var(--vg-s-6); background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); }
    .f { min-width: 0; padding: 0 var(--vg-s-5); border-left: max(1px, var(--vg-border-w, 1px)) var(--vg-border-style, solid) var(--vg-line); text-align: var(--vg-title-align, start); }
    .f:first-child { border-left: 0; }
    :host .f:first-child { padding-left: 0; }
    .f:last-child { padding-right: 0; }
    /* Two by two when they no longer fit in one row */
    @container (max-width: 480px) {
      dl[data-many] { grid-template-columns: 1fr 1fr; }
      [data-many] .f:nth-child(odd) { border-left: 0; padding-left: 0; }
      [data-many] .f:nth-child(even) { padding-right: 0; }
    }
    dt { font-family: var(--vg-caps-font, inherit); font-size: var(--vg-text-xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-2); }
    dd { margin: 0; }
    .v { font-family: var(--vg-font-display); font-size: calc(var(--vg-text-2xl) * 1.15); font-weight: var(--vg-heading-weight, 650); line-height: 1.15; font-variant-numeric: tabular-nums; letter-spacing: var(--vg-heading-tracking, normal); overflow-wrap: anywhere; }
    .v > span { display: inline-block; }
    .u { margin-left: 0.3em; font-family: var(--vg-font-sans); font-size: var(--vg-text-md); font-weight: 500; letter-spacing: 0; color: var(--vg-fg-2); }
    .n { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
  `;

  get _list() {
    const many = (Array.isArray(this.items) ? this.items : []).filter(Boolean);
    return many.length ? many : [{ label: this.label, value: this.value, unit: this.unit, note: this.note, slot: true }];
  }

  render() {
    return html`<div class="fr"><dl style="--n: ${this._list.length}" ${this._list.length > 2 ? 'data-many' : ''}>${this._list.map((f) => html`
      <div class="f"><dt>${f.label}</dt><dd class="v"><span class="num">${f.value}${f.slot ? html`<slot></slot>` : ''}</span>${f.unit ? html`<span class="u">${f.unit}</span>` : ''}</dd>${f.note ? html`<dd class="n">${f.note}</dd>` : ''}</div>`)}</dl></div>`;
  }

  updated() {
    const now = this._list.map((f) => String(f.value ?? ''));
    if (this._was && !motionOff(this)) {
      const d = tokenPx(this, '--vg-enter-distance', 8);
      this.$$('.num').forEach((n, i) => {
        if (this._was[i] === undefined || this._was[i] === now[i]) return;
        // Up when it grows, down when it shrinks; from below when it is not a number.
        const dir = parseFloat(now[i]) < parseFloat(this._was[i]) ? -1 : 1;
        play(n, [{ opacity: 0, translate: `0 ${d * dir}px` }, { opacity: 1, translate: '0 0' }], { ...snappy(this), fill: 'none' });
      });
    }
    this._was = now;
  }
}

define('vg-figure', VgFigure);
