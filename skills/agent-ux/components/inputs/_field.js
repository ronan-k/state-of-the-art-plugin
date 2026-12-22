// What every field shares: the label row, the box, the three states (focus, error, filled by the assistant), and a
// value the browser's own <form> can read (form-associated elements).
//
// Optional tokens a brand may set on top of the ones in tokens.css, each with a default that keeps the plain kit:
//   --vg-field-border-w   widths of the box's border; "0 0 1px" gives a line to write on
//   --vg-field-bg         background of the box
//   --vg-field-pad        padding at the start and end of the box
import { VgElement, html, css, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { word } from './_words.js';
import { wash } from './_util.js';

export const fieldStyles = css`
  :host { display: block; container-type: inline-size; min-width: 0; --fh: calc(var(--vg-control-h) + 8px); }
  @media (pointer: coarse) { :host { --fh: max(44px, calc(var(--vg-control-h) + 8px)); } }
  :host([data-open]) { position: relative; z-index: 30; }
  .f { position: relative; display: grid; gap: var(--vg-s-3); min-width: 0; }
  .top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 var(--vg-s-5); }
  .lb { font-family: var(--vg-caps-font, inherit); font-size: var(--vg-text-sm); font-weight: var(--vg-caps-weight, 600); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
  .opt { font-family: var(--vg-font-sans); font-weight: 400; font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
  .hint { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }

  /* The box holds the control and whatever sits beside it, and wears every state. */
  .box {
    position: relative; isolation: isolate; display: flex; align-items: center; gap: var(--vg-s-4); min-height: var(--fh);
    padding: 0 var(--vg-field-pad, var(--vg-s-5)); overflow: hidden;
    border: solid var(--vg-line-strong); border-width: var(--vg-field-border-w, var(--vg-border-w, 1px));
    border-radius: var(--vg-field-radius, var(--vg-radius)); background: var(--vg-field-bg, var(--vg-surface)); box-shadow: var(--vg-field-shadow, none);
    font-size: var(--vg-text-md);
    transition: border-color var(--vg-dur-1) var(--vg-ease-out), background-color var(--vg-dur-2) var(--vg-ease-out);
  }
  .box:hover { border-color: var(--vg-fg-2); }
  .box:focus-within:not(:has(.x:focus-visible)) { border-color: var(--vg-ink); box-shadow: var(--vg-focus); }
  .box > svg { color: var(--vg-fg-2); transition: color var(--vg-dur-1) var(--vg-ease-out); }
  .box:focus-within > svg { color: var(--vg-ink); }
  .in {
    flex: 1 1 0; min-width: 0; width: 100%; height: calc(var(--fh) - 2 * var(--vg-border-w, 1px)); padding: 0; border: 0; border-radius: 0; background: none;
    font-size: inherit; line-height: var(--vg-leading-tight); color: var(--vg-fg); text-overflow: ellipsis; -webkit-appearance: none; appearance: none;
  }
  /* The box carries the ring: one ring, not two */
  .in:focus-visible { box-shadow: none; }
  .in::placeholder { color: var(--vg-fg-3); opacity: 1; }
  @media (pointer: coarse) { .box { font-size: max(16px, var(--vg-text-md)); } }

  /* Error: the outline, and a line of words under it */
  .box[data-bad], .box[data-bad]:hover, .box[data-bad]:focus-within { border-color: var(--vg-fail); }
  .err, .by { display: flex; align-items: flex-start; gap: var(--vg-s-3); font-size: var(--vg-text-xs); animation: say var(--vg-dur-2) var(--vg-ease-out); }
  .err { font-weight: 550; color: var(--vg-fail); }
  .by { color: var(--vg-ink); }
  .err svg, .by svg { margin-top: 0.15em; }
  @keyframes say { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * -0.5)); } }

  /* Filled by the assistant: a bar grows down the start edge and the box takes its tint. The words under it say so too. */
  .box::before {
    content: ""; position: absolute; z-index: 1; left: 0; top: 0; bottom: 0; width: 4px; background: var(--vg-ink); transform: scaleY(0); transform-origin: top;
    transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out));
  }
  .box[data-filled]::before { transform: none; }
  .box[data-filled] { background: var(--vg-ink-soft); }
  .wash { position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--vg-ink) 34%, transparent); opacity: 0; pointer-events: none; }

  .box[data-off], .box[data-off]:hover { background: var(--vg-surface-2); border-color: var(--vg-line); box-shadow: none; cursor: not-allowed; }
  .box[data-off] .in { color: var(--vg-fg-2); -webkit-text-fill-color: var(--vg-fg-2); cursor: not-allowed; }

  /* A small button inside the box: clear, open the calendar */
  .x {
    flex: none; display: inline-grid; place-items: center; width: 28px; height: 28px; margin-right: calc(var(--vg-s-3) * -1); padding: 0;
    border: 0; border-radius: var(--vg-radius-sm); background: none; color: var(--vg-fg-2); cursor: pointer;
    transition: background var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out));
  }
  .x:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
  .x:active { transform: scale(var(--vg-press-scale, 0.97)); filter: var(--vg-press-filter, none); }
`;

export class VgField extends VgElement {
  static formAssociated = true;
  static delegatesFocus = true;

  constructor() {
    super();
    this._uid = nextId('field');
    this._in = this.attachInternals?.();
    this._err = '';
  }

  get _bad() { return this.error || this._err; }

  /** The value a surrounding <form> sends. */
  _form(value) { this._in?.setFormValue?.(value); }

  formResetCallback() {
    this._err = '';
    this.filled = false;
    this.value = this.getAttribute('value') || '';
  }
  formDisabledCallback(off) { this.disabled = off; }

  /** The person changed it: it is theirs now, and an old complaint no longer stands. */
  _touched() {
    this._err = '';
    if (this.error) this.error = '';
    if (this.filled) this.filled = false;
  }

  updated() {
    const f = !!this.filled;
    if (f && !this._wasFilled && this._drawn) wash(this.$('.wash'));
    this._wasFilled = f;
    this._drawn = true;
  }

  /* ---------- template pieces ---------- */

  // The text box, never a chip's × or a button that happens to come first.
  focus(options) {
    const el = this.shadowRoot.querySelector('.in, .real');
    if (el) el.focus(options); else super.focus(options);
  }

  // core leaves the box someone is typing in alone. A value the host sets (cleared after sending, filled in) has to show there too.
  _echo(value) {
    const el = this.shadowRoot?.querySelector('.in, .real');
    if (el && this.shadowRoot.activeElement === el && el.value !== value) el.value = value;
  }

  _label(forInput = true, plain = '') {
    if (!this.label && !plain) return '';
    const inner = html`${this.label || plain}${this.optional ? html` <span class="opt">${word(this, 'optional')}</span>` : ''}`;
    return forInput
      ? html`<label class="lb" for="${this._uid}-in" id="${this._uid}-lb">${inner}</label>`
      : html`<span class="lb" id="${this._uid}-lb">${inner}</span>`;
  }

  _hint() { return this.hint ? html`<p class="hint" id="${this._uid}-hint">${this.hint}</p>` : ''; }

  _notes() {
    if (this._bad) return html`<p class="err" role="alert" id="${this._uid}-err" data-key="err">${icon('alert', 14)}<span>${this._bad}</span></p>`;
    if (this.filled) return html`<p class="by" id="${this._uid}-by" data-key="by">${icon('agent', 14)}<span>${this.filledNote || word(this, 'filledBy')}</span></p>`;
    return '';
  }

  get _state() { return html`${this._bad ? 'data-bad' : ''} ${this.filled && !this._bad ? 'data-filled' : ''} ${this.disabled ? 'data-off' : ''}`; }

  get _aria() {
    const by = [this.hint && 'hint', this._bad ? 'err' : this.filled && 'by'].filter(Boolean).map((k) => `${this._uid}-${k}`).join(' ');
    return html`aria-invalid="${this._bad ? 'true' : 'false'}" ${by ? html`aria-describedby="${by}"` : ''} ${this.required ? html`aria-required="true"` : ''} ${this.disabled ? 'disabled' : ''}`;
  }
}
