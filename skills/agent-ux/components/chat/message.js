// <vg-message> — one turn in a thread. Agent text sits plain on the page; a user turn is a quiet
// inset block; a system note is one muted line. No bubbles, no tails.
// Actions (copy, retry, rating, versions, edit) take no line of their own: they sit in the gap under the
// message (24px, which vg-thread leaves) and show on hover or focus; always on a touch screen, on the
// last message, and when they carry a state (a rating, several versions, "Copied").
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { cicon } from './_icons.js';
import { copyText, toTime } from './_util.js';

const AUTHORS = { user: 'You', agent: 'Agent', system: 'System' };

export class VgMessage extends VgElement {
  static props = {
    /** user | agent | system */
    role: { type: String, default: 'agent', reflect: true },
    /** Name shown above the message. Defaults to "You" or "Agent". */
    author: String,
    /** When it was sent (ms or ISO string) */
    at: String,
    /** streaming | done | stopped | failed */
    status: { type: String, default: 'done', reflect: true },
    /** Plain source of the message: used by Copy and Edit, and shown when nothing is slotted */
    text: String,
    /** Why it failed, shown with Retry when status is "failed" */
    error: String,
    /** User messages only: offer Edit */
    editable: Boolean,
    /** Mark the message as edited */
    edited: { type: Boolean, reflect: true },
    /** good | bad | "" : the reader's rating of an agent message */
    feedback: { type: String, reflect: true },
    /** Which version of this reply is shown (1-based) */
    branch: { type: Number, default: 1 },
    /** How many versions exist. Above 1 shows the "2 / 3" navigation. */
    branches: { type: Number, default: 1 },
    /** Footer actions of an agent message, space separated: copy retry feedback */
    actions: { type: String, default: 'copy retry feedback' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .msg { display: block; position: relative; }
    .head { display: flex; align-items: baseline; gap: var(--vg-s-4); margin-bottom: var(--vg-s-3); min-height: 18px; }
    .who { font-size: var(--vg-text-sm); font-weight: 650; display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    /* The agent's mark: the one place its colour appears in a message. */
    .mark { width: 8px; height: 8px; border-radius: var(--vg-radius-sm); background: var(--vg-ink); flex: none; }
    .when, .tag { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .body { min-width: 0; }
    /* A link the page puts straight in a slot. Deeper links belong to the page: see the README. */
    ::slotted(a) { color: var(--vg-ink); text-underline-offset: 2px; }
    ::slotted(vg-reasoning) { display: block; margin-bottom: var(--vg-s-4); }

    /* User turn: an inset block on the well colour. */
    .inset {
      width: fit-content; max-width: min(100%, 64ch);
      padding: var(--vg-s-4) var(--vg-s-5); border-radius: var(--vg-radius);
      background: var(--vg-surface-2); border: var(--vg-border);
    }
    /* Rich content (vg-markdown) is a size container with no intrinsic width: give it the full measure. */
    .inset[data-rich="true"] { width: auto; }
    .inset .body { white-space: pre-wrap; overflow-wrap: anywhere; line-height: calc(var(--vg-leading) + 0.05); }

    .sources { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-5); margin-top: var(--vg-s-5); }
    .sources slot::slotted(:not(a)) { flex: 1 1 100%; min-width: 0; }
    .sources:not([data-has]) { display: none; }

    .note { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); margin-top: var(--vg-s-5); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    /* Failed: the same strip as a failed receipt (agent/receipt.js): neutral frame, the outcome on the left edge. */
    .note[data-kind="failed"] {
      position: relative; padding: var(--vg-s-4) var(--vg-s-5) var(--vg-s-4) var(--vg-s-6);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); color: var(--vg-fg);
    }
    .note[data-kind="failed"]::before {
      content: ""; position: absolute; left: -1px; top: -1px; bottom: -1px; width: 4px;
      border-radius: var(--vg-radius) 0 0 var(--vg-radius); background: var(--vg-fail);
    }
    .note[data-kind="failed"] > svg { color: var(--vg-fail); }
    .note[data-kind="failed"] .why b { font-weight: 600; color: var(--vg-fail); }
    .note .why { flex: 1 1 18ch; min-width: 0; }

    /* Out of the flow, in the gap below: showing or hiding it moves nothing. */
    footer {
      position: absolute; top: 100%; left: calc(var(--vg-s-2) * -1); z-index: 1; height: 24px;
      display: flex; align-items: center; gap: var(--vg-s-2); color: var(--vg-fg-2);
      opacity: 0; transition: opacity var(--vg-dur-1) var(--vg-ease-out);
    }
    :host(:hover) footer, :host(:focus-within) footer, :host(:last-of-type) footer, footer[data-pin="true"] { opacity: 1; }
    @media (hover: none) { footer { opacity: 1; } }
    /* 24px targets whatever the pack's control height is: the gap they live in is 24px. */
    footer .btn { height: 24px; min-width: 24px; padding: 0 var(--vg-s-2); }
    footer .btn-icon { width: 24px; padding: 0; }
    footer .btn-ghost { color: var(--vg-fg-2); }
    footer .btn-ghost:hover { color: var(--vg-fg); }
    footer .btn[aria-pressed="true"] { color: var(--vg-ink); background: var(--vg-ink-soft); }
    footer .btn[aria-disabled="true"] { opacity: 1; color: var(--vg-line-strong); cursor: default; }
    footer .btn[aria-disabled="true"]:hover { background: transparent; color: var(--vg-line-strong); }
    .sep { width: 1px; height: 14px; background: var(--vg-line); margin: 0 var(--vg-s-2); }
    .branches { display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    .branches .of { font-size: var(--vg-text-xs); color: var(--vg-fg-2); min-width: 5ch; text-align: center; }
    .swap { display: inline-grid; }
    .swap > * { grid-area: 1 / 1; transition: opacity var(--vg-dur-1) var(--vg-ease-out); }
    [data-done="false"] .yes, [data-done="true"] .no { opacity: 0; }
    [data-done="true"] { color: var(--vg-ok); }

    .caret {
      display: inline-block; width: 3px; height: 1.05em; vertical-align: -0.18em; border-radius: 1px; background: var(--vg-ink);
      animation: caret calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate;
    }
    @keyframes caret { from { opacity: 1; } to { opacity: 0.2; } }
    @media (prefers-reduced-motion: reduce) { .caret { animation: none; } }

    form { display: grid; gap: var(--vg-s-4); max-width: 64ch; }
    form textarea { min-height: 72px; font-size: var(--vg-text-md); }
    form .row { gap: var(--vg-s-3); flex-wrap: wrap; }
    .keys { font-size: var(--vg-text-xs); color: var(--vg-fg-3); margin-left: auto; }

    .sys { display: flex; align-items: baseline; gap: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-fg-2); padding: var(--vg-s-3) 0; border-top: var(--vg-border); border-bottom: var(--vg-border); }
    .sys svg { align-self: center; color: var(--vg-fg-3); }
    .sys .body { flex: 1 1 auto; }

    @container (max-width: 360px) { .keys { display: none; } }
  `;

  connected() {
    this.shadowRoot.addEventListener('slotchange', (e) => {
      if (e.target.name === 'sources') {
        this.$('.sources')?.toggleAttribute('data-has', e.target.assignedNodes().length > 0);
        return;
      }
      const hasMd = e.target.assignedElements().some((n) => n.localName === 'vg-markdown');
      if (hasMd !== this._hasMd) { this._hasMd = hasMd; this.requestUpdate(); }
    });
  }
  disconnected() {
    clearTimeout(this._copied);
  }

  /** The message as plain text: the `text` prop, else what is slotted. */
  get plainText() {
    if (this.text) return this.text;
    return [...this.childNodes].filter((n) => !n.slot).map((n) => (typeof n.text === 'string' && n.text ? n.text : n.textContent)).join('').trim();
  }

  render() {
    const role = AUTHORS[this.role] ? this.role : 'agent';
    const who = this.author || AUTHORS[role];
    const t = toTime(this.at);
    const time = t ? formatTime(t) : '';
    if (role === 'system') {
      return html`
        <div class="sys" role="note">
          ${cicon('info', 14)}
          <div class="body"><slot>${this.text}</slot></div>
          ${time ? html`<time class="when mono">${time}</time>` : ''}
        </div>`;
    }
    const head = html`
      <header class="head">
        <span class="who">${role === 'agent' ? html`<span class="mark" aria-hidden="true"></span>` : ''}${who}</span>
        ${time ? html`<time class="when mono">${time}</time>` : ''}
        ${this.edited ? html`<span class="tag">Edited</span>` : ''}
      </header>`;
    return role === 'user' ? this.renderUser(head, who, time) : this.renderAgent(head, who, time);
  }

  renderUser(head, who, time) {
    if (this._editing) {
      return html`
        <article class="msg" aria-label="${who}${time ? `, ${time}` : ''}, editing">
          ${head}
          <form data-submit="saveEdit" data-keydown="editKey">
            <label class="sr-only" for="edit">Edit your message</label>
            <textarea id="edit" class="field" rows="3" data-input="editInput">${this._draft}</textarea>
            <div class="row">
              <button class="btn btn-primary btn-sm" type="submit">Save and resend</button>
              <button class="btn btn-ghost btn-sm" type="button" data-click="cancelEdit">Cancel</button>
              <span class="keys">Esc cancels</span>
            </div>
          </form>
        </article>`;
    }
    return html`
      <article class="msg" aria-label="${who}${time ? `, ${time}` : ''}">
        ${head}
        <div class="inset" data-rich="${this._hasMd ? 'true' : 'false'}"><div class="body"><slot>${this.text}</slot></div></div>
        ${this.editable
          ? html`<footer><button class="btn btn-ghost btn-sm edit" type="button" data-click="startEdit">${cicon('edit', 14)} Edit</button></footer>`
          : ''}
      </article>`;
  }

  renderAgent(head, who, time) {
    const st = this.status;
    const has = (a) => this.actions.split(/\s+/).includes(a);
    const settled = st !== 'streaming';
    const many = this.branches > 1;
    const b = Math.min(Math.max(1, this.branch), Math.max(1, this.branches));
    const copied = !!this._done;
    const showFooter = settled && (has('copy') || has('retry') || has('feedback') || many);
    return html`
      <article class="msg" aria-label="${who}${time ? `, ${time}` : ''}" aria-busy="${settled ? 'false' : 'true'}">
        ${head}
        <div class="body">
          <slot>${this.text}</slot>
          ${st === 'streaming' && !this._hasMd ? html`<span class="caret" aria-hidden="true"></span>` : ''}
        </div>
        <div class="sources"><slot name="sources"></slot></div>
        ${st === 'stopped' ? html`<p class="note" data-kind="stopped">${cicon('stop', 14)} Stopped by you</p>` : ''}
        ${st === 'failed'
          ? html`<div class="note" data-kind="failed">
              ${cicon('alert', 16)}
              <span class="why"><b>This reply did not finish.</b> ${this.error || 'The connection to the agent was lost.'}</span>
              <button class="btn btn-sm" type="button" data-click="retry">${cicon('refresh', 14)} Retry</button>
            </div>`
          : ''}
        ${showFooter
          ? html`<footer data-pin="${this.feedback || many || copied ? 'true' : 'false'}">
              ${has('copy')
                ? html`<button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="copy" data-done="${copied ? 'true' : 'false'}" aria-label="${copied ? 'Copied' : 'Copy message'}" title="Copy message">
                    <span class="swap"><span class="no">${cicon('copy', 16)}</span><span class="yes">${cicon('check', 16)}</span></span>
                  </button>`
                : ''}
              ${has('retry') && st !== 'failed'
                ? html`<button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="retry" aria-label="Retry this reply" title="Retry this reply">${cicon('refresh', 16)}</button>`
                : ''}
              ${has('feedback')
                ? html`<button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="rate" data-value="good" aria-pressed="${this.feedback === 'good' ? 'true' : 'false'}" aria-label="Good reply" title="Good reply">${cicon('thumbup', 16)}</button>
                    <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="rate" data-value="bad" aria-pressed="${this.feedback === 'bad' ? 'true' : 'false'}" aria-label="Bad reply" title="Bad reply">${cicon('thumbdown', 16)}</button>`
                : ''}
              ${many
                ? html`<span class="sep" aria-hidden="true"></span>
                    <span class="branches" role="group" aria-label="Versions of this reply">
                      <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="step" data-by="-1" aria-disabled="${b <= 1 ? 'true' : 'false'}" aria-label="Previous version">${cicon('chevron-left', 14)}</button>
                      <span class="of num"><span class="sr-only">Version ${b} of ${this.branches}</span><span aria-hidden="true">${b} / ${this.branches}</span></span>
                      <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="step" data-by="1" aria-disabled="${b >= this.branches ? 'true' : 'false'}" aria-label="Next version">${cicon('chevron-right', 14)}</button>
                    </span>`
                : ''}
            </footer>`
          : ''}
      </article>`;
  }

  async copy() {
    const text = this.plainText;
    if (!this.emit('vg-copy', { text }, { cancelable: true })) return;
    const ok = await copyText(text);
    announce(ok ? 'Message copied' : 'Copy failed. Select the text and copy it by hand.');
    if (!ok) return;
    this._done = true;
    this.requestUpdate();
    clearTimeout(this._copied);
    this._copied = setTimeout(() => { this._done = false; this.requestUpdate(); }, 1600);
  }

  retry() {
    this.emit('vg-retry', { text: this.plainText });
  }

  rate(_e, el) {
    const value = el.getAttribute('data-value');
    const next = this.feedback === value ? '' : value;
    if (!this.emit('vg-feedback', { value: next || null }, { cancelable: true })) return;
    this.feedback = next;
    announce(next === 'good' ? 'Marked as a good reply' : next === 'bad' ? 'Marked as a bad reply' : 'Rating removed');
  }

  step(_e, el) {
    const next = this.branch + Number(el.getAttribute('data-by'));
    if (next < 1 || next > this.branches) return;
    // The host swaps the content; preventDefault() keeps the current version (e.g. it failed to load).
    if (!this.emit('vg-branch-change', { branch: next, branches: this.branches }, { cancelable: true })) return;
    this.branch = next;
    announce(`Version ${next} of ${this.branches}`);
  }

  startEdit() {
    this._draft = this.plainText;
    this._editing = true;
    this.requestUpdate();
    queueMicrotask(() => queueMicrotask(() => {
      const ta = this.$('#edit');
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }));
  }

  editInput(e) { this._draft = e.target.value; }

  editKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.cancelEdit(); }
    else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.isComposing) { e.preventDefault(); this.saveEdit(); }
  }

  cancelEdit() {
    this._editing = false;
    this.requestUpdate();
    this._refocusEdit();
  }

  saveEdit(e) {
    e?.preventDefault?.();
    const text = String(this._draft || '').trim();
    const previous = this.plainText;
    if (!text) return;
    if (text === previous) return this.cancelEdit();
    // The host resends from here; preventDefault() leaves the message as it was.
    if (!this.emit('vg-message-edit', { text, previous }, { cancelable: true })) return;
    for (const n of [...this.childNodes]) if (!n.slot) n.remove();
    this.text = text;
    this.edited = true;
    this._editing = false;
    this.requestUpdate();
    this._refocusEdit();
    announce('Message updated and sent again');
  }

  _refocusEdit() {
    queueMicrotask(() => queueMicrotask(() => this.$('.edit')?.focus()));
  }
}

define('vg-message', VgMessage);
