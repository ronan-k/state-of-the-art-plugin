// <vg-timeline> — every receipt in order, outside the chat: the answer to "what did it do while
// I was away?". A summary first, then filters, then the receipts grouped by stretch of activity.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { icon } from '../core/icons.js';
import {
  afterStyles, RECEIPT_STATUSES, RECEIPT_TIERS, filterReceipts, filterCounts, sortReceipts, groupReceipts,
  groupSummary, timelineSummary, timelineChrome, PENDING_KIND_LABEL, noMatchLabel, plural, toMs, tierLabel, showFilters,
} from './_after-util.js';
import './receipt.js';

const STATUS_LABEL = { done: 'Done', running: 'Running', undone: 'Undone', failed: 'Failed' };
const STATUS_ICON = { done: 'circle-check', running: 'circle-dot', undone: 'undo', failed: 'circle-x' };

export class VgTimeline extends VgElement {
  static props = {
    /** Receipt[]: { id, action, target, tier, status, at, agent, href?, undoUntil?, noUndoReason?, attempted?, edited? } */
    receipts: Array,
    /** What is waiting for the user right now: [{ label, kind: 'approval'|'question'|'plan'|'failure' }]. Stated first in the summary. */
    pending: Array,
    /** When the user left (ms or ISO). Everything after it is grouped as "While you were away". */
    since: String,
    /** Minutes without activity that start a new group */
    gap: { type: Number, default: 30 },
    /** Receipts rendered at first and added by "Show more" */
    chunk: { type: Number, default: 50 },
    /** newest | oldest first */
    order: { type: String, default: 'newest' },
    /** Heading */
    label: { type: String, default: 'Activity' },
    /** Search and filter chips: auto (shown from 8 receipts) | always | never */
    filters: { type: String, default: 'auto' },
  };

  static styles = [afterStyles(), css`
    .top { display: grid; gap: var(--vg-s-2); margin-bottom: var(--vg-s-5); }
    .top h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    /* One line of counting: totals, what can still be undone, and whether anything needs a look. */
    .sum { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-1) var(--vg-s-5); color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .sum b { color: var(--vg-fg); font-weight: 600; }
    .sum .bad { color: var(--vg-fail); font-weight: 600; }
    .sum .sep { color: var(--vg-fg-3); }
    .att { display: inline-flex; align-items: center; gap: var(--vg-s-3); color: var(--vg-fail); font-weight: 550; font-size: var(--vg-text-sm); }
    .att[data-calm] { color: var(--vg-ok); }
    .att[data-wait] { color: var(--vg-costly); align-items: flex-start; }
    .att svg { flex: none; }
    .att[data-wait] svg { margin-top: 3px; }
    .att span { min-width: 0; overflow-wrap: anywhere; }
    /* What waits is a short list: a kind, then the host's words. Nothing is glued behind a colon. */
    .waits { display: grid; gap: var(--vg-s-1); margin: var(--vg-s-1) 0 0 calc(14px + var(--vg-s-3)); font-size: var(--vg-text-sm); color: var(--vg-fg); }
    .waits li { display: flex; gap: var(--vg-s-3); align-items: baseline; overflow-wrap: anywhere; min-width: 0; }
    .waits .k { flex: none; color: var(--vg-fg-3); font-size: var(--vg-text-2xs); font-weight: 600; min-width: 7ch; }
    .waits [data-k="failure"] .k { color: var(--vg-fail); }

    .filters { display: grid; grid-template-columns: minmax(160px, 240px) minmax(0, 1fr); gap: var(--vg-s-4) var(--vg-s-6); align-items: start; padding: var(--vg-s-4) 0; border-top: var(--vg-border); border-bottom: var(--vg-border); }
    .search { position: relative; }
    .search svg { position: absolute; left: var(--vg-s-4); top: 8px; color: var(--vg-fg-3); pointer-events: none; }
    .search .field { padding-left: calc(var(--vg-s-4) + 16px + var(--vg-s-3)); }
    .chips { display: flex; flex-wrap: wrap; gap: var(--vg-s-3) var(--vg-s-6); align-items: center; }
    .set { display: flex; flex-wrap: wrap; gap: var(--vg-s-2); align-items: center; }
    .set > .caps { margin-right: var(--vg-s-2); }
    .count { display: flex; align-items: center; gap: var(--vg-s-4); min-height: 28px; margin: var(--vg-s-4) 0 0; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .count .btn { margin-left: calc(var(--vg-s-3) * -1); }

    .rule { display: flex; align-items: center; gap: var(--vg-s-4); margin: var(--vg-s-5) 0 var(--vg-s-3); font-size: var(--vg-text-xs); font-weight: 600; color: var(--vg-fg-2); }
    .rule::after { content: ""; flex: 1; height: 1px; background: var(--vg-line); }
    .rule[data-away] { color: var(--vg-ink); }
    .rule[data-away]::after { background: var(--vg-ink); }
    .rule .bad { color: var(--vg-fail); }
    .list { display: grid; gap: var(--vg-s-3); }
    .top + section > .list:first-child, .filters + section > .list:first-child { margin-top: var(--vg-s-4); }
    .more { display: flex; align-items: center; gap: var(--vg-s-5); margin-top: var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .blank { padding: var(--vg-s-7) var(--vg-s-6); border: 1px dashed var(--vg-line-strong); border-radius: var(--vg-radius); margin-top: var(--vg-s-5); }
    .blank .empty { padding: 0; }
    .blank .btn { margin-top: var(--vg-s-4); }
    @container (max-width: 560px) { .filters { grid-template-columns: 1fr; } .search { max-width: none; } }
  `];

