// <vg-run-inspector> — a developer view of a run store: status, the event log (windowed, so a
// long run stays light), a filter by event family, the payload of any event as a tree, and a
// time-travel slider that replays the reducer up to event N and emits `vg-inspect { state }`.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { replay, selectEvents, initialState } from './run-store.js';

const ROW = 28;
const FAMILIES = ['run', 'plan', 'step', 'approval', 'question', 'text', 'receipt', 'budget', 'surface'];
const STATUS_ICON = {
  idle: 'circle', planning: 'circle-dash', 'awaiting-plan': 'hand', running: 'circle-dot', paused: 'pause',
  'awaiting-approval': 'hand', 'awaiting-answer': 'hand', stopped: 'stop', finished: 'circle-check', failed: 'circle-x',
};
const STATUS_LABEL = {
  idle: 'Idle', planning: 'Planning', 'awaiting-plan': 'Waiting for plan decision', running: 'Running', paused: 'Paused',
  'awaiting-approval': 'Waiting for approval', 'awaiting-answer': 'Waiting for an answer', stopped: 'Stopped', finished: 'Finished', failed: 'Failed',
};

const cut = (s, n = 64) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

/** One line saying what an event is about. */
export function briefEvent(e) {
  if (!e || typeof e !== 'object') return String(e);
  if (e.stepId != null) return `${e.stepId}${e.status ? ` → ${e.status}` : ''}`;
  if (e.approval) return cut(String(e.approval.title ?? e.approval.id));
  if (e.decision) return `${e.id ?? e.planId ?? ''} → ${e.decision}`;
  if (typeof e.delta === 'string') return cut(JSON.stringify(e.delta));
  if (e.receipt) return cut(String(e.receipt.action ?? e.receipt.id));
  if (e.patch) return `${e.id} ${cut(JSON.stringify(e.patch))}`;
  if (e.question) return cut(String(e.question.prompt ?? e.question.id));
  if (e.optionId != null || e.text != null) return `${e.id} → ${cut(String(e.optionId ?? e.text))}`;
  if (e.plan) return `${e.plan.steps?.length ?? 0} steps`;
  if (e.spent) return `${e.spent.cost ?? 0} of ${e.limit?.cost ?? '∞'} ${e.currency ?? ''}`.trim();
  if (e.surface) return String(e.surface.id ?? '');
  if (e.goal) return cut(String(e.goal));
  if (e.summary) return cut(String(e.summary));
  if (e.error) return cut(String(e.error));
  if (e.reason) return String(e.reason);
  if (e.messageId) return String(e.messageId);
  return '';
}

