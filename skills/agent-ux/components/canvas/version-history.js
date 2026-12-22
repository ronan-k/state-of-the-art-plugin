// <vg-version-history> — the versions of one artifact as a line with stations: who, when, and what
// changed (computed from the diff). Restoring is never destructive: it adds the old text as a new
// version. Any two versions can be compared; the comparison opens a <vg-diff>.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import * as V from './versions.js';
import { cicon, plural, toMs } from './_util.js';
import './diff-view.js';

export class VgVersionHistory extends VgElement {
  static props = {
    /** Oldest first: [{ id?, text, author: 'you' | agent name, label?, at }] */
    versions: Array,
    /** Id of the version being viewed. Default: the latest. */
    current: String,
    /** Versions are prose (proportional diff) rather than code */
    prose: { type: Boolean, default: true },
    /** No Restore buttons */
    readonly: { type: Boolean, default: false },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .vh { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); }
    .top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border); }
    .top p { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .top p b { color: var(--vg-fg); font-weight: 600; }
    .top .btn { margin-left: auto; }
    ol { padding: var(--vg-s-3) 0; }
    li { position: relative; display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 0 var(--vg-s-4); padding: var(--vg-s-3) var(--vg-s-5) var(--vg-s-3) 0; }
    /* The line and its stations */
    li::before { content: ""; position: absolute; left: 21px; top: 0; bottom: 0; width: 2px; background: var(--vg-line-strong); }
    li:first-child::before { top: 16px; } li:last-child::before { bottom: calc(100% - 16px); }
    .stop { position: relative; z-index: 1; justify-self: center; margin-top: 5px; width: 12px; height: 12px; border-radius: var(--vg-radius-pill); background: var(--vg-surface); border: 2px solid var(--vg-line-strong); }
    li[data-who="you"] .stop { border-color: var(--vg-fg); }
    li[data-viewing] .stop { background: var(--vg-ink); border-color: var(--vg-ink); box-shadow: 0 0 0 3px var(--vg-ink-soft); }
    .line1 { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-1) var(--vg-s-4); font-size: var(--vg-text-sm); }
    .line1 .v { font: 600 var(--vg-text-sm) var(--vg-font-mono); }
    .line1 .who { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 550; align-self: center; }
    .line1 time { color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .flag { font-size: var(--vg-text-2xs); font-weight: 600; letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; color: var(--vg-ink); }
    .what { margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-2); overflow-wrap: anywhere; }
    .what b { font-weight: 550; color: var(--vg-fg); }
    .acts { display: flex; align-items: center; gap: var(--vg-s-2); align-self: start; }
    .pick { display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: var(--vg-control-h-sm); padding: 0 var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); cursor: pointer; border-radius: var(--vg-radius); }
    .pick:hover { background: var(--vg-surface-2); }
    .pick input { accent-color: var(--vg-ink); margin: 0; width: 14px; height: 14px; }
    .confirm {
      grid-column: 2 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); margin-top: var(--vg-s-3);
      padding: var(--vg-s-4) var(--vg-s-5); border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-surface-2); font-size: var(--vg-text-sm);
    }
    .confirm .grow { min-width: 18ch; }
    .cmp { border-top: var(--vg-border); padding: var(--vg-s-5); }
    .cmp .head { display: flex; align-items: center; gap: var(--vg-s-4); margin-bottom: var(--vg-s-4); }
    .cmp h3 { font: 600 var(--vg-text-md) / var(--vg-leading-tight) var(--vg-font-sans); }
    .cmp h3:focus-visible { box-shadow: var(--vg-focus); }
    .none { padding: var(--vg-s-5); color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    @container (max-width: 520px) {
      li { grid-template-columns: 36px minmax(0, 1fr); }
      li::before { left: 17px; }
      .acts { grid-column: 2; margin-top: var(--vg-s-2); margin-left: calc(var(--vg-s-3) * -1); }
      .cmp { padding: var(--vg-s-4) var(--vg-s-3); }
    }
  `;

  constructor() {
    super();
    this._h = V.createHistory([]);
    this._picked = [];
    this._confirm = null;
    this._cmp = null;
  }

  changed(name, value) {
    if (name === 'versions') {
      this._h = V.createHistory(value || []);
      if (this.current && V.getVersion(this._h, this.current)) this._h = V.select(this._h, this.current);
      this._picked = this._picked.filter((id) => V.getVersion(this._h, id));
      this._confirm = null;
    }
    if (name === 'current' && value && V.getVersion(this._h, value)) this._h = V.select(this._h, value);
  }

  /** The history model (see canvas/versions.js). */
  get history() { return this._h; }

  render() {
    const h = this._h, list = [...h.versions].reverse(), latest = h.versions[h.versions.length - 1];
    const cmp = this._cmp && V.compare(h, ...this._cmp);
    const two = this._picked.length === 2 ? V.compare(h, ...this._picked) : null;
    return html`
      <section class="vh" aria-label="Version history, ${plural(h.versions.length, 'version')}">
        <header class="top">
          <p><b>${plural(h.versions.length, 'version')}</b>${h.versions.length ? html` · viewing ${V.describe(h)}` : ''}</p>
          ${h.versions.length > 1 ? html`
            <button class="btn btn-sm" data-click="onVersionCompare" ${two ? '' : html`aria-disabled="true"`}>
              ${cicon('compare', 14)} ${two ? `Compare v${two.from.n} with v${two.to.n}` : this._picked.length === 1 ? 'Pick one more to compare' : 'Pick two to compare'}
            </button>` : ''}
        </header>
        ${list.length ? html`
          <ol reversed>
            ${list.map((v) => {
              const mine = v.author === 'you', viewing = v.id === h.current, at = toMs(v.at);
              const asking = this._confirm === v.id;
              return html`
                <li data-key="${v.id}" data-who="${mine ? 'you' : 'agent'}" ${viewing ? html`data-viewing aria-current="true"` : ''}>
                  <span class="stop" aria-hidden="true"></span>
                  <div>
                    <p class="line1">
                      <span class="v">v${v.n}</span>
                      <span class="who">${cicon(mine ? 'user' : 'agent', 14)} ${mine ? 'You' : v.author}</span>
                      ${at ? html`<time>${formatTime(at)}</time>` : ''}
                      ${v === latest ? html`<span class="flag">Latest</span>` : ''}
                      ${viewing && v !== latest ? html`<span class="flag">Viewing</span>` : ''}
                    </p>
                    <p class="what">${v.label ? html`<b>${v.label}</b> · ` : ''}${V.changeSummary(h, v.id)}</p>
                  </div>
                  <div class="acts">
                    ${h.versions.length > 1 ? html`
                      <label class="pick"><input type="checkbox" data-change="onVersionPick" data-id="${v.id}" ${this._picked.includes(v.id) ? html`checked` : ''}
                        aria-label="Compare v${v.n}"> Compare</label>` : ''}
                    ${viewing ? '' : html`<button class="btn btn-ghost btn-sm" data-click="onVersionView" data-id="${v.id}" aria-label="View v${v.n}">View</button>`}
                    ${this.readonly || v === latest ? '' : html`<button class="btn btn-sm" data-click="onVersionAskRestore" data-id="${v.id}" aria-expanded="${asking ? 'true' : 'false'}" aria-label="Restore v${v.n}">${cicon('history', 14)} Restore</button>`}
                  </div>
                  ${asking ? html`
                    <div class="confirm" role="group" aria-label="Restore v${v.n}">
                      <span class="grow">Bring v${v.n} back as <b>v${h.versions.length + 1}</b>. Nothing is deleted: v${v.n + 1}${latest.n > v.n + 1 ? `–v${latest.n}` : ''} stay${latest.n > v.n + 1 ? '' : 's'} in the history.</span>
                      <button class="btn btn-sm btn-primary" data-click="onVersionRestore" data-id="${v.id}">Restore v${v.n}</button>
                      <button class="btn btn-sm btn-ghost" data-click="onVersionCancelRestore" data-id="${v.id}">Cancel</button>
                    </div>` : ''}
                </li>`;
            })}
          </ol>` : html`<p class="none">No versions yet. The first one appears when the draft is written.</p>`}
        ${cmp ? html`
          <div class="cmp" data-key="cmp">
            <div class="head">
              <h3 class="grow" id="cmph" tabindex="-1">v${cmp.from.n} compared with v${cmp.to.n}</h3>
              <button class="btn btn-ghost btn-sm" data-click="onVersionCompareClose">${cicon('x', 14)} Close comparison</button>
            </div>
            <vg-diff readonly ${this.prose ? html`prose` : ''} before="${cmp.before}" after="${cmp.after}" before-label="v${cmp.from.n}" after-label="v${cmp.to.n}"></vg-diff>
          </div>` : ''}
      </section>
    `;
  }

  onVersionPick(_e, el) {
    const id = el.dataset.id;
    if (el.checked) this._picked = [...this._picked.filter((p) => p !== id), id].slice(-2);
    else this._picked = this._picked.filter((p) => p !== id);
    this.requestUpdate();
  }

  onVersionCompare() {
    if (this._picked.length !== 2) { announce('Pick two versions to compare'); return; }
    const c = V.compare(this._h, ...this._picked);
    this._cmp = [c.from.id, c.to.id];
    this.emit('vg-version-compare', { from: c.from.id, to: c.to.id, summary: c.summary });
    this.update();
    this.$('#cmph')?.focus();
    announce(`v${c.from.n} compared with v${c.to.n}. ${c.summary}`);
  }
  onVersionCompareClose() { this._cmp = null; this.update(); this.$('.top .btn')?.focus(); }

  onVersionView(_e, el) {
    const v = V.getVersion(this._h, el.dataset.id);
    if (!v || !this.emit('vg-version-select', { id: v.id, version: v }, { cancelable: true })) return;
    this._h = V.select(this._h, v.id);
    this.current = v.id;
    announce(`Viewing ${V.describe(this._h)}`);
  }

  onVersionAskRestore(_e, el) {
    this._confirm = this._confirm === el.dataset.id ? null : el.dataset.id;
    this.update();
    this.$('.confirm .btn-primary')?.focus();
  }
  onVersionCancelRestore(_e, el) {
    this._confirm = null;
    this.update();
    this.$(`li[data-key="${CSS.escape(el.dataset.id)}"] [data-click="onVersionAskRestore"]`)?.focus();
  }

  onVersionRestore(_e, el) {
    const v = V.getVersion(this._h, el.dataset.id);
    if (!v || this.readonly) return;
    if (!this.emit('vg-version-restore', { id: v.id, version: v }, { cancelable: true })) return;
    this._h = V.restore(this._h, v.id);
    this._confirm = null;
    const made = V.currentVersion(this._h);
    this._v.versions = this._h.versions;   // keep the prop in step without rebuilding the model
    this._v.current = made.id;
    this.emit('vg-version-change', { versions: this._h.versions, current: made.id, text: made.text, restoredFrom: v.id });
    this.update();
    this.$(`li[data-key="${CSS.escape(made.id)}"] button, .top .btn`)?.focus();
    announce(`Restored v${v.n} as v${made.n}. Nothing was deleted.`);
  }
}

define('vg-version-history', VgVersionHistory);
