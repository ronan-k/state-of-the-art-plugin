// <vg-suggest-doc> — a document with the agent's proposed edits shown in place, like tracked changes:
// removed words struck through, proposed words marked, each one decided on its own or all at once, with undo.
// The text and its ranges are kept by canvas/suggestions.js; this file only draws them.
import { VgElement, define, html, css, announce } from '../core/element.js';
import * as S from './suggestions.js';
import { cicon, changeStyles, isTyping, plural } from './_util.js';

// What an edit to a text risks, in the words of someone reviewing a letter. Keys are the shared Tier names.
export const EDIT_TIERS = {
  read: { label: 'Formatting', hint: 'Spacing or punctuation only' },
  write: { label: 'Wording', hint: 'Says the same thing differently' },
  costly: { label: 'Changes a fact', hint: 'An amount, a date, a name or a promise' },
};

const clip = (s, n = 34) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

function describe(s) {
  const was = s.original, now = s.status === 'accepted' ? s.applied : s.replacement;
  if (!was) return `insert “${clip(now, 80)}”`;
  if (!now) return `remove “${clip(was, 80)}”`;
  return `replace “${clip(was, 80)}” with “${clip(now, 80)}”`;
}

export class VgSuggestDoc extends VgElement {
  static props = {
    /** The document: plain text, paragraphs separated by a blank line */
    text: String,
    /** [{ id, range: { start, end }, replacement, reason, tier?, status? }] over `text` */
    suggestions: Array,
    /** Who proposes: used in labels ("Refund agent suggests") */
    agent: { type: String, default: 'The agent' },
    /** "Accept all" also takes the suggestions that change a fact. Off: those wait to be read one by one. */
    bulkAll: { type: Boolean, default: false },
    /** The agent is still writing: suggestions cannot be decided yet */
    busy: { type: Boolean, default: false, reflect: true },
    /** No side rail (inside a narrow host such as an email draft) */
    compact: { type: Boolean, default: false, reflect: true },
  };

