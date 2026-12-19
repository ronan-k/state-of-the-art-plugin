// <vg-queue> — messages the user sent while the agent was busy. They wait in order; each can be
// edited, removed, moved, or sent now, which interrupts the current step.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, moveItem, plural } from './_after-util.js';

export class VgQueue extends VgElement {
  static props = {
    /** [{ id, text }] in sending order */
    items: Array,
    /** What the agent is busy with, shown in the heading: "checking order #4821" */
    busyWith: String,
  };

  static styles = [afterStyles(), css`
    .q { overflow: hidden; }
    header { padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border); background: var(--vg-bg); display: flex; flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-5); align-items: baseline; }
    h3 { font-size: var(--vg-text-sm); font-weight: 600; }
    header p { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    li { display: grid; grid-template-columns: 2ch minmax(0, 1fr) auto; gap: var(--vg-s-4); align-items: start; padding: var(--vg-s-4) var(--vg-s-5); }
    li + li { border-top: var(--vg-border); }
    .pos { color: var(--vg-fg-3); font-size: var(--vg-text-xs); padding-top: 5px; text-align: right; }
    .text { padding-top: 3px; overflow-wrap: anywhere; white-space: pre-wrap; }
    .tools { display: flex; align-items: center; gap: var(--vg-s-1); }
    .tools .sep { width: 1px; height: 16px; background: var(--vg-line); margin: 0 var(--vg-s-2); }
    .edit { display: grid; gap: var(--vg-s-3); grid-column: 2 / -1; }
    .hint { font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    .edit .row { gap: var(--vg-s-3); }
    .empty { padding: var(--vg-s-5); }
    @container (max-width: 520px) {
      li { grid-template-columns: 2ch minmax(0, 1fr); }
      .tools { grid-column: 2; flex-wrap: wrap; margin-left: calc(var(--vg-s-3) * -1); }
    }
  `];

  constructor() {
    super();
    this._editing = null;
    this._draft = '';
  }

  render() {
    const items = this.items || [];
    return html`
      <section class="panel q" aria-label="Queued messages">
        <header>
          <h3>Queued <span class="num faint">${items.length}</span></h3>
          <p>${items.length
            ? `Sent in this order when the agent finishes${this.busyWith ? ' ' + this.busyWith : ' its current step'}.`
            : 'The agent is free to take your next message.'}</p>
        </header>
        ${items.length
          ? html`<ol>
              ${items.map((m, i) => html`
                <li data-key="m-${m.id}">
                  <span class="pos mono" aria-hidden="true">${i + 1}</span>
                  ${this._editing === String(m.id)
                    ? html`<form class="edit" data-submit="save" data-id="${m.id}">
                        <label class="sr-only" for="e-${m.id}">Edit queued message ${i + 1}</label>
                        <textarea class="field" id="e-${m.id}" rows="2" data-input="type" data-keydown="editKey">${this._draft}</textarea>
                        <div class="row">
                          <button class="btn btn-sm btn-primary" type="submit">Save</button>
                          <button class="btn btn-sm btn-ghost" type="button" data-click="cancelEdit">Cancel</button>
                          <span class="hint">Enter saves, Escape cancels</span>
                        </div>
                      </form>`
                    : html`<p class="text">${m.text}</p>
                      <div class="tools" role="group" aria-label="Message ${i + 1} of ${items.length}">
                        <button class="btn btn-ghost btn-sm btn-icon" data-click="up" data-id="${m.id}" data-act="up" aria-label="Move up" title="Move up" aria-disabled="${i === 0 ? 'true' : 'false'}">${icon('arrow-up', 14)}</button>
                        <button class="btn btn-ghost btn-sm btn-icon" data-click="down" data-id="${m.id}" data-act="down" aria-label="Move down" title="Move down" aria-disabled="${i === items.length - 1 ? 'true' : 'false'}">${icon('arrow-down', 14)}</button>
                        <button class="btn btn-ghost btn-sm btn-icon" data-click="edit" data-id="${m.id}" data-act="edit" aria-label="Edit" title="Edit">${icon('edit', 14)}</button>
                        <button class="btn btn-ghost btn-sm btn-icon" data-click="remove" data-id="${m.id}" data-act="remove" aria-label="Remove from queue" title="Remove from queue">${icon('trash', 14)}</button>
                        <span class="sep" aria-hidden="true"></span>
                        <button class="btn btn-sm" data-click="sendNow" data-id="${m.id}" data-act="send" title="Stops the current step and sends this message" aria-label="Send now, interrupts the agent">${icon('bolt', 14)} Send now</button>
                      </div>`}
                </li>`)}
            </ol>`
          : html`<p class="empty" tabindex="-1"><strong>Nothing queued</strong>Messages you send while the agent is working wait here until it can read them.</p>`}
      </section>
    `;
  }

