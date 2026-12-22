// What every modal layer shares: a native <dialog>, scroll locking, Tab kept inside (slotted content included),
// Escape, a click on the veil, and focus given back to whatever opened it.
import { VgElement } from '../core/element.js';
import { calmEase } from './_logic.js';

/* ---------- page scroll ---------- */

let locks = 0;
let before = null;

/** Hold the page still behind a layer. Counted: two layers, one lock. */
export function lockScroll() {
  if (locks++) return;
  const root = document.documentElement;
  const bar = innerWidth - root.clientWidth;
  before = { overflow: root.style.overflow, pad: root.style.paddingInlineEnd };
  root.style.overflow = 'hidden';
  if (bar > 0) root.style.paddingInlineEnd = `${bar}px`; // the page does not shift when its scrollbar goes
}
export function unlockScroll() {
  if (!locks || --locks) return;
  document.documentElement.style.overflow = before.overflow;
  document.documentElement.style.paddingInlineEnd = before.pad;
}

/* ---------- focus ---------- */

/** The focused element, through shadow roots. */
export function deepActive() {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
}

const TABBABLE = 'a[href],button,input,select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable=""],[contenteditable="true"],[tabindex]';
const shown = (el) => (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0);

/** Everything Tab stops on inside `node`, in the order it is drawn: shadow roots and slots are followed. */
export function tabbables(node, out = []) {
  const assigned = node.localName === 'slot' ? node.assignedElements() : [];
  const kids = assigned.length ? assigned : (node.shadowRoot || node).children;
  for (const el of kids) {
    if (el.inert) continue;
    const boxless = el.localName === 'slot' || getComputedStyle(el).display === 'contents';
    if (!boxless && !shown(el)) continue;
    if (!boxless && !el.shadowRoot && el.matches(TABBABLE) && !el.disabled && el.tabIndex >= 0) {
      const group = el.type === 'radio' && el.name ? [...el.getRootNode().querySelectorAll('input[type="radio"]')].filter((r) => r.name === el.name) : null;
      // A radio group is one stop: the chosen one, else the first.
      if (!group || el === (group.find((r) => r.checked) || group[0])) out.push(el);
    }
    tabbables(el, out);
  }
  return out;
}

/** Keep Tab in `box`: from the last stop to the first, and back. */
export function holdTab(e, box) {
  if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
  const stops = tabbables(box);
  if (!stops.length) { e.preventDefault(); return; }
  const at = deepActive();
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (e.shiftKey ? at === first || !stops.includes(at) : at === last) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
}

/** Give focus back, unless the person has already moved it somewhere else. */
export function returnFocus(to, from) {
  const now = deepActive();
  const lost = !now || now === document.body || from?.contains(now) || from?.shadowRoot?.contains(now);
  if (lost && to?.isConnected) to.focus({ preventScroll: true });
}

/** Set the calm version of the brand's curve on `el`, for travel that must not bounce. */
export function setSlide(el) {
  el.style.setProperty('--slide', calmEase(getComputedStyle(el).getPropertyValue('--vg-ease-out')));
}

/* ---------- base class of drawer, dialog and palette ---------- */

/** A subclass renders one <dialog tabindex="-1" data-keydown="onKey"> and has an `open` prop. */
export class VgLayer extends VgElement {
  connected() {
    const d = this.$('dialog');
    if (!this._wired) {
      this._wired = true;
      d.addEventListener('cancel', (e) => {
        if (e.target !== d) return; // a file picker inside also says "cancel"
        e.preventDefault();
        this.requestClose('escape');
      });
      // The browser may close a dialog on its own (a second Escape): follow it.
      d.addEventListener('close', (e) => { if (e.target === d && this.open && !d.open) this.requestClose('escape', true); });
      d.addEventListener('pointerdown', (e) => { this._downOut = e.composedPath()[0] === d && this._outside(e); });
      d.addEventListener('click', (e) => {
        if (this._downOut && e.composedPath()[0] === d && this._outside(e)) this.requestClose('scrim');
      });
    }
    this._sync();
  }

  disconnected() {
    if (!this._shown) return;
    this._shown = false;
    this.$('dialog')?.close();
    unlockScroll();
  }

  updated() { if (this._wired) this._sync(); }

  /** Open it. Focus goes in, and comes back on close. */
  show() { this.open = true; }

  /** Close it without asking. */
  close() { this.open = false; }

  /** Close it if the host agrees: vg-close is cancelable. */
  requestClose(reason, forced = false) {
    if (reason === 'scrim' && this.sticky) return false;
    if (!this.emit('vg-close', { reason }, { cancelable: !forced }) && !forced) return false;
    this.open = false;
    return true;
  }

  onKey(e) { holdTab(e, this.$('dialog')); }
  dismiss() { this.requestClose('button'); }

  _outside(e) {
    const r = this.$('dialog').getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  /** Where focus lands: what the host marked with autofocus, else the layer itself, so its title is read first. */
  _firstFocus() { return this.querySelector('[autofocus]') || this.$('dialog'); }

  _sync() {
    const d = this.$('dialog');
    if (!d || !this.isConnected) return;
    if (this.open && !this._shown) {
      this._shown = true;
      this._opener = deepActive();
      setSlide(d);
      this.opening?.();
      if (!d.open) d.showModal();
      lockScroll();
      this._firstFocus()?.focus({ preventScroll: true });
      this.emit('vg-open');
    } else if (!this.open && this._shown) {
      this._shown = false;
      if (d.open) d.close();
      unlockScroll();
      returnFocus(this._opener, this);
      this._opener = null;
      this.closed?.();
    }
  }
}
