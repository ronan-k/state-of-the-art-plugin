// <vg-approval> — one costly action waiting for a yes. It says exactly what will be sent,
// lets the user correct it, counts down to its expiry, and states who enforces the gate.
import { VgElement, define, html, css, announce, nextId, formatTime, formatMoney } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, tierOf, tierLabel, toMs, formatCountdown, countdownWords, countdownState, humanizeKey, displayValue, isMoneyArg, validateFields, argsChanged, optionLabel } from './_live-util.js';

const OUTCOME = {
  approved: { icon: 'circle-check', tone: 'ok', text: 'Approved by you' },
  edited: { icon: 'circle-check', tone: 'ok', text: 'Approved with your changes' },
  cancelled: { icon: 'circle-x', tone: 'muted', text: 'Cancelled. Nothing was done.' },
  expired: { icon: 'clock', tone: 'warn', text: 'Expired: the request was cancelled and nothing ran. Ask the agent to request it again.' },
};

export class VgApproval extends VgElement {
  static props = {
    /** Approval: { id, title, tier, tool, args, fields?, expiresAt, status } (+ optional toolLabel: what the tool does in the user's words, and consequence) */
    approval: Object,
    /** Who refuses the action without this approval: "Finance API" */
    enforcedBy: String,
    /** Label of the approve button: "Approve refund" */
    approveLabel: { type: String, default: 'Approve' },
    /** ISO currency of money arguments (amount, price, total… or a field with format: "money"); approval.currency wins */
    currency: { type: String, default: 'EUR' },
  };

  static styles = [liveSheet(css), css`
    .card { position: relative; overflow: hidden; }
    .card { --tone: var(--vg-read); }
    .card[data-tier="write"] { --tone: var(--vg-write); }
    .card[data-tier="costly"] { --tone: var(--vg-costly); }
    .card[data-closed] { --tone: var(--vg-line-strong); }
    .card::before {
      content: ""; position: absolute; z-index: 1; left: var(--vg-mark-left, 0); top: var(--vg-mark-top, 0); right: var(--vg-mark-right, auto); bottom: var(--vg-mark-bottom, 0);
      width: var(--vg-mark-w, 4px); height: var(--vg-mark-h, auto); border-radius: var(--vg-mark-radius, 0); background: var(--tone);
    }
    .body, .foot { padding-left: calc(var(--vg-s-6) + var(--vg-mark-gap, 4px)); }
    .top { display: flex; align-items: center; justify-content: var(--vg-head-justify, space-between); gap: var(--vg-s-4); flex-wrap: wrap;
      margin: calc(var(--vg-s-6) * -1) calc(var(--vg-s-6) * -1) var(--vg-s-4) calc((var(--vg-s-6) + var(--vg-mark-gap, 4px)) * -1);
      padding: var(--vg-s-6) var(--vg-s-6) var(--vg-head-pad, 0px) calc(var(--vg-s-6) + var(--vg-mark-gap, 4px));
      --vg-fg: var(--vg-head-fg-1); --vg-fg-2: var(--vg-head-fg-2); color: var(--vg-fg-2); border-bottom: var(--vg-head-rule, 0 solid transparent);
      background: var(--vg-head-image, none), color-mix(in srgb, var(--tone) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent)); }
    .left { display: inline-flex; align-items: flex-start; gap: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); min-width: 0; }
    .left svg { flex: none; margin-top: 2px; }
    .left b { font-weight: 600; color: inherit; min-width: 4ch; }
    .left[data-c="urgent"], .left[data-c="urgent"] b { color: var(--vg-warn); }
    .does { text-align: var(--vg-title-align, start); margin-top: var(--vg-s-2); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .weight { display: flex; justify-content: var(--vg-actions-justify, flex-start); gap: var(--vg-s-3); margin-top: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-costly); }
    .weight svg { margin-top: 2px; }
    .weight span { color: var(--vg-fg); }

    dl.args { display: grid; grid-template-columns: var(--vg-rows-cols, minmax(96px, max-content) minmax(0, 1fr)); gap: var(--vg-s-3) var(--vg-s-6); margin-top: var(--vg-s-5); padding-top: var(--vg-s-5); border-top: var(--vg-border); font-size: var(--vg-text-sm); }
    .kv { display: grid; grid-column: var(--vg-kv-span, 1 / -1); grid-template-columns: var(--vg-kv-cols, subgrid); align-items: baseline; padding-block: var(--vg-kv-pad, 0px); border-bottom: var(--vg-kv-rule, 0 solid transparent); }
    dl.args dt { color: var(--vg-fg-2); }
    dl.args dd { overflow-wrap: anywhere; white-space: pre-wrap; max-width: 68ch; justify-self: var(--vg-kv-justify, start); font-weight: var(--vg-kv-weight, inherit); }
    dl.args dd[data-changed]::after { content: " (changed)"; font-weight: 400; color: var(--vg-fg-3); }

    form { display: grid; gap: var(--vg-s-5); margin-top: var(--vg-s-5); padding-top: var(--vg-s-5); border-top: var(--vg-border); max-width: 520px; }
    form .err { margin-top: var(--vg-s-2); }
    select.field { appearance: auto; }
    .fixed { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }

    details { margin-top: var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    details summary { display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: 24px; list-style: none; border-radius: var(--vg-radius-sm); }
    details summary::-webkit-details-marker { display: none; }
    details summary svg { transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    details[open] summary svg { transform: rotate(90deg); }
    details dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-3) 0 0 18px; }
    details dd { overflow-wrap: anywhere; color: var(--vg-fg); }

    .foot .actions { flex: 1 1 auto; }
    .foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: var(--vg-head-justify, space-between); gap: var(--vg-s-4) var(--vg-s-6); }
    .gate { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .out { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-sm); font-weight: 600; }
    .out[data-tone="ok"] { color: var(--vg-ok); }
    .out[data-tone="warn"] { color: var(--vg-warn); }
    .out[data-tone="muted"] { color: var(--vg-fg-2); }
    .out time { font-weight: 400; color: var(--vg-fg-3); }
    @container (max-width: 420px) {
      dl.args { grid-template-columns: 1fr; gap: 0; }
      .kv { grid-column: 1 / -1; grid-template-columns: 1fr; }
      dl.args dd { justify-self: start; }
      dl.args dd { margin-bottom: var(--vg-s-4); }
    }
  `];

