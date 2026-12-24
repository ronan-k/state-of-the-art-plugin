// <vg-checklist-artifact> — a task list the agent keeps up to date and the person can correct:
// tick an item, hand one to the agent or take it back, add one. Items the agent changed since the
// person last looked are marked "changed while you were away"; the mark clears once looked at.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { changedSince, setItemStatus, setItemOwner, addItem, progressLabel } from './split.js';
import { cicon, plural, toMs } from './_util.js';

const STATUS = {
  todo: { label: 'To do' },
  doing: { label: 'In progress' },
  done: { label: 'Done' },
  blocked: { label: 'Blocked' },
};

export class VgChecklistArtifact extends VgElement {
  static props = {
    /** [{ id, label, owner: 'you'|'agent', status: 'todo'|'doing'|'done'|'blocked', evidence?: { label, href }, note?, changedAt?, changedBy? }] */
    items: Array,
    /** The agent's name */
    agent: { type: String, default: 'The agent' },
    /** When the person last looked (ms or ISO string). Items the agent changed after it are marked. */
    lastSeen: String,
    /** The person cannot change the list */
    readonly: { type: Boolean, default: false },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .cl { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); }
    .top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .top b { color: var(--vg-fg); font-weight: 600; font-variant-numeric: tabular-nums; }
    .away { display: inline-flex; align-items: center; gap: var(--vg-s-3); color: var(--vg-ink); font-weight: 550; font-size: var(--vg-text-xs); }
    .pip { width: 7px; height: 7px; border-radius: var(--vg-radius-pill); background: var(--vg-ink); flex: none; }
    li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: var(--vg-s-1) var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border); position: relative; }
    li[data-new]::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--vg-ink); }
    input[type="checkbox"] { width: 18px; height: 18px; margin: 2px 0 0; accent-color: var(--vg-ink); cursor: pointer; }
    input[type="checkbox"]:focus-visible { box-shadow: var(--vg-focus); }
    label { font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); padding-top: 1px; cursor: pointer; overflow-wrap: anywhere; }
    li[data-status="done"] label { color: var(--vg-fg-2); text-decoration: line-through; text-decoration-color: var(--vg-line-strong); }
    .meta { grid-column: 2; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-1) var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .meta > span, .meta > a { display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    .meta .st[data-s="doing"] { color: var(--vg-ink); font-weight: 550; }
    .meta .st[data-s="blocked"] { color: var(--vg-fail); font-weight: 550; }
    .meta .st[data-s="done"] { color: var(--vg-ok); }
    .run { width: 7px; height: 7px; border-radius: var(--vg-radius-pill); background: currentColor; animation: pulse calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate; }
    @keyframes pulse { from { opacity: 0.3; } to { opacity: 1; } }
    .newmark { grid-column: 2; display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-ink); }
    .side { grid-row: 1 / span 3; grid-column: 3; }
    .add { display: flex; gap: var(--vg-s-3); padding: var(--vg-s-4) var(--vg-s-5); }
    .none { padding: var(--vg-s-5); font-size: var(--vg-text-sm); color: var(--vg-fg-2); border-bottom: var(--vg-border); }
    ul > li:last-child { border-bottom: 0; }
    .add { border-top: var(--vg-border); }
    @container (max-width: 440px) {
      li { grid-template-columns: auto minmax(0, 1fr); }
      .side { grid-row: auto; grid-column: 2; margin-top: var(--vg-s-2); }
    }
    @media (prefers-reduced-motion: reduce) { .run { animation: none; } }
  `;

  constructor() {
    super();
    this._seen = new Set();
    // Looked at = the pointer left the row after being on it, or focus left it.
    this.shadowRoot.addEventListener('pointerout', (e) => {
      const li = e.target.closest?.('li[data-new]');
      if (li && !(e.relatedTarget && li.contains(e.relatedTarget))) this.markSeen([li.dataset.id]);
    });
  }

  changed(name) { if (name === 'lastSeen') this._seen = new Set(); }

  get fresh() { return changedSince(this.items, toMs(this.lastSeen), this._seen); }

  render() {
    const items = this.items || [], fresh = new Set(this.fresh);
    return html`
      <section class="cl" aria-label="Checklist: ${progressLabel(items, this.agent)}">
        ${items.length ? html`<header class="top">
          <span class="grow">${(() => { const [first, ...rest] = progressLabel(items, this.agent).split(' · '); return html`<b>${first}</b>${rest.length ? ` · ${rest.join(' · ')}` : ''}`; })()}</span>
          ${fresh.size ? html`<span class="away"><span class="pip" aria-hidden="true"></span>${plural(fresh.size, 'item')} changed while you were away
            <button class="btn btn-ghost btn-sm" data-click="onChecklistSeenAll">Mark as seen</button></span>` : ''}
        </header>` : ''}
        ${items.length ? html`<ul>${items.map((it) => this.renderItem(it, fresh.has(it.id)))}</ul>`
          : html`<p class="none">Nothing on the list yet. ${this.readonly ? '' : 'Add the first item below, or ask the agent to plan the work.'}</p>`}
        ${this.readonly ? '' : html`
          <form class="add" data-submit="onChecklistAdd">
            <label class="sr-only" for="new">New item</label>
            <input class="field" id="new" data-keep autocomplete="off" placeholder="Add an item">
            <button class="btn" type="submit">${cicon('plus', 14)} Add</button>
          </form>`}
      </section>
    `;
  }

  renderItem(it, isNew) {
    const st = STATUS[it.status] ? it.status : 'todo';
    const mine = it.owner === 'you';
    const at = toMs(it.changedAt);
    return html`
      <li data-key="${it.id}" data-id="${it.id}" data-status="${st}" ${isNew ? html`data-new` : ''} data-focusout="onChecklistRowBlur">
        <input type="checkbox" id="c-${it.id}" data-change="onChecklistTick" data-id="${it.id}" ${st === 'done' ? html`checked` : ''} ${this.readonly ? html`disabled` : ''}>
        <label for="c-${it.id}">${it.label}</label>
        <div class="side">
          ${this.readonly || st === 'done' ? '' : html`
            <button class="btn btn-ghost btn-sm" data-click="onChecklistReassign" data-id="${it.id}"
              aria-label="${mine ? `Give “${it.label}” to ${this.agent}` : `Take over “${it.label}”`}">${cicon(mine ? 'agent' : 'user', 14)} ${mine ? 'Give to agent' : 'Take over'}</button>`}
        </div>
        <p class="meta">
          <span>${cicon(mine ? 'user' : 'agent', 12)} ${mine ? 'You' : this.agent}</span>
          <span class="st" data-s="${st}">${st === 'doing' ? html`<span class="run" aria-hidden="true"></span>` : st === 'blocked' ? cicon('alert', 12) : st === 'done' ? cicon('check', 12) : ''} ${STATUS[st].label}${it.note ? `: ${it.note}` : ''}</span>
          ${it.evidence ? (it.evidence.href
            ? html`<a href="${it.evidence.href}">${cicon('link', 12)} ${it.evidence.label || 'Evidence'}</a>`
            : html`<span>${cicon('file', 12)} ${it.evidence.label}</span>`) : ''}
        </p>
        ${isNew ? html`<p class="newmark"><span class="pip" aria-hidden="true"></span><span>Changed by ${it.changedBy} while you were away${at ? html`, at <time class="mono">${formatTime(at)}</time>` : ''}</span></p>` : ''}
      </li>
    `;
  }

  /* ---------- behaviour ---------- */

  commit(next, detail) {
    if (!this.emit('vg-checklist-change', { items: next, ...detail }, { cancelable: true })) { this.requestUpdate(); return false; }
    this.items = next;
    return true;
  }

  onChecklistTick(_e, el) {
    const id = el.dataset.id, it = (this.items || []).find((i) => i.id === id);
    if (!it) return;
    const status = el.checked ? 'done' : 'todo';
    if (this.commit(setItemStatus(this.items, id, status), { id, change: 'status', status })) announce(`${it.label}: ${STATUS[status].label.toLowerCase()}`);
    else el.checked = !el.checked;
  }

  onChecklistReassign(_e, el) {
    const id = el.dataset.id, it = (this.items || []).find((i) => i.id === id);
    if (!it) return;
    const owner = it.owner === 'you' ? 'agent' : 'you';
    if (this.commit(setItemOwner(this.items, id, owner), { id, change: 'owner', owner })) {
      announce(owner === 'you' ? `You took over: ${it.label}` : `Given to ${this.agent}: ${it.label}`);
    }
  }

  onChecklistAdd(e) {
    e.preventDefault();
    const input = this.$('#new');
    const next = addItem(this.items || [], input.value);
    if (next === (this.items || [])) { input.focus(); return; }
    const made = next[next.length - 1];
    if (this.commit(next, { id: made.id, change: 'add' })) {
      input.value = '';
      announce(`Added: ${made.label}`);
    }
    input.focus();
  }

  onChecklistRowBlur(e, li) {
    if (!li.hasAttribute('data-new') || (e.relatedTarget && li.contains(e.relatedTarget))) return;
    this.markSeen([li.dataset.id]);
  }
  onChecklistSeenAll() { this.markSeen(this.fresh); }

  /** Clear the "changed while you were away" mark on these items. */
  markSeen(ids) {
    const fresh = ids.filter((id) => !this._seen.has(id));
    if (!fresh.length) return;
    for (const id of fresh) this._seen.add(id);
    this.emit('vg-checklist-seen', { ids: fresh, remaining: this.fresh.length });
    this.requestUpdate();
  }
}

define('vg-checklist-artifact', VgChecklistArtifact);
