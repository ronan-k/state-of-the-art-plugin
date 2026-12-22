// <vg-button> — the labelled button in its families: primary, secondary, danger, confirm, link, plus the two states
// people forget: busy (held, with the waiting words beside it) and soon (announced, not there yet).
// The label is the slotted text. A real <button> or <a> inside; listen to `click` on the element.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles } from './_util.js';
import { glyph } from './_icons.js';
import { safeHref } from './_logic.js';
import './dot.js';

const LOOK = { primary: 'btn-primary', danger: 'danger', confirm: 'confirm', link: 'link' };

export class VgButton extends VgControl {
  static props = {
    /** primary | secondary | danger | confirm | link. danger asks first, confirm is the one that does it. */
    variant: { type: String, default: 'secondary', reflect: true },
    /** sm | md | lg (lg for a screen read from a distance) */
    size: { type: String, default: 'md', reflect: true },
    /** Icon before the label: "plus" to add to a list, "arrow-left" to go back */
    icon: String,
    /** The action is in flight: the button holds, keeps focus, and says so beside it */
    busy: { type: Boolean, reflect: true },
    /** The waiting words: "Sending to Camille" */
    busyLabel: { type: String, default: 'One moment' },
    /** Announced but not available: greyed, dashed, with this mention ("Soon", "In March") */
    soon: String,
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
    /** Makes it a link */
    href: String,
    /** button | submit | reset, for the surrounding form */
    type: { type: String, default: 'button' },
    /** Take the whole width */
    wide: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-5); max-width: 100%; vertical-align: middle; }
    :host([wide]) { display: flex; }
    :host([wide]) .btn { flex: 1 1 100%; }

    /* Primary: rises and shows a solid edge under it. A drop shadow, so it adds to the brand's own button shadow. */
    .btn-primary.ctl { background: var(--vg-ink); border-color: var(--vg-ink); color: var(--vg-on-ink); filter: drop-shadow(0 0 0 var(--vg-line-strong)); }
    .btn-primary.ctl[aria-disabled="true"], .btn-primary.ctl[aria-disabled="true"]:hover { background: var(--vg-ink); filter: none; }
    @media (hover: hover) {
      .btn-primary.ctl:hover:not([aria-disabled="true"]) { background: var(--vg-ink-hover); border-color: var(--vg-ink-hover); }
      .btn-primary.ctl:hover:not([aria-disabled="true"], [data-down], :active) { transform: translateY(calc(var(--lift) * -1)); filter: drop-shadow(0 calc(var(--lift) * 1.5) 0 var(--vg-line-strong)); }
    }

    .danger.ctl { color: var(--vg-costly); border-color: var(--vg-costly); }
    @media (hover: hover) { .danger.ctl:hover:not([aria-disabled="true"]) { background: var(--vg-costly-soft); } }

    /* The one that does it: solid, and two rings appear round it under the pointer */
    .confirm.ctl, .confirm.ctl[aria-disabled="true"]:hover { background: var(--vg-costly); border-color: var(--vg-costly); color: var(--vg-surface); }
    @media (hover: hover) {
      .confirm.ctl:hover:not([aria-disabled="true"]) {
        background: var(--vg-costly);
        box-shadow: 0 0 0 2px var(--vg-bg), 0 0 0 calc(2px + var(--bw)) var(--vg-costly), 0 0 0 calc(4px + var(--bw)) var(--vg-bg), 0 0 0 calc(4px + 2 * var(--bw)) var(--vg-costly);
      }
    }

    .link.ctl {
      padding-inline: var(--vg-s-2); border-color: transparent; background: none; box-shadow: none; color: var(--vg-ink);
      text-decoration: underline; text-decoration-thickness: calc(var(--vg-border-w, 1px) + 1px); text-underline-offset: 0.3em;
    }
    .link.ctl::before, .link.ctl::after { content: none; }
    .link.ctl:hover, .link.ctl[aria-disabled="true"]:hover, .link.ctl[data-down] { background: none; box-shadow: none; }
    @media (hover: hover) { .link.ctl:hover:not([aria-disabled="true"]) { background: none; color: var(--vg-ink-hover); text-decoration-thickness: calc(var(--vg-border-w, 1px) + 2px); } }

    .soon.ctl { border-style: dashed; box-shadow: none; }
    .tag { padding: 1px var(--vg-s-3); border: 1px solid currentColor; border-radius: var(--vg-tier-radius, var(--vg-radius-sm)); font-size: var(--vg-text-2xs); white-space: nowrap; }

    /* The arrow of a way back leans where it leads */
    .ic { display: inline-flex; transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    @media (hover: hover) { .ctl:hover:not([aria-disabled="true"]) .ic[data-i="arrow-left"] { transform: translateX(calc(var(--vg-swap-distance, 6px) * -0.5)); } }

    .wait { display: inline-flex; font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .wait:empty { display: none; }
    .w { display: inline-flex; align-items: center; gap: var(--vg-s-4); animation: in var(--vg-dur-2) var(--vg-ease-out) backwards; }
    @keyframes in { from { opacity: 0; transform: translateX(calc(var(--vg-enter-distance, 8px) * -1)); } }
  `];

  constructor() {
    super();
    // First listener on the host: a held button lets no click out, wherever the pointer landed.
    this.addEventListener('click', (e) => {
      if (this.held) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      const form = this._internals?.form;
      if (this.href || !form || this.type === 'button') return;
      // After the host's own listeners, which may prevent it.
      setTimeout(() => {
        if (e.defaultPrevented) return;
        if (this.type === 'submit') form.requestSubmit();
        else if (this.type === 'reset') form.reset();
      });
    }, true);
  }

  /** True while a click does nothing: disabled, busy or not there yet. */
  get held() { return this.disabled || this.busy || !!this.soon; }
  get formValue() { return null; }

  focus(o) { this.$('.btn')?.focus(o); }

  render() {
    const held = this.held;
    const href = safeHref(this.href);
    const cls = `btn ctl press ${LOOK[this.variant] || ''} ${this.soon ? 'soon' : ''}`;
    const body = html`${this.icon ? html`<span class="ic" data-i="${this.icon}">${glyph(this.icon, 18)}</span>` : ''}<span><slot></slot></span>${this.soon ? html`<span class="tag">${this.soon}</span>` : ''}`;
    return html`
      ${href
        ? html`<a class="${cls}" ${held ? html`role="link" tabindex="0"` : html`href="${href}"`} aria-disabled="${held ? 'true' : 'false'}">${body}</a>`
        : html`<button type="button" class="${cls}" aria-disabled="${held ? 'true' : 'false'}" aria-busy="${this.busy ? 'true' : 'false'}">${body}</button>`}
      <span class="wait" role="status">${this.busy ? html`<span class="w">${this.busyLabel}<vg-dot kind="thinking"></vg-dot></span>` : ''}</span>
    `;
  }
}

define('vg-button', VgButton);
