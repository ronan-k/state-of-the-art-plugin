// <vg-popover> — a small panel hung from a button: an explanation, two settings, a price in detail.
// The page behind stays alive. For a list of actions use <vg-menu>; for work that needs the page to wait, <vg-dialog>.
import { define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgFloat, floatStyles } from './_float.js';
import { surfaceStyles, cascadeStyles } from './_styles.js';

export class VgPopover extends VgFloat {
  static popup = 'dialog';

  static props = {
    /** Title of the panel. Without one, set `label`. */
    heading: String,
    /** Accessible name when there is no title, and the words on the built-in button */
    label: { type: String, default: 'Details' },
    /** Line up with the start, the end or the middle of the button: start | end | center */
    align: { type: String, default: 'start' },
    /** Width of the panel in px */
    width: { type: Number, default: 300 },
  };

  static styles = [surfaceStyles, cascadeStyles, floatStyles, css`
    .pop { width: min(var(--w, 300px), calc(100vw - 16px)); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 26px); }
    .in { display: flex; flex-direction: column; max-height: inherit; border-radius: inherit; overflow: hidden; }
    .head { flex: none; padding-inline-start: var(--vg-s-5); }
    .title { font-size: min(var(--vg-title-size, var(--vg-text-lg)), var(--vg-text-xl)); }
    .body { overflow: auto; overscroll-behavior: contain; padding: var(--vg-s-5); font-size: var(--vg-text-md); }
    .body ::slotted(a) { color: var(--vg-ink); text-underline-offset: 2px; }
    .btn-icon { width: var(--vg-control-h-sm); height: var(--vg-control-h-sm); }
  `];

  render() {
    return html`
      <slot name="trigger"><button type="button" class="btn trigger">${this.label}${icon('chevron-down', 14)}</button></slot>
      <div class="pop float" popover="auto" role="dialog" tabindex="-1" ${this.heading ? html`aria-labelledby="h"` : html`aria-label="${this.label}"`}>
        <div class="in">
          ${this.heading ? html`<div class="head"><h3 class="title" id="h">${this.heading}</h3>
            <button type="button" class="btn btn-ghost btn-icon" data-click="hide" aria-label="Close">${icon('x', 16)}</button></div>` : ''}
          <div class="body cascade"><slot></slot></div>
        </div>
      </div>`;
  }

  show(how) {
    this.$('.pop').style.setProperty('--w', `${this.width || 300}px`);
    super.show(how);
  }

  shown() {
    // Focus goes in, so the next Tab reads the panel; Escape or a click elsewhere brings it back.
    (this.querySelector('[autofocus]') || this.$('.pop')).focus({ preventScroll: true });
  }
}

define('vg-popover', VgPopover);
