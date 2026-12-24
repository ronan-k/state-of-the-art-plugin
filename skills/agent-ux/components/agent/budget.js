// <vg-budget> — time and cost so far against the limit the user set. Two meters; a warning
// from 80%; at the limit the meters give way to a question: extend, or stop here.
import { VgElement, define, html, css, announce, nextId, formatMoney } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, budgetState, extendLimit, formatSpan, meterHint } from './_live-util.js';

export class VgBudget extends VgElement {
  static props = {
    /** { ms, cost } used so far */
    spent: Object,
    /** { ms, cost } the user allowed. 0 or missing: no limit on that meter. */
    limit: Object,
    /** ISO currency code */
    currency: { type: String, default: 'EUR' },
    /** How much time one "Extend" adds, in ms */
    extendMs: { type: Number, default: 300000 },
    /** How much money one "Extend" adds */
    extendCost: { type: Number, default: 2 },
    /** Set once the user chose "Stop here" */
    stopped: { type: Boolean, reflect: true },
    /** The run is over: what has no limit reads "took 7 s" and "cost 0,04 €", not "so far" */
    finished: { type: Boolean, reflect: true },
  };

  static styles = [liveSheet(css), css`
    .meters { display: grid; grid-template-columns: 1fr 1fr; gap: var(--vg-s-5) var(--vg-s-8); }
    .mh { display: flex; align-items: baseline; justify-content: space-between; gap: var(--vg-s-4); margin-bottom: var(--vg-s-3); }
    .val { font-size: var(--vg-text-sm); color: var(--vg-fg-2); white-space: nowrap; }
    .val b { font-weight: 600; color: var(--vg-fg); font-size: var(--vg-text-md); }
    .track { position: relative; height: 6px; border-radius: var(--vg-radius-sm); background: var(--vg-surface-2); box-shadow: inset 0 0 0 1px var(--vg-line); }
    .fill { position: absolute; inset: 0; border-radius: var(--vg-radius-sm); background: var(--vg-ink); transform: scaleX(var(--r, 0)); transform-origin: left center; transition: transform var(--vg-dur-2) var(--vg-ease-out); }
    .m[data-l="warn"] .fill { background: var(--vg-warn); }
    .m[data-l="over"] .fill { background: var(--vg-costly); }
    /* the 80% mark */
    .track::after { content: ""; position: absolute; left: 80%; top: -3px; bottom: -3px; width: 1px; background: var(--vg-fg-3); }
    .hint { display: flex; align-items: center; gap: var(--vg-s-2); margin-top: var(--vg-s-3); min-height: 18px; font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .m[data-l="warn"] .hint { color: var(--vg-warn); font-weight: 600; }
    .m[data-l="over"] .hint { color: var(--vg-costly); font-weight: 600; }
    .ask { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-6); margin-top: var(--vg-s-5); padding-top: var(--vg-s-5); border-top: var(--vg-border); }
    .ask p { flex: 1 1 220px; font-size: var(--vg-text-sm); border-radius: var(--vg-radius-sm); }
    .ask p b { font-weight: 600; }
    .meters[data-n="1"] { grid-template-columns: minmax(0, 1fr); }
    /* a meter with no limit has nothing to measure against: one line, no bar */
    .free { display: flex; flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-6); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .free b { font-weight: 600; color: var(--vg-fg); }
    .free .caps { margin-right: var(--vg-s-3); }
    /* One meter and one free line share the row, each on half of it, so a wide card has no empty half.
       With no limit at all the note goes to the far end of the line. */
    .rows { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--vg-s-5) var(--vg-s-8); align-items: start; }
    .rows[data-n="2"], .rows[data-n="0"] { grid-template-columns: minmax(0, 1fr); }
    .rows[data-n="1"] .free { flex-direction: column; gap: var(--vg-s-3); padding-left: var(--vg-s-8); border-left: var(--vg-border); min-height: 100%; }
    .rows[data-n="0"] .free .none { margin-left: auto; }
    @container (max-width: 560px) {
      .rows { grid-template-columns: minmax(0, 1fr); }
      .rows[data-n="1"] .free { flex-direction: row; padding: var(--vg-s-4) 0 0; border-left: 0; border-top: var(--vg-border); }
      .rows[data-n="0"] .free .none { margin-left: 0; }
    }
    @container (max-width: 440px) { .meters { grid-template-columns: 1fr; } }
  `];

  connected() { this._uid = this._uid || nextId('vg-budget'); }

  get state() { return budgetState(this.spent, this.limit); }

