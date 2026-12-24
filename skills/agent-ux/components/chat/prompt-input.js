// <vg-prompt-input> — the composer. It is never a dead input: while the agent works the field stays
// live, Enter queues the next message, and the send button becomes Stop.
import { VgElement, define, html, css, announce, nextId } from '../core/element.js';
import { cicon } from './_icons.js';
import { findTrigger, filterCommands, applyCommand, moveActive, validateFiles, lengthHint, hintView } from './prompt-logic.js';
import './attachment.js';

const MB = 1024 * 1024;

export class VgPromptInput extends VgElement {
  static delegatesFocus = true;

  static props = {
    /** The field's label. Read by assistive tech; not shown. */
    label: { type: String, default: 'Message the agent' },
    placeholder: { type: String, default: 'Ask about an order, a customer or a ticket' },
    /** The text in the field */
    value: String,
    /** The agent is running: Enter queues instead of sending, and Stop is offered */
    busy: { type: Boolean, reflect: true },
    /** [{ trigger: '/' | '@', value, label?, hint? }] offered when the reader types "/" or "@" */
    commands: Array,
    /** Messages waiting for the agent to finish (strings), shown above the field */
    queued: Array,
    /** Character limit. 0: none. */
    maxLength: Number,
    /** Accepted files, like an input's accept: "image/*,.pdf" */
    accept: String,
    /** Largest file, in bytes */
    maxSize: { type: Number, default: 10 * MB },
    /** Most files per message */
    maxFiles: { type: Number, default: 6 },
    /** Hide the attach button and refuse dropped or pasted files */
    noAttach: Boolean,
    /** Tallest the field grows before it scrolls, in lines */
    maxRows: { type: Number, default: 8 },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    /* Every colour here is a token a brand pack overrides. The frame is neutral; the agent's colour (ink)
       appears only on the focused frame and the enabled send button. */
    .box {
      position: relative; display: grid; gap: var(--vg-s-2);
      padding: var(--vg-s-2); border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-field-radius, var(--vg-radius));
      background: var(--vg-surface);
      transition: border-color var(--vg-dur-1) var(--vg-ease-out);
    }
    .box:focus-within { border-color: var(--vg-ink); }
    .box[data-drag="true"] { border-color: var(--vg-ink); border-style: dashed; }
    .box[data-over="true"], .box[data-over="true"]:focus-within { border-color: var(--vg-fail); }

