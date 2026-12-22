// <vg-data-table> — a compact table for what an agent found: sortable, selectable, numbers
// right-aligned in tabular figures, long cells truncated with the full text one hover away.
// It scrolls inside its own box, in both directions, and says so when columns are out of view.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from './_icons.js';
import { formatAmount } from './_util.js';

// Header and row height in px (the rule is inside it). The scroll box is cut on a row boundary.
const ROW_H = 32;

const NUMERIC = new Set(['number', 'money']);
const BOX = html`<span class="box" aria-hidden="true"><span class="on">${icon('check', 12)}</span><span class="some">${icon('minus', 12)}</span></span>`;
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/** Display text of one cell. Exported for hosts that print the same data elsewhere. */
export function formatCell(value, column = {}) {
  if (value === null || value === undefined || value === '') return '';
  if (column.type === 'money' && typeof value === 'number') {
    return formatAmount(value, column.currency || 'EUR');
  }
  if (column.type === 'number' && typeof value === 'number') return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
  if (column.type === 'date') {
    const t = typeof value === 'number' ? value : Date.parse(value);
    if (!Number.isNaN(t)) return new Date(t).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return String(value);
}

/** Sorted copy of rows by one column; empty cells always last. dir: 'asc' | 'desc'. `pick` reads the row out of a wrapper. */
export function sortRows(rows, column, dir, pick = (r) => r) {
  if (!column || !dir) return rows;
  const sign = dir === 'desc' ? -1 : 1;
  const key = column.key;
  const numeric = NUMERIC.has(column.type);
  const val = (r) => {
    const v = pick(r)?.[key];
    if (v === null || v === undefined || v === '') return null;
    if (numeric) return typeof v === 'number' ? v : Number(v);
    if (column.type === 'date') return typeof v === 'number' ? v : Date.parse(v);
    return v;
  };
  return rows
    .map((r, i) => ({ r, i, v: val(r) }))
    .sort((a, b) => {
      if (a.v === null || b.v === null) return a.v === b.v ? a.i - b.i : a.v === null ? 1 : -1;
      const c = typeof a.v === 'number' && typeof b.v === 'number' ? a.v - b.v : collator.compare(String(a.v), String(b.v));
      return c ? c * sign : a.i - b.i;
    })
    .map((x) => x.r);
}

export class VgDataTable extends VgElement {
  static props = {
    /** [{ key, label, type?: text|number|money|date, currency?, sortable?: false, sum?: true }] */
    columns: Array,
    /** Row objects, read by column key */
    rows: Array,
    /** Field that identifies a row (falls back to its position) */
    rowKey: { type: String, default: 'id' },
    /** Name of the table, shown above it and read as its caption */
    caption: String,
    /** Add a checkbox per row and a selection summary */
    selectable: Boolean,
    /** Selected row keys */
    selected: Array,
    /** Column key the rows are sorted by */
    sortKey: String,
    /** asc | desc */
    sortDir: String,
    /** Height of the scrolling box in px (0: grow with the rows) */
    maxHeight: { type: Number, default: 360 },
    /** Rows added per slice while a large table renders */
    chunk: { type: Number, default: 60 },
    /** Line shown when there are no rows */
    emptyText: { type: String, default: 'No rows to show.' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .wrap { position: relative; background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: hidden; }
    .bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-5); min-height: 36px;
      padding: var(--vg-s-2) var(--vg-s-5); border-bottom: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-2);
    }
    .bar strong { color: var(--vg-fg); font-weight: 600; font-size: var(--vg-text-sm); }
    .bar[data-on] { background: var(--vg-ink-soft); color: var(--vg-fg); }
    .bar .btn { margin-left: auto; }
    .scroller { overflow: auto; overscroll-behavior: contain; position: relative; }
    .scroller:focus-visible { box-shadow: inset var(--vg-focus); }
    table { border-collapse: separate; border-spacing: 0; width: 100%; font-size: var(--vg-text-sm); }
    th, td { padding: 0 var(--vg-s-5); height: 32px; text-align: left; white-space: nowrap; border-bottom: var(--vg-border); }
    tbody tr:last-child td { border-bottom: 0; }
    th {
      position: sticky; top: 0; z-index: 1; background: var(--vg-surface-2); padding: 0;
      font-size: var(--vg-text-2xs); font-weight: 600; letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; color: var(--vg-fg-2);
      border-bottom: 1px solid var(--vg-line-strong);
    }
    th .plain { display: block; padding: 0 var(--vg-s-5); }
    .sort {
      display: flex; align-items: center; gap: var(--vg-s-2); width: 100%; height: 32px; padding: 0 var(--vg-s-5);
      border: 0; background: none; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; cursor: pointer;
    }
    .sort:hover { color: var(--vg-fg); background: var(--vg-line); }
    .sort:focus-visible { box-shadow: inset var(--vg-focus); }
    .sort svg { color: var(--vg-fg-3); }
    th[aria-sort="ascending"] .sort, th[aria-sort="descending"] .sort { color: var(--vg-ink); }
    th[aria-sort="ascending"] .sort svg, th[aria-sort="descending"] .sort svg { color: var(--vg-ink); }
    .numcol, .numcol .sort { text-align: right; justify-content: flex-end; font-variant-numeric: tabular-nums; }
    td.numcol { font-variant-numeric: tabular-nums; }
    .sel { width: 36px; padding: 0 0 0 var(--vg-s-5); }
    /* A drawn checkbox: the native one is a grey filled square in dark and reads as ticked. */
    .sel label { position: relative; display: grid; place-items: center start; width: 24px; height: 28px; cursor: pointer; }
    .sel input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .sel .box {
      display: grid; place-items: center; width: 16px; height: 16px; border: 1.5px solid var(--vg-line-strong); border-radius: var(--vg-radius-sm);
      background: var(--vg-surface); color: var(--vg-on-ink);
    }
    .sel .box span { display: none; }
    .sel label:hover .box { border-color: var(--vg-fg-2); }
    .sel input:checked + .box, .sel input:indeterminate + .box { background: var(--vg-ink); border-color: var(--vg-ink); }
    .sel input:checked:not(:indeterminate) + .box .on, .sel input:indeterminate + .box .some { display: grid; }
    .sel input:focus-visible + .box { box-shadow: var(--vg-focus); }
    td .truncate { display: block; max-width: 32ch; }
    @container (max-width: 520px) { td .truncate { max-width: 22ch; } th, td { padding: 0 var(--vg-s-4); } .sort { padding: 0 var(--vg-s-4); } .sel { padding-left: var(--vg-s-4); } }
    tbody tr:hover td { background: var(--vg-surface-2); }
    tr[aria-selected="true"] td { background: var(--vg-ink-soft); }
    tr[aria-selected="true"]:hover td { background: var(--vg-ink-soft); }
    .empty td { height: 72px; color: var(--vg-fg-3); text-align: center; white-space: normal; }
    /* Sideways scroll buttons live in the bar, so they never sit on top of a column header. */
    .nav { display: none; margin-left: auto; gap: var(--vg-s-1); }
    .bar .btn + .nav { margin-left: 0; }
    .wrap[data-more-left] .nav, .wrap[data-more-right] .nav { display: inline-flex; }
    .nav .btn[aria-disabled="true"] { color: var(--vg-fg-3); cursor: default; }
    .nav .l svg { transform: rotate(180deg); }
    .body { position: relative; }
    /* The edge of a table that continues is drawn as a hard line, so it reads as "cut", not as a margin. */
    .wrap[data-more-right] .body::after, .wrap[data-more-left] .body::before {
      content: ""; position: absolute; top: 0; bottom: 0; width: 2px; background: var(--vg-line-strong); z-index: 1; pointer-events: none;
    }
    .wrap[data-more-right] .body::after { right: 0; }
    .wrap[data-more-left] .body::before { left: 0; }
    .foot { padding: var(--vg-s-3) var(--vg-s-5); border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-2); display: flex; gap: var(--vg-s-5); flex-wrap: wrap; }
    .foot { display: none; }
    .foot[data-drawing], .wrap[data-more-left] .foot, .wrap[data-more-right] .foot, .wrap[data-more-down] .foot, .wrap[data-more-up] .foot { display: flex; }
    .foot .hint { display: none; align-items: center; gap: var(--vg-s-2); }
    .foot .hint.rows { margin-right: auto; }
    .wrap[data-more-left] .foot .hint.cols, .wrap[data-more-right] .foot .hint.cols { display: inline-flex; }
    .wrap[data-more-down] .foot .hint.rows, .wrap[data-more-up] .foot .hint.rows { display: inline-flex; }
    /* Rows continue below: the same hard line as the sideways cut. */
    .wrap[data-more-down] .foot { border-top: 2px solid var(--vg-line-strong); }
  `;

  constructor() {
    super();
    this._limit = 0;
    this._sel = new Set();
    this._cache = null;
  }

  changed(name, value) {
    if (name === 'rows') {
      this._limit = 0;
      this._cache = null;
      const keys = new Set((value || []).map((r, i) => this._keyOf(r, i)));
      this._sel = new Set([...this._sel].filter((k) => keys.has(k)));
    }
    if (name === 'selected') this._sel = new Set((value || []).map(String));
    if (name === 'columns' || name === 'sortKey' || name === 'sortDir') this._cache = null;
  }

  connected() {
    this._ro = new ResizeObserver(() => this._edges());
    this._ro.observe(this);
  }
  disconnected() {
    this._ro?.disconnect();
    clearTimeout(this._grow);
  }

  _keyOf(row, i) {
    const k = row?.[this.rowKey || 'id'];
    return k === undefined || k === null ? `#${i}` : String(k);
  }

  get _cols() { return (Array.isArray(this.columns) ? this.columns : []).filter((c) => c && c.key); }

  get _sorted() {
    if (!this._cache) {
      const rows = Array.isArray(this.rows) ? this.rows : [];
      const keyed = rows.map((row, i) => ({ row, key: this._keyOf(row, i) }));
      const col = this._cols.find((c) => c.key === this.sortKey);
      const dir = this.sortDir === 'asc' || this.sortDir === 'desc' ? this.sortDir : '';
      this._cache = col && dir ? sortRows(keyed, col, dir, (k) => k.row) : keyed;
    }
    return this._cache;
  }

  /** Keys of the selected rows, in table order. */
  get selectedKeys() { return this._sorted.filter((r) => this._sel.has(r.key)).map((r) => r.key); }

  render() {
    const cols = this._cols;
    const all = this._sorted;
    const limit = Math.min(all.length, Math.max(this._limit, this.chunk || 60));
    const shown = all.slice(0, limit);
    const picked = this._sel.size;
    const sums = cols.filter((c) => c.sum && NUMERIC.has(c.type));
    const total = (c, only) => all.reduce((t, r) => t + (only && !this._sel.has(r.key) ? 0 : Number(r.row[c.key]) || 0), 0);
    const name = this.caption || 'Results';
    const rowWord = (n) => `${new Intl.NumberFormat().format(n)} ${n === 1 ? 'row' : 'rows'}`;

    return html`
      <div class="wrap">
        <div class="bar" ${picked ? 'data-on' : ''}>
          ${picked
            ? html`<strong class="num">${picked} of ${all.length} selected</strong>
                ${sums.map((c) => html`<span class="num">${c.label}: ${formatCell(total(c, true), c)}</span>`)}
                <button class="btn btn-sm btn-ghost" data-click="clear">${icon('x', 12)} Clear selection</button>`
            : html`<strong>${name}</strong><span class="num">${rowWord(all.length)}</span>
                ${sums.map((c) => html`<span class="num">${c.label}: ${formatCell(total(c, false), c)}</span>`)}`}
          <span class="nav">
            <button class="btn btn-sm btn-ghost btn-icon l" data-click="nudge" data-dir="-1" aria-label="Show columns to the left">${icon('chevron-right', 14)}</button>
            <button class="btn btn-sm btn-ghost btn-icon r" data-click="nudge" data-dir="1" aria-label="Show columns to the right">${icon('chevron-right', 14)}</button>
          </span>
        </div>
        <div class="body">
          <div class="scroller" tabindex="0" role="region" aria-label="${name}, scrollable table" style="${this.maxHeight > 0 ? `max-height:${Math.max(2, Math.floor(this.maxHeight / ROW_H)) * ROW_H}px` : ''}">
            <table>
              <caption class="sr-only">${name}</caption>
              <thead>
                <tr>
                  ${this.selectable
                    ? html`<th class="sel" scope="col"><label><input type="checkbox" data-change="toggleAll" ${all.length && picked === all.length ? 'checked' : ''} aria-label="Select all ${all.length} rows">${BOX}</label></th>`
                    : ''}
                  ${cols.map((c) => this._head(c))}
                </tr>
              </thead>
              <tbody>
                ${shown.length
                  ? shown.map((r) => this._row(r, cols))
                  : html`<tr class="empty"><td colspan="${cols.length + (this.selectable ? 1 : 0) || 1}">${this.emptyText}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
        <div class="foot" ${limit < all.length ? 'data-drawing' : ''}>
          ${limit < all.length ? html`<span class="num">Drawing rows: ${limit} of ${all.length}</span>` : ''}
          <span class="hint rows num" data-ref="rowsHint"></span>
          <span class="hint cols">${icon('arrow-right', 12)} More columns: scroll sideways</span>
        </div>
      </div>
    `;
  }

  _head(c) {
    const active = this.sortKey === c.key && (this.sortDir === 'asc' || this.sortDir === 'desc');
    const sort = active ? (this.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    const cls = NUMERIC.has(c.type) ? 'numcol' : '';
    if (c.sortable === false) return html`<th scope="col" class="${cls}"><span class="plain">${c.label || c.key}</span></th>`;
    const mark = active ? icon(this.sortDir === 'asc' ? 'arrow-up' : 'arrow-down', 12) : glyph('sort', 12);
    return html`<th scope="col" class="${cls}" aria-sort="${sort}">
      <button class="sort" data-click="sort" data-col="${c.key}">${c.label || c.key} ${mark}</button>
    </th>`;
  }

  _row({ row, key }, cols) {
    const on = this._sel.has(key);
    return html`<tr data-key="r-${key}" ${this.selectable ? html`aria-selected="${on ? 'true' : 'false'}"` : ''}>
      ${this.selectable
        ? html`<td class="sel"><label><input type="checkbox" data-change="toggle" data-row="${key}" ${on ? 'checked' : ''} aria-label="Select row ${formatCell(row[cols[0]?.key], cols[0])}">${BOX}</label></td>`
        : ''}
      ${cols.map((c) => {
        const text = formatCell(row[c.key], c);
        if (NUMERIC.has(c.type)) return html`<td class="numcol">${text}</td>`;
        return html`<td><span class="truncate" ${text.length > 24 ? html`title="${text}"` : ''}>${text}</span></td>`;
      })}
    </tr>`;
  }

  updated() {
    const sc = this.$('.scroller');
    if (sc && !sc.__vgScroll) {
      sc.__vgScroll = true;
      sc.addEventListener('scroll', () => this._edges(), { passive: true });
    }
    const all = this.$('thead input[type="checkbox"]');
    if (all) all.indeterminate = this._sel.size > 0 && this._sel.size < this._sorted.length;
    this._edges();
    // Chunked rendering: a large table is drawn a slice per frame, so the first paint is immediate.
    const total = this._sorted.length;
    const limit = Math.max(this._limit, this.chunk || 60);
    if (limit < total) {
      // A timer, not requestAnimationFrame: frames stop in a background tab and the table would stay partial.
      clearTimeout(this._grow);
      this._grow = setTimeout(() => {
        this._limit = Math.min(total, limit + (this.chunk || 60));
        this.requestUpdate();
      }, 16);
    }
  }

  // Say when columns are out of view: an edge line, a button on that side, and a line in the footer.
  _edges() {
    const sc = this.$('.scroller');
    const wrap = this.$('.wrap');
    if (!sc || !wrap) return;
    wrap.toggleAttribute('data-more-left', sc.scrollLeft > 1);
    wrap.toggleAttribute('data-more-right', sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 1);
    const up = sc.scrollTop > 1;
    const down = sc.scrollTop + sc.clientHeight < sc.scrollHeight - 1;
    wrap.toggleAttribute('data-more-up', up);
    wrap.toggleAttribute('data-more-down', down);
    for (const b of wrap.querySelectorAll('.nav .btn')) {
      b.setAttribute('aria-disabled', wrap.hasAttribute(b.classList.contains('l') ? 'data-more-left' : 'data-more-right') ? 'false' : 'true');
    }
    // Which rows are in view, so a table cut at the bottom says that it continues.
    const hint = wrap.querySelector('.hint.rows');
    if (hint && (up || down)) {
      const total = this._sorted.length;
      const first = Math.min(total, Math.floor(sc.scrollTop / ROW_H) + 1);
      const last = Math.min(total, Math.floor((sc.scrollTop + sc.clientHeight - ROW_H) / ROW_H));
      const text = `Rows ${first} to ${last} of ${total}${down ? ': scroll for more' : ''}`;
      if (hint.textContent !== text) hint.textContent = text;
    }
  }

  nudge(e, el) {
    const sc = this.$('.scroller');
    sc.scrollBy({ left: Number(el.dataset.dir) * Math.max(160, sc.clientWidth * 0.6), behavior: 'auto' });
  }

  sort(e, el) {
    const key = el.dataset.col;
    // asc -> desc -> unsorted
    const dir = this.sortKey !== key ? 'asc' : this.sortDir === 'asc' ? 'desc' : this.sortDir === 'desc' ? '' : 'asc';
    this.sortKey = dir ? key : '';
    this.sortDir = dir;
    const label = this._cols.find((c) => c.key === key)?.label || key;
    announce(dir ? `Sorted by ${label}, ${dir === 'asc' ? 'ascending' : 'descending'}` : 'Sorting removed');
    this.emit('vg-table-sort', { key: this.sortKey, dir });
  }

  toggle(e, input) {
    if (input.checked) this._sel.add(input.dataset.row);
    else this._sel.delete(input.dataset.row);
    this._changedSelection();
  }

  toggleAll(e, input) {
    this._sel = input.checked ? new Set(this._sorted.map((r) => r.key)) : new Set();
    this._changedSelection();
  }

  clear() {
    this._sel = new Set();
    this._changedSelection();
    this.$('.scroller')?.focus();
  }

  _changedSelection() {
    this.requestUpdate();
    const keys = this.selectedKeys;
    const byKey = new Map(this._sorted.map((r) => [r.key, r.row]));
    this.emit('vg-table-select', { keys, rows: keys.map((k) => byKey.get(k)) });
  }
}

define('vg-data-table', VgDataTable);
