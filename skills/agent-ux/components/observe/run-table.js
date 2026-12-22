// <vg-run-table> — the past runs of an agent as a dense, sortable list: what it was asked, how it ended,
// how long it took, how often a person had to step in (approvals asked, edited, refused; actions undone),
// and what it cost. Five hundred rows are rendered in chunks so the first screen is instant.
import { define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, fmtCost } from './_base.js';
import { RUN_STATUS, sortRows, filterRuns, statusCounts, nextSort, fmtMs, dateTime, plural } from './_util.js';

const COLS = [
  { key: 'status', label: 'Status', cls: 'c-st' },
  { key: 'goal', label: 'Goal', cls: 'c-goal' },
  { key: 'startedAt', label: 'Started', cls: 'c-when', first: 'desc' },
  { key: 'durationMs', label: 'Took', cls: 'c-dur r', first: 'desc' },
  { key: 'steps', label: 'Steps', cls: 'c-steps r', first: 'desc' },
  { key: 'approvals', label: 'Approvals', cls: 'c-appr', first: 'desc', title: 'Approvals asked, and how many were edited or refused' },
  { key: 'undone', label: 'Undone', cls: 'c-undone r', first: 'desc', title: 'Actions a person undid afterwards' },
  { key: 'cost', label: 'Cost', cls: 'c-cost r', first: 'desc' },
];
const FIRST = Object.fromEntries(COLS.filter((c) => c.first).map((c) => [c.key, c.first]));
const FIRST_CHUNK = 60;
const CHUNK = 120;

