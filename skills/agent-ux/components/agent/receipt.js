// <vg-receipt> — the proof an action leaves behind: what changed, where, when, by whom,
// with a link to the thing and an Undo while one exists. Shaped like a flight strip.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { icon } from '../core/icons.js';
import { TIER_TEXT, tierLabel, hasRun, receiptWording, editedNote } from './_after-util.js';

const STATUS = {
  done: { label: 'Done', icon: 'circle-check' },
  running: { label: 'Running', icon: 'circle-dot' },
  undone: { label: 'Undone', icon: 'undo' },
  failed: { label: 'Failed', icon: 'circle-x' },
};

export class VgReceipt extends VgElement {
  static props = {
    /** What was done, in the user's words: "Refunded order #4821" */
    action: String,
    /** Where: the record, recipient or file touched */
    target: String,
    /** read | write | costly */
    tier: { type: String, default: 'write', reflect: true },
    /** done | running | undone | failed */
    status: { type: String, default: 'done', reflect: true },
    /** When it happened (ms or ISO string) */
    at: String,
    /** Which agent did it */
    agent: String,
    /** Link to the changed thing */
    href: String,
    /** Undo is offered until this time (ms or ISO string). Empty: no undo. */
    undoUntil: String,
    /** Why undo is not offered, shown instead of the button: "Sent emails can't be recalled" */
    noUndoReason: String,
    /** What was tried, shown instead of `action` when the status is failed: "Refund order #4907" */
    attempted: String,
    /** What the operator changed before approving, in the host's words: "amount (€): 84 → 60" */
    edited: String,
  };

  static styles = css`
    :host { display: block; }
    .strip {
      display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--vg-s-5);
      padding: var(--vg-s-4) var(--vg-s-5) var(--vg-s-4) var(--vg-s-6);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
      position: relative; min-height: 48px;
    }
    .strip::before {
      content: ""; position: absolute; left: calc(var(--vg-mark-left, 0px) - 1px); top: calc(var(--vg-mark-top, 0px) - 1px); right: var(--vg-mark-right, auto); bottom: calc(var(--vg-mark-bottom, 0px) - 1px);
      width: var(--vg-mark-w, 4px); height: var(--vg-mark-h, auto);
      border-radius: var(--vg-frame-radius, var(--vg-radius)) 0 0 var(--vg-frame-radius, var(--vg-radius)); background: var(--vg-read);
    }
    :host([tier="write"]) .strip::before { background: var(--vg-write); }
    :host([tier="costly"]) .strip::before { background: var(--vg-costly); }
    /* Once the action is done the edge only recalls its tier, in the soft tone: a saturated red-orange
       bar on a finished refund reads as an error. The tier tag still names it. */
    :host([status="done"]) .strip::before { background: var(--vg-read-soft); box-shadow: inset -1px 0 0 var(--vg-line); }
    :host([status="done"][tier="write"]) .strip::before { background: var(--vg-write-soft); }
    :host([status="done"][tier="costly"]) .strip::before { background: var(--vg-costly-soft); }
    :host([status="undone"]) .strip { background: var(--vg-surface-2); }
    :host([status="undone"]) .action { text-decoration: line-through; color: var(--vg-fg-2); }
    :host([status="undone"]) .strip::before { background: var(--vg-line-strong); }
    :host([status="failed"]) .strip::before { background: var(--vg-fail); }
    .edited { display: inline-flex; align-items: baseline; gap: var(--vg-s-2); color: var(--vg-fg); overflow-wrap: anywhere; }
    .edited svg { align-self: center; color: var(--vg-fg-2); }
    .meta .truncate { min-width: 0; max-width: 100%; }
    .action { overflow-wrap: anywhere; }

    .when { color: var(--vg-fg-3); font-size: var(--vg-text-xs); min-width: 5ch; }
    .action { font-weight: 550; font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); }
    .meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-4); margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .meta a { display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    .state { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 550; }
    .state[data-s="done"] { color: var(--vg-ok); }
    .state[data-s="failed"] { color: var(--vg-fail); }
    .state[data-s="running"] { color: var(--vg-ink); }
    .side { display: flex; align-items: center; gap: var(--vg-s-4); }
    .left { font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    .why { max-width: 22ch; font-size: var(--vg-text-2xs); color: var(--vg-fg-3); text-align: right; line-height: var(--vg-leading-tight); }
    ::slotted(*) { margin-top: var(--vg-s-4); }
    ::slotted(a) { color: var(--vg-ink); text-underline-offset: 2px; }
    @container (max-width: 420px) {
      /* Narrow: still a strip. The time column and the tier edge stay; the side (Undo or the reason
         there is none) drops under the text instead of squeezing the target away. */
      .strip { grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: var(--vg-s-3) var(--vg-s-4); padding-left: var(--vg-s-5); }
      .when { padding-top: 2px; }
      .side { grid-column: 2; justify-content: flex-start; }
      .side:not(:has(*)) { display: none; }
      .why { max-width: none; text-align: left; }
    }
    :host { container-type: inline-size; }
  `;

