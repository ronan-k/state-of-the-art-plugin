// <vg-toggle-button> — a button that stays down: follow, remind me, favourite. The fill sweeps in, the check is
// drawn, and the button bounces once. Both labels share one cell, so the button never changes width.
import { define, html, css, announce } from '../core/element.js';
import { VgControl, controlStyles, bounce, draw } from './_util.js';
import { glyph } from './_icons.js';

export class VgToggleButton extends VgControl {
  static props = {
    /** On or off */
    on: { type: Boolean, reflect: true },
    /** What it switches; also its spoken name, which never changes: "Follow Camille" */
    label: String,
    /** Words shown while on ("Following"). Empty: the same label. */
    labelOn: String,
    /** Icon while off. "none" for no icon. */
    icon: { type: String, default: 'plus' },
    /** Icon while on; the same name as `icon` gives a filled version (heart, star, bookmark) */
    iconOn: { type: String, default: 'check' },
    /** Only the icon, in a square: the favourite of a card */
    iconOnly: { type: Boolean, reflect: true },
    /** solid (inverted when on) | tint (soft fill when on) */
    look: { type: String, default: 'solid', reflect: true },
    /** sm | md | lg */
    size: { type: String, default: 'md', reflect: true },
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-flex; max-width: 100%; vertical-align: middle; }
    .btn.ctl[data-on] { color: var(--vg-on-ink); border-color: var(--vg-ink); }
    @media (hover: hover) { .btn.ctl[data-on]:hover:not([aria-disabled="true"]) { background: var(--vg-ink); } }
    :host([look="tint"]) { --fill: var(--vg-ink-soft); }
    :host([look="tint"]) .btn.ctl[data-on] { color: var(--vg-ink); }

    :host([icon-only]) .btn.ctl { width: var(--h); padding: 0; border-color: transparent; background: none; box-shadow: none; }
    :host([icon-only]) .btn.ctl::before, :host([icon-only]) .btn.ctl::after { content: none; }
    :host([icon-only]) .fill { display: none; }
    :host([icon-only]) .btn.ctl[data-on] { color: var(--vg-ink); }
    @media (hover: hover) { :host([icon-only]) .btn.ctl:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); } }

    .two { display: grid; }
    .face { grid-area: 1 / 1; display: flex; align-items: center; justify-content: center; gap: var(--vg-s-3); transition: opacity var(--vg-dur-1) var(--vg-ease-out); }
    .on, [data-on] .off { opacity: 0; }
    [data-on] .on { opacity: 1; }
    .ic { display: grid; }
    /* The same outline, filled: ink poured into the heart */
    .same svg { fill: currentColor; }
  `];

  get formValue() { return this.on ? 'on' : null; }
  connected() { if (this._was == null) this._was = this.on; }
  focus(o) { this.$('.btn')?.focus(o); }

  formResetCallback() { this.on = !!this._was; }

  render() {
    const same = this.icon === this.iconOn;
    const size = this.iconOnly ? 22 : 18;
    const face = (cls, name, words) => html`<span class="face ${cls}">${this.icon === 'none' ? '' : html`<span class="ic">${glyph(name, size)}</span>`}${this.iconOnly ? '' : html`<span>${words}</span>`}</span>`;
    return html`<button type="button" class="btn ctl press" aria-pressed="${this.on ? 'true' : 'false'}" aria-label="${this.label}" title="${this.iconOnly ? this.label : ''}"
      aria-disabled="${this.disabled ? 'true' : 'false'}" ${this.on ? 'data-on' : ''} data-click="toggle">
      <span class="fill"></span>
      <span class="two">${face('off', this.icon, this.label)}${face(`on ${same ? 'same' : ''}`, this.iconOn, this.labelOn || this.label)}</span>
    </button>`;
  }

  changed(name, value, old) {
    if (name === 'on' && value !== old && this._connected) this._turned = value;
  }

  updated() {
    if (!this._turned) return;
    this._turned = false;
    bounce(this.$('.btn'), { by: this.iconOnly ? 1 : 0.5 });
    const ic = this.$('.on .ic');
    if (!ic) return;
    bounce(ic, { by: 2.5 });
    if (this.icon !== this.iconOn) draw(ic.querySelector('svg'));
  }

  toggle() {
    if (this.disabled) return;
    const on = !this.on;
    if (!this.emit('vg-toggle-change', { on }, { cancelable: true })) return;
    this.on = on;
    if (this.labelOn && this.labelOn !== this.label) announce(on ? this.labelOn : `${this.label}: off`);
  }
}

define('vg-toggle-button', VgToggleButton);
