// <vg-icon-button> — an icon alone in a 44 px square (search, alerts, close, back), or in a disc.
// It must be named: the label is its accessible name and its tooltip.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles, give, play, tokenMs, motionOff } from './_util.js';
import { glyph } from './_icons.js';
import { safeHref } from './_logic.js';
import './count.js';

export class VgIconButton extends VgControl {
  static props = {
    /** Icon name: search, bell, x, arrow-left, user, edit, plus, minus, any core icon */
    icon: { type: String, default: 'dots' },
    /** What it does, spoken and shown as a tooltip: "Close the order" */
    label: String,
    /** plain (no frame) | disc (round, outlined) */
    look: { type: String, default: 'plain', reflect: true },
    /** sm | md | lg */
    size: { type: String, default: 'md', reflect: true },
    /** A badge at the corner; the icon answers when it grows. 0 shows nothing. */
    count: { type: Number, default: 0 },
    /** What the badge counts: "unread alerts" */
    countLabel: String,
    /** Makes it a link */
    href: String,
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-flex; vertical-align: middle; }
    .k {
      position: relative; display: grid; place-items: center; flex: none; width: var(--h); height: var(--h); padding: 0; color: var(--vg-fg);
      border: var(--bw) solid transparent; border-radius: var(--vg-btn-radius, var(--vg-radius)); background: none;
    }
    .k:focus-visible { border-radius: var(--vg-btn-radius, var(--vg-radius)); }
    @media (hover: hover) { .k:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); } }
    :host([look="disc"]) .k { border-color: var(--vg-line-strong); border-radius: var(--vg-radius-pill); background: var(--vg-frame-bg, var(--vg-surface)); box-shadow: var(--vg-btn-shadow, none); }
    :host([look="disc"]) .k[data-down]:not([aria-disabled="true"]) { box-shadow: var(--vg-btn-shadow-active, var(--vg-btn-shadow, none)); }
    @media (hover: hover) { :host([look="disc"]) .k:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); } }
    .ic { display: grid; transform-origin: 50% 12%; }
    .t { transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    @media (hover: hover) { .k:hover:not([aria-disabled="true"]) .t[data-i="arrow-left"] { transform: translateX(calc(var(--vg-swap-distance, 6px) * -0.5)); } }
    vg-count { position: absolute; top: 0; left: 52%; }
  `];

  constructor() {
    super();
    this.addEventListener('click', (e) => { if (this.disabled) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }

  get formValue() { return null; }
  focus(o) { this.$('.k')?.focus(o); }

  changed(name, value, old) {
    if (name === 'count' && this._connected && value > old) this._rang = true;
  }

  render() {
    const href = safeHref(this.href);
    const n = Math.max(0, Math.floor(this.count || 0));
    const name = `${this.label}${n ? `, ${n}${this.countLabel ? ` ${this.countLabel}` : ''}` : ''}`;
    const body = html`<span class="ic"><span class="t" data-i="${this.icon}">${glyph(this.icon, 20)}</span></span><vg-count tone="alert" value="${n}" aria-hidden="true"></vg-count>`;
    return href && !this.disabled
      ? html`<a class="k press" href="${href}" aria-label="${name}" title="${this.label}">${body}</a>`
      : html`<button type="button" class="k press" aria-label="${name}" title="${this.label}" aria-disabled="${this.disabled ? 'true' : 'false'}">${body}</button>`;
  }

  updated() {
    if (!this._rang) return;
    this._rang = false;
    const deg = give(this) * 110; // 13 degrees in the default brand, none where nothing gives
    if (!deg || motionOff(this)) return;
    this._ring?.cancel();
    this._ring = play(this.$('.ic'), [0, 1, -0.8, 0.5, -0.25, 0].map((k) => ({ rotate: `${k * deg}deg` })), { duration: tokenMs(this, '--vg-dur-3', 320) * 1.6, easing: 'ease-out', fill: 'none' });
  }
}

define('vg-icon-button', VgIconButton);
