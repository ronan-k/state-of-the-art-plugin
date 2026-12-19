// <vg-activity> — what the agent is doing right now, in the user's words, instead of "Thinking…".
// Shows elapsed time once it is worth showing, and offers a way out when it takes too long.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { createLabelThrottle, pushLabel, tickLabels } from './_util.js';
import './presence.js';

const SHOW_ELAPSED_AFTER = 2000; // ms
const MIN_LABEL_TIME = 600; // ms a label stays before the next may replace it
const SWEEP_MAX_CHARS = 90; // longer labels are shown without the sweep

export class VgActivity extends VgElement {
  static props = {
    /** Current activity, in the user's words: "Searching order history". Each new value joins the queue. */
    label: String,
    /** Several activities at once; shown in order, each for at least 600 ms. */
    labels: Array,
    /** thinking | acting | speaking | waiting : the pose of the small mark */
    state: { type: String, default: 'acting' },
    /** When the work started (ms since epoch). Defaults to when the element appeared. */
    startedAt: Number,
    /** Seconds after which "Still working. Stop?" appears */
    stuckAfter: { type: Number, default: 20 },
    /** The work is over: no sweep, the timer stops, no stop offer */
    done: { type: Boolean, default: false, reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .act { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: var(--vg-s-2) var(--vg-s-4); }
    vg-presence { margin-top: 3px; }
    .what { min-width: 0; line-height: var(--vg-leading); }
    .label { font-size: var(--vg-text-md); font-weight: 550; overflow-wrap: anywhere; margin-right: var(--vg-s-3); }
    .empty { color: var(--vg-fg-3); font-weight: 400; }
    .elapsed { color: var(--vg-fg-3); font-size: var(--vg-text-xs); white-space: nowrap; margin-right: var(--vg-s-4); }
    .stuck { display: inline-flex; align-items: center; gap: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-fg-2); white-space: nowrap; vertical-align: middle; }
    /* The sweep: each letter dips once, one after the other. Opacity only. */
    .c { animation: dip calc(var(--vg-dur-3) * 6) var(--vg-ease-in-out) infinite; animation-delay: calc(var(--i) * var(--vg-dur-1) / 3); }
    @keyframes dip { 0%, 30%, 100% { opacity: 1; } 12% { opacity: 0.55; } }
    :host([done]) .c { animation: none; }
    @media (prefers-reduced-motion: reduce) { .c { animation: none; } }
  `;

  constructor() {
    super();
    this._q = createLabelThrottle(MIN_LABEL_TIME);
    this._born = Date.now();
    this._stuckSaid = false;
    this._stopping = false;
  }

  connected() {
    this._timer = setInterval(() => this._tick(), 100);
  }

  disconnected() {
    clearInterval(this._timer);
  }

  changed(name, value) {
    if (name === 'label') this.push(value);
    if (name === 'labels' && Array.isArray(value)) for (const l of value) this.push(l);
    if (name === 'done') {
      this._endedAt = value ? Date.now() : 0;
      if (!value) { this._stopping = false; this._stuckSaid = false; }
    }
    if (name === 'startedAt') this._stuckSaid = false;
  }

  /** Queue an activity label. Text on screen never changes faster than every 600 ms. */
  push(label) {
    const next = pushLabel(this._q, label, Date.now());
    if (next !== this._q) { this._q = next; this.requestUpdate(); }
  }

  get elapsedMs() {
    const end = this.done ? this._endedAt || Date.now() : Date.now();
    return Math.max(0, end - (this.startedAt || this._born));
  }

  _tick() {
    const next = tickLabels(this._q, Date.now());
    const secs = Math.floor(this.elapsedMs / 1000);
    if (next !== this._q || secs !== this._secs) {
      this._q = next;
      this.requestUpdate();
    }
  }

  render() {
    const text = this._q.current;
    const ms = this.elapsedMs;
    const secs = (this._secs = Math.floor(ms / 1000));
    const stuck = !this.done && this.stuckAfter > 0 && ms >= this.stuckAfter * 1000;
    if (stuck && !this._stuckSaid) {
      this._stuckSaid = true;
      queueMicrotask(() => announce(`Still working after ${secs} seconds. You can stop it.`));
    }
    const sweep = !this.done && text && text.length <= SWEEP_MAX_CHARS;
    return html`
      <div class="act">
        <vg-presence size="16" state="${this.done ? 'idle' : this.state}" decorative></vg-presence>
        <span class="what">
          <span class="label" role="status">
            ${!text
              ? html`<span class="empty">${this.done ? 'Nothing running' : 'Starting'}</span>`
              : sweep
                ? html`<span class="sr-only">${text}</span><span aria-hidden="true">${[...text].map((ch, i) => html`<span class="c" style="--i:${i}">${ch}</span>`)}</span>`
                : text}
          </span>
          ${ms >= SHOW_ELAPSED_AFTER ? html`<span class="elapsed num" aria-hidden="true">${secs} s</span>` : ''}
          ${stuck
            ? html`<span class="stuck">
                ${this._stopping ? 'Stopping' : 'Still working. Stop?'}
                <button class="btn btn-sm" data-click="stop" aria-label="Stop: ${text || 'the current work'}" ${this._stopping ? html`disabled` : ''}>${icon('stop', 12)} Stop</button>
              </span>`
            : ''}
        </span>
      </div>
    `;
  }

  stop() {
    // The host stops the run and sets `done`; preventDefault() means it could not be stopped.
    if (this.emit('vg-stop', { label: this._q.current, elapsedMs: this.elapsedMs }, { cancelable: true })) {
      this._stopping = true;
      this.requestUpdate();
      announce('Stopping');
    }
  }
}

define('vg-activity', VgActivity);
