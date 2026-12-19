// <vg-choice> — pick one option (radio) or several (checkbox) from a short list an agent offered.
// Native inputs in a fieldset, so arrow keys, Space and screen readers work as people expect.
// The choice stays local: nothing leaves until the surrounding surface (or your code) sends it.
import { VgElement, define, html, css, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';

export class VgChoice extends VgElement {
  static props = {
    /** The question, shown as the group's legend */
    label: String,
    /** Key used in events and in the surface's submitted data */
    name: String,
    /** [{ id, label, detail? }] */
    options: Array,
    /** Several options may be picked (checkboxes) */
    multiple: Boolean,
    /** Selected option id (single choice) */
    value: String,
    /** Selected option ids (multiple choice) */
    values: Array,
    /** validate() fails when nothing is picked; otherwise the legend says "(optional)" */
    required: Boolean,
    /** Short help under the legend */
    hint: String,
    /** Show the options but do not let them change */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
    legend { padding: 0; font-weight: 600; font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); }
    .optional { font-weight: 400; color: var(--vg-fg-3); }
    .hint { color: var(--vg-fg-2); font-size: var(--vg-text-xs); margin-top: var(--vg-s-2); }
    /* Same option list as vg-clarify: separate boxes, the picked one outlined in ink. */
    .opts { display: grid; gap: var(--vg-s-3); margin-top: var(--vg-s-4); }
    .opt {
      display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: var(--vg-s-4);
      padding: var(--vg-s-4) var(--vg-s-5); cursor: pointer;
      border: 1px solid var(--vg-line-strong); border-radius: var(--vg-radius); background: var(--vg-surface);
    }
    .opt:hover { background: var(--vg-surface-2); }
    .opt:has(input:checked) { border-color: var(--vg-ink); background: var(--vg-ink-soft); }
    .opt:has(input:focus-visible) { box-shadow: var(--vg-focus); }
    input { width: 16px; height: 16px; margin: 2px 0 0; accent-color: var(--vg-ink); cursor: inherit; }
    input:focus-visible { box-shadow: none; }
    .l { display: block; line-height: var(--vg-leading-tight); font-weight: 550; overflow-wrap: anywhere; }
    .d { display: block; color: var(--vg-fg-2); font-size: var(--vg-text-xs); margin-top: var(--vg-s-1); overflow-wrap: anywhere; }
    :host([disabled]) .opt { cursor: default; }
    :host([disabled]) .opt:hover { background: var(--vg-surface); }
    :host([disabled]) .opt:has(input:checked):hover { background: var(--vg-ink-soft); }
    .none { margin-top: var(--vg-s-4); color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
    .err { display: flex; align-items: center; gap: var(--vg-s-3); margin-top: var(--vg-s-3); color: var(--vg-fail); font-size: var(--vg-text-xs); font-weight: 550; }
    fieldset[aria-invalid="true"] .opt { border-color: var(--vg-fail); }
  `;

  constructor() {
    super();
    this._uid = nextId('choice');
    this._error = '';
  }

  /** The current pick: an option id (or '') for single choice, an array of ids for multiple. */
  get selected() {
    const ids = new Set((this.options || []).map((o) => String(o.id)));
    if (this.multiple) return (this.values || []).map(String).filter((v) => ids.has(v));
    return ids.has(String(this.value)) ? String(this.value) : '';
  }

  /** Labels of the picked options, for a read-only summary. */
  get selectedLabels() {
    const picked = this.multiple ? this.selected : this.selected ? [this.selected] : [];
    return picked.map((v) => (this.options || []).find((o) => String(o.id) === v)?.label ?? v);
  }

  /** True when the choice can be sent. Shows the error under the group when it cannot. */
  validate() {
    const empty = this.multiple ? this.selected.length === 0 : !this.selected;
    this._error = this.required && empty ? (this.multiple ? 'Choose at least one option' : 'Choose one option') : '';
    this.requestUpdate();
    return !this._error;
  }

  /** Move focus to the first option (used after a failed validate). */
  focusFirst() {
    (this.$('input:checked') || this.$('input'))?.focus();
  }

  render() {
    const opts = Array.isArray(this.options) ? this.options : [];
    const picked = new Set(this.multiple ? this.selected : [this.selected]);
    const describedBy = [this.hint ? `${this._uid}-hint` : '', this._error ? `${this._uid}-err` : ''].filter(Boolean).join(' ');
    return html`
      <fieldset aria-invalid="${this._error ? 'true' : 'false'}" aria-describedby="${describedBy}">
        <legend>${this.label || 'Choose'} ${this.required ? '' : html`<span class="optional">(optional)</span>`}</legend>
        ${this.hint ? html`<p class="hint" id="${this._uid}-hint">${this.hint}</p>` : ''}
        ${opts.length
          ? html`<div class="opts">
              ${opts.map((o) => html`
                <label class="opt" data-key="o-${o.id}">
                  <input type="${this.multiple ? 'checkbox' : 'radio'}" name="${this._uid}" value="${o.id}"
                    ${picked.has(String(o.id)) ? 'checked' : ''} ${this.disabled ? 'disabled' : ''}
                    ${this.required && !this.multiple ? 'required' : ''} data-change="pick">
                  <span><span class="l">${o.label}</span>${o.detail ? html`<span class="d">${o.detail}</span>` : ''}</span>
                </label>`)}
            </div>`
          : html`<p class="none">No options to choose from.</p>`}
        ${this._error ? html`<p class="err" id="${this._uid}-err">${icon('alert', 14)} ${this._error}</p>` : ''}
      </fieldset>
    `;
  }

  pick(e, input) {
    if (this.disabled) return;
    if (this.multiple) {
      const next = new Set(this.selected);
      if (input.checked) next.add(input.value);
      else next.delete(input.value);
      // Keep the options' own order, whatever order they were ticked in.
      this.values = (this.options || []).map((o) => String(o.id)).filter((v) => next.has(v));
    } else {
      this.value = input.value;
    }
    if (this._error) this.validate();
    this.emit('vg-choice-change', { name: this.name, value: this.selected });
  }
}

define('vg-choice', VgChoice);
