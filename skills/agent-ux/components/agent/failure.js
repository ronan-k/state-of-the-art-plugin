// <vg-failure> — a failed run shown as a state, not an apology: what was done, what was not,
// the cause in plain words, and the ways forward. The plan is kept.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, resumeStep, retryPlan, failureLead, planKeptNote } from './_after-util.js';

export class VgFailure extends VgElement {
  static props = {
    /** { title, error: string | { message, detail?, code? }, done: [labels], notDone: [labels], canResume, canRetry, canHandoff?, retryFrom?, retryLabel?, uncertain? }
     *  uncertain: what could not be confirmed, in words that follow "Not confirmed:" ("whether the refund reached the card"). */
    failure: Object,
    /** '' | 'resuming' | 'retrying' | 'handed-off'. Set by the component when the host accepts an action; the host resets it. */
    state: { type: String, default: '', reflect: true },
  };

  static styles = [afterStyles(), css`
    .fail { border-color: var(--vg-fail); overflow: hidden; }
    .top { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--vg-s-2) var(--vg-s-4); padding: var(--vg-s-5) var(--vg-s-6); background: var(--vg-fail-soft); border-bottom: var(--vg-border); }
    .top svg { color: var(--vg-fail); margin-top: 2px; }
    .top h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; }
    .top p { grid-column: 2; font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .body { padding: var(--vg-s-6); display: grid; gap: var(--vg-s-6); }
    .cols { display: grid; grid-template-columns: 1fr 1fr; gap: var(--vg-s-7); }
    h4 { margin-bottom: var(--vg-s-3); display: flex; gap: var(--vg-s-3); align-items: baseline; }
    h4 .n { color: var(--vg-fg-3); font-weight: 500; letter-spacing: 0; }
    .steps { display: grid; gap: var(--vg-s-1); }
    .steps li { display: grid; grid-template-columns: 2.4ch 16px minmax(0, 1fr); gap: var(--vg-s-3); align-items: start; padding: var(--vg-s-2) 0; font-size: var(--vg-text-sm); overflow-wrap: anywhere; }
    .steps .no { color: var(--vg-fg-3); font-size: var(--vg-text-2xs); text-align: right; padding-top: 2px; }
    .steps svg { margin-top: 2px; }
    .steps .ok svg { color: var(--vg-ok); }
    .steps .todo { color: var(--vg-fg-2); }
    .steps .here { color: var(--vg-fg); font-weight: 550; }
    .steps .here svg { color: var(--vg-fail); }
    .steps .tag { display: block; font-size: var(--vg-text-xs); font-weight: 500; color: var(--vg-fail); }
    .cause { border-left: 2px solid var(--vg-fail); padding-left: var(--vg-s-5); max-width: 72ch; }
    .cause p { overflow-wrap: anywhere; }
    .cause details { margin-top: var(--vg-s-3); }
    pre {
      margin: var(--vg-s-3) 0 0; padding: var(--vg-s-4) var(--vg-s-5); max-height: 200px; overflow: auto;
      background: var(--vg-surface-2); border-radius: var(--vg-radius); font: var(--vg-text-xs) / 1.6 var(--vg-font-mono);
      color: var(--vg-fg-2); white-space: pre-wrap; overflow-wrap: anywhere;
    }
    .foot { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); align-items: center; padding-top: var(--vg-s-5); border-top: var(--vg-border); }
    .kept { margin-left: auto; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    /* What the host could not confirm is not said in the voice of a fact: its own block, first in the body. */
    .unsure { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-5); background: var(--vg-warn-soft); border-left: 2px solid var(--vg-warn); font-size: var(--vg-text-md); overflow-wrap: anywhere; }
    .unsure svg { color: var(--vg-warn); margin-top: 3px; }
    .unsure b { font-weight: 650; color: var(--vg-warn); }
    .now { display: flex; gap: var(--vg-s-4); align-items: center; font-size: var(--vg-text-sm); font-weight: 550; }
    @container (max-width: 520px) {
      .cols { grid-template-columns: 1fr; gap: var(--vg-s-5); }
      .top, .body { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .kept { margin-left: 0; width: 100%; }
    }
  `];

