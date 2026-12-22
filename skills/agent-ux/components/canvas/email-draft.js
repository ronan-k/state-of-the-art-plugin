// <vg-email-draft> — the classic costly artifact. The agent fills it in, the person corrects it, and the
// send row names the real recipients. Pressing Send never sends: it emits vg-email-send for the host to
// route through an approval. Sent is read-only with the time; a failure keeps the draft.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { parseAddress, isValidEmail, addRecipients, sendLabel, sendBlocker, editedFields, formatBytes } from './email.js';
import { cicon, plural, toMs } from './_util.js';
import './suggest-doc.js';

const FIELDS = ['to', 'cc', 'subject', 'body'];
const NAMES = { to: 'To', cc: 'Cc', subject: 'Subject', body: 'Message' };
const blank = () => ({ to: [], cc: [], subject: '', body: '', attachments: [] });
const copy = (d) => ({
  to: [...(d?.to || [])], cc: [...(d?.cc || [])], subject: d?.subject || '', body: d?.body || '', attachments: [...(d?.attachments || [])],
});

export class VgEmailDraft extends VgElement {
  static props = {
    /** What the agent wrote: { to: [], cc: [], subject, body, attachments: [{ name, size?, href? }] } */
    draft: Object,
    /** The sending address, shown read-only */
    from: String,
    /** The agent's name: "Refund agent" */
    agent: { type: String, default: 'The agent' },
    /** draft | sent | failed */
    status: { type: String, default: 'draft', reflect: true },
    /** When it was sent (ms or ISO string) */
    sentAt: String,
    /** Why sending failed, in plain words */
    error: String,
    /** The agent is still writing the message: the body is read-only, the other fields stay yours */
    busy: { type: Boolean, default: false, reflect: true },
    /** Edits the agent proposes on the message: [{ id, range, replacement, reason, tier? }]. Opens review in place. */
    suggestions: Array,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .mail { background: var(--vg-surface); }
    .rowline {
      display: grid; grid-template-columns: 7ch minmax(0, 1fr) auto; align-items: start; gap: var(--vg-s-2) var(--vg-s-4);
      padding: var(--vg-s-3) var(--vg-s-6); border-bottom: var(--vg-border); min-height: 44px;
    }
    .rowline > .lab { padding-top: 7px; font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .rowline > .val { padding-top: 5px; font-size: var(--vg-text-md); overflow-wrap: anywhere; }
    .mark { display: inline-flex; align-items: center; gap: var(--vg-s-2); padding-top: 3px; font-size: var(--vg-text-xs); color: var(--vg-ink); font-weight: 550; white-space: nowrap; }
    .mark .btn { color: var(--vg-fg-2); }
    .chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2); min-width: 0; }
    .chip {
      display: inline-flex; align-items: center; gap: var(--vg-s-2); max-width: 100%; min-height: var(--vg-control-h-sm);
      padding: 0 var(--vg-s-1) 0 var(--vg-s-4); border: var(--vg-border); border-radius: var(--vg-radius-pill);
      background: var(--vg-surface-2); font-size: var(--vg-text-sm);
    }
    .chip > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .chip[data-invalid] { border-color: var(--vg-fail); background: var(--vg-fail-soft); color: var(--vg-fail); }
    .chip button {
      display: inline-grid; place-items: center; width: 24px; height: 24px; border: 0; border-radius: var(--vg-radius-pill);
      background: transparent; color: var(--vg-fg-3); cursor: pointer;
    }
    .chip i { display: inline-block; width: var(--vg-s-3); }
    .chip button:hover { background: var(--vg-line); color: var(--vg-fg); }
    .chip button:focus-visible { border-radius: var(--vg-radius-pill); }
    .chips input, .subject {
      flex: 1 1 14ch; min-width: 14ch; height: var(--vg-control-h); border: 0; background: transparent; padding: 0 var(--vg-s-2);
      font-size: var(--vg-text-md); border-radius: var(--vg-radius-sm);
    }
    /* The subject wraps instead of being cut: a one-row textarea that grows with its text (Enter adds no line). */
    .subject { display: block; width: 100%; font-weight: 600; padding: var(--vg-s-3) 0; height: auto; min-height: var(--vg-control-h); line-height: var(--vg-leading-tight); font-family: inherit; color: inherit; resize: none; overflow: hidden; field-sizing: content; }
    .chips input:focus-visible, .subject:focus-visible { box-shadow: 0 2px 0 var(--vg-ink); border-radius: 0; }
    .err { grid-column: 2 / -1; display: flex; gap: var(--vg-s-2); align-items: center; font-size: var(--vg-text-xs); color: var(--vg-fail); }
    input::placeholder, textarea::placeholder { color: var(--vg-fg-3); }