    .queued, .files { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); padding: var(--vg-s-2) var(--vg-s-2) 0; }
    .queued { flex-direction: column; gap: var(--vg-s-1); padding-bottom: var(--vg-s-3); border-bottom: var(--vg-border); }
    .queued li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-fg-2); padding-left: var(--vg-s-2); }
    .queued .caps { color: var(--vg-fg-3); }
    .files li { min-width: 0; max-width: 100%; }

    /* One row: controls, attach, the field, the hint, send. The field starts at one line and grows;
       the buttons stay on its last line. */
    .row { position: relative; display: flex; align-items: flex-end; gap: var(--vg-s-2); min-width: 0; }
    .field-wrap { flex: 1 1 0; min-width: 0; }
    textarea {
      display: block; width: 100%; min-height: var(--vg-control-h); padding: var(--vg-s-3) var(--vg-s-3);
      border: 0; background: none; resize: none; overflow-y: hidden;
      font-size: var(--vg-text-md); line-height: var(--vg-leading);
    }
    textarea::placeholder { color: var(--vg-fg-3); opacity: 1; }
    /* The box shows focus for the field (border), so the inner ring is not doubled. */
    textarea:focus-visible { box-shadow: none; }

    /* Anchored to the row, not to the field that starts after the attach button: on a phone it stays inside the box. */
    .pop {
      position: absolute; left: 0; bottom: calc(100% + var(--vg-s-4)); z-index: 5;
      width: min(100%, 380px); max-height: 264px; overflow-y: auto; padding: var(--vg-s-2);
      border-radius: var(--vg-radius); background: var(--vg-surface); box-shadow: var(--vg-shadow-pop);
      animation: pop var(--vg-dur-1) var(--vg-ease-out);
    }
    @keyframes pop { from { opacity: 0; transform: translateY(var(--vg-s-2)); } }
    .pop li {
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; gap: var(--vg-s-5);
      min-height: var(--vg-control-h); padding: var(--vg-s-3) var(--vg-s-4); border-radius: var(--vg-radius-sm); cursor: pointer;
      font-size: var(--vg-text-sm);
    }
    .pop li[aria-selected="true"] { background: var(--vg-ink-soft); }
    .pop .val { font-weight: 600; color: var(--vg-fg); }
    .pop li[aria-selected="true"] .val { color: var(--vg-ink); }
    .pop .lab { color: var(--vg-fg-2); }

    .problem { display: flex; align-items: flex-start; gap: var(--vg-s-3); padding: 0 var(--vg-s-3); font-size: var(--vg-text-sm); color: var(--vg-fail); }
    .problem svg { margin-top: 2px; }
    .problem span { flex: 1 1 auto; min-width: 0; color: var(--vg-fg); }

    .hint { font-size: var(--vg-text-xs); color: var(--vg-fg-3); font-variant-numeric: tabular-nums; }
    /* In the row: only while it costs the field nothing (a wide box). */
    .row .hint { flex: none; align-self: center; white-space: nowrap; padding: 0 var(--vg-s-2); }
    /* Under the row: what the reader must not miss (the agent is busy, the limit is near or passed). */
    .sub { display: flex; align-items: baseline; justify-content: flex-end; gap: var(--vg-s-4); padding: 0 var(--vg-s-3) var(--vg-s-1); min-width: 0; }
    .sub .hint { min-width: 0; overflow-wrap: anywhere; text-align: right; }
    .hint[data-over="true"] { color: var(--vg-fail); font-weight: 550; }

    /* Send that cannot send yet is not an action: no ink, no fill, the neutral frame of a resting control. */
    .send[aria-disabled="true"], .send[aria-disabled="true"]:hover {
      background: var(--vg-surface-2); border-color: var(--vg-line); color: var(--vg-fg-3);
      opacity: 1; cursor: default; box-shadow: none;
    }
    .send[aria-disabled="true"]:active { transform: none; filter: none; }
    .stop svg { color: var(--vg-costly); }
    ::slotted([slot="controls"]) { flex: none; }

    .drop {
      position: absolute; inset: 0; display: none; place-items: center; border-radius: inherit;
      background: var(--vg-ink-soft); color: var(--vg-ink); font-size: var(--vg-text-sm); font-weight: 600; pointer-events: none;
    }
    .box[data-drag="true"] .drop { display: grid; }

    @container (max-width: 560px) { .row .hint { display: none; } }
    /* Narrow, with host controls: the field takes the first line, everything else the second. */
    @container (max-width: 460px) {
      .box[data-controls="true"] .row { flex-wrap: wrap; }
      .box[data-controls="true"] .field-wrap { order: -1; flex: 1 0 100%; }
      .box[data-controls="true"] .attach { margin-right: auto; }
    }
    @container (max-width: 380px) { .stop span, .queue span { display: none; } .stop, .queue { width: var(--vg-control-h); padding: 0; } }
  `;

  constructor() {
    super();
    this._files = [];
    this._problems = [];
    this._pop = null;
    this._drag = 0;
  }

  /** Files attached to the message being written: [{ id, file, name, size, type, url, status, progress, error }] */
  get attachments() { return this._files.map((f) => ({ ...f })); }

  connected() {
    const root = this.shadowRoot;
    const ac = (this._abort = new AbortController());
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal: ac.signal });
    // Keep focus in the field when a suggestion is pressed with the mouse.
    on(root, 'mousedown', (e) => { if (e.target.closest?.('.pop')) e.preventDefault(); });
    on(root, 'keyup', (e) => { if (e.target.id === 'ta' && /^(Arrow(Left|Right)|Home|End)$/.test(e.key)) this._updatePop(); });
    on(root, 'paste', (e) => {
      const files = [...(e.clipboardData?.files || [])];
      if (!files.length || this.noAttach) return;
      e.preventDefault();
      this.addFiles(files);
    });
    // Host controls change the narrow layout (they need a line): know whether there are any.
    on(root, 'slotchange', (e) => {
      if (e.target.name !== 'controls') return;
      if (e.target.assignedElements().length > 0 !== this._controls) this.requestUpdate();
    });
    on(root, 'vg-remove', (e) => {
      const id = e.target.getAttribute?.('data-id');
      if (!id) return;
      e.stopPropagation();
      this.removeAttachment(id);
    });
    const hasFiles = (e) => !this.noAttach && [...(e.dataTransfer?.types || [])].includes('Files');
    on(this, 'dragenter', (e) => { if (hasFiles(e)) { e.preventDefault(); this._drag++; this.requestUpdate(); } });
    on(this, 'dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    on(this, 'dragleave', () => { if (this._drag > 0) { this._drag--; this.requestUpdate(); } });
    on(this, 'drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      this._drag = 0;
      this.addFiles([...e.dataTransfer.files]);
      this.focus();
    });
  }

  disconnected() {
    this._abort?.abort();
    for (const f of this._files) if (f.url) URL.revokeObjectURL(f.url);
  }

  render() {
    const text = this.value || '';
    const pop = this._pop;
    const hint = lengthHint(text, this.maxLength);
    const canSend = (text.trim() !== '' || this._files.length > 0) && !hint.over;
    const queued = (this.queued || []).filter(Boolean);
    this._controls = !!this.querySelector(':scope > [slot="controls"]');
    // Two places for the hint. In the row, beside Send, when it is only helpful (the keys, a token estimate) and the
    // box is wide. On a line of its own when it must be read: the agent is busy, the limit is near or passed.
    const view = hintView({ text, hint, busy: this.busy });
    // The queue and file rows are always in the tree (hidden when empty): morph moves a node to make room for a new
    // sibling, and a moved field loses its focus and caret.
    return html`
      <form class="box" data-submit="onSubmit" data-drag="${this._drag > 0 ? 'true' : 'false'}" data-over="${hint.over ? 'true' : 'false'}" data-controls="${this._controls ? 'true' : 'false'}">
        <ul class="queued" data-key="queued" aria-label="Queued messages" ${queued.length ? '' : 'hidden'}>
          ${queued.map((q, i) => html`<li>
            <span class="caps">Queued ${queued.length > 1 ? i + 1 : ''}</span>
            <span class="truncate" title="${q}">${q}</span>
            <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="unqueue" data-i="${i}" aria-label="Remove queued message: ${q}">${cicon('x', 14)}</button>
          </li>`)}
        </ul>
        <ul class="files" data-key="files" aria-label="Attachments" ${this._files.length ? '' : 'hidden'}>
          ${this._files.map((f) => html`<li data-key="${f.id}">
            <vg-attachment data-id="${f.id}" name="${f.name}" size="${f.size}" type="${f.type}" url="${f.url || ''}"
              status="${f.status}" progress="${f.progress || 0}" error="${f.error || ''}" removable></vg-attachment>
          </li>`)}
        </ul>
        <div class="row" data-key="row">
          <slot name="controls"></slot>
          ${this.noAttach
            ? ''
            : html`<button class="btn btn-ghost btn-icon attach" data-key="attach" type="button" data-click="browse" aria-label="Attach files" title="Attach files">${cicon('clip', 16)}</button>
                <input type="file" id="file" data-key="file" hidden multiple tabindex="-1" accept="${this.accept}" data-change="onFiles">`}
          <div class="field-wrap" data-key="field">
            <label class="sr-only" for="ta">${this.label}</label>
            <textarea id="ta" rows="1" placeholder="${this.placeholder}" enterkeyhint="send" autocomplete="off"
              aria-describedby="hint${this._problems.length ? ' problems' : ''}" aria-autocomplete="list" aria-haspopup="listbox"
              aria-controls="${pop ? 'pop' : ''}" aria-activedescendant="${pop ? `opt-${pop.active}` : ''}"
              aria-invalid="${hint.over ? 'true' : 'false'}"
              data-input="onInput" data-keydown="onKey" data-click="onCaret" data-focusout="onBlur">${text}</textarea>
            ${pop
              ? html`<ul class="pop" id="pop" role="listbox" aria-label="${pop.token.trigger === '/' ? 'Commands' : 'People and records'}">
                  ${pop.items.map((c, i) => html`<li id="opt-${i}" role="option" aria-selected="${i === pop.active ? 'true' : 'false'}" data-click="pick" data-i="${i}">
                    <span class="val mono">${pop.token.trigger}${c.value}</span>
                    <span class="lab truncate">${c.label || c.hint || ''}</span>
                  </li>`)}
                </ul>`
              : ''}
          </div>
          <span class="hint" data-key="hint-row" data-kind="${view.kind}" ${view.place === 'row' ? '' : 'hidden'} aria-hidden="true">${view.place === 'row' ? view.text : ''}</span>
          ${this.busy && canSend
            ? html`<button class="btn queue" data-key="queue" type="submit" aria-label="Add to queue">${cicon('queue', 14)} <span>Queue</span></button>`
            : ''}
          ${this.busy
            ? html`<button class="btn stop" data-key="stop" type="button" data-click="stop" aria-label="Stop the agent">${cicon('stop', 14)} <span>Stop</span></button>`
            : html`<button class="btn btn-primary btn-icon send" data-key="send" type="submit" aria-disabled="${canSend ? 'false' : 'true'}" aria-label="Send message" title="${canSend ? 'Send message' : hint.over ? 'Too long to send' : 'Write a message to send'}">${cicon('send', 16)}</button>`}
        </div>
        <p class="sub" data-key="sub" ${view.place === 'sub' ? '' : 'hidden'}>
          <span class="hint" data-kind="${view.kind}" data-over="${hint.over ? 'true' : 'false'}">${view.place === 'sub' ? view.text : ''}</span>
        </p>
        <span class="sr-only" id="hint" data-key="hint-sr">${view.spoken}</span>
        ${this._problems.length
          ? html`<p class="problem" id="problems" data-key="problems">${cicon('alert', 14)}<span>${this._problems.join(' ')}</span>
              <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="dismissProblems" aria-label="Dismiss this message">${cicon('x', 14)}</button></p>`
          : ''}
        <div class="drop" data-key="drop" aria-hidden="true">Drop files to attach</div>
      </form>
    `;
  }

  updated() {
    const ta = this.$('#ta');
    if (!ta) return;
    if (ta.value !== (this.value || '')) ta.value = this.value || '';
    this._autosize(ta);
    this.$('#pop [aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }

  _autosize(ta) {
    const cs = getComputedStyle(ta);
    const line = parseFloat(cs.lineHeight) || 21;
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const max = line * Math.max(1, this.maxRows) + pad;
    ta.style.height = 'auto';
    const h = Math.min(ta.scrollHeight, max);
    ta.style.height = h + 'px';
    ta.style.overflowY = ta.scrollHeight > max + 1 ? 'auto' : 'hidden';
  }

  /** Put the caret in the field. */
  focus(opts) {
    this.$('#ta')?.focus(opts);
  }

  /** Empty the field and drop the attachments. */
  clear() {
    for (const f of this._files) if (f.url) URL.revokeObjectURL(f.url);
    this._files = [];
    this._problems = [];
    this._pop = null;
    this.value = '';
    this.requestUpdate();
  }

  onInput(e) {
    this._dismissed = null;
    this.value = e.target.value;
    this._updatePop();
  }

  onCaret() { this._updatePop(); }

  onBlur() {
    if (this._pop) { this._pop = null; this.requestUpdate(); }
  }

  _updatePop() {
    const ta = this.$('#ta');
    if (!ta) return;
    const token = (this.commands || []).length ? findTrigger(ta.value, ta.selectionStart) : null;
    const items = token ? filterCommands(this.commands, token.trigger, token.query) : [];
    const had = this._pop;
    if (!token || !items.length || this._dismissed === token.start) this._pop = null;
    else {
      const keep = had && had.token.start === token.start && had.items[had.active];
      const active = keep ? Math.max(0, items.indexOf(keep)) : 0;
      this._pop = { token, items, active };
      if (!had || had.items.length !== items.length) announce(`${items.length} ${items.length === 1 ? 'suggestion' : 'suggestions'}. Use the arrow keys to choose.`);
    }
    if (had || this._pop) this.requestUpdate();
  }

  onKey(e) {
    const pop = this._pop;
    if (pop) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        pop.active = moveActive(pop.active, e.key === 'ArrowDown' ? 1 : -1, pop.items.length);
        this.requestUpdate();
        return;
      }
      if ((e.key === 'Enter' || e.key === 'Tab') && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        this._choose(pop.items[pop.active]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this._dismissed = pop.token.start;
        this._pop = null;
        this.requestUpdate();
        return;
      }
    }
    // Enter sends. Not during IME composition (the Enter that confirms a candidate), not with Shift.
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      this.submit();
    }
  }

  pick(_e, el) {
    const item = this._pop?.items[Number(el.getAttribute('data-i'))];
    if (item) this._choose(item);
  }

  _choose(command) {
    const ta = this.$('#ta');
    const { text, caret } = applyCommand(ta.value, this._pop.token, command);
    this._pop = null;
    ta.value = text;
    this.value = text;
    ta.focus();
    ta.setSelectionRange(caret, caret);
    this.requestUpdate();
    this.emit('vg-command', { command });
  }

  onSubmit(e) {
    e.preventDefault();
    this.submit();
  }

  /** Send what is in the field: vg-submit, or vg-queue while busy. A listener may preventDefault() to keep the text. */
  submit() {
    const text = (this.value || '').trim();
    const hint = lengthHint(this.value || '', this.maxLength);
    if (hint.over) { announce(`Message not sent. ${hint.text}.`, 'assertive'); return false; }
    if (!text && !this._files.length) return false;
    const detail = { text, attachments: this.attachments };
    if (!this.emit(this.busy ? 'vg-queue' : 'vg-submit', detail, { cancelable: true })) return false;
    // The files now belong to the host (their blob URLs are not revoked here).
    this._files = [];
    this._problems = [];
    this._pop = null;
    this.value = '';
    const ta = this.$('#ta');
    if (ta) ta.value = '';
    this.requestUpdate();
    this.focus();
    if (this.busy) announce('Added to the queue');
    return true;
  }

  stop() {
    this.emit('vg-stop');
    this.focus();
  }

  unqueue(_e, el) {
    const index = Number(el.getAttribute('data-i'));
    this.emit('vg-queue-remove', { index, text: (this.queued || [])[index] });
    this.focus();
  }

  browse() {
    this.$('#file')?.click();
  }

  onFiles(e) {
    this.addFiles([...e.target.files]);
    e.target.value = '';
    this.focus();
  }

  /** Attach files after checking type, size and count. Rejections are explained under the field. */
  addFiles(files) {
    const { ok, rejected } = validateFiles(files, {
      accept: this.accept, maxSize: this.maxSize, maxFiles: this.maxFiles, existing: this._files.length,
    });
    const added = ok.map((file) => ({
      id: nextId('att'), file, name: file.name, size: file.size, type: file.type,
      url: /^image\//.test(file.type) && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '',
      status: 'ready', progress: 0, error: '',
    }));
    this._files = this._files.concat(added);
    this._problems = rejected.map((r) => r.reason);
    if (this._problems.length) announce(this._problems.join(' '), 'assertive');
    else if (added.length) announce(`${added.length} ${added.length === 1 ? 'file' : 'files'} attached`);
    if (added.length) this.emit('vg-attach', { attachments: added.map((f) => ({ ...f })) });
    this.requestUpdate();
    return added.map((f) => f.id);
  }

  /** Update one attachment, e.g. { status: 'uploading', progress: 0.4 } or { status: 'error', error: '…' }. */
  updateAttachment(id, patch) {
    const f = this._files.find((x) => x.id === id);
    if (!f) return;
    Object.assign(f, patch);
    this.requestUpdate();
  }

  removeAttachment(id) {
    const f = this._files.find((x) => x.id === id);
    if (!f) return;
    if (f.url) URL.revokeObjectURL(f.url);
    this._files = this._files.filter((x) => x.id !== id);
    this.emit('vg-attachment-remove', { attachment: { ...f } });
    this.requestUpdate();
    announce(`${f.name} removed`);
    this.focus();
  }

  dismissProblems() {
    this._problems = [];
    this.requestUpdate();
    this.focus();
  }
}

define('vg-prompt-input', VgPromptInput);
