// <vg-menu> — a button and the short list of things it can do. Arrows move, letters jump, Escape gives up.
import { define, html, css } from '../core/element.js';
import { licon } from './_icons.js';
import { VgFloat, floatStyles } from './_float.js';
import { surfaceStyles } from './_styles.js';
import { moveIndex, typeahead, safeHref } from './_logic.js';

export class VgMenu extends VgFloat {
  static popup = 'menu';

  static props = {
    /** Actions: [{ id, label, icon, hint, href, danger, disabled, group }]. A new `group` draws a rule, and its name if it is not empty. */
    items: Array,
    /** Words on the built-in button, when no trigger is slotted */
    label: { type: String, default: 'Actions' },
    /** Icon before those words */
    icon: String,
    /** Line up with the start or the end of the button: start | end | center */
    align: { type: String, default: 'start' },
  };

  static styles = [surfaceStyles, floatStyles, css`
    .pop { min-width: 200px; max-width: min(320px, calc(100vw - 16px)); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 22px); }
    .in { max-height: inherit; overflow: auto; overscroll-behavior: contain; padding: var(--vg-s-3); border-radius: inherit; }
    .it {
      display: flex; align-items: center; gap: var(--vg-s-4); width: 100%; min-height: var(--vg-control-h); padding: var(--vg-s-3) var(--vg-s-4);
      border: 0; border-radius: min(var(--vg-btn-radius, var(--vg-radius)), 14px); background: none; color: var(--vg-fg); text-align: start; text-decoration: none; cursor: pointer;
      font-size: var(--vg-text-md); line-height: var(--vg-leading-tight);
      animation: vg-rise var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)) backwards;
      animation-delay: min(calc(var(--i) * var(--vg-stagger-step, 40ms) * 0.5), var(--vg-stagger-max, 120ms));
    }
    .it svg { color: var(--vg-fg-3); }
    .it .t { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .it .k { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .it:hover { background: var(--vg-surface-2); }
    .it:focus, .it:focus-visible { background: var(--vg-ink); color: var(--vg-on-ink); box-shadow: none; border-radius: min(var(--vg-btn-radius, var(--vg-radius)), 14px); }
    .it:focus :is(svg, .k) { color: inherit; }
    .it.danger, .it.danger svg { color: var(--vg-fail); }
    .it.danger:focus { background: var(--vg-fail); color: var(--vg-surface); }
    .it.danger:focus svg { color: inherit; }
    .it[aria-disabled="true"] { cursor: not-allowed; color: var(--vg-fg-3); }
    .it[aria-disabled="true"]:focus { background: var(--vg-surface-2); color: var(--vg-fg-3); }
    .sep { margin: var(--vg-s-3) var(--vg-s-4); border-top: var(--vg-foot-rule, var(--vg-border)); border-top-width: max(1px, var(--vg-border-w, 1px)); border-top-style: solid; border-top-color: var(--vg-line); }
    .gt { padding: var(--vg-s-3) var(--vg-s-4) var(--vg-s-2); }
    .none { padding: var(--vg-s-4); color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    @media (pointer: coarse) { .it { min-height: 44px; } }
  `];

  render() {
    let group;
    let first = true;
    const row = (it, i) => {
      const cut = !first && it.group !== group;
      const name = it.group !== group ? it.group : '';
      group = it.group;
      first = false;
      const inside = html`${it.icon ? licon(it.icon) : ''}<span class="t">${it.label}</span>${it.hint ? html`<span class="k">${it.hint}</span>` : ''}`;
      const href = !it.disabled && safeHref(it.href);
      return html`
        ${cut ? html`<div class="sep" role="separator"></div>` : ''}
        ${name ? html`<div class="gt caps" role="presentation">${name}</div>` : ''}
        ${href
          ? html`<a class="it" role="menuitem" tabindex="-1" href="${href}" data-n="${i}" data-click="pick" style="--i:${i}">${inside}</a>`
          : html`<button type="button" class="it ${it.danger ? 'danger' : ''}" role="menuitem" tabindex="-1" data-n="${i}" data-click="pick" style="--i:${i}" ${it.disabled ? html`aria-disabled="true"` : ''}>${inside}</button>`}`;
    };
    return html`
      <slot name="trigger"><button type="button" class="btn trigger">${this.icon ? licon(this.icon) : ''}${this.label}${licon('chevron-down', 14)}</button></slot>
      <div class="pop float" popover="auto" data-keydown="onKey">
        <div class="in" role="menu" aria-label="${this.label}">
          ${this.items?.length ? this.items.map(row) : html`<p class="none">Nothing to do here</p>`}
        </div>
      </div>`;
  }

  triggerKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    this.show(e.key === 'ArrowUp' ? 'last' : 'key');
  }

  shown(how) {
    const all = this.$$('.it');
    // With a mouse nothing is highlighted yet, but the arrows already work: focus waits on the panel.
    const to = how === 'pointer' ? null : how === 'last' ? all[all.length - 1] : all[0];
    const menu = this.$('[role="menu"]');
    menu.tabIndex = -1;
    (to || menu).focus({ preventScroll: true });
  }

  onKey(e) {
    const all = this.$$('.it');
    const at = all.indexOf(this.shadowRoot.activeElement);
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      all[moveIndex(at, e.key, all.length)]?.focus();
    } else if (e.key === 'Tab') {
      this.hide(); // Tab leaves from the trigger, as if the menu had not been there
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || this._typed)) {
      e.preventDefault();
      clearTimeout(this._forget);
      this._typed = (this._typed || '') + e.key;
      this._forget = setTimeout(() => { this._typed = ''; }, 600);
      all[typeahead(this.items.map((i) => i.label), this._typed, at)]?.focus();
    }
  }

  pick(e, el) {
    const item = this.items[Number(el.dataset.n)];
    if (!item || item.disabled) { e.preventDefault(); return; }
    this.hide();
    if (!this.emit('vg-select', { id: item.id, item }, { cancelable: true })) e.preventDefault();
  }
}

define('vg-menu', VgMenu);
