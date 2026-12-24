// <vg-async> — one region, every state it can be in. Put the content for each state in a named
// slot; drive it with a `state` attribute, or hand it a `load` function and it runs the state
// machine (no skeleton flash on fast responses, latest request wins).
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { createAsync, countOf } from './async-machine.js';
import { asyncMessage } from './format.js';
import { deepActive } from './_util.js';
import './skeleton.js';
import './error.js';

const VIEWS = ['idle', 'loading', 'ready', 'empty', 'error', 'refreshing', 'partial'];

export class VgAsync extends VgElement {
  static props = {
    /** Force a state: loading | ready | empty | error | refreshing | partial. Empty: the `load` machine decides. */
    state: { type: String, default: '', reflect: true },
    /** What is being loaded, plural, for announcements: "refund requests" */
    label: { type: String, default: 'items' },
    /** Singular of label: "refund request" */
    labelOne: String,
    /** Number of items loaded, for "Loaded 12 orders". Default: counted from the load result. */
    count: { type: Number, default: -1 },
    /** ms before any loading UI (fast answers show none) */
    delay: { type: Number, default: 150 },
    /** ms the loading UI stays once shown */
    minVisible: { type: Number, default: 400 },
    /** Don't announce state changes (a parent already does) */
    quiet: Boolean,
  };

  static styles = css`
    :host { display: block; position: relative; }
    .body { position: relative; }
    .body:focus-visible { border-radius: var(--vg-radius); }
    .refresh {
      position: absolute; top: var(--vg-s-3); right: var(--vg-s-3); z-index: 1;
      display: inline-flex; align-items: center; gap: var(--vg-s-3); height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
      font-size: var(--vg-text-xs); color: var(--vg-fg-2);
      animation: in var(--vg-dur-2) var(--vg-ease-out);
    }
    /* linear on purpose: a spinner turns at constant speed; an eased turn would pulse once per lap. */
    .refresh svg { animation: turn calc(var(--vg-dur-3) * 3) linear infinite; }
    @keyframes in { from { opacity: 0; transform: translateY(-4px); } }
    @keyframes turn { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .refresh svg { animation: none; } }
    .line { padding: var(--vg-s-5) 0; color: var(--vg-fg-2); }
  `;

  constructor() {
    super();
    this._load = null;
    this._machine = null;
    this._last = '';
    this.addEventListener('vg-retry', (e) => {
      if (!this._machine || e.defaultPrevented) return;
      e.stopPropagation();
      this.retry();
    });
  }

  /** async ({ signal, attempt }) => data. Setting it starts the first load. */
  get load() { return this._load; }
  set load(fn) {
    this._load = fn;
    this._unsub?.();
    this._machine = null;
    if (typeof fn !== 'function') return;
    this._machine = createAsync({ load: (ctx) => this._load(ctx), delay: this.delay, minVisible: this.minVisible });
    this._unsub = this._machine.subscribe(() => this._sync());
    if (this._connected) this.run();
  }

  /** The machine's state: { status, view, data, error, attempt, busy, stale } */
  get machine() { return this._machine?.state || null; }

  /** What is on screen now. */
  get view() {
    if (VIEWS.includes(this.state)) return this.state;
    return this._machine ? this._machine.state.view : 'ready';
  }

  connected() {
    // A property set before upgrade.
    if (Object.prototype.hasOwnProperty.call(this, 'load')) {
      const fn = this.load;
      delete this.load;
      this.load = fn;
    } else if (this._machine && this._machine.state.status === 'idle') this.run();
    this._last = this.view;
    this._reflect();
  }
  disconnected() { this._machine?.cancel(); }

  /** Load (again). Stale content stays visible while it refreshes. */
  run() { return this._machine?.run(); }
  /** Load again after an error, counting the attempt. */
  retry() { return this._machine?.retry(); }

  changed(name) {
    if (name === 'state') this._sync();
  }

  _sync() {
    if (!this._connected) return;
    if (this.matches(':focus-within')) this._keepFocus = true;
    this._reflect();
    const view = this.view;
    const m = this._machine?.state;
    if (m) {
      // The request finished (even if the view did not change, e.g. a fast refresh).
      if (this._wasBusy && !m.busy) this.emit('vg-async-settled', { status: m.status, data: m.data, error: m.error });
      this._wasBusy = m.busy;
    }
    if (view !== this._last) {
      const from = this._last;
      this._last = view;
      const data = this._machine?.state.data;
      const count = this.count >= 0 ? this.count : this._machine && !this.state ? countOf(data) : -1;
      if (!this.quiet) {
        const msg = asyncMessage(view, { label: this.label, labelOne: this.labelOne, count });
        if (msg) announce(msg);
      }
      this.emit('vg-async-state', { state: view, from, data, error: this._machine?.state.error || null });
    }
    this.requestUpdate();
  }

  _reflect() {
    const busy = this.view === 'loading' || this.view === 'refreshing' || (!this.state && !!this._machine?.state.busy);
    this.setAttribute('aria-busy', busy ? 'true' : 'false');
    this.setAttribute('data-view', this.view);
  }

  render() {
    const v = this.view;
    const showReady = v === 'ready' || v === 'refreshing' || v === 'partial';
    return html`
      <div class="body" tabindex="-1">
        ${v === 'refreshing' ? html`<div class="refresh" data-key="refresh">${icon('refresh', 14)} Updating ${this.label}…</div>` : ''}
        ${v === 'loading'
          ? html`<div data-key="loading"><slot name="loading"><vg-skeleton variant="row" rows="3"></vg-skeleton></slot></div>`
          : ''}
        ${v === 'empty' ? html`<div data-key="empty"><slot name="empty"><p class="line">No ${this.label} yet.</p></slot></div>` : ''}
        ${v === 'error'
          ? html`<div data-key="error"><slot name="error"><vg-error heading="Couldn’t load ${this.label}" message="Nothing was changed. Check your connection and try again."></vg-error></slot></div>`
          : ''}
        ${v === 'partial' ? html`<div data-key="partial"><slot name="partial"></slot></div>` : ''}
        ${showReady ? html`<div data-key="ready"><slot name="ready"></slot><slot></slot></div>` : ''}
      </div>
    `;
  }

  updated() {
    // Focus was inside a state that just went away (the user pressed Retry, the button vanished):
    // put it on the error if there is one, otherwise on the region, never on <body>.
    if (!this._keepFocus) return;
    const body = this.$('.body');
    const active = deepActive();
    const onBody = active === body;
    const inside = this.matches(':focus-within');
    // The browser only blurs an element that stopped rendering at the next frame, so check for a box, not just focus.
    const rendered = !!active && active !== document.body && active.getClientRects().length > 0;
    if (inside && rendered && !onBody) { this._keepFocus = false; return; } // focus survived the change
    if (!inside && rendered) { this._keepFocus = false; return; } // the user moved on
    const v = this.view;
    if (v === 'idle') return;
    if (v === 'error') {
      // The error itself, even when the host wrapped it in a layout element.
      let target = null;
      for (const el of this.$('slot[name="error"]')?.assignedElements({ flatten: true }) || []) {
        target = el.matches('vg-error') ? el : el.querySelector('vg-error, button, a[href], [tabindex]');
        if (target) break;
      }
      (target || this.$('vg-error'))?.focus();
      if (deepActive() === active) body?.focus();
    } else body?.focus();
    if (v !== 'loading' && v !== 'refreshing') this._keepFocus = false;
  }
}

define('vg-async', VgAsync);
