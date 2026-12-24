// <vg-checkbox> — one yes or no with its words. The box is swept in, the tick is drawn, then it settles.
import { define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgField, fieldStyles } from './_field.js';
import { checkStyles, checkBox } from './_check.js';
import { bounce } from './_util.js';
import { word } from './_words.js';

export class VgCheckbox extends VgField {
  static props = {
    /** What saying yes means: "Send me a reminder the day before" */
    label: String,
    /** A second line, quieter */
    detail: String,
    /** Key in events and in a surrounding form */
    name: { type: String, reflect: true },
    /** What a form sends when it is ticked */
    value: { type: String, default: 'on' },
    /** Ticked */
    checked: { type: Boolean, reflect: true },
    /** Neither yes nor no: some of what it stands for is ticked */
    mixed: { type: Boolean, reflect: true },
    /** What is wrong, in words */
    error: String,
    /** It has to be ticked to go on */
    required: Boolean,
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** The assistant ticked it */
    filled: { type: Boolean, reflect: true },
    /** Where the assistant took it from */
    filledNote: String,
    /** { filledBy?: string, tickThis?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, checkStyles, css`
    .f { gap: var(--vg-s-2); }
    .line { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--vg-s-4); align-items: start; width: fit-content; max-width: 100%; min-height: 28px; cursor: pointer; }
    :host([disabled]) .line { cursor: not-allowed; }
    .w { padding-top: max(0px, calc((var(--cs, 22px) - 1.25em) / 2)); font-size: var(--vg-text-md); line-height: 1.25; overflow-wrap: break-word; }
    :host([disabled]) .w { color: var(--vg-fg-2); }
    .d { display: block; margin-top: 2px; color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .err, .by { padding-left: calc(clamp(20px, var(--vg-control-h) * 0.68, 28px) + var(--vg-s-4)); }
  `];

  changed(name) {
    if (name === 'checked' || name === 'value') this._form(this.checked ? this.value || 'on' : null);
  }

  formResetCallback() {
    this._err = '';
    this.filled = false;
    this.checked = this._first === true;
  }

  connected() { this._first ??= this.checked; }

  render() {
    return html`
      <div class="f">
        <label class="line">
          ${checkBox(html`id="${this._uid}-in" ${this._aria} data-change="onChange"`, { checked: this.checked, bad: !!this._bad })}
          <span class="w">${this.label}<slot></slot>${this.detail ? html`<span class="d">${this.detail}</span>` : ''}</span>
        </label>
        ${this._notes()}
      </div>`;
  }

  updated() {
    super.updated();
    const el = this.$('input');
    el.indeterminate = this.mixed && !this.checked;
    // Set from outside (the assistant, a "select all"): it deserves the same answer as a click.
    if (this._was !== undefined && this._was !== this.checked && this.checked) bounce(this.$('.bx'));
    this._was = this.checked;
  }

  onChange(e, el) {
    const next = el.checked;
    if (!this.emit('vg-field-change', { name: this.name, value: next, checked: next }, { cancelable: true })) { el.checked = !next; return; }
    this._touched();
    this.mixed = false;
    this.checked = next;
  }

  /** Check that it is ticked when it has to be, and say so if not. True when it is fine. */
  validate() {
    this._err = this.required && !this.checked ? word(this, 'tickThis') : '';
    this.requestUpdate();
    return !this._err;
  }
}

define('vg-checkbox', VgCheckbox);
