// <vg-row-actions> — move up, move down, remove, at the end of a row. Put one in each row of a list: it finds its row
// (the closest <li>, <tr> or [data-row]), greys what cannot be done there, and really moves it. Focus stays on the
// button that was pressed, so pressing twice moves two places. A framework that owns the list calls preventDefault()
// on the event and wraps its own change in moveRows(list, change).
import { define, html, css, announce } from '../core/element.js';
import { VgControl, controlStyles, flip, rectsOf, travels, play, tokenMs, tokenPx, tokenEasing, motionOff } from './_util.js';
import { glyph } from './_icons.js';

const ROW = 'li, tr, [data-row]';
const watched = new WeakMap(); // list -> MutationObserver, one for all its rows

const rowsOf = (list) => [...list.children].filter((r) => !r.hasAttribute('data-leaving') && r.querySelector('vg-row-actions'));

function sync(list) {
  const rows = rowsOf(list);
  rows.forEach((r, i) => { const a = r.querySelector('vg-row-actions'); a._at = i; a._of = rows.length; a.requestUpdate?.(); });
}

/** Run `change` (which reorders, adds or removes rows of `list`) and play every row from where it was. */
export function moveRows(list, change, lead = null) {
  const before = rectsOf(list.children);
  const out = change();
  const go = () => flip(before, { lead });
  return out?.then ? out.then((v) => { go(); return v; }) : (go(), out);
}

export class VgRowActions extends VgControl {
  static props = {
    /** Name of the row, used in every spoken label: "Vanilla custard" */
    label: String,
    /** No arrows: the order does not matter */
    fixed: Boolean,
    /** No remove button */
    keep: Boolean,
    /** sm | md */
    size: { type: String, default: 'md', reflect: true },
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-flex; vertical-align: middle; }
    .g { display: flex; align-items: center; }
    .k { display: grid; place-items: center; flex: none; width: min(var(--h), 44px); height: min(var(--h), 44px); padding: 0; border: 0; background: none; color: var(--vg-fg-2); border-radius: var(--vg-btn-radius, var(--vg-radius)); }
    .k:focus-visible { border-radius: var(--vg-btn-radius, var(--vg-radius)); outline-offset: -2px; }
    .k[aria-disabled="true"] { opacity: 0.3; }
    @media (hover: hover) {
      .k:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); color: var(--vg-fg); }
      .k.rm:hover:not([aria-disabled="true"]) { background: var(--vg-costly-soft); color: var(--vg-costly); }
    }
    .rm { margin-inline-start: var(--vg-s-3); }
  `];

  get row() { return this.closest(ROW); }
  get formValue() { return null; }

  connected() {
    const list = this.row?.parentElement;
    if (!list) return;
    if (!watched.has(list)) {
      const o = new MutationObserver(() => sync(list));
      o.observe(list, { childList: true });
      watched.set(list, o);
    }
    sync(list);
  }

  render() {
    const l = this.label || 'this row';
    const b = (cls, name, label, off) => html`<button type="button" class="k press ${cls}" data-do="${cls}" aria-label="${label}" title="${label}" aria-disabled="${off || this.disabled ? 'true' : 'false'}" data-click="onDo">${glyph(name, 18)}</button>`;
    return html`<div class="g" role="group" aria-label="Actions for ${l}">
      ${this.fixed ? '' : html`${b('up', 'arrow-up', `Move ${l} up`, !(this._at > 0))}${b('down', 'arrow-down', `Move ${l} down`, !(this._at < this._of - 1))}`}
      ${this.keep ? '' : b('rm', 'x', `Remove ${l}`, false)}
    </div>`;
  }

  onDo(e, b) {
    if (b.getAttribute('aria-disabled') === 'true') return;
    if (b.dataset.do === 'rm') this.remove_();
    else this.move(b.dataset.do === 'up' ? -1 : 1);
  }

  /** Move the row one place: -1 up, 1 down. */
  move(dir) {
    const row = this.row;
    const list = row?.parentElement;
    if (!list) return;
    const rows = rowsOf(list);
    const from = rows.indexOf(row);
    const other = rows[from + dir];
    if (!other) return;
    if (!this.emit('vg-row-move', { from, to: from + dir, label: this.label }, { cancelable: true })) return;
    // The neighbour is the one taken out and put back: moving the focused row would drop its focus.
    moveRows(list, () => (dir < 0 ? row.after(other) : row.before(other)), row);
    sync(list);
    announce(`${this.label || 'Row'}: now ${from + dir + 1} of ${rows.length}`);
  }

  /** Take the row out. The event's detail carries restore(), which puts it back where it was. */
  remove_() {
    const row = this.row;
    const list = row?.parentElement;
    if (!list || row.hasAttribute('data-leaving')) return;
    const rows = rowsOf(list);
    const index = rows.indexOf(row);
    const after = rows[index + 1] || null;
    const restore = () => {
      row._leave?.cancel();
      row.removeAttribute('data-leaving');
      row.inert = false;
      moveRows(list, () => list.insertBefore(row, after?.parentElement === list ? after : null));
      sync(list);
      const o = { duration: tokenMs(list, '--vg-dur-2', 200), easing: tokenEasing(list, '--vg-ease-out'), fill: 'none' };
      if (!motionOff(list)) play(row, [{ opacity: 0, transform: `translateX(${tokenPx(list, '--vg-enter-distance', 8)}px)` }, { opacity: 1, transform: 'none' }], o);
      announce(`${this.label || 'Row'} is back`);
    };
    if (!this.emit('vg-row-remove', { index, label: this.label, restore }, { cancelable: true })) return;
    // Focus goes to the row that takes the place, then to the one before.
    const next = (after || rows[index - 1])?.querySelector('vg-row-actions');
    if (this.shadowRoot.activeElement) next?.$('.rm')?.focus();
    row.setAttribute('data-leaving', '');
    row.inert = true;
    sync(list);
    announce(`${this.label || 'Row'} removed`);
    const gone = () => { if (row.hasAttribute('data-leaving')) moveRows(list, () => row.remove()); };
    const dx = travels(list) ? tokenPx(list, '--vg-enter-distance', 8) * 2 : 0;
    row._leave = motionOff(list) ? null : play(row, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${dx}px)` }], { duration: tokenMs(list, '--vg-dur-1', 120), easing: 'ease-out', fill: 'forwards' });
    if (row._leave) row._leave.finished.then(() => { gone(); row._leave.cancel(); }, () => {});
    else gone();
  }
}

define('vg-row-actions', VgRowActions);
