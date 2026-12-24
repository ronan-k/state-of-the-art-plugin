// <vg-citation> — numbered marker inside a sentence. A real button: click, Enter or keyboard focus
// shows the source card in a popover that is kept inside the viewport; Escape closes it.
import { VgElement, define, html, css, nextId } from '../core/element.js';
import { afterStyles, placeCard } from './_after-util.js';
import './source.js';

const MARGIN = 8;

export class VgCitation extends VgElement {
  static props = {
    /** Number shown in the marker */
    index: { type: Number, default: 1 },
    /** Source = { id, title, url?, kind, snippet?, retrievedAt? } */
    source: Object,
    /** Popover shown */
    open: { type: Boolean, reflect: true },
  };

  static styles = [afterStyles(), css`
    :host { display: inline; container-type: normal; }
    /* The button is a 24px square target; the 18px marker is drawn inside it. Negative margins give
       the extra 3px back, so a line of text with a marker keeps its height and its spacing. */
    .cite {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 24px; height: 24px; padding: 0; margin: -3px -2px -3px -1px; vertical-align: middle;
      border: 0; background: none; cursor: pointer; color: var(--vg-fg-2);
    }
    .cite span {
      display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 var(--vg-s-2);
      border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line-strong); border-radius: var(--vg-radius-sm); background: var(--vg-surface);
      font: 600 var(--vg-text-2xs) / 1 var(--vg-font-mono);
      transition: background var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out);
    }
    .cite:hover span, .cite[aria-expanded="true"] span { background: var(--vg-ink-soft); border-color: var(--vg-ink); color: var(--vg-ink); }
    .pop {
      position: fixed; inset: auto; margin: 0; width: min(340px, calc(100vw - 16px)); max-height: min(320px, calc(100vh - 16px));
      overflow: auto; padding: var(--vg-s-5); border: 0; border-radius: var(--vg-radius);
      background: var(--vg-surface); color: var(--vg-fg); box-shadow: var(--vg-shadow-pop);
      font: var(--vg-text-md) / var(--vg-leading) var(--vg-font-sans); text-align: left;
    }
    .pop:not(:popover-open):not(.shown) { display: none; }
    .pop:popover-open, .pop.shown { animation: vg-cite-in var(--vg-dur-2) var(--vg-ease-out); }
    @keyframes vg-cite-in { from { opacity: 0; transform: translateY(4px); } }
  `];

  constructor() {
    super();
    this._pid = nextId('vg-cite');
    this._onDoc = (e) => { if (this.open && !e.composedPath().includes(this)) this.open = false; };
    this._onMove = () => this.open && this.place();
    // focusin is not a delegated event: open on keyboard focus only (a mouse press opens through click).
    this.shadowRoot.addEventListener('focusin', (e) => {
      const t = e.target;
      if (t.classList?.contains('cite') && t.matches(':focus-visible') && !this.open) {
        this._focusOpenedAt = performance.now();
        this.open = true;
      }
    });
  }

  connected() {
    document.addEventListener('pointerdown', this._onDoc, true);
    addEventListener('resize', this._onMove);
    addEventListener('scroll', this._onMove, true);
  }
  disconnected() {
    document.removeEventListener('pointerdown', this._onDoc, true);
    removeEventListener('resize', this._onMove);
    removeEventListener('scroll', this._onMove, true);
    cancelAnimationFrame(this._raf);
  }

  render() {
    const title = this.source?.title || 'source';
    // No whitespace around the button: the marker sits tight against the word before it.
    return html`<button class="cite" type="button" aria-expanded="${this.open ? 'true' : 'false'}" aria-controls="${this._pid}" aria-label="Source ${this.index}: ${title}" data-click="toggle" data-keydown="key" data-focusout="blur"><span>${this.index}</span></button><span class="pop" id="${this._pid}" popover="manual" role="group" aria-label="Source ${this.index}" data-keydown="key" data-focusout="blur">${this.open ? html`<vg-source bare index="${this.index}" source="${JSON.stringify(this.source || null)}"></vg-source>` : ''}</span>`;
  }

  updated() {
    const pop = this.$('.pop');
    if (!pop) return;
    const native = typeof pop.showPopover === 'function';
    if (this.open) {
      if (native) { if (!pop.matches(':popover-open')) pop.showPopover(); } else pop.classList.add('shown');
      this.place();
      // The card renders a microtask later, and the page may still be settling: keep following the marker.
      this.watch();
      // frames may not come (a hidden tab): one more measure on a timer once the card has its height
      clearTimeout(this._late);
      this._late = setTimeout(() => this.open && this.place(), 60);
    } else if (native) {
      if (pop.matches(':popover-open')) pop.hidePopover();
    } else pop.classList.remove('shown');
  }

  /** Below the marker when there is room, above otherwise. The card starts at the marker and stays
   *  inside the block of text the marker sits in (and inside the viewport). */
  place() {
    const btn = this.$('.cite');
    const pop = this.$('.pop');
    if (!btn || !pop) return;
    const b = btn.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const below = b.bottom + 6 + h <= vh - MARGIN || b.top - 6 - h < MARGIN;
    const top = below ? Math.min(b.bottom + 6, Math.max(MARGIN, vh - MARGIN - h)) : b.top - 6 - h;
    const { left } = placeCard({ marker: b, width: w, box: this.parentElement?.getBoundingClientRect(), viewport: vw, margin: MARGIN });
    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;
    this._at = `${Math.round(b.left)},${Math.round(b.top)},${w},${h}`;
  }

  // The page can move the marker without a scroll or resize event (a font arrives, a panel opens).
  // While the card is open, follow the marker frame by frame; this stops as soon as it closes.
  watch() {
    cancelAnimationFrame(this._raf);
    const step = () => {
      if (!this.open || !this._connected) return;
      const btn = this.$('.cite');
      const pop = this.$('.pop');
      if (btn && pop) {
        const b = btn.getBoundingClientRect();
        if (`${Math.round(b.left)},${Math.round(b.top)},${pop.offsetWidth},${pop.offsetHeight}` !== this._at) this.place();
      }
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }

  changed(name, value, old) {
    if (name === 'open' && value !== old && this._connected) this.emit('vg-citation-toggle', { open: value, index: this.index, source: this.source });
  }

  toggle() {
    // Keyboard focus opened it a moment ago: the click that follows must not close it again.
    if (this.open && performance.now() - (this._focusOpenedAt || 0) < 400) return;
    this.open = !this.open;
  }

  key(e) {
    if (e.key === 'Escape' && this.open) {
      e.stopPropagation();
      this.open = false;
      this.$('.cite').focus();
    }
  }

  blur(e) {
    // Focus moved out of the marker and its card: close.
    if (!e.relatedTarget || !this.shadowRoot.contains(e.relatedTarget)) this.open = false;
  }
}

define('vg-citation', VgCitation);