  static styles = [changeStyles, css`
    :host { display: block; container-type: inline-size; }
    .sd { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); }
    .tool {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4);
      padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border);
    }
    .count { font-size: var(--vg-text-sm); color: var(--vg-fg-2); margin-right: var(--vg-s-3); }
    .count strong { color: var(--vg-fg); font-weight: 600; font-variant-numeric: tabular-nums; }
    .count:focus-visible { box-shadow: var(--vg-focus); }
    .count .writing { color: var(--vg-ink); font-weight: 500; }
    .bulk { display: flex; gap: var(--vg-s-3); margin-left: auto; }
    .undo {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-5);
      padding: var(--vg-s-3) var(--vg-s-5); border-bottom: var(--vg-border); background: var(--vg-surface-2);
      font-size: var(--vg-text-sm);
      animation: in var(--vg-dur-2) var(--vg-ease-out);
    }
    .undo .grow { min-width: 12ch; }
    @keyframes in { from { opacity: 0; transform: translateY(-4px); } }
    .cols { display: grid; grid-template-columns: minmax(0, 1fr) 272px; }
    :host([compact]) .cols { grid-template-columns: minmax(0, 1fr); }
    :host([compact]) .rail { display: none; }

    /* The page: set like a letter, not like a form */
    .page {
      position: relative; padding: var(--vg-s-8) clamp(var(--vg-s-6), 7cqw, var(--vg-s-9)) var(--vg-s-9);
      font: var(--vg-text-lg) / calc(var(--vg-leading) + 0.14) var(--vg-canvas-doc-font, var(--vg-font-sans));
      color: var(--vg-fg); text-wrap: pretty; font-kerning: normal; hanging-punctuation: first;
    }
    :host([compact]) .page { padding: var(--vg-s-6) var(--vg-s-6) var(--vg-s-7); font-size: var(--vg-text-md); }
    .page p { max-width: 66ch; white-space: pre-wrap; overflow-wrap: break-word; }
    .page p + p { margin-top: 0.95em; }
    .page .empty { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
    /* Marks on the page are quiet, like a pencil on a proof: a strike, an underline. They darken under the pointer. */
    .sg { cursor: pointer; border-radius: var(--vg-radius-sm); -webkit-box-decoration-break: clone; box-decoration-break: clone; }
    .page del { background: none; color: var(--vg-fg-3); padding: 0; }
    .page ins { background: var(--vg-ok-soft); box-shadow: inset 0 -1px 0 var(--vg-ok); }
    .sg:hover ins, .sg[data-open] ins { background: color-mix(in srgb, var(--vg-ok) 24%, transparent); }
    .sg:hover del, .sg[data-open] del { background: var(--vg-fail-soft); color: var(--vg-fg-2); }
    .sg:focus-visible { box-shadow: 0 0 0 2px var(--vg-surface), 0 0 0 4px var(--vg-ink); }
    .sg del + ins { margin-left: 0.2em; }
    .sg .cf { display: inline-block; vertical-align: -1px; margin-right: 2px; color: var(--vg-warn); }
    .sg .cf svg { display: inline; }
    .ap { text-decoration: underline dotted var(--vg-line-strong); text-underline-offset: 4px; }
    .ap[data-edited] { text-decoration-color: var(--vg-ink); }
    :host([busy]) .sg { cursor: progress; }

    /* The card under the suggestion in focus */
    .card {
      position: absolute; z-index: 5; width: min(340px, calc(100% - var(--vg-s-5) * 2)); left: var(--vg-s-5); top: 0;
      padding: var(--vg-s-5); border-radius: var(--vg-radius); background: var(--vg-surface); box-shadow: var(--vg-shadow-pop);
      font: var(--vg-text-sm) / var(--vg-leading) var(--vg-font-sans); text-wrap: wrap;
      animation: pop var(--vg-dur-1) var(--vg-ease-out);
    }
    @keyframes pop { from { opacity: 0; transform: translateY(-3px); } }
    .card .top { display: flex; align-items: center; gap: var(--vg-s-3); margin-bottom: var(--vg-s-3); }
    .card .why { color: var(--vg-fg); }
    .card .why .caps { display: block; margin-bottom: var(--vg-s-1); }
    .card .warn { display: flex; gap: var(--vg-s-3); margin-top: var(--vg-s-3); color: var(--vg-warn); font-size: var(--vg-text-xs); }
    .card .warn svg { margin-top: 2px; }
    .card .acts { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); margin-top: var(--vg-s-5); }
    .card label { display: block; margin: var(--vg-s-4) 0 var(--vg-s-2); font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); }
    .card textarea { min-height: 64px; font-size: var(--vg-text-md); }

    /* The rail: every suggestion, its risk and what became of it */
    .rail { border-left: var(--vg-border); min-width: 0; position: relative; min-height: 260px; }
    .rail h3 { padding: var(--vg-s-5) var(--vg-s-5) var(--vg-s-3); }
    /* The list takes the height of the page beside it and scrolls inside: 200 suggestions do not stretch the document */
    .rail ol { position: absolute; inset: 40px 0 0 0; overflow: auto; }
    .norail { padding: 0 var(--vg-s-5); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .rail li { padding: var(--vg-s-3) var(--vg-s-4) var(--vg-s-3) var(--vg-s-5); border-top: var(--vg-border); }
    .rail li[data-open] { background: var(--vg-surface-2); }
    .go {
      display: grid; grid-template-columns: 2.4ch minmax(0, 1fr); gap: var(--vg-s-2); width: 100%; padding: var(--vg-s-1) 0;
      border: 0; background: none; text-align: left; cursor: pointer; font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight);
    }
    .go .no { color: var(--vg-fg-3); font: var(--vg-text-xs) / var(--vg-leading) var(--vg-font-mono); }
    .go .ex { overflow-wrap: anywhere; }
    .go:hover .ex { color: var(--vg-ink); }
    .rail li:not([data-status="pending"]) .ex { color: var(--vg-fg-2); }
    .rail li[data-status="rejected"] .ex ins { text-decoration: line-through; background: none; box-shadow: none; color: var(--vg-fg-3); }
    .rail li[data-status="rejected"] .ex del { text-decoration: none; background: none; color: var(--vg-fg-2); }
    .meta { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-3); margin: var(--vg-s-1) 0 0 calc(2.4ch + var(--vg-s-2)); font-size: var(--vg-text-xs); color: var(--vg-fg-3); min-height: var(--vg-control-h-sm); }
    .meta .tags { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-1) var(--vg-s-4); }
    .meta .st { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 550; }
    .meta .st[data-s="accepted"] { color: var(--vg-ok); }
    .meta .st[data-s="conflict"] { color: var(--vg-warn); }
    .meta .rowacts { display: flex; gap: var(--vg-s-2); }
    .keys { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-3) var(--vg-s-5); border-top: var(--vg-border); font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    :host([compact]) .keys { display: none; }

    @container (max-width: 700px) {
      .cols { grid-template-columns: minmax(0, 1fr); }
      .rail { border-left: 0; border-top: var(--vg-border); min-height: 0; }
      .rail ol { position: static; max-height: 300px; }
      .page { padding: var(--vg-s-7) var(--vg-s-6) var(--vg-s-8); font-size: var(--vg-text-md); }
      .bulk { margin-left: 0; }
    }
    @media (prefers-reduced-motion: reduce) { .undo, .card { animation: none; } }
  `];

