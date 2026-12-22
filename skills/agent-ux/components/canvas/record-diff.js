// <vg-record-diff> — before and after of a structured record (a CRM contact, an order, a ticket):
// field label, old value, new value. Unchanged fields are folded away. Each field can be taken or
// refused on its own: "Revert" for a reversible write the agent already made (pairs with a receipt's
// Undo), "Accept / Reject" for a write it proposes.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { diffRecord, recordSummary, recordHeadline, resolveRecord } from './record.js';
import { cicon, changeStyles, plural, marks } from './_util.js';

const KIND = { added: { sign: '+', label: 'Added' }, removed: { sign: '−', label: 'Removed' }, changed: { sign: '±', label: 'Changed' } };

export class VgRecordDiff extends VgElement {
  static props = {
    /** The record before the change */
    before: Object,
    /** The record after the change */
    after: Object,
    /** { 'address.postalCode': 'Postal code' }: labels for paths; others are derived from the path */
    labels: Object,
    /** What the record is: "Contact · Camille Durand" */
    heading: String,
    /** applied: the agent already wrote this, each field can be reverted. proposed: nothing is written yet, each field is accepted or rejected. */
    mode: { type: String, default: 'applied', reflect: true },
    /** No per-field buttons */
    readonly: { type: Boolean, default: false },
    /** Who made or proposes the change */
    agent: { type: String, default: 'The agent' },
  };

  static styles = [changeStyles, css`
    :host { display: block; container-type: inline-size; }
    .rec { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: hidden; }
    .top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border); }
    .top > div:first-child { flex: 1 1 24ch; min-width: 0; }
    h3 { font: 600 var(--vg-text-md) / var(--vg-leading-tight) var(--vg-font-sans); overflow-wrap: anywhere; }
    .sum { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .bulk { display: flex; gap: var(--vg-s-3); margin-left: auto; }
    table { width: 100%; border-collapse: collapse; font-size: var(--vg-text-sm); }
    th, td { text-align: left; vertical-align: top; padding: var(--vg-s-3) var(--vg-s-4); border-bottom: var(--vg-border); }
    thead th { padding-top: var(--vg-s-2); padding-bottom: var(--vg-s-2); background: var(--vg-surface-2); }
    th[scope="row"] { width: 26%; font-weight: 500; color: var(--vg-fg-2); padding-left: var(--vg-s-5); overflow-wrap: anywhere; }
    th[scope="row"] .k { display: block; font: 600 var(--vg-text-2xs) var(--vg-font-mono); margin-top: var(--vg-s-1); }
    tr[data-kind="added"] .k { color: var(--vg-ok); } tr[data-kind="removed"] .k { color: var(--vg-fail); } tr[data-kind="changed"] .k { color: var(--vg-fg-3); }
    td.v { overflow-wrap: anywhere; white-space: pre-wrap; }
    td.old { width: 27%; color: var(--vg-fg-2); }
    td.new { font-weight: 550; }
    td.new .to { display: inline-flex; vertical-align: -2px; margin-right: var(--vg-s-3); color: var(--vg-fg-3); }
    .unset { color: var(--vg-fg-3); font-weight: 400; }
    td.long { font-weight: 400; line-height: var(--vg-leading); }
    td.act { width: 1%; white-space: nowrap; text-align: right; padding-right: var(--vg-s-5); }
    td.act .in { display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    .verdict { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-size: var(--vg-text-xs); font-weight: 600; color: var(--vg-fg-2); margin-right: var(--vg-s-3); }
    .verdict[data-v="accepted"] { color: var(--vg-ok); }
    tr[data-off] td.new, tr[data-off] td.long { color: var(--vg-fg-3); font-weight: 400; text-decoration: line-through; }
    tr[data-off] td.long ins, tr[data-off] td.long del { background: none; box-shadow: none; }
    tr[data-off] td.old { color: var(--vg-fg); font-weight: 550; }
    tr.same th, tr.same td { color: var(--vg-fg-2); font-weight: 400; background: var(--vg-surface); }
    .fold td { padding: 0; border-bottom: 0; }
    .fold button {
      display: flex; align-items: center; gap: var(--vg-s-3); width: 100%; min-height: 34px; padding: 0 var(--vg-s-5);
      border: 0; background: transparent; color: var(--vg-fg-2); font-size: var(--vg-text-xs); cursor: pointer; text-align: left;
    }
    .fold button:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
    .fold button:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    tbody tr:last-child > * { border-bottom: 0; }
    .none { padding: var(--vg-s-5); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    @container (max-width: 560px) {
      thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      table, tbody, tr, th, td { display: block; width: auto; }
      tr { padding: var(--vg-s-3) var(--vg-s-5); border-bottom: var(--vg-border); }
      tr.fold { padding: 0; }
      th, td, th[scope="row"], td.act { padding: 0; border: 0; width: auto; text-align: left; }
      th[scope="row"] { font-size: var(--vg-text-xs); display: flex; gap: var(--vg-s-3); align-items: baseline; }
      th[scope="row"] .k { margin: 0; }
      td.old[data-empty] { display: none; }
      td.act { margin-top: var(--vg-s-3); }
      td.act .in:empty { display: none; }
      .bulk { margin-left: 0; }
    }
  `];