export class VgRunTable extends VgObserveElement {
  static props = {
    /** [{ id, goal, status: 'done'|'failed'|'timeout'|'stopped'|'running', startedAt, durationMs, steps, approvals: { asked, edited, cancelled }, undone, cost: { model, tools }, agent?, customer? }] */
    runs: Array,
    /** Id of the selected run */
    selected: String,
    /** Status filter: all | done | failed | timeout | stopped | running */
    status: { type: String, default: 'all' },
    /** Free-text filter over goal, id, agent and customer */
    query: String,
    /** Sort column: status | goal | startedAt | durationMs | steps | approvals | undone | cost */
    sort: { type: String, default: 'startedAt' },
    /** asc | desc */
    dir: { type: String, default: 'desc' },
    /** Only runs started in this period: { start, end, label } */
    range: Object,
    /** Tighter rows, no second line */
    compact: { type: Boolean, reflect: true },
    /** Heading of the panel */
    heading: { type: String, default: 'Runs' },
    /** Currency of costs */
    currency: { type: String, default: 'EUR' },
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); }
    .chips { display: flex; flex-wrap: wrap; gap: var(--vg-s-2); }
    .search { position: relative; flex: 1 1 200px; max-width: 320px; margin-left: auto; }
    .search svg { position: absolute; left: var(--vg-s-4); top: 50%; margin-top: -7px; color: var(--vg-fg-3); pointer-events: none; }
    .search .field { height: var(--vg-control-h-sm); padding-left: calc(var(--vg-s-4) + 20px); font-size: var(--vg-text-xs); }
    /* Positioned, so the hidden status words of a narrow table (.st-l) scroll inside it instead of stretching the page */
    .scroll { position: relative; max-height: var(--vg-run-table-max-h, 440px); overflow: auto; }
    table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: var(--vg-text-sm); font-variant-numeric: tabular-nums; table-layout: auto; }
    th { position: sticky; top: 0; z-index: 1; background: var(--vg-surface); text-align: left; padding: 0; border-bottom: var(--vg-border-w, 1px) solid var(--vg-line-strong); white-space: nowrap; }
    th button { display: inline-flex; align-items: center; gap: var(--vg-s-2); width: 100%; min-height: 30px; padding: 0 var(--vg-s-4); border: 0; background: none; cursor: pointer; font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3); }
    th button:hover { color: var(--vg-fg); }
    th button:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); }
    th.r button { justify-content: flex-end; }
    th[aria-sort="ascending"] button, th[aria-sort="descending"] button { color: var(--vg-fg); }
    th .arrow { width: 12px; height: 12px; display: inline-flex; color: var(--vg-fg-3); }
    th:first-child button { padding-left: var(--vg-s-6); }
    td { padding: var(--vg-s-3) var(--vg-s-4); border-bottom: var(--vg-border); vertical-align: top; }
    td:first-child { padding-left: var(--vg-s-6); }
    td:last-child, th:last-child button { padding-right: var(--vg-s-6); }
    tbody tr { cursor: pointer; }
    tbody tr:hover { background: var(--vg-surface-2); }
    tbody tr[aria-current="true"] { background: var(--vg-ink-soft); }
    tbody tr[aria-current="true"] td:first-child { box-shadow: inset 3px 0 0 var(--vg-ink); }
    .r { text-align: right; }
    .c-st { white-space: nowrap; width: 1%; }
    .c-when, .c-dur, .c-steps, .c-undone, .c-cost { white-space: nowrap; width: 1%; }
    .c-appr { white-space: nowrap; width: 1%; }
    .c-goal { min-width: 0; max-width: 0; width: 60%; }
    .goal { display: block; width: 100%; padding: 0; border: 0; background: none; text-align: left; cursor: pointer; font-weight: 550; color: var(--vg-fg); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: var(--vg-radius-sm); }
    .goal:hover { color: var(--vg-ink); }
    .under { display: flex; flex-wrap: wrap; gap: 0 var(--vg-s-4); font-size: var(--vg-text-xs); color: var(--vg-fg-3); margin-top: 1px; }
    .under .narrow { display: none; }
    :host([compact]) .under { display: none; }
    :host([compact]) td { padding-top: var(--vg-s-2); padding-bottom: var(--vg-s-2); }
    .zero { color: var(--vg-fg-3); }
    .ap small { font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-left: var(--vg-s-2); }
    .un { color: var(--vg-warn); font-weight: 600; }
    .foot { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); padding: var(--vg-s-3) var(--vg-s-6); border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .nomatch { padding: var(--vg-s-6); }
    @container (max-width: 820px) {
      .c-steps, .c-undone { display: none; }
    }
    @container (max-width: 640px) {
      .c-appr, .c-when { display: none; }
      .under .narrow { display: inline; }
      :host([compact]) .under { display: flex; }
      :host([compact]) .under .wide { display: none; }
    }
    @container (max-width: 420px) {
      .bar, .foot { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .head { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      td:first-child, th:first-child button { padding-left: var(--vg-s-5); }
      td:last-child, th:last-child button { padding-right: var(--vg-s-5); }
      .c-dur { display: none; }
      .st-l { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .search { max-width: none; margin-left: 0; }
    }
  `];

  changed(name) {
    if (['runs', 'status', 'query', 'sort', 'dir', 'range'].includes(name)) this._limit = FIRST_CHUNK;
  }

  disconnected() {
    super.disconnected();
    cancelAnimationFrame(this._raf);
  }

  get filtered() {
    return sortRows(filterRuns(this.runs || [], { status: this.status, q: this.query, range: this.range }), this.sort, this.dir);
  }

  updated() {
    // Chunked rendering: the rest of a long list arrives over the next frames.
    cancelAnimationFrame(this._raf);
    if ((this._limit || FIRST_CHUNK) < (this._count || 0)) {
      this._raf = requestAnimationFrame(() => {
        this._limit = (this._limit || FIRST_CHUNK) + CHUNK;
        this.requestUpdate();
      });
    }
  }

  render() {
    const all = this.runs || [];
    const rows = this.filtered;
    this._count = rows.length;
    const limit = this._limit || FIRST_CHUNK;
    const counts = statusCounts(all, { q: this.query, range: this.range });
    const statuses = ['all', ...Object.keys(RUN_STATUS).filter((s) => all.some((r) => r.status === s))];
    const filtering = this.status !== 'all' || !!this.query || !!this.range;

    if (!all.length) {
      return html`<section class="panel" aria-label="${this.heading}">
        <header class="head"><h3 class="title">${this.heading}</h3></header>
        <p class="empty"><strong>No runs yet</strong>A run appears here when an agent finishes, fails or is stopped.</p>
      </section>`;
    }

    return html`
      <section class="panel" aria-label="${this.heading}">
        <header class="head">
          <h3 class="title">${this.heading}</h3>
          <p class="sub" role="status">${filtering ? html`${rows.length} of ${plural(all.length, 'run')}` : plural(all.length, 'run')}</p>
        </header>
        <div class="bar">
          <div class="chips" role="group" aria-label="Filter by status">
            ${statuses.map((s) => html`<button class="chip" data-click="onRunStatus" data-status="${s}" aria-pressed="${this.status === s ? 'true' : 'false'}">
              ${s === 'all' ? 'All' : RUN_STATUS[s].label} <span class="n">${counts[s] || 0}</span></button>`)}
            ${this.range ? html`<button class="chip" data-click="onRunRangeClear" aria-pressed="true" aria-label="Remove the period filter: ${this.range.label || 'selected period'}">${this.range.label || 'Selected period'} ${icon('x', 12)}</button>` : ''}
          </div>
          <label class="search">
            <span class="sr-only">Search runs by goal, customer, agent or id</span>
            ${icon('search', 14)}
            <input class="field" type="search" placeholder="Search goal, customer, id" value="${this.query}" data-input="onRunQuery">
          </label>
        </div>

        ${rows.length
          ? html`<div class="scroll">
              <table>
                <thead><tr>
                  ${COLS.map((c) => {
                    const on = this.sort === c.key;
                    return html`<th scope="col" class="${c.cls}" aria-sort="${on ? (this.dir === 'asc' ? 'ascending' : 'descending') : 'none'}">
                      <button data-click="onRunSort" data-col="${c.key}" title="${c.title || ''}">${c.label}<span class="arrow" aria-hidden="true">${on ? icon(this.dir === 'asc' ? 'arrow-up' : 'arrow-down', 12) : ''}</span></button>
                    </th>`;
                  })}
                </tr></thead>
                <tbody>
                  ${rows.slice(0, limit).map((r) => this.row(r))}
                </tbody>
              </table>
            </div>
            <footer class="foot"><span>${limit < rows.length ? `Showing ${limit} of ${rows.length}, the rest is loading` : `${plural(rows.length, 'run')} shown`}</span></footer>`
          : html`<div class="nomatch empty">
              <strong>No run matches</strong>
              ${this.noMatchText()}
              <div><button class="btn btn-sm" data-click="onRunClear">Clear filters</button></div>
            </div>`}
      </section>
    `;
  }

  noMatchText() {
    const parts = [];
    if (this.query) parts.push(`“${this.query}”`);
    if (this.status !== 'all') parts.push(`status “${RUN_STATUS[this.status]?.label || this.status}”`);
    if (this.range) parts.push(this.range.label || 'the selected period');
    return `Nothing for ${parts.join(', ')}.`;
  }

  row(r) {
    const st = RUN_STATUS[r.status] || RUN_STATUS.done;
    const a = r.approvals || {};
    const cost = r.costTotal ?? (r.cost ? (r.cost.model || 0) + (r.cost.tools || 0) : null);
    const extra = [a.edited ? `${a.edited} edited` : '', a.cancelled ? `${a.cancelled} refused` : ''].filter(Boolean).join(', ');
    return html`<tr data-key="${r.id}" data-id="${r.id}" data-click="onRunSelect" aria-current="${r.id === this.selected ? 'true' : 'false'}">
      <td class="c-st"><span class="state" data-s="${st.s}">${icon(st.icon, 14)}<span class="st-l">${st.label}</span></span></td>
      <td class="c-goal">
        <button class="goal" title="${r.goal}">${r.goal}</button>
        <div class="under">
          <span class="mono wide">${r.id}</span>${r.agent ? html`<span class="wide">${r.agent}</span>` : ''}
          <span class="narrow">${dateTime(r.startedAt)}</span>
          ${a.asked ? html`<span class="narrow">${plural(a.asked, 'approval')}${extra ? ` (${extra})` : ''}</span>` : ''}
          ${r.undone ? html`<span class="narrow un">${r.undone} undone</span>` : ''}
        </div>
      </td>
      <td class="c-when">${dateTime(r.startedAt)}</td>
      <td class="c-dur r">${fmtMs(r.durationMs)}</td>
      <td class="c-steps r">${r.steps ?? '–'}</td>
      <td class="c-appr">${a.asked ? html`<span class="ap">${a.asked}${extra ? html`<small>${extra}</small>` : ''}</span>` : html`<span class="zero" aria-label="none">–</span>`}</td>
      <td class="c-undone r">${r.undone ? html`<span class="un">${r.undone}</span>` : html`<span class="zero" aria-label="none">–</span>`}</td>
      <td class="c-cost r">${cost == null ? '–' : fmtCost(cost, this.currency)}</td>
    </tr>`;
  }

  notify() {
    this.emit('vg-run-filter', { status: this.status, query: this.query, sort: this.sort, dir: this.dir, range: this.range, count: this.filtered.length });
  }

  onRunStatus(e, el) {
    this.status = el.dataset.status;
    announce(`${plural(this.filtered.length, 'run')} shown`);
    this.notify();
  }
  onRunQuery(e, el) {
    this.query = el.value;
    this.notify();
  }
  onRunRangeClear() {
    this.range = null;
    this.notify();
  }
  onRunClear() {
    this.status = 'all';
    this.query = '';
    this.range = null;
    const input = this.$('.search input');
    if (input) input.value = '';
    announce('Filters cleared');
    this.notify();
    queueMicrotask(() => this.$('.search input')?.focus());
  }
  onRunSort(e, el) {
    const next = nextSort({ key: this.sort, dir: this.dir }, el.dataset.col, FIRST);
    this.sort = next.key;
    this.dir = next.dir;
    const col = COLS.find((c) => c.key === next.key);
    announce(`Sorted by ${col.label}, ${next.dir === 'asc' ? 'ascending' : 'descending'}`);
    this.notify();
  }
  onRunSelect(e, el) {
    const run = (this.runs || []).find((r) => r.id === el.dataset.id);
    if (!run) return;
    this.selected = run.id;
    this.emit('vg-run-select', { id: run.id, run });
  }
}

define('vg-run-table', VgRunTable);
