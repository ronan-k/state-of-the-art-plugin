// <vg-app-bar> — the top of a client screen: back, the brand's mark and name (or a page title), one action.
// Screens use it so every phone reads as a real app of that brand.
import { VgElement, define, html, css, raw } from '../core/element.js';
import { cicon as icon } from './_icons.js';
import { brandInfo } from '../themes/brand.js';

export class VgAppBar extends VgElement {
  static props = {
    /** Brand id: its mark and name are shown (from themes/brand.js, trusted markup of this kit).
        Without it, the brand of the nearest [data-vg-brand] (the phone it sits in), else base. */
    brand: String,
    /** Page title instead of the brand name */
    heading: String,
    /** Show a back button */
    back: Boolean,
    /** Label of the action on the right ("Help"), empty for none */
    action: String,
  };

  static styles = css`
    :host { display: block; flex: none; }
    .bar { display: grid; grid-template-columns: 44px 1fr 44px; align-items: center; gap: var(--vg-s-3); height: 52px; padding: 0 var(--vg-s-5); }
    .mid { display: flex; align-items: center; justify-content: center; gap: var(--vg-s-3); min-width: 0; color: var(--vg-fg); }
    .logo { display: grid; color: var(--vg-ink); }
    .logo svg { width: 22px; height: 22px; }
    .name {
      font-family: var(--vg-font-display); font-weight: var(--vg-heading-weight); font-size: var(--vg-text-lg);
      text-transform: var(--vg-heading-transform, none); letter-spacing: var(--vg-heading-tracking, normal);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .ib { width: 44px; height: 44px; border-radius: 50%; padding: 0; box-shadow: none; }
    .ib:focus-visible { border-radius: 50%; }
    .act { justify-self: end; height: 36px; padding: 0 var(--vg-s-4); font-size: var(--vg-text-sm); box-shadow: none; }
  `;

  connected() {
    // Follow the scoped brand of the phone (or page) around the bar when no brand is set on it.
    const host = this.closest('[data-vg-brand]') || document.documentElement;
    this._mo?.disconnect();
    this._mo = new MutationObserver(() => { if (!this.brand) this.requestUpdate(); });
    this._mo.observe(host, { attributes: true, attributeFilter: ['data-vg-brand', 'data-brand'] });
  }

  disconnected() { this._mo?.disconnect(); }

  get brandId() {
    if (this.brand) return this.brand;
    const host = this.closest('[data-vg-brand]') || document.documentElement;
    return host.getAttribute('data-vg-brand') || host.getAttribute('data-brand') || 'base';
  }

  render() {
    const b = brandInfo(this.brandId);
    return html`
      <nav class="bar" aria-label="${b.name}">
        ${this.back ? html`<button class="btn btn-ghost ib" data-click="goBack" aria-label="Back">${icon('chevron-left', 22)}</button>` : html`<span></span>`}
        <span class="mid">${this.heading ? '' : html`<span class="logo">${raw(b.logoSvg)}</span>`}<span class="name">${this.heading || b.name}</span></span>
        ${this.action ? html`<button class="btn btn-ghost act" data-click="act">${this.action}</button>` : html`<span></span>`}
      </nav>`;
  }

  goBack() { this.emit('vg-back'); }
  act() { this.emit('vg-action', { label: this.action }); }
}

define('vg-app-bar', VgAppBar);