  constructor() {
    super();
    this._decisions = new Map();
    this._showSame = false;
  }

  changed(name) {
    if (name === 'before' || name === 'after' || name === 'labels') { this._fields = null; this._decisions = new Map(); }
    if (name === 'mode') this._decisions = new Map();
  }

  get fields() {
    if (!this._fields) this._fields = diffRecord(this.before, this.after, { labels: this.labels || {} });
    return this._fields;
  }

  /** Is the new value in force for this field? Applied writes are until reverted; proposed ones only once accepted. */
  isOn(path) {
    const d = this._decisions.get(path);
    return this.mode === 'proposed' ? d === 'accepted' : d !== 'reverted';
  }

  /** The record (flat, dotted paths) that results from the decisions so far. */
  get value() {
    return resolveRecord(this.fields, this.fields.filter((f) => f.kind !== 'unchanged' && this.isOn(f.path)).map((f) => f.path));
  }
  get decisions() { return Object.fromEntries(this._decisions); }

  render() {
    const fields = this.fields;
    const changed = fields.filter((f) => f.kind !== 'unchanged'), same = fields.filter((f) => f.kind === 'unchanged');
    const proposed = this.mode === 'proposed';
    const open = changed.filter((f) => (proposed ? !this._decisions.has(f.path) : this.isOn(f.path)));
    const acts = !this.readonly;
    const decided = { accepted: 0, rejected: 0, reverted: 0 };
    for (const d of this._decisions.values()) decided[d]++;
    return html`
      <section class="rec" aria-label="${this.heading || 'Record'}: ${recordSummary(fields)}">
        <header class="top">
          <div>
            ${this.heading ? html`<h3>${this.heading}</h3>` : ''}
            <p class="sum">${fields.length ? recordHeadline(fields, { agent: this.agent, proposed, decided }) : 'No record to compare'}</p>
          </div>
          ${acts && open.length > 1 ? html`
            <div class="bulk">
              ${proposed ? html`
                <button class="btn btn-sm" data-click="onRecordRejectAll">Reject ${open.length === changed.length ? 'all' : `remaining ${open.length}`}</button>
                <button class="btn btn-sm btn-primary" data-click="onRecordAcceptAll">${cicon('check', 14)} Accept ${open.length === changed.length ? 'all' : `remaining ${open.length}`}</button>`
              : html`<button class="btn btn-sm" data-click="onRecordRejectAll">${cicon('undo', 14)} Revert ${open.length === changed.length ? `all ${open.length}` : `remaining ${open.length}`}</button>`}
            </div>` : ''}
        </header>
        ${fields.length ? html`
          <table>
            <thead><tr><th class="caps" scope="col">Field</th><th class="caps" scope="col">Before</th><th class="caps" scope="col">${proposed ? 'Proposed' : 'Now'}</th><th scope="col"><span class="sr-only">Decision</span></th></tr></thead>
            <tbody>
              ${changed.length ? changed.map((f) => this.renderField(f, acts, proposed)) : html`<tr><td colspan="4" class="none">No field changed.</td></tr>`}
              ${same.length ? html`
                <tr class="fold" data-key="fold"><td colspan="4">
                  <button data-click="onRecordFold" aria-expanded="${this._showSame ? 'true' : 'false'}">${cicon(this._showSame ? 'chevron-down' : 'chevron-right', 12)} ${this._showSame ? 'Hide' : 'Show'} ${plural(same.length, 'unchanged field')}</button>
                </td></tr>
                ${this._showSame ? same.map((f) => html`
                  <tr class="same" data-key="s-${f.path}"><th scope="row">${f.label}</th><td class="v" colspan="2">${f.afterText || html`<span class="unset">Not set</span>`}</td><td class="act"></td></tr>`) : ''}` : ''}
            </tbody>
          </table>` : html`<p class="none">Nothing to compare yet.</p>`}
      </section>
    `;
  }

