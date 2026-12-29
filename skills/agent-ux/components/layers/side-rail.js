// <vg-side-rail> — the sections of a product down one side. It folds to its icons and keeps its place: a single
// mark shows where one is, and travels there instead of blinking from row to row. On a phone, put it in a <vg-drawer>.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { licon } from './_icons.js';
import { surfaceStyles } from './_styles.js';
import { safeHref } from './_logic.js';

export class VgSideRail extends VgElement {
  static props = {
    /** Sections: [{ id, label, icon, href, count, group }] */
    items: Array,
    /** id of the section one is in */
    current: { type: String, reflect: true },
    /** Folded to its icons */
    collapsed: { type: Boolean, reflect: true },
    /** Accessible name */
    label: { type: String, default: 'Sections' },
    /** Leave out the fold button (inside a drawer) */
    fixed: Boolean,
  };

  static styles = [surfaceStyles, css`
    :host { display: inline-block; max-width: 100%; vertical-align: top; }
    nav { position: relative; display: grid; gap: var(--vg-s-2); padding: var(--vg-s-4); overflow: hidden; }
    :host([fixed]) { display: block; }
    :host([fixed]) nav { border: 0; background: none; box-shadow: none; padding: 0; border-radius: 0; }
    ul { display: grid; gap: var(--vg-s-1); }
    .r {
      position: relative; z-index: 1; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; width: 100%; min-height: max(36px, var(--vg-control-h));
      padding: 0 calc((max(36px, var(--vg-control-h)) - 18px) / 2); border: 0; background: none; border-radius: min(var(--vg-btn-radius, var(--vg-radius)), 18px);
      color: var(--vg-fg-2); text-align: start; text-decoration: none; cursor: pointer; font-weight: 550; transition: color var(--vg-dur-1) var(--vg-ease-out);
    }
    .r:hover { color: var(--vg-fg); background: color-mix(in srgb, var(--vg-fg) 7%, transparent); }
    .r:focus-visible { border-radius: min(var(--vg-btn-radius, var(--vg-radius)), 18px); }
    .r[aria-current] { color: var(--vg-ink); font-weight: 650; }
    .r[aria-current]:hover { background: none; }
    .ic { position: relative; }
    .pip { position: absolute; top: -3px; right: -4px; width: 8px; height: 8px; border-radius: var(--vg-radius-pill); background: var(--vg-fail); outline: 2px solid var(--vg-surface); opacity: 0; transition: opacity var(--vg-dur-1) var(--vg-ease-out); }
    :host([collapsed]) .pip { opacity: 1; }
    /* The words fold away as a grid track, the sideways twin of a collapse: no width is animated */
    .w { display: grid; grid-template-columns: 1fr; min-width: 0; transition: grid-template-columns var(--vg-dur-2) var(--vg-ease-out), opacity var(--vg-dur-1) var(--vg-ease-out); }
    .w > span { overflow: hidden; min-width: 0; }
    .w > span > span { display: flex; align-items: center; gap: var(--vg-s-4); width: var(--vg-rail-w, 176px); padding-inline-start: var(--vg-s-4); }
    :host([fixed]) .w > span > span { width: auto; }
    .w .t { flex: 1 1 auto; min-width: 0; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    :host([collapsed]) .w { grid-template-columns: 0fr; opacity: 0; }
    .n { flex: none; min-width: 20px; padding: 0 var(--vg-s-3); text-align: center; font-size: var(--vg-text-xs); font-weight: 600; line-height: 20px; border-radius: var(--vg-radius-pill); background: var(--vg-surface-2); color: var(--vg-fg-2); border: var(--vg-tier-border-w, 0px) solid currentColor; }
    .g { height: 0; margin: var(--vg-s-3) 0; border-top: max(1px, var(--vg-border-w, 1px)) solid var(--vg-line); }
    .mark {
      position: absolute; z-index: 0; left: 0; top: 0; pointer-events: none; background: var(--vg-ink-soft); border-radius: min(var(--vg-btn-radius, var(--vg-radius)), 18px);
      inset-inline: var(--vg-s-4); transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)); overflow: hidden;
    }
    :host([fixed]) .mark { inset-inline: 0; }
    .mark::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: max(3px, calc(var(--vg-border-w, 1px) * 2)); background: var(--vg-ink); }
    .mark.still { transition: none; }
    .fold svg { transition: transform var(--vg-dur-2) var(--vg-ease-out); }
  `];

  render() {
    let group;
    const rows = (this.items || []).map((it, i) => {
      const cut = i > 0 && it.group !== group;
      group = it.group;
      const here = it.id === this.current;
      const inside = html`<span class="ic">${licon(it.icon || 'circle', 18)}${it.count ? html`<span class="pip"></span>` : ''}</span>
        <span class="w"><span><span><span class="t">${it.label}</span>${it.count ? html`<span class="n num">${it.count}</span>` : ''}</span></span></span>`;
      const href = safeHref(it.href);
      const name = it.count ? `${it.label}, ${it.count}` : it.label;
      const attrs = html`data-id="${it.id}" data-click="go" aria-label="${name}" title="${this.collapsed ? it.label : ''}" ${here ? html`aria-current="page"` : ''}`;
      return html`<li data-key="i-${it.id}">${cut ? html`<div class="g" role="presentation"></div>` : ''}${href
        ? html`<a class="r" href="${href}" ${attrs}>${inside}</a>` : html`<button type="button" class="r" ${attrs}>${inside}</button>`}</li>`;
    });
    return html`
      <nav class="frame" aria-label="${this.label}">
        <div class="mark" aria-hidden="true"></div>
        <ul>${rows}</ul>
        ${this.fixed ? '' : html`<div class="g"></div><button type="button" class="r fold" data-click="fold" aria-expanded="${String(!this.collapsed)}" aria-label="${this.collapsed ? 'Unfold the sections' : 'Fold the sections'}">
          <span class="ic">${licon('rail', 18)}</span><span class="w"><span><span><span class="t">Fold</span></span></span></span></button>`}
      </nav>`;
  }

  connected() {
    // Fonts and brands change the height of a row: the mark follows.
    this._ro = new ResizeObserver(() => this._place(true));
    this._ro.observe(this.$('ul'));
  }
  disconnected() { this._ro?.disconnect(); }
  updated() { this._place(!this._placed); }

  _place(still) {
    const mark = this.$('.mark');
    const row = this.$('.r[aria-current]');
    mark.hidden = !row;
    if (!row) { this._placed = false; return; }
    const y = row.getBoundingClientRect().top - this.$('nav').getBoundingClientRect().top - this.$('nav').clientTop;
    if (y === this._y && row.offsetHeight === this._h) return;
    this._y = y;
    this._h = row.offsetHeight;
    mark.classList.toggle('still', still);
    mark.style.height = `${row.offsetHeight}px`;
    mark.style.transform = `translateY(${y}px)`;
    this._placed = true;
  }

  go(e, el) {
    const id = el.dataset.id;
    if (!this.emit('vg-navigate', { id, item: this.items.find((i) => i.id === id) }, { cancelable: true })) { e.preventDefault(); return; }
    this.current = id;
  }

  fold() {
    this.collapsed = !this.collapsed;
    this.emit('vg-fold', { collapsed: this.collapsed });
    announce(this.collapsed ? 'Sections folded' : 'Sections unfolded');
  }
}

define('vg-side-rail', VgSideRail);