  constructor() {
    super();
    this._statuses = [];
    this._tiers = [];
    this._query = '';
    this._shown = 0;
    this._over = {}; // id -> status applied locally after an accepted undo
    // A receipt's vg-undo passes through here on its way to the host: name the receipt, and once the
    // host has had its say, remember the new status so the next render does not put "Done" back.
    this.shadowRoot.addEventListener('vg-undo', (e) => {
      const el = e.composedPath().find((n) => n.localName === 'vg-receipt');
      const id = el?.dataset.id;
      const receipt = (this.receipts || []).find((r) => String(r.id) === id);
      if (receipt) Object.assign(e.detail, { id: receipt.id, receipt });
      queueMicrotask(() => {
        if (e.defaultPrevented || id == null) return;
        this._over = { ...this._over, [id]: 'undone' };
        this.requestUpdate();
      });
    });
  }

  changed(name) {
    if (name === 'receipts') this._over = {};
  }

  /** Receipts with local undo results applied. */
  get items() {
    return (this.receipts || []).map((r) => (this._over[r.id] ? { ...r, status: this._over[r.id] } : r));
  }

  get filter() {
    return { statuses: this._statuses, tiers: this._tiers, query: this._query };
  }

  render() {
    const all = this.items;
    const chunk = Math.max(1, this.chunk || 50);
    const sum = timelineSummary(all, Date.now(), this.pending);
    // What waits for the user comes first, as a short list (one item or several: the host's label is
    // never appended to a sentence, so whatever it contains cannot make a double colon).
    const needs = !sum.pending.length ? '' : html`
        <div class="waiting" role="status">
          <p class="att" data-wait>${icon('hand', 14)}<span>${sum.waiting}</span></p>
          <ul class="waits">${sum.pending.map((p) => html`<li data-k="${p.kind}"><span class="k">${PENDING_KIND_LABEL[p.kind]}</span><span>${p.label}</span></li>`)}</ul>
        </div>`;
    // The counts are one line. Failed and still running are marked inside it instead of being repeated
    // on a line of their own; the green words are only said when nothing is waiting, failed or running.
    const [head, tail = ''] = sum.text.split(/:(.*)/s);
    const parts = tail.split(',').map((t) => t.trim()).filter(Boolean);
    const counted = html`
      <p class="sum">
        <span><b>${head}</b>${parts.length ? ': ' : ''}${parts.map((t, i) => html`${i ? ', ' : ''}${/ failed$/.test(t) ? html`<span class="bad">${t}</span>` : t}`)}</span>
        ${sum.undoable ? html`<span><span class="sep" aria-hidden="true">· </span>${sum.undoable} can still be undone</span>` : ''}
        ${sum.calm ? html`<span class="att" data-calm>${icon('check', 14)}<span>Nothing needs your attention</span></span>` : ''}
      </p>`;
    const counts = filterCounts(all, this.filter);
    const matched = sortReceipts(filterReceipts(all, this.filter), this.order);
    const limit = Math.max(chunk, this._shown);
    const page = matched.slice(0, limit);
    const groups = groupReceipts(page, { gapMs: (this.gap || 30) * 60_000, since: this.since });
    const filtered = this._statuses.length || this._tiers.length || this._query.trim();
    const rest = matched.length - page.length;
    const chrome = timelineChrome({ total: all.length, shown: page.length, filtered: !!filtered, groups });

    if (!all.length) {
      return html`
        <section aria-label="${this.label}">
          <header class="top"><h3>${this.label}</h3>${needs}</header>
          <div class="blank"><p class="empty"><strong>No actions yet</strong>Everything the agent does is listed here with its proof and, while it lasts, an Undo.</p></div>
        </section>`;
    }

    return html`
      <section aria-label="${this.label}">
        <header class="top">
          <h3>${this.label}</h3>
          ${needs}
          ${counted}
        </header>

        ${showFilters(this.filters, all.length) ? html`
        <div class="filters" role="search" aria-label="Filter actions">
          <div class="search">
            ${icon('search', 16)}
            <label class="sr-only" for="q">Search actions, targets and agents</label>
            <input class="field" id="q" type="search" placeholder="Search actions" autocomplete="off" value="${this._query}" data-input="search" data-keydown="searchKey">
          </div>
          <div class="chips">
            <div class="set" role="group" aria-label="Status">
              <span class="caps" aria-hidden="true">Status</span>
              ${RECEIPT_STATUSES.map((s) => html`
                <button class="chip" type="button" data-click="toggleStatus" data-v="${s}" aria-pressed="${this._statuses.includes(s) ? 'true' : 'false'}" ${counts.status[s] ? '' : html`data-zero`}>
                  ${icon(STATUS_ICON[s], 14)} ${STATUS_LABEL[s]} <span class="n">${counts.status[s]}</span>
                </button>`)}
            </div>
            <div class="set" role="group" aria-label="Risk tier">
              <span class="caps" aria-hidden="true">Tier</span>
              ${RECEIPT_TIERS.map((t) => html`
                <button class="chip" type="button" data-click="toggleTier" data-v="${t}" aria-pressed="${this._tiers.includes(t) ? 'true' : 'false'}" ${counts.tier[t] ? '' : html`data-zero`}>
                  ${tierLabel(t)} <span class="n">${counts.tier[t]}</span>
                </button>`)}
            </div>
          </div>
        </div>` : ''}

        ${chrome.count ? html`
        <p class="count" role="status">
          <span>${filtered ? `${matched.length} of ${plural(all.length, 'action')} match` : `Showing ${page.length} of ${plural(all.length, 'action')}, ${this.order === 'oldest' ? 'oldest' : 'newest'} first`}</span>
          ${filtered ? html`<button class="btn btn-ghost btn-sm" data-click="clear">${icon('x', 12)} Clear filters</button>` : ''}
        </p>` : ''}

        ${matched.length
          ? html`
            ${groups.map((g) => html`
              <section data-key="${g.key}" aria-label="${groupSummary(g, formatTime)}">
                ${chrome.rules ? html`<h4 class="rule" ${g.away ? html`data-away` : ''}>
                  <span>${this.ruleText(g)}</span>
                </h4>` : ''}
                <div class="list">
                  ${g.items.map((r) => html`
                    <vg-receipt data-key="r-${r.id}" data-id="${r.id}" action="${r.action}" target="${r.target ?? ''}" tier="${r.tier || 'read'}" status="${r.status || 'done'}"
                      at="${Number.isNaN(toMs(r.at)) ? '' : toMs(r.at)}" agent="${r.agent ?? ''}" href="${r.href ?? ''}"
                      undo-until="${r.undoUntil ?? ''}" no-undo-reason="${r.noUndoReason ?? ''}" attempted="${r.attempted ?? ''}" edited="${Array.isArray(r.edited) ? r.edited.join(', ') : r.edited ?? ''}"></vg-receipt>`)}
                </div>
              </section>`)}
            ${rest > 0
              ? html`<div class="more">
                  <button class="btn" data-click="showMore" id="more">Show ${Math.min(chunk, rest)} more</button>
                  <span class="num">${page.length} of ${matched.length} shown</span>
                </div>`
              : ''}`
          : html`<div class="blank">
              <p class="empty"><strong>${noMatchLabel(this.filter)}</strong>${all.length === 1 ? 'The one action recorded does not match.' : `None of the ${all.length} actions recorded match.`}</p>
              <button class="btn btn-sm" data-click="clear">Clear filters</button>
            </div>`}
      </section>
    `;
  }

