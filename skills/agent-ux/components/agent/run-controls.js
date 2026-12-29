// <vg-run-controls> — stop, pause and resume, always within reach while the agent works.
// Stop asks once, inline, and says what happens to the partial work before it does anything.
import { VgElement, define, html, css, announce, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, toMs, formatSpan, runControlsState } from './_live-util.js';

export class VgRunControls extends VgElement {
  static props = {
    /** running | waiting | paused | stopping | stopped | finished. waiting: the run is held for the user; no clock ticks. */
    status: { type: String, default: 'running', reflect: true },
    /** With status="waiting", what is waited for: approval | question | plan | budget | failure, or your own words */
    waitingOn: String,
    /** What is running: "Refund for order #4821" */
    label: String,
    /** What stopping does to partial work: "2 finished steps are kept, the draft email is discarded" */
    partialNote: String,
    /** Time spent so far, in ms. Shown as is; the host updates it. */
    elapsed: Number,
    /** Or: when the run started (ms or ISO). The clock then ticks by itself while running. */
    startedAt: String,
    /** Stick to the bottom of the scrolling area */
    sticky: { type: Boolean, reflect: true },
  };

  static styles = [liveSheet(css), css`
    :host([sticky]) { position: sticky; bottom: var(--vg-s-5); z-index: 2; }
    :host([sticky]) .card { box-shadow: var(--vg-shadow-pop); }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-6); padding: var(--vg-s-4) var(--vg-s-5) var(--vg-s-4) var(--vg-s-6); min-height: 56px; }
    .info { display: flex; align-items: center; gap: var(--vg-s-5); flex: 1 1 220px; min-width: 0; }
    .lamp { position: relative; display: grid; place-items: center; width: 20px; height: 20px; flex: none; }
    .lamp .ring { position: absolute; inset: 2px; border-radius: 50%; border: 2px solid var(--vg-ink); animation: vg-live-pulse calc(var(--vg-dur-3) * 5) var(--vg-ease-out) infinite; }
    @media (prefers-reduced-motion: reduce) { .lamp .ring { animation: none; opacity: 0.35; transform: scale(1.4); } }
    .what { font-weight: 550; line-height: var(--vg-leading-tight); }
    .sub { display: flex; flex-wrap: wrap; gap: 0 var(--vg-s-4); margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-2); border-radius: var(--vg-radius-sm); }
    .sub b { font-weight: 600; color: var(--vg-fg); }
    .card[data-s="running"] .sub b { color: var(--vg-ink); }
    .card[data-s="waiting"] .sub b { color: var(--vg-costly); }
    /* Stop is the control that must never be missed: a heavier outline and weight than Pause beside it,
       in the text colour. It is not a danger button; the question it opens carries that. */
    .halt { border-color: var(--vg-fg); box-shadow: inset 0 0 0 1px var(--vg-fg); font-weight: 650; }
    .halt:focus-visible { box-shadow: inset 0 0 0 1px var(--vg-fg), var(--vg-focus); }
    .quiet { color: var(--vg-fg-2); }
    .confirm { flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-6); }
    .confirm p { flex: 1 1 240px; font-size: var(--vg-text-sm); }
    .confirm p b { font-weight: 600; }
    .card[data-ask] { border-color: var(--vg-costly); }
  `];

  connected() {
    this._uid = this._uid || nextId('vg-run');
    this._timer = setInterval(() => this.status === 'running' && this.startedAt && this.requestUpdate(), 1000);
  }
  disconnected() { clearInterval(this._timer); }

  changed(name, value) {
    if (name === 'status' && !runControlsState(value).live) this._ask = false;
    if (name === 'status' && value !== 'paused') this._heldFor = value === 'waiting';
  }

  get clock() {
    const t = toMs(this.startedAt);
    if (this.status === 'running' && !Number.isNaN(t)) return formatSpan(Date.now() - t);
    return this.elapsed ? formatSpan(this.elapsed) : '';
  }

