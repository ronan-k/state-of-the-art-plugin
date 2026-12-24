// <vg-recognised-chips> — what was understood in a sentence, sorted into lists. Each chip leaves the word that was said
// and lands in its list; cancelling shrinks them away. A chip can be removed one by one.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { play } from '../motion/_util.js';
import { readManners } from './act-layer.js';
import { flyFrames } from './_math.js';
import { rectsOf } from './_dom.js';

export class VgRecognisedChips extends VgElement {
  static props = {
    /** The lists: [{ id, label, empty }]. `empty` is the line shown while nothing is in it */
    lists: Array,
    /** The chips: [{ id, text, note, list }] */
    chips: Array,
    /** What a chip is called when it is removed or cancelled: "item" */
    noun: { type: String, default: 'item' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .lists { display: grid; gap: var(--vg-s-6); }
    section { min-width: 0; }
    h4 { display: flex; align-items: baseline; gap: var(--vg-s-3); margin-bottom: var(--vg-s-3); font: var(--vg-heading-weight, 600) var(--vg-text-md) / 1.3 var(--vg-font-display); }
    h4 span { font: var(--vg-text-xs) / 1 var(--vg-font-mono); color: var(--vg-fg-3); }
    ul { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); min-height: 34px; padding-top: var(--vg-s-3); border-top: var(--vg-border); }
    li.none { color: var(--vg-fg-3); font-size: var(--vg-text-sm); align-self: center; }
    .chip {
      position: relative; display: inline-flex; align-items: center; gap: var(--vg-s-2); max-width: 100%; min-height: 30px; padding: 0 var(--vg-s-1) 0 var(--vg-s-5);
      border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-btn-radius, var(--vg-radius)); background: var(--vg-surface); font-size: var(--vg-text-sm); font-weight: 550;
    }
    .chip.fly { z-index: 2; }
    .chip > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .chip small { font-size: var(--vg-text-xs); font-weight: 400; color: var(--vg-fg-2); }
    .chip button { flex: none; display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: var(--vg-btn-radius, var(--vg-radius)); background: none; color: var(--vg-fg-2); cursor: pointer; }
    .chip button:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
    @container (min-width: 520px) { .lists { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); } }
  `;

  constructor() {
    super();
    this._from = new Map();
  }

  render() {
    const chips = this.chips || [];
    return html`<div class="lists">${(this.lists || []).map((l) => {
      const mine = chips.filter((c) => c.list === l.id);
      return html`<section data-key="l-${l.id}" aria-label="${l.label}">
        <h4>${l.label} ${mine.length ? html`<span>${mine.length}</span>` : ''}</h4>
        <ul data-list="${l.id}">${mine.length ? mine.map((c) => html`
          <li class="chip" data-key="c-${c.id}" data-id="${c.id}" title="${c.text}"><span>${c.text}${c.note ? html` <small>${c.note}</small>` : ''}</span>
            <button type="button" data-click="removeOne" aria-label="Remove ${c.text}">${icon('x', 12)}</button></li>`)
        : html`<li class="none" data-key="none">${l.empty || 'Nothing yet'}</li>`}</ul>
      </section>`;
    })}</div>`;
  }

  _chip(id) { return this.$$('.chip').find((c) => c.dataset.id === String(id)); }

  updated() {
    if (!this._from.size) return;
    const m = readManners(this);
    let n = 0;
    for (const [id, src] of this._from) {
      const el = this._chip(id);
      const from = rectsOf(typeof src === 'function' ? src() : src)[0];
      if (!el || m.still) continue;
      const to = el.getBoundingClientRect();
      const delay = n++ * Math.max(70, m.step);
      const a = from && { x: from.left + from.width / 2, y: from.top + from.height / 2 };
      const b = { x: to.left + to.width / 2, y: to.top + to.height / 2 };
      const frames = a ? flyFrames(a, b, m) : [{ opacity: 0 }, { opacity: 1 }];
      const go = play(el, frames, { duration: Math.round(m.fly * 1.08), delay, easing: 'linear', fill: 'backwards' });
      el.classList.add('fly');
      go?.finished.catch(() => {}).then(() => el.classList.remove('fly'));
    }
    this._from.clear();
  }

  /**
   * Put chips in their lists, each leaving from where it was said.
   * @param chips  [{ id, text, note, list, from }], `from` an element, a Range or a function that returns one
   */
  take(chips) {
    const fresh = chips.filter((c) => !(this.chips || []).some((o) => o.id === c.id));
    for (const { id, from } of fresh) this._from.set(id, from);
    this.chips = [...(this.chips || []), ...fresh.map(({ from, ...c }) => c)];
    const by = (this.lists || []).map((l) => [l.label, fresh.filter((c) => c.list === l.id).map((c) => c.text)]).filter(([, t]) => t.length);
    if (by.length) announce(by.map(([l, t]) => `${l}: ${t.join(', ')}`).join('. '));
    return fresh.map((c) => c.id);
  }

  /** Shrink chips away and forget them. Without ids: all of them. Resolves when they are gone. */
  async cancel(ids = (this.chips || []).map((c) => c.id)) {
    const gone = (this.chips || []).filter((c) => ids.includes(c.id));
    if (!gone.length || !this.emit('vg-chips-cancel', { chips: gone }, { cancelable: true })) return false;
    const m = readManners(this);
    const leaving = m.still ? [] : gone.map((c, i) => {
      const el = this._chip(c.id);
      return el && play(el, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.85 }], { duration: Math.max(80, m.dur2 * 0.8), delay: i * m.step * 0.66, easing: m.easeOut, fill: 'forwards' });
    }).filter(Boolean);
    await Promise.all(leaving.map((a) => a.finished.catch(() => {})));
    this.chips = (this.chips || []).filter((c) => !gone.includes(c));
    this.update();
    announce(`Cancelled: ${gone.length} ${gone.length === 1 ? this.noun : `${this.noun}s`}`);
    return true;
  }

  async removeOne(e, btn) {
    const li = btn.closest('.chip');
    const next = li.nextElementSibling || li.previousElementSibling;
    const chip = (this.chips || []).find((c) => String(c.id) === li.dataset.id);
    if (!chip || !this.emit('vg-chip-remove', { chip }, { cancelable: true })) return;
    const m = readManners(this);
    const out = m.still ? null : play(li, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.85 }], { duration: Math.max(80, m.dur2 * 0.8), easing: m.easeOut, fill: 'forwards' });
    next?.querySelector('button')?.focus();
    await out?.finished.catch(() => {});
    this.chips = this.chips.filter((c) => c !== chip);
    announce(`Removed ${chip.text}`);
  }
}

define('vg-recognised-chips', VgRecognisedChips);
