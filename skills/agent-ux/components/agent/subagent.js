// <vg-subagent> — a delegated sub-agent: its role, the task it was given, where it is, how long it
// has run and what it has cost; opens to show its last steps. `compact` gives a one-line row.
// <vg-subagent-group> lists several running in parallel under one summary line.
// (Two tags in one file: the group is only a list of the first.)
import { VgElement, define, html, css, formatMoney } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, elapsed, formatTokens, toMs, plural } from './_after-util.js';

const STATUS = {
  queued: { label: 'Queued', icon: 'circle-dash' },
  running: { label: 'Running', icon: 'circle-dot' },
  waiting: { label: 'Waiting for approval', icon: 'hand' },
  done: { label: 'Done', icon: 'circle-check' },
  failed: { label: 'Failed', icon: 'circle-x' },
};
const STEP_ICON = { done: 'check', running: 'circle-dot', failed: 'x', pending: 'circle-dash', skipped: 'minus', waiting: 'hand' };
const STEP_WORD = { done: 'Done', running: 'Running', failed: 'Failed', pending: 'Not started', skipped: 'Skipped', waiting: 'Waiting for approval' };

export class VgSubagent extends VgElement {
  static props = {
    /** { id, role, task, status: 'queued'|'running'|'waiting'|'done'|'failed', step?, stepIndex?, stepCount?, startedAt?, elapsedMs?, tokens?, cost?, currency?, error?, steps?: [{ label, status, durationMs? }] } */
    agent: Object,
    /** One-line row form, for lists */
    compact: { type: Boolean, reflect: true },
    /** Last steps shown */
    open: { type: Boolean, reflect: true },
    /** How many of the last steps to show */
    last: { type: Number, default: 5 },
  };

  static styles = [afterStyles(), css`
    .card { padding: var(--vg-s-5) var(--vg-s-6); }
    :host([compact]) .card { border: 0; border-radius: 0; background: none; padding: var(--vg-s-4) var(--vg-s-5); }
    .top { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: var(--vg-s-2) var(--vg-s-4); align-items: baseline; }
    .ic { align-self: center; color: var(--vg-fg-3); }
    [data-s="running"] .ic { color: var(--vg-ink); }
    [data-s="done"] .ic { color: var(--vg-ok); }
    [data-s="failed"] .ic { color: var(--vg-fail); }
    [data-s="waiting"] .ic { color: var(--vg-costly); }
    .role { font-weight: 600; }
    .role .stw { font-weight: 500; font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-left: var(--vg-s-4); white-space: nowrap; }
    .time { font-size: var(--vg-text-xs); color: var(--vg-fg-2); white-space: nowrap; }
    .task { grid-column: 2 / -1; color: var(--vg-fg-2); font-size: var(--vg-text-sm); overflow-wrap: anywhere; }
    .now { grid-column: 2 / -1; display: flex; gap: var(--vg-s-4); align-items: baseline; font-size: var(--vg-text-sm); margin-top: var(--vg-s-3); min-width: 0; }
    .now .k { flex: none; font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .now .v { overflow-wrap: anywhere; min-width: 0; }
    [data-s="failed"] .now .v { color: var(--vg-fail); }
    .foot { grid-column: 2 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-5); margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .foot .tog { margin-left: calc(var(--vg-s-4) * -1); }
    .foot .spend { margin-left: auto; }
    .steps { grid-column: 2 / -1; margin-top: var(--vg-s-3); border-top: var(--vg-border); padding-top: var(--vg-s-3); display: grid; gap: var(--vg-s-1); }
    .steps li { display: grid; grid-template-columns: 16px minmax(0, 1fr) auto; gap: var(--vg-s-4); align-items: start; font-size: var(--vg-text-sm); padding: var(--vg-s-1) 0; overflow-wrap: anywhere; }
    .steps svg { margin-top: 3px; color: var(--vg-fg-3); }
    .steps [data-st="done"] svg { color: var(--vg-ok); }
    .steps [data-st="failed"] svg { color: var(--vg-fail); }
    .steps [data-st="running"] svg { color: var(--vg-ink); }
    .steps [data-st="pending"], .steps [data-st="skipped"] { color: var(--vg-fg-2); }
    .steps .d { font-size: var(--vg-text-xs); color: var(--vg-fg-3); white-space: nowrap; }
    .steps li.earlier { display: block; font-size: var(--vg-text-xs); color: var(--vg-fg-3); padding-left: calc(16px + var(--vg-s-4)); }

    /* compact: role and current step on one line; the whole line is the toggle */
    .line {
      display: grid; grid-template-columns: 16px minmax(72px, 150px) minmax(0, 1fr) auto 16px; gap: var(--vg-s-4); align-items: center;
      width: 100%; min-height: 28px; border: 0; background: none; padding: 0; text-align: left; cursor: pointer; font-size: var(--vg-text-sm);
    }
    .line .role, .line .cur { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .line .role { position: relative; } /* keeps the screen-reader text inside the clipped box */
    .line .cur { color: var(--vg-fg-2); }
    [data-s="failed"] .line .cur { color: var(--vg-fail); }
    .line .chev { color: var(--vg-fg-3); transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    .line[aria-expanded="true"] .chev { transform: rotate(90deg); }
    .detail { padding: var(--vg-s-3) 0 var(--vg-s-2) calc(16px + var(--vg-s-4)); display: grid; gap: var(--vg-s-3); }
    .detail .task { grid-column: auto; }
    .detail .steps, .detail .foot { grid-column: auto; margin-top: 0; }
    @container (max-width: 420px) {
      .line { grid-template-columns: 16px minmax(0, 1fr) auto 16px; grid-template-areas: "ic role time chev" ". cur cur cur"; row-gap: 0; }
      .line .ic { grid-area: ic; } .line .role { grid-area: role; } .line .time { grid-area: time; } .line .chev { grid-area: chev; }
      .line .cur { grid-area: cur; font-size: var(--vg-text-xs); }
      .card { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
    }
  `];

