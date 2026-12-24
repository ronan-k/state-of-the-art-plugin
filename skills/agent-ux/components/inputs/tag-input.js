// <vg-tag-input> — several short values as chips. A chip leaves from where it was typed (or from the word the assistant
// heard) and lands in the row; removed, it shrinks out and the others close the gap.
import { define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgField, fieldStyles } from './_field.js';
import { splitChips, mergeChips } from './_logic.js';
import { play, motionOff, snappy, staggerMs, leave, glide, tokenPx, bounce } from './_util.js';
import { word } from './_words.js';

export class VgTagInput extends VgField {
  static props = {
    /** What the chips are: "Things we avoid" */
    label: String,
    /** Key in events and in a surrounding form (sent once per chip) */
    name: { type: String, reflect: true },
    /** The chips, as plain strings */
    values: Array,
    /** Shown in the empty part of the box. Empty: "Add one", in the language of the page. */
    placeholder: String,
    /** Most chips accepted (0: no limit) */
    max: Number,
    /** One line of help above the box */
    hint: String,
    /** What is wrong, in words */
    error: String,
    /** Say "(optional)" after the label */
    optional: Boolean,
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** The assistant wrote these */
    filled: { type: Boolean, reflect: true },
    /** Where the assistant took them from */
    filledNote: String,
    /** { optional?: string, filledBy?: string, ofMax?: string, remove?: string, addedAll?: string, removedAll?: string, addOne?: string, chips?: string, pressAgain?: string, alreadyThere?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, css`
    .box { flex-wrap: wrap; gap: var(--vg-s-3); padding-block: var(--vg-s-3); cursor: text; overflow: visible; }
    .box::before { border-radius: var(--vg-field-radius, var(--vg-radius)) 0 0 var(--vg-field-radius, var(--vg-radius)); }
    .wash { border-radius: inherit; }
    .chips { display: contents; }
    .chip {
      display: inline-flex; align-items: center; gap: var(--vg-s-2); max-width: 100%; min-height: max(28px, var(--vg-control-h-sm)); padding: 0 var(--vg-s-1) 0 var(--vg-s-4);
      border: max(1px, var(--vg-tier-border-w, 0px)) solid var(--vg-line-strong); border-radius: min(var(--vg-tier-radius, var(--vg-radius-pill)), 999px); background: var(--vg-surface-2); color: var(--vg-fg);
      font-family: var(--vg-tier-font, inherit); font-size: var(--vg-text-sm); font-weight: var(--vg-tier-weight, 600); line-height: 1.2;
    }
    .chip[data-armed] { background: var(--vg-ink); border-color: var(--vg-ink); color: var(--vg-on-ink); }
    .chip span { min-width: 0; overflow-wrap: anywhere; }
    .rm { flex: none; display: inline-grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: inherit; background: none; color: inherit; cursor: pointer; }
    .rm svg { transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    .rm:hover svg { transform: scale(1.25); }
    .in { flex: 1 1 8px; min-width: 8px; height: max(28px, var(--vg-control-h-sm)); }
    /* Room to type as soon as it is being typed in; at rest it does not open a line of its own */
    .in:focus { min-width: 8ch; }
    @media (pointer: coarse) { .chip { min-height: 36px; } .rm { width: 36px; height: 36px; } }
  `];

  connected() {
    this._onPaste = (e) => {
      const text = e.clipboardData?.getData('text') || '';
      if (splitChips(text).length < 2) return; // one word: an ordinary paste into the text
      e.preventDefault();
      this._addAll(splitChips(this.$('.in').value + text));
    };
    this.shadowRoot.addEventListener('paste', this._onPaste);
  }
  disconnected() { this.shadowRoot.removeEventListener('paste', this._onPaste); }

  changed(name) {
    if (name !== 'values' || typeof FormData === 'undefined') return;
    const data = new FormData();
    for (const v of this._list) data.append(this.name || 'tags', v);
    this._form(this.name ? data : null);
  }
  formResetCallback() { this._err = ''; this.filled = false; this.values = []; }

  get _list() { return (Array.isArray(this.values) ? this.values : []).map(String); }

  render() {
    const list = this._list;
    const full = this.max > 0 && list.length >= this.max;
    return html`
      <div class="f">
        <div class="top">${this._label()}${this.max > 0 ? html`<span class="opt num">${word(this, 'ofMax', { n: list.length, max: this.max })}</span>` : ''}</div>
        ${this._hint()}
        <div class="box" part="box" ${this._state} data-click="onBox">
          <span class="wash"></span>
          <ul class="chips" aria-label="${this.label || word(this, 'chips')}">
            ${list.map((v) => html`<li class="chip" data-key="c-${v}" ${v === this._armed ? 'data-armed' : ''}><span>${v}</span>${this.disabled ? '' : html`<button type="button" class="rm" aria-label="${word(this, 'remove', { name: v })}" data-v="${v}" data-click="onRemove">${icon('x', 14)}</button>`}</li>`)}
          </ul>
          <input class="in" part="input" id="${this._uid}-in" type="text" autocomplete="off" enterkeyhint="enter" ${this._aria} ${full ? html`readonly placeholder="Full"` : html`placeholder="${list.length ? '' : (this.placeholder || word(this, 'addOne'))}"`}
            ${this.label ? '' : html`aria-label="${(this.placeholder || word(this, 'addOne'))}"`} data-input="onInput" data-keydown="onKey" data-focusout="onLeave">
        </div>
        ${this._notes()}
      </div>`;
  }

  onBox(e) { if (e.composedPath()[0].matches?.('.box')) this.$('.in').focus(); }

  onInput(e, el) {
    this._disarm();
    if (/[,;\n]/.test(el.value)) this._addAll(splitChips(el.value));
    else if (this._err || this.error) { this._touched(); this.requestUpdate(); }
  }

  onKey(e, el) {
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      if (!el.value.trim()) return;
      e.preventDefault();
      this._addAll(splitChips(el.value));
    } else if (e.key === 'Backspace' && !el.value && this._list.length) {
      // The first press shows which one would go, the second removes it.
      e.preventDefault();
      const last = this._list[this._list.length - 1];
      if (this._armed === last) this.drop(last);
      else { this._armed = last; this.update(); bounce(this._chip(last)); announce(word(this, 'pressAgain', { name: last })); }
    } else if (e.key === 'Escape') this._disarm();
  }

  onLeave(e, el) {
    this._disarm();
    // What was typed and not confirmed is not lost.
    if (el.value.trim()) this._addAll(splitChips(el.value));
  }

  _disarm() { if (this._armed) { this._armed = ''; this.requestUpdate(); } }
  _chip(v) { return this.$$('.chip').find((c) => c.dataset.key === `c-${v}`); }

  _addAll(words) {
    const el = this.$('.in');
    const r = el.getBoundingClientRect();
    const from = { left: r.left, top: r.top, width: 0, height: r.height };
    const done = this.add(words, from);
    el.value = done.refused.join(', ');
  }

  /** Add chips. `from` is an element or a rectangle they fly out of: the word that was heard, the message it was read in. */
  add(words, from = null) {
    const res = mergeChips(this._list, (Array.isArray(words) ? words : [words]).map((w) => String(w).trim()).filter(Boolean), this.max);
    for (const v of res.repeated) bounce(this.$$('.chip').find((c) => c.dataset.key.toLowerCase() === `c-${v}`.toLowerCase()));
    if (res.repeated.length && !res.added.length) announce(word(this, 'alreadyThere', { names: res.repeated.join(', ') }));
    if (res.refused.length) { this._err = `${this.max} at most. Remove one to add another`; this.requestUpdate(); }
    if (!res.added.length) return res;
    const start = from?.getBoundingClientRect ? from.getBoundingClientRect() : from;
    if (!res.refused.length) this._touched();
    glide(this.shadowRoot, '.chip', () => { this.values = res.list; this.update(); }, this);
    if (!motionOff(this)) {
      const travels = tokenPx(this, '--vg-enter-distance', 8) > 0;
      res.added.forEach((v, i) => {
        const chip = this._chip(v);
        const r = chip.getBoundingClientRect();
        const dx = start && travels ? start.left - r.left : 0;
        const dy = start && travels ? start.top + start.height / 2 - r.top - r.height / 2 : 0;
        const spring = snappy(this);
        play(chip, [{ opacity: 0, translate: `${dx}px ${dy}px`, scale: travels ? '0.85' : '1' }, { opacity: 1, offset: 0.35 }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: spring.duration * 1.25, easing: spring.easing, delay: staggerMs(this, i, 1.75), fill: 'backwards' });
      });
    }
    announce(word(this, 'addedAll', { names: res.added.join(', ') }));
    this.emit('vg-tags-change', { name: this.name, values: this._list, added: res.added, removed: [] });
    return res;
  }

  onRemove(e, el) {
    const list = this._list;
    const i = list.indexOf(el.dataset.v);
    this.drop(el.dataset.v);
    // Focus goes to the next chip's button, so several can be removed in a row from the keyboard.
    const next = list[i + 1] || list[i - 1];
    (next ? this._chip(next)?.querySelector('.rm') : this.$('.in'))?.focus();
  }

  /** Take one chip out, or several (not remove(): that is the browser's, and takes the field itself off the page): they shrink out one after the other. */
  async drop(words) {
    const gone = (Array.isArray(words) ? words : [words]).map(String).filter((v) => this._list.includes(v));
    if (!gone.length) return;
    this._armed = '';
    this._going = [...(this._going || []), ...gone];
    announce(word(this, 'removedAll', { names: gone.join(', ') }));
    await leave(gone.map((v) => this._chip(v)).filter(Boolean), this);
    this._going = this._going.filter((v) => !gone.includes(v));
    if (this.filled) this.filled = false;
    glide(this.shadowRoot, '.chip', () => { this.values = this._list.filter((v) => !gone.includes(v)); this.update(); }, this);
    this.emit('vg-tags-change', { name: this.name, values: this._list, added: [], removed: gone });
  }

  /** Remove every chip. */
  clear() { this.drop(this._list); }
}

define('vg-tag-input', VgTagInput);
