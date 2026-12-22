// <vg-tab-bar> — the places of an app: a stroke icon and a word each. The icon of the place you enter is drawn again,
// a mark in the brand's own shape moves over it, and when the bar is narrow only the active place keeps its word.
// Navigation, not a tab panel: a <nav> with aria-current, links when the items have an address.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles, glide, draw, flip, rectsOf, play, tokenMs, tokenPx, tokenEasing, motionOff } from './_util.js';
import { glyph } from './_icons.js';
import { clipFor, safeHref } from './_logic.js';
import './count.js';

export class VgTabBar extends VgControl {
  static props = {
    /** [{ id, label, icon, href?, count?, countLabel?, disabled? }], three to six */
    items: Array,
    /** Id of the place shown; the first one when empty */
    value: { type: String, reflect: true },
    /** Name of the navigation, for screen readers */
    label: { type: String, default: 'Main' },
    /** Always show every word, however narrow */
    words: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: block; container-type: inline-size; }
    nav {
      position: relative; padding: calc(min(var(--vg-mark-w, 4px), 6px) + var(--vg-s-2)) var(--vg-s-3) var(--vg-s-2); border: var(--vg-frame-border, var(--vg-border)); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 26px);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); overflow: clip;
    }
    ul { display: flex; gap: var(--vg-s-2); }
    li { flex: 1 1 0; min-width: 0; display: flex; }
    .t {
      flex: 1; min-width: 44px; min-height: max(44px, var(--h)); display: flex; align-items: center; justify-content: center; padding: var(--vg-s-2) var(--vg-s-4); border: 0; background: none;
      border-radius: var(--vg-btn-radius, var(--vg-radius)); color: var(--vg-fg-2); text-decoration: none; font-size: var(--vg-text-sm); font-weight: 550;
    }
    .t:focus-visible { border-radius: var(--vg-btn-radius, var(--vg-radius)); outline-offset: -3px; }
    @media (hover: hover) { .t:hover:not([aria-disabled="true"], [aria-current]) { background: var(--vg-surface-2); } }
    .t[aria-current] { color: var(--vg-ink); background: var(--vg-ink-soft); }
    .in { position: relative; display: flex; align-items: center; gap: var(--vg-s-3); min-width: 0; }
    .ic { position: relative; display: grid; }
    .ic[data-n] { margin-inline-end: 9px; }
    .w { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    vg-count { position: absolute; top: -9px; left: 11px; }
    /* The mark: the brand's tier mark laid flat. A rule here, a dot for Orvelle, nothing where a brand has none. */
    .mark { position: absolute; top: 0; left: 0; right: 0; height: min(var(--vg-mark-w, 4px), 6px); background: var(--vg-ink); clip-path: inset(0 100% 0 0); pointer-events: none; }
    /* Narrow: the others keep their icon and give their width to the active one; their name stays for a screen reader */
    @container (max-width: 460px) {
      :host(:not([words])) li { flex: 1 1 0; }
      :host(:not([words])) li:has([aria-current]) { flex: 0 0 auto; max-width: 60%; }
      :host(:not([words])) .t { min-width: 0; padding-inline: 2px; }
      :host(:not([words])) .t[aria-current] { padding-inline: var(--vg-s-5); }
      :host(:not([words])) .t:not([aria-current]) .w { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
      :host([words]) .in { flex-direction: column; gap: 1px; }
      :host([words]) .t { padding-inline: 0; font-size: var(--vg-text-2xs); }
      :host([words]) .in { max-width: 100%; }
      :host([words]) .w { max-width: 100%; }
    }
  `];

  get _list() { return Array.isArray(this.items) ? this.items : []; }
  get _index() { return Math.max(0, this._list.findIndex((o) => String(o.id) === String(this.value))); }
  get formValue() { return null; }

  connected() {
    this._ro = new ResizeObserver(() => this._place(false));
    this._ro.observe(this.$('nav'));
  }
  disconnected() { this._ro?.disconnect(); }

  changed(name, value, old) {
    // Where every icon is before the words change place.
    if (name === 'value' && value !== old && this._connected) this._before ||= rectsOf(this.$$('.ic'));
  }

  render() {
    const at = this._index;
    return html`<nav aria-label="${this.label}"><ul>${this._list.map((o, i) => {
      const cur = i === at;
      const href = o.disabled ? '' : safeHref(o.href);
      const body = html`<span class="in"><span class="ic" ${o.count > 0 ? 'data-n' : ''}>${glyph(o.icon || 'circle', 22)}${o.count == null ? '' : html`<vg-count tone="alert" value="${o.count}" label="${o.countLabel || ''}"></vg-count>`}</span><span class="w">${o.label}</span></span>`;
      return html`<li data-key="t-${o.id}">${href
        ? html`<a class="t press" href="${href}" data-id="${o.id}" title="${o.label}" ${cur ? html`aria-current="page"` : ''} data-click="onGo">${body}</a>`
        : html`<button type="button" class="t press" data-id="${o.id}" title="${o.label}" ${cur ? html`aria-current="page"` : ''} aria-disabled="${o.disabled ? 'true' : 'false'}" data-click="onGo">${body}</button>`}</li>`;
    })}</ul><span class="mark" aria-hidden="true"></span></nav>`;
  }

  updated() {
    this._place(true);
    const before = this._before;
    this._before = null;
    if (!before) return;
    flip(before);
    const t = this.$('.t[aria-current]');
    if (!t || motionOff(this)) return;
    const ic = t.querySelector('.ic');
    draw(ic.querySelector('svg'));
    // 92 % and 40 % to full, 200 ms
    ic._wake?.cancel();
    ic._wake = play(ic, [{ opacity: 0.4, scale: tokenPx(this, '--vg-enter-distance', 8) ? 0.92 : 1 }, { opacity: 1, scale: 1 }], { duration: tokenMs(this, '--vg-dur-2', 200), easing: tokenEasing(this, '--vg-ease-out'), fill: 'none' });
    const w = t.querySelector('.w');
    w._wake?.cancel();
    w._wake = play(w, [{ opacity: 0, transform: `translateX(${tokenPx(this, '--vg-swap-distance', 6) * -1}px)` }, { opacity: 1, transform: 'none' }], { duration: tokenMs(this, '--vg-dur-2', 200), easing: tokenEasing(this, '--vg-ease-out'), fill: 'none' });
  }

  _place(animate) {
    const mark = this.$('.mark');
    const li = this.$('li:has([aria-current])');
    if (!mark || !li || !mark.offsetHeight || !li.offsetWidth) return;
    // A mark with a height of its own (6 px) is a point: it sits in the middle. Without one it is a rule as wide as the place.
    const own = Math.min(tokenPx(this, '--vg-mark-h', 0), 6);
    const mid = li.offsetLeft + li.offsetWidth / 2;
    const half = own ? own / 2 : li.offsetWidth / 2;
    glide(mark, clipFor({ left: mid - half, right: mid + half, width: mark.offsetWidth, radius: own ? own / 2 : 0 }), { animate });
  }

  onGo(e, t) {
    if (t.getAttribute('aria-disabled') === 'true') return;
    // A modified click opens a new window: the place here does not change.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = t.dataset.id;
    if (id === String(this._list[this._index]?.id)) return;
    if (this.emit('vg-tab-change', { value: id, href: t.getAttribute('href') || '' }, { cancelable: true })) this.value = id;
    else e.preventDefault();
  }
}

define('vg-tab-bar', VgTabBar);