  constructor() {
    super();
    this._doc = S.createDoc('', []);
    this._open = null;       // id of the suggestion whose card is shown
    this._editing = false;
    this._note = null;       // inline undo bar: { text }
    this.shadowRoot.addEventListener('focusin', (e) => {
      const sg = e.target.closest?.('.sg');
      if (sg && this._open !== sg.dataset.id) this.openCard(sg.dataset.id);
    });
  }

  changed(name) {
    if (name === 'text' || name === 'suggestions') {
      this._doc = S.createDoc(this.text, this.suggestions);
      this._open = null; this._editing = false; this._note = null;
    }
  }

  /** The text as it stands, with the accepted suggestions applied. */
  get value() { return this._doc.text; }
  /** The model state (see canvas/suggestions.js). */
  get state() { return this._doc; }

  /* ---------- render ---------- */

  render() {
    const doc = this._doc, c = S.counts(doc), fight = S.conflicts(doc);
    const order = new Map(doc.suggestions.map((s, i) => [s.id, i + 1]));
    const bulkIds = doc.suggestions.filter((s) => s.status === 'pending' && !fight.has(s.id) && (this.bulkAll || s.tier !== 'costly'));
    const paras = S.paragraphs(doc);
    const open = this._open ? S.get(doc, this._open) : null;
    return html`
      <section class="sd" aria-label="Document with ${plural(c.total, 'suggested edit')}" data-keydown="onSuggestKey" data-focusout="onSuggestBlur">
        <header class="tool">
          <p class="count" tabindex="-1">${c.total && c.pending ? html`<strong>${c.pending} of ${c.total}</strong> to review` : this.busy ? '' : html`<strong>${S.reviewLabel(doc)}</strong>`}${this.busy ? html`<span class="writing" role="status">${c.total && c.pending ? ' · ' : ''}${this.agent} is still writing…</span>` : ''}</p>
          <button class="btn btn-ghost btn-sm" data-click="onSuggestUndo" ${S.canUndo(doc) ? '' : html`disabled`}>${cicon('undo', 14)} Undo</button>
          <button class="btn btn-ghost btn-sm" data-click="onSuggestRedo" ${S.canRedo(doc) ? '' : html`disabled`}>${cicon('redo', 14)} Redo</button>
          ${c.pending ? html`
            <span class="bulk">
              <button class="btn btn-sm" data-click="onSuggestRejectAll" ${this.busy ? html`disabled` : ''}>Reject all</button>
              ${bulkIds.length ? html`<button class="btn btn-sm btn-primary" data-click="onSuggestAcceptAll" ${this.busy ? html`disabled` : ''}
                title="${bulkIds.length < c.pending ? 'Suggestions that change a fact or that conflict are left for you to read' : ''}">
                ${cicon('check', 14)} Accept ${bulkIds.length === c.pending ? 'all' : bulkIds.length}${bulkIds.length === c.pending ? '' : ` of ${c.pending}`}
              </button>` : ''}
            </span>` : ''}
        </header>
        ${this._note ? html`
          <div class="undo" role="status">
            <span class="grow">${this._note.text}</span>
            <button class="btn btn-sm" data-click="onSuggestUndo">${cicon('undo', 14)} Undo</button>
            <button class="btn btn-ghost btn-sm btn-icon" data-click="onSuggestNoteClose" aria-label="Dismiss">${cicon('x', 14)}</button>
          </div>` : ''}
        <div class="cols">
          <div class="page" aria-busy="${this.busy ? 'true' : 'false'}">
            ${paras.length ? paras.map((p) => html`<p>${p.map((seg) => this.renderSeg(seg, order, fight))}</p>`)
              : html`<p class="empty">${this.busy ? `${this.agent} is writing…` : 'The document is empty.'}</p>`}
            ${open && open.status === 'pending' ? this.renderCard(open, order, fight) : ''}
          </div>
          <aside class="rail" aria-label="All suggestions">
            <h3 class="caps">Suggestions</h3>
            ${doc.suggestions.length ? html`<ol>${doc.suggestions.map((s) => this.renderRailItem(s, order, fight))}</ol>`
              : html`<p class="norail">${this.busy ? `Suggestions appear here as ${this.agent.toLowerCase().startsWith('the ') ? this.agent.toLowerCase() : this.agent} writes.` : `${this.agent} has no suggestions for this text.`}</p>`}
          </aside>
        </div>
        ${c.pending ? html`
          <p class="keys" id="keys">
            <span><span class="kbd">j</span> <span class="kbd">k</span> or <span class="kbd">Tab</span> next / previous</span>
            <span><span class="kbd">Enter</span> accept</span>
            <span><span class="kbd">Delete</span> reject</span>
            <span><span class="kbd">e</span> edit instead</span>
            <span><span class="kbd">Esc</span> close</span>
          </p>` : ''}
      </section>
    `;
  }