  updated() {
    const f = this._focus;
    if (!f) return;
    this._focus = null;
    const el = f.sel ? this.$(f.sel) : this.$$(`[data-id="${CSS.escape(f.id)}"]`).find((b) => b.dataset.act === f.act);
    (el || this.$('.empty') || this.$('h3'))?.focus?.();
    if (f.sel && el?.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length);
  }

  index(id) {
    return (this.items || []).findIndex((m) => String(m.id) === String(id));
  }

  /** Apply a new list if the host accepts it. */
  commit(next, reason, extra = {}) {
    if (!this.emit('vg-queue-change', { items: next, reason, ...extra }, { cancelable: true })) return false;
    this.items = next;
    return true;
  }

  move(el, dir) {
    if (el.getAttribute('aria-disabled') === 'true') return;
    const id = el.dataset.id;
    const i = this.index(id);
    const next = moveItem(this.items, i, dir);
    if (!this.commit(next, 'move', { id, from: i, to: i + dir })) return;
    const j = i + dir;
    // Keep focus on the same control, unless the item reached an end and that control is now off.
    const act = dir < 0 ? (j === 0 ? 'down' : 'up') : j === next.length - 1 ? 'up' : 'down';
    this._focus = { id, act: next.length === 1 ? 'edit' : act };
    announce(`Moved to position ${j + 1} of ${next.length}`);
  }
  up(e, el) { this.move(el, -1); }
  down(e, el) { this.move(el, 1); }

  edit(e, el) {
    const m = this.items[this.index(el.dataset.id)];
    this._editing = String(m.id);
    this._draft = m.text;
    this._focus = { sel: `#${CSS.escape('e-' + m.id)}` };
    this.requestUpdate();
  }

  type(e) { this._draft = e.target.value; }

  editKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.cancelEdit(); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.save(e); }
  }

  cancelEdit() {
    const id = this._editing;
    this._editing = null;
    this._focus = { id, act: 'edit' };
    this.requestUpdate();
  }

  save(e) {
    e.preventDefault();
    const id = this._editing;
    const text = this._draft.trim();
    const i = this.index(id);
    if (i < 0) return this.cancelEdit();
    if (!text) {
      // An emptied message is a removed message.
      this._editing = null;
      return this.removeAt(i);
    }
    if (text !== this.items[i].text) {
      const next = this.items.map((m, k) => (k === i ? { ...m, text } : m));
      if (!this.commit(next, 'edit', { id })) return;
      announce('Message updated');
    }
    this._editing = null;
    this._focus = { id, act: 'edit' };
    this.requestUpdate();
  }

  remove(e, el) { this.removeAt(this.index(el.dataset.id)); }

  removeAt(i) {
    const gone = this.items[i];
    const next = this.items.filter((_, k) => k !== i);
    if (!this.commit(next, 'remove', { id: gone.id })) return;
    const neighbour = next[Math.min(i, next.length - 1)];
    this._focus = neighbour ? { id: String(neighbour.id), act: 'remove' } : { sel: '.empty' };
    announce(`Removed. ${plural(next.length, 'message')} queued`);
    this.requestUpdate();
  }

  sendNow(e, el) {
    const i = this.index(el.dataset.id);
    const m = this.items[i];
    if (!this.emit('vg-queue-send-now', { id: m.id, text: m.text }, { cancelable: true })) return;
    const next = this.items.filter((_, k) => k !== i);
    this.items = next;
    this.emit('vg-queue-change', { items: next, reason: 'send-now', id: m.id });
    const neighbour = next[Math.min(i, next.length - 1)];
    this._focus = neighbour ? { id: String(neighbour.id), act: 'send' } : { sel: '.empty' };
    announce('Sent now. The agent stops its current step to read it.');
  }
}

define('vg-queue', VgQueue);
