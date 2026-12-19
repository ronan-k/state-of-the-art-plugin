// <vg-inline-ask> — select text inside the slotted content and ask the agent about exactly that:
// "Shorten", "Make friendlier", "Explain", or a question in your own words, with the selection quoted.
// The answer comes back in place as a small diff to accept or reject.
// It only watches the selection: it never prevents selecting, copying or the context menu, and the bar
// does not take focus. Keyboard: the "Ask about selection" button after the content; Escape dismisses.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { diffWords } from './diff.js';
import { cicon, changeStyles, deepActive, marks } from './_util.js';

const DEFAULT_ACTIONS = [
  { id: 'shorten', label: 'Shorten', doing: 'Shortening' },
  { id: 'friendlier', label: 'Make friendlier', doing: 'Rewording' },
  { id: 'explain', label: 'Explain', doing: 'Explaining' },
];
const clip = (s, n = 90) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

/** Is `node` inside `host`, looking through shadow roots? */
function inside(node, host) {
  for (let n = node; n; n = n.parentNode || n.host) if (n === host) return true;
  return false;
}
function shadowRootsIn(el, out = []) {
  for (const c of el.querySelectorAll('*')) if (c.shadowRoot) { out.push(c.shadowRoot); shadowRootsIn(c.shadowRoot, out); }
  return out;
}

export class VgInlineAsk extends VgElement {
  static props = {
    /** [{ id, label, doing? }] quick actions. Default: Shorten, Make friendlier, Explain. */
    actions: { type: Array, default: () => DEFAULT_ACTIONS },
    /** The agent's name, for "Waiting for Refund agent" */
    agent: { type: String, default: 'the agent' },
    /** A quiet line above the content that says selecting is possible. Empty string hides it. */
    hint: { type: String, default: 'Select any text to ask for a change' },
    /** No free-text question, only the quick actions */
    noQuestion: { type: Boolean, default: false },
    /** The agent's reply to the last ask: { replacement } to show a diff, or { answer } to show an explanation. Same as propose(). */
    proposal: Object,
    /** Do not write the accepted replacement into the content; the host does it from vg-inline-accept */
    manualApply: { type: Boolean, default: false },
  };

  static styles = [changeStyles, css`
    :host { display: block; position: relative; container-type: inline-size; }
    .foot, .hint { display: flex; align-items: center; gap: var(--vg-s-3); padding: var(--vg-s-3) var(--vg-s-6); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .hint { border-bottom: var(--vg-border); }
    .foot { border-top: var(--vg-border); gap: var(--vg-s-4); }
    .foot .q { color: var(--vg-fg-2); font-style: normal; min-width: 0; }
    .foot svg { flex: none; }
    .pop {
      position: absolute; z-index: 6; left: 0; top: 0; max-width: calc(100% - 8px);
      background: var(--vg-surface); border-radius: var(--vg-radius); box-shadow: var(--vg-shadow-pop);
      font-size: var(--vg-text-sm); animation: pop var(--vg-dur-1) var(--vg-ease-out);
    }
    @keyframes pop { from { opacity: 0; transform: translateY(-3px); } }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-1); padding: var(--vg-s-2); }
    .bar .sep { width: 1px; align-self: stretch; margin: var(--vg-s-2) var(--vg-s-2); background: var(--vg-line); }
    .panel { width: min(380px, 100cqw - 8px); padding: var(--vg-s-5); }
    blockquote {
      margin: 0 0 var(--vg-s-4); padding: 0 0 0 var(--vg-s-4); border-left: 2px solid var(--vg-line-strong);
      color: var(--vg-fg-2); font-size: var(--vg-text-xs); line-height: var(--vg-leading); overflow-wrap: anywhere;
    }
    .panel label { display: block; margin-bottom: var(--vg-s-2); font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); }
    .askrow { display: flex; gap: var(--vg-s-3); }
    .wait { display: flex; align-items: center; gap: var(--vg-s-4); }
    .dot { width: 8px; height: 8px; border-radius: var(--vg-radius-pill); background: var(--vg-ink); animation: pulse calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate; }
    @keyframes pulse { from { opacity: 0.3; } to { opacity: 1; } }
    .mini { margin: var(--vg-s-2) 0 0; font: var(--vg-text-md) / var(--vg-leading) var(--vg-canvas-doc-font, var(--vg-font-sans)); overflow-wrap: anywhere; white-space: pre-wrap; max-height: 40vh; overflow: auto; }
    .stat { margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .acts { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); margin-top: var(--vg-s-5); }
    @media (prefers-reduced-motion: reduce) { .pop, .dot { animation: none; } }
  `];

