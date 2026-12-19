// <vg-swap> — one small piece of UI that changes state in place: icon -> check after a copy,
// "Save" -> "Saved", a status word. Every state sits in the same grid cell, so the box is as
// large as its largest state from the start and never changes size when the state changes.
// It announces nothing: the host decides what a screen reader should hear (see README).
import { VgElement, define, html, css } from '../core/element.js';
import { tokenMs } from './_util.js';

export class VgSwap extends VgElement {
  static props = {
    /** Which child shows: the one whose data-value equals this. Empty: the first child. */
    value: { type: String, default: '', reflect: true },
    /** "slide" (default): the new state rises in as the old one leaves upward. "fade": opacity only. */
    effect: { type: String, default: 'slide', reflect: true },
  };

  static styles = css`
    :host { display: inline-grid; font: inherit; color: inherit; vertical-align: middle; justify-items: var(--vg-swap-justify, start); align-items: center; }
    ::slotted(*) {
      grid-area: 1 / 1; min-width: 0;
      opacity: 0; visibility: hidden;
      transform: translateY(var(--vg-swap-distance, 6px));
      /* leaving is faster than arriving */
      transition:
        opacity var(--vg-dur-1) var(--vg-ease-out),
        transform var(--vg-dur-1) var(--vg-ease-out),
        visibility 0s var(--vg-dur-1);
    }
    ::slotted([data-leaving]) { transform: translateY(calc(var(--vg-swap-distance, 6px) * -1)); }
    ::slotted([data-active]) {
      opacity: 1; visibility: visible; transform: none;
      transition:
        opacity var(--vg-dur-2) var(--vg-ease-out),
        transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)),
        visibility 0s;
    }
    :host([effect="fade"]) ::slotted(*) { transform: none; }
    /* first paint: no transition, the initial state is not a change */
    :host(:not([data-ready])) ::slotted(*) { transition: none; }
  `;

  connected() {
    this._mo = new MutationObserver(() => this._apply());
    this._mo.observe(this, { childList: true, attributes: true, attributeFilter: ['data-value'], subtree: true });
    this._apply();
    requestAnimationFrame(() => requestAnimationFrame(() => this.setAttribute('data-ready', '')));
  }

  disconnected() {
    this._mo?.disconnect();
    clearTimeout(this._leaveTimer);
  }

  changed(name) {
    if (name === 'value' && this._connected) this._apply();
  }

  /** The values this swap can show, in DOM order. */
  get values() {
    return [...this.children].map((c) => c.getAttribute('data-value') ?? '');
  }

  _apply() {
    const kids = [...this.children];
    const target = kids.find((c) => (c.getAttribute('data-value') ?? '') === this.value) || (this.value === '' ? kids[0] : null);
    const previous = kids.find((c) => c.hasAttribute('data-active'));
    if (previous === target) return;
    for (const c of kids) {
      c.removeAttribute('data-leaving');
      if (c !== target) c.removeAttribute('data-active');
    }
    if (previous && this.hasAttribute('data-ready')) {
      // The old state leaves upward; once invisible it drops back below, ready to enter again.
      previous.setAttribute('data-leaving', '');
      clearTimeout(this._leaveTimer);
      this._leaveTimer = setTimeout(() => previous.removeAttribute('data-leaving'), tokenMs(this, '--vg-dur-1', 120) + 20);
    }
    target?.setAttribute('data-active', '');
  }

  render() {
    return html`<slot></slot>`;
  }
}

define('vg-swap', VgSwap);