  connected() {
    this._uid = this._uid || nextId('vg-approval');
    this._timer = setInterval(() => this.tick(), 1000);
  }
  disconnected() { clearInterval(this._timer); }

  changed(name, value, old) {
    // A different request resets the card.
    if (name === 'approval' && value?.id !== old?.id) { this._editing = false; this._errors = {}; this._warned = false; this._at = null; this._before = null; }
  }

  get status() { return OUTCOME[this.approval?.status] ? this.approval.status : 'pending'; }
  get leftMs() {
    const t = toMs(this.approval?.expiresAt);
    return Number.isNaN(t) ? Infinity : t - Date.now();
  }

  tick() {
    if (!this.approval || this.status !== 'pending') return;
    const left = this.leftMs;
    if (left <= 0) {
      this._editing = false;
      this.resolve('expired', this.approval.args, false);
    } else if (left <= 30000 && !this._warned) {
      this._warned = true;
      announce(`${this.approval.title}: this request expires in ${countdownWords(left)}. After that it is cancelled and nothing runs.`);
    }
    this.requestUpdate();
  }

  resolve(decision, args, cancelable = true) {
    const a = this.approval;
    if (!this.emit('vg-approval-resolve', { id: a.id, decision, args }, { cancelable })) return false;
    const status = { approve: 'approved', edit: 'edited', cancel: 'cancelled', expired: 'expired' }[decision];
    this._at = Date.now();
    this._before = a.args;
    this.approval = { ...a, args, status };
    announce(`${a.title}: ${OUTCOME[status].text}`, decision === 'expired' ? 'assertive' : 'polite');
    return true;
  }