  constructor() {
    super();
    this._sel = null;       // { text, range: { start, end }, source: 'text' | 'field', field?, dom? }
    this._mode = 'idle';    // idle | bar | ask | waiting | proposal
    this._asked = null;     // { action, question }
    this._reply = null;
    this._down = false;
    this._onSel = () => { if (!this._down) this.readSelection(); };
    this.addEventListener('pointerdown', (e) => { if (!inside(e.composedPath()[0], this.shadowRoot)) this._down = true; });
    this.addEventListener('pointerup', (e) => { this._point = { x: e.clientX, y: e.clientY, at: Date.now() }; });
    this.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._mode !== 'idle') { e.preventDefault(); e.stopPropagation(); this.dismiss(true); }
    });
    // Keep a text selection alive when a bar button is pressed with the mouse. Fields inside the panel still take focus.
    this.shadowRoot.addEventListener('mousedown', (e) => { if (e.target.closest?.('.bar button')) e.preventDefault(); });
  }

  connected() {
    this._up = () => { if (this._down) { this._down = false; setTimeout(() => this.readSelection(), 0); } };
    document.addEventListener('selectionchange', this._onSel);
    document.addEventListener('pointerup', this._up);
    this.addEventListener('select', this._onSel, true);
    this.addEventListener('keyup', this._onSel);
  }
  disconnected() {
    document.removeEventListener('selectionchange', this._onSel);
    document.removeEventListener('pointerup', this._up);
  }

  changed(name, value) { if (name === 'proposal' && value) this.propose(value); }

  /* ---------- selection ---------- */

  readSelection() {
    // While the person is using the bar or reading a proposal, the selection it was opened for stays.
    if (this.shadowRoot.activeElement || this._mode === 'waiting' || this._mode === 'proposal' || this._mode === 'ask') return;
    const found = this.currentSelection();
    const was = this._sel;
    if (!found) {
      if (was) { this._sel = null; this._mode = 'idle'; this.requestUpdate(); }
      return;
    }
    if (was && was.text === found.text && was.range.start === found.range.start && was.source === found.source) return;
    this._sel = found;
    this._mode = 'bar';
    this.requestUpdate();
  }

  currentSelection() {
    const active = deepActive();
    if (active && /^(TEXTAREA|INPUT)$/.test(active.nodeName) && inside(active, this) && !inside(active, this.shadowRoot)) {
      let start, end;
      try { start = active.selectionStart; end = active.selectionEnd; } catch { return null; }
      if (start == null || start === end) return null;
      const text = active.value.slice(start, end);
      if (!text.trim()) return null;
      const r = active.getBoundingClientRect();
      const p = this._point && Date.now() - this._point.at < 800 ? this._point : null;
      return { text, range: { start, end }, source: 'field', field: active, anchor: p ? { left: p.x, top: p.y - 8, bottom: p.y + 10 } : { left: r.left + 12, top: r.top, bottom: r.top + 28 } };
    }
    const sel = document.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
    let range = sel.getRangeAt(0);
    if (sel.getComposedRanges) {
      try {
        const [sr] = sel.getComposedRanges({ shadowRoots: shadowRootsIn(this) });
        if (sr) { range = document.createRange(); range.setStart(sr.startContainer, sr.startOffset); range.setEnd(sr.endContainer, sr.endOffset); }
      } catch { /* keep the plain range */ }
    }
    if (!inside(range.startContainer, this) || !inside(range.endContainer, this) || inside(range.startContainer, this.shadowRoot)) return null;
    const text = range.toString();
    if (!text.trim()) return null;
    let start = 0;
    try {
      const pre = document.createRange();
      pre.selectNodeContents(this);
      pre.setEnd(range.startContainer, range.startOffset);
      start = pre.toString().length;
    } catch { start = -1; }
    const rects = range.getClientRects();
    const last = rects[rects.length - 1] || range.getBoundingClientRect();
    return { text, range: { start, end: start < 0 ? -1 : start + text.length }, source: 'text', dom: range.cloneRange(), anchor: { left: last.left, top: last.top, bottom: last.bottom } };
  }

  /* ---------- render ---------- */

  render() {
    const s = this._sel, mode = this._mode;
    return html`
      ${this.hint ? html`<p class="hint">${cicon('quote', 14)} <span>${this.hint}</span></p>` : ''}
      <slot></slot>
      ${s ? html`
        <div class="foot">
          <button class="btn btn-sm" id="open" data-click="onAskOpen" aria-expanded="${mode === 'idle' ? 'false' : 'true'}">${cicon('quote', 14)} Ask about selection</button>
          <span class="q truncate">“${clip(s.text, 60)}”</span>
        </div>` : ''}
      ${s && mode !== 'idle' ? html`
        <div class="pop" data-key="pop" role="group" aria-label="Ask about the selected text">
          ${mode === 'bar' ? this.renderBar() : mode === 'ask' ? this.renderAsk(s) : mode === 'waiting' ? this.renderWaiting(s) : this.renderProposal(s)}
        </div>` : ''}
    `;
  }

  renderBar() {
    return html`
      <div class="bar" role="toolbar" aria-label="Ask about the selected text">
        ${(this.actions || []).map((a) => html`<button class="btn btn-ghost btn-sm" data-click="onAskAction" data-id="${a.id}">${a.label}</button>`)}
        ${this.noQuestion ? '' : html`<span class="sep"></span><button class="btn btn-ghost btn-sm" data-click="onAskQuestion">${cicon('edit', 14)} Ask about this…</button>`}
        <button class="btn btn-ghost btn-sm btn-icon" data-click="onAskDismiss" aria-label="Dismiss">${cicon('x', 14)}</button>
      </div>`;
  }

  renderAsk(s) {
    return html`
      <form class="panel" data-submit="onAskSubmit">
        <blockquote>“${clip(s.text, 220)}”</blockquote>
        <label for="q">What should ${this.agent} do with this?</label>
        <div class="askrow">
          <input class="field" id="q" data-keep autocomplete="off" placeholder="Mention the 5 working days">
          <button class="btn btn-primary" type="submit">Ask</button>
        </div>
        <div class="acts"><button class="btn btn-ghost btn-sm" type="button" data-click="onAskBack">Back</button></div>
      </form>`;
  }

  renderWaiting(s) {
    const a = this._asked;
    const doing = a.question ? 'Asked' : a.action.doing || a.action.label;
    return html`
      <div class="panel" role="status">
        <blockquote>“${clip(s.text, 160)}”</blockquote>
        <p class="wait"><span class="dot" aria-hidden="true"></span><span class="grow">${doing}${a.question ? `: “${clip(a.question, 80)}”` : ''}. Waiting for ${this.agent}.</span>
          <button class="btn btn-ghost btn-sm" data-click="onAskDismiss">Cancel</button></p>
      </div>`;
  }

  renderProposal(s) {
    const r = this._reply || {};
    if (r.replacement == null) {
      return html`
        <div class="panel">
          <blockquote>“${clip(s.text, 160)}”</blockquote>
          <p class="caps">${r.error ? 'Could not answer' : 'Explanation'}</p>
          <p class="mini" tabindex="-1" id="reply">${r.error || r.answer || 'No answer.'}</p>
          <div class="acts"><button class="btn btn-sm" data-click="onAskDismiss">Close</button></div>
        </div>`;
    }
    const ops = diffWords(s.text, r.replacement);
    const was = s.text.trim().split(/\s+/).length, now = r.replacement.trim() ? r.replacement.trim().split(/\s+/).length : 0;
    return html`
      <div class="panel">
        <p class="caps">Proposed${this._asked?.action ? ` · ${this._asked.action.label}` : ''}</p>
        <p class="mini" tabindex="-1" id="reply">${marks(ops)}</p>
        <p class="stat">${was} ${was === 1 ? 'word' : 'words'} before, ${now} after. Nothing changes until you accept.</p>
        <div class="acts">
          <button class="btn btn-sm btn-primary" data-click="onAskAccept">${cicon('check', 14)} Accept</button>
          <button class="btn btn-sm" data-click="onAskReject">Reject</button>
        </div>
      </div>`;
  }

  updated() {
    const pop = this.$('.pop'), s = this._sel;
    if (!pop || !s) return;
    const box = this.getBoundingClientRect(), a = s.anchor;
    const w = pop.offsetWidth, h = pop.offsetHeight;
    let top = a.bottom - box.top + 8;
    // Not enough room below in the window: sit above the selection instead.
    if (a.bottom + 8 + h > innerHeight && a.top - 8 - h > 0) top = a.top - box.top - h - 8;
    const left = Math.max(4, Math.min(a.left - box.left, box.width - w - 4));
    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;
  }

  /* ---------- behaviour ---------- */

  onAskOpen() {
    // Keyboard path: the selection is already captured; open the bar and move into it.
    if (this._mode === 'idle') this._mode = 'bar';
    this.update();
    (this.$('.pop button, .pop input, #reply'))?.focus();
  }
  onAskDismiss() { this.dismiss(true); }
  onAskBack() { this._mode = 'bar'; this.update(); this.$('.bar button')?.focus(); }
  onAskQuestion() { this._mode = 'ask'; this.update(); this.$('#q')?.focus(); }

  onAskAction(_e, el) {
    const action = (this.actions || []).find((a) => String(a.id) === el.dataset.id);
    if (action) this.ask({ action });
  }
  onAskSubmit(e) {
    e.preventDefault();
    const question = this.$('#q')?.value.trim();
    if (!question) { this.$('#q')?.focus(); return; }
    this.ask({ action: { id: 'ask', label: 'Your question' }, question });
  }

  ask({ action, question = '' }) {
    const s = this._sel;
    if (!s) return;
    const hadFocus = !!this.shadowRoot.activeElement;
    this._asked = { action, question };
    this._reply = null;
    this._mode = 'waiting';
    this.update();
    if (hadFocus) this.$('.pop button')?.focus();
    announce(`${question ? 'Asked' : action.label}. Waiting for ${this.agent}.`);
    this.emit('vg-inline-ask', { text: s.text, range: { ...s.range }, action: action.id, question, source: s.source });
  }

  /** Show the agent's reply to the last ask: { replacement } for a diff to accept, { answer } or { error } for text. */
  propose(reply) {
    if (!this._sel || !reply) return false;
    this._reply = typeof reply === 'string' ? { replacement: reply } : reply;
    const hadFocus = !!this.shadowRoot.activeElement;
    this._mode = 'proposal';
    this.update();
    if (hadFocus) this.$('#reply')?.focus();
    announce(this._reply.replacement != null ? `${this.agent} proposes: ${clip(this._reply.replacement, 160)}` : clip(this._reply.error || this._reply.answer || '', 200));
    return true;
  }

  onAskAccept() {
    const s = this._sel, r = this._reply;
    if (!s || !r) return;
    const detail = { text: s.text, replacement: r.replacement, range: { ...s.range }, action: this._asked?.action.id, source: s.source };
    if (!this.emit('vg-inline-accept', detail, { cancelable: true })) return;
    if (!this.manualApply) {
      if (s.source === 'field' && s.field.isConnected && s.field.value.slice(s.range.start, s.range.end) === s.text) {
        s.field.setRangeText(r.replacement, s.range.start, s.range.end, 'end');
        s.field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      } else if (s.source === 'text' && s.dom && s.dom.toString() === s.text) {
        s.dom.deleteContents();
        s.dom.insertNode(document.createTextNode(r.replacement));
        document.getSelection()?.removeAllRanges();
      }
    }
    announce('Replaced');
    this.dismiss(true);
  }

  onAskReject() {
    const s = this._sel;
    this.emit('vg-inline-reject', { text: s?.text, replacement: this._reply?.replacement, action: this._asked?.action.id });
    announce('Kept as it was');
    this.dismiss(true);
  }

  /** Close the bar or the proposal. The content and its selection are left alone. */
  dismiss(refocus = false) {
    const s = this._sel, hadFocus = !!this.shadowRoot.activeElement;
    if (this._mode === 'waiting') this.emit('vg-inline-cancel', { text: s?.text, action: this._asked?.action.id });
    this._mode = 'idle';
    this._asked = null; this._reply = null;
    this.update();
    if (refocus && hadFocus) (s?.field?.isConnected ? s.field : this.$('#open'))?.focus();
  }
}

define('vg-inline-ask', VgInlineAsk);
