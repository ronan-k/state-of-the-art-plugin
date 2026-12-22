// <vg-plan> — what the agent intends to do, shown before it does anything. Steps name the real
// targets, each carries its risk tier, and the user leaves by one of three exits:
// run it, edit it, or do it by hand.
import { VgElement, define, html, css, announce, nextId, formatMoney } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, tierOf, tierLabel, planSummary, formatTargets, parseTargets, moveItem, removeAt, canMove, validatePlanSteps, formatSpan } from './_live-util.js';

export class VgPlan extends VgElement {
  static props = {
    /** Plan: { id, goal, steps: Step[], estimate?: { ms, cost, currency } } */
    plan: Object,
    /** '' while the user has not chosen; 'go' or 'manual' once decided (read-only) */
    decided: { type: String, reflect: true },
    /** Edit mode is on */
    editing: { type: Boolean, reflect: true },
    /** Label of the primary button */
    runLabel: { type: String, default: 'Run plan' },
  };

  static styles = [liveSheet(css), css`
    .goal { margin-top: var(--vg-s-2); }
    .facts { justify-content: var(--vg-actions-justify, flex-start); display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); margin-top: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .facts span { display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    .facts .ask { color: var(--vg-costly); font-weight: 600; }
    .list { border-top: var(--vg-border); }
    .row { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; align-items: baseline; gap: var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); }
    .row:last-child { border-bottom: 0; }
    .n { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .lab { overflow-wrap: anywhere; }
    .lab b { font-weight: 550; }
    .lab .tg { color: var(--vg-fg-2); }
    .row .tier { align-self: center; }

    /* edit mode */
    .erow { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; gap: var(--vg-s-4); align-items: start; padding: var(--vg-s-5) var(--vg-s-6); border-bottom: var(--vg-border); }
    .erow .n { padding-top: 26px; }
    .pair { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: var(--vg-s-4); }
    .tools { display: flex; gap: var(--vg-s-1); padding-top: 21px; }
    .erow .meta { display: flex; align-items: center; gap: var(--vg-s-4); margin-top: var(--vg-s-3); min-height: 18px; }
    .outcome { display: flex; align-items: flex-start; gap: var(--vg-s-4); font-size: var(--vg-text-sm); }
    .outcome svg { margin-top: 2px; }
    .outcome[data-d="go"] svg { color: var(--vg-ok); }
    .outcome b { font-weight: 600; }
    .foot .note { margin-top: var(--vg-s-4); }
    .push { margin-left: auto; }
    @container (max-width: 460px) {
      .pair { grid-template-columns: 1fr; }
      .erow { grid-template-columns: 20px minmax(0, 1fr); }
      .tools { grid-column: 2; padding-top: 0; }
      .row { grid-template-columns: 20px minmax(0, 1fr); padding-inline: var(--vg-s-5); }
      .row .tier { grid-column: 2; justify-self: start; }
      .push { margin-left: 0; }
    }
  `];

  connected() { this._uid = this._uid || nextId('vg-plan'); }

  get steps() { return Array.isArray(this.plan?.steps) ? this.plan.steps : []; }

  estimate(est) {
    if (!est) return '';
    return html`
      ${est.ms ? html`<span>${icon('clock', 14)} About ${formatSpan(est.ms)}</span>` : ''}
      ${est.cost != null ? html`<span>${icon('coin', 14)} About ${formatMoney(Number(est.cost) || 0, est.currency || 'EUR')}</span>` : ''}`;
  }