  renderSeg(seg, order, fight) {
    if (seg.type === 'text') return seg.text;
    const s = seg.suggestion;
    if (seg.type === 'applied') {
      return seg.text ? html`<span class="ap" ${s.edited ? html`data-edited` : ''} title="${s.edited ? 'Your wording' : 'Accepted'}. Was: ${s.original || '(nothing)'}">${seg.text}</span>` : '';
    }
    const n = order.get(s.id);
    return html`<span class="sg" role="button" tabindex="0" data-key="sg-${s.id}" data-id="${s.id}" data-click="onSuggestOpen"
      ${this._open === s.id ? html`data-open` : ''} ${fight.has(s.id) ? html`data-conflict` : ''}
      aria-expanded="${this._open === s.id ? 'true' : 'false'}" aria-describedby="keys"
      aria-label="Suggestion ${n} of ${order.size}: ${describe(s)}. ${s.reason}${fight.has(s.id) ? ' Overlaps another suggestion.' : ''}">${fight.has(s.id) ? html`<span class="cf">${cicon('alert', 13)}</span>` : ''}${seg.del ? html`<del>${seg.del}</del>` : ''}${seg.ins ? html`<ins>${seg.ins}</ins>` : ''}</span>`;
  }

  renderCard(s, order, fight) {
    const tier = EDIT_TIERS[s.tier] ? s.tier : 'write';
    const rivals = (fight.get(s.id) || []).map((id) => order.get(id));
    return html`
      <div class="card" role="group" tabindex="-1" aria-label="Suggestion ${order.get(s.id)} of ${order.size}" data-key="card">
        <div class="top">
          <span class="tier" data-tier="${tier}" title="${EDIT_TIERS[tier].hint}">${EDIT_TIERS[tier].label}</span>
          <span class="faint grow">${order.get(s.id)} of ${order.size}</span>
          <button class="btn btn-ghost btn-sm btn-icon" tabindex="-1" data-click="onSuggestClose" aria-label="Close">${cicon('x', 14)}</button>
        </div>
        <p class="why"><span class="caps">Why</span>${s.reason || `${this.agent} gave no reason.`}</p>
        ${rivals.length ? html`<p class="warn">${cicon('alert', 14)} <span>Overlaps suggestion ${rivals.join(' and ')}. Accepting this one closes ${rivals.length > 1 ? 'them' : 'it'}.</span></p>` : ''}
        ${this._editing ? html`
          <label for="own">Your wording, instead of “${clip(s.replacement || s.original, 40)}”</label>
          <textarea class="field" id="own" data-keep rows="2">${s.replacement}</textarea>
          <div class="acts">
            <button class="btn btn-sm btn-primary" data-click="onSuggestOwn">Use my wording</button>
            <button class="btn btn-sm btn-ghost" data-click="onSuggestEditCancel">Cancel</button>
          </div>`
        : html`
          <div class="acts">
            <button class="btn btn-sm btn-primary" tabindex="-1" data-click="onSuggestAccept" data-id="${s.id}" ${this.busy ? html`disabled` : ''}>${cicon('check', 14)} Accept</button>
            <button class="btn btn-sm" tabindex="-1" data-click="onSuggestReject" data-id="${s.id}" ${this.busy ? html`disabled` : ''}>Reject</button>
            <button class="btn btn-sm btn-ghost" tabindex="-1" data-click="onSuggestEdit" ${this.busy ? html`disabled` : ''}>${cicon('edit', 14)} Edit instead</button>
          </div>`}
      </div>
    `;
  }

