// <vg-confirm> — for the few actions that cannot be undone. Prefer undoable() wherever an undo
// can exist. This one names the exact object and the consequence, puts the consequence on the
// button, and for high stakes asks the user to type the name. Inline by default; `modal` uses
// the platform <dialog> (inert page, focus kept inside, Escape, focus returned).
// Colour: a destructive confirm is a costly action, so the edge, the "can't be undone" line and
// the button (.btn-danger) all use --vg-costly. --vg-fail is kept for one thing only, the
// "that doesn't match" hint, because that is an outcome (the typed name was wrong).
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { deepActive } from './_util.js';

export class VgConfirm extends VgElement {
  static props = {
    /** Show it. Set by the opener; cleared on confirm or cancel. */
    open: { type: Boolean, reflect: true },
    /** The question, naming the object: "Delete Camille Durand's customer record?" */
    heading: String,
    /** What will happen and that it can't be undone: "14 orders and 3 open refund requests go with it." */
    consequence: String,
    /** The action can be taken back: leaves out "This can't be undone" */
    reversible: Boolean,
    /** The verb and object on the button: "Delete record". Never "OK" or "Yes". */
    confirmLabel: { type: String, default: 'Delete' },
    /** The safe way out */
    cancelLabel: { type: String, default: 'Cancel' },
    /** High stakes: the user must type this exact name before the button works */
    typed: String,
    /** Use a modal dialog instead of the inline panel */
    modal: { type: Boolean, reflect: true },
    /** The action is in flight: the button shows busy-label and can't be pressed twice */
    busy: Boolean,
    /** Button text while busy: "Deleting…" */
    busyLabel: { type: String, default: 'Working…' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    :host(:not([open])) { display: none; }
    .panel {
      position: relative; padding: var(--vg-s-6); padding-left: calc(var(--vg-s-6) + 3px);
      background: var(--vg-surface); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line-strong); border-radius: var(--vg-radius);
      animation: in var(--vg-dur-2) var(--vg-ease-out);
    }
    .panel::before {
      content: ""; position: absolute; left: -1px; top: -1px; bottom: -1px; width: 4px;
      border-radius: var(--vg-radius) 0 0 var(--vg-radius); background: var(--vg-costly);
    }
    @keyframes in { from { opacity: 0; transform: translateY(-4px); } }
    dialog {
      width: min(460px, calc(100vw - 2 * var(--vg-s-6))); padding: var(--vg-s-7); border: 0; color: var(--vg-fg);
      background: var(--vg-surface); border-radius: var(--vg-radius); box-shadow: var(--vg-shadow-pop);
    }
    dialog[open] { animation: pop var(--vg-dur-2) var(--vg-ease-out); }
    @keyframes pop { from { opacity: 0; transform: translateY(8px) scale(0.98); } }
    /* The page recedes into its own background colour, so one rule holds in light, dark and under
       a manual data-theme. A host that wants another veil sets --vg-scrim on the element. */
    dialog::backdrop { background: var(--vg-scrim, color-mix(in srgb, var(--vg-bg) 78%, transparent)); }
    .h { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; text-wrap: balance; }
    .c { margin-top: var(--vg-s-3); color: var(--vg-fg-2); max-width: 60ch; overflow-wrap: anywhere; }
    .never { display: flex; align-items: center; gap: var(--vg-s-3); margin-top: var(--vg-s-4); font-size: var(--vg-text-sm); font-weight: 550; color: var(--vg-costly); }
    .type { display: grid; gap: var(--vg-s-3); margin-top: var(--vg-s-6); max-width: 360px; font-size: var(--vg-text-sm); }
    .type b { font-family: var(--vg-font-mono); font-weight: 600; user-select: all; overflow-wrap: anywhere; }
    .hint { font-size: var(--vg-text-xs); color: var(--vg-fail); display: flex; gap: var(--vg-s-3); align-items: center; }
    .actions { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); margin-top: var(--vg-s-6); }
    dialog .actions { justify-content: flex-end; }
    dialog .actions .btn-danger { order: 2; }
    .btn { max-width: 100%; }
    .btn .truncate { min-width: 0; }
    @container (max-width: 360px) { .actions .btn { flex: 1 1 100%; } }
  `;

  constructor() {
    super();
    this._text = '';
    this._miss = false;
  }

  /** Open it. Focus returns to whatever had it. */
  show() { this.open = true; }
  /** Close without confirming. */
  close() { this.cancel(); }

  changed(name, value, old) {
    if (name !== 'open' || value === old) return;
    if (value) {
      this._opener = deepActive();
      this._text = '';
      this._miss = false;
      this._focusOnOpen = this._connected; // opened in the markup at load: don't pull focus
    } else this._closing = true;
  }

  get _matches() {
    return !this.typed || this._text.trim() === this.typed.trim();
  }

  render() {
    if (!this.open && !this.modal) return html``;
    const ok = this._matches && !this.busy;
    const body = html`
      <p class="h" id="h">${this.heading}</p>
      <p class="c" id="c">${this.consequence}</p>
      <slot></slot>
      ${this.reversible ? '' : html`<p class="never">${icon('alert', 14)} This can’t be undone.</p>`}
      ${this.typed
        ? html`<div class="type">
            <label for="t">Type <b>${this.typed}</b> to confirm</label>
            <input id="t" class="field mono" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
              value="${this._text}" data-input="onType" aria-describedby="${this._miss ? 'm' : 'c'}" aria-invalid="${this._miss ? 'true' : 'false'}">
            ${this._miss ? html`<p class="hint" id="m">${icon('alert', 12)} That doesn’t match. Type ${this.typed} exactly.</p>` : ''}
          </div>`
        : ''}
      <div class="actions">
        <button type="button" class="btn btn-danger" data-click="confirm" aria-disabled="${ok ? 'false' : 'true'}">
          <span class="truncate">${this.busy ? this.busyLabel : this.confirmLabel}</span>
        </button>
        <button type="button" class="btn" data-click="cancel" data-cancel>${this.cancelLabel}</button>
      </div>
    `;
    return this.modal
      ? html`<dialog aria-labelledby="h" aria-describedby="c" data-keydown="onKey">${body}</dialog>`
      : html`<div class="panel" role="group" aria-labelledby="h" aria-describedby="c" data-keydown="onKey">${body}</div>`;
  }

  updated() {
    const dlg = this.$('dialog');
    if (dlg && !dlg._wired) {
      dlg._wired = true;
      // Escape: route through cancel() so the event fires and state stays in sync.
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); this.cancel(); });
      dlg.addEventListener('click', (e) => { if (e.target === dlg) this.cancel(); });
    }
    if (dlg) {
      if (this.open && !dlg.open) dlg.showModal();
      else if (!this.open && dlg.open) dlg.close();
    }
    if (this._focusOnOpen && this.open) {
      this._focusOnOpen = false;
      // Start on the field when a name must be typed, otherwise on the safe choice.
      (this.$('#t') || this.$('[data-cancel]'))?.focus();
    }
    if (this._closing) {
      this._closing = false;
      const back = this._opener;
      this._opener = null;
      if (back && back.isConnected && back !== document.body) back.focus();
    }
  }

  onType(e) {
    this._text = e.target.value;
    if (this._miss && this._matches) this._miss = false;
    this.requestUpdate();
  }

  onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); this.cancel(); }
    else if (e.key === 'Enter' && e.target.id === 't') this.confirm();
  }

  confirm() {
    if (this.busy) return;
    if (!this._matches) {
      this._miss = true;
      this.requestUpdate();
      this.$('#t')?.focus();
      return;
    }
    // The host does the work; preventDefault() keeps it open (to show busy, or because it failed).
    if (this.emit('vg-confirm', { typed: this._text.trim() }, { cancelable: true })) this.open = false;
  }

  cancel() {
    if (!this.open) return;
    this.emit('vg-cancel');
    this.open = false;
  }
}

define('vg-confirm', VgConfirm);
