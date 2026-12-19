// <vg-suggestions> — starter prompts or follow-ups, as a plain list of buttons.
// A list with one rule between rows: the prompts differ in length and that is fine.
import { VgElement, define, html, css } from '../core/element.js';
import { cicon } from './_icons.js';

export class VgSuggestions extends VgElement {
  static props = {
    /** [{ label, detail?, prompt?, id? }] or plain strings */
    items: Array,
    /** Heading above the list: "Start with", "Next" */
    label: String,
    /** Compact rows for follow-ups under a message */
    dense: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .caps { margin-bottom: var(--vg-s-3); }
    ul { border-top: var(--vg-border); max-width: 64ch; }
    li { border-bottom: var(--vg-border); }
    button {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-5);
      width: 100%; min-height: 44px; padding: var(--vg-s-4) var(--vg-s-3) var(--vg-s-4) 0;
      border: 0; background: none; text-align: left; cursor: pointer; border-radius: 0;
      transition: background var(--vg-dur-1) var(--vg-ease-out);
    }
    button:hover { background: var(--vg-surface-2); }
    button:focus-visible { border-radius: var(--vg-radius-sm); }
    .label { display: block; font-size: var(--vg-text-md); font-weight: 550; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .detail { display: block; margin-top: var(--vg-s-1); font-size: var(--vg-text-sm); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); }
    .go { color: var(--vg-fg-3); transition: transform var(--vg-dur-1) var(--vg-ease-out), color var(--vg-dur-1) var(--vg-ease-out); }
    button:hover .go, button:focus-visible .go { color: var(--vg-ink); transform: translateX(2px); }
    :host([dense]) button { min-height: var(--vg-control-h); padding: var(--vg-s-3) var(--vg-s-3) var(--vg-s-3) 0; }
    :host([dense]) .label { font-size: var(--vg-text-sm); font-weight: 500; }
    .none { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
  `;

  render() {
    const items = (this.items || []).map((it) => (typeof it === 'string' ? { label: it } : it)).filter((it) => it && it.label);
    return html`
      ${this.label ? html`<p class="caps" id="h">${this.label}</p>` : ''}
      ${items.length
        ? html`<ul aria-label="${this.label || 'Suggestions'}">
            ${items.map((it, i) => html`
              <li><button type="button" data-click="pick" data-i="${i}">
                <span><span class="label">${it.label}</span>${it.detail ? html`<span class="detail">${it.detail}</span>` : ''}</span>
                <span class="go">${cicon('arrow-right', 14)}</span>
              </button></li>`)}
          </ul>`
        : html`<p class="none">No suggestions.</p>`}
    `;
  }

  pick(_e, el) {
    const index = Number(el.getAttribute('data-i'));
    const raw = (this.items || []).filter((it) => it && (typeof it === 'string' || it.label))[index];
    const item = typeof raw === 'string' ? { label: raw } : raw;
    if (item) this.emit('vg-suggest', { item, index, prompt: item.prompt || item.label });
  }
}

define('vg-suggestions', VgSuggestions);