  meter(kind, m, spentText, limitText, leftText) {
    const name = kind === 'time' ? 'Time' : 'Cost';
    const pct = `${m.pct}%`;
    return html`
      <div class="m" data-l="${m.level}">
        <div class="mh">
          <span class="caps" id="${this._uid}-${kind}">${name}</span>
          <span class="val num"><b>${spentText}</b>${m.hasLimit ? html` of ${limitText}` : ''}</span>
        </div>
        ${m.hasLimit ? html`
          <div class="track" role="meter" aria-labelledby="${this._uid}-${kind}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${m.pct}"
              aria-valuetext="${spentText} of ${limitText}, ${pct}">
            <div class="fill" style="--r:${Math.min(1, m.ratio).toFixed(4)}"></div>
          </div>
          ${((h) => html`<p class="hint num">${h.alert ? icon('alert', 14) : ''} ${h.text}</p>`)(meterHint(m, leftText, this.finished))}` : ''}
      </div>`;
  }

  render() {
    const s = this.spent || {};
    const l = this.limit || {};
    const b = this.state;
    // Money follows the kit-wide locale (<html data-vg-locale>), like every other amount on the page.
    const money = (v) => formatMoney(Number(v) || 0, this.currency);
    const over = this.finished || this.stopped;
    const limited = (b.time.hasLimit ? 1 : 0) + (b.cost.hasLimit ? 1 : 0);
    const which = b.over.length === 2 ? 'Time and cost limits' : b.over[0] === 'time' ? 'Time limit' : 'Cost limit';
    return html`
      <div class="card body" role="group" aria-label="Budget for this run">
        <div class="rows" data-n="${limited}">
        ${limited ? html`<div class="meters" data-n="${limited}">
          ${b.time.hasLimit ? this.meter('time', b.time, formatSpan(s.ms || 0), formatSpan(l.ms || 0), formatSpan(b.time.left)) : ''}
          ${b.cost.hasLimit ? this.meter('cost', b.cost, money(s.cost || 0), money(l.cost || 0), money(b.cost.left)) : ''}
        </div>` : ''}
        ${limited < 2 ? html`<p class="free num">
          ${b.time.hasLimit ? '' : html`<span><span class="caps">Time</span>${over ? html`took <b>${formatSpan(s.ms || 0)}</b>` : html`<b>${formatSpan(s.ms || 0)}</b> so far`}</span>`}
          ${b.cost.hasLimit ? '' : html`<span><span class="caps">Cost</span>${over ? html`came to <b>${money(s.cost || 0)}</b>` : html`<b>${money(s.cost || 0)}</b> so far`}</span>`}
          <span class="none">${limited ? (b.time.hasLimit ? 'No cost limit set' : 'No time limit set') : 'No limits set for this run'}</span>
        </p>` : ''}
        </div>
        ${b.over.length ? html`
          <div class="ask">
            <p tabindex="-1" data-ref="ask">${this.stopped
              ? html`<b>Stopped at the limit.</b> What was finished is kept.`
              : this.finished
              ? html`<b>Finished at the limit.</b> Nothing more runs.`
              : html`<b>${which} reached.</b> The agent is waiting. Nothing more runs until you choose.`}</p>
            ${this.stopped || this.finished ? '' : html`<div class="actions">
              ${b.over.includes('time') ? html`<button class="btn" type="button" data-click="onBudgetExtend" data-kind="time">${icon('plus', 14)} Extend by ${formatSpan(this.extendMs)}</button>` : ''}
              ${b.over.includes('cost') ? html`<button class="btn" type="button" data-click="onBudgetExtend" data-kind="cost">${icon('plus', 14)} Extend by ${money(this.extendCost)}</button>` : ''}
              <button class="btn" type="button" data-click="onBudgetStop">${icon('stop', 14)} Stop here</button>
            </div>`}
          </div>` : ''}
      </div>
    `;
  }

  updated() {
    // Say the threshold once when it is crossed, not on every update.
    const level = this.state.level;
    if (this._level !== undefined && level !== this._level) {
      if (level === 'over') announce('Limit reached. The agent is waiting. Extend the limit or stop here.', 'assertive');
      else if (level === 'warn' && this._level === 'ok') announce('80% of the limit for this run is used.');
    }
    this._level = level;
    if (this._focusNext) {
      const el = this.$(this._focusNext);
      this._focusNext = null;
      el?.focus();
    }
  }

  onBudgetExtend(_e, el) {
    const kind = el.dataset.kind;
    const by = kind === 'time' ? this.extendMs : this.extendCost;
    const limit = extendLimit(this.limit, kind, by);
    if (!this.emit('vg-budget-extend', { kind, by, limit }, { cancelable: true })) return;
    this.limit = limit;
    // If the other limit is still reached the question stays; keep focus inside it.
    this._focusNext = budgetState(this.spent, limit).over.length ? '.ask button' : null;
    announce(kind === 'time' ? `Time limit extended by ${formatSpan(by)}.` : `Cost limit extended by ${formatMoney(by, this.currency)}.`);
  }

  onBudgetStop() {
    if (!this.emit('vg-run-stop', { reason: 'budget' }, { cancelable: true })) return;
    this.stopped = true;
    this._focusNext = '[data-ref="ask"]';
    announce('Stopped at the limit. What was finished is kept.');
  }
}

define('vg-budget', VgBudget);
