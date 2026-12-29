// <vg-run-debug> — a plain, complete view of a run state, for docs pages and debugging.
// It is NOT the product UI (the agent/ library has the real plan, approval, step and receipt
// components); it exists so the genui library can show its store working on its own.
// It never talks to an agent: every button emits `vg-debug-command` and the host decides.
import { VgElement, define, html, css, formatDuration, TIERS } from '../core/element.js';
import { formatBudget as formatMoney, formatClockTime as formatTime } from './_util.js';
import { icon } from '../core/icons.js';
import { initialState, selectNeedsUser, selectProgress } from './run-store.js';
import { parseNumber } from './form.js';

const STEP_ICON = { pending: 'circle-dash', running: 'circle-dot', done: 'circle-check', failed: 'circle-x', skipped: 'minus', waiting: 'hand' };
const STEP_WORD = { pending: 'Pending', running: 'Running', done: 'Done', failed: 'Failed', skipped: 'Skipped', waiting: 'Needs approval' };
const STATUS_TEXT = {
  idle: 'No run yet', planning: 'Planning', 'awaiting-plan': 'Waiting for you: the plan', running: 'Running', paused: 'Paused',
  'awaiting-approval': 'Waiting for you: an approval', 'awaiting-answer': 'Waiting for you: a question',
  stopped: 'Stopped', finished: 'Finished', failed: 'Failed',
};

