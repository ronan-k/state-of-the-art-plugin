// <vg-customer-receipt> — the confirmation the customer keeps: the amount, what happened, a reference,
// when the money should arrive, how long Undo stays open, and Share / Save.
import { VgElement, define, html, css, announce, formatMoney, formatTime } from '../core/element.js';
import { cicon as icon } from './_icons.js';
import { clientStyles } from './_styles.js';
import { undoLeft, formatLeft, toMs } from './_logic.js';

export class VgCustomerReceipt extends VgElement {
  static props = {
    /** "Refund sent" */
    heading: { type: String, default: 'Done' },
    /** Amount (shown big) */
    amount: { type: Number, default: NaN },
    /** ISO currency */
    currency: { type: String, default: 'EUR' },
    /** What happened, one sentence */
    what: String,
    /** Reference the customer can quote */
    reference: String,
    /** When the money arrives, as honestly as it can be said: "Usually 3 to 5 working days" */
    arrives: String,
    /** Where it goes: "Visa ending 4410" */
    method: String,
    /** When it was done (ms or ISO) */
    at: String,
    /** Undo stays open until (ms or ISO); empty: no undo */
    undoUntil: String,
    /** Why there is no undo, when there is none */
    noUndoReason: String,
    /** "Now" for a fixed demo clock; 0: the real time */
    now: { type: Number, default: 0 },
    /** done | undone */
    status: { type: String, default: 'done', reflect: true },
  };

  static styles = [clientStyles, css`
    .wrap { display: flex; flex-direction: column; gap: var(--vg-s-6); padding: var(--vg-s-5) var(--c-pad) var(--vg-s-8); }
    .ticket {
      position: relative; padding: var(--vg-s-7) var(--vg-s-6) var(--vg-s-8);
      background: var(--vg-surface); border: var(--vg-border); border-radius: var(--c-radius) var(--c-radius) 0 0; border-bottom: 0;
      box-shadow: var(--vg-shadow-raised);
      animation: slide var(--vg-dur-3) var(--vg-ease-out) both;
      --tooth: 9px;
      -webkit-mask: radial-gradient(circle var(--tooth) at 50% 100%, transparent 98%, black) 50% 100% / calc(var(--tooth) * 2.6) 100% repeat-x;
      mask: radial-gradient(circle var(--tooth) at 50% 100%, transparent 98%, black) 50% 100% / calc(var(--tooth) * 2.6) 100% repeat-x;
      display: grid; gap: var(--vg-s-5);
    }
    @keyframes slide { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * 2)); } }
    .seal {
      display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%;
      background: var(--vg-ok); color: var(--vg-surface);
      animation: c-pop var(--vg-dur-3) var(--vg-spring-snappy, var(--vg-ease-out)) both; animation-delay: var(--vg-dur-2);
    }
    :host([status="undone"]) .seal { background: var(--vg-surface-2); color: var(--vg-fg-2); }
    .ticket .title { font-size: calc(var(--c-title) * 0.9); }
    .what { font-size: var(--vg-text-lg); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); }
    :host([status="undone"]) .big { text-decoration: line-through; color: var(--vg-fg-3); }
    dl { display: grid; border-top: 1.5px dashed var(--vg-line); padding-top: var(--vg-s-5); gap: var(--vg-s-4); }
    .kv { display: flex; justify-content: space-between; gap: var(--vg-s-5); align-items: baseline; }
    dt { font-size: var(--vg-text-sm); color: var(--vg-fg-2); flex: none; }
    dd { font-size: var(--vg-text-md); font-weight: 600; text-align: right; color: var(--vg-fg); overflow-wrap: anywhere; }
    dd.mono { font-family: var(--vg-font-mono); font-size: var(--vg-text-sm); letter-spacing: 0.02em; }
    .undo { display: flex; align-items: center; gap: var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-4) var(--vg-s-4) var(--vg-s-6); }
    .undo p { flex: 1; font-size: var(--vg-text-md); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); }
    .undo b { color: var(--vg-fg); white-space: nowrap; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--vg-s-4); }
    @container (max-width: 330px) { .two { grid-template-columns: 1fr; } }
  `];

  render() {
    const now = this.now || Date.now();
    const undone = this.status === 'undone';
    const left = undone ? 0 : undoLeft(this.undoUntil, now);
    const money = Number.isFinite(this.amount) ? formatMoney(this.amount, this.currency) : '';
    const at = toMs(this.at);
    return html`
      <section class="wrap" aria-labelledby="h">
        <article class="ticket">
          <span class="seal" aria-hidden="true">${icon(undone ? 'undo' : 'check', 28)}</span>
          <h2 class="title" id="h">${undone ? 'Undone' : this.heading}</h2>
          ${money ? html`<p class="big num">${money}</p>` : ''}
          ${this.what ? html`<p class="what">${undone ? 'Nothing was sent. Everything is back as it was.' : this.what}</p>` : ''}
          <dl>
            ${this.method ? html`<div class="kv"><dt>To</dt><dd>${this.method}</dd></div>` : ''}
            ${this.arrives && !undone ? html`<div class="kv"><dt>Arrives</dt><dd>${this.arrives}</dd></div>` : ''}
            ${Number.isFinite(at) ? html`<div class="kv"><dt>When</dt><dd class="num">${new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${formatTime(at)}</dd></div>` : ''}
            ${this.reference ? html`<div class="kv"><dt>Reference</dt><dd class="mono">${this.reference}</dd></div>` : ''}
          </dl>
        </article>
        ${left > 0 ? html`<div class="card undo">
          <p>Changed your mind? <b>${formatLeft(left)}</b> left to undo.</p>
          <button class="btn" data-click="undo">${icon('undo', 16)} Undo</button>
        </div>` : !undone && this.noUndoReason ? html`<p class="lede">${this.noUndoReason}</p>` : ''}
        <div class="two">
          <button class="btn cbtn" data-click="share">${icon('share', 18)} Share</button>
          <button class="btn cbtn" data-click="save">${icon('save', 18)} Save</button>
        </div>
      </section>`;
  }

  undo() {
    if (!this.emit('vg-undo', { reference: this.reference, amount: this.amount }, { cancelable: true })) return;
    this.status = 'undone';
    announce('Undone. Nothing was sent.');
  }
  share() { this.emit('vg-share', { reference: this.reference }); }
  save() { this.emit('vg-save', { reference: this.reference }); }
}

define('vg-customer-receipt', VgCustomerReceipt);
