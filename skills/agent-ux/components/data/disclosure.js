// <vg-disclosure> — a line that opens on more. A triangle, a name, what is inside in two words, and the content under it.
// For the bare opening motion without the line, use vg-collapse.
import { VgElement, define, html, css, nextId } from '../core/element.js';
import '../motion/collapse.js';

/** The triangle, and how it turns: also used by the sections of vg-check-list. */
export const triangle = html`<svg class="tri" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.4v9.2L10.4 6z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
export const triangleStyles = css`
  .tri { flex: none; color: var(--vg-ink); transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)); }
  [aria-expanded="true"] > .tri { transform: rotate(90deg); }
`;

export class VgDisclosure extends VgElement {
  static props = {
    /** The line itself: "What I avoid" */
    heading: String,
    /** Two or three words at its end: "4 things" */
    detail: String,
    /** Open */
    open: { type: Boolean, reflect: true },
    /** Drawn as a card instead of a line between two rules */
    framed: { type: Boolean, reflect: true },
  };

  static styles = [triangleStyles, css`
    :host { display: block; container-type: inline-size; }
    .d { border-top: var(--vg-border); border-bottom: var(--vg-border); }
    /* Stacked, they share their rules */
    :host(:not([framed])) .d { margin-bottom: calc(var(--vg-border-w, 1px) * -1); }
    :host([framed]) .d { overflow: hidden; background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 24px); box-shadow: var(--vg-frame-shadow, none); }
    h3 { font-size: inherit; }
    button {
      display: flex; align-items: center; gap: var(--vg-s-5); width: 100%; min-height: max(44px, calc(var(--vg-control-h) + 10px)); padding: var(--vg-s-4) 0; border: 0; background: none; text-align: left; cursor: pointer;
    }
    :host([framed]) button { padding-inline: var(--vg-s-6); }
    button:focus-visible { box-shadow: inset 0 0 0 3px var(--vg-ink); border-radius: var(--vg-radius-sm); }
    .h { flex: 1; min-width: 0; font-size: var(--vg-text-lg); font-weight: var(--vg-heading-weight, 650); font-family: var(--vg-font-display); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .x { flex: none; max-width: 45%; font-size: var(--vg-text-sm); color: var(--vg-fg-2); text-align: right; }
    @media (hover: hover) { button:hover .h { color: var(--vg-ink); } }
    .in { padding: 0 0 var(--vg-s-6) calc(12px + var(--vg-s-5)); color: var(--vg-fg-2); }
    :host([framed]) .in { padding-inline: calc(12px + var(--vg-s-5) + var(--vg-s-6)) var(--vg-s-6); }
    @container (max-width: 420px) { .in { padding-left: 0; } :host([framed]) .in { padding-inline: var(--vg-s-6); } }
  `];

  constructor() {
    super();
    this._uid = nextId('disc');
  }

  render() {
    return html`
      <div class="d">
        <h3><button type="button" aria-expanded="${this.open ? 'true' : 'false'}" aria-controls="${this._uid}" data-click="toggle">${triangle}<span class="h">${this.heading}</span>${this.detail ? html`<span class="x">${this.detail}</span>` : ''}</button></h3>
        <vg-collapse manual id="${this._uid}" ${this.open ? 'open' : ''}><div class="in"><slot></slot></div></vg-collapse>
      </div>`;
  }

  /** Open it if it is closed, close it if it is open. */
  toggle() {
    if (this.emit('vg-toggle', { open: !this.open }, { cancelable: true })) this.open = !this.open;
  }
}

define('vg-disclosure', VgDisclosure);