  render() {
    const a = this.approval;
    if (!a) return html`<div class="card body"><p class="empty">Nothing is waiting for your approval.</p></div>`;
    const tier = tierOf(a);
    const st = this.status;
    const left = this.leftMs;
    const cstate = countdownState(left);
    const fields = Array.isArray(a.fields) ? a.fields : [];
    const labels = Object.fromEntries(fields.map((f) => [f.name, f.label]));
    // A select shows the label the user picked from, not the stored code.
    const show = (k) => {
      const f = fields.find((x) => x.name === k && x.type === 'select');
      const o = f && (f.options || []).find((x) => String(x && typeof x === 'object' ? x.value : x) === String(args[k]));
      if (o !== undefined && o !== null) return String(optionLabel(o));
      // Money reads as money ("84 €"), in the kit locale, not as a bare number.
      const fd = fields.find((x) => x.name === k);
      return isMoneyArg(k, args[k], fd) ? formatMoney(Number(args[k]), a.currency || this.currency) : displayValue(args[k]);
    };
    const args = a.args && typeof a.args === 'object' ? a.args : {};
    const editing = this._editing && st === 'pending';
    const out = OUTCOME[st];
    const shownKeys = editing ? Object.keys(args).filter((k) => !fields.some((f) => f.name === k)) : Object.keys(args);
    const weight = a.consequence || (tier === 'costly' ? 'This cannot be undone from here once it runs.' : '');
    return html`
      <section class="card" data-tier="${tier}" ${st === 'pending' ? '' : html`data-closed`} aria-labelledby="${this._uid}-t">
        <div class="body">
          <div class="top">
            <span class="tier" data-tier="${tier}">${tierLabel(tier, { ran: st === 'approved' || st === 'edited' })}</span>
            ${st === 'pending' && left !== Infinity ? html`
              <span class="left" data-c="${cstate}">${icon('clock', 14)}<span>Expires in <b class="mono"><span aria-hidden="true">${formatCountdown(left)}</span><span class="sr-only">${countdownWords(left)}</span></b>, then the request is cancelled and nothing runs</span></span>` : ''}
          </div>
          <h3 class="title" id="${this._uid}-t">${a.title}</h3>
          ${a.toolLabel ? html`<p class="does">${a.toolLabel}</p>` : ''}
          ${weight && st === 'pending' ? html`<p class="weight">${icon('alert', 16)}<span>${weight}</span></p>` : ''}

          ${shownKeys.length ? html`
            <dl class="args">
              ${shownKeys.map((k) => html`<div class="kv"><dt>${labels[k] || humanizeKey(k)}</dt><dd ${st === 'edited' && this._before && String(this._before[k]) !== String(args[k]) ? html`data-changed` : ''}>${show(k)}</dd></div>`)}
            </dl>` : editing ? '' : html`<p class="empty args">This action takes no details.</p>`}

          ${editing ? this.form(fields) : ''}

          <details>
            <summary>${icon('chevron-right', 12)} Technical details</summary>
            <dl>
              <dt>Tool</dt><dd class="mono">${a.tool || 'not named'}</dd>
              <dt>Request</dt><dd class="mono">${a.id}</dd>
            </dl>
          </details>
        </div>

        <div class="foot">
          ${st === 'pending' && !editing ? html`
            <div class="actions">
              <button class="btn btn-primary" type="button" data-click="onApprove">${this.approveLabel}</button>
              ${fields.length ? html`<button class="btn" type="button" data-click="onApprovalEdit" data-ref="edit">${icon('edit', 14)} Edit</button>` : ''}
              <button class="btn btn-ghost" type="button" data-click="onApprovalCancel">Cancel</button>
            </div>` : ''}
          ${editing ? html`
            <div class="actions">
              <button class="btn btn-primary" type="submit" form="${this._uid}-f">Approve with changes</button>
              <button class="btn" type="button" data-click="onApprovalBack">Back</button>
            </div>` : ''}
          ${st === 'expired' ? html`
            <div class="actions">
              <button class="btn btn-primary" type="button" disabled>${this.approveLabel}</button>
              ${fields.length ? html`<button class="btn" type="button" disabled>${icon('edit', 14)} Edit</button>` : ''}
              <button class="btn btn-ghost" type="button" disabled>Cancel</button>
            </div>` : ''}
          ${out ? html`<p class="out" data-tone="${out.tone}">${icon(out.icon, 16)} <span>${out.text}</span>${this._at && st !== 'expired' ? html`<time class="num">at ${formatTime(this._at)}</time>` : ''}</p>` : ''}
          ${this.enforcedBy ? html`<p class="gate">${icon('shield', 14)} <span>Enforced by ${this.enforcedBy}: it refuses this action without your approval.</span></p>` : ''}
        </div>
      </section>
    `;
  }

