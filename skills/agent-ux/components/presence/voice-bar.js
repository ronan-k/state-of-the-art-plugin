// <vg-voice-bar> — the control strip of a voice session: who is doing what, for how long, the
// newest words, mute, end, and a way out to typing. It never opens the microphone itself.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { picon } from './_icons.js';
import { STATES, STATE_LABELS } from './state-machine.js';
import { tailTruncate, formatClock } from './_util.js';
import './presence.js';

const PROBLEMS = {
  denied: {
    title: 'Microphone access is blocked',
    body: 'Nothing was recorded. To talk, allow the microphone for this site in your browser’s site settings (the icon beside the address), then try again.',
  },
  'no-microphone': {
    title: 'No microphone found',
    body: 'Plug in a microphone or headset, or pick one in your system sound settings, then try again.',
  },
  unsupported: {
    title: 'This browser cannot use the microphone here',
    body: 'Voice needs a secure (https) page and a current browser. You can carry on by typing.',
  },
};

const TRANSCRIPT_MAX = 240;

export class VgVoiceBar extends VgElement {
  static props = {
    /** Presence state of the agent: listening | thinking | speaking | acting | waiting | error | offline | idle */
    state: { type: String, default: 'listening', reflect: true },
    /** What is happening, in plain words. Defaults to the state's name. */
    label: String,
    /** 0..1 level of whoever is talking (your microphone while listening, the agent while speaking) */
    level: { type: Number, default: 0 },
    /** Live partial transcript. Only its end is shown. */
    transcript: String,
    /** Who the transcript line belongs to: "You", "Refund agent" */
    speaker: String,
    /** Shown while there is no transcript yet */
    hint: String,
    /** When the session started (ms since epoch). Empty hides the timer. */
    startedAt: Number,
    /** Microphone muted */
    muted: { type: Boolean, default: false, reflect: true },
    /** The session is over: timer stops, controls are disabled */
    ended: { type: Boolean, default: false, reflect: true },
    /** '' | denied | no-microphone | unsupported : shows the explanation instead of the session */
    problem: { type: String, default: '', reflect: true },
    /** Name of the agent, for the group label */
    agent: String,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .bar {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-4) var(--vg-s-6);
      padding: var(--vg-s-5) var(--vg-s-6); min-height: 64px;
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
    }
    .top { display: flex; align-items: baseline; flex-wrap: wrap; gap: 0 var(--vg-s-4); }
    .state { font-weight: 600; font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); }
    .elapsed { color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .flag { display: inline-flex; align-items: center; gap: var(--vg-s-2); color: var(--vg-warn); font-size: var(--vg-text-xs); font-weight: 550; }
    .line { display: flex; align-items: baseline; gap: var(--vg-s-3); margin-top: var(--vg-s-1); font-size: var(--vg-text-sm); color: var(--vg-fg-2); min-width: 0; }
    .who { flex: none; color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .more { flex: none; color: var(--vg-fg-3); display: none; }
    .tail { flex: 1 1 auto; min-width: 0; display: flex; overflow: hidden; white-space: nowrap; }
    .line:has(.tail[data-over]) .more { display: inline; }
    .txt { flex: none; }
    .hint { color: var(--vg-fg-3); }
    .ctl { display: flex; align-items: center; gap: var(--vg-s-4); }
    .btn[aria-pressed="true"] { background: var(--vg-warn-soft); border-color: var(--vg-warn); color: var(--vg-warn); }
    .type {
      display: inline-flex; align-items: center; gap: var(--vg-s-3); min-height: var(--vg-control-h); padding: 0 var(--vg-s-2);
      border: 0; background: none; color: var(--vg-ink); font-size: var(--vg-text-sm); cursor: pointer;
      text-decoration: underline; text-underline-offset: 2px; white-space: nowrap;
    }
    .type:hover { color: var(--vg-ink-hover); }
    .problem { grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; }
    .picon { display: grid; place-items: center; width: 40px; height: 40px; border: var(--vg-border); border-radius: var(--vg-radius); color: var(--vg-fg-2); }
    .ptitle { font-weight: 600; line-height: var(--vg-leading-tight); }
    .pbody { color: var(--vg-fg-2); font-size: var(--vg-text-sm); margin-top: var(--vg-s-2); max-width: 62ch; }
    .problem .ctl { align-self: center; }
    @container (max-width: 520px) {
      .bar { grid-template-columns: auto minmax(0, 1fr); }
      .ctl { grid-column: 1 / -1; flex-wrap: wrap; }
      .ctl .type { margin-left: auto; }
    }
  `;

  connected() {
    this._tick = setInterval(() => { if (this.startedAt && !this.ended && !this.problem) this.requestUpdate(); }, 1000);
    this._ro = new ResizeObserver(() => this._measure());
    this._ro.observe(this);
  }

  disconnected() {
    clearInterval(this._tick);
    this._ro?.disconnect();
  }

  changed(name, value, old) {
    if (value === old) return;
    if (name === 'problem' && PROBLEMS[value]) announce(`${PROBLEMS[value].title}. ${PROBLEMS[value].body}`);
    if (name === 'state' && (value === 'waiting' || value === 'error')) queueMicrotask(() => announce(this._label));
    if (name === 'ended') this._endedAt = value ? Date.now() : 0;
  }

  get _state() { return STATES.includes(this.state) ? this.state : 'idle'; }
  get _label() { return this.label || STATE_LABELS[this._state]; }

  render() {
    const group = this.agent ? `Voice session with ${this.agent}` : 'Voice session';
    const problem = PROBLEMS[this.problem];
    if (problem) {
      return html`
        <section class="bar problem" role="group" aria-label="${group}">
          <span class="picon">${picon('mic-off', 20)}</span>
          <div>
            <p class="ptitle">${problem.title}</p>
            <p class="pbody">${problem.body}</p>
          </div>
          <div class="ctl">
            ${this.problem === 'unsupported' ? '' : html`<button class="btn" data-click="retry">${icon('refresh', 14)} Try again</button>`}
            <button class="type" data-click="type">${picon('keyboard', 16)} Type instead</button>
          </div>
        </section>
      `;
    }
    const state = this.ended ? 'idle' : this._state;
    const label = this.ended ? 'Voice session ended' : this._label;
    const end = this.ended ? this._endedAt || Date.now() : Date.now();
    const elapsed = this.startedAt ? formatClock(end - this.startedAt) : '';
    const full = (this.transcript || '').replace(/\s+/g, ' ').trim();
    const shown = tailTruncate(full, TRANSCRIPT_MAX);
    return html`
      <section class="bar" role="group" aria-label="${group}">
        <vg-presence size="40" state="${state}" level="${this.muted && state === 'listening' ? 0 : this.level}" decorative></vg-presence>
        <div>
          <div class="top">
            <span class="state">${label}</span>
            ${elapsed ? html`<span class="elapsed mono"><span class="sr-only">Elapsed </span>${elapsed}</span>` : ''}
            ${this.muted && !this.ended ? html`<span class="flag">${picon('mic-off', 12)} Microphone muted</span>` : ''}
          </div>
          <div class="line" title="${full}">
            ${full && this.speaker ? html`<span class="who">${this.speaker}</span>` : ''}
            <span class="more" aria-hidden="true">…</span>
            ${full
              ? html`<span class="tail"><span class="txt">${shown.replace(/^…/, '')}</span></span>`
              : html`<span class="hint truncate">${this.hint || (this.ended ? 'No one is listening now.' : state === 'listening' ? 'Start speaking when you are ready.' : 'No words yet.')}</span>`}
          </div>
        </div>
        <div class="ctl">
          <button class="btn btn-icon" data-click="toggleMute" aria-pressed="${this.muted ? 'true' : 'false'}" aria-label="Mute microphone" title="${this.muted ? 'Unmute microphone' : 'Mute microphone'}" ${this.ended ? html`disabled` : ''}>
            ${this.muted ? picon('mic-off', 16) : icon('mic', 16)}
          </button>
          <button class="btn" data-click="end" ${this.ended ? html`disabled` : ''}>${picon('hang-up', 16)} End</button>
          <button class="type" data-click="type">${picon('keyboard', 16)} Type instead</button>
        </div>
      </section>
    `;
  }

  updated() { this._measure(); }

  // The transcript is one line. When it does not fit, whole words are dropped from the start
  // until it does, so the newest words stay visible and nothing is cut mid-letter.
  _measure() {
    const tail = this.$('.tail');
    if (!tail) return;
    const txt = tail.firstElementChild;
    const full = (this.transcript || '').replace(/\s+/g, ' ').trim();
    const shown = tailTruncate(full, TRANSCRIPT_MAX).replace(/^…/, '');
    const words = shown.split(' ');
    let from = 0;
    txt.textContent = shown;
    const room = tail.clientWidth;
    while (from < words.length - 1 && txt.offsetWidth > room) {
      from++;
      txt.textContent = words.slice(from).join(' ');
    }
    tail.toggleAttribute('data-over', from > 0 || shown.length < full.length);
  }

  toggleMute() {
    const muted = !this.muted;
    if (this.emit('vg-voice-mute', { muted }, { cancelable: true })) {
      this.muted = muted;
      announce(muted ? 'Microphone muted' : 'Microphone on');
    }
  }

  end() {
    if (this.emit('vg-voice-end', { elapsedMs: this.startedAt ? Date.now() - this.startedAt : 0 }, { cancelable: true })) {
      this.ended = true;
      announce('Voice session ended');
    }
  }

  type() { this.emit('vg-voice-type', { transcript: this.transcript || '' }); }
  retry() { this.emit('vg-voice-retry', { problem: this.problem }); }
}

define('vg-voice-bar', VgVoiceBar);
