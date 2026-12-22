// <vg-select> — one choice out of a closed list, when there are too many for radio buttons (see vg-choice for those).
// The ARIA select-only combobox: arrows, Home, End, Escape and typing the first letters.
import { define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from './_icons.js';
import { VgField, fieldStyles } from './_field.js';
import { listStyles, optionRow, placeBar, flipUp } from './_listbox.js';
import { optionsOf, moveIndex, typeAhead, lower } from './_logic.js';
import { arrive } from './_util.js';
import { word } from './_words.js';

export class VgSelect extends VgField {
  static props = {
    /** What is chosen: "Aisle" */
    label: String,
    /** Key in events and in a surrounding form */
    name: { type: String, reflect: true },
    /** Id of the chosen option */
    value: String,
    /** [{ id, label, detail?, meta?, icon?, disabled? }] or plain strings */
    options: Array,
    /** Shown while nothing is chosen. Empty: "Choose", in the language of the page. */
    placeholder: String,
    /** One line of help above the box */
    hint: String,
    /** What is wrong, in words */
    error: String,
    /** Choosing nothing is an error */
    required: Boolean,
    /** Say "(optional)" after the label */
    optional: Boolean,
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** The assistant chose this */
    filled: { type: Boolean, reflect: true },
    /** Where the assistant took it from */
    filledNote: String,
    /** { optional?: string, filledBy?: string, options?: string, nothingYet?: string, choose?: string, chooseThis?: string, chooseOption?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, listStyles, css`
    .anchor { position: relative; }
    .cb { display: flex; align-items: center; gap: var(--vg-s-4); flex: 1; min-width: 0; min-height: calc(var(--fh) - 2 * var(--vg-border-w, 1px)); margin: 0 calc(var(--vg-field-pad, var(--vg-s-5)) * -1); padding: 0 var(--vg-field-pad, var(--vg-s-5)); border: 0; background: none; text-align: left; cursor: pointer; }
    .cb:focus-visible { box-shadow: none; }
    .cb[disabled] { cursor: not-allowed; color: var(--vg-fg-2); }
    .v { flex: 1; min-width: 0; }
    .v[data-none] { color: var(--vg-fg-3); }
    .chev { flex: none; color: var(--vg-fg-2); transition: transform var(--vg-dur-2) var(--vg-ease-out); }
    .cb[aria-expanded="true"] .chev { transform: rotate(180deg); }
  `];

  constructor() {
    super();
    this._open = false;
    this._at = -1;
    this._typed = '';
  }

  connected() {
    this._onMove = (e) => {
      const o = e.composedPath().find((n) => n.nodeType === 1 && n.matches?.('.o'));
      if (o && Number(o.dataset.i) !== this._at && o.getAttribute('aria-disabled') !== 'true') { this._at = Number(o.dataset.i); this.requestUpdate(); }
    };
    this._onDown = (e) => { if (e.composedPath().some((n) => n.nodeType === 1 && n.matches?.('.pop'))) e.preventDefault(); };
    this.shadowRoot.addEventListener('pointermove', this._onMove);
    this.shadowRoot.addEventListener('mousedown', this._onDown);
  }
  disconnected() {
    this.shadowRoot.removeEventListener('pointermove', this._onMove);
    this.shadowRoot.removeEventListener('mousedown', this._onDown);
  }

  changed(name) { if (name === 'value') this._form(this.value); }

  get _list() { return optionsOf(this.options); }

  render() {
    const list = this._list;
    const cur = list.find((o) => o.id === String(this.value));
    return html`
      <div class="f">
        ${this._label(false)}
        ${this._hint()}
        <div class="anchor">
          <div class="box" part="box" ${this._state}>
            <span class="wash"></span>
            <button type="button" class="cb" id="${this._uid}-in" role="combobox" aria-haspopup="listbox" aria-expanded="${this._open ? 'true' : 'false'}" aria-controls="${this._uid}-list"
              ${this.label ? html`aria-labelledby="${this._uid}-lb ${this._uid}-v"` : ''} ${this._open && this._at >= 0 ? html`aria-activedescendant="${this._uid}-o${this._at}"` : ''} ${this._aria}
              data-click="onToggle" data-keydown="onKey" data-focusout="onLeave">
              ${cur?.icon ? glyph(cur.icon) : ''}
              <span class="v truncate" id="${this._uid}-v" ${cur ? '' : 'data-none'}>${cur ? cur.label : (this.placeholder || word(this, 'choose'))}</span>
              <span class="chev">${icon('chevron-down')}</span>
            </button>
          </div>
          ${this._open
            ? html`<div class="pop" part="list">
                ${list.length ? '' : html`<p class="none">${word(this, 'nothingYet')}</p>`}
                <div class="list" role="listbox" id="${this._uid}-list" aria-label="${this.label || word(this, 'options')}">
                  <span class="bar" data-keep aria-hidden="true"></span>
                  ${list.map((o, i) => optionRow(o, i, { uid: this._uid, active: this._at, ticked: o.id === String(this.value) }))}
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
    if (!this._placed) { flipUp(this.$('.box'), pop); this._placed = true; }
    placeBar(this.shadowRoot, this._at);
  }

  /** Open the list without moving focus. */
  show() {
    this._show();
  }

  _show() {
    if (this._open || this.disabled) return;
    const list = this._list;
    this._open = true;
    this._placed = false;
    const cur = list.findIndex((o) => o.id === String(this.value));
    this._at = cur >= 0 ? cur : moveIndex('Home', -1, list);
    this.requestUpdate();
  }
  _hide() { this._open = false; this.requestUpdate(); }

  onToggle() { if (this._open) this._hide(); else this._show(); }

  onKey(e) {
    const list = this._list;
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      if (!this._open) { this._show(); if (e.key.startsWith('Arrow')) return; }
      this._at = moveIndex(e.key, this._at, list);
      this.requestUpdate();
    } else if (e.key === 'Enter' || (e.key === ' ' && !this._typed)) {
      e.preventDefault();
      if (this._open) this._choose(list[this._at]); else this._show();
    } else if (e.key === 'Escape' && this._open) {
      e.preventDefault();
      e.stopPropagation();
      this._hide();
    } else if (e.key === 'Tab' && this._open) {
      this._choose(list[this._at]);
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      this._typed += e.key;
      clearTimeout(this._reset);
      this._reset = setTimeout(() => { this._typed = ''; }, 600);
      if (!this._open) this._show();
      const i = typeAhead(list, this._typed, this._at);
      if (i >= 0) { this._at = i; this.requestUpdate(); }
    }
  }

  onPick(e, el) { this._choose(this._list[Number(el.dataset.i)]); }

  _choose(o) {
    if (!o || o.disabled) return;
    this._hide();
    if (o.id === String(this.value)) return;
    this._touched();
    this.value = o.id;
    this.update();
    arrive(this.$('.v'), { rise: 5 });
    this.emit('vg-field-change', { name: this.name, value: o.id, option: o });
  }

  onLeave() { if (this._open) this._hide(); }

  /** Check that something is chosen and show what is wrong. True when it is fine. */
  validate() {
    this._err = this.required && !this._list.some((o) => o.id === String(this.value)) ? (this.label ? word(this, 'chooseThis', { label: lower(this.label) }) : word(this, 'chooseOption')) : '';
    this.requestUpdate();
    return !this._err;
  }
}

define('vg-select', VgSelect);