  render() {
    const st = runControlsState(this.status, this.waitingOn);
    const key = st.key;
    const live = st.live;
    // A run that waits for the user is not running: no clock ticks beside "Waiting for you".
    const clock = key === 'waiting' ? '' : this.clock;
    const note = this.partialNote || 'Finished steps are kept. The step in progress is abandoned.';
    return html`
      <div class="card bar" role="group" aria-label="Run controls" data-s="${key}" ${this._ask ? html`data-ask` : ''}>
        ${this._ask ? html`
          <div class="confirm" data-keydown="onRunKey">
            <p id="${this._uid}-q"><b>Stop now?</b> ${note}</p>
            <div class="actions">
              <button class="btn btn-danger" type="button" data-click="onRunStop" aria-describedby="${this._uid}-q">${icon('stop', 14)} Stop run</button>
              <button class="btn" type="button" data-click="onRunKeep" data-ref="keep" aria-describedby="${this._uid}-q">${key === 'running' ? 'Keep running' : 'Keep the run'}</button>
            </div>
          </div>` : html`
          <div class="info">
            <span class="lamp st" data-s="${st.tone}" aria-hidden="true">${key === 'running' ? html`<span class="ring"></span>` : ''}${icon(st.icon, 16)}</span>
            <div class="grow">
              <p class="what truncate" title="${this.label}">${this.label || 'Agent run'}</p>
              <p class="sub" tabindex="-1" data-ref="state"><b>${st.word}</b>${clock ? html`<span class="mono span"><span class="sr-only">elapsed </span>${clock}</span>` : ''}${key === 'stopped' ? html`<span>${note}</span>` : st.more ? html`<span>${st.more}</span>` : ''}</p>
            </div>
          </div>
          ${live ? html`
            <div class="actions">
              ${key === 'paused'
                ? html`<button class="btn btn-primary" type="button" data-click="onRunResume" data-ref="toggle">${icon('play', 14)} Resume</button>`
                : html`<button class="btn quiet" type="button" data-click="onRunPause" data-ref="toggle">${icon('pause', 14)} Pause</button>`}
              <button class="btn halt" type="button" data-click="onRunAsk" data-ref="stop">${icon('stop', 14)} Stop</button>
            </div>` : ''}`}
      </div>
    `;
  }

  updated() {
    if (!this._focusNext) return;
    const el = this.$(this._focusNext);
    this._focusNext = null;
    el?.focus();
  }

  onRunPause() {
    const held = this.status === 'waiting';
    if (!this.emit('vg-run-pause', {}, { cancelable: true })) return;
    this.status = 'paused';
    this._heldFor = held; // resuming a run that was waiting for the user goes back to waiting, not to "Running"
    this._focusNext = '[data-ref="toggle"]';
    announce('Paused. Nothing happens until you resume.');
  }

  onRunResume() {
    if (!this.emit('vg-run-resume', {}, { cancelable: true })) return;
    const back = this._heldFor ? 'waiting' : 'running';
    this.status = back;
    this._focusNext = '[data-ref="toggle"]';
    announce(back === 'waiting' ? `${runControlsState('waiting', this.waitingOn).word}.` : 'Running again.');
  }

  onRunAsk() {
    this._ask = true;
    this._focusNext = '[data-ref="keep"]'; // the safe choice gets focus
    this.requestUpdate();
  }

  onRunKeep() {
    this._ask = false;
    this._focusNext = '[data-ref="stop"]';
    this.requestUpdate();
  }

  onRunKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.onRunKeep(); }
  }

  onRunStop() {
    if (!this.emit('vg-run-stop', { reason: 'user', partialNote: this.partialNote }, { cancelable: true })) return;
    this._ask = false;
    this.status = 'stopping';
    this._focusNext = '[data-ref="state"]';
    announce('Stopping the run.');
  }
}

define('vg-run-controls', VgRunControls);