  ruleText(g) {
    // "While you were away, 14:02 to 15:40: 9 actions, 1 failed" with the failure count in the failure colour.
    const text = groupSummary(g, formatTime);
    const m = text.match(/^(.*?)(\d+ failed)(.*)$/);
    return m ? html`${m[1]}<span class="bad">${m[2]}</span>${m[3]}` : text;
  }

  updated() {
    if (this._focusKey) {
      const el = this.$(`[data-key="${CSS.escape(this._focusKey)}"]`);
      this._focusKey = null;
      // Focus the first control of the first newly shown receipt, or the receipt itself.
      if (el) { el.tabIndex = -1; el.focus(); }
    }
  }

  say() {
    const n = filterReceipts(this.items, this.filter).length;
    announce(n ? `${plural(n, 'action')} shown` : noMatchLabel(this.filter));
  }

  toggle(list, v) {
    return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
  }
  toggleStatus(e, el) {
    this._statuses = this.toggle(this._statuses, el.dataset.v);
    this.afterFilter();
  }
  toggleTier(e, el) {
    this._tiers = this.toggle(this._tiers, el.dataset.v);
    this.afterFilter();
  }
  search(e) {
    this._query = e.target.value;
    this.afterFilter(false);
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => this.say(), 600);
  }
  searchKey(e) {
    if (e.key === 'Escape' && this._query) {
      e.preventDefault();
      e.target.value = '';
      this._query = '';
      this.afterFilter();
    }
  }
  afterFilter(speak = true) {
    this._shown = 0;
    this.requestUpdate();
    this.emit('vg-timeline-filter', { ...this.filter });
    if (speak) this.say();
  }
  clear() {
    this._statuses = [];
    this._tiers = [];
    this._query = '';
    const q = this.$('#q');
    if (q) q.value = '';
    this.afterFilter();
    (q || this.$('h3'))?.focus();
  }

  showMore() {
    const chunk = Math.max(1, this.chunk || 50);
    const matched = sortReceipts(filterReceipts(this.items, this.filter), this.order);
    const from = Math.max(chunk, this._shown);
    this._shown = from + chunk;
    const first = matched[from];
    if (first) this._focusKey = `r-${first.id}`;
    this.requestUpdate();
    announce(`${Math.min(this._shown, matched.length)} of ${matched.length} shown`);
  }
}

define('vg-timeline', VgTimeline);
