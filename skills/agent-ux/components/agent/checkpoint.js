// <vg-checkpoint> — a restore point in a run. Says what going back costs before it happens,
// and asks once, inline, at the place of the button.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, restoreSummary, toMs, plural } from './_after-util.js';

export class VgCheckpoint extends VgElement {
  static props = {
    /** Identifier sent back in events */
    checkpointId: String,
    /** "Before sending replies" */
    label: String,
    /** When it was taken (ms or ISO string) */
    at: String,
    /** How many things restoring puts back */
    restores: Number,
    /** What is restored: "file", "record", "draft" */
    unit: { type: String, default: 'file' },
    /** How many later steps restoring throws away */
    discards: Number,
    /** Free text replacing the computed summary */
    detail: String,
    /** available | current | restored */
    status: { type: String, default: 'available', reflect: true },
  };

  static styles = [afterStyles(), css`
    .cp {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: var(--vg-s-5); align-items: center;
      padding: var(--vg-s-4) var(--vg-s-5); min-height: 48px;
    }
    .pin { display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--vg-radius); background: var(--vg-surface-2); color: var(--vg-fg-2); }
    :host([status="current"]) .pin { background: var(--vg-ink-soft); color: var(--vg-ink); }
    :host([status="restored"]) .pin { background: var(--vg-ok-soft); color: var(--vg-ok); }
    .label { font-weight: 550; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .meta { display: flex; flex-wrap: wrap; gap: 0 var(--vg-s-4); margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .side { display: flex; align-items: center; gap: var(--vg-s-3); flex-wrap: wrap; justify-content: flex-end; }
    .ask { font-size: var(--vg-text-sm); font-weight: 550; }
    .confirm { background: var(--vg-costly-soft); border-color: var(--vg-costly); }
    @container (max-width: 480px) {
      .cp { grid-template-columns: auto minmax(0, 1fr); }
      .side { grid-column: 1 / -1; justify-content: flex-start; }
    }
  `];

  constructor() {
    super();
    this._confirm = false;
  }

  render() {
    const t = toMs(this.at);
    const summary = this.detail || restoreSummary({ restores: this.restores, discards: this.discards, unit: this.unit });
    const st = this.status;
    return html`
      <article class="panel cp ${this._confirm ? 'confirm' : ''}" aria-label="Restore point: ${this.label}">
        <span class="pin">${icon(st === 'restored' ? 'check' : 'flag', 16)}</span>
        <div>
          <div class="label">${this.label || 'Restore point'}</div>
          <div class="meta">
            ${Number.isNaN(t) ? '' : html`<time class="mono">${formatTime(t)}</time>`}
            ${st === 'current' ? html`<span>The run is here. Nothing to restore.</span>` : st === 'restored' ? html`<span>Restored. The run continues from here.</span>` : html`<span>${summary}</span>`}
          </div>
        </div>
        <div class="side">
          ${st !== 'available'
            ? html`<span class="state" data-s="${st === 'restored' ? 'ok' : 'running'}">${icon(st === 'restored' ? 'circle-check' : 'circle-dot', 14)} ${st === 'restored' ? 'Restored' : 'You are here'}</span>`
            : this._confirm
              ? html`<span class="ask" id="ask">${this.discards > 0 ? `Discard ${plural(this.discards, 'later step')}?` : 'Go back to this point?'}</span>
                  <button class="btn btn-sm btn-danger" data-click="restore" data-keydown="key" aria-describedby="ask">Restore</button>
                  <button class="btn btn-sm" data-click="cancel" data-keydown="key" id="keep">Keep as is</button>`
              : html`<button class="btn btn-sm" data-click="ask" id="go" aria-label="Restore to: ${this.label}">${icon('undo', 14)} Restore</button>`}
        </div>
      </article>
    `;
  }

  updated() {
    if (this._focus) {
      const el = this.$(this._focus);
      this._focus = null;
      el?.focus();
    }
  }

  ask() {
    this._confirm = true;
    this._focus = '#keep'; // the safe choice gets focus
    this.requestUpdate();
  }

  cancel() {
    this._confirm = false;
    this._focus = '#go';
    this.requestUpdate();
  }

  key(e) {
    if (e.key === 'Escape') { e.stopPropagation(); this.cancel(); }
  }

  restore() {
    const detail = { id: this.checkpointId, label: this.label, restores: this.restores, discards: this.discards };
    this._confirm = false;
    if (this.emit('vg-checkpoint-restore', detail, { cancelable: true })) {
      this.status = 'restored';
      announce(`Restored to: ${this.label}`);
    } else {
      this._focus = '#go';
    }
    this.requestUpdate();
  }
}

define('vg-checkpoint', VgCheckpoint);