export class VgRunInspector extends VgElement {
  static props = {
    /** A run store from createRunStore() (property only) */
    store: { type: Object, attr: false },
    /** Height of the log and detail panes in px */
    height: { type: Number, default: 300 },
    /** Start with the log pinned to the newest event */
    follow: { type: Boolean, default: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .box { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: hidden; }
    .top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-6); padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border); }
    .st { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-weight: 600; font-size: var(--vg-text-sm); }
    .st[data-s="running"], .st[data-s="planning"] { color: var(--vg-ink); }
    .st[data-s^="awaiting"] { color: var(--vg-costly); }
    .st[data-s="paused"] { color: var(--vg-fg-2); }
    .st[data-s="finished"] { color: var(--vg-ok); }
    .st[data-s="failed"] { color: var(--vg-fail); }
    .facts { display: flex; flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .filter { margin-left: auto; display: flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .filter select { width: auto; height: var(--vg-control-h-sm); font-size: var(--vg-text-xs); }
    .travel { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--vg-s-5); padding: var(--vg-s-3) var(--vg-s-5); border-bottom: var(--vg-border); background: var(--vg-surface-2); font-size: var(--vg-text-xs); }
    .travel[data-past] { background: var(--vg-warn-soft); }
    .travel label { font-weight: 600; white-space: nowrap; }
    .travel input { width: 100%; min-width: 0; height: 24px; margin: 0; accent-color: var(--vg-ink); }
    .travel .where { display: flex; align-items: center; gap: var(--vg-s-4); white-space: nowrap; }
    .panes { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 4fr); }
    .list { overflow: auto; overscroll-behavior: contain; border-right: var(--vg-border); position: relative; }
    .list:focus-visible { box-shadow: inset var(--vg-focus); }
    .spacer { position: relative; }
    ol { position: absolute; left: 0; right: 0; top: 0; }
    .ev {
      display: grid; grid-template-columns: 4ch 6ch 21ch 1fr; gap: var(--vg-s-4); align-items: center;
      width: 100%; height: 28px; padding: 0 var(--vg-s-5); border: 0; border-bottom: 1px solid var(--vg-surface-2); background: none;
      font: var(--vg-text-xs) / 1 var(--vg-font-mono); text-align: left; cursor: pointer; color: var(--vg-fg);
    }
    .ev:hover { background: var(--vg-surface-2); }
    .ev:focus-visible { box-shadow: inset var(--vg-focus); }
    .ev[aria-current="true"] { background: var(--vg-ink-soft); }
    .ev .n, .ev .ms { color: var(--vg-fg-3); text-align: right; font-variant-numeric: tabular-nums; }
    .ev .ty { display: flex; align-items: center; gap: var(--vg-s-3); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .ev .br { color: var(--vg-fg-2); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-family: var(--vg-font-sans); }
    .dot { flex: none; width: 6px; height: 6px; border-radius: var(--vg-radius-sm); background: var(--vg-read); }
    .dot[data-f="run"] { background: var(--vg-ink); }
    .dot[data-f="approval"], .dot[data-f="question"], .dot[data-f="plan"] { background: var(--vg-costly); }
    .dot[data-f="receipt"] { background: var(--vg-write); }
    .dot[data-f="step"] { background: var(--vg-fg); }
    .ev[data-future] .ty, .ev[data-future] .br { color: var(--vg-fg-3); text-decoration: line-through; }
    .ev[data-ignored] .ty { color: var(--vg-warn); }
    .empty { padding: var(--vg-s-6) var(--vg-s-5); color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
    .detail { overflow: auto; overscroll-behavior: contain; padding: var(--vg-s-4) var(--vg-s-5) var(--vg-s-6); font: var(--vg-text-xs) / 1.6 var(--vg-font-mono); }
    .detail:focus-visible { box-shadow: inset var(--vg-focus); }
    .detail h4 { display: flex; align-items: center; gap: var(--vg-s-4); margin: var(--vg-s-4) 0 var(--vg-s-2); font: 600 var(--vg-text-2xs) / 1.4 var(--vg-font-sans); letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; color: var(--vg-fg-3); }
    .detail h4:first-child { margin-top: 0; }
    .detail h4 .btn { margin-left: auto; text-transform: none; letter-spacing: 0; }
    .tree details { margin-left: var(--vg-s-5); }
    .tree > details, .tree > .leaf { margin-left: 0; }
    .tree summary { cursor: pointer; min-height: 20px; }
    .tree .leaf { margin-left: var(--vg-s-5); padding-left: 14px; overflow-wrap: anywhere; }
    .k { color: var(--vg-fg-2); }
    /* Values are told apart by ink weight, not hue: chroma is kept for tiers and outcomes. */
    .v { color: var(--vg-fg); }
    .v[data-t="string"] { color: var(--vg-fg-2); }
    .v[data-t="number"] { font-weight: 600; font-variant-numeric: tabular-nums; }
    .v[data-t="boolean"] { font-weight: 600; }
    .v[data-t="null"] { color: var(--vg-fg-3); font-style: italic; }
    .more { color: var(--vg-fg-3); }
    @container (max-width: 620px) {
      .panes { grid-template-columns: 1fr; }
      .list { border-right: 0; border-bottom: var(--vg-border); }
      .ev { grid-template-columns: 3ch 20ch 1fr; }
      .ev .ms { display: none; }
      .filter { margin-left: 0; }
      .travel { grid-template-columns: 1fr; gap: var(--vg-s-2); }
    }
  `;

  constructor() {
    super();
    this._state = initialState();
    this._filter = 'all';
    this._sel = null; // log entry number
    this._at = null; // null: live. Otherwise the number of events replayed.
    this._top = 0;
    this._stick = true;
    this._past = null;
  }

  changed(name) {
    if (name === 'follow') this._stick = this.follow;
    if (name !== 'store') return;
    this._off?.();
    this._off = null;
    if (this.store?.subscribe) {
      this._state = this.store.getState();
      this._off = this.store.subscribe((state) => {
        const restarted = state.log.length < this._state.log.length;
        this._state = state;
        if (restarted) { this._at = null; this._sel = null; this._past = null; }
        this.requestUpdate();
      });
    }
  }

  connected() { if (this.store && !this._off) this.changed('store'); }
  disconnected() { this._off?.(); this._off = null; }

  /** The state shown: live, or as it was after event N while time-travelling. */
  get shownState() {
    if (this._at == null) return this._state;
    if (!this._past || this._past.at !== this._at || this._past.of !== this._state.log) {
      this._past = { at: this._at, of: this._state.log, state: replay(selectEvents(this._state), this._at, { logCap: this._state.logCap }) };
    }
    return this._past.state;
  }

  get _entries() {
    const f = this._filter;
    if (f === 'all') return this._state.log;
    if (f === 'ignored') return this._state.log.filter((x) => x.ignored);
    return this._state.log.filter((x) => String(x.event?.type).startsWith(f + '.'));
  }

  render() {
    const live = this._state;
    const s = this.shownState;
    const log = live.log;
    const entries = this._entries;
    const total = log.length;
    const at = this._at ?? total;
    const first = log[0]?.event?.ts;
    const start = Math.max(0, Math.floor(this._top / ROW) - 4);
    const end = Math.min(entries.length, start + Math.ceil(this.height / ROW) + 8);
    const sel = this._sel != null ? log.find((x) => x.n === this._sel) : null;
    const atEntry = at > 0 ? log[at - 1] : null;
    const done = s.steps.filter((x) => x.status === 'done').length;

    return html`
      <div class="box">
        <div class="top">
          <span class="st" data-s="${s.status}">${icon(STATUS_ICON[s.status] || 'circle', 14)} ${STATUS_LABEL[s.status] || s.status}</span>
          <span class="facts">
            <span class="mono">${s.runId || 'no run'}</span>
            <span class="num">${total} ${total === 1 ? 'event' : 'events'}</span>
            <span class="num">${done} of ${s.steps.length} steps done</span>
            ${live.ignored ? html`<span class="num">${live.ignored} ignored</span>` : ''}
            ${live.logDropped ? html`<span class="num">${live.logDropped} older events dropped: replay is partial</span>` : ''}
          </span>
          <label class="filter">Show
            <select class="field" data-change="setFilter" aria-label="Filter events by type">
              <option value="all" ${this._filter === 'all' ? 'selected' : ''}>all events</option>
              ${FAMILIES.map((f) => html`<option value="${f}" ${this._filter === f ? 'selected' : ''}>${f}.*</option>`)}
              <option value="ignored" ${this._filter === 'ignored' ? 'selected' : ''}>ignored</option>
            </select>
          </label>
        </div>
        <div class="travel" ${this._at != null ? 'data-past' : ''}>
          <label for="tt">Time travel</label>
          <input id="tt" type="range" min="0" max="${total}" step="1" value="${at}" data-input="travel" ${total ? '' : 'disabled'}
            aria-valuetext="${this._at == null ? 'Live' : `After event ${at} of ${total}`}">
          <span class="where">
            <span class="num">${this._at == null ? `Live, event ${total}` : `After event ${at} of ${total}${atEntry ? `: ${atEntry.event?.type}` : ''}`}</span>
            <button class="btn btn-sm" data-click="goLive" aria-disabled="${this._at == null ? 'true' : 'false'}">${icon('play', 12)} Live</button>
          </span>
        </div>
        <div class="panes">
          <div class="list" tabindex="-1" role="group" aria-label="Event log" style="height:${this.height}px" data-keydown="onKey">
            ${entries.length
              ? html`<div class="spacer" style="height:${entries.length * ROW}px">
                  <ol style="transform:translateY(${start * ROW}px)">
                    ${entries.slice(start, end).map((x) => this._row(x, first, at))}
                  </ol>
                </div>`
              : html`<p class="empty">${total ? 'No events of this type.' : 'No events yet. Start a run to see them here.'}</p>`}
          </div>
          <div class="detail" tabindex="0" role="group" aria-label="Details" style="height:${this.height}px">
            ${sel
              ? html`<h4>Event ${sel.n}${sel.ignored ? ` · ignored (${sel.ignored})` : ''}
                    <button class="btn btn-sm" data-click="replayTo" data-n="${sel.n}">Replay to here</button></h4>
                  <div class="tree">${this._tree(sel.event, null, 0, true)}</div>`
              : html`<h4>Event</h4><p class="more">Choose an event to see its payload.</p>`}
            <h4>State ${this._at == null ? '(live)' : `after event ${at}`}</h4>
            <div class="tree">${this._stateTree(s)}</div>
          </div>
        </div>
      </div>
    `;
  }

  _row(x, first, at) {
    const e = x.event;
    const type = typeof e?.type === 'string' ? e.type : '(malformed)';
    const family = type.split('.')[0];
    const ms = e?.ts != null && first != null ? `+${((e.ts - first) / 1000).toFixed(1)}s` : '';
    const index = this._state.log.indexOf(x) + 1;
    return html`<li data-key="e-${x.n}">
      <button class="ev" data-click="pick" data-n="${x.n}" aria-current="${this._sel === x.n ? 'true' : 'false'}"
        tabindex="${this._sel === x.n || (this._sel == null && x === this._entries[0]) ? '0' : '-1'}"
        ${index > at ? 'data-future' : ''} ${x.ignored ? 'data-ignored' : ''}>
        <span class="n">${x.n}</span><span class="ms">${ms}</span>
        <span class="ty"><i class="dot" data-f="${family}"></i>${type}</span>
        <span class="br">${x.ignored ? `ignored: ${x.ignored}` : briefEvent(e)}</span>
      </button>
    </li>`;
  }

  _stateTree(s) {
    const { log, logCap, seq, logDropped, ...rest } = s;
    return html`${Object.entries(rest).map(([k, v]) => this._tree(v, k, 0, false))}`;
  }

  _tree(value, key, depth, open) {
    const k = key != null ? html`<span class="k">${key}</span>: ` : '';
    if (value === null || typeof value !== 'object') {
      const t = value === null ? 'null' : typeof value;
      const text = t === 'string' ? JSON.stringify(value.length > 400 ? value.slice(0, 400) + '…' : value) : String(value);
      return html`<div class="leaf">${k}<span class="v" data-t="${t}">${text}</span></div>`;
    }
    const isArr = Array.isArray(value);
    const items = isArr ? value.map((v, i) => [i, v]) : Object.entries(value);
    const shape = isArr ? `[${items.length}]` : `{${items.length}}`;
    if (!items.length) return html`<div class="leaf">${k}<span class="more">${isArr ? '[]' : '{}'}</span></div>`;
    if (depth > 6) return html`<div class="leaf">${k}<span class="more">${shape} …</span></div>`;
    return html`<details ${open ? 'open' : ''} data-key="t-${depth}-${key ?? 'root'}">
      <summary>${k}<span class="more">${shape}</span></summary>
      ${items.slice(0, 60).map(([ik, iv]) => this._tree(iv, ik, depth + 1, open && depth < 1))}
      ${items.length > 60 ? html`<div class="leaf more">… ${items.length - 60} more</div>` : ''}
    </details>`;
  }

  updated() {
    const list = this.$('.list');
    if (!list) return;
    if (!list.__vgScroll) {
      list.__vgScroll = true;
      list.addEventListener('scroll', () => {
        this._stick = list.scrollTop + list.clientHeight >= list.scrollHeight - ROW;
        if (Math.abs(list.scrollTop - this._top) >= ROW) {
          this._top = list.scrollTop;
          this.requestUpdate();
        }
      }, { passive: true });
    }
    // Keep the newest event in view while the run is live and the reader has not scrolled away.
    if (this._stick && this._at == null && list.scrollTop + list.clientHeight < list.scrollHeight - 1) {
      list.scrollTop = list.scrollHeight;
      if (Math.abs(list.scrollTop - this._top) >= ROW) { this._top = list.scrollTop; this.requestUpdate(); }
    }
    const slider = this.$('#tt');
    if (slider && this._at == null && Number(slider.value) !== this._state.log.length) slider.value = String(this._state.log.length);
    if (this._focusN != null) {
      const btn = this.$(`.ev[data-n="${this._focusN}"]`);
      if (btn) { btn.focus(); this._focusN = null; }
    }
  }

  setFilter(e, el) {
    this._filter = el.value;
    this._top = 0;
    const list = this.$('.list');
    if (list) list.scrollTop = 0;
    this._stick = false;
    this.requestUpdate();
  }

  pick(e, el) {
    this._sel = Number(el.dataset.n);
    this._stick = false;
    this.requestUpdate();
  }

  onKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const entries = this._entries;
    if (!entries.length) return;
    e.preventDefault();
    const cur = entries.findIndex((x) => x.n === this._sel);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? entries.length - 1 : Math.max(0, Math.min(entries.length - 1, (cur < 0 ? 0 : cur) + (e.key === 'ArrowDown' ? 1 : -1)));
    this._sel = entries[next].n;
    this._focusN = this._sel;
    this._stick = false;
    const list = this.$('.list');
    const y = next * ROW;
    if (y < list.scrollTop) list.scrollTop = y;
    else if (y + ROW > list.scrollTop + list.clientHeight) list.scrollTop = y + ROW - list.clientHeight;
    this._top = list.scrollTop;
    this.requestUpdate();
  }

  travel(e, el) {
    const n = Number(el.value);
    this._seek(n >= this._state.log.length ? null : n);
  }

  replayTo(e, el) {
    const index = this._state.log.findIndex((x) => x.n === Number(el.dataset.n)) + 1;
    this._seek(index >= this._state.log.length ? null : index);
  }

  goLive() {
    if (this._at == null) return;
    this._stick = true;
    this._seek(null);
  }

  _seek(at) {
    this._at = at;
    this.requestUpdate();
    this.emit('vg-inspect', { state: this.shownState, index: at ?? this._state.log.length, live: at == null });
  }
}

define('vg-run-inspector', VgRunInspector);