  connected() {
    this._tick = setInterval(() => this.undoUntil && this.requestUpdate(), 1000);
  }
  disconnected() {
    clearInterval(this._tick);
  }

  get undoLeftMs() {
    if (!this.undoUntil) return 0;
    const t = isNaN(Number(this.undoUntil)) ? new Date(this.undoUntil).getTime() : Number(this.undoUntil);
    return Math.max(0, t - Date.now());
  }

  render() {
    const st = STATUS[this.status] || STATUS.done;
    const tier = TIER_TEXT[this.tier] ? this.tier : 'read';
    const words = receiptWording({ action: this.action, status: this.status, attempted: this.attempted });
    const edited = editedNote(this.edited);
    const left = this.undoLeftMs;
    const canUndo = this.status === 'done' && left > 0;
    const at = this.at ? (isNaN(Number(this.at)) ? this.at : Number(this.at)) : null;
    const secs = Math.ceil(left / 1000);
    const leftLabel = secs >= 3600 ? `${Math.floor(secs / 3600)} h left` : secs >= 60 ? `${Math.ceil(secs / 60)} min left` : `${secs} s left`;
    return html`
      <article class="strip" aria-label="${words.spoken}">
        <time class="when mono">${at ? formatTime(at) : ''}</time>
        <div class="grow">
          <div class="action">${words.title}</div>
          <div class="meta">
            <span class="state" data-s="${this.status}">${icon(st.icon, 14)} ${st.label}</span>
            <span class="tier" data-tier="${tier}"><span class="sr-only">Tier: </span>${tierLabel(tier, { ran: hasRun(this.status) })}</span>
            ${this.target ? html`<span class="truncate" title="${this.target}">${this.target}</span>` : ''}
            ${edited ? html`<span class="edited">${icon('edit', 12)}<span>${edited}</span></span>` : ''}
            ${this.agent ? html`<span class="faint">by ${this.agent}</span>` : ''}
            ${this.href ? html`<a href="${this.href}" data-click="open">Open ${icon('external', 12)}</a>` : ''}
          </div>
          <slot></slot>
        </div>
        <div class="side">
          ${canUndo
            ? html`<span class="left num" aria-hidden="true">${leftLabel}</span>
                <button class="btn btn-sm" data-click="undo" aria-label="Undo: ${this.action}. ${leftLabel}">${icon('undo', 14)} Undo</button>`
            : this.status === 'done' && this.noUndoReason
              ? html`<span class="why">${this.noUndoReason}</span>`
              : ''}
        </div>
      </article>
    `;
  }

  undo() {
    // The host performs the real undo; preventDefault() keeps the receipt as it is (e.g. the call failed).
    if (this.emit('vg-undo', { action: this.action, target: this.target }, { cancelable: true })) {
      this.status = 'undone';
      announce(`Undone: ${this.action}`);
    }
  }

  open(e) {
    if (!this.emit('vg-open', { href: this.href }, { cancelable: true })) e.preventDefault();
  }
}

define('vg-receipt', VgReceipt);