  renderRailItem(s, order, fight) {
    const n = order.get(s.id);
    const tier = EDIT_TIERS[s.tier] ? s.tier : 'write';
    const rivals = fight.get(s.id);
    const now = s.status === 'accepted' ? s.applied : s.replacement;
    let state = '';
    if (s.status === 'accepted') state = html`<span class="st" data-s="accepted">${cicon('check', 12)} ${s.edited ? 'Your wording' : 'Accepted'}</span>`;
    else if (s.status === 'rejected') state = html`<span class="st">${cicon('x', 12)} ${s.supersededBy ? `Closed by suggestion ${order.get(s.supersededBy)}` : 'Rejected'}</span>`;
    else if (rivals) state = html`<span class="st" data-s="conflict">${cicon('alert', 12)} Overlaps ${rivals.map((id) => order.get(id)).join(', ')}</span>`;
    return html`
      <li data-key="r-${s.id}" data-status="${s.status}" ${this._open === s.id ? html`data-open` : ''}>
        <button class="go" data-click="onSuggestGo" data-id="${s.id}" aria-label="Go to suggestion ${n}: ${describe(s)}">
          <span class="no">${n}</span>
          <span class="ex">${s.original ? html`<del>${clip(s.original)}</del> ` : ''}${now ? html`<ins>${clip(now)}</ins>` : ''}</span>
        </button>
        <div class="meta">
          <span class="tags">
            ${tier === 'costly' ? html`<span class="tier" data-tier="costly" title="${EDIT_TIERS[tier].hint}">${EDIT_TIERS[tier].label}</span>` : html`<span title="${EDIT_TIERS[tier].hint}">${EDIT_TIERS[tier].label}</span>`}
            ${state}
          </span>
          ${s.status === 'pending' ? html`
            <span class="rowacts">
              <button class="btn btn-sm btn-icon" data-click="onSuggestReject" data-id="${s.id}" aria-label="Reject suggestion ${n}" title="Reject" ${this.busy ? html`disabled` : ''}>${cicon('x', 14)}</button>
              <button class="btn btn-sm btn-icon" data-click="onSuggestAccept" data-id="${s.id}" aria-label="Accept suggestion ${n}" title="Accept" ${this.busy ? html`disabled` : ''}>${cicon('check', 14)}</button>
            </span>` : ''}
        </div>
      </li>
    `;
  }