  connected() {
    this._tick = setInterval(() => this.agent?.status === 'running' && this.agent.startedAt && this.requestUpdate(), 1000);
  }
  disconnected() {
    clearInterval(this._tick);
  }

  get elapsedMs() {
    const a = this.agent || {};
    if (Number.isFinite(a.elapsedMs)) return a.elapsedMs;
    const t = toMs(a.startedAt);
    return Number.isNaN(t) ? null : Math.max(0, Date.now() - t);
  }

  render() {
    const a = this.agent;
    if (!a) return html`<div class="panel card"><p class="empty">No sub-agent.</p></div>`;
    const st = STATUS[a.status] ? a.status : 'queued';
    const steps = a.steps || [];
    const ms = this.elapsedMs;
    const time = ms == null ? '' : elapsed(ms);
    const pos = a.stepIndex && a.stepCount ? `Step ${a.stepIndex} of ${a.stepCount}` : '';
    const current = st === 'failed' ? a.error || a.step || 'Stopped' : st === 'done' ? a.step || 'Finished' : st === 'queued' ? 'Not started' : a.step || 'Starting';
    const spend = [Number.isFinite(a.tokens) ? `${formatTokens(a.tokens)} tokens` : '', Number.isFinite(a.cost) ? formatMoney(a.cost, a.currency || 'EUR') : ''].filter(Boolean).join(' · ');
    const last = Math.max(1, this.last || 5);
    const shown = steps.slice(-last);
    const earlier = steps.length - shown.length;
    const list = html`
      <ol class="steps" id="steps" aria-label="Last steps of ${a.role}">
        ${earlier > 0 ? html`<li class="earlier">${plural(earlier, 'earlier step')} not shown</li>` : ''}
        ${shown.map((s) => html`<li data-st="${s.status || 'done'}">${icon(STEP_ICON[s.status] || 'check', 14, STEP_WORD[s.status] || 'Done')}<span>${s.label}</span><span class="d num">${Number.isFinite(s.durationMs) ? elapsed(s.durationMs) : ''}</span></li>`)}
      </ol>`;

    if (this.compact) {
      return html`
        <article class="panel card" data-s="${st}" aria-label="${a.role}: ${STATUS[st].label}">
          <button class="line" type="button" data-click="toggle" aria-expanded="${this.open ? 'true' : 'false'}" aria-controls="detail">
            <span class="ic">${icon(STATUS[st].icon, 16)}</span>
            <span class="role" title="${a.role}">${a.role}<span class="sr-only">, ${STATUS[st].label}.</span></span>
            <span class="cur" title="${current}">${pos ? pos + ': ' : ''}${current}</span>
            <span class="time num">${time}</span>
            <span class="chev">${icon('chevron-right', 14)}</span>
          </button>
          ${this.open
            ? html`<div class="detail" id="detail">
                <p class="task">${a.task}</p>
                ${steps.length ? list : html`<p class="empty">No steps yet.</p>`}
                ${spend ? html`<div class="foot"><span class="num">${spend}</span></div>` : ''}
              </div>`
            : ''}
        </article>`;
    }

    return html`
      <article class="panel card" data-s="${st}" aria-label="Sub-agent ${a.role}: ${STATUS[st].label}">
        <div class="top">
          <span class="ic">${icon(STATUS[st].icon, 16)}</span>
          <h3 class="role">${a.role}<span class="stw">${STATUS[st].label}</span></h3>
          <span class="time num">${time}</span>
          <p class="task">${a.task}</p>
          <div class="now"><span class="k num">${pos || (st === 'failed' ? 'Stopped' : 'Now')}</span><span class="v">${current}</span></div>
          <div class="foot">
            ${steps.length
              ? html`<button class="btn btn-ghost btn-sm tog" data-click="toggle" aria-expanded="${this.open ? 'true' : 'false'}" aria-controls="steps">
                  ${icon(this.open ? 'chevron-down' : 'chevron-right', 14)} ${this.open ? 'Hide steps' : `Last ${plural(shown.length, 'step')}`}
                </button>`
              : html`<span>No steps yet</span>`}
            ${spend ? html`<span class="spend num">${spend}</span>` : ''}
          </div>
          ${this.open && steps.length ? list : ''}
        </div>
      </article>`;
  }

