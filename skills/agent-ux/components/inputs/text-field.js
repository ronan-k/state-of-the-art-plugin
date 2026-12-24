// <vg-text-field> — one line or several, an email, a number: a label, a box and an honest state under it.
// Nothing is checked while a person types. It is checked when they leave, or when validate() is called.
import { define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgField, fieldStyles } from './_field.js';
import { textError, stepNumber, toNumber } from './_logic.js';
import { word, speaker, langOf } from './_words.js';

const AUTO = { email: 'email', tel: 'tel', url: 'url' };

export class VgTextField extends VgField {
  static props = {
    /** What the field is: "Delivery note" */
    label: String,
    /** Key in events and in a surrounding form */
    name: { type: String, reflect: true },
    /** text | textarea | email | number | tel | url */
    type: { type: String, default: 'text', reflect: true },
    /** The text. For a number, as typed: "12,5" */
    value: String,
    /** An example of what goes in, never the label */
    placeholder: String,
    /** One line of help above the box */
    hint: String,
    /** What is wrong, in words. Goes away as soon as the person edits. */
    error: String,
    /** Leaving it empty is an error */
    required: Boolean,
    /** Say "(optional)" after the label */
    optional: Boolean,
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** The assistant wrote this value: a bar and a tint, until the person edits it */
    filled: { type: Boolean, reflect: true },
    /** Where the assistant took it from: "From your last order" */
    filledNote: String,
    /** Icon at the start of the box: mail, user, link… */
    icon: String,
    /** Fixed text after the value: "kg", "€" */
    unit: String,
    /** Smallest number accepted */
    min: String,
    /** Largest number accepted */
    max: String,
    /** What one press of the up or down key adds */
    step: { type: String, default: '1' },
    /** Longest text accepted. The count shows once three quarters are used. */
    maxlength: Number,
    /** Lines a textarea starts with. It grows with its text and can be dragged. */
    rows: { type: Number, default: 3 },
    /** The browser's autofill hint: "given-name", "postal-code" */
    autocomplete: String,
    /** { optional?: string, filledBy?: string, enterThis?: string, enterValue?: string, badEmail?: string, badNumber?: string, min?: string, max?: string, tooLong?: string, text?: string, ofMax?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, css`
    :host([type="number"]) .in { font-variant-numeric: tabular-nums; }
    :host([type="number"]) .box { max-width: 20ch; }
    .unit { flex: none; color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .box[data-area] { padding: 0; }
    textarea.in {
      display: block; height: auto; min-height: max(calc(var(--fh) * 1.6), calc(var(--rows, 3) * 1lh + 2 * var(--vg-s-4))); max-height: 60vh; padding: var(--vg-s-4) var(--vg-field-pad, var(--vg-s-5)); line-height: var(--vg-leading);
      resize: vertical; field-sizing: content; white-space: pre-wrap; overflow-wrap: anywhere;
    }
    .count { margin-left: auto; font-size: var(--vg-text-xs); color: var(--vg-fg-2); font-variant-numeric: tabular-nums; }
    .count[data-over] { color: var(--vg-fail); font-weight: 600; }
  `];

  changed(name) {
    if (name === 'value') { this._form(this.value); this._echo(this.value); }
  }

  render() {
    const area = this.type === 'textarea';
    const auto = this.autocomplete || AUTO[this.type] || '';
    const used = String(this.value ?? '').length;
    const count = this.maxlength > 0 && used >= this.maxlength * 0.75;
    const common = html`id="${this._uid}-in" name="${this.name || 'value'}" class="in" part="input" placeholder="${this.placeholder}" ${this._aria} ${auto ? html`autocomplete="${auto}"` : ''}
      ${this.label ? '' : html`aria-label="${this.placeholder || word(this, 'text')}"`} data-input="onInput" data-focusout="onLeave" data-keydown="onKey"`;
    return html`
      <div class="f">
        ${this.label || count ? html`<div class="top">${this._label()}${count ? html`<span class="count" ${used > this.maxlength ? 'data-over' : ''}>${word(this, 'ofMax', { n: used, max: this.maxlength })}</span>` : ''}</div>` : ''}
        ${this._hint()}
        <div class="box" part="box" ${area ? 'data-area' : ''} ${this._state}>
          <span class="wash"></span>
          ${this.icon && !area ? icon(this.icon) : ''}
          ${area
            ? html`<textarea ${common} rows="${this.rows || 3}" style="--rows:${this.rows || 3}">${this.value}</textarea>`
            : html`<input ${this._kind} ${common} value="${this.value}">`}
          ${this.unit ? html`<span class="unit">${this.unit}</span>` : ''}
        </div>
        ${this._notes()}
      </div>`;
  }

  get _kind() {
    if (this.type === 'email') return html`type="email" inputmode="email" autocapitalize="off" spellcheck="false"`;
    if (this.type === 'tel') return html`type="tel" inputmode="tel"`;
    if (this.type === 'url') return html`type="url" inputmode="url" autocapitalize="off" spellcheck="false"`;
    // Not type="number": it drops what it cannot parse and changes under the scroll wheel.
    if (this.type === 'number') return html`type="text" inputmode="decimal" autocapitalize="off" spellcheck="false"`;
    return html`type="text"`;
  }

  onInput(e, el) {
    this._set('value', el.value, false);
    this._dirty = true;
    this._touched();
    this.emit('vg-field-input', { name: this.name, value: this.value });
  }

  onKey(e, el) {
    // Enter sends the form, as in a plain <input>: the browser does not do it for a field inside a shadow root.
    if (e.key === 'Enter' && !e.isComposing && !e.defaultPrevented && el?.localName !== 'textarea') {
      const form = this._in?.form ?? this.closest('form');
      if (form) { e.preventDefault(); form.requestSubmit(); }
      return;
    }
    if (this.type !== 'number' || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const next = stepNumber(this.value, e.key === 'ArrowUp' ? 1 : -1, { step: this.step, min: this.min, max: this.max });
    this.$('.in').value = next;
    this.onInput(e, this.$('.in'));
  }

  onLeave() {
    if (!this._dirty) return;
    this._dirty = false;
    this._err = this._problem();
    this.requestUpdate();
    this.emit('vg-field-change', { name: this.name, value: this.value, valid: !this._err });
  }

  _problem() {
    return textError({ type: this.type, label: this.label, required: this.required, min: this.min, max: this.max, maxlength: this.maxlength }, this.value, speaker(langOf(this), this.labels));
  }

  /** Check the value now and show what is wrong. True when it is fine. */
  validate() {
    this._err = this._problem();
    this.requestUpdate();
    return !this._err;
  }

  /** The value as a number (null when empty, NaN when it is not one). */
  get number() { return toNumber(this.value); }

  /** Write a value the way the assistant does: the bar grows, the box is tinted, and `note` says where it came from. */
  fill(value, note = '') {
    this.value = String(value ?? '');
    const el = this.$('.in');
    if (el) el.value = this.value;
    this._err = '';
    this.error = '';
    if (note) this.filledNote = note;
    if (this.filled) { this._wasFilled = false; this.requestUpdate(); } else this.filled = true;
  }
}

define('vg-text-field', VgTextField);
