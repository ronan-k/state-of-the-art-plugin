// <vg-edit-panel> — "Change" opens this right under the row it changes. It fades in: nothing on the page is
// thrown about for a small correction. The page stays usable; Escape gives up and goes back to the button.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { surfaceStyles } from './_styles.js';
import { deepActive, returnFocus } from './_layer.js';

export class VgEditPanel extends VgElement {
  static props = {
    /** Shown or not */
    open: { type: Boolean, reflect: true },
    /** What is being changed: "Thursday meeting" */
    heading: String,
    /** Label of the button that keeps the change. Empty when choosing something in the panel is enough. */
    saveLabel: String,
    /** Label of the way out */
    cancelLabel: { type: String, default: 'Cancel' },
  };

  static styles = [surfaceStyles, css`
    :host { display: none; }
    :host([open]) { display: block; }
    .frame { animation: fade var(--vg-dur-2) var(--vg-ease-out); overflow: hidden; }
    .frame:focus-visible { box-shadow: var(--vg-focus); border-radius: var(--vg-frame-radius, var(--vg-radius)); }
    @keyframes fade { from { opacity: 0; } }
    .title { font-size: min(var(--vg-title-size, var(--vg-text-lg)), var(--vg-text-xl)); }
    .body { padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); }
  `];

  changed(name, value, old) {
    if (name !== 'open' || value === old) return;
    if (value) this._opener = this._connected ? deepActive() : null; // open in the markup: don't pull focus
    this._turn = this._connected;
  }

  render() {
    return html`
      <section class="frame" role="group" tabindex="-1" aria-labelledby="h" data-keydown="onKey">
        <header class="head">
          <h3 class="title" id="h">${this.heading}</h3>
          <button type="button" class="btn btn-ghost btn-icon btn-sm" data-click="cancel" aria-label="${this.cancelLabel}">${icon('x', 16)}</button>
        </header>
        <div class="body"><slot></slot></div>
        ${this.saveLabel ? html`<footer class="foot">
          <button type="button" class="btn btn-primary" data-click="save">${this.saveLabel}</button>
          <button type="button" class="btn" data-click="cancel">${this.cancelLabel}</button>
        </footer>` : ''}
      </section>`;
  }

  updated() {
    if (!this._turn) return;
    this._turn = false;
    if (this.open) {
      (this.querySelector('[autofocus]') || this.$('.frame')).focus({ preventScroll: true });
      this.scrollIntoView({ block: 'nearest' });
    } else {
      returnFocus(this._opener, this);
      this._opener = null;
    }
  }

  onKey(e) {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    e.preventDefault();
    e.stopPropagation(); // the layer it may sit in stays open
    this.cancel();
  }

  save() { if (this.emit('vg-save', {}, { cancelable: true })) this.open = false; }
  cancel() { if (this.emit('vg-cancel', {}, { cancelable: true })) this.open = false; }
}

define('vg-edit-panel', VgEditPanel);
