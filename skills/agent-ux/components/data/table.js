// <vg-table> — a table to read: quiet headers, figures aligned on their right edge, a thick rule above the total. On a phone
// each row becomes a block with its labels. To sort, select or scroll hundreds of rows, use vg-data-table.
import { VgElement, define, html, css, nextId } from '../core/element.js';
import { frameStyles, frameTop } from './_frame.js';
import { arrive, staggerMs } from '../inputs/_util.js';
import { cellText, isNumeric, safeUrl } from './_logic.js';
import { word } from './_words.js';

export class VgTable extends VgElement {
  static props = {
    /** Title of the table */
    label: String,
    /** Small capitals on the top strip */
    kicker: String,
    /** [{ key, label, type?: text|number|money, unit?, currency?, decimals? }]: the first one names the row */
    columns: Array,
    /** Row objects, read by column key. `id` keeps a row's identity, `href` makes its name a link. */
    rows: Array,
    /** The last row, by column key: { item: 'Total', price: 84 } */
    total: Object,
    /** Language of the figures: "fr-FR". Empty: the page's. */
    locale: String,
    /** What to say when there are no rows. Empty: "Nothing to show.", in the language of the page. */
    empty: String,
    /** { nothing?: string, none?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [frameStyles, css`
    :host { display: block; container-type: inline-size; }
    table { width: 100%; border-collapse: collapse; font-size: var(--vg-text-md); }
    th, td { padding: var(--vg-s-4) var(--vg-s-5); text-align: left; vertical-align: baseline; overflow-wrap: anywhere; font-weight: inherit; }
    :is(th, td):first-child { padding-left: var(--pad); }
    :is(th, td):last-child { padding-right: var(--pad); }
    thead th { padding-block: var(--vg-s-4); font-family: var(--vg-caps-font, inherit); font-size: var(--vg-text-xs); font-weight: var(--vg-caps-weight, 600); color: var(--vg-fg-2); border-bottom: max(1px, var(--vg-border-w, 1px)) solid var(--vg-line-strong); white-space: nowrap; }
    tbody tr + tr > * { border-top: var(--vg-border); }
    tbody th { font-weight: 600; }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    td.num { font-family: inherit; }
    @media (hover: hover) { tbody tr:hover { background: color-mix(in srgb, var(--vg-ink-soft) 45%, transparent); } }
    tfoot :is(th, td) { border-top: max(3px, calc(var(--vg-border-w, 1px) * 1.5)) solid var(--vg-fg); font-weight: 700; padding-block: var(--vg-s-5); }
    .nil { color: var(--vg-fg-3); }
    .end { height: var(--vg-s-3); }
    /* Phone: one block per row, each value beside its label */
    @container (max-width: 460px) {
      thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      table, tbody, tfoot { display: block; }
      tr { display: grid; gap: var(--vg-s-2); padding: var(--vg-s-5) var(--pad); }
      tbody tr + tr { border-top: var(--vg-border); }
      tr > *, tbody tr + tr > *, tfoot tr > * { display: flex; justify-content: space-between; gap: var(--vg-s-5); padding: 0; border: 0; white-space: normal; text-align: right; }
      tr > *:first-child, tr > *:last-child { padding-inline: 0; }
      tr > th { justify-content: flex-start; text-align: left; font-size: var(--vg-text-lg); line-height: var(--vg-leading-tight); }
      td::before { content: attr(data-label); flex: none; max-width: 50%; text-align: left; font-weight: 400; color: var(--vg-fg-2); }
      td.void { display: none; }
      tfoot tr { border-top: max(3px, calc(var(--vg-border-w, 1px) * 1.5)) solid var(--vg-fg); }
    }
  `];

  constructor() {
    super();
    this._uid = nextId('tab');
  }

  render() {
    const cols = (Array.isArray(this.columns) ? this.columns : []).filter((c) => c?.key);
    const rows = (Array.isArray(this.rows) ? this.rows : []).filter(Boolean);
    const loc = this.locale || undefined;
    const cell = (c, r, first) => {
      const t = cellText(r[c.key], c, loc);
      const cls = isNumeric(c) ? 'num' : '';
      if (first) {
        const to = safeUrl(r.href);
        return html`<th scope="row" role="rowheader" class="${cls}">${to ? html`<a href="${to}">${t}</a>` : t}</th>`;
      }
      return html`<td role="cell" class="${cls} ${t ? '' : 'void'}" data-label="${c.label}">${t || html`<span class="nil" aria-label="${word(this, 'none')}">–</span>`}</td>`;
    };
    // The roles are written out: stacking the rows with CSS would otherwise take the table away from a screen reader.
    return html`
      <section class="frame">
        ${frameTop({ kicker: this.kicker, title: this.label, id: `${this._uid}-t` })}
        ${rows.length && cols.length
          ? html`<table role="table" data-key="t" ${this.label ? html`aria-labelledby="${this._uid}-t"` : ''}>
              <thead role="rowgroup"><tr role="row">${cols.map((c) => html`<th scope="col" role="columnheader" class="${isNumeric(c) ? 'num' : ''}">${c.label}</th>`)}</tr></thead>
              <tbody role="rowgroup">${rows.map((r, i) => html`<tr role="row" data-key="r-${r.id ?? i}">${cols.map((c, k) => cell(c, r, k === 0))}</tr>`)}</tbody>
              ${this.total ? html`<tfoot role="rowgroup"><tr role="row">${cols.map((c, k) => (k === 0 ? cell(c, this.total, true) : html`<td role="cell" class="${isNumeric(c) ? 'num' : ''} ${cellText(this.total[c.key], c, loc) ? '' : 'void'}" data-label="${c.label}">${cellText(this.total[c.key], c, loc)}</td>`))}</tr></tfoot>` : ''}
            </table>${this.total ? '' : html`<div class="end"></div>`}`
          : html`<p class="none" data-key="none">${this.empty || word(this, 'nothing')}</p>`}
      </section>`;
  }

  updated() {
    const keys = this.$$('tbody tr').map((r) => r.dataset.key);
    if (this._seen?.size) this.$$('tbody tr').filter((r) => !this._seen.has(r.dataset.key)).forEach((r, k) => arrive(r, { rise: 4, delay: staggerMs(this, k) }));
    this._seen = new Set(keys);
  }
}

define('vg-table', VgTable);
