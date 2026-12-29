// <vg-waiting> — a friendly wait while the assistant works: steps the customer understands, the one in
// progress alive, what they can do meanwhile. Never a bare spinner.
import { VgElement, define, html, css, announce, prefersReducedMotion } from '../core/element.js';
import { icon } from '../core/icons.js';
import { clientStyles } from './_styles.js';
import { stepStates } from './_logic.js';
import '../presence/presence.js';

export class VgWaiting extends VgElement {
  static props = {
    /** "Working out your credit" */
    heading: String,
    /** One line under the heading */
    lede: String,
    /** Steps in the customer's words: ["Checking the outage window", ...] or [{ label, detail }] */
    steps: Array,
    /** Index of the step in progress; steps.length = all done */
    active: { type: Number, default: 0 },
    /** What the customer can do meanwhile */
    note: { type: String, default: 'You can leave this screen. We will tell you when it is done.' },
    /** Milliseconds per step while playing (a demo pace) */
    pace: { type: Number, default: 1300 },
    /** Start playing when attached */
    autoplay: Boolean,
  };

  static styles = [clientStyles, css`
    :host { min-height: 100%; display: flex; flex-direction: column; }
    .wrap { flex: 1 0 auto; display: flex; flex-direction: column; gap: var(--vg-s-7); padding: var(--vg-s-8) var(--c-pad) var(--vg-s-8); }
    .mark { width: 120px; height: 120px; display: grid; place-items: center; border-radius: 50%; background: var(--vg-surface); border: var(--vg-border); box-shadow: var(--vg-shadow-raised); }
    .head { display: grid; gap: var(--vg-s-4); }
    ol { display: grid; gap: 0; }
    li { display: grid; grid-template-columns: 32px 1fr; gap: var(--vg-s-5); align-items: start; padding: var(--vg-s-4) 0; }
    .ic { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--vg-line); color: var(--vg-fg-3); }
    li.done .ic { background: var(--vg-ok); border-color: var(--vg-ok); color: var(--vg-surface); animation: c-pop var(--vg-dur-3) var(--vg-spring-snappy, var(--vg-ease-out)) both; }
    li.active .ic { border-color: var(--vg-ink); color: var(--vg-ink); }
    .spin { width: 16px; height: 16px; border-radius: 50%; border: 2.5px solid var(--vg-ink-soft); border-top-color: var(--vg-ink); animation: spin calc(var(--vg-dur-3) * 2.5) linear infinite; }
    @keyframes spin { to { transform: rotate(1turn); } }
    .lab { font-size: var(--vg-text-lg); line-height: var(--vg-leading-tight); color: var(--vg-fg-3); padding-top: 4px; }
    li.done .lab { color: var(--vg-fg-2); }
    li.active .lab { color: var(--vg-fg); font-weight: 650; }
    .lab small { display: block; font-size: var(--vg-text-sm); font-weight: 400; color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .note { margin-top: auto; display: flex; gap: var(--vg-s-4); align-items: flex-start; padding: var(--vg-s-5) var(--vg-s-6); font-size: var(--vg-text-md); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); }
    .note svg { color: var(--vg-ink); margin-top: 1px; }
    @media (prefers-reduced-motion: reduce) { .spin { animation: none; border-color: var(--vg-ink); } }
  `];

  connected() { if (this.autoplay) this.play(); }
  disconnected() { clearTimeout(this._t); }

  /** Walk through the steps at `pace`. Resolves when all are done. */
  play() {
    clearTimeout(this._t);
    const n = (this.steps || []).length;
    if (prefersReducedMotion()) { this.active = Math.max(0, n - 1); return Promise.resolve(); }
    this.active = 0;
    return new Promise((resolve) => {
      const next = () => {
        if (this.active >= n - 1) { resolve(); return; }
        this.active++;
        announce((this.steps[this.active].label || this.steps[this.active]));
        this._t = setTimeout(next, this.pace);
      };
      this._t = setTimeout(next, this.pace);
    });
  }

  render() {
    const steps = stepStates(this.steps || [], this.active);
    const all = this.active >= steps.length;
    return html`
      <section class="wrap" aria-labelledby="h" aria-busy="${all ? 'false' : 'true'}">
        <span class="mark"><vg-presence size="96" state="${all ? 'idle' : 'acting'}" label="${all ? 'Done' : 'Working'}"></vg-presence></span>
        <div class="head">
          <h2 class="title" id="h">${this.heading}</h2>
          ${this.lede ? html`<p class="lede">${this.lede}</p>` : ''}
        </div>
        <ol aria-label="Progress">
          ${steps.map((s, i) => html`<li class="${s.status}" data-key="${'s' + i}">
            <span class="ic" aria-hidden="true">${s.status === 'done' ? icon('check', 16) : s.status === 'active' ? html`<i class="spin"></i>` : html`<span class="num" style="font-size:var(--vg-text-xs);font-weight:700">${i + 1}</span>`}</span>
            <span class="lab">${s.label}<span class="sr-only">, ${s.status === 'done' ? 'done' : s.status === 'active' ? 'in progress' : 'to come'}</span>${s.detail && s.status !== 'pending' ? html`<small>${s.detail}</small>` : ''}</span>
          </li>`)}
        </ol>
        ${this.note ? html`<p class="card note">${icon('info', 18)}<span>${this.note}</span></p>` : ''}
      </section>`;
  }
}

define('vg-waiting', VgWaiting);