  updated() {
    // Put the card under the last line of its suggestion, kept inside the page.
    const card = this.$('.card'), page = this.$('.page');
    const sg = this._open && this.$(`.sg[data-id="${CSS.escape(this._open)}"]`);
    if (!card || !sg) return;
    const rects = sg.getClientRects(), last = rects[rects.length - 1], box = page.getBoundingClientRect();
    if (!last) return;
    const left = Math.max(8, Math.min(last.left - box.left, box.width - card.offsetWidth - 8));
    card.style.top = `${Math.round(last.bottom - box.top + 8)}px`;
    card.style.left = `${Math.round(left)}px`;
  }

  /* ---------- behaviour ---------- */

  openCard(id) { this._open = id; this._editing = false; this.requestUpdate(); }
  closeCard() { if (this._open) { this._open = null; this._editing = false; this.requestUpdate(); } }

  onSuggestOpen(_e, el) { this.openCard(el.dataset.id); el.focus(); }
  onSuggestClose() { const id = this._open; this.closeCard(); this.focusSuggestion(id); }
  onSuggestBlur(e) {
    // Focus left the document and its card: the card goes too.
    const to = e.relatedTarget;
    if (to && this.shadowRoot.contains(to) && to.closest?.('.page')) return;
    if (!to && this.shadowRoot.activeElement) return;
    this.closeCard();
  }
  onSuggestGo(_e, el) { this.focusSuggestion(el.dataset.id); }
  onSuggestAccept(_e, el) { this.resolve(el.dataset.id || this._open, 'accepted'); }
  onSuggestReject(_e, el) { this.resolve(el.dataset.id || this._open, 'rejected'); }
  onSuggestEdit() { this.startEdit(); }
  onSuggestEditCancel() { const id = this._open; this._editing = false; this.requestUpdate(); this.focusSuggestion(id); }
  onSuggestOwn() { this.resolve(this._open, 'accepted', this.$('#own')?.value ?? ''); }
  onSuggestNoteClose() { this._note = null; this.requestUpdate(); }

  startEdit() {
    if (!this._open || this.busy) return;
    this._editing = true;
    this.update();
    const field = this.$('#own');
    field?.focus(); field?.select();
  }

  focusSuggestion(id) {
    const el = id && this.$(`.sg[data-id="${CSS.escape(id)}"]`);
    if (el) { el.focus(); el.scrollIntoView?.({ block: 'nearest' }); return true; }
    return false;
  }

  /** Move focus to the next (+1) or previous (-1) pending suggestion. Returns false at the end. */
  go(by, fromId = this._open) {
    const pending = this._doc.suggestions.filter((s) => s.status === 'pending' && s.range);
    if (!pending.length) return false;
    const i = pending.findIndex((s) => s.id === fromId);
    const next = i < 0 ? (by > 0 ? pending[0] : pending[pending.length - 1]) : pending[i + by];
    return next ? this.focusSuggestion(next.id) : false;
  }

  commit(next, detail) {
    this._doc = next;
    this.emit('vg-doc-change', { text: next.text, pending: S.counts(next).pending, counts: S.counts(next), ...detail });
    this.requestUpdate();
  }

  /** Accept or reject one suggestion. `replacement` is the user's own wording ("Edit instead"). */
  resolve(id, status, replacement) {
    const s = S.get(this._doc, id);
    if (!s || s.status !== 'pending' || this.busy) return false;
    const rep = status === 'accepted' ? (replacement ?? s.replacement) : undefined;
    const edited = status === 'accepted' && rep !== s.replacement;
    if (!this.emit('vg-suggestion-resolve', { id: s.id, ids: [s.id], status, replacement: rep, edited, suggestion: { ...s } }, { cancelable: true })) return false;
    const after = this._doc.suggestions.filter((o) => o.status === 'pending' && o.range && o.range.start >= s.range.start && o.id !== s.id)[0];
    const active = this.shadowRoot.activeElement;
    const hadFocus = !!active, inRail = !!active?.closest?.('.rail');
    const next = status === 'accepted' ? S.accept(this._doc, s.id, replacement) : S.reject(this._doc, s.id);
    this._open = null; this._editing = false; this._note = null;
    this.commit(next, { ids: [s.id], status });
    const label = S.reviewLabel(next);
    announce(`${status === 'accepted' ? (edited ? 'Your wording used' : 'Accepted') : 'Rejected'}. ${label}`);
    if (hadFocus) {
      this.update();
      const target = after && S.get(next, after.id)?.status === 'pending' ? after.id : next.suggestions.find((o) => o.status === 'pending' && o.range)?.id;
      const railNext = inRail && target && this.$(`.rail li[data-key="r-${CSS.escape(target)}"] .rowacts button:last-child`);
      if (railNext) railNext.focus();
      else if (!this.focusSuggestion(target)) this.$('.count')?.focus();
    }
    return true;
  }

