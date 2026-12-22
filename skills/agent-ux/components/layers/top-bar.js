// <vg-top-bar> — the frame around every page: whose product this is, where one is, search, make something new,
// what is waiting, and the account. It stays at the top and gives back 16 px once the page moves; on a phone the
// search is a loupe and the words leave the buttons.
import { VgElement, define, html, css } from '../core/element.js';
import { licon } from './_icons.js';
import { surfaceStyles } from './_styles.js';
import { initials, safeHref } from './_logic.js';
import './menu.js';

export class VgTopBar extends VgElement {
  static props = {
    /** Name of the product */
    product: String,
    /** Where the name leads */
    home: { type: String, default: '/' },
    /** The section one is in: "Results" */
    section: String,
    /** Words in the search field. Empty: no search. */
    searchLabel: String,
    /** Key shown in the field; the palette listens for it */
    shortcut: { type: String, default: '/' },
    /** id of the <vg-command-palette> the search opens. Without it, listen to vg-search. */
    palette: String,
    /** Choices under "New": [{ id, label, icon, hint }]. Empty: no button. */
    create: Array,
    /** Words on that button */
    createLabel: { type: String, default: 'New' },
    /** Alerts waiting. Below 0: no bell. */
    alerts: { type: Number, default: -1 },
    /** Name of the person signed in. Empty: no account menu. */
    account: String,
    /** Choices in the account menu, as in vg-menu */
    accountItems: Array,
    /** Once the page has moved (set by the bar) */
    condensed: { type: Boolean, reflect: true },
  };

  static styles = [surfaceStyles, css`
    /* The bar sticks 16 px above the top: scrolling itself takes that height away, frame by frame, without a script. */
    :host { --give: 16px; display: block; container-type: inline-size; position: sticky; top: calc(var(--give) * -1); z-index: 30; }
    /* The full width of the page: the brand's surface and strip, without a card's border, corners or shadow */
    .bar.frame { background: var(--vg-surface); border: 0; border-radius: 0; box-shadow: none; }
    .bar.frame { transition: border-color var(--vg-dur-2) var(--vg-ease-out); border-bottom: max(1px, var(--vg-border-w, 1px)) solid var(--vg-line); }
    :host([condensed]) .bar.frame { border-bottom-color: var(--vg-line-strong); }
    .head {
      flex-wrap: nowrap; min-height: calc(var(--vg-control-h) + 34px); gap: var(--vg-s-5); padding: 0 var(--vg-s-6); border-bottom: 0;
    }
    .head > * { transition: transform var(--vg-dur-2) var(--vg-ease-out); }
    :host([condensed]) .head > * { transform: translateY(calc(var(--give) / 2)); }
    .who { flex: 0 1 auto; min-width: 0; display: flex; align-items: baseline; gap: var(--vg-s-4); }
    .name {
      color: inherit; text-decoration: none; white-space: nowrap; font: var(--vg-heading-weight, 650) var(--vg-text-xl) / var(--vg-leading-tight) var(--vg-font-display);
      text-transform: var(--vg-heading-transform, none); letter-spacing: var(--vg-heading-tracking, normal);
    }
    .sec { min-width: 0; padding-inline-start: var(--vg-s-4); border-inline-start: max(1px, var(--vg-border-w, 1px)) solid currentColor; font-size: var(--vg-text-sm); line-height: 1.3; }
    .find {
      flex: 1 1 200px; max-width: 420px; margin-inline: auto; display: flex; align-items: center; gap: var(--vg-s-4); cursor: pointer; text-align: start; color: var(--vg-fg-2);
      transition: border-color var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-dur-2) var(--vg-ease-out);
    }
    .find:hover { border-color: var(--vg-ink); color: var(--vg-fg); }
    kbd { min-width: 20px; text-align: center; font: var(--vg-text-2xs) / 1.6 var(--vg-font-mono); border: 1px solid var(--vg-line-strong); border-radius: var(--vg-radius-sm); background: var(--vg-surface-2); color: var(--vg-fg-2); }
    .acts { flex: none; display: flex; align-items: center; gap: var(--vg-s-5); margin-inline-start: auto; }
    .find + .acts { margin-inline-start: 0; }
    .bell { position: relative; min-width: 36px; }
    .cnt {
      position: absolute; top: -3px; inset-inline-end: -1px; min-width: 18px; height: 18px; padding: 0 4px; display: grid; place-items: center; font: 700 12px / 1 var(--vg-font-sans); font-variant-numeric: tabular-nums;
      color: var(--out-surface); background: var(--vg-fail); border-radius: var(--vg-radius-pill); outline: 2px solid var(--out-surface);
    }
    .me { width: max(36px, var(--vg-control-h)); height: max(36px, var(--vg-control-h)); padding: 0; border-radius: max(var(--vg-radius-pill), 0px); font-size: var(--vg-text-xs); letter-spacing: 0; }
    .me:focus-visible { border-radius: var(--vg-radius-pill); }
    .nav ::slotted(a) { display: inline-flex; align-items: center; min-height: max(36px, var(--vg-control-h)); color: var(--vg-fg-2); font-weight: 550; text-decoration: none; border-bottom: max(3px, var(--vg-border-w, 1px)) solid transparent; }
    .nav ::slotted(a:hover) { color: var(--vg-fg); }
    .nav ::slotted(a[aria-current]) { color: var(--vg-fg); border-bottom-color: var(--vg-ink); }
    .nav { display: flex; gap: 0 var(--vg-s-6); overflow-x: auto; padding: 0 var(--vg-s-6); border-top: 1px solid var(--vg-line); background: var(--vg-surface); }
    .nav:not([data-has]) { display: none; }
    @container (max-width: 700px) {
      .head { gap: var(--vg-s-4); padding-inline: var(--vg-s-5); }
      .sec { display: none; }
      .find { flex: none; width: var(--vg-control-h); height: var(--vg-control-h); padding: 0; margin-inline: auto 0; justify-content: center; border-color: transparent; background: none; box-shadow: none; color: var(--vg-head-fg-1); }
      .find:hover { background: var(--vg-head-surface-2); color: var(--vg-head-fg-1); }
      .find :is(kbd, .w) { display: none; }
      .find + .acts { margin-inline-start: 0; }
      .name { overflow: hidden; text-overflow: ellipsis; }
      .new .w, .new .btn > svg:last-child { display: none; }
      .new .btn { width: var(--vg-control-h); padding: 0; }
      .new .btn::before, .new .btn::after { content: none; }
      .acts { gap: var(--vg-s-3); }
    }
    @media (pointer: coarse) { @container (max-width: 700px) { .find, .acts .btn { min-width: 40px; min-height: 40px; } } }
  `];