  render() {
    const plan = this.plan;
    if (!plan) return html`<div class="card body"><p class="caps">Plan</p><p class="empty">No plan yet. The agent shows one here before it acts.</p></div>`;
    const steps = this.editing ? this._draft || this.begin() : this.steps;
    const sum = planSummary({ steps });
    const decided = this.decided === 'go' || this.decided === 'manual' ? this.decided : '';
    return html`
      <section class="card" aria-labelledby="${this._uid}-goal">
        <div class="body">
          <p class="eyebrow caps band">${decided === 'go' ? 'Plan approved' : decided === 'manual' ? 'Plan not used' : this.editing ? 'Editing the plan' : 'Plan to review'}${this._edited && !this.editing ? html`<span class="faint">· edited by you</span>` : ''}</p>
          <h3 class="title goal" id="${this._uid}-goal">${plan.goal}</h3>
          <p class="facts">
            <span>${sum.countText}</span>
            ${this.estimate(plan.estimate)}
            ${sum.total ? html`<span class="${sum.approvals ? 'ask' : ''}">${icon(sum.approvals ? 'shield' : 'check', 14)} ${sum.text}</span>` : ''}
          </p>
        </div>
        ${this.editing ? this.editor(steps) : this.reader(steps)}
        <div class="foot">
          ${decided ? html`
            <p class="outcome" data-d="${decided}">${icon(decided === 'go' ? 'circle-check' : 'user', 16)}
              <span>${decided === 'go' ? html`<b>You approved this plan.</b> ${sum.askText}` : html`<b>You are doing this yourself.</b> The agent will not act on this plan.`}</span></p>`
          : this.editing ? html`
            <div class="actions">
              <button class="btn btn-primary" type="button" data-click="onPlanSave">Save changes</button>
              <button class="btn" type="button" data-click="onPlanCancel">Cancel</button>
            </div>
            ${this._saveError ? html`<p class="err note" role="alert">${icon('alert', 14)} ${this._saveError}</p>` : ''}`
          : html`
            <div class="actions">
              <button class="btn btn-primary" type="button" data-click="onPlanRun" ${sum.total ? '' : html`disabled`}>${icon('play', 14)} ${this.runLabel}</button>
              <button class="btn" type="button" data-click="onPlanEdit" data-ref="edit">${icon('edit', 14)} Edit</button>
              <button class="btn btn-ghost push" type="button" data-click="onPlanManual">I’ll do it myself</button>
            </div>
            <p class="note">${sum.total ? sum.askText : 'There is nothing to run. Edit the plan or do it yourself.'}</p>`}
        </div>
      </section>
    `;
  }

  reader(steps) {
    if (!steps.length) return html`<div class="list"><p class="row empty"><span></span>This plan has no steps.</p></div>`;
    return html`
      <ol class="list">
        ${steps.map((s, i) => {
          const tier = tierOf(s);
          const targets = formatTargets(s.targets, 4);
          return html`<li class="row" data-key="${s.id}">
            <span class="n mono" aria-hidden="true">${i + 1}</span>
            <span class="lab"><b>${s.label}</b>${targets ? html`<span class="tg">: ${targets}</span>` : ''}</span>
            <span class="tier" data-tier="${tier}">${tierLabel(tier)}</span>
          </li>`;
        })}
      </ol>`;
  }

  editor(steps) {
    if (!steps.length) return html`<div class="list"><p class="row empty"><span></span>Every step is removed. Cancel to bring the plan back.</p></div>`;
    const errors = this._errors || {};
    return html`
      <ol class="list">
        ${steps.map((s, i) => {
          const tier = tierOf(s);
          const id = `${this._uid}-${s.id}`;
          const n = i + 1;
          return html`<li class="erow" data-key="${s.id}">
            <span class="n mono" aria-hidden="true">${n}</span>
            <div>
              <div class="pair">
                <div>
                  <label class="lbl" for="${id}-l">Step ${n} does</label>
                  <input class="field" id="${id}-l" data-id="${s.id}" data-input="onPlanLabel" value="${s.label}" autocomplete="off"
                    aria-invalid="${errors[s.id] ? 'true' : 'false'}" ${errors[s.id] ? html`aria-describedby="${id}-e"` : ''}>
                </div>
                <div>
                  <label class="lbl" for="${id}-t">On <span class="faint">(separate with commas)</span></label>
                  <input class="field" id="${id}-t" data-id="${s.id}" data-input="onPlanTargets" value="${this._targetText[s.id] ?? ''}" autocomplete="off">
                </div>
              </div>
              <div class="meta">
                <span class="tier" data-tier="${tier}">${tierLabel(tier)}</span>
                ${errors[s.id] ? html`<span class="err" id="${id}-e">${icon('alert', 14)} ${errors[s.id]}</span>` : ''}
              </div>
            </div>
            <div class="tools">
              <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="onPlanMove" data-id="${s.id}" data-dir="-1" aria-label="Move step ${n} up: ${s.label}" ${canMove(steps, i, -1) ? '' : html`disabled`}>${icon('arrow-up', 14)}</button>
              <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="onPlanMove" data-id="${s.id}" data-dir="1" aria-label="Move step ${n} down: ${s.label}" ${canMove(steps, i, 1) ? '' : html`disabled`}>${icon('arrow-down', 14)}</button>
              <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="onPlanRemove" data-id="${s.id}" aria-label="Remove step ${n}: ${s.label}">${icon('trash', 14)}</button>
            </div>
          </li>`;
        })}
      </ol>`;
  }