  renderField(f, acts, proposed) {
    const d = this._decisions.get(f.path);
    const off = proposed ? d === 'rejected' : d === 'reverted';
    const k = KIND[f.kind];
    const unset = html`<span class="unset">Not set</span>`;
    return html`
      <tr data-key="f-${f.path}" data-kind="${f.kind}" ${off ? html`data-off` : ''}>
        <th scope="row" title="${f.path}">${f.label}<span class="k">${k.sign} ${k.label}</span></th>
        ${f.words ? html`<td class="v long" colspan="2">${marks(f.words)}</td>`
          : html`
            <td class="v old" ${f.kind === 'added' ? html`data-empty` : ''}>${f.kind === 'added' ? unset : f.beforeText || unset}</td>
            <td class="v new"><span class="to">${cicon('arrow-right', 14, f.kind === 'removed' ? 'removed' : 'changed to')}</span>${f.kind === 'removed' ? unset : f.afterText || unset}</td>`}
        <td class="act"><span class="in">${!acts ? '' : proposed
          ? d ? html`<span class="verdict" data-v="${d}">${cicon(d === 'accepted' ? 'check' : 'x', 12)} ${d === 'accepted' ? 'Accepted' : 'Rejected'}</span><button class="btn btn-ghost btn-sm" data-click="onRecordReopen" data-path="${f.path}" aria-label="Undo decision on ${f.label}">Undo</button>`
            : html`<button class="btn btn-sm" data-click="onRecordReject" data-path="${f.path}" aria-label="Reject ${f.label}">Reject</button><button class="btn btn-sm" data-click="onRecordAccept" data-path="${f.path}" aria-label="Accept ${f.label}">${cicon('check', 14)} Accept</button>`
          : off ? html`<span class="verdict">${cicon('undo', 12)} Reverted</span><button class="btn btn-ghost btn-sm" data-click="onRecordAccept" data-path="${f.path}" aria-label="Apply the change to ${f.label} again">Apply again</button>`
            : html`<button class="btn btn-sm" data-click="onRecordReject" data-path="${f.path}" aria-label="Revert ${f.label} to ${f.beforeText || 'not set'}">${cicon('undo', 14)} Revert</button>`}</span></td>
      </tr>
    `;
  }

  onRecordFold() { this._showSame = !this._showSame; this.requestUpdate(); }
  onRecordAccept(_e, el) { this.decide([el.dataset.path], true); }
  onRecordReject(_e, el) { this.decide([el.dataset.path], false); }
  onRecordReopen(_e, el) { this._decisions.delete(el.dataset.path); this.changedOut(); }
  onRecordAcceptAll() { this.decide(this.fields.filter((f) => f.kind !== 'unchanged' && !this._decisions.has(f.path)).map((f) => f.path), true, true); }
  onRecordRejectAll() {
    const proposed = this.mode === 'proposed';
    this.decide(this.fields.filter((f) => f.kind !== 'unchanged' && (proposed ? !this._decisions.has(f.path) : this.isOn(f.path))).map((f) => f.path), false, true);
  }

  /** Take (true) or refuse (false) the new value of some fields. The host may cancel vg-record-accept / vg-record-revert. */
  decide(paths, take, all = false) {
    if (this.readonly || !paths.length) return false;
    const fields = this.fields.filter((f) => paths.includes(f.path));
    const detail = { paths, all, mode: this.mode, fields: fields.map((f) => ({ path: f.path, label: f.label, kind: f.kind, before: f.before, after: f.after })) };
    if (!this.emit(take ? 'vg-record-accept' : 'vg-record-revert', detail, { cancelable: true })) return false;
    const proposed = this.mode === 'proposed';
    for (const p of paths) {
      if (proposed) this._decisions.set(p, take ? 'accepted' : 'rejected');
      else take ? this._decisions.delete(p) : this._decisions.set(p, 'reverted');
    }
    const what = fields.length === 1 ? fields[0].label : plural(fields.length, 'field');
    announce(proposed ? `${take ? 'Accepted' : 'Rejected'}: ${what}` : `${take ? 'Applied again' : 'Reverted'}: ${what}`);
    this.changedOut();
    return true;
  }

  changedOut() {
    const pending = this.mode === 'proposed' ? this.fields.filter((f) => f.kind !== 'unchanged' && !this._decisions.has(f.path)).length : 0;
    this.emit('vg-record-change', { record: this.value, decisions: this.decisions, pending });
    // The button that was pressed may be gone (Accept became Undo): keep focus on the same row.
    const row = this.shadowRoot.activeElement?.closest('tr')?.dataset.key;
    this.update();
    if (row && !this.shadowRoot.activeElement) (this.$(`tr[data-key="${CSS.escape(row)}"] button`) || this.$('.bulk button') || this.$('.fold button'))?.focus();
  }
}

define('vg-record-diff', VgRecordDiff);
