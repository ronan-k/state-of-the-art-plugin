// <vg-artifact> — the frame around one thing the agent produced, beside the conversation: what it is,
// what state it is in, who last changed it, which version is shown, at most two actions, and a footer
// that says what accepting or sending will do. A costly action only emits an event: the host gates it.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { cicon, plural, toMs } from './_util.js';

const KIND = {
  document: { label: 'Document', icon: 'doc' },
  email: { label: 'Email draft', icon: 'mail' },
  table: { label: 'Table', icon: 'table' },
  code: { label: 'Code', icon: 'code' },
  form: { label: 'Form', icon: 'form' },
  checklist: { label: 'Checklist', icon: 'list' },
  record: { label: 'Record', icon: 'database' },
};

const STATUS = {
  drafting: { label: 'Drafting', icon: null },
  ready: { label: 'Ready for review', icon: 'circle-dot' },
  edited: { label: 'Edited by you', icon: 'edit' },
  accepted: { label: 'Accepted', icon: 'circle-check' },
  sent: { label: 'Sent', icon: 'check' },
  failed: { label: 'Not sent', icon: 'circle-x' },
};

// Events from the body that mean "the user changed the artifact".
const CHANGE_EVENTS = ['vg-doc-change', 'vg-email-change', 'vg-record-change', 'vg-checklist-change', 'vg-diff-change', 'vg-artifact-input'];
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export class VgArtifact extends VgElement {
  static props = {
    /** Name of the artifact: "Reply to Camille Durand" (not `title`, which browsers show as a tooltip) */
    heading: String,
    /** document | email | table | code | form | checklist | record */
    kind: { type: String, default: 'document', reflect: true },
    /** drafting | ready | edited | accepted | sent | failed */
    status: { type: String, default: 'ready', reflect: true },
    /** Who last changed it: 'you' or the agent's name */
    changedBy: String,
    /** When it was last changed (ms or ISO string) */
    changedAt: String,
    /** The agent's name, for "Refund agent is writing" */
    agent: { type: String, default: 'The agent' },
    /** Version shown, from 1 */
    version: { type: Number, default: 0 },
    /** How many versions exist. 0 or 1: no switcher. */
    versionCount: { type: Number, default: 0 },
    /** What follows "v3 of 5 ·": "edited by you" */
    versionNote: String,
    /** [{ id, label, icon?, tier?, primary?, disabled?, reason? }]. The first two are buttons; more go under "More". */
    actions: Array,
    /** One sentence in the footer on what the main action will do: "Sending emails 1 person and cannot be recalled." */
    consequence: String,
    /** Full view: the artifact covers the page, focus stays inside, Escape leaves */
    expanded: { type: Boolean, default: false, reflect: true },
    /** Hide the full view button */
    noExpand: { type: Boolean, default: false },
    /** Leave the status alone when the user edits the body (the host sets it) */
    manualStatus: { type: Boolean, default: false },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    :host([expanded]) { position: fixed; inset: 0; z-index: 1000; background: var(--vg-bg); padding: var(--vg-s-5); }
    .frame {
      display: flex; flex-direction: column; min-height: 0; height: 100%;
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: hidden;
    }
    :host([expanded]) .frame { max-width: 1120px; margin: 0 auto; box-shadow: var(--vg-shadow-pop); }
    .head {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: var(--vg-s-2) var(--vg-s-4);
      padding: var(--vg-s-5) var(--vg-s-5) var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border);
    }
    .kind { color: var(--vg-fg-3); padding-top: 3px; }
    h2 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; }
    .meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-1) var(--vg-s-4); margin-top: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .state { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 600; color: var(--vg-fg); }
    :host([status="accepted"]) .state, :host([status="sent"]) .state { color: var(--vg-ok); }
    :host([status="failed"]) .state { color: var(--vg-fail); }
    :host([status="drafting"]) .state { color: var(--vg-ink); }
    .pulse { width: 8px; height: 8px; border-radius: var(--vg-radius-pill); background: currentColor; animation: pulse calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate; }
    @keyframes pulse { from { opacity: 0.35; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
    .tools { display: flex; align-items: center; gap: var(--vg-s-3); position: relative; }
    .ver {
      grid-column: 2 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2);
      margin: var(--vg-s-1) 0 0 calc(var(--vg-s-3) * -1);
    }
    .ver .where { font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin: 0 var(--vg-s-2); font-variant-numeric: tabular-nums; }
    .ver .where b { font-weight: 600; color: var(--vg-fg); }
    .menu {
      position: absolute; right: 0; top: calc(100% + var(--vg-s-2)); z-index: 4; min-width: 180px; padding: var(--vg-s-2);
      background: var(--vg-surface); border-radius: var(--vg-radius); box-shadow: var(--vg-shadow-pop);
    }
    .menu button { width: 100%; justify-content: flex-start; }
    .held {
      display: flex; align-items: flex-start; gap: var(--vg-s-3); padding: var(--vg-s-3) var(--vg-s-6);
      background: var(--vg-ink-soft); color: var(--vg-fg); font-size: var(--vg-text-xs); border-bottom: var(--vg-border);
    }
    .held svg { color: var(--vg-ink); margin-top: 1px; }
    .body { flex: 1 1 auto; min-height: 0; overflow: auto; }
    .body[aria-busy="true"] { cursor: progress; }
    .empty { padding: var(--vg-s-7) var(--vg-s-6); color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .foot {
      display: flex; align-items: flex-start; gap: var(--vg-s-3); padding: var(--vg-s-4) var(--vg-s-6);
      border-top: var(--vg-border); background: var(--vg-surface-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2);
    }
    .foot svg { margin-top: 1px; color: var(--vg-fg-3); }
    .foot[data-tier="costly"] svg { color: var(--vg-costly); }
    .guard { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    @container (max-width: 520px) {
      .head { padding-left: var(--vg-s-5); }
      .kind { display: none; }
      .head { grid-template-columns: minmax(0, 1fr); }
      .tools { grid-row: 3; flex-wrap: wrap; margin-top: var(--vg-s-2); }
      .tools #expand { margin-left: auto; }
      .ver { grid-column: 1; }
      .held, .foot { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
    }
    @media (prefers-reduced-motion: reduce) { .pulse { animation: none; } }
  `;

  constructor() {
    super();
    this._held = [];
    this._menu = false;
    this._hasBody = false;
    for (const type of CHANGE_EVENTS) this.addEventListener(type, (e) => this.onBodyChange(e));
    this.addEventListener('input', (e) => {
      // Plain fields slotted in the body: treat typing as a change too.
      // (Components in the body report their own change events; their inner typing is not counted twice.)
      if (e.target !== this && !e.target.localName?.includes('-')) this.onBodyChange(e);
    });
    this.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.expanded && !e.defaultPrevented) { e.preventDefault(); this.setExpanded(false); }
    });
  }

  changed(name, value, old) {
    if (name === 'status' && old === 'drafting' && value !== 'drafting') this.flush();
    if (name === 'expanded') document.documentElement.style.overflow = value ? 'hidden' : '';
  }
  disconnected() { if (this.expanded) document.documentElement.style.overflow = ''; }

  /** Edits the user made while the agent was still writing, oldest first. */
  get heldEdits() { return [...this._held]; }

  /** Hold an edit until the agent finishes (called for you when the body emits a change event while drafting). */
  queueEdit(edit) {
    const i = this._held.findIndex((h) => h.key && h.key === edit.key);
    if (i >= 0) this._held[i] = edit; else this._held.push(edit);
    this.requestUpdate();
  }

  flush() {
    if (!this._held.length) return;
    const edits = this._held;
    this._held = [];
    this.emit('vg-artifact-flush', { edits });
    announce(`${this.agent} finished. ${plural(edits.length, 'edit')} of yours ${edits.length === 1 ? 'was' : 'were'} kept and applied.`);
  }

  onBodyChange(e) {
    if (e.target === this) return;
    if (this.status === 'drafting') {
      const src = e.composedPath()[0];
      this.queueEdit({ type: e.type, key: `${e.type}:${src?.id || src?.name || e.target.localName}`, at: Date.now(), detail: e.detail ?? null, value: src?.value });
      return;
    }
    if (this.manualStatus || !['ready', 'accepted'].includes(this.status)) return;
    if (e.type === 'vg-diff-change') return;
    if (this.emit('vg-artifact-edited', { from: this.status, source: e.type }, { cancelable: true })) {
      this.status = 'edited';
      this.changedBy = 'you';
      this.changedAt = String(Date.now());
    }
  }

  render() {
    const kind = KIND[this.kind] || KIND.document;
    const st = STATUS[this.status] || STATUS.ready;
    const drafting = this.status === 'drafting';
    const at = toMs(this.changedAt);
    const who = this.changedBy === 'you' ? 'you' : this.changedBy;
    const actions = (this.actions || []).filter(Boolean);
    const main = actions.slice(0, 2), more = actions.slice(2);
    const tier = main.find((a) => a.tier === 'costly') ? 'costly' : '';
    const hasVersions = this.versionCount > 1;
    const v = Math.min(Math.max(1, this.version || this.versionCount), Math.max(1, this.versionCount));
    return html`
      ${this.expanded ? html`<span class="guard" tabindex="0" data-guard="start"></span>` : ''}
      <article class="frame" ${this.expanded ? html`role="dialog" aria-modal="true"` : ''} aria-labelledby="h">
        <header class="head">
          <span class="kind" title="${kind.label}">${cicon(kind.icon, 18)}</span>
          <div>
            <h2 id="h">${this.heading || kind.label}</h2>
            <p class="meta">
              <span class="state">${drafting ? html`<span class="pulse" aria-hidden="true"></span>` : cicon(st.icon, 14)} ${drafting ? `${this.agent} is writing` : st.label}</span>
              <span>${kind.label}</span>
              ${who && !drafting ? html`<span>Last changed by ${who}${at ? html` at <time class="mono">${formatTime(at)}</time>` : ''}</span>` : ''}
            </p>
          </div>
          <div class="tools">
            ${more.length ? html`
              <button class="btn btn-ghost btn-icon" id="more" data-click="onArtifactMenu" aria-haspopup="true" aria-expanded="${this._menu ? 'true' : 'false'}" aria-label="More actions">${cicon('dots', 16)}</button>
              ${this._menu ? html`<div class="menu" data-keydown="onArtifactMenuKey">${more.map((a) => this.renderAction(a, true))}</div>` : ''}` : ''}
            ${[...main].reverse().map((a) => this.renderAction(a, false))}
            ${this.noExpand ? '' : html`
              <button class="btn btn-ghost btn-icon" id="expand" data-click="onArtifactExpand" aria-pressed="${this.expanded ? 'true' : 'false'}"
                aria-label="${this.expanded ? 'Leave full view' : 'Open in full view'}" title="${this.expanded ? 'Leave full view (Esc)' : 'Full view'}">${cicon(this.expanded ? 'shrink' : 'expand', 16)}</button>`}
          </div>
          ${hasVersions ? html`
            <div class="ver">
              <button class="btn btn-ghost btn-sm btn-icon" data-click="onArtifactPrev" aria-label="Previous version" ${v <= 1 ? html`disabled` : ''}>${cicon('chevron-left', 14)}</button>
              <span class="where" aria-live="polite"><b>v${v} of ${this.versionCount}</b>${this.versionNote ? ` · ${this.versionNote}` : ''}</span>
              <button class="btn btn-ghost btn-sm btn-icon" data-click="onArtifactNext" aria-label="Next version" ${v >= this.versionCount ? html`disabled` : ''}>${cicon('chevron-right', 14)}</button>
            </div>` : ''}
        </header>
        ${this._held.length ? html`
          <p class="held" role="status">${cicon('clock', 14)}
            <span>${plural(this._held.length, 'edit')} of yours ${this._held.length === 1 ? 'is' : 'are'} held until ${this.agent} finishes writing. Nothing is lost.</span>
          </p>` : ''}
        <div class="body" aria-busy="${drafting ? 'true' : 'false'}" ${drafting ? html`aria-describedby="h"` : ''}>
          <slot data-slot="body"></slot>
          ${this._hasBody ? '' : html`<p class="empty">${drafting ? `${this.agent} has not written anything yet.` : 'Nothing here yet.'}</p>`}
        </div>
        ${this.consequence || this.querySelector(':scope > [slot="footer"]') ? html`
          <footer class="foot" data-tier="${tier}">
            ${cicon(tier === 'costly' ? 'shield' : 'info', 14)}
            <span>${this.consequence}<slot name="footer"></slot></span>
          </footer>` : html`<slot name="footer" hidden></slot>`}
      </article>
      ${this.expanded ? html`<span class="guard" tabindex="0" data-guard="end"></span>` : ''}
    `;
  }

  renderAction(a, inMenu) {
    const costly = a.tier === 'costly';
    // A costly action opens something before it happens: its label ends with an ellipsis.
    const label = costly && !/…$|\.\.\.$/.test(a.label) ? `${a.label}…` : a.label;
    const off = a.disabled || (this.status === 'drafting' && a.tier && a.tier !== 'read');
    const why = a.reason || (off && this.status === 'drafting' ? `Available when ${this.agent} finishes writing` : '');
    return html`<button class="btn ${inMenu ? 'btn-ghost btn-sm' : a.primary ? 'btn-primary btn-sm' : 'btn-sm'}" data-click="onArtifactAction" data-id="${a.id}"
      ${off ? html`aria-disabled="true"` : ''} title="${why}">${a.icon ? cicon(a.icon, 14) : ''} ${label}${why && off ? html`<span class="sr-only">. ${why}</span>` : ''}</button>`;
  }

  updated() {
    const slot = this.$('slot[data-slot="body"]');
    if (slot && !slot._vg) {
      slot._vg = true;
      const check = () => {
        const has = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
        if (has !== this._hasBody) { this._hasBody = has; this.requestUpdate(); }
      };
      slot.addEventListener('slotchange', check);
      check();
    }
    for (const g of this.$$('.guard')) {
      if (g._vg) continue;
      g._vg = true;
      g.addEventListener('focus', () => {
        if (g.dataset.guard === 'end') return (this.$('#expand') || this.$('.frame button'))?.focus();
        const inner = [...this.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null).pop();
        (inner || this.$('#expand'))?.focus();
      });
    }
  }

  /* ---------- behaviour ---------- */

  onArtifactAction(_e, el) {
    const a = (this.actions || []).find((x) => String(x.id) === el.dataset.id);
    if (!a || el.getAttribute('aria-disabled') === 'true') return;
    this._menu = false;
    this.requestUpdate();
    // The component never performs the action. A costly one must go through the host's approval.
    this.emit('vg-artifact-action', { id: a.id, tier: a.tier || 'read', needsApproval: a.tier === 'costly', action: a, held: this.heldEdits });
  }

  onArtifactMenu() {
    this._menu = !this._menu;
    this.update();
    if (this._menu) this.$('.menu button')?.focus();
  }
  onArtifactMenuKey(e) {
    const items = this.$$('.menu button'), i = items.indexOf(this.shadowRoot.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this._menu = false; this.update(); this.$('#more')?.focus(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  }

  onArtifactPrev() { this.goVersion(-1); }
  onArtifactNext() { this.goVersion(1); }
  goVersion(by) {
    const cur = this.version || this.versionCount;
    const next = Math.min(this.versionCount, Math.max(1, cur + by));
    if (next === cur) return;
    if (this.emit('vg-artifact-version', { version: next, from: cur }, { cancelable: true })) this.version = next;
  }

  onArtifactExpand() { this.setExpanded(!this.expanded); }
  setExpanded(on) {
    if (on === this.expanded) return;
    if (!this.emit('vg-artifact-expand', { expanded: on }, { cancelable: true })) return;
    this.expanded = on;
    this.update();
    // The same button toggles both ways, so focus has a home in either state.
    this.$('#expand')?.focus();
    announce(on ? `${this.heading || 'Artifact'} in full view. Escape to leave.` : 'Left full view');
  }
}

define('vg-artifact', VgArtifact);