  render() {
    const n = Math.max(0, this.alerts);
    return html`
      <header class="bar frame">
        <div class="head">
          <slot name="start"></slot>
          <div class="who"><a class="name" href="${safeHref(this.home) || '/'}" data-click="goHome">${this.product}</a>${this.section ? html`<span class="sec">${this.section}</span>` : ''}</div>
          ${this.searchLabel ? html`<button type="button" class="field find solid" data-click="search" aria-label="${this.searchLabel}" ${this.shortcut ? html`aria-keyshortcuts="${this.shortcut}"` : ''}>
            ${licon('search', 16)}<span class="w grow truncate">${this.searchLabel}</span>${this.shortcut ? html`<kbd class="k">${this.shortcut}</kbd>` : ''}</button>` : ''}
          <div class="acts">
            ${this.create?.length ? html`<vg-menu class="new" align="end" label="${this.createLabel}" items="${JSON.stringify(this.create)}" data-of="create">
              <button slot="trigger" type="button" class="btn solid" aria-label="${this.createLabel}">${licon('plus', 16)}<span class="w">${this.createLabel}</span></button></vg-menu>` : ''}
            <slot name="alerts">${this.alerts >= 0 ? html`<button type="button" class="btn btn-ghost btn-icon bell" data-click="bell" aria-label="${n ? `Alerts, ${n} waiting` : 'Alerts, none waiting'}">${licon('bell', 18)}${n ? html`<span class="cnt" aria-hidden="true">${n > 99 ? '99+' : n}</span>` : ''}</button>` : ''}</slot>
            <slot name="actions"></slot>
            ${this.account ? html`<vg-menu class="acc" align="end" label="Account" items="${JSON.stringify(this.accountItems || [])}" data-of="account">
              <button slot="trigger" type="button" class="btn btn-icon me solid" aria-label="Account: ${this.account}">${initials(this.account)}</button></vg-menu>` : ''}
          </div>
        </div>
        <nav class="nav" aria-label="Sections"><slot name="nav"></slot></nav>
      </header>`;
  }

  connected() {
    const nav = this.$('slot[name="nav"]');
    const fit = () => this.$('.nav').toggleAttribute('data-has', nav.assignedElements().length > 0);
    nav.addEventListener('slotchange', fit);
    fit();
    if (!this._wired) {
      this._wired = true;
      // The menus are this bar's own: their choice leaves under the bar's event names.
      this.shadowRoot.addEventListener('vg-select', (e) => {
        const of = e.target.closest?.('[data-of]')?.dataset.of;
        if (!of) return;
        e.stopPropagation();
        if (!this.emit(of === 'create' ? 'vg-create' : 'vg-account', e.detail, { cancelable: true })) e.preventDefault();
      });
      for (const t of ['vg-open', 'vg-close']) this.shadowRoot.addEventListener(t, (e) => { if (e.target.closest?.('[data-of]')) e.stopPropagation(); });
    }
    // Stuck means: the host has reached the line it sticks to, in whatever box scrolls it.
    let box = this.parentElement;
    while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    const scroller = box && box !== document.body && box !== document.documentElement ? box : null;
    this._onScroll = () => {
      const line = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0;
      this.condensed = this.getBoundingClientRect().top - line <= -15;
    };
    this._scroller = scroller || window;
    this._scroller.addEventListener('scroll', this._onScroll, { passive: true });
    this._onScroll();
  }

  disconnected() { this._scroller?.removeEventListener('scroll', this._onScroll); }

  search() {
    if (!this.emit('vg-search', {}, { cancelable: true })) return;
    if (this.palette) this.getRootNode().getElementById?.(this.palette)?.show();
  }
  bell() { this.emit('vg-alerts', { count: Math.max(0, this.alerts) }); }
  goHome(e) { if (!this.emit('vg-home', {}, { cancelable: true })) e.preventDefault(); }
}

define('vg-top-bar', VgTopBar);