  toggle() {
    this.open = !this.open;
    this.emit('vg-subagent-toggle', { id: this.agent?.id, open: this.open });
  }
}

define('vg-subagent', VgSubagent);

export class VgSubagentGroup extends VgElement {
  static props = {
    /** Array of the same objects <vg-subagent> takes */
    agents: Array,
    /** Heading: what they were delegated */
    label: { type: String, default: 'Sub-agents' },
  };

  static styles = [afterStyles(), css`
    .group { overflow: hidden; }
    header { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border); background: var(--vg-bg); }
    h3 { font-size: var(--vg-text-sm); font-weight: 600; }
    header p { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    li + li { border-top: var(--vg-border); }
    .empty { padding: var(--vg-s-5); }
  `];

  render() {
    const agents = this.agents || [];
    const n = (s) => agents.filter((a) => a.status === s).length;
    const parts = [
      n('running') && `${n('running')} running`, n('waiting') && `${n('waiting')} waiting for approval`, n('queued') && `${n('queued')} queued`,
      n('done') && `${n('done')} done`, n('failed') && `${n('failed')} failed`,
    ].filter(Boolean);
    return html`
      <section class="panel group" aria-label="${this.label}">
        <header>
          <h3>${this.label}</h3>
          <p role="status">${agents.length ? `${plural(agents.length, 'sub-agent')} in parallel: ${parts.join(', ')}` : 'None running'}</p>
        </header>
        ${agents.length
          ? html`<ul>${agents.map((a) => html`<li data-key="a-${a.id}"><vg-subagent compact agent="${JSON.stringify(a)}"></vg-subagent></li>`)}</ul>`
          : html`<p class="empty">Nothing is delegated. Sub-agents appear here when the agent splits a task.</p>`}
      </section>`;
  }
}

define('vg-subagent-group', VgSubagentGroup);
