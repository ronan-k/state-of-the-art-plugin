// <vg-dialog> — a window in the middle of the page, over a veil: sharing, a form, a choice that needs the room.
// For "are you sure" use <vg-confirm>; this one is for work.
import { define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgLayer } from './_layer.js';
import { surfaceStyles, cascadeStyles, modalStyles } from './_styles.js';

export class VgDialog extends VgLayer {
  static props = {
    /** Shown or not */
    open: { type: Boolean, reflect: true },
    /** Title of the window, and its accessible name */
    heading: String,
    /** One line under the title: what this window is about */
    lead: String,
    /** small | medium | large */
    size: { type: String, default: 'medium', reflect: true },
    /** A click on the veil does not close it (unsaved work) */
    sticky: Boolean,
    /** Label of the close button */
    closeLabel: { type: String, default: 'Close' },
  };

  static styles = [surfaceStyles, cascadeStyles, modalStyles, css`
    dialog {
      display: none; flex-direction: column;
      width: min(var(--w, 520px), calc(100vw - 24px)); max-height: min(760px, calc(100dvh - 40px));
      transform: translateY(var(--vg-exit-distance, 4px));
    }
    dialog[open] { display: flex; transform: none; }
    @starting-style {
      dialog[open] { transform: translateY(calc(var(--vg-enter-distance, 8px) * 3)); }
    }
    .small { --w: 380px; }
    .large { --w: 760px; }
    .head { flex: none; border-radius: inherit; border-end-start-radius: 0; border-end-end-radius: 0; }
    .lead { margin-bottom: var(--vg-s-5); color: var(--vg-fg-2); text-align: var(--vg-title-align, start); max-width: 60ch; }
    .body { flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: var(--vg-s-6); }
    .foot { flex: none; border-radius: 0 0 var(--vg-frame-radius, var(--vg-radius)) var(--vg-frame-radius, var(--vg-radius)); }
    .foot:not([data-has]) { display: none; }
  `];

  render() {
    const size = ['small', 'large'].includes(this.size) ? this.size : 'medium';
    return html`
      <dialog class="float ${size}" tabindex="-1" aria-labelledby="h" ${this.lead ? html`aria-describedby="l"` : ''} data-keydown="onKey">
        <header class="head">
          <h2 class="title" id="h">${this.heading}</h2>
          <button class="btn btn-ghost btn-icon" data-click="dismiss" aria-label="${this.closeLabel}">${icon('x', 18)}</button>
        </header>
        <div class="body cascade">${this.lead ? html`<p class="lead" id="l">${this.lead}</p>` : ''}<slot></slot></div>
        <footer class="foot"><slot name="footer"></slot></footer>
      </dialog>`;
  }

  connected() {
    const foot = this.$('slot[name="footer"]');
    const fit = () => this.$('.foot').toggleAttribute('data-has', foot.assignedElements().length > 0);
    foot.addEventListener('slotchange', fit);
    fit();
    super.connected();
  }
}

define('vg-dialog', VgDialog);
