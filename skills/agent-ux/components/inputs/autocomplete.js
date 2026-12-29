// <vg-autocomplete> — type a few letters, pick from the list. The ARIA combobox pattern: the caret never leaves the box,
// the arrows move a bar along the options, and a word nobody has yet can be suggested.
import { define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgField, fieldStyles } from './_field.js';
import { listStyles, optionRow, placeBar, hang } from './_listbox.js';
import { filterOptions, moveIndex, fold } from './_logic.js';
import { word } from './_words.js';

export class VgAutocomplete extends VgField {
  static props = {
    /** What the field is: "Ingredient" */
    label: String,
    /** Key in events and in a surrounding form */
    name: { type: String, reflect: true },
    /** The text in the box */
    value: String,
    /** [{ id, label, detail?, meta?, icon?, disabled? }] or plain strings */
    options: Array,
    /** The options are already filtered by the host (a search on a server): show them as they come */
    remote: Boolean,
    /** The host is looking: said in the list while nothing has arrived */
    loading: Boolean,
    /** Most options shown at once */
    limit: { type: Number, default: 8 },
    /** Offer to add what was typed when no option is exactly that */
    allowNew: Boolean,
    /** The word before what was typed on that line. Empty: "Suggest", in the language of the page. */
    newLabel: String,
    /** An example of what goes in */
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
    /** The assistant wrote this value */
    filled: { type: Boolean, reflect: true },
    /** Where the assistant took it from */
    filledNote: String,
    /** { optional?: string, filledBy?: string, options?: string, clear?: string, nothingYet?: string, choose?: string, suggest?: string, suggestThis?: string, suggested?: string, looking?: string, noMatch?: string, noOption?: string, found?: string, chooseFromList?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, listStyles, css`.anchor { position: relative; }`];

  constructor() {
    super();
    this._open = false;
    this._at = -1;
  }

  connected() {
    this._onMove = (e) => {
      const o = e.composedPath().find((n) => n.nodeType === 1 && n.matches?.('.o'));
      if (o && Number(o.dataset.i) !== this._at && o.getAttribute('aria-disabled') !== 'true') { this._at = Number(o.dataset.i); this.requestUpdate(); }
    };
    // A press on the list must not take the caret out of the box.
    this._onDown = (e) => { if (e.composedPath().some((n) => n.nodeType === 1 && n.matches?.('.pop'))) e.preventDefault(); };
    this.shadowRoot.addEventListener('pointermove', this._onMove);
    this.shadowRoot.addEventListener('mousedown', this._onDown);
  }
  disconnected() {
    this.shadowRoot.removeEventListener('pointermove', this._onMove);
    this.shadowRoot.removeEventListener('mousedown', this._onDown);
  }

  changed(name) {
    if (name === 'value') { this._form(this.value); this._echo(this.value); }
    if (name === 'options' && this._open) this._at = this._firstAt();
  }

  /** What the list shows now: matches, then the "suggest" line. */
  get _rows() {
    const list = filterOptions(this.options, this.remote ? '' : this.value, this.remote ? 200 : this.limit || 8);
    const typed = String(this.value || '').trim();
    const exact = list.some((o) => fold(o.label) === fold(typed));
    if (this.allowNew && typed && !exact && !this.loading) list.push({ id: '__new', label: typed, isNew: true });
    return list;
  }

  _firstAt() {
    const rows = this._rows;
    // Nothing is chosen for them while the box is empty, nor when the only line left is "suggest".
    return String(this.value || '').trim() && rows[0] && !rows[0].isNew ? moveIndex('Home', -1, rows) : -1;
  }

  render() {
    const rows = this._open ? this._rows : [];
    const found = rows.filter((r) => !r.isNew);
    const active = rows[this._at];
    return html`
      <div class="f">
        ${this._label()}
        ${this._hint()}
        <div class="anchor">
          <div class="box" part="box" ${this._state}>
            <span class="wash"></span>
            <input class="in" part="input" id="${this._uid}-in" type="text" role="combobox" aria-autocomplete="list" aria-expanded="${this._open ? 'true' : 'false'}" aria-controls="${this._uid}-list"
              ${active ? html`aria-activedescendant="${this._uid}-o${this._at}"` : ''} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${this.placeholder}" value="${this.value}" ${this._aria}
              ${this.label ? '' : html`aria-label="${this.placeholder || word(this, 'choose')}"`} data-input="onInput" data-keydown="onKey" data-click="onTap" data-focusout="onLeave">
            ${this.value && !this.disabled ? html`<button type="button" class="x" tabindex="-1" aria-label="${word(this, 'clear')}" data-click="clear">${icon('x')}</button>` : ''}
          </div>
          ${this._open
            ? html`<div class="pop" popover="manual" part="list">
                ${found.length ? '' : html`<p class="none">${this.loading ? word(this, 'looking') : String(this.value || '').trim() ? word(this, 'noMatch', { text: this.value.trim() }) : word(this, 'nothingYet')}</p>`}
                <div class="list" role="listbox" id="${this._uid}-list" aria-label="${this.label || word(this, 'options')}">
                  <span class="bar" data-keep aria-hidden="true"></span>
                  ${rows.map((o, i) => (o.isNew
                    ? html`<div class="o new" role="option" id="${this._uid}-o${i}" data-key="new" data-i="${i}" aria-selected="false" ${i === this._at ? 'data-active' : ''} data-click="onPick">${icon('plus')}<span class="t">${word(this, 'suggestThis', { word: this.newLabel || word(this, 'suggest'), text: o.label })}</span></div>`
                    : optionRow(o, i, { uid: this._uid, active: this._at, query: this.value })))}
                </div>
              </div>`
            : ''}
        </div>
        ${this._notes()}
      </div>`;
  }

  updated() {
    super.updated();
    this.toggleAttribute('data-open', this._open);
    const pop = this.$('.pop');
    if (!pop) return;
    hang(this.$('.box'), pop);
    placeBar(this.shadowRoot, this._at);
  }

  /** Open the list without moving focus. */
  show() {
    this._show();
  }

  _show() {
    if (this._open || this.disabled) return;
    this._open = true;
    this._at = this._firstAt();
    this.requestUpdate();
  }
  _hide() {
    this._open = false;
    this._at = -1;
    this.requestUpdate();
  }

  onTap() { this._show(); }

  onInput(e, el) {
    this._set('value', el.value, false);
    this._dirty = true;
    this._touched();
    this._show();
    this._at = this._firstAt();
    this.emit('vg-field-input', { name: this.name, value: this.value });
    clearTimeout(this._say);
    this._say = setTimeout(() => {
      if (!this._open || this.loading) return;
      const n = this._rows.filter((r) => !r.isNew).length;
      announce(n ? word(this, 'found', { n }) : word(this, 'noOption'));
    }, 600);
  }

  onKey(e) {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this._open) this._show();
      this._at = moveIndex(e.key, this._at < 0 && e.key === 'ArrowUp' ? Infinity : this._at, this._rows);
      this.requestUpdate();
    } else if (e.key === 'Enter' && this._open && this._at >= 0) {
      e.preventDefault();
      this._choose(this._rows[this._at]);
    } else if (e.key === 'Enter' && !e.defaultPrevented) {
      // Nothing left to choose: Enter sends the form, as in a plain <input>.
      const form = this.closest('form');
      if (form) { e.preventDefault(); this._hide(); form.requestSubmit(); }
    } else if (e.key === 'Escape') {
      if (this._open) { e.preventDefault(); e.stopPropagation(); this._hide(); } else if (this.value) this.clear();
    }
  }

  onPick(e, el) { this._choose(this._rows[Number(el.dataset.i)]); }

  _choose(o) {
    if (!o || o.disabled) return;
    if (o.isNew) {
      this._hide();
      if (this.emit('vg-suggest-new', { name: this.name, value: o.label }, { cancelable: true })) announce(word(this, 'suggested', { name: o.label }));
      return;
    }
    const el = this.$('.in');
    this.value = o.label;
    el.value = o.label;
    el.setSelectionRange(o.label.length, o.label.length);
    this._dirty = false;
    this._touched();
    this._hide();
    this.emit('vg-pick', { name: this.name, id: o.id, label: o.label, option: o });
  }

  onLeave() {
    if (this._open) this._hide();
    if (!this._dirty) return;
    this._dirty = false;
    if (this.required && !String(this.value).trim()) this._err = word(this, 'chooseFromList');
    this.requestUpdate();
    this.emit('vg-field-change', { name: this.name, value: this.value });
  }

  /** Empty the box and keep the caret in it. */
  clear() {
    this.value = '';
    const el = this.$('.in');
    if (el) { el.value = ''; el.focus(); }
    this._touched();
    this.emit('vg-field-input', { name: this.name, value: '' });
  }
}

define('vg-autocomplete', VgAutocomplete);
