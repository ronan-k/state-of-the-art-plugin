// <vg-form> — a short form an agent asked for, built from a list of fields.
// Rules it keeps: real labels, the right keyboard and autofill per type, optional fields marked,
// validation on submit (never per keystroke), an error summary that takes focus, and a submit
// button that is never disabled in advance.
import { VgElement, define, html, css, nextId, announce } from '../core/element.js';
import { icon } from '../core/icons.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const AUTOCOMPLETE = {
  name: 'name', fullname: 'name', firstname: 'given-name', lastname: 'family-name', email: 'email',
  phone: 'tel', tel: 'tel', address: 'street-address', street: 'street-address', city: 'address-level2',
  zip: 'postal-code', postcode: 'postal-code', postalcode: 'postal-code', country: 'country-name',
  company: 'organization', organization: 'organization',
};

const lower = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : 'a value');
const optionOf = (o) => (o && typeof o === 'object' ? { value: String(o.value), label: String(o.label ?? o.value) } : { value: String(o), label: String(o) });

/** "84,5" -> 84.5; '' -> null; "abc" -> NaN */
export function parseNumber(raw) {
  const s = String(raw ?? '').trim().replace(/\s/g, '').replace(',', '.');
  if (s === '') return null;
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

/** The message for one field, or '' when the value is fine. Pure, so it is also used by tests of hosts. */
export function fieldError(field, raw) {
  const type = field.type || 'text';
  const label = field.label || field.name;
  if (type === 'checkbox') return field.required && raw !== true ? `Tick “${label}” to continue` : '';
  const text = String(raw ?? '').trim();
  if (!text) return field.required ? (type === 'select' ? `Choose ${lower(label)}` : `Enter ${lower(label)}`) : '';
  if (type === 'email' && !EMAIL.test(text)) return 'Enter an email address, like name@example.com';
  if (type === 'number') {
    const n = parseNumber(text);
    if (Number.isNaN(n)) return 'Enter a number, like 84 or 12.50';
    if (field.min != null && n < Number(field.min)) return `Enter ${field.min} or more`;
    if (field.max != null && n > Number(field.max)) return `Enter ${field.max} or less`;
  }
  if (type === 'date') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) return 'Enter a date';
    if (field.min != null && text < String(field.min)) return `Enter a date on or after ${field.min}`;
    if (field.max != null && text > String(field.max)) return `Enter a date on or before ${field.max}`;
  }
  if (type === 'select' && Array.isArray(field.options) && !field.options.map((o) => optionOf(o).value).includes(text)) return `Choose ${lower(label)} from the list`;
  if (field.maxLength && text.length > field.maxLength) return `Use ${field.maxLength} characters or fewer (now ${text.length})`;
  return '';
}

