// <vg-tag> — one or two words that sort a thing. Six kinds, each told apart by its shape as well as its colour:
// a category is solid, a guess is dotted and slanted, a status has a dot, a source has its icon.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from '../inputs/_icons.js';
import { safeUrl } from './_logic.js';
import { leave } from '../inputs/_util.js';
import { word } from './_words.js';

export class VgTag extends VgElement {
  static props = {
    /** The words: "Main course" */
    label: String,
    /** category | info | warning | uncertain | status | source */
    kind: { type: String, default: 'info', reflect: true },
    /** For a status: neutral | ok | warn | fail | busy */
    tone: { type: String, default: 'neutral', reflect: true },
    /** Icon before the words; a warning and a source have one already */
    icon: String,
    /** Where the tag leads */
    href: String,
    /** Offer a × that takes it away */
    removable: Boolean,
    /** { remove?: string, notCertain?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = css`
    :host { display: inline-flex; max-width: 100%; vertical-align: middle; }
    .g {
      display: inline-flex; align-items: center; gap: var(--vg-s-3); min-width: 0; max-width: 100%; min-height: 24px; padding: 2px var(--vg-s-4);
      border: max(1px, var(--vg-tier-border-w, 0px)) solid transparent; border-radius: min(var(--vg-tier-radius, var(--vg-radius-sm)), 999px);
      font-family: var(--vg-tier-font, inherit); font-size: var(--vg-text-xs); font-weight: var(--vg-tier-weight, 600); letter-spacing: var(--vg-tier-tracking, 0.02em); line-height: 1.25;
      color: var(--vg-ink); background: var(--vg-ink-soft); text-decoration: none;
    }
    .g > span { min-width: 0; overflow-wrap: anywhere; }
    a.g:hover { border-color: currentColor; }
    a.g:focus-visible { border-radius: min(var(--vg-tier-radius, var(--vg-radius-sm)), 999px); }
    @media (pointer: coarse) { a.g { min-height: 32px; } }
    :host([kind="category"]) .g { background: var(--vg-fg); color: var(--vg-surface); text-transform: uppercase; letter-spacing: max(0.04em, var(--vg-tier-tracking, 0.04em)); font-size: var(--vg-text-2xs); }
    :host([kind="info"]) .g { border-color: color-mix(in srgb, currentColor min(100%, calc(var(--on, 0) * 100%)), transparent); }
    :host([kind="warning"]) .g { background: var(--vg-warn-soft); color: color-mix(in oklab, var(--vg-warn) 55%, var(--vg-fg)); border-color: var(--vg-warn); }
    :host([kind="warning"]) .g > svg { color: var(--vg-warn); }
    :host([kind="uncertain"]) .g { background: transparent; color: var(--vg-fg-2); border: max(1.5px, var(--vg-tier-border-w, 0px)) dotted var(--vg-line-strong); font-style: italic; font-weight: 500; }
    :host([kind="source"]) .g { background: var(--vg-surface); color: var(--vg-fg-2); border-color: var(--vg-line-strong); font-weight: 500; }
    /* The dot has the plain hue; the words lean to the text colour, so they read on any page a brand can have. */
    :host([kind="status"]) .g { background: transparent; color: color-mix(in oklab, var(--c, var(--vg-fg-2)) 75%, var(--vg-fg)); padding-left: 0; padding-right: 0; border-color: transparent; }
    :host([tone="ok"]) .g { --c: var(--vg-ok); }
    :host([tone="warn"]) .g { --c: var(--vg-warn); }
    :host([tone="fail"]) .g { --c: var(--vg-fail); }
    :host([tone="busy"]) .g { --c: var(--vg-ink); }
    .dot { flex: none; width: 9px; height: 9px; border-radius: var(--vg-radius-pill); color: var(--c, var(--vg-fg-2)); background: currentColor; }
    :host(:not([tone])) .dot, :host([tone="neutral"]) .dot { background: none; box-shadow: inset 0 0 0 2px currentColor; }
    :host([tone="busy"]) .dot { animation: beat calc(var(--vg-dur-3) * 2.8) var(--vg-ease-in-out) infinite alternate; }
    @keyframes beat { to { opacity: 0.25; } }
    @media (prefers-reduced-motion: reduce) { :host([tone="busy"]) .dot { animation: none; } }
    .rm { flex: none; display: inline-grid; place-items: center; width: 24px; height: 24px; margin: -3px calc(var(--vg-s-4) * -1 + 1px) -3px calc(var(--vg-s-2) * -1); padding: 0; border: 0; border-radius: inherit; background: none; color: inherit; cursor: pointer; }
    .rm:hover { background: color-mix(in srgb, currentColor 14%, transparent); }
  `;

  render() {
    const ic = this.icon || (this.kind === 'warning' ? 'alert' : this.kind === 'source' ? 'file' : '');
    const inner = html`${this.kind === 'status' ? html`<i class="dot"></i>` : ic ? glyph(ic, 13) : ''}<span>${this.label}${this.kind === 'uncertain' ? html`<i class="sr-only"> ${word(this, 'notCertain')}</i>` : ''}</span>${this.removable ? html`<button type="button" class="rm" aria-label="${word(this, 'remove', { name: this.label })}" data-click="onRemove">${icon('x', 13)}</button>` : ''}`;
    const to = safeUrl(this.href);
    return to && !this.removable ? html`<a class="g" href="${to}">${inner}</a>` : html`<span class="g">${inner}</span>`;
  }

  async onRemove() {
    if (!this.emit('vg-tag-remove', { label: this.label }, { cancelable: true })) return;
    await leave([this], this);
    this.remove();
  }
}

define('vg-tag', VgTag);
