// <vg-taskboard> — who is doing what, outside the transcript. A dense list grouped by status,
// what needs the user first. Rows are buttons: arrow keys move between them, Enter selects.
import { VgElement, define, html, css, formatAgo } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, TIER_TEXT, tierLabel, groupTasks, taskSummary, toMs } from './_after-util.js';

const STATUS = {
  'needs-you': { label: 'Needs you', icon: 'hand' },
  failed: { label: 'Failed', icon: 'circle-x' },
  running: { label: 'Running', icon: 'circle-dot' },
  queued: { label: 'Queued', icon: 'circle-dash' },
  done: { label: 'Done', icon: 'circle-check' },
};

export class VgTaskboard extends VgElement {
  static props = {
    /** [{ id, title, owner: { name, kind: 'agent'|'person' }, status: 'queued'|'running'|'needs-you'|'done'|'failed', updatedAt, progress?, tier? }] */
    tasks: Array,
    /** Id of the selected task */
    selected: { type: String, reflect: true },
    /** Rows shown per group before "Show more" */
    limit: { type: Number, default: 8 },
    /** Heading above the list */
    label: { type: String, default: 'Tasks' },
  };

  static styles = [afterStyles(), css`
    .board { overflow: hidden; }
    .top { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-4); }
    .top h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    .top p { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .grid { --cols: minmax(0, 1fr) minmax(0, 132px) 96px 68px; }
    .cols, .rowbtn { display: grid; grid-template-columns: 16px var(--cols); gap: var(--vg-s-5); align-items: center; padding: 0 var(--vg-s-6); }
    .cols { height: 28px; border-top: var(--vg-border); border-bottom: var(--vg-border); background: var(--vg-bg); }
    .cols span:last-child, .rowbtn .when { text-align: right; }
    .group h4 { display: flex; align-items: center; gap: var(--vg-s-3); padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-2); font-size: var(--vg-text-xs); font-weight: 600; }
    .group h4 .n { color: var(--vg-fg-3); font-weight: 500; font-variant-numeric: tabular-nums; }
    .group[data-s="needs-you"] h4 { color: var(--vg-costly); }
    .group[data-s="failed"] h4 { color: var(--vg-fail); }
    .group + .group { border-top: var(--vg-border); }
    .rowbtn {
      width: 100%; min-height: 36px; padding-top: var(--vg-s-3); padding-bottom: var(--vg-s-3); border: 0; background: none; text-align: left; cursor: pointer;
      font-size: var(--vg-text-sm); position: relative;
      transition: background var(--vg-dur-1) var(--vg-ease-out);
    }
    .rowbtn:hover { background: var(--vg-surface-2); }
    .rowbtn:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .rowbtn[aria-current="true"] { background: var(--vg-ink-soft); }
    .rowbtn[aria-current="true"]::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--vg-ink); }
    .st { color: var(--vg-fg-3); }
    [data-s="needs-you"] .st { color: var(--vg-costly); }
    [data-s="failed"] .st { color: var(--vg-fail); }
    [data-s="running"] .st { color: var(--vg-ink); }
    [data-s="done"] .st { color: var(--vg-ok); }
    .what { display: flex; align-items: center; gap: var(--vg-s-4); min-width: 0; }
    .what .t { font-weight: 550; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .what .tier { flex: none; }
    [data-s="done"] .what .t { font-weight: 400; color: var(--vg-fg-2); }
    .who { display: flex; align-items: center; gap: var(--vg-s-3); color: var(--vg-fg-2); min-width: 0; }
    .who > span { position: relative; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .prog { display: flex; align-items: center; gap: var(--vg-s-4); color: var(--vg-fg-2); font-size: var(--vg-text-xs); }
    .bar { flex: 1; height: 4px; background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); overflow: hidden; box-shadow: inset 0 0 0 1px var(--vg-line); }
    .bar i { display: block; height: 100%; background: var(--vg-ink); }
    .when { color: var(--vg-fg-3); font-size: var(--vg-text-xs); white-space: nowrap; }
    .more { padding: var(--vg-s-2) var(--vg-s-6) var(--vg-s-4) calc(var(--vg-s-6) + 16px + var(--vg-s-5) - var(--vg-s-4)); }
    .group:last-child { padding-bottom: var(--vg-s-3); }
    .none { padding: var(--vg-s-2) var(--vg-s-6) var(--vg-s-6); }
    @container (max-width: 520px) {
      .cols { display: none; }
      .top, .group h4 { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .top { border-bottom: var(--vg-border); }
      .rowbtn { grid-template-columns: 16px minmax(0, 1fr) auto; grid-template-areas: "st what when" ". who prog"; gap: var(--vg-s-1) var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-5); align-items: start; }
      .st { grid-area: st; padding-top: 2px; } .what { grid-area: what; } .who { grid-area: who; font-size: var(--vg-text-xs); } .prog { grid-area: prog; min-width: 84px; justify-content: flex-end; } .prog:empty { display: none; } .when { grid-area: when; }
      .what { flex-direction: column; align-items: flex-start; gap: var(--vg-s-2); }
      .what .t { -webkit-line-clamp: 4; }
      .more { padding-left: var(--vg-s-5); }
    }
  `];

  constructor() {
    super();
    this._more = {};
  }

