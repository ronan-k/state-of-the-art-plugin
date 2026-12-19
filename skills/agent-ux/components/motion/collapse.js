// <vg-collapse> — animated disclosure of content whose height is not known.
// The row of a one-row grid goes 0fr -> 1fr: the only layout property the kit animates.
// A CSS transition, so toggling mid-way simply turns around from where it is.
import { VgElement, define, html, css, nextId } from '../core/element.js';

export class VgCollapse extends VgElement {
  static props = {
    /** Shown when true. Closed content is inert and hidden from assistive tech. */
    open: { type: Boolean, default: false, reflect: true },
    /** Do not wire buttons that point here with aria-controls; the host toggles `open` itself. */
    manual: { type: Boolean, default: false },
  };

  static styles = css`
    :host { display: block; font: inherit; color: inherit; }
    .rows {
      display: grid; grid-template-rows: 0fr;
      transition: grid-template-rows var(--vg-dur-2) var(--vg-ease-out);
    }
    :host([open]) .rows { grid-template-rows: 1fr; }
    .clip {
      min-height: 0; overflow: hidden; visibility: hidden; opacity: 0;
      /* closing is the faster of the two; visibility flips only once the row has closed.
         visibility is not eased: it is a zero-length step delayed by a token, so no curve is named. */
      transition: opacity var(--vg-dur-1) var(--vg-ease-out), visibility 0s var(--vg-dur-2);
    }
    :host([open]) .clip {
      visibility: visible; opacity: 1;
      transition: opacity var(--vg-dur-2) var(--vg-ease-out), visibility 0s;
    }
    @media print {
      .rows { grid-template-rows: 1fr; }
      .clip { visibility: visible; opacity: 1; }
    }
  `;

  connected() {
    if (!this.id) this.id = nextId('vg-collapse');
    this._root = this.getRootNode();
    this._onClick = (e) => {
      if (this.manual) return;
      const path = e.composedPath ? e.composedPath() : [e.target];
      for (const n of path) {
        if (n === this._root) break;
        if (n.nodeType === 1 && this._controls(n)) {
          if (n.disabled || n.getAttribute('aria-disabled') === 'true') return;
          this.toggle();
          return;
        }
      }
    };
    this._root.addEventListener('click', this._onClick);
    this._sync();
  }

  disconnected() {
    this._root?.removeEventListener('click', this._onClick);
  }

  _controls(el) {
    return (el.getAttribute('aria-controls') || '').split(/\s+/).includes(this.id);
  }

  /** Buttons anywhere in the same document or shadow root that name this element in aria-controls. */
  get controllers() {
    const root = this._root || this.getRootNode();
    return [...root.querySelectorAll('[aria-controls]')].filter((el) => this._controls(el));
  }

  changed(name) {
    if (name === 'open') this._sync();
  }

  _sync() {
    if (!this._connected) return;
    for (const c of this.controllers) c.setAttribute('aria-expanded', this.open ? 'true' : 'false');
  }

  /** Open or close. Fires a cancelable `vg-toggle`; nothing changes if a listener prevents it. */
  toggle(force) {
    const next = typeof force === 'boolean' ? force : !this.open;
    if (next === this.open) return this.open;
    if (this.emit('vg-toggle', { open: next }, { cancelable: true })) this.open = next;
    return this.open;
  }

  render() {
    // inert takes the content out of the tab order and the accessibility tree at once, even
    // while the closing transition is still playing; visibility:hidden covers older engines.
    return html`<div class="rows" part="rows"><div class="clip" part="content" ${this.open ? '' : 'inert'}><slot></slot></div></div>`;
  }
}

define('vg-collapse', VgCollapse);