export class VgRunDebug extends VgElement {
  static props = {
    /** A run store from createRunStore() (property only); or set `state` yourself */
    store: { type: Object, attr: false },
    /** A run state object, when not using a store */
    state: { type: Object, attr: false },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--vg-s-7); align-items: start; }
    @container (max-width: 640px) { .grid { grid-template-columns: 1fr; gap: var(--vg-s-6); } }
    .col { display: grid; gap: var(--vg-s-6); min-width: 0; }
    .head { display: grid; gap: var(--vg-s-2); }
    .status { display: flex; align-items: center; gap: var(--vg-s-3); font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    .status[data-s="running"], .status[data-s="planning"] { color: var(--vg-ink); }
    .status[data-s="finished"] { color: var(--vg-ok); }
    .status[data-s="failed"] { color: var(--vg-fail); }
    .goal { color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    h4 { margin-bottom: var(--vg-s-3); }
    .steps { border-top: var(--vg-border); }
    .step { display: grid; grid-template-columns: auto 1fr auto; gap: var(--vg-s-2) var(--vg-s-4); align-items: start; padding: var(--vg-s-4) 0; border-bottom: var(--vg-border); }
    .step svg { margin-top: 2px; color: var(--vg-fg-3); }
    .step[data-s="done"] svg { color: var(--vg-ok); }
    .step[data-s="failed"] svg { color: var(--vg-fail); }
    .step[data-s="running"] svg { color: var(--vg-ink); }
    .step[data-s="waiting"] svg { color: var(--vg-costly); }
    .step[data-s="skipped"] .lbl { color: var(--vg-fg-3); text-decoration: line-through; }
    .lbl { font-weight: 550; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .sub { display: flex; flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-4); margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .ask { padding: var(--vg-s-5); border: 1px solid var(--vg-ink); border-left-width: 4px; border-radius: var(--vg-radius); background: var(--vg-surface); display: grid; gap: var(--vg-s-5); }
    .ask[data-kind="approval"] { border-color: var(--vg-costly); }
    .ask .q { font-weight: 600; line-height: var(--vg-leading-tight); }
    .ask .why { font-size: var(--vg-text-xs); color: var(--vg-fg-2); display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-4); align-items: center; }
    .ask label { display: grid; gap: var(--vg-s-2); font-size: var(--vg-text-sm); font-weight: 600; }
    .fields { display: grid; gap: var(--vg-s-4); }
    .fields .num-field { max-width: 14ch; }
    .btns { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); }
    .opts { display: grid; gap: var(--vg-s-3); }
    .opts .btn { justify-content: flex-start; height: auto; min-height: var(--vg-control-h); padding: var(--vg-s-3) var(--vg-s-5); white-space: normal; text-align: left; line-height: var(--vg-leading-tight); }
    .opts small { display: block; font-weight: 400; color: var(--vg-fg-2); font-size: var(--vg-text-xs); margin-top: var(--vg-s-1); }
    .other { display: grid; grid-template-columns: 1fr auto; gap: var(--vg-s-4); align-items: end; }
    .msg { white-space: pre-wrap; overflow-wrap: anywhere; max-width: 68ch; }
    .msg + .msg { margin-top: var(--vg-s-4); }
    .caret { display: inline-block; width: 2px; height: 1em; vertical-align: -2px; background: var(--vg-ink); margin-left: 1px; }
    .rc { display: grid; grid-template-columns: 1fr auto; gap: var(--vg-s-2) var(--vg-s-4); align-items: center; padding: var(--vg-s-4) 0; border-bottom: var(--vg-border); }
    .rc:first-of-type { border-top: var(--vg-border); }
    .rc[data-s="undone"] .lbl { text-decoration: line-through; color: var(--vg-fg-3); }
    .end { padding: var(--vg-s-5); border-radius: var(--vg-radius); background: var(--vg-surface-2); display: grid; gap: var(--vg-s-3); font-size: var(--vg-text-sm); }
    .end[data-s="failed"] { background: var(--vg-fail-soft); }
    .end ul { display: grid; gap: var(--vg-s-1); padding-left: var(--vg-s-6); list-style: square; color: var(--vg-fg-2); }
    .none { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
  `;

  constructor() {
    super();
    this._edits = {};
    this._editsFor = null;
  }

  changed(name) {
    if (name !== 'store') return;
    this._off?.();
    this._off = this.store?.subscribe ? this.store.subscribe(() => this.requestUpdate()) : null;
  }
  connected() {
    if (this.store && !this._off) this.changed('store');
    this._tick = setInterval(() => {
      const s = this._s;
      if (selectNeedsUser(s)?.kind === 'approval' || s.receipts.some((r) => r.undoUntil && r.status === 'done')) this.requestUpdate();
    }, 1000);
  }
  disconnected() {
    this._off?.();
    this._off = null;
    clearInterval(this._tick);
  }

  get _s() { return this.state || this.store?.getState?.() || initialState(); }

  render() {
    const s = this._s;
    const p = selectProgress(s);
    const need = selectNeedsUser(s);
    const b = s.budget;
    return html`
      <div class="grid">
        <div class="col">
          <div class="head">
            <p class="status" data-s="${s.status}" role="status">${STATUS_TEXT[s.status] || s.status}</p>
            ${s.goal ? html`<p class="goal">${s.goal}</p>` : html`<p class="goal">Press Start to run the refund-desk script.</p>`}
            <p class="sub">
              <span class="num">${p.settled} of ${p.total} steps settled</span>
              ${s.autonomy ? html`<span>autonomy: ${s.autonomy}</span>` : ''}
              ${b ? html`<span class="num">spent ${formatMoney(b.spent.cost ?? 0, b.currency || 'EUR')}${b.limit?.cost != null ? ` of ${formatMoney(b.limit.cost, b.currency || 'EUR')}` : ''}</span>` : ''}
            </p>
          </div>
          <section aria-label="Steps">
            <h4 class="caps">Steps</h4>
            ${s.steps.length
              ? html`<ol class="steps">${s.steps.map((st) => html`
                  <li class="step" data-key="s-${st.id}" data-s="${st.status}">
                    ${icon(STEP_ICON[st.status] || 'circle', 16)}
                    <div>
                      <div class="lbl">${st.label}</div>
                      <div class="sub">
                        <span>${STEP_WORD[st.status] || st.status}</span>
                        <span class="mono">${st.tool}</span>
                        ${st.durationMs != null && st.status !== 'pending' ? html`<span class="num">${st.durationMs < 1000 ? `${st.durationMs} ms` : formatDuration(st.durationMs)}</span>` : ''}
                        ${st.error ? html`<span>${st.error}</span>` : ''}
                        ${st.status === 'skipped' && st.reason ? html`<span>${st.reason}</span>` : ''}
                      </div>
                    </div>
                    <span class="tier" data-tier="${TIERS[st.tier] ? st.tier : 'read'}">${(TIERS[st.tier] || TIERS.read).short}</span>
                  </li>`)}</ol>`
              : html`<p class="none">No plan yet.</p>`}
          </section>
        </div>
        <div class="col">
          ${need ? this._need(need, s) : ''}
          ${this._end(s)}
          <section aria-label="Agent text">
            <h4 class="caps">Agent text</h4>
            ${s.messages.length
              ? s.messages.map((m) => html`<p class="msg" data-key="m-${m.id}">${m.text}${m.status === 'streaming' ? html`<i class="caret" aria-hidden="true"></i>` : ''}</p>`)
              : html`<p class="none">Nothing said yet.</p>`}
          </section>
          <section aria-label="Receipts">
            <h4 class="caps">Receipts</h4>
            ${s.receipts.length ? s.receipts.map((r) => this._receipt(r)) : html`<p class="none">Nothing has been changed.</p>`}
          </section>
        </div>
      </div>
    `;
  }

  _need(need, s) {
    if (need.kind === 'plan') {
      return html`<section class="ask" data-kind="plan" aria-label="Plan to decide">
        <p class="q">Run this plan of ${need.plan.steps?.length ?? 0} steps?</p>
        <div class="btns">
          <button class="btn btn-primary" data-click="plan" data-decision="go">Run the plan</button>
          <button class="btn" data-click="plan" data-decision="manual">I will do it myself</button>
        </div>
      </section>`;
    }
    if (need.kind === 'question') {
      const q = need.question;
      return html`<section class="ask" data-kind="question" aria-label="Question from the agent">
        <p class="q">${q.prompt}</p>
        <div class="opts">
          ${q.options.map((o) => html`<button class="btn" data-click="answer" data-q="${q.id}" data-option="${o.id}"><span>${o.label}${o.detail ? html`<small>${o.detail}</small>` : ''}</span></button>`)}
        </div>
        ${q.allowOther
          ? html`<div class="other">
              <label>Something else <input class="field" id="other" type="text" autocomplete="off"></label>
              <button class="btn" data-click="answerOther" data-q="${q.id}">Send answer</button>
            </div>`
          : ''}
      </section>`;
    }
    const a = need.approval;
    if (this._editsFor !== a.id) { this._editsFor = a.id; this._edits = {}; }
    const left = Math.max(0, Math.ceil((a.expiresAt - Date.now()) / 1000));
    return html`<section class="ask" data-kind="approval" aria-label="Approval needed">
      <p class="q">${a.title}</p>
      <p class="why">
        <span class="tier" data-tier="costly">${TIERS.costly.label}</span>
        <span class="mono">${a.tool}</span>
        <span class="num">${s.paused ? 'run paused' : `expires in ${left} s`}</span>
      </p>
      ${a.fields?.length
        ? html`<div class="fields">${a.fields.map((f) => html`
            <label data-key="af-${a.id}-${f.name}">${f.label}
              ${f.type === 'textarea'
                ? html`<textarea class="field" rows="3" data-input="edit" data-name="${f.name}">${a.args?.[f.name] ?? ''}</textarea>`
                : html`<input class="field ${f.type === 'number' ? 'num-field num' : ''}" type="text" inputmode="${f.type === 'number' ? 'decimal' : 'text'}" autocomplete="off"
                    value="${a.args?.[f.name] ?? ''}" data-input="edit" data-name="${f.name}">`}
            </label>`)}</div>`
        : ''}
      <div class="btns">
        <button class="btn btn-primary" data-click="approve" data-id="${a.id}">Approve</button>
        <button class="btn" data-click="cancel" data-id="${a.id}">Cancel this action</button>
      </div>
    </section>`;
  }

  _end(s) {
    if (s.status === 'finished') return html`<div class="end" data-s="finished"><strong>Finished</strong><span>${s.summary}</span></div>`;
    if (s.status === 'failed') {
      return html`<div class="end" data-s="failed"><strong>Failed: ${s.error}</strong>
        ${s.failure?.done?.length ? html`<span>Done before the failure:</span><ul>${s.failure.done.map((d) => html`<li>${d}</li>`)}</ul>` : ''}
        ${s.failure?.notDone?.length ? html`<span>Not done:</span><ul>${s.failure.notDone.map((d) => html`<li>${d}</li>`)}</ul>` : ''}
      </div>`;
    }
    if (s.status === 'stopped') {
      const part = s.stopped?.partial || {};
      return html`<div class="end" data-s="stopped"><strong>Stopped (${s.stopped?.reason || 'no reason given'})</strong>
        <span>Kept:</span>
        ${part.kept?.length ? html`<ul>${part.kept.map((k) => html`<li>${k.label}</li>`)}</ul>` : html`<span class="none">Nothing was done.</span>`}
        ${part.discarded?.length ? html`<span>Discarded:</span><ul>${part.discarded.map((k) => html`<li>${k.label}: ${k.why}</li>`)}</ul>` : ''}
      </div>`;
    }
    return '';
  }

  _receipt(r) {
    const left = r.undoUntil ? Math.max(0, Math.ceil((r.undoUntil - Date.now()) / 1000)) : 0;
    return html`<div class="rc" data-key="r-${r.id}" data-s="${r.status}">
      <div>
        <div class="lbl">${r.action}</div>
        <div class="sub">
          <span>${r.status === 'undone' ? 'Undone' : 'Done'}</span><span>${r.target}</span><span class="num">${formatTime(r.at)}</span>
          ${r.status === 'done' && !left && r.noUndoReason ? html`<span>${r.noUndoReason}</span>` : ''}
          ${r.status === 'done' && r.undoUntil && !left ? html`<span>Undo window closed</span>` : ''}
        </div>
      </div>
      ${r.status === 'done' && left ? html`<button class="btn btn-sm" data-click="undo" data-id="${r.id}">${icon('undo', 14)} Undo <span class="num">(${left} s)</span></button>` : ''}
    </div>`;
  }

  _cmd(command) { this.emit('vg-debug-command', command); }

  plan(e, el) { this._cmd({ type: 'plan', decision: el.dataset.decision }); }
  answer(e, el) { this._cmd({ type: 'answer', id: el.dataset.q, optionId: el.dataset.option }); }
  answerOther(e, el) {
    const text = this.$('#other')?.value.trim();
    if (!text) return this.$('#other')?.focus();
    this._cmd({ type: 'answer', id: el.dataset.q, text });
  }
  edit(e, el) { this._edits[el.dataset.name] = el.value; }
  approve(e, el) {
    const a = this._s.approvals.byId[el.dataset.id];
    const args = {};
    for (const f of a?.fields || []) {
      if (!(f.name in this._edits)) continue;
      const v = f.type === 'number' ? parseNumber(this._edits[f.name]) : this._edits[f.name];
      if (v !== a.args?.[f.name]) args[f.name] = v;
    }
    const edited = Object.keys(args).length > 0;
    this._cmd({ type: 'approve', id: el.dataset.id, decision: edited ? 'edit' : 'approve', ...(edited ? { args } : {}) });
  }
  cancel(e, el) { this._cmd({ type: 'approve', id: el.dataset.id, decision: 'cancel' }); }
  undo(e, el) { this._cmd({ type: 'undo', id: el.dataset.id }); }
}

define('vg-run-debug', VgRunDebug);