export class VgForm extends VgElement {
  static props = {
    /** [{ name, label, type: text|email|number|textarea|select|date|checkbox, required?, hint?, options?, min?, max?, maxLength?, autocomplete?, value? }] */
    fields: Array,
    /** Initial values by field name (overrides each field's own `value`) */
    values: Object,
    /** Accessible name of the form, shown as its heading when set */
    label: String,
    /** Key reported in events */
    name: String,
    /** Text of the submit button */
    submitLabel: { type: String, default: 'Submit' },
    /** No submit button and no submit on Enter: a parent (the surface) decides when to send */
    embedded: Boolean,
    /** Show the fields but do not let them change */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    form { display: grid; gap: var(--vg-s-6); }
    h4 { font-size: var(--vg-text-sm); font-weight: 600; }
    .f { display: grid; gap: var(--vg-s-2); min-width: 0; }
    label { font-size: var(--vg-text-sm); font-weight: 600; line-height: var(--vg-leading-tight); }
    .optional { font-weight: 400; color: var(--vg-fg-3); }
    .hint { color: var(--vg-fg-2); font-size: var(--vg-text-xs); }
    /* Read only: a record, not a control. Sunk surface, quiet text and border, no shadow, no pointer. */
    .field:disabled { background: var(--vg-surface-2); color: var(--vg-fg-2); -webkit-text-fill-color: var(--vg-fg-2); border-color: var(--vg-line); box-shadow: none; cursor: default; opacity: 1; }
    :host([disabled]) label, :host([disabled]) .check span { color: var(--vg-fg-2); }
    :host([disabled]) .check input { cursor: default; }
    .field { margin-top: var(--vg-s-1); }
    .f[data-type="number"] .field, .f[data-type="date"] .field { max-width: 16ch; }
    .f[data-type="number"] .field { font-variant-numeric: tabular-nums; }
    textarea.field { min-height: 72px; }
    select.field { padding-right: var(--vg-s-3); }
    .check { display: grid; grid-template-columns: auto 1fr; gap: var(--vg-s-4); align-items: start; font-weight: 400; font-size: var(--vg-text-md); min-height: 24px; cursor: pointer; }
    .check input { width: 16px; height: 16px; margin: var(--vg-s-1) 0 0; accent-color: var(--vg-ink); }
    .err { display: flex; align-items: flex-start; gap: var(--vg-s-3); color: var(--vg-fail); font-size: var(--vg-text-xs); font-weight: 550; }
    .err svg { margin-top: 1px; }
    .summary {
      padding: var(--vg-s-5); border: 1px solid var(--vg-fail); border-left-width: 4px; border-radius: var(--vg-radius);
      background: var(--vg-fail-soft); display: grid; gap: var(--vg-s-3);
    }
    .summary:focus-visible { border-radius: var(--vg-radius); }
    .summary h5 { display: flex; align-items: center; gap: var(--vg-s-3); margin: 0; font-size: var(--vg-text-sm); font-weight: 600; color: var(--vg-fail); }
    .summary ul { display: grid; gap: var(--vg-s-2); font-size: var(--vg-text-sm); }
    .summary a { color: var(--vg-fg); display: inline-block; min-height: 24px; }
    .actions { display: flex; }
    .none { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
  `;

  constructor() {
    super();
    this._uid = nextId('form');
    this._vals = {};
    this._errors = {};
    this._tried = false;
  }

  changed(name) {
    if (name === 'fields' || name === 'values') this.reset();
  }

  /** Back to the initial values, errors cleared. */
  reset() {
    this._vals = {};
    for (const f of this._fields) {
      const given = this.values && Object.prototype.hasOwnProperty.call(this.values, f.name) ? this.values[f.name] : f.value;
      this._vals[f.name] = f.type === 'checkbox' ? given === true : given == null ? '' : String(given);
    }
    this._errors = {};
    this._tried = false;
    this.requestUpdate();
  }

  get _fields() {
    return (Array.isArray(this.fields) ? this.fields : []).filter((f) => f && f.name);
  }

  /** Typed values by field name: numbers as numbers (null when empty), checkboxes as booleans, the rest as trimmed strings. */
  getValues() {
    const out = {};
    for (const f of this._fields) {
      const raw = this._vals[f.name];
      out[f.name] = f.type === 'checkbox' ? raw === true : f.type === 'number' ? parseNumber(raw) : String(raw ?? '').trim();
    }
    return out;
  }

  /** [{ name, label, value }] with values as a person would read them: for a read-only summary. */
  describe() {
    return this._fields.map((f) => {
      const raw = this._vals[f.name];
      let value;
      if (f.type === 'checkbox') value = raw === true ? 'Yes' : 'No';
      else if (f.type === 'select') value = (f.options || []).map(optionOf).find((o) => o.value === raw)?.label ?? String(raw ?? '');
      else value = String(raw ?? '').trim();
      return { name: f.name, label: f.label || f.name, value: value || 'Not provided' };
    });
  }

  /**
   * Check every field. Returns { ok, errors: [{ name, label, message }] }.
   * On failure the error summary appears and, unless focus is false, takes focus.
   */
  validate({ focus = true } = {}) {
    this._tried = true;
    this._errors = {};
    const errors = [];
    for (const f of this._fields) {
      const message = fieldError(f, this._vals[f.name]);
      if (message) {
        this._errors[f.name] = message;
        errors.push({ name: f.name, label: f.label || f.name, message });
      }
    }
    this.update();
    if (errors.length && focus) this.focusError();
    return { ok: errors.length === 0, errors };
  }

  /** Move focus to the error summary (it is announced because it is an alert). */
  focusError() {
    this.$('.summary')?.focus();
  }

  render() {
    const fields = this._fields;
    const bad = fields.filter((f) => this._errors[f.name]);
    return html`
      <form novalidate data-submit="onSubmit" aria-label="${this.label || 'Form'}">
        ${this.label ? html`<h4>${this.label}</h4>` : ''}
        ${bad.length
          ? html`<div class="summary" role="alert" tabindex="-1">
              <h5>${icon('alert', 14)} ${bad.length === 1 ? '1 field needs a correction' : `${bad.length} fields need a correction`}</h5>
              <ul>${bad.map((f) => html`<li><a href="#${this._uid}-${f.name}" data-click="jump" data-field="${f.name}">${f.label || f.name}: ${this._errors[f.name]}</a></li>`)}</ul>
            </div>`
          : ''}
        ${fields.length ? fields.map((f) => this._field(f)) : html`<p class="none">This form has no fields.</p>`}
        ${this.embedded ? '' : html`<div class="actions"><button class="btn btn-primary" type="submit">${this.submitLabel || 'Submit'}</button></div>`}
      </form>
    `;
  }

  _field(f) {
    const id = `${this._uid}-${f.name}`;
    const type = f.type || 'text';
    const err = this._errors[f.name];
    const value = this._vals[f.name];
    const hint = [f.hint, f.maxLength && type !== 'number' ? `${f.maxLength} characters at most` : ''].filter(Boolean).join(' · ');
    const describedBy = [hint ? `${id}-hint` : '', err ? `${id}-err` : ''].filter(Boolean).join(' ');
    const common = html`id="${id}" name="${f.name}" data-field="${f.name}" aria-invalid="${err ? 'true' : 'false'}" aria-describedby="${describedBy}" ${f.required ? html`aria-required="true"` : ''} ${this.disabled ? 'disabled' : ''}`;
    const error = err ? html`<p class="err" id="${id}-err">${icon('alert', 14)} <span>${err}</span></p>` : '';

    if (type === 'checkbox') {
      return html`
        <div class="f" data-key="f-${f.name}" data-type="checkbox">
          <label class="check"><input type="checkbox" ${common} ${value === true ? 'checked' : ''} data-change="onInput">
            <span>${f.label} ${f.required ? '' : html`<span class="optional">(optional)</span>`}</span></label>
          ${hint ? html`<p class="hint" id="${id}-hint">${hint}</p>` : ''}
          ${error}
        </div>`;
    }

    const auto = f.autocomplete || (type === 'email' ? 'email' : AUTOCOMPLETE[String(f.name).toLowerCase().replace(/[^a-z]/g, '')] || 'off');
    let control;
    if (type === 'textarea') {
      control = html`<textarea class="field" rows="3" ${common} autocomplete="${auto}" data-input="onInput" data-focusout="onBlur">${value}</textarea>`;
    } else if (type === 'select') {
      const opts = (f.options || []).map(optionOf);
      control = html`<select class="field" ${common} autocomplete="${auto}" data-change="onInput" data-focusout="onBlur">
        <option value="" ${value ? '' : 'selected'}>Choose…</option>
        ${opts.map((o) => html`<option value="${o.value}" ${o.value === value ? 'selected' : ''}>${o.label}</option>`)}
      </select>`;
    } else {
      // Numbers use a text input with a decimal keypad: type="number" drops what it cannot parse and changes on scroll.
      const attrs = type === 'email'
        ? html`type="email" inputmode="email" autocapitalize="off" spellcheck="false"`
        : type === 'number'
          ? html`type="text" inputmode="decimal" autocapitalize="off" spellcheck="false"`
          : type === 'date'
            ? html`type="date" ${f.min ? html`min="${f.min}"` : ''} ${f.max ? html`max="${f.max}"` : ''}`
            : html`type="text"`;
      control = html`<input class="field" ${attrs} ${common} autocomplete="${auto}" value="${value}" data-input="onInput" data-focusout="onBlur">`;
    }
    return html`
      <div class="f" data-key="f-${f.name}" data-type="${type}">
        <label for="${id}">${f.label || f.name} ${f.required ? '' : html`<span class="optional">(optional)</span>`}</label>
        ${hint ? html`<p class="hint" id="${id}-hint">${hint}</p>` : ''}
        ${control}
        ${error}
      </div>`;
  }

  onInput(e, el) {
    const name = el.dataset.field;
    this._vals[name] = el.type === 'checkbox' ? el.checked : el.value;
    // No validation while typing. A select or checkbox is a finished answer, so its old error may clear.
    if ((el.type === 'checkbox' || el.tagName === 'SELECT') && this._errors[name]) this._recheck(name);
  }

  onBlur(e, el) {
    // After a failed submit, leaving a corrected field clears its error. Before one, nothing is checked.
    if (this._tried && this._errors[el.dataset.field]) this._recheck(el.dataset.field);
  }

  _recheck(name) {
    const f = this._fields.find((x) => x.name === name);
    const message = f ? fieldError(f, this._vals[name]) : '';
    if (message) this._errors[name] = message;
    else delete this._errors[name];
    this.requestUpdate();
  }

  jump(e, el) {
    e.preventDefault();
    this.$(`#${CSS.escape(`${this._uid}-${el.dataset.field}`)}`)?.focus();
  }

  onSubmit(e) {
    e.preventDefault();
    if (this.embedded || this.disabled) return;
    this.submit();
  }

  /** Validate and, when everything is fine, emit vg-form-submit. Returns true when it was emitted. */
  submit() {
    const { ok, errors } = this.validate();
    if (!ok) {
      this.emit('vg-form-invalid', { name: this.name, errors });
      return false;
    }
    this.emit('vg-form-submit', { name: this.name, values: this.getValues() });
    announce('Form sent');
    return true;
  }
}

define('vg-form', VgForm);
