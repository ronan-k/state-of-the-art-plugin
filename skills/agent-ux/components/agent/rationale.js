// <vg-rationale> — one short reason, tied to what the user actually said:
// "Because you asked for X, I did Y", the quote it rests on, and how sure the agent is.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet } from './_live-util.js';

const CONF = {
  high: { n: 3, label: 'High confidence' },
  medium: { n: 2, label: 'Medium confidence' },
  low: { n: 1, label: 'Low confidence' },
};

export class VgRationale extends VgElement {
  static props = {
    /** The cause, read after "Because": "you asked to refund damaged orders under €100" */
    because: String,
    /** The action, read after "I": "refunded order #4821 in full" */
    did: String,
    /** The user's own words this rests on */
    quote: String,
    /** Who said it and when: "You, 14:02" */
    quoteBy: { type: String, default: 'You said' },
    /** high | medium | low. Low asks the user to check. */
    confidence: { type: String, reflect: true },
  };

  static styles = [liveSheet(css), css`
    .r { display: grid; gap: var(--vg-s-3); max-width: 640px; padding-left: var(--vg-s-5); border-left: 2px solid var(--vg-line-strong); }
    :host([confidence="low"]) .r { border-left-color: var(--vg-warn); }
    .line { font-size: var(--vg-text-md); color: var(--vg-fg-2); max-width: 68ch; overflow-wrap: anywhere; }
    .line span { color: var(--vg-fg); }
    .line b { font-weight: 600; color: var(--vg-fg); }
    blockquote { margin: 0; font-size: var(--vg-text-sm); color: var(--vg-fg); max-width: 68ch; overflow-wrap: anywhere; }
    blockquote::before { content: "“"; }
    blockquote::after { content: "”"; }
    figcaption { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .said { display: grid; gap: var(--vg-s-1); padding: var(--vg-s-4) var(--vg-s-5); border-radius: var(--vg-radius); background: var(--vg-surface-2); }
    .conf { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .seg { display: inline-flex; gap: 2px; }
    .seg i { width: 10px; height: 4px; border-radius: 1px; background: var(--vg-line-strong); }
    .seg i[data-on] { background: var(--vg-fg-2); }
    .conf[data-c="low"] .seg i[data-on] { background: var(--vg-warn); }
    .check { display: inline-flex; align-items: center; gap: var(--vg-s-2); padding: 1px var(--vg-s-3); border-radius: var(--vg-radius-sm); background: var(--vg-warn-soft); color: var(--vg-warn); font-weight: 600; }
    ::slotted(*) { margin-top: var(--vg-s-2); }
    ::slotted(a) { color: var(--vg-ink); text-underline-offset: 2px; }
  `];

  render() {
    const c = CONF[this.confidence];
    if (!this.because && !this.did) return html`<p class="empty">No reason was recorded for this action.</p>`;
    return html`
      <figure class="r">
        <p class="line">${this.because ? html`Because <span>${this.because}</span>, ` : ''}${this.did ? html`I <b>${this.did}</b>.` : ''}</p>
        ${this.quote ? html`<div class="said"><blockquote>${this.quote}</blockquote><figcaption>${this.quoteBy}</figcaption></div>` : ''}
        ${c ? html`
          <p class="conf" data-c="${this.confidence}">
            <span class="seg" aria-hidden="true">${[1, 2, 3].map((i) => html`<i ${i <= c.n ? html`data-on` : ''}></i>`)}</span>
            <span>${c.label}</span>
            ${this.confidence === 'low' ? html`<span class="check">${icon('alert', 12)} Check this</span>` : ''}
          </p>` : ''}
        <slot></slot>
      </figure>
    `;
  }
}

define('vg-rationale', VgRationale);
