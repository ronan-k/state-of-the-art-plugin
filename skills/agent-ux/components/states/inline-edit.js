// <vg-inline-edit> — edit one field in place with honest save feedback:
// the new value shows at once (optimistic), "Saving…" → "Saved" (brief) or "Not saved" with the
// user's text still in the field and a Retry. Input is never thrown away without being asked.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { inlineEditText } from './format.js';

const SAVED_MS = 2000; // how long "Saved" stays before the field goes quiet again

export class VgInlineEdit extends VgElement {
  static props = {
    /** The saved value */
    value: String,
    /** What the field is: "Internal note" */
    label: String,
    /** Shown when the value is empty: "Add a note" */
    placeholder: { type: String, default: 'Add' },
    /** idle | editing | saving | saved | failed */
    state: { type: String, default: 'idle', reflect: true },
    /** Why the save failed, in plain words: "The order is locked by Finance" */
    error: String,
    /** Longest value accepted */
    maxlength: { type: Number, default: 0 },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .lbl { display: block; margin-bottom: var(--vg-s-2); }
    .line { display: flex; align-items: center; gap: var(--vg-s-4); min-height: var(--vg-control-h); }
    .read {
      display: inline-flex; align-items: center; gap: var(--vg-s-4); min-width: 0; max-width: 100%; min-height: var(--vg-control-h);
      margin-left: calc(-1 * var(--vg-s-4)); padding: var(--vg-s-2) var(--vg-s-4);
      border: 1px solid transparent; border-radius: var(--vg-radius); background: none; text-align: left; cursor: text;
      transition: border-color var(--vg-dur-1) var(--vg-ease-out), background var(--vg-dur-1) var(--vg-ease-out);
    }
    .read:hover, .read:focus-visible { border-color: var(--vg-line-strong); background: var(--vg-surface); }
    .read:focus-visible { border-radius: var(--vg-radius); }
    .read svg { color: var(--vg-fg-3); }
    .val { min-width: 0; overflow-wrap: anywhere; }
    .val[data-empty] { color: var(--vg-fg-3); }
    .st { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); white-space: nowrap; }
    .st[data-s="saved"] { color: var(--vg-ok); animation: in var(--vg-dur-2) var(--vg-ease-out); }
    @keyframes in { from { opacity: 0; } }
    form { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: var(--vg-s-3) var(--vg-s-3); align-items: center; }
    form .field { margin-left: calc(-1 * var(--vg-s-4) - 1px); width: calc(100% + var(--vg-s-4) + 1px); }
    .err { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fail); line-height: var(--vg-leading-tight); }
    .err svg { margin-top: 1px; }
    .err span { color: var(--vg-fg); }
    .err b { color: var(--vg-fail); font-weight: 600; }
    @container (max-width: 340px) {
      form { grid-template-columns: 1fr 1fr; }
      form .field { grid-column: 1 / -1; }
    }
  `;

  constructor() {
    super();
    /** The unsaved text; null until an edit starts, so a state set from markup shows the saved value. */
    this._draft = null;
    /** async (value, { previous }) => void. Throw to fail. Without it, listen to vg-save and call resolve()/reject(). */
    this.save ??= null;
  }

  disconnected() { clearTimeout(this._savedT); }

  get _editing() { return this.state === 'editing' || this.state === 'failed'; }

  /** The text the user typed that is not saved yet (empty when there is none). */
  get draft() { return this._editing || this.state === 'saving' ? inlineEditText(this.state, this.value, this._draft).field : ''; }

  render() {
    const failed = this.state === 'failed';
    const { text: shown, field } = inlineEditText(this.state, this.value, this._draft);
    const status = this.state === 'saving' ? 'Saving…' : this.state === 'saved' ? 'Saved' : '';
    return html`
      ${this._editing
        ? html`<form data-submit="submit" data-keydown="onKey" novalidate data-key="form">
            <label class="lbl caps" for="f" style="grid-column:1/-1;margin:0">${this.label}</label>
            <input id="f" class="field" type="text" value="${field}" data-input="onInput"
              ${this.maxlength > 0 ? html`maxlength="${this.maxlength}"` : ''}
              aria-invalid="${failed ? 'true' : 'false'}" ${failed ? html`aria-describedby="e"` : ''}>
            <button type="submit" class="btn btn-primary btn-sm">${failed ? html`${icon('refresh', 14)} Retry` : 'Save'}</button>
            <button type="button" class="btn btn-ghost btn-sm" data-click="cancel">${failed ? 'Discard' : 'Cancel'}</button>
            ${failed
              ? html`<p class="err" id="e">${icon('alert', 14)}<span><b>Not saved.</b> ${this.error || "The server didn’t answer."} Your text is still here.</span></p>`
              : ''}
          </form>`
        : html`<div data-key="read">
            <span class="lbl caps" id="l">${this.label}</span>
            <div class="line">
              <button type="button" class="read" data-click="edit" aria-label="Edit ${this.label}: ${shown || 'empty'}">
                <span class="val" ${shown ? '' : html`data-empty`}>${shown || this.placeholder}</span>${icon('edit', 14)}
              </button>
              <span class="st" data-s="${this.state}" aria-hidden="true">${this.state === 'saved' ? icon('check', 14) : ''}${status}</span>
            </div>
          </div>`}
      <span class="sr-only" role="status" data-key="live">${this._spoken || ''}</span>
    `;
  }

  updated() {
    if (!this._focus) return;
    const what = this._focus;
    this._focus = null;
    if (what === 'input') {
      const f = this.$('#f');
      f?.focus();
      if (this.state === 'editing') f?.select();
    } else this.$('.read')?.focus();
  }

  _say(msg) {
    this._spoken = msg;
    this.requestUpdate();
  }

  edit() {
    if (this.state === 'saving') return;
    clearTimeout(this._savedT);
    this._draft = this.value || '';
    this._focus = 'input';
    this.state = 'editing';
  }

  onInput(e) { this._draft = e.target.value; }

  onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.cancel(); }
  }

  cancel() {
    const discarded = inlineEditText(this.state, this.value, this._draft).field;
    this._draft = null;
    this._focus = 'read';
    this.state = 'idle';
    this._say('');
    if (discarded !== (this.value || '')) this.emit('vg-discard', { value: discarded });
  }

  async submit(e) {
    e?.preventDefault();
    const next = this.$('#f')?.value ?? inlineEditText(this.state, this.value, this._draft).field;
    this._draft = next;
    if (next === (this.value || '') && this.state !== 'failed') return this.cancel();
    const previous = this.value;
    this._focus = 'read';
    this.state = 'saving';
    this._say(`Saving ${this.label}…`);
    if (typeof this.save === 'function') {
      try {
        await this.save(next, { previous });
        this.resolve();
      } catch (err) {
        this.reject(err?.message);
      }
    } else this.emit('vg-save', { value: next, previous });
  }

  /** The save worked. */
  resolve() {
    if (this.state !== 'saving') return;
    const previous = this.value;
    this.value = inlineEditText(this.state, this.value, this._draft).field;
    this._draft = null;
    this.state = 'saved';
    this._say(`${this.label} saved`);
    this.emit('vg-saved', { value: this.value, previous });
    clearTimeout(this._savedT);
    this._savedT = setTimeout(() => { if (this.state === 'saved') this.state = 'idle'; }, SAVED_MS);
  }

  /** The save failed. The field reopens with the user's text. */
  reject(message) {
    if (this.state !== 'saving') return;
    if (message) this.error = message;
    this._focus = this.matches(':focus-within') ? 'input' : null;
    this.state = 'failed';
    this._say(`${this.label} not saved. ${this.error || ''} Your text is still in the field.`);
    this.emit('vg-save-failed', { value: this.draft, error: this.error });
  }
}

define('vg-inline-edit', VgInlineEdit);