  form(fields) {
    const d = this._draft;
    const errors = this._errors || {};
    return html`
      <form id="${this._uid}-f" data-submit="onApprovalSubmit" novalidate>
        ${fields.map((f) => {
          const id = `${this._uid}-${f.name}`;
          const bad = errors[f.name];
          const common = html`id="${id}" name="${f.name}" data-input="onApprovalInput" data-change="onApprovalInput" aria-invalid="${bad ? 'true' : 'false'}" ${bad ? html`aria-describedby="${id}-e"` : ''}`;
          const v = d[f.name] ?? '';
          return html`<div>
            <label class="lbl" for="${id}">${f.label || humanizeKey(f.name)}${f.required === false ? html` <span class="faint">(optional)</span>` : ''}</label>
            ${f.type === 'textarea' ? html`<textarea class="field" rows="3" ${common}>${v}</textarea>`
            : f.type === 'select' ? html`<select class="field" ${common}>${(f.options || []).map((o) => {
                const val = o && typeof o === 'object' ? o.value : o;
                return html`<option value="${val}" ${String(val) === String(v) ? html`selected` : ''}>${optionLabel(o)}</option>`;
              })}</select>`
            : html`<input class="field" type="text" ${f.type === 'number' ? html`inputmode="decimal"` : ''} autocomplete="off" value="${v}" ${common}>`}
            ${bad ? html`<p class="err" id="${id}-e">${icon('alert', 14)} ${bad}</p>` : ''}
          </div>`;
        })}
        ${fields.length < Object.keys(this.approval.args || {}).length ? html`<p class="fixed">The other details above are set by the request and cannot be changed here.</p>` : ''}
      </form>`;
  }

  updated() {
    if (!this._focusNext) return;
    const el = this.$(this._focusNext);
    this._focusNext = null;
    el?.focus();
  }

  onApprove() { this.resolve('approve', this.approval.args); }
  onApprovalCancel() { this.resolve('cancel', this.approval.args); }

  onApprovalEdit() {
    const a = this.approval;
    this._draft = Object.fromEntries((a.fields || []).map((f) => [f.name, a.args?.[f.name] ?? '']));
    this._errors = {};
    this._editing = true;
    this._focusNext = 'form .field';
    this.requestUpdate();
  }

  onApprovalBack() {
    this._editing = false;
    this._focusNext = '[data-ref="edit"]';
    this.requestUpdate();
  }

  onApprovalInput(_e, el) {
    this._draft[el.name] = el.value;
    if (this._errors[el.name]) { delete this._errors[el.name]; this.requestUpdate(); }
  }

  onApprovalSubmit(e) {
    e.preventDefault();
    const a = this.approval;
    const { ok, errors, args } = validateFields(a.fields, this._draft, a.args);
    this._errors = errors;
    if (!ok) {
      const first = (a.fields || []).find((f) => errors[f.name]);
      this._focusNext = `#${CSS.escape(`${this._uid}-${first.name}`)}`;
      const n = Object.keys(errors).length;
      announce(`${n} field${n === 1 ? ' needs' : 's need'} a correction. ${first.label || first.name}: ${errors[first.name]}`, 'assertive');
      this.requestUpdate();
      return;
    }
    // Nothing changed: this is a plain approval.
    const decision = argsChanged(a.fields, a.args, args) ? 'edit' : 'approve';
    if (this.resolve(decision, args)) this._editing = false;
  }
}

define('vg-approval', VgApproval);
