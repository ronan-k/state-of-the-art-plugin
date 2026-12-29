// <vg-filter-pills> — small pills that narrow a list, inverted when on, dashed when the filter is announced but not
// there yet. Several at once, or one at a time with `single`.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles, bounce } from './_util.js';
import { glyph } from './_icons.js';
import './count.js';

export class VgFilterPills extends VgControl {
  static props = {
    /** [{ id, label, count?, icon?, soon?, disabled? }]; `soon` is true or its own mention ("In March") */
    options: Array,
    /** Ids of the filters that are on */
    value: Array,
    /** What is filtered, for screen readers: "Filter orders" */
    label: String,
    /** At most one at a time; a second press turns it off */
    single: Boolean,
    /** Mention on announced filters when `soon` is just true */
    soonLabel: { type: String, default: 'Soon' },
  };

  static styles = [controlStyles, css`
    :host { display: block; --h: max(32px, var(--vg-control-h, 32px)); }
    @media (pointer: coarse) { :host { --h: 44px; } }
    .g { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); }
    .btn.ctl { padding: var(--vg-s-1) var(--vg-s-5); gap: var(--vg-s-3); font-size: var(--vg-text-sm); border-radius: var(--vg-radius-pill); --fill: var(--vg-fg); --fr: var(--vg-radius-pill); }
    .btn.ctl:focus-visible { border-radius: var(--vg-radius-pill); }
    .btn.ctl[data-on] { color: var(--vg-bg); border-color: var(--vg-fg); }
    @media (hover: hover) { .btn.ctl[data-on]:hover:not([aria-disabled="true"]) { background: var(--vg-fg); } }
    .btn.soon { border-style: dashed; box-shadow: none; }
    .m { font-size: var(--vg-text-2xs); }
    .none { margin: 0; color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
  `];

  get _on() { return new Set((Array.isArray(this.value) ? this.value : []).map(String)); }
  get formValue() { return this._on.size ? [...this._on].join(',') : null; }

  render() {
    const list = Array.isArray(this.options) ? this.options : [];
    const on = this._on;
    if (!list.length) return html`<p class="none">No filters.</p>`;
    return html`<div class="g" role="group" aria-label="${this.label}">${list.map((o) => {
      const active = on.has(String(o.id)) && !o.soon;
      const held = o.soon || o.disabled;
      return html`<button type="button" class="btn ctl press ${o.soon ? 'soon' : ''}" data-key="p-${o.id}" value="${o.id}" aria-pressed="${active ? 'true' : 'false'}"
        aria-disabled="${held ? 'true' : 'false'}" ${active ? 'data-on' : ''} data-click="toggle"><span class="fill"></span>${o.icon ? glyph(o.icon, 16) : ''}<span>${o.label}</span>${o.soon
          ? html`<span class="m">${o.soon === true ? this.soonLabel : o.soon}</span>`
          : o.count == null ? '' : html`<vg-count value="${o.count}" show-zero></vg-count>`}</button>`;
    })}</div>`;
  }

  toggle(e, btn) {
    if (btn.getAttribute('aria-disabled') === 'true') return;
    const id = btn.value;
    const next = this._on;
    const on = !next.has(id);
    if (this.single) next.clear();
    if (on) next.add(id); else next.delete(id);
    // In the order of the options, whatever order they were pressed in.
    const value = this.options.map((o) => String(o.id)).filter((v) => next.has(v));
    if (!this.emit('vg-filter-change', { value, id, on }, { cancelable: true })) return;
    this.value = value;
    if (on) bounce(btn, { by: 0.5 });
  }
}

define('vg-filter-pills', VgFilterPills);
