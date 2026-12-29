// <vg-check-list> — things to tick, in sections that fold. Ticking is the point: the box is swept in and settles, the
// words lose their colour while a line is drawn through them, the count and the bar at the top move on.
import { VgElement, define, html, css, nextId, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import '../motion/collapse.js';
import { checkStyles, checkBox } from '../inputs/_check.js';
import { bounce, arrive, leave, glide, wash, staggerMs } from '../inputs/_util.js';
import { frameStyles, frameTop } from './_frame.js';
import { triangle, triangleStyles } from './disclosure.js';
import { groupsOf, countDone, setDone, without } from './_logic.js';
import { word } from './_words.js';

export class VgCheckList extends VgElement {
  static props = {
    /** Title of the list */
    label: String,
    /** Small capitals on the top strip: "Saturday market" */
    kicker: String,
    /** [{ id, label, closed?, items: [{ id, label, amount?, note?, done?, fresh? }] }]: `amount` is set in bold, `note` says where a line comes from, `fresh` tints a line the assistant just wrote */
    groups: Array,
    /** [{ id, label, amount?, note?, done?, fresh? }]: a list without sections */
    items: Array,
    /** Offer to take the ticked lines away */
    clearable: Boolean,
    /** Words of that button. Empty: "Remove what is ticked", in the language of the page. */
    clearLabel: String,
    /** Lines can be read, not ticked */
    readonly: Boolean,
    /** What to say when there is nothing in it. Empty: "Nothing on the list yet.", in the language of the page. */
    empty: String,
    /** { list?: string, clear?: string, empty?: string, ofTotal?: string, all?: string, allTicked?: string, removed?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [frameStyles, checkStyles, triangleStyles, css`
    :host { display: block; container-type: inline-size; }
    .prog { height: max(4px, calc(var(--vg-border-w, 1px) * 2)); background: var(--vg-surface-2); overflow: hidden; }
    .prog i { display: block; height: 100%; background: var(--vg-ink); transform-origin: left; transition: transform var(--vg-dur-3) var(--vg-ease-out); }
    .g + .g { border-top: var(--vg-border); }
    .gh {
      display: flex; align-items: center; gap: var(--vg-s-4); width: 100%; min-height: max(40px, calc(var(--vg-control-h) + 6px)); padding: var(--vg-s-3) var(--pad); border: 0; background: none; text-align: left; cursor: pointer;
    }
    .gh:focus-visible { box-shadow: inset 0 0 0 3px var(--vg-ink); border-radius: 0; }
    .gh b { flex: 1; min-width: 0; font-family: var(--vg-caps-font, inherit); font-weight: var(--vg-caps-weight, 600); font-size: var(--vg-text-md); overflow-wrap: anywhere; }
    .gn { display: inline-flex; align-items: center; gap: var(--vg-s-2); color: var(--vg-fg-2); font-size: var(--vg-text-sm); font-variant-numeric: tabular-nums; }
    .gn[data-all] { color: var(--vg-ok); font-weight: 600; }
    li { position: relative; }
    .ln {
      position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0 var(--vg-s-5); min-height: max(40px, calc(var(--vg-control-h) + 6px));
      padding: var(--vg-s-3) var(--pad); cursor: pointer; transition: background-color var(--vg-dur-1) var(--vg-ease-out);
    }
    @media (pointer: coarse) { .ln, .gh { min-height: 48px; } }
    .ln::after { content: ""; position: absolute; left: var(--pad); right: var(--pad); bottom: 0; border-bottom: var(--vg-kv-rule, 0 solid transparent); }
    li:last-child .ln::after { display: none; }
    @media (hover: hover) { .ln:hover { background: color-mix(in srgb, var(--vg-ink-soft) 45%, transparent); } }
    :host([readonly]) .ln { cursor: default; }
    .wash { position: absolute; inset: 0; background: var(--vg-ink-soft); opacity: 0; pointer-events: none; }
    .w { position: relative; min-width: 0; line-height: 1.35; overflow-wrap: anywhere; }
    /* The strike is drawn, not switched on. It follows the words onto a second line. */
    .tx { transition: color calc(var(--vg-dur-2) * 1.3) var(--vg-ease-out), background-size calc(var(--vg-dur-2) * 1.3) var(--vg-ease-out); background: linear-gradient(currentColor, currentColor) no-repeat 0 56% / 0% max(1.5px, var(--vg-border-w, 1px)); }
    [data-done] .tx { color: var(--vg-fg-3); background-size: 100% max(1.5px, var(--vg-border-w, 1px)); }
    @media (forced-colors: active) { [data-done] .tx { text-decoration: line-through; } }
    .no { display: block; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .am { position: relative; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; transition: color var(--vg-dur-2) var(--vg-ease-out); }
    [data-done] .am { color: var(--vg-fg-3); font-weight: 500; }
    .all { display: inline-flex; align-items: center; gap: var(--vg-s-3); color: var(--vg-ok); font-weight: 600; font-size: var(--vg-text-sm); }
    .foot0 { height: var(--vg-s-4); }
  `];

  constructor() {
    super();
    this._uid = nextId('cl');
    this._closed = new Set();
    this._seen = null;
  }

  changed(name) {
    if (name !== 'groups') return;
    for (const g of groupsOf(this.groups)) if (g.closed && !this._known?.has(g.id)) this._closed.add(g.id);
    this._known = new Set(groupsOf(this.groups).map((g) => g.id));
  }

  get _groups() { return groupsOf(this.groups, this.items); }
  _write(groups) {
    if (Array.isArray(this.groups) && this.groups.length) this.groups = groups;
    else this.items = groups[0]?.items || [];
  }

  render() {
    const groups = this._groups;
    const { done, total } = countDone(groups);
    return html`
      <section class="frame" ${this.label ? html`aria-labelledby="${this._uid}-t"` : html`aria-label="${word(this, 'list')}"`}>
        ${frameTop({ kicker: this.kicker, aside: total ? html`<span class="tot">${word(this, 'ofTotal', { n: done, total })}</span>` : '', title: this.label, id: `${this._uid}-t` })}
        ${total ? html`<div class="prog" data-key="prog" aria-hidden="true"><i style="transform: scaleX(${done / total})"></i></div>` : html`<p class="none" data-key="none">${this.empty || word(this, 'empty')}</p>`}
        ${groups.map((g) => this._group(g))}
        ${total && (this.clearable || done === total)
          ? html`<div class="ft" data-key="ft">
              ${done === total ? html`<span class="all">${icon('check')} ${word(this, 'allTicked', { n: total })}</span>` : ''}
              ${this.clearable && !this.readonly ? html`<button type="button" class="btn" ${done ? '' : html`aria-disabled="true"`} data-click="clear">${this.clearLabel || word(this, 'clear')}</button>` : ''}
            </div>`
          : html`<div class="foot0" data-key="ft0"></div>`}
      </section>`;
  }

  _group(g) {
    const n = g.items.filter((i) => i.done).length;
    const all = n === g.items.length;
    const open = !this._closed.has(g.id);
    const rows = html`<ul>${g.items.map((i) => this._line(i, g))}</ul>`;
    if (!g.label) return html`<div class="g" data-key="g-${g.id}">${rows}</div>`;
    const id = `${this._uid}-${g.id}`;
    return html`
      <div class="g" data-key="g-${g.id}">
        <h4><button type="button" class="gh" aria-expanded="${open ? 'true' : 'false'}" aria-controls="${id}" data-g="${g.id}" data-click="onFold">
          ${triangle}<b>${g.label}</b><span class="gn" ${all ? 'data-all' : ''}>${all ? html`${icon('check', 14)}<span>${word(this, 'all', { n: g.items.length })}</span>` : html`<span>${word(this, 'ofTotal', { n, total: g.items.length })}</span>`}</span>
        </button></h4>
        <vg-collapse manual id="${id}" ${open ? 'open' : ''}>${rows}</vg-collapse>
      </div>`;
  }

  _line(i) {
    return html`
      <li data-key="i-${i.id}" data-id="${i.id}">
        <label class="ln" ${i.done ? 'data-done' : ''}>
          <span class="wash"></span>
          ${checkBox(html`data-id="${i.id}" data-change="onTick"`, { checked: !!i.done, disabled: this.readonly })}
          <span class="w"><span class="tx">${i.label}</span>${i.note ? html`<span class="no">${i.note}</span>` : ''}</span>
          ${i.amount ? html`<span class="am">${i.amount}</span>` : ''}
        </label>
      </li>`;
  }

  updated() {
    // Lines that were not there a moment ago rise in; those the assistant wrote keep a tint for a second.
    const items = this._groups.flatMap((g) => g.items);
    // The first load is not news.
    if (this._seen?.size) {
      items.filter((i) => !this._seen.has(i.id)).forEach((i, k) => {
        const row = this._row(i.id);
        arrive(row, { rise: 4, delay: staggerMs(this, k) });
        if (i.fresh) wash(row?.querySelector('.wash'));
      });
    }
    this._seen = new Set(items.map((i) => i.id));
  }

  _row(id) { return this.$$('li').find((li) => li.dataset.id === String(id)); }

  onFold(e, el) {
    const id = el.dataset.g;
    if (!this._closed.delete(id)) this._closed.add(id);
    this.requestUpdate();
    this.emit('vg-group-toggle', { group: id, open: !this._closed.has(id) });
  }

  onTick(e, el) {
    if (!this._tick(el.dataset.id, el.checked)) el.checked = !el.checked;
  }

  _tick(id, done) {
    const before = this._groups;
    const group = before.find((g) => g.items.some((i) => i.id === id));
    const item = group?.items.find((i) => i.id === id);
    if (!item) return false;
    if (!this.emit('vg-check', { id, done, item, group: group.id }, { cancelable: true })) return false;
    this._write(setDone(before, id, done));
    this.update();
    const row = this._row(id);
    if (done) bounce(row.querySelector('.bx'));
    const now = this._groups;
    const g = now.find((x) => x.id === group.id);
    if (done && g.items.every((i) => i.done)) bounce(this.$(`[data-key="g-${CSS.escape(g.id)}"] .gn`), { delay: staggerMs(this, 2) });
    const c = countDone(now);
    if (done && c.done === c.total) { bounce(this.$('.tot')); announce(word(this, 'allTicked', { n: c.total })); }
    return true;
  }

  /** Tick or untick a line the way a person would: `check('badges')`, `check('badges', false)`. */
  check(id, done = true) { this._tick(String(id), done); }

  /** Point at a line: its section opens, it comes into view and takes a tint that fades. */
  point(id) {
    const g = this._groups.find((x) => x.items.some((i) => i.id === String(id)));
    if (!g) return;
    if (this._closed.delete(g.id)) this.update();
    const row = this._row(id);
    row.scrollIntoView({ block: 'nearest' });
    wash(row.querySelector('.wash'));
  }

  /** Take the ticked lines away: they shrink out one after the other and the rest closes up. */
  async clear() {
    const ids = this._groups.flatMap((g) => g.items).filter((i) => i.done).map((i) => i.id);
    if (!ids.length || !this.emit('vg-check-clear', { ids }, { cancelable: true })) return;
    await leave(ids.map((id) => this._row(id)).filter(Boolean), this);
    glide(this.shadowRoot, 'li, .g, .ft', () => { this._write(without(this._groups, ids)); this.update(); }, this);
    announce(word(this, 'removed', { n: ids.length }));
  }
}

define('vg-check-list', VgCheckList);
