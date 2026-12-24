// <vg-initials> — an account as two letters in a bordered round; a square monogram in a brand without curves.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles } from './_util.js';
import { initialsOf } from './_logic.js';

export class VgInitials extends VgControl {
  static props = {
    /** The full name, spoken and shown on hover: "Camille Durand" */
    name: String,
    /** sm (28 px) | md (36 px) | lg (52 px) */
    size: { type: String, default: 'md', reflect: true },
    /** It opens something: draws a real button, spoken as this ("Open your account") */
    action: String,
  };

  static styles = [controlStyles, css`
    :host { display: inline-flex; vertical-align: middle; --d: 36px; }
    :host([size="sm"]) { --d: 28px; }
    :host([size="lg"]) { --d: 52px; }
    .i {
      position: relative; display: grid; place-items: center; flex: none; width: var(--d); height: var(--d); padding: 0; border-radius: var(--vg-radius-pill);
      border: var(--bw) solid var(--vg-line-strong); background: var(--vg-frame-bg, var(--vg-surface)); color: var(--vg-fg);
      font: var(--vg-heading-weight, 650) calc(var(--d) * 0.36) / 1 var(--vg-font-display); letter-spacing: 0.02em;
    }
    button.i:focus-visible { border-radius: var(--vg-radius-pill); }
    /* The finger gets 44 px whatever the drawing measures */
    button.i::after { content: ""; position: absolute; inset: min(0px, calc((var(--d) - 48px) / 2)); }
    @media (hover: hover) { button.i:hover { background: var(--vg-ink-soft); border-color: var(--vg-ink); } }
  `];

  get formValue() { return null; }

  render() {
    const letters = initialsOf(this.name);
    return this.action
      ? html`<button type="button" class="i press" aria-label="${this.action}${this.name ? `, ${this.name}` : ''}" title="${this.name}">${letters}</button>`
      : html`<span class="i" role="img" aria-label="${this.name || 'Unknown person'}" title="${this.name}">${letters}</span>`;
  }
}

define('vg-initials', VgInitials);