    .bodyhead { display: flex; align-items: center; gap: var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-6) 0; min-height: 30px; }
    .bodyhead .lab { font-size: var(--vg-text-xs); color: var(--vg-fg-3); flex: 1; }
    .bodyhead .mark { padding: 0; }
    textarea.body, .sentbody {
      display: block; width: 100%; border: 0; background: transparent; resize: none;
      padding: var(--vg-s-4) var(--vg-s-6) var(--vg-s-7);
      font: var(--vg-text-lg) / calc(var(--vg-leading) + 0.06) var(--vg-canvas-doc-font, var(--vg-font-sans));
      color: var(--vg-fg); white-space: pre-wrap; overflow-wrap: break-word; text-wrap: pretty;
    }
    textarea.body { field-sizing: content; min-height: 9lh; max-width: calc(66ch + var(--vg-s-6) * 2); }
    .sentbody { max-width: calc(66ch + var(--vg-s-6) * 2); }
    textarea.body:focus-visible { box-shadow: inset 2px 0 0 var(--vg-ink); border-radius: 0; }
    textarea.body[readonly] { color: var(--vg-fg-2); cursor: progress; }
    .review { padding: var(--vg-s-3) var(--vg-s-6) var(--vg-s-5); }
    .reviewbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3); margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }

    .files { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); padding: 0 var(--vg-s-6) var(--vg-s-5); }
    .file {
      display: inline-flex; align-items: center; gap: var(--vg-s-3); max-width: 100%; min-height: var(--vg-control-h); padding: 0 var(--vg-s-2) 0 var(--vg-s-4);
      border: var(--vg-border); border-radius: var(--vg-radius); font-size: var(--vg-text-sm); color: var(--vg-fg);
    }
    .file .truncate { max-width: 28ch; min-width: 0; }
    .file .faint { flex: none; white-space: nowrap; }
    .file a { color: inherit; }
    .ledger {
      display: flex; flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-5); padding: var(--vg-s-3) var(--vg-s-6);
      border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-2);
    }
    .ledger b { font-weight: 600; color: var(--vg-fg); }
    .ledger > span { display: inline-flex; align-items: center; gap: var(--vg-s-2); flex-wrap: wrap; }
    .banner { display: flex; gap: var(--vg-s-4); align-items: flex-start; padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); font-size: var(--vg-text-sm); }
    .banner svg { margin-top: 2px; }
    .banner[data-tone="ok"] { background: var(--vg-ok-soft); } .banner[data-tone="ok"] svg { color: var(--vg-ok); }
    .banner[data-tone="fail"] { background: var(--vg-fail-soft); } .banner[data-tone="fail"] svg { color: var(--vg-fail); }
    .banner b { font-weight: 600; }
    .send {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-3) var(--vg-s-5);
      padding: var(--vg-s-5) var(--vg-s-6); border-top: var(--vg-border); background: var(--vg-surface);
      position: sticky; bottom: 0; z-index: 2;   /* the point of no return stays in view while the message scrolls */
    }
    /* What leaves with the message sits in the send bar, so the bar can never cover it. Past two rows the list
       scrolls inside itself, a whole row at a time. */
    .send .files { grid-column: 1 / -1; padding: 0; }
    .send .files[data-many] {
      max-height: calc(var(--vg-control-h) * 2 + var(--vg-s-3)); overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: thin;
    }
    .send .files[data-many] .file { scroll-snap-align: start; }
    .send .count { grid-column: 1 / -1; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .who { font-size: var(--vg-text-sm); overflow-wrap: anywhere; }
    .who b { font-weight: 600; }
    .who[data-blocked] { color: var(--vg-fail); display: flex; gap: var(--vg-s-3); align-items: center; }
    .note { font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .note[data-asked] { color: var(--vg-costly); font-weight: 550; }
    @container (max-width: 480px) {
      .rowline { grid-template-columns: minmax(0, 1fr) auto; padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      /* The label and its "edited by you" mark share the top line, so the value below gets the full width. */
      .rowline > .lab { grid-column: 1; grid-row: 1; padding-top: 0; }
      .rowline > .mark { grid-column: 2; grid-row: 1; padding-top: 0; }
      .rowline > span:empty { display: none; }
      .rowline > .val, .rowline > .chips, .rowline > .subject { grid-column: 1 / -1; grid-row: 2; }
      .err { grid-column: 1 / -1; }
      .send { grid-template-columns: minmax(0, 1fr); }
      .send > .btn { width: 100%; }
      textarea.body, .sentbody { font-size: var(--vg-text-md); padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .bodyhead, .files, .ledger, .send, .banner, .review { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
    }
  `;

  constructor() {
    super();
    this._cur = blank();
    this._touched = new Set();
    this._asked = 0;
    this._review = null;   // { base } while the agent's suggestions are being reviewed
  }

  changed(name, value) {
    if (name === 'draft') {
      // Take the agent's new version field by field, but never over something the person already changed.
      const next = copy(value);
      for (const f of [...FIELDS, 'attachments']) if (!this._touched.has(f)) this._cur[f] = next[f];
    }
    if (name === 'suggestions') this._review = value && value.length ? { base: this._cur.body } : null;
    if (name === 'status') this._asked = 0;
  }

  /** The draft as it stands: { to, cc, subject, body, attachments }. */
  get value() { return copy(this._cur); }
  /** Fields that differ from what the agent wrote. */
  get edited() { return editedFields(copy(this.draft), this._cur); }

  /* ---------- render ---------- */

  render() {
    const c = this._cur, sent = this.status === 'sent', failed = this.status === 'failed';
    const edited = this.edited;
    const blocker = sendBlocker(c);
    const at = toMs(this.sentAt);
    const all = [...c.to, ...c.cc].map((e) => parseAddress(e).address);
    const label = sendLabel(c.to, c.cc);
    const [lead, rest] = label.includes(': ') ? [label.slice(0, label.indexOf(': ') + 1), label.slice(label.indexOf(': ') + 2)] : [label, ''];
    const filled = FIELDS.filter((f) => (Array.isArray(this.draft?.[f]) ? this.draft[f].length : this.draft?.[f]));
    return html`
      <form class="mail" novalidate data-submit="onEmailSubmit" aria-label="Email draft${c.subject ? `: ${c.subject}` : ''}">
        ${sent ? html`
          <p class="banner" data-tone="ok" role="status">${cicon('circle-check', 16)}
            <span><b>Sent${at ? html` at <time class="mono">${formatTime(at)}</time>` : ''}</b> to ${all.join(', ')}. This is the message as it left; it can no longer be edited.</span></p>` : ''}
        ${failed ? html`
          <p class="banner" data-tone="fail" role="alert">${cicon('circle-x', 16)}
            <span><b>Not sent.</b> ${this.error || 'The mail service did not accept the message.'} Your draft is kept exactly as you left it.</span></p>` : ''}
        ${this.from ? html`<div class="rowline"><span class="lab">From</span><span class="val">${this.from}</span><span></span></div>` : ''}
        ${this.renderList('to', sent, edited)}
        ${c.cc.length || !sent ? this.renderList('cc', sent, edited) : ''}
        <div class="rowline">
          <label class="lab" for="subject">Subject</label>
          ${sent ? html`<span class="val"><b>${c.subject || '(no subject)'}</b></span>`
            : html`<textarea class="subject" id="subject" rows="1" data-field="subject" data-input="onEmailInput" data-keydown="onSubjectKey" placeholder="No subject yet" autocomplete="off">${c.subject}</textarea>`}
          ${this.renderMark('subject', edited, sent)}
        </div>
        <div class="bodyhead">
          <label class="lab" for="body">Message${this.busy ? html` · ${this.agent} is writing` : ''}</label>
          ${this.renderMark('body', edited, sent)}
        </div>
        ${sent ? html`<div class="sentbody">${c.body}</div>`
          : this._review ? html`
            <div class="review">
              <vg-suggest-doc compact data-keep id="review" agent="${this.agent}" text="${this._review.base}" suggestions="${JSON.stringify(this.suggestions || [])}"></vg-suggest-doc>
              <p class="reviewbar"><span class="grow">Reviewing ${this.agent}'s suggestions on the message. Decide each one, or go back to typing.</span>
                <button class="btn btn-sm" type="button" data-click="onEmailReviewDone">${cicon('edit', 14)} Back to editing</button></p>
            </div>`
          : html`<textarea class="body" id="body" data-field="body" data-input="onEmailInput" aria-busy="${this.busy ? 'true' : 'false'}" ${this.busy ? html`readonly` : ''}
              placeholder="${this.busy ? '' : 'Write the message'}">${c.body}</textarea>`}
        ${sent ? this.renderFiles(sent) : ''}
        <p class="ledger">
          ${filled.length ? html`<span>${this.agent} filled in <b>${filled.map((f) => NAMES[f]).join(', ')}</b></span>` : html`<span>${this.agent} has not filled in anything yet</span>`}
          ${edited.length ? html`<span>${cicon('edit', 12)} Edited by you: <b>${edited.map((f) => NAMES[f]).join(', ')}</b></span>` : filled.length ? html`<span>Nothing changed by you</span>` : ''}
        </p>
        ${sent ? '' : html`
          <div class="send">
            ${this.renderFiles(sent)}
            <div>
              ${blocker ? html`<p class="who" data-blocked id="who">${cicon('alert', 14)} ${blocker}</p>`
                : html`<p class="who" id="who"><b>${lead}</b> ${rest}</p>`}
              <p class="note" ${this._asked ? html`data-asked` : ''} id="note">${this._asked
                ? html`Send requested at <span class="mono">${formatTime(this._asked)}</span>. Nothing has left yet: it waits for approval.`
                : this.busy ? `${this.agent} is still writing. You can send when it finishes.`
                : 'Sent emails cannot be recalled. You will be asked to approve before anything leaves.'}</p>
            </div>
            <button class="btn btn-primary" type="submit" aria-describedby="who note" ${blocker || this.busy ? html`aria-disabled="true"` : ''}>
              ${cicon('mail', 14)} ${failed ? 'Try again…' : 'Send…'}
            </button>
          </div>`}
      </form>
    `;
  }

  renderFiles(sent) {
    const files = this._cur.attachments, many = !sent && files.length > 2;
    if (!files.length) return '';
    return html`
      ${many ? html`<p class="count" aria-hidden="true">${plural(files.length, 'attachment')}</p>` : ''}
      <ul class="files" ${many ? html`data-many` : ''} aria-label="${plural(files.length, 'attachment')}">
        ${files.map((f, i) => html`
          <li class="file" data-key="f-${f.name}">${cicon('clip', 14)}
            ${f.href ? html`<a class="truncate" href="${f.href}" title="${f.name}">${f.name}</a>` : html`<span class="truncate" title="${f.name}">${f.name}</span>`}
            ${f.size != null ? html`<span class="faint mono">${formatBytes(f.size)}</span>` : ''}
            ${sent ? html`<span></span>` : html`<button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="onEmailFileRemove" data-i="${i}" aria-label="Remove attachment ${f.name}">${cicon('x', 14)}</button>`}
          </li>`)}
      </ul>`;
  }

  renderMark(field, edited, sent) {
    if (!edited.includes(field)) return html`<span></span>`;
    return html`<span class="mark">${cicon('edit', 12)} edited by you
      ${sent ? '' : html`<button class="btn btn-ghost btn-sm" type="button" data-click="onEmailRestore" data-field="${field}" aria-label="Restore ${this.agent}'s ${NAMES[field].toLowerCase()}">Restore</button>`}</span>`;
  }

  renderList(field, sent, edited) {
    const list = this._cur[field];
    const bad = list.filter((e) => !isValidEmail(parseAddress(e).address));
    return html`
      <div class="rowline" data-key="row-${field}">
        <label class="lab" for="in-${field}">${NAMES[field]}</label>
        <ul class="chips" data-click="onEmailChipsClick" data-field="${field}">
          ${list.map((entry, i) => {
            const { name, address } = parseAddress(entry);
            const ok = isValidEmail(address);
            return html`
              <li class="chip" data-key="${field}-${entry}" ${ok ? '' : html`data-invalid`} title="${name ? `${name} <${address}>` : address}">
                ${ok ? '' : cicon('alert', 12)}<span>${address || entry}</span>${ok ? '' : html`<span class="sr-only">, not a valid address</span>`}
                ${sent ? html`<i></i>` : html`<button type="button" data-click="onEmailChipRemove" data-field="${field}" data-i="${i}" aria-label="Remove ${address || entry}">${cicon('x', 12)}</button>`}
              </li>`;
          })}
          ${sent ? '' : html`<li class="grow"><input id="in-${field}" data-field="${field}" data-keydown="onEmailChipKey" data-focusout="onEmailChipCommit" data-keep
            autocomplete="off" inputmode="email" aria-describedby="err-${field}" placeholder="${list.length ? '' : field === 'to' ? 'Add a recipient' : 'Add someone in copy'}"></li>`}
        </ul>
        ${this.renderMark(field, edited, sent)}
        ${bad.length ? html`<p class="err" id="err-${field}">${cicon('alert', 12)} ${bad.length === 1 ? `“${parseAddress(bad[0]).address || bad[0]}” is not a valid address. Fix or remove it.` : `${bad.length} addresses are not valid. Fix or remove them.`}</p>`
          : html`<p class="err" id="err-${field}" hidden></p>`}
      </div>
    `;
  }

  /* ---------- behaviour ---------- */

  touch(field) {
    this._touched.add(field);
    this._asked = 0;
    this.emit('vg-email-change', { draft: this.value, field, edited: this.edited });
    this.requestUpdate();
  }

  onEmailInput(_e, el) {
    if (this.busy && el.dataset.field === 'body') return;
    if (el.dataset.field === 'subject') {
      // A subject is one line, even pasted: line breaks become spaces.
      if (/[\r\n]/.test(el.value)) el.value = el.value.replace(/[\r\n]+/g, ' ');
      this._fitSubject(el);
    }
    this._cur[el.dataset.field] = el.value;
    this.touch(el.dataset.field);
  }

  /** Enter in the subject neither adds a line nor sends. */
  onSubjectKey(e) { if (e.key === 'Enter') e.preventDefault(); }

  /** Grow the subject with its text where CSS field-sizing is missing. */
  _fitSubject(t = this.$('.subject')) {
    if (!t || CSS.supports?.('field-sizing', 'content')) return;
    t.style.height = 'auto';
    t.style.height = t.scrollHeight + 'px';
  }

  onEmailChipsClick(e, el) { if (e.target === el) this.$(`#in-${el.dataset.field}`)?.focus(); }

  onEmailChipKey(e, el) {
    const field = el.dataset.field;
    if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
      if (el.value.trim() || e.key !== 'Enter') e.preventDefault();
      this.commitChips(field, el);
    } else if (e.key === 'Backspace' && !el.value && this._cur[field].length) {
      const gone = this._cur[field][this._cur[field].length - 1];
      this._cur[field] = this._cur[field].slice(0, -1);
      announce(`Removed ${parseAddress(gone).address || gone}`);
      this.touch(field);
    }
  }
  onEmailChipCommit(_e, el) { this.commitChips(el.dataset.field, el); }

  commitChips(field, el) {
    if (!el.value.trim()) return;
    const before = this._cur[field].length;
    this._cur[field] = addRecipients(this._cur[field], el.value);
    el.value = '';
    const added = this._cur[field].slice(before);
    const bad = added.filter((e) => !isValidEmail(parseAddress(e).address));
    announce(!added.length ? 'Already in the list' : bad.length ? `${bad[0]} is not a valid address` : `Added ${added.map((e) => parseAddress(e).address).join(', ')}`);
    this.touch(field);
  }

  onEmailChipRemove(_e, el) {
    const field = el.dataset.field, i = Number(el.dataset.i);
    const gone = this._cur[field][i];
    this._cur[field] = this._cur[field].filter((_, j) => j !== i);
    announce(`Removed ${parseAddress(gone).address || gone}`);
    this.touch(field);
    this.update();
    this.$(`#in-${field}`)?.focus();
  }

  onEmailFileRemove(_e, el) {
    const i = Number(el.dataset.i), gone = this._cur.attachments[i];
    this._cur.attachments = this._cur.attachments.filter((_, j) => j !== i);
    announce(`Removed attachment ${gone?.name}`);
    this.touch('attachments');
  }

  onEmailRestore(_e, el) {
    const field = el.dataset.field;
    this._cur[field] = copy(this.draft)[field];
    this._touched.delete(field);
    if (field === 'body') this._review = null;
    announce(`${NAMES[field]} restored to ${this.agent}'s version`);
    this.emit('vg-email-change', { draft: this.value, field, edited: this.edited });
    this._asked = 0;
    this.update();
    (this.$(`#${field}`) || this.$(`#in-${field}`))?.focus();
  }

  onEmailReviewDone() {
    this._review = null;
    this.update();
    this.$('#body')?.focus();
  }

  updated() { this._fitSubject(); }

  connected() {
    if (this._wired) return;
    this._wired = true;
    // The review inside the message reports the text after each decision.
    this.shadowRoot.addEventListener('vg-doc-change', (e) => {
      if (e.target?.id !== 'review') return;
      this._cur.body = e.detail.text;
      this.touch('body');
    });
  }

  /** Drop the person's changes and go back to the agent's draft. */
  reset() {
    this._touched.clear();
    this._cur = copy(this.draft);
    this._review = null; this._asked = 0;
    this.requestUpdate();
  }

  /** Change a field as the person would: edit('subject', 'Refund for your kettle'). Marks it "edited by you". */
  edit(field, value) {
    if (!(field in this._cur)) return;
    this._cur[field] = Array.isArray(this._cur[field]) ? [...(value || [])] : String(value ?? '');
    if (field === 'body') this._review = null;
    this.touch(field);
  }

  /** Replace the message text from outside (an inline "Shorten" the user accepted, for example). Counts as the user's edit. */
  setBody(text) {
    this._cur.body = String(text ?? '');
    this._review = null;
    this.touch('body');
  }

  onEmailSubmit(e) {
    e.preventDefault();
    const c = this._cur;
    const blocker = sendBlocker(c);
    if (this.busy) { announce(`${this.agent} is still writing. You can send when it finishes.`); return; }
    if (blocker) {
      announce(blocker, 'assertive');
      const bad = ['to', 'cc'].find((f) => c[f].some((x) => !isValidEmail(parseAddress(x).address)));
      (this.$(`#in-${bad || 'to'}`) && (bad || !c.to.length) ? this.$(`#in-${bad || 'to'}`) : this.$('#body'))?.focus();
      return;
    }
    const detail = {
      ...this.value, from: this.from, edited: this.edited,
      recipients: [...c.to, ...c.cc].map((x) => parseAddress(x).address),
      summary: sendLabel(c.to, c.cc), tier: 'costly', retry: this.status === 'failed',
    };
    // Nothing is sent here. The host routes this through its approval and sets status="sent" or "failed".
    if (this.emit('vg-email-send', detail, { cancelable: true })) {
      this._asked = Date.now();
      this.requestUpdate();
      announce('Send requested. Nothing has left yet: it waits for approval.');
    }
  }
}

define('vg-email-draft', VgEmailDraft);
