// <vg-nav-list> — rows that lead somewhere. The chevron steps forward under the pointer. A row can carry a picture or an
// icon tile, a count, and one action at its end that does something without leaving.
import { VgElement, define, html, css, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from '../inputs/_icons.js';
import { arrive, staggerMs, wash } from '../inputs/_util.js';
import { frameStyles, frameTop } from './_frame.js';
import { safeUrl } from './_logic.js';
import { word } from './_words.js';

export class VgNavList extends VgElement {
  static props = {
    /** Title of the list */
    label: String,
    /** Small capitals on the top strip */
    kicker: String,
    /** [{ id, label, detail?, meta?, href?, icon?, image?, action?, disabled? }]: `action` is the word on a button at the end of the row, instead of the chevron */
    items: Array,
    /** No frame: rows between plain rules, for a page that is already a card */
    plain: { type: Boolean, reflect: true },
    /** Id of the row someone is on */
    current: String,
    /** What to say when there is nothing in it. Empty: "Nothing here yet.", in the language of the page. */
    empty: String,
    /** { list?: string, noRows?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [frameStyles, css`
    :host { display: block; container-type: inline-size; }
    :host([plain]) .frame { --pad: 0px; background: none; border: 0; border-radius: 0; box-shadow: none; overflow: visible; }
    li { position: relative; }
    li + li { border-top: var(--vg-border); }
    .strip + ul, .ttl + ul { border-top: var(--vg-border); }
    .strip + ul { border-top-width: 0; }
    .rw {
      position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 0 var(--vg-s-5); width: 100%; min-height: max(52px, calc(var(--vg-control-h) + 14px));
      padding: var(--vg-s-4) var(--pad); border: 0; background: none; color: var(--vg-fg); text-align: left; text-decoration: none; cursor: pointer; transition: background-color var(--vg-dur-1) var(--vg-ease-out);
    }
    .rw[data-still] { cursor: default; }
    .rw:focus-visible { box-shadow: inset 0 0 0 3px var(--vg-ink); border-radius: 0; }
    :host([plain]) .rw:focus-visible { box-shadow: var(--vg-focus); }
    .rw[aria-disabled="true"] { cursor: not-allowed; color: var(--vg-fg-3); }
    .rw[aria-disabled="true"] .tile { background: var(--vg-surface-2); color: var(--vg-fg-3); }
    .rw[aria-current]::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--vg-ink); }
    .rw[aria-current] { background: var(--vg-ink-soft); }
    :host([plain]) .rw[aria-current] { padding-left: var(--vg-s-5); }
    .pic, .tile { grid-column: 1; width: 36px; height: 36px; border-radius: min(var(--vg-radius), 12px); }
    .pic { object-fit: cover; background: var(--vg-surface-2); }
    .tile { display: grid; place-items: center; background: var(--vg-ink-soft); color: var(--vg-ink); }
    .tx { grid-column: 2; min-width: 0; line-height: 1.3; }
    .rw:not(:has(.pic, .tile)) { grid-template-columns: minmax(0, 1fr) auto auto; }
    .rw:not(:has(.pic, .tile)) .tx { grid-column: 1; }
    .n { display: block; font-size: var(--vg-text-md); font-weight: 600; overflow-wrap: anywhere; }
    .d { display: block; font-size: var(--vg-text-sm); color: var(--vg-fg-2); overflow-wrap: anywhere; }
    .m { font-size: var(--vg-text-sm); color: var(--vg-fg-2); font-variant-numeric: tabular-nums; white-space: nowrap; }
    /* 3 px in the plain kit; a brand that travels further steps further, one that never travels only changes colour */
    .go { color: var(--vg-fg-3); transition: transform var(--vg-dur-1) var(--vg-ease-out), color var(--vg-dur-1) var(--vg-ease-out); }
    @media (hover: hover) {
      a.rw:hover, button.rw:not([aria-disabled="true"]):hover { background: color-mix(in srgb, var(--vg-ink-soft) 50%, transparent); }
      .rw:not([aria-disabled="true"]):hover .go { transform: translateX(calc(var(--vg-enter-distance, 8px) * 0.375)); color: var(--vg-ink); }
    }
    .rw:focus-visible .go { transform: translateX(calc(var(--vg-enter-distance, 8px) * 0.375)); color: var(--vg-ink); }
    .rw:active .go { transform: translateX(calc(var(--vg-enter-distance, 8px) * 0.75)); }
    .n a { color: inherit; text-decoration-thickness: 1px; }
    .wash { position: absolute; inset: 0; background: var(--vg-ink-soft); opacity: 0; pointer-events: none; }
    @container (max-width: 340px) { .m { display: none; } }
  `];

  constructor() {
    super();
    this._uid = nextId('nav');
  }

  get _items() { return (Array.isArray(this.items) ? this.items : []).filter(Boolean).map((x, i) => ({ ...x, id: String(x.id ?? i) })); }

  render() {
    const items = this._items;
    return html`
      <nav class="frame" ${this.label ? html`aria-labelledby="${this._uid}-t"` : html`aria-label="${this.kicker || word(this, 'list')}"`}>
        ${frameTop({ kicker: this.kicker, title: this.label, id: `${this._uid}-t` })}
        ${items.length ? html`<ul data-key="ul">${items.map((i) => html`<li data-key="i-${i.id}" data-id="${i.id}">${this._row(i)}</li>`)}</ul>` : html`<p class="none" data-key="none">${this.empty || word(this, 'noRows')}</p>`}
      </nav>`;
  }

  _row(i) {
    const to = i.disabled ? '' : safeUrl(i.href);
    const img = safeUrl(i.image, true);
    const lead = img ? html`<img class="pic" src="${img}" alt="" loading="lazy">` : i.icon ? html`<span class="tile">${glyph(i.icon, 18)}</span>` : '';
    const words = html`<span class="tx"><span class="n">${i.action && to ? html`<a href="${to}" data-id="${i.id}" data-click="onPick">${i.label}</a>` : i.label}</span>${i.detail ? html`<span class="d">${i.detail}</span>` : ''}</span>${i.meta ? html`<span class="m">${i.meta}</span>` : html`<span></span>`}`;
    const wash1 = html`<span class="wash"></span>`;
    // With an action the row itself is not a control: a button inside a link would be two targets in one.
    if (i.action) return html`<div class="rw" data-still>${wash1}${lead}${words}<button type="button" class="btn" ${i.disabled ? 'disabled' : ''} aria-label="${i.action}: ${i.label}" data-id="${i.id}" data-click="onAct">${i.action}</button></div>`;
    const cur = String(this.current) === i.id && this.current ? html`aria-current="page"` : '';
    const inner = html`${wash1}${lead}${words}${i.disabled ? '' : html`<span class="go">${icon('chevron-right')}</span>`}`;
    return to
      ? html`<a class="rw" href="${to}" ${cur} data-id="${i.id}" data-click="onPick">${inner}</a>`
      : html`<button type="button" class="rw" ${cur} ${i.disabled ? html`aria-disabled="true"` : ''} data-id="${i.id}" data-click="onPick">${inner}</button>`;
  }

  updated() {
    const ids = this._items.map((i) => i.id);
    if (this._seen?.size) ids.filter((id) => !this._seen.has(id)).forEach((id, k) => arrive(this._li(id), { rise: 4, delay: staggerMs(this, k) }));
    this._seen = new Set(ids);
  }
  _li(id) { return this.$$('li').find((l) => l.dataset.id === String(id)); }

  onPick(e, el) {
    const item = this._items.find((i) => i.id === el.dataset.id);
    if (item.disabled || !this.emit('vg-nav-pick', { id: item.id, item }, { cancelable: true })) e.preventDefault();
  }
  onAct(e, el) {
    const item = this._items.find((i) => i.id === el.dataset.id);
    this.emit('vg-nav-action', { id: item.id, item });
  }

  /** Point at a row: it comes into view and takes a tint that fades. */
  point(id) {
    const li = this._li(id);
    li?.scrollIntoView({ block: 'nearest' });
    wash(li?.querySelector('.wash'));
  }
}

define('vg-nav-list', VgNavList);
