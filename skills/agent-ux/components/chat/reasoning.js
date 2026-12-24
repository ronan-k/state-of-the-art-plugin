// <vg-reasoning> — "Thought for 12 s", collapsible. Open while the agent is thinking, with the
// elapsed time ticking; closes itself when the thinking ends, unless the reader opened it.
import { VgElement, define, html, css, raw, formatDuration } from '../core/element.js';
import { cicon } from './_icons.js';
import { toTime } from './_util.js';

export class VgReasoning extends VgElement {
  static props = {
    /** The agent is still thinking */
    streaming: { type: Boolean, reflect: true },
    /** Expanded. Set by the reader's click, or by you for a static page. */
    open: { type: Boolean, reflect: true },
    /** When thinking started (ms or ISO). Defaults to the moment `streaming` turned on. */
    startedAt: String,
    /** How long it took, once done (ms). Measured if not given. */
    durationMs: Number,
    /** Short reasons, one line each: "The order is outside the 30-day window" */
    reasons: Array,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .summary {
      display: inline-flex; align-items: center; gap: var(--vg-s-3); max-width: 100%;
      min-height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4) 0 var(--vg-s-2); margin-left: calc(var(--vg-s-2) * -1);
      border: 0; border-radius: var(--vg-radius); background: none; cursor: pointer;
      font-size: var(--vg-text-sm); color: var(--vg-fg-2); text-align: left;
    }
    .summary:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
    .chev { display: grid; transition: transform var(--vg-dur-2) var(--vg-ease-out); color: var(--vg-fg-3); }
    .summary[aria-expanded="true"] .chev { transform: rotate(90deg); }
    .dur { font-variant-numeric: tabular-nums; }
    .live { width: 6px; height: 6px; border-radius: var(--vg-radius-sm); background: var(--vg-ink); animation: pulse calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate; }
    @keyframes pulse { from { opacity: 1; } to { opacity: 0.25; } }
    @media (prefers-reduced-motion: reduce) { .live { animation: none; } }
    .latest { color: var(--vg-fg-3); min-width: 0; }

    .body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--vg-dur-2) var(--vg-ease-out); }
    .body[data-open="true"] { grid-template-rows: 1fr; }
    .inner { overflow: hidden; min-height: 0; }
    .pad { margin: var(--vg-s-3) 0 var(--vg-s-2) var(--vg-s-3); padding-left: var(--vg-s-5); border-left: 1px solid var(--vg-line-strong); max-width: 64ch; }
    ol { display: grid; gap: var(--vg-s-3); font-size: var(--vg-text-sm); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); }
    .none { font-size: var(--vg-text-sm); color: var(--vg-fg-3); }
    ::slotted(*) { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    ::slotted(a) { color: var(--vg-ink); text-underline-offset: 2px; }
  `;

  connected() {
    if (this.streaming) this._begin();
  }
  disconnected() {
    clearInterval(this._tick);
  }

  changed(name, value, old) {
    if (name !== 'streaming' || value === old || !this._connected) return;
    if (value) this._begin();
    else this._end();
  }

  _begin() {
    this._t0 = toTime(this.startedAt) ?? Date.now();
    clearInterval(this._tick);
    this._tick = setInterval(() => this.requestUpdate(), 1000);
    if (this._user == null) this.open = true;
  }

  _end() {
    clearInterval(this._tick);
    if (!this.durationMs && this._t0) this.durationMs = Date.now() - this._t0;
    // Collapse when the thinking is over, unless the reader chose to keep it open.
    if (this._user !== true) this.open = false;
  }

  render() {
    const reasons = (this.reasons || []).filter(Boolean);
    const ms = this.streaming ? Date.now() - (this._t0 ?? toTime(this.startedAt) ?? Date.now()) : this.durationMs;
    const latest = reasons[reasons.length - 1];
    return html`
      <button class="summary" type="button" data-click="toggle" aria-expanded="${this.open ? 'true' : 'false'}" aria-controls="body">
        <span class="chev">${cicon('chevron-right', 14)}</span>
        ${this.streaming
          ? html`<span class="live" aria-hidden="true"></span><span>Thinking</span><span class="dur">${formatDuration(ms)}</span>`
          : html`<span>${ms ? html`Thought for <span class="dur">${formatDuration(ms)}</span>` : 'Reasoning'}</span>`}
        ${this.streaming && !this.open && latest ? html`<span class="latest truncate">${latest}</span>` : ''}
      </button>
      <div class="body" id="body" data-open="${this.open ? 'true' : 'false'}" ${this.open ? '' : raw('inert')}>
        <div class="inner">
          <div class="pad">
            ${reasons.length ? html`<ol>${reasons.map((r) => html`<li>${r}</li>`)}</ol>` : ''}
            <slot></slot>
            ${reasons.length || this.childNodes.length ? '' : html`<p class="none">${this.streaming ? 'No notes yet.' : 'No notes were kept for this step.'}</p>`}
          </div>
        </div>
      </div>
    `;
  }

  toggle() {
    this._user = !this.open;
    this.open = this._user;
    this.emit('vg-toggle', { open: this.open });
  }
}

define('vg-reasoning', VgReasoning);
