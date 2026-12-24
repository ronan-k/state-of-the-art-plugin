// <vg-brand-switcher> — choose the brand the page wears. A radio group: one tab stop, arrow
// keys move and select. Each option shows the brand's mark, its name and a two-swatch chip.
import { VgElement, define, html, css, raw, announce } from '../core/element.js';
import { brands, getBrand, setBrand, brandInfo, DEFAULT_BRAND } from './brand.js';

export class VgBrandSwitcher extends VgElement {
  static props = {
    /** Id of the selected brand. Follows the page; set it to select without a click. */
    value: { type: String, default: '', reflect: true },
    /** One-line form for a toolbar: marks and names, no descriptions. */
    compact: { type: Boolean, default: false, reflect: true },
    /** Accessible name of the group */
    label: { type: String, default: 'Brand' },
    /** Only these brand ids, in this order (default: all of them) */
    only: Array,
    /** Do not call setBrand(): only emit, and let the host apply the choice */
    manual: { type: Boolean, default: false },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    :host([compact]) { display: inline-block; container-type: normal; max-width: 100%; }
    .group { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: var(--vg-s-4); }
    .opt {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-2) var(--vg-s-5);
      padding: var(--vg-s-5); text-align: left; cursor: pointer;
      background: var(--vg-surface); color: var(--vg-fg);
      border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-radius);
      transition: background var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out);
    }
    .opt:hover { background: var(--vg-surface-2); }
    .opt:focus-visible { border-radius: var(--vg-radius); }
    .opt[aria-checked="true"] { border-color: var(--vg-ink); background: var(--vg-ink-soft); box-shadow: inset 0 0 0 1px var(--vg-ink); }
    .opt[aria-checked="true"]:focus-visible { box-shadow: var(--vg-focus); }
    .mark { display: grid; place-items: center; width: 32px; height: 32px; color: var(--vg-fg-2); }
    .opt[aria-checked="true"] .mark { color: var(--vg-ink); }
    .mark svg { width: 24px; height: 24px; display: block; }
    .name { font-weight: 600; font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); }
    .what { grid-column: 2 / -1; font-size: var(--vg-text-xs); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); }
    .opt[aria-checked="true"] .what { color: var(--vg-fg); }
    /* The chip shows a brand's own two colours whatever brand is worn: they are data, like an avatar. */
    .chip { display: inline-flex; border-radius: var(--vg-radius-sm); overflow: hidden; box-shadow: 0 0 0 1px var(--vg-line-strong); }
    .chip i { width: 14px; height: 14px; display: block; }
    .on { display: none; align-items: center; gap: var(--vg-s-2); font-size: var(--vg-text-2xs); color: var(--vg-ink); font-weight: 600; }

    :host([compact]) .group { display: flex; flex-wrap: wrap; gap: var(--vg-s-2); }
    :host([compact]) .opt {
      grid-template-columns: auto auto auto; gap: var(--vg-s-3); padding: 0 var(--vg-s-4) 0 var(--vg-s-3);
      min-height: var(--vg-control-h); border-color: transparent; background: transparent;
    }
    :host([compact]) .opt:hover { background: var(--vg-surface-2); }
    :host([compact]) .opt[aria-checked="true"] { border-color: var(--vg-ink); background: var(--vg-ink-soft); box-shadow: none; }
    :host([compact]) .opt[aria-checked="true"]:focus-visible { box-shadow: var(--vg-focus); }
    :host([compact]) .mark { width: 20px; height: 20px; }
    :host([compact]) .mark svg { width: 16px; height: 16px; }
    :host([compact]) .name { font-size: var(--vg-text-sm); white-space: nowrap; }
    :host([compact]) .what { display: none; }
    :host([compact]) .chip i { width: 9px; height: 12px; }
  `;

  connected() {
    if (!this.value) this.value = getBrand();
    this._onBrand = (e) => { if (e.detail?.brand && e.detail.brand !== this.value) this.value = e.detail.brand; };
    document.addEventListener('vg-brand-change', this._onBrand);
  }

  disconnected() {
    document.removeEventListener('vg-brand-change', this._onBrand);
  }

  get _list() {
    const ids = Array.isArray(this.only) && this.only.length ? this.only : brands.map((b) => b.id);
    return ids.map((id) => brands.find((b) => b.id === id)).filter(Boolean);
  }

  render() {
    const list = this._list;
    const current = list.some((b) => b.id === this.value) ? this.value : DEFAULT_BRAND;
    return html`
      <div class="group" role="radiogroup" aria-label="${this.label}" data-keydown="onSwitcherKey">
        ${list.map((b) => {
          const on = b.id === current;
          return html`
            <button class="opt" type="button" role="radio" data-key="${b.id}" data-id="${b.id}" data-click="onSwitcherPick"
              aria-checked="${on ? 'true' : 'false'}" tabindex="${on ? '0' : '-1'}"
              ${this.compact ? html`title="${b.personality}"` : ''}>
              <span class="mark">${raw(b.logoSvg)}</span>
              <span class="name">${b.name}</span>
              <span class="chip" aria-hidden="true"><i style="background:${b.swatches[0]}"></i><i style="background:${b.swatches[1]}"></i></span>
              <span class="what">${b.personality}</span>
            </button>`;
        })}
      </div>`;
  }

  onSwitcherPick(_e, el) {
    this.select(el.dataset.id);
  }

  onSwitcherKey(e) {
    const list = this._list;
    const i = Math.max(0, list.findIndex((b) => b.id === this.value));
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % list.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + list.length) % list.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = list.length - 1;
    if (next < 0) return;
    e.preventDefault();
    if (this.select(list[next].id)) {
      // Focus follows selection, as in any radio group. The render is a microtask away.
      queueMicrotask(() => this.$(`[data-id="${list[next].id}"]`)?.focus());
    }
  }

  /** Select a brand. Fires a cancelable `vg-brand-change` on this element; unless a listener
   *  prevents it (or `manual` is set) the page then wears the brand through setBrand(). */
  select(id) {
    const info = brands.find((b) => b.id === id);
    if (!info || id === this.value) return false;
    const previous = this.value;
    // Not bubbling: setBrand() announces the change on document itself, once.
    const ok = this.dispatchEvent(new CustomEvent('vg-brand-change', { detail: { brand: id, previous, info: brandInfo(id) }, cancelable: true }));
    if (!ok) return false;
    this.value = id;
    if (!this.manual) setBrand(id);
    announce(`Brand: ${info.name}`);
    return true;
  }
}

define('vg-brand-switcher', VgBrandSwitcher);
