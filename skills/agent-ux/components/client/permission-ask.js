// <vg-permission-ask> — the assistant asks before it does something that costs or cannot be taken back.
// Plain language, one question: what will happen, to whom, how much, whether it can be undone.
// Approve / Change / Not now. Calm, large, not an alarm.
import { VgElement, define, html, css, announce, formatMoney } from '../core/element.js';
import { icon } from '../core/icons.js';
import { clientStyles } from './_styles.js';
import '../presence/presence.js';

export class VgPermissionAsk extends VgElement {
  static props = {
    /** The question, as the customer would say it: "Refund your two bags?" */
    heading: String,
    /** Amount involved, if any (shown big). */
    amount: { type: Number, default: NaN },
    /** ISO currency of the amount */
    currency: { type: String, default: 'EUR' },
    /** What will happen, one sentence: "We send €9.80 back to your card" */
    what: String,
    /** Who it goes to or who is affected: "Visa ending 4410" */
    to: String,
    /** Whether and how it can be undone: "You can undo it for 30 minutes" */
    undo: String,
    /** The undo is impossible (the line is shown as a caution, not hidden) */
    final: Boolean,
    /** Optional extra line from the assistant: why it is asking */
    reason: String,
    /** Label of the main button */
    approveLabel: { type: String, default: 'Yes, do it' },
    /** pending | approved | declined */
    status: { type: String, default: 'pending', reflect: true },
  };

  static styles = [clientStyles, css`
    .wrap { display: flex; flex-direction: column; gap: var(--vg-s-7); padding: var(--vg-s-6) var(--c-pad) var(--vg-s-8); }
    .head { display: grid; gap: var(--vg-s-5); }
    .amount { display: flex; align-items: baseline; gap: var(--vg-s-4); flex-wrap: wrap; }
    .amount .note { font-size: var(--vg-text-md); color: var(--vg-fg-2); }
    dl { display: grid; }
    .row { display: grid; grid-template-columns: 40px 1fr; gap: var(--vg-s-5); align-items: start; padding: var(--vg-s-5) var(--vg-s-6); }
    .row + .row { border-top: var(--vg-border); }
    dt { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    dd { font-size: var(--vg-text-lg); line-height: var(--vg-leading-tight); color: var(--vg-fg); font-weight: 550; overflow-wrap: anywhere; }
    .reason { font-size: var(--vg-text-md); color: var(--vg-fg-2); display: flex; gap: var(--vg-s-4); }
    .done { display: grid; gap: var(--vg-s-4); justify-items: start; padding: var(--vg-s-6); border-radius: var(--c-radius); }
    .done.ok { background: var(--vg-ok-soft); color: var(--vg-ok); }
    .done.no { background: var(--vg-surface-2); color: var(--vg-fg-2); }
    .done strong { font-size: var(--vg-text-lg); color: var(--vg-fg); }
    .done .tile { animation: c-pop var(--vg-dur-3) var(--vg-spring-snappy, var(--vg-ease-out)) both; }
    @container (max-width: 340px) { .row { grid-template-columns: 1fr; } .row .tile { display: none; } }
  `];

  render() {
    const money = Number.isFinite(this.amount) ? formatMoney(this.amount, this.currency) : '';
    const rows = [
      this.what && { k: 'What happens', v: this.what, i: 'check', c: '' },
      this.to && { k: 'Who it goes to', v: this.to, i: 'user', c: 'plain' },
      this.undo && { k: 'Can you take it back', v: this.undo, i: this.final ? 'lock' : 'undo', c: this.final ? 'costly' : 'write' },
    ].filter(Boolean);
    const pending = this.status === 'pending';
    return html`
      <section class="wrap" aria-labelledby="h">
        <div class="head enter">
          <p class="kicker"><vg-presence size="16" state="${pending ? 'waiting' : 'idle'}" decorative></vg-presence> Your assistant is asking first</p>
          <h2 class="title" id="h">${this.heading}</h2>
          ${money ? html`<p class="amount"><span class="big num">${money}</span></p>` : ''}
        </div>
        <dl class="card enter" style="--i:1">
          ${rows.map((r) => html`<div class="row"><span class="${'tile ' + r.c}">${icon(r.i, 20)}</span><div><dt>${r.k}</dt><dd>${r.v}</dd></div></div>`)}
        </dl>
        ${this.reason ? html`<p class="reason">${icon('info', 18)}<span>${this.reason}</span></p>` : ''}
        ${pending ? html`
          <div class="actions">
            <button class="btn btn-primary cbtn" data-click="approve">${this.approveLabel}</button>
            <button class="btn cbtn" data-click="change">Change something</button>
            <button class="btn btn-ghost cbtn" data-click="decline">Not now</button>
          </div>` : this.status === 'approved' ? html`
          <div class="done ok" role="status"><span class="tile ok">${icon('check', 22)}</span><strong>Approved. Your assistant is doing it now.</strong><span class="muted">You will get a receipt in a moment.</span></div>` : html`
          <div class="done no" role="status"><span class="tile plain">${icon('pause', 22)}</span><strong>Nothing was done.</strong><span>You can come back to this from your account.</span></div>`}
      </section>`;
  }

  approve() { this._decide('approved', 'vg-approve', 'Approved'); }
  decline() { this._decide('declined', 'vg-decline', 'Nothing was done'); }
  change() { this.emit('vg-change', { amount: this.amount, what: this.what }); }

  _decide(status, event, said) {
    if (!this.emit(event, { amount: this.amount, currency: this.currency }, { cancelable: true })) return;
    this.status = status;
    announce(said);
  }
}

define('vg-permission-ask', VgPermissionAsk);