  render() {
    const f = this.failure;
    if (!f) return html`<div class="panel"><p class="empty" style="padding: var(--vg-s-5) var(--vg-s-6)">No failure to show.</p></div>`;
    const done = f.done || [];
    const notDone = f.notDone || [];
    const err = typeof f.error === 'string' ? { message: f.error } : f.error || {};
    const detail = [err.code ? `code: ${err.code}` : '', err.detail || ''].filter(Boolean).join('\n');
    const n = resumeStep(f);
    const canResume = !!f.canResume && notDone.length > 0;
    const canHandoff = f.canHandoff !== false;
    const retry = retryPlan(f);
    const lead = failureLead(f);
    const keptNote = planKeptNote(f);
    const NOW = { resuming: `Resuming from step ${n}`, retrying: retry.doing, 'handed-off': 'Handed off to a person' };

    return html`
      <section class="panel fail" aria-labelledby="t">
        <header class="top">
          ${icon('circle-x', 18)}
          <h3 id="t">${f.title || 'The run stopped'}</h3>
          <p>${lead.position}${lead.kept ? `. ${lead.kept}` : ''}</p>
        </header>
        <div class="body">
          ${lead.uncertain ? html`<p class="unsure" role="note">${icon('alert', 16)}<span><b>Not confirmed:</b> ${lead.uncertain}</span></p>` : ''}
          <div class="cols">
            <div>
              <h4><span class="caps">${lead.uncertain ? 'Reported done' : 'Done'}</span><span class="n caps">${done.length}</span></h4>
              ${done.length
                ? html`<ol class="steps">${done.map((l, i) => html`<li class="ok"><span class="no mono">${i + 1}</span>${icon('check', 16, 'Done')}<span>${l}</span></li>`)}</ol>`
                : html`<p class="empty">Nothing ran before the failure.</p>`}
            </div>
            <div>
              <h4><span class="caps">Not done</span><span class="n caps">${notDone.length}</span></h4>
              ${notDone.length
                ? html`<ol class="steps" start="${done.length + 1}">${notDone.map((l, i) => html`
                    <li class="${i === 0 ? 'here' : 'todo'}">
                      <span class="no mono">${done.length + i + 1}</span>${icon(i === 0 ? 'circle-x' : 'circle-dash', 16, i === 0 ? 'Failed' : 'Not run')}
                      <span>${l}${i === 0 ? html`<span class="tag">Stopped here</span>` : ''}</span>
                    </li>`)}</ol>`
                : html`<p class="empty">Every step ran.</p>`}
            </div>
          </div>

          <div class="cause">
            <h4><span class="caps">Why it stopped</span></h4>
            <p>${err.message || 'The cause was not reported.'}</p>
            ${detail ? html`<details><summary>${icon('chevron-right', 12)} Technical detail</summary><pre tabindex="0" aria-label="Technical detail">${detail}</pre></details>` : ''}
          </div>

          <div class="foot">
            ${this.state && NOW[this.state]
              ? html`<p class="now" role="status">${this.state === 'handed-off' ? icon('user', 16) : html`<span class="spin">${icon('refresh', 16)}</span>`} ${NOW[this.state]}</p>`
              : html`
                ${canResume ? html`<button class="btn btn-primary" data-click="resume">${icon('play', 14)} Resume from step ${n}</button>` : ''}
                ${f.canRetry ? html`<button class="btn ${canResume ? '' : 'btn-primary'}" data-click="retry">${icon('refresh', 14)} ${retry.label}</button>` : ''}
                ${canHandoff ? html`<button class="btn ${canResume || f.canRetry ? '' : 'btn-primary'}" data-click="handoff">${icon('user', 14)} Hand off to a person</button>` : ''}
              `}
            ${keptNote ? html`<span class="kept">${keptNote}</span>` : ''}
          </div>
        </div>
      </section>
    `;
  }

  act(event, state, detail, say) {
    if (this.emit(event, detail, { cancelable: true })) {
      this.state = state;
      announce(say);
    }
  }
  resume() {
    const n = resumeStep(this.failure);
    this.act('vg-run-resume', 'resuming', { fromStep: n, label: this.failure.notDone?.[0] }, `Resuming from step ${n}`);
  }
  retry() {
    const r = retryPlan(this.failure);
    this.act('vg-run-retry', 'retrying', { fromStep: r.fromStep, label: r.label }, r.doing);
  }
  handoff() {
    const f = this.failure;
    this.act('vg-handoff', 'handed-off', { title: f.title, done: f.done || [], notDone: f.notDone || [], error: f.error }, 'Handed off to a person');
  }
}

define('vg-failure', VgFailure);