  render() {
    const tasks = this.tasks || [];
    const groups = groupTasks(tasks);
    const limit = Math.max(1, this.limit || 8);
    // One row is in the tab order: the last one focused, else the selected one, else the first.
    const visible = groups.flatMap((g) => (this._more[g.status] ? g.tasks : g.tasks.slice(0, limit)));
    const has = (id) => visible.find((t) => String(t.id) === id);
    const tabId = String((has(this._tabId) || has(this.selected) || visible[0] || {}).id);

    return html`
      <section class="panel board" aria-label="${this.label}">
        <header class="top">
          <h3>${this.label}</h3>
          <p role="status">${taskSummary(tasks)}</p>
        </header>
        ${tasks.length
          ? html`<div class="grid">
              <div class="cols caps" aria-hidden="true"><span></span><span>Task</span><span>Owner</span><span>Progress</span><span>Updated</span></div>
              ${groups.map((g) => {
                const rows = this._more[g.status] ? g.tasks : g.tasks.slice(0, limit);
                const hidden = g.tasks.length - rows.length;
                const hid = `h-${g.status}`;
                return html`
                  <section class="group" data-s="${g.status}" data-key="g-${g.status}" aria-labelledby="${hid}">
                    <h4 id="${hid}">${g.label} <span class="n">${g.tasks.length}</span></h4>
                    <ul>
                      ${rows.map((t) => this.row(t, String(t.id) === tabId))}
                    </ul>
                    ${hidden > 0
                      ? html`<div class="more"><button class="btn btn-ghost btn-sm" data-click="showMore" data-group="${g.status}">${icon('chevron-down', 14)} Show ${hidden} more ${g.label.toLowerCase()}</button></div>`
                      : g.tasks.length > limit
                        ? html`<div class="more"><button class="btn btn-ghost btn-sm" data-click="showMore" data-group="${g.status}">${icon('chevron-up', 14)} Show first ${limit} only</button></div>`
                        : ''}
                  </section>`;
              })}
            </div>`
          : html`<p class="empty none"><strong>Nothing in progress</strong>Work the agent picks up, and anything it hands to you, is listed here.</p>`}
      </section>
    `;
  }

  row(t, tabbable) {
    const st = STATUS[t.status] ? t.status : 'queued';
    const sel = String(t.id) === this.selected;
    const owner = t.owner || {};
    const t0 = toMs(t.updatedAt);
    const p = Number.isFinite(t.progress) ? Math.max(0, Math.min(1, t.progress)) : null;
    return html`
      <li data-key="t-${t.id}">
        <button class="rowbtn" type="button" data-s="${st}" data-id="${t.id}" data-click="select" data-keydown="nav"
          aria-current="${sel ? 'true' : 'false'}" tabindex="${tabbable ? '0' : '-1'}" title="${t.title}">
          <span class="st">${icon(STATUS[st].icon, 16)}<span class="sr-only">${STATUS[st].label}:</span></span>
          <span class="what">
            <span class="t">${t.title}</span>
            ${t.tier && TIER_TEXT[t.tier] && st !== 'done' ? html`<span class="tier" data-tier="${t.tier}">${tierLabel(t.tier, { ran: st === 'failed' })}</span>` : ''}
          </span>
          <span class="who">${icon(owner.kind === 'person' ? 'user' : 'agent', 14)}<span>${owner.name || 'Unassigned'}<span class="sr-only">, ${owner.kind === 'person' ? 'person' : 'agent'}</span></span></span>
          <span class="prog">
            ${st !== 'running' ? '' : p != null
              ? html`<span class="bar" aria-hidden="true"><i style="width:${Math.round(p * 100)}%"></i></span><span class="num">${Math.round(p * 100)}%</span>`
              : html`<span>In progress</span>`}
          </span>
          <span class="when num">${Number.isNaN(t0) ? '' : formatAgo(t0)}</span>
        </button>
      </li>`;
  }

  updated() {
    if (this._focusId != null) {
      const el = this.$$('.rowbtn').find((b) => b.dataset.id === this._focusId);
      this._focusId = null;
      el?.focus();
    }
  }

  select(e, el) {
    const id = el.dataset.id;
    this._tabId = id;
    const task = (this.tasks || []).find((t) => String(t.id) === id);
    if (this.emit('vg-task-select', { id: task ? task.id : id, task }, { cancelable: true })) this.selected = id;
  }

  nav(e, el) {
    const rows = this.$$('.rowbtn');
    const i = rows.indexOf(el);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = rows[Math.max(0, Math.min(rows.length - 1, to))];
    if (!next || next === el) return;
    el.tabIndex = -1;
    next.tabIndex = 0;
    this._tabId = next.dataset.id;
    next.focus();
  }

  showMore(e, el) {
    const g = el.dataset.group;
    const opening = !this._more[g];
    this._more = { ...this._more, [g]: opening };
    if (opening) {
      // Focus lands on the first row that was hidden.
      const limit = Math.max(1, this.limit || 8);
      const grp = groupTasks(this.tasks || []).find((x) => x.status === g);
      this._focusId = String(grp?.tasks[limit]?.id);
    }
    this.requestUpdate();
  }
}

define('vg-taskboard', VgTaskboard);
