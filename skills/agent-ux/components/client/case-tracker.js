// <vg-case-tracker> — an order or case the assistant keeps up to date: stations, the current one alive,
// the expected date, and the last thing that happened, with who did it.
import { VgElement, define, html, css, formatTime } from '../core/element.js';
import { cicon as icon } from './_icons.js';
import { clientStyles } from './_styles.js';
import { stationStates } from './_logic.js';

export class VgCaseTracker extends VgElement {
  static props = {
    /** What is being tracked: "Your cardholder repair" */
    heading: String,
    /** Reference the customer can quote: "Commission 4821" */
    reference: String,
    /** The expected date in plain words, shown big: "Thursday 7 January" */
    eta: String,
    /** Words before the date: "Back with you by" */
    etaLabel: { type: String, default: 'Expected' },
    /** [{ label, detail?, at? }] in order */
    stations: Array,
    /** Index of the station in progress */
    current: { type: Number, default: 0 },
    /** All stations done */
    finished: Boolean,
    /** { text, at, by }: the last update, "Leather cut and matched", by "Your assistant" */
    latest: Object,
    /** A last reassurance line under the update: what happens if it goes wrong */
    note: String,
  };

  static styles = [clientStyles, css`
    .wrap { display: flex; flex-direction: column; gap: var(--vg-s-5); padding: var(--vg-s-4) var(--c-pad) var(--vg-s-7); }
    .head { display: grid; gap: var(--vg-s-3); }
    .eta { display: grid; gap: var(--vg-s-2); padding: var(--vg-s-5) var(--vg-s-6); }
    .eta .big { font-size: calc(var(--c-title) * 0.9); text-wrap: balance; }
    .head .title { font-size: calc(var(--c-title) * 0.8); }
    .eta .ref { font-size: var(--vg-text-sm); color: var(--vg-fg-3); }
    ol { display: grid; padding: var(--vg-s-5) var(--vg-s-6); }
    li { position: relative; display: grid; grid-template-columns: 28px 1fr; gap: var(--vg-s-5); padding-bottom: var(--vg-s-4); }
    li:last-child { padding-bottom: 0; }
    li::before {
      content: ""; position: absolute; left: 13px; top: 28px; bottom: 0; width: 2px; background: var(--vg-line);
    }
    li:last-child::before { display: none; }
    li.done::before { background: var(--vg-ok); }
    .dot {
      position: relative; z-index: 1; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%;
      border: 2px solid var(--vg-line-strong); background: var(--vg-surface); color: var(--vg-surface);
    }
    li.done .dot { background: var(--vg-ok); border-color: var(--vg-ok); }
    li.current .dot { border-color: var(--vg-ink); background: var(--vg-ink); }
    li.current .dot::after {
      content: ""; position: absolute; inset: -2px; border-radius: 50%; border: 2px solid var(--vg-ink);
      animation: c-pulse calc(var(--vg-dur-3) * 6) var(--vg-ease-out) infinite;
    }
    li.current .dot i { width: 8px; height: 8px; border-radius: 50%; background: var(--vg-on-ink); }
    .lab { font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); color: var(--vg-fg-2); padding-top: 2px; }
    li.done .lab { color: var(--vg-fg); }
    li.current .lab { color: var(--vg-fg); font-weight: 650; }
    .sub { display: block; font-size: var(--vg-text-sm); color: var(--vg-fg-3); font-weight: 400; margin-top: var(--vg-s-1); }
    li.current .sub { color: var(--vg-ink); }
    .update { display: grid; grid-template-columns: 40px 1fr; gap: var(--vg-s-5); padding: var(--vg-s-5) var(--vg-s-6); align-items: center; }
    .update p { font-size: var(--vg-text-md); color: var(--vg-fg); line-height: var(--vg-leading-tight); }
    .update small { display: block; font-size: var(--vg-text-sm); color: var(--vg-fg-3); margin-top: var(--vg-s-1); }
    .note { display: flex; gap: var(--vg-s-4); align-items: flex-start; font-size: var(--vg-text-md); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); padding: 0 var(--vg-s-2); }
    .note svg { color: var(--vg-ink); margin-top: 1px; }
    @media (prefers-reduced-motion: reduce) { li.current .dot::after { animation: none; opacity: 0.35; transform: scale(1.35); } }
  `];

  render() {
    const st = stationStates(this.stations || [], this.current, this.finished);
    const cur = st.find((s) => s.status === 'current');
    const u = this.latest;
    return html`
      <section class="wrap" aria-labelledby="h">
        <div class="head">
          <p class="kicker">${icon('clock', 14)} Updated by your assistant</p>
          <h2 class="title" id="h">${this.heading}</h2>
        </div>
        <div class="card eta enter">
          <span class="kicker">${this.finished ? 'Done' : this.etaLabel}</span>
          <span class="big">${this.eta}</span>
          ${this.reference ? html`<span class="ref">${this.reference}</span>` : ''}
        </div>
        <ol class="card enter" style="--i:1" aria-label="${'Progress: ' + (cur ? cur.label : this.finished ? 'done' : '')}">
          ${st.map((s) => html`<li class="${s.status}" aria-current="${s.status === 'current' ? 'step' : 'false'}">
            <span class="dot" aria-hidden="true">${s.status === 'done' ? icon('check', 14) : s.status === 'current' ? html`<i></i>` : ''}</span>
            <span class="lab">${s.label}<span class="sr-only">, ${s.status === 'done' ? 'done' : s.status === 'current' ? 'in progress' : 'to come'}</span>
              ${s.detail || s.at ? html`<span class="sub">${s.detail || ''}${s.detail && s.at ? ' · ' : ''}${s.at || ''}</span>` : ''}</span>
          </li>`)}
        </ol>
        ${u ? html`<div class="card update enter" style="--i:2" role="status">
          <span class="tile">${icon('refresh', 20)}</span>
          <p>${u.text}<small>${u.by || 'Your assistant'}${u.at ? ' · ' + (typeof u.at === 'number' ? formatTime(u.at) : u.at) : ''}</small></p>
        </div>` : ''}
        ${this.note ? html`<p class="note enter" style="--i:3">${icon('info', 18)}<span>${this.note}</span></p>` : ''}
      </section>`;
  }
}

define('vg-case-tracker', VgCaseTracker);