  updated() {
    if (!this._focusNext) return;
    const el = this.$(this._focusNext);
    this._focusNext = null;
    el?.focus();
  }

  decide(decision, plan) {
    return this.emit('vg-plan-decide', { decision, plan }, { cancelable: true });
  }

  onPlanRun() {
    if (!this.decide('go', this.plan)) return;
    this.decided = 'go';
    announce(`Plan approved. ${planSummary(this.plan).askText}`);
  }

  onPlanManual() {
    if (!this.decide('manual', this.plan)) return;
    this.decided = 'manual';
    announce('You are doing this yourself. The agent will not act on this plan.');
  }

  // Start a working copy; the plan itself changes only when the host accepts the save.
  begin() {
    this._draft = this.steps.map((s) => ({ ...s }));
    this._targetText = Object.fromEntries(this._draft.map((s) => [s.id, (s.targets || []).join(', ')]));
    this._errors = {};
    this._saveError = '';
    return this._draft;
  }

  onPlanEdit() {
    this.begin();
    this.editing = true;
    this._focusNext = '.erow input';
    announce('Editing the plan. Reorder, change or remove steps, then save.');
  }

  onPlanLabel(_e, el) {
    const s = this._draft.find((x) => x.id === el.dataset.id);
    if (s) s.label = el.value;
    if (this._errors[el.dataset.id] && el.value.trim()) { delete this._errors[el.dataset.id]; this.requestUpdate(); }
  }

  onPlanTargets(_e, el) {
    this._targetText[el.dataset.id] = el.value;
  }

  onPlanMove(_e, el) {
    const id = el.dataset.id;
    const dir = Number(el.dataset.dir);
    const i = this._draft.findIndex((s) => s.id === id);
    if (!canMove(this._draft, i, dir)) return;
    this._draft = moveItem(this._draft, i, dir);
    const at = i + dir;
    // Keep focus on the step that moved; if it reached an end, its other arrow takes over.
    const stay = canMove(this._draft, at, dir) ? dir : -dir;
    this._focusNext = `.erow[data-key="${CSS.escape(id)}"] [data-dir="${stay}"]`;
    this.requestUpdate();
    announce(`${this._draft[at].label} is now step ${at + 1} of ${this._draft.length}`);
  }

  onPlanRemove(_e, el) {
    const i = this._draft.findIndex((s) => s.id === el.dataset.id);
    if (i < 0) return;
    const [gone] = this._draft.slice(i, i + 1);
    this._draft = removeAt(this._draft, i);
    const next = this._draft[i] || this._draft[i - 1];
    this._focusNext = next ? `.erow[data-key="${CSS.escape(next.id)}"] [data-click="onPlanRemove"]` : '[data-click="onPlanCancel"]';
    this.requestUpdate();
    announce(`Removed: ${gone.label}. ${this._draft.length} step${this._draft.length === 1 ? '' : 's'} left.`);
  }

  onPlanSave() {
    if (!this._draft.length) {
      this._saveError = 'A plan needs at least one step. Cancel to bring the steps back, or do it yourself.';
      this.requestUpdate();
      return;
    }
    this._errors = validatePlanSteps(this._draft);
    const firstBad = Object.keys(this._errors)[0];
    if (firstBad) {
      this._saveError = '';
      this._focusNext = `.erow[data-key="${CSS.escape(firstBad)}"] input`;
      this.requestUpdate();
      announce(`Step ${this._draft.findIndex((s) => s.id === firstBad) + 1}: ${this._errors[firstBad]}`, 'assertive');
      return;
    }
    const steps = this._draft.map((s) => {
      const targets = parseTargets(this._targetText[s.id]);
      const out = { ...s, label: s.label.trim() };
      if (targets.length) out.targets = targets; else delete out.targets;
      return out;
    });
    const plan = { ...this.plan, steps };
    if (!this.decide('edit', plan)) return;
    this.plan = plan;
    this._edited = true;
    this._draft = null;
    this.editing = false;
    this._focusNext = '[data-ref="edit"]';
    announce(`Plan saved. ${planSummary(plan).text}.`);
  }

  onPlanCancel() {
    this._draft = null;
    this.editing = false;
    this._focusNext = '[data-ref="edit"]';
    announce('Changes discarded.');
  }
}

define('vg-plan', VgPlan);
