// <vg-more-menu> — the "…" button and the secondary actions behind it. The menu lives in the top layer, so no scrolling
// box can cut it, and opens towards the side that has room.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles, play, tokenMs, tokenPx, tokenEasing, motionOff } from './_util.js';
import { glyph } from './_icons.js';
import { rove, typeahead } from './_logic.js';

export class VgMoreMenu extends VgControl {
  static props = {
    /** [{ id, label, icon?, danger?, disabled?, soon? }]; { separator: true } draws a rule. End a label with "…" when it asks something first. */
    items: Array,
    /** Name of the button: "More actions for order 4821" */
    label: { type: String, default: 'More actions' },
    /** Shown open */
    open: { type: Boolean, reflect: true },
    /** plain | disc, as on vg-icon-button */
    look: { type: String, default: 'plain', reflect: true },
    /** sm | md | lg */
    size: { type: String, default: 'md', reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-flex; vertical-align: middle; }
    .k {
      display: grid; place-items: center; flex: none; width: var(--h); height: var(--h); padding: 0; color: var(--vg-fg);
      border: var(--bw) solid transparent; border-radius: var(--vg-btn-radius, var(--vg-radius)); background: none;
    }
    .k:focus-visible { border-radius: var(--vg-btn-radius, var(--vg-radius)); }
    :host([look="disc"]) .k { border-color: var(--vg-line-strong); border-radius: var(--vg-radius-pill); background: var(--vg-frame-bg, var(--vg-surface)); box-shadow: var(--vg-btn-shadow, none); }
    @media (hover: hover) { .k:hover { background: var(--vg-surface-2); } }
    .k[aria-expanded="true"] { background: var(--vg-ink-soft); color: var(--vg-ink); }

    .menu {
      position: fixed; inset: auto; margin: 0; min-width: 200px; max-width: min(320px, calc(100vw - 16px)); max-height: calc(100vh - 16px); overflow: auto; padding: var(--vg-s-3);
      color: var(--vg-fg); background: var(--vg-surface); border: var(--vg-frame-border, var(--vg-border)); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 22px); box-shadow: var(--vg-shadow-pop);
    }
    .i {
      display: flex; align-items: center; gap: var(--vg-s-4); width: 100%; min-height: max(36px, var(--vg-control-h)); padding: var(--vg-s-3) var(--vg-s-4); border: 0; background: none; text-align: start;
      font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); border-radius: min(var(--vg-radius), 14px); overflow-wrap: anywhere;
    }
    @media (pointer: coarse) { .i { min-height: 44px; } }
    .i:focus-visible { outline-offset: -3px; border-radius: min(var(--vg-radius), 14px); }
    .i:focus { background: var(--vg-surface-2); }
    @media (hover: hover) { .i:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); } }
    .i[data-danger] { color: var(--vg-costly); }
    .i[data-danger]:is(:hover, :focus):not([aria-disabled="true"]) { background: var(--vg-costly-soft); }
    .i .s { margin-inline-start: auto; font-size: var(--vg-text-2xs); }
    hr { margin: var(--vg-s-3) 0; border: 0; border-top: 1px var(--vg-border-style, solid) var(--vg-line); }
    .none { padding: var(--vg-s-4); color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
  `];

  constructor() {
    super();
    this._typed = '';
    this._outside = (e) => { if (!e.composedPath().includes(this)) this.close(false); };
    this._moved = (e) => { if (e.type === 'resize' || !e.composedPath().includes(this.$('.menu'))) this.close(false); };
  }

  get formValue() { return null; }
  get _items() { return this.$$('.i'); }
  focus(o) { this.$('.k')?.focus(o); }
  disconnected() { this._listen(false); this._shown = false; }

  render() {
    const list = Array.isArray(this.items) ? this.items : [];
    return html`<button type="button" class="k press" aria-haspopup="menu" aria-expanded="${this.open ? 'true' : 'false'}" aria-label="${this.label}" title="${this.label}" data-click="onTrigger" data-keydown="onTriggerKey">${glyph('dots', 20)}</button>
      <div class="menu" popover="manual" role="menu" aria-label="${this.label}" data-keydown="onKey">${list.length
        ? list.map((o) => (o.separator
          ? html`<hr role="separator">`
          : html`<button type="button" class="i press" role="menuitem" tabindex="-1" data-id="${o.id}" ${o.danger ? 'data-danger' : ''} aria-disabled="${o.disabled || o.soon ? 'true' : 'false'}" data-click="onPick">${o.icon ? glyph(o.icon, 18) : ''}<span>${o.label}</span>${o.soon ? html`<span class="s">${o.soon === true ? 'Soon' : o.soon}</span>` : ''}</button>`))
        : html`<p class="none">Nothing more to do here.</p>`}</div>`;
  }

  updated() {
    if (this.open && !this._shown) this._show();
    else if (!this.open && this._shown) this._hide();
  }

  _listen(on) {
    const f = on ? 'addEventListener' : 'removeEventListener';
    document[f]('pointerdown', this._outside, true);
    window[f]('resize', this._moved);
    window[f]('scroll', this._moved, true);
  }

  _show() {
    const m = this.$('.menu');
    this._shown = true;
    this._leave?.cancel();
    if (!m.matches(':popover-open')) m.showPopover();
    this._listen(true);
    // Under the button, aligned on the side that has room; above it when there is more room there.
    const r = this.$('.k').getBoundingClientRect();
    const w = m.offsetWidth;
    const h = m.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const below = innerHeight - r.bottom - 8;
    const up = h > below && r.top - 8 > below;
    const x = r.left + w <= vw - 8 ? r.left : Math.max(8, r.right - w);
    m.style.left = `${Math.round(x)}px`;
    m.style.top = `${Math.round(up ? Math.max(8, r.top - h - 4) : Math.min(r.bottom + 4, Math.max(8, innerHeight - h - 8)))}px`;
    if (this._first != null) { this._to(this._first); this._first = null; }
    if (motionOff(this)) return;
    const d = tokenPx(this, '--vg-enter-distance', 8) * (up ? 1 : -1);
    const easing = tokenEasing(this, '--vg-ease-out');
    play(m, [{ opacity: 0, transform: `translateY(${d}px)` }, { opacity: 1, transform: 'none' }], { duration: tokenMs(this, '--vg-dur-2', 200), easing, fill: 'none' });
    const step = Math.min(tokenMs(this, '--vg-stagger-step', 40) / 2, 60);
    this._items.slice(0, 8).forEach((i, k) => play(i.firstElementChild?.parentElement || i, [{ opacity: 0 }, { opacity: 1 }], { duration: tokenMs(this, '--vg-dur-1', 120), delay: k * step, easing: 'ease-out', fill: 'backwards' }));
  }

  _hide() {
    const m = this.$('.menu');
    this._shown = false;
    this._listen(false);
    const a = motionOff(this) ? null : play(m, [{ opacity: 1 }, { opacity: 0 }], { duration: tokenMs(this, '--vg-dur-1', 120), easing: 'ease-out', fill: 'forwards' });
    this._leave = a;
    const end = () => { if (!this._shown && m.matches(':popover-open')) m.hidePopover(); a?.cancel(); };
    if (a) a.finished.then(end, () => {}); else end();
  }

  _to(i) { (i < 0 ? this._items.at(i) : this._items[i])?.focus(); }

  /** Open it; `first` puts the focus on an item (0 first, -1 last). */
  show(first = 0) { this._first = first; this.open = true; }
  /** Close it and, unless told not to, give the focus back to the button. */
  close(refocus = true) {
    if (!this.open) return;
    this.open = false;
    if (refocus) this.focus();
  }

  onTrigger() { if (this.open) this.close(); else this.show(0); }
  onTriggerKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    this.show(e.key === 'ArrowDown' ? 0 : -1);
  }

  onKey(e) {
    const items = this._items;
    const at = items.indexOf(this.shadowRoot.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); return; }
    if (e.key === 'Tab') { this.close(); return; }
    // Unavailable actions keep their place: a person reading the menu learns they exist.
    const i = ['ArrowLeft', 'ArrowRight'].includes(e.key) ? -1 : rove(e.key, at, items.map(() => true));
    if (i >= 0) { e.preventDefault(); items[i].focus(); return; }
    if (e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      clearTimeout(this._typing);
      this._typing = setTimeout(() => { this._typed = ''; }, 600);
      this._typed += e.key;
      const hit = typeahead(items.map((b) => b.querySelector('span')?.textContent), this._typed, at);
      if (hit >= 0) items[hit].focus();
    }
  }

  onPick(e, b) {
    if (b.getAttribute('aria-disabled') === 'true') return;
    const { id } = b.dataset;
    this.close();
    this.emit('vg-menu-select', { id });
  }
}

define('vg-more-menu', VgMoreMenu);