  onSuggestAcceptAll() {
    if (this.busy) return;
    const before = this._doc;
    const next = S.acceptAll(before, { skipTiers: this.bulkAll ? [] : ['costly'] });
    if (next === before) return;
    const ids = next.last.ids;
    if (!this.emit('vg-suggestion-resolve', { ids, status: 'accepted', all: true }, { cancelable: true })) return;
    const left = S.counts(next).pending;
    const fight = S.conflicts(next).size;
    const facts = next.suggestions.filter((s) => s.status === 'pending' && s.tier === 'costly' && !S.conflicts(next).has(s.id)).length;
    const why = [facts ? `${facts} that ${facts === 1 ? 'changes' : 'change'} a fact` : '', fight ? `${fight} that overlap` : ''].filter(Boolean).join(' and ');
    this._open = null;
    this._note = { text: `Accepted ${plural(ids.length, 'suggestion')}.${left ? ` ${why ? `Left for you: ${why}.` : `${left} left.`}` : ''}` };
    this.commit(next, { ids, status: 'accepted' });
    announce(this._note.text);
  }

  onSuggestRejectAll() {
    if (this.busy) return;
    const next = S.rejectAll(this._doc);
    if (next === this._doc) return;
    const ids = next.last.ids;
    if (!this.emit('vg-suggestion-resolve', { ids, status: 'rejected', all: true }, { cancelable: true })) return;
    this._open = null;
    this._note = { text: `Rejected ${plural(ids.length, 'suggestion')}. The text is unchanged.` };
    this.commit(next, { ids, status: 'rejected' });
    announce(this._note.text);
  }

  onSuggestUndo() { this.history(S.undo, 'Undone'); }
  onSuggestRedo() { this.history(S.redo, 'Redone'); }
  history(fn, word) {
    const next = fn(this._doc);
    if (next === this._doc) return;
    this._open = null; this._note = null;
    this.commit(next, { ids: [], status: word.toLowerCase() });
    announce(`${word}. ${S.reviewLabel(next)}`);
  }

  onSuggestKey(e) {
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    if (isTyping(e)) {
      // Inside "Edit instead": Enter uses the wording, Shift+Enter adds a line, Escape goes back.
      if (k === 'Escape') { e.preventDefault(); this.onSuggestEditCancel(); }
      else if (k === 'Enter' && !e.shiftKey) { e.preventDefault(); this.onSuggestOwn(); }
      return;
    }
    if (mod && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? this.onSuggestRedo() : this.onSuggestUndo(); return; }
    if (mod || e.altKey) return;
    const sg = e.target.closest?.('.sg');
    if (k === 'j' || k === 'k') {
      if (this.go(k === 'j' ? 1 : -1, sg?.dataset.id ?? this._open)) e.preventDefault();
      return;
    }
    if (k === 'Escape' && this._open) { e.preventDefault(); e.stopPropagation(); this.closeCard(); return; }
    if (!sg) return;
    const id = sg.dataset.id;
    if (k === 'Enter') { e.preventDefault(); this.resolve(id, 'accepted'); }
    else if (k === 'Backspace' || k === 'Delete') { e.preventDefault(); this.resolve(id, 'rejected'); }
    else if (k === 'e') { e.preventDefault(); if (this._open !== id) this.openCard(id); this.startEdit(); }
    else if (k === ' ') { e.preventDefault(); this._open === id ? this.closeCard() : this.openCard(id); }
  }
}

define('vg-suggest-doc', VgSuggestDoc);
