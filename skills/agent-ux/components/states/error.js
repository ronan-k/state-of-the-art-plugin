// <vg-error> — an error state: what happened in plain words, what was and wasn't saved,
// and what to do now. The technical detail and a copyable reference sit one click away.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { createRetry } from './backoff.js';

// Status marks are the kit's own (agent/_live-util.js STATUS): failed is a circled X in
// --vg-fail, done a circled check in --vg-ok, at every size of this component.

export class VgError extends VgElement {
  static props = {
    /** inline (inside a form or row) | block (a region failed) | page */
    variant: { type: String, default: 'block', reflect: true },
    /** What happened, in plain words: "Couldn't load refund requests" */
    heading: String,
    /** Why, and what it means for the user (or use the default slot) */
    message: String,
    /** What is safe: "The 3 refunds you approved were sent" */
    saved: String,
    /** What was lost or not done: "The note on order #4821 was not saved" */
    notSaved: String,
    /** Label of the retry button. Empty string with no-retry hides it. */
    retryLabel: { type: String, default: 'Try again' },
    /** Hide the retry button (the user can't fix this by retrying) */
    noRetry: Boolean,
    /** How many tries have failed so far. The host raises it after each failure. */
    attempt: { type: Number, default: 0 },
    /** Stop retrying automatically after this many failures (0: no limit shown) */
    maxAttempts: { type: Number, default: 0 },
    /** Retry by itself after a backoff wait, with a visible countdown */
    autoRetry: Boolean,
    /** A retry is in flight: the button says so and can't be pressed twice */
    retrying: { type: Boolean, reflect: true },
    /** Another way forward: "Work offline", "Contact Finance" */
    altLabel: String,
    /** Make the alternative a link */
    altHref: String,
    /** Raw error for whoever debugs it: status, message, stack */
    detail: String,
    /** Reference id support can look up */
    reference: String,
    /** Set when the error is the direct result of a user action: it is then announced at once (role="alert") */
    alert: Boolean,
    /** Heading level for the document outline */
    level: { type: Number, default: 3 },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    :host([variant="inline"]) { container-type: normal; }

    .err {
      display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 var(--vg-s-5);
      padding: var(--vg-s-6); position: relative;
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
    }
    .err::before {
      content: ""; position: absolute; left: -1px; top: -1px; bottom: -1px; width: 3px;
      border-radius: var(--vg-radius) 0 0 var(--vg-radius); background: var(--vg-fail);
    }
    .mark { color: var(--vg-fail); padding-top: 1px; }
    .h { font-weight: 600; font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .h:focus-visible { border-radius: var(--vg-radius-sm); }
    .msg { margin-top: var(--vg-s-2); color: var(--vg-fg-2); max-width: 64ch; overflow-wrap: anywhere; }

    .kept { display: grid; gap: var(--vg-s-2); margin-top: var(--vg-s-5); font-size: var(--vg-text-sm); }
    .kept li { display: grid; grid-template-columns: auto 86px minmax(0, 1fr); gap: var(--vg-s-4); align-items: baseline; }
    .kept svg { align-self: center; }
    .kept .k { font-weight: 600; }
    .kept [data-k="saved"] svg, .kept [data-k="saved"] .k { color: var(--vg-ok); }
    .kept [data-k="lost"] svg, .kept [data-k="lost"] .k { color: var(--vg-fail); }
    .kept .v { color: var(--vg-fg-2); overflow-wrap: anywhere; }

    a.btn { text-decoration: none; color: var(--vg-fg); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); margin-top: var(--vg-s-6); }
    .actions:not(:has(button, a, slot[data-filled])) { display: none; }
    .wait { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    /* linear on purpose: a spinner turns at constant speed; an eased turn would pulse once per lap. */
    .spin { animation: turn calc(var(--vg-dur-3) * 3) linear infinite; }
    @keyframes turn { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .spin { animation: none; } }

    details { margin-top: var(--vg-s-6); border-top: var(--vg-border); padding-top: var(--vg-s-4); font-size: var(--vg-text-xs); }
    summary {
      display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: 24px;
      color: var(--vg-fg-2); cursor: pointer; list-style: none; font-weight: 550;
    }
    summary::-webkit-details-marker { display: none; }
    summary svg { transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    details[open] summary svg { transform: rotate(90deg); }
    pre {
      margin: var(--vg-s-4) 0 0; padding: var(--vg-s-4) var(--vg-s-5); max-height: 160px; overflow: auto;
      background: var(--vg-surface-2); border-radius: var(--vg-radius-sm);
      font: var(--vg-text-xs) / 1.6 var(--vg-font-mono); color: var(--vg-fg-2); white-space: pre-wrap; overflow-wrap: anywhere;
    }
    .ref { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); margin-top: var(--vg-s-4); color: var(--vg-fg-2); }
    .ref code { font-family: var(--vg-font-mono); color: var(--vg-fg); overflow-wrap: anywhere; user-select: all; }

    /* inline: one quiet line that sits under a field or inside a row */
    :host([variant="inline"]) .err { padding: 0; border: 0; background: none; gap: 0 var(--vg-s-3); align-items: start; }
    :host([variant="inline"]) .err::before { display: none; }
    :host([variant="inline"]) .mark { padding-top: 2px; }
    :host([variant="inline"]) .body { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-1) var(--vg-s-4); font-size: var(--vg-text-sm); }
    :host([variant="inline"]) .head { min-width: 0; }
    :host([variant="inline"]) .h, :host([variant="inline"]) .msg { display: inline; }
    :host([variant="inline"]) .h { font-size: inherit; color: var(--vg-fail); line-height: inherit; }
    :host([variant="inline"]) .msg, :host([variant="inline"]) .kept, :host([variant="inline"]) .actions { margin-top: 0; }
    :host([variant="inline"]) .kept { display: contents; }
    :host([variant="inline"]) .kept li { display: inline; }
    :host([variant="inline"]) .kept svg { display: none; }
    :host([variant="inline"]) .actions .btn { height: 24px; padding: 0; border-color: transparent; background: none; color: var(--vg-ink); text-decoration: underline; text-underline-offset: 2px; }
    :host([variant="inline"]) details { flex-basis: 100%; margin-top: var(--vg-s-2); border-top: 0; padding-top: 0; }

    /* page: the whole screen failed */
    :host([variant="page"]) .err { padding: var(--vg-s-8); gap: 0 var(--vg-s-6); border: 0; background: none; max-width: 720px; }
    :host([variant="page"]) .err::before { display: none; }
    /* The mark sits on the heading's first line, bare: no tinted tile behind it. */
    :host([variant="page"]) .mark { padding-top: var(--vg-s-1); }
    :host([variant="page"]) .h { font: var(--vg-heading-weight, 650) var(--vg-text-xl) / var(--vg-leading-tight) var(--vg-font-display); text-wrap: balance; }
    :host([variant="page"]) .msg { margin-top: var(--vg-s-4); font-size: var(--vg-text-lg); }
    @container (max-width: 440px) {
      :host([variant="page"]) .err { grid-template-columns: minmax(0, 1fr); }
      :host([variant="page"]) .mark { margin-bottom: var(--vg-s-5); }
      .kept li { grid-template-columns: auto minmax(0, 1fr); }
      .kept .v { grid-column: 2; }
      :host([variant="page"]) .err { padding: var(--vg-s-6); }
    }
  `;

  constructor() {
    super();
    this._retry = createRetry({ run: ({ attempt, manual }) => { this._fire(attempt, manual); } });
    this._retry.subscribe(() => this.requestUpdate());
    this._copied = false;
  }

  connected() { this._arm(); }
  disconnected() { this._retry.cancel(); }

  changed(name) {
    if (name === 'attempt' || name === 'autoRetry' || name === 'maxAttempts' || name === 'retrying') this._arm();
  }

  _arm() {
    if (!this._connected) return;
    if (!this.autoRetry || this.retrying || this.attempt <= 0) return this._retry.cancel();
    if (this.maxAttempts > 0 && this.attempt >= this.maxAttempts) return this._retry.cancel();
    this._retry.schedule(this.attempt);
  }

  _fire(attempt, manual) {
    this.emit('vg-retry', { attempt: this.attempt, manual: !!manual });
  }

  /** Move focus to the error's heading (used by <vg-async> when a retry fails). */
  focus(opts) {
    this.$('.h')?.focus(opts);
  }

  render() {
    const page = this.variant === 'page';
    const waiting = this._retry.state.waiting && !this.retrying;
    const secs = Math.ceil(this._retry.state.remainingMs / 1000);
    const exhausted = this.autoRetry && this.maxAttempts > 0 && this.attempt >= this.maxAttempts;
    const tries = this.attempt > 0
      ? this.maxAttempts > 0 ? `Tried ${this.attempt} of ${this.maxAttempts} times` : `Tried ${this.attempt} ${this.attempt === 1 ? 'time' : 'times'}`
      : '';
    return html`
      <div class="err" role="group" aria-labelledby="h">
        <span class="mark">${icon('circle-x', page ? 20 : 16)}</span>
        <div class="body">
          <div class="head" ${this.alert ? html`role="alert"` : ''}>
            <p class="h" id="h" role="heading" aria-level="${this.level}" tabindex="-1"><span class="sr-only">Error: </span>${this.heading}</p>
            <div class="msg"><slot>${this.message}</slot></div>
          </div>
          ${this.saved || this.notSaved
            ? html`<ul class="kept">
                ${this.saved ? html`<li data-k="saved">${icon('circle-check', 14)}<span class="k">Saved</span><span class="v">${this.saved}</span></li>` : ''}
                ${this.notSaved ? html`<li data-k="lost">${icon('circle-x', 14)}<span class="k">Not saved</span><span class="v">${this.notSaved}</span></li>` : ''}
              </ul>`
            : ''}
          <div class="actions">
            ${this.noRetry
              ? ''
              : html`<button type="button" class="btn ${this.variant === 'inline' ? '' : 'btn-primary'}" data-click="retryNow" aria-disabled="${this.retrying ? 'true' : 'false'}">
                  ${this.retrying ? html`<span class="spin">${icon('refresh', 14)}</span> Trying again…` : html`${icon('refresh', 14)} ${waiting ? 'Try now' : this.retryLabel}`}
                </button>`}
            ${this.altLabel
              ? this.altHref
                ? html`<a class="btn" href="${this.altHref}" data-click="alt">${this.altLabel}</a>`
                : html`<button type="button" class="btn" data-click="alt">${this.altLabel}</button>`
              : ''}
            <slot name="actions"></slot>
            ${this.noRetry || !(waiting || tries)
              ? ''
              : html`<span class="wait num">
                  ${waiting ? html`Trying again in ${secs} s` : exhausted ? html`Stopped trying` : ''}${(waiting || exhausted) && tries ? ' · ' : ''}${tries}
                </span>`}
          </div>
          ${this.detail || this.reference
            ? html`<details>
                <summary>${icon('chevron-right', 12)} Technical details</summary>
                ${this.detail ? html`<pre tabindex="0" aria-label="Error detail">${this.detail}</pre>` : ''}
                ${this.reference
                  ? html`<p class="ref">Reference <code>${this.reference}</code>
                      <button type="button" class="btn btn-sm" data-click="copy">${icon(this._copied ? 'check' : 'copy', 14)} ${this._copied ? 'Copied' : 'Copy reference'}</button>
                    </p>`
                  : ''}
              </details>`
            : ''}
        </div>
      </div>
    `;
  }

  updated() {
    const slot = this.$('slot[name="actions"]');
    if (slot) slot.toggleAttribute('data-filled', slot.assignedElements().length > 0);
  }

  retryNow() {
    if (this.retrying) return;
    this._retry.cancel();
    this._fire(this.attempt, true);
  }

  alt(e) {
    if (!this.emit('vg-alt', { href: this.altHref }, { cancelable: true })) e.preventDefault();
  }

  async copy() {
    const text = this.reference;
    try {
      await navigator.clipboard.writeText(text);
      this._copied = true;
      announce(`Copied reference ${text}`);
    } catch {
      // Clipboard blocked: select the id so Ctrl+C works.
      const code = this.$('.ref code');
      const range = document.createRange();
      range.selectNodeContents(code);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      announce('Reference selected. Press copy.');
    }
    this.requestUpdate();
    clearTimeout(this._copyT);
    this._copyT = setTimeout(() => { this._copied = false; this.requestUpdate(); }, 2000);
  }
}

define('vg-error', VgError);
