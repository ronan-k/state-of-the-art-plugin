// <vg-search-field> — a lens, a word, and "/" from anywhere on the page to get there.
import { define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgField, fieldStyles } from './_field.js';
import { play, motionOff, snappy } from './_util.js';
import { word } from './_words.js';

const EDITABLE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';

export class VgSearchField extends VgField {
  static props = {
    /** Accessible name; shown above the box only with `showLabel`. Empty: "Search", in the language of the page. */
    label: String,
    /** Show the label above the box */
    showLabel: Boolean,
    /** Key in events and in a surrounding form */
    name: { type: String, default: 'q', reflect: true },
    /** What was typed */
    value: String,
    /** What can be searched: "A customer, an order, a parcel". Empty: "Search", in the language of the page. */
    placeholder: String,
    /** The key that brings the caret here from anywhere on the page. Empty: none. */
    shortcut: { type: String, default: '/' },
    /** A search is running: a thin line travels under the box */
    busy: { type: Boolean, reflect: true },
    /** How many were found, said at the end of the box: "12 orders" */
    result: String,
    /** The large form, for a search page */
    large: { type: Boolean, reflect: true },
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** { search?: string, clearSearch?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, css`
    :host([large]) { --fh: calc(var(--vg-control-h) + 24px); }
    :host([large]) .box { font-size: var(--vg-text-xl); font-family: var(--vg-font-display); padding-inline: var(--vg-s-6); gap: var(--vg-s-5); }
    .box { cursor: text; }
    .lens { flex: none; display: grid; }
    .in[type="search"]::-webkit-search-cancel-button, .in[type="search"]::-webkit-search-decoration { display: none; }
    kbd {
      flex: none; display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 var(--vg-s-3); font-family: var(--vg-font-mono); font-size: var(--vg-text-xs); line-height: 1; color: var(--vg-fg-2);
      border: 1px solid var(--vg-line-strong); border-bottom-width: 2px; border-radius: min(var(--vg-radius-sm), 6px); background: var(--vg-surface-2);
      transition: opacity var(--vg-dur-1) var(--vg-ease-out);
    }
    .box:focus-within kbd { opacity: 0; }
    @media (pointer: coarse) { kbd { display: none; } }
    .n { flex: none; font-size: var(--vg-text-xs); font-family: var(--vg-font-sans); color: var(--vg-fg-2); font-variant-numeric: tabular-nums; }
    @container (max-width: 260px) { .n { display: none; } }
    .run { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; overflow: hidden; }
    .run::after { content: ""; position: absolute; inset: 0 65% 0 0; background: var(--vg-ink); animation: go calc(var(--vg-dur-3) * 3.4) var(--vg-ease-in-out) infinite alternate; }
    @keyframes go { from { transform: translateX(-10%); } to { transform: translateX(196%); } }
    @media (prefers-reduced-motion: reduce) { .run::after { right: 0; opacity: 0.5; animation: none; } }
  `];

  connected() {
    this._onSlash = (e) => {
      if (!this.shortcut || e.key !== this.shortcut || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || this.disabled) return;
      // Someone writing "and/or" in a note is not asking to search.
      if (e.composedPath().some((n) => n.nodeType === 1 && n.matches(EDITABLE))) return;
      if (!this.offsetParent) return;
      e.preventDefault();
      this._go();
    };
    document.addEventListener('keydown', this._onSlash);
  }
  disconnected() { document.removeEventListener('keydown', this._onSlash); }

  changed(name) { if (name === 'value') { this._form(this.value); this._echo(this.value); } }

  render() {
    return html`
      <div class="f" role="search">
        ${this.showLabel ? this._label(true, word(this, 'search')) : ''}
        <div class="box" part="box" ${this._state}>
          <span class="lens">${icon('search', this.large ? 22 : 16)}</span>
          <input class="in" part="input" id="${this._uid}-in" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="${this.placeholder || word(this, 'search')}" value="${this.value}"
            ${this.showLabel ? '' : html`aria-label="${this.label || word(this, 'search')}"`} ${this.shortcut ? html`aria-keyshortcuts="${this.shortcut}"` : ''} aria-busy="${this.busy ? 'true' : 'false'}" ${this.disabled ? 'disabled' : ''}
            data-input="onInput" data-keydown="onKey">
          ${this.result ? html`<span class="n" role="status" data-key="n">${this.result}</span>` : ''}
          ${this.value ? html`<button type="button" class="x" data-key="x" aria-label="${word(this, 'clearSearch')}" data-click="clear">${icon('x')}</button>` : this.shortcut ? html`<kbd data-key="k" aria-hidden="true">${this.shortcut}</kbd>` : ''}
          ${this.busy ? html`<span class="run" data-key="run"></span>` : ''}
        </div>
      </div>`;
  }

  _go() {
    const el = this.$('.in');
    el.focus();
    el.select();
    if (!motionOff(this)) play(this.$('.lens'), [{ scale: '0.7', rotate: '-20deg' }, { scale: '1', rotate: '0deg' }], { ...snappy(this), fill: 'none' });
  }

  onInput(e, el) {
    this._set('value', el.value, false);
    this.emit('vg-field-input', { name: this.name, value: this.value });
  }

  onKey(e, el) {
    if (e.key === 'Enter' && !e.isComposing) {
      this.emit('vg-search', { name: this.name, value: this.value.trim() });
    } else if (e.key === 'Escape') {
      if (this.value) { e.preventDefault(); this.clear(); } else el.blur();
    }
  }

  /** Empty the box and keep the caret in it. */
  clear() {
    this.value = '';
    const el = this.$('.in');
    if (el) { el.value = ''; el.focus(); }
    this.emit('vg-field-input', { name: this.name, value: '' });
  }
}

define('vg-search-field', VgSearchField);
