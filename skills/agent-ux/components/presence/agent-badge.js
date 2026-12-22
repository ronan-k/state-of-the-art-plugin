// <vg-agent-badge> — the agent's identity wherever it works: its mark, name and role, which model
// runs it, how much it may do alone, and (one click away) what it can reach and who operates it.
import { VgElement, define, html, css, nextId, trapFocus, TIERS } from '../core/element.js';
import { icon } from '../core/icons.js';
import { STATES, STATE_LABELS } from './state-machine.js';
import './presence.js';

/** Autonomy levels, least to most. `autonomy` accepts one of these keys or any plain sentence. */
export const AUTONOMY = {
  observe: { rank: 1, label: 'Read only', detail: 'Looks things up. Changes nothing.' },
  suggest: { rank: 2, label: 'Suggests, you act', detail: 'Drafts and proposes. You make every change yourself.' },
  ask: { rank: 3, label: 'Asks before costly actions', detail: 'Makes reversible changes alone and leaves a receipt. Asks you before anything costly or permanent.' },
  auto: { rank: 4, label: 'Acts alone', detail: 'Carries out the whole task and reports afterwards.' },
};
const RANKS = 4;

export class VgAgentBadge extends VgElement {
  static props = {
    /** The agent's name: "Refund agent" */
    name: String,
    /** What it is for: "Refund desk assistant" */
    role: String,
    /** Model that runs it */
    model: String,
    /** Version of the agent's configuration */
    version: String,
    /** observe | suggest | ask | auto, or your own sentence */
    autonomy: String,
    /** Presence state shown by the mark */
    state: { type: String, default: 'idle' },
    /** What the state means right now: "Searching order history" */
    stateLabel: String,
    /** full | compact */
    variant: { type: String, default: 'full', reflect: true },
    /** What it can reach: ["Order history"] or [{ label, tier: 'read'|'write'|'costly', detail }] */
    reach: Array,
    /** What it cannot reach, when worth saying: ["Card numbers"] */
    cannot: Array,
    /** Who operates it and answers for it: "Support operations, Northwind" */
    operator: String,
    /** How to reach the operator: an email address or URL */
    contact: String,
    /** Details popover is open */
    open: { type: Boolean, default: false, reflect: true },
  };

  static styles = css`
    :host { display: inline-block; position: relative; max-width: 100%; container-type: normal; }
    :host(:not([variant="compact"])) { display: block; container-type: inline-size; }
    .badge {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-3) var(--vg-s-6);
      padding: var(--vg-s-5) var(--vg-s-6); background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
    }
    .name { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    .role { color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .now { font-size: var(--vg-text-sm); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .facts {
      grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-7);
      padding-top: var(--vg-s-4); margin-top: var(--vg-s-2); border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-2);
    }
    .fact { display: inline-flex; align-items: center; gap: var(--vg-s-3); min-width: 0; }
    .model { color: var(--vg-fg-3); }
    .pips { display: inline-flex; gap: 2px; align-items: flex-end; }
    .pip { width: 4px; height: 10px; border: 1px solid var(--vg-ink); border-radius: 1px; }
    .pip.on { background: var(--vg-ink); }

    .chip {
      display: inline-flex; align-items: center; gap: var(--vg-s-3); max-width: 100%; height: var(--vg-control-h); padding: 0 var(--vg-s-4) 0 var(--vg-s-3);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); cursor: pointer;
      font-size: var(--vg-text-sm); font-weight: 550;
      transition: background var(--vg-dur-1) var(--vg-ease-out);
    }
    .chip:hover { background: var(--vg-surface-2); }
    .chip:focus-visible { border-radius: var(--vg-radius); }
    .chip .faint { font-weight: 400; font-size: var(--vg-text-xs); }
    .chip svg.vg-i { color: var(--vg-fg-3); }

    .pop {
      position: absolute; z-index: 20; top: calc(100% + var(--vg-s-3)); left: 0; width: min(380px, 92vw);
      padding: var(--vg-s-6); background: var(--vg-surface); border-radius: var(--vg-radius); box-shadow: var(--vg-shadow-pop);
      animation: pop var(--vg-dur-2) var(--vg-ease-out);
    }
    :host(:not([variant="compact"])) .pop { left: auto; right: 0; }
    @keyframes pop { from { opacity: 0; transform: translateY(-4px); } }
    .pop header { display: flex; align-items: flex-start; gap: var(--vg-s-4); margin-bottom: var(--vg-s-5); }
    .pop h2 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    .pop h3 { margin: var(--vg-s-6) 0 var(--vg-s-3); }
    dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--vg-s-3) var(--vg-s-6); font-size: var(--vg-text-sm); }
    dt { color: var(--vg-fg-3); }
    dd { min-width: 0; overflow-wrap: anywhere; }
    dd small { display: block; color: var(--vg-fg-2); font-size: var(--vg-text-xs); margin-top: var(--vg-s-1); }
    .reach li { display: flex; align-items: baseline; gap: var(--vg-s-4); padding: var(--vg-s-3) 0; border-top: var(--vg-border); font-size: var(--vg-text-sm); }
    .reach li:first-child { border-top: 0; }
    .reach .grow small { display: block; color: var(--vg-fg-2); font-size: var(--vg-text-xs); }
    .reach .no { color: var(--vg-fg-2); }
    .none { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
    @container (max-width: 420px) {
      .badge { grid-template-columns: auto minmax(0, 1fr); }
      .badge > .open { grid-column: 1 / -1; justify-self: start; }
    }
  `;

  constructor() {
    super();
    this._popId = nextId('vg-badge-pop');
    this._returnFocus = true;
    this._outside = (e) => {
      if (!this.open || e.composedPath().includes(this)) return;
      this._returnFocus = false; // the user clicked something else: leave focus there
      this.close();
    };
  }

  disconnected() {
    document.removeEventListener('pointerdown', this._outside);
    this._release?.();
    this._release = null;
  }

  get _state() { return STATES.includes(this.state) ? this.state : 'idle'; }

  changed(name, value) {
    if (name !== 'open') return;
    if (value) document.addEventListener('pointerdown', this._outside);
    else document.removeEventListener('pointerdown', this._outside);
  }

  updated() {
    const pop = this.$('.pop');
    if (pop && !this._release) {
      this._release = trapFocus(pop);
      pop.querySelector('button')?.focus();
    } else if (!pop && this._release) {
      const release = this._release;
      this._release = null;
      release();
      // trapFocus restores focus to the host, which cannot take it: hand it to the opener.
      if (this._returnFocus) this.$('[aria-haspopup]')?.focus();
      this._returnFocus = true;
    }
  }

  _autonomy() {
    const a = AUTONOMY[this.autonomy];
    return a || (this.autonomy ? { rank: 0, label: this.autonomy, detail: '' } : null);
  }

  _pips(rank) {
    if (!rank) return '';
    return html`<span class="pips" aria-hidden="true">${Array.from({ length: RANKS }, (_, i) => html`<span class="pip ${i < rank ? 'on' : ''}"></span>`)}</span>`;
  }

  render() {
    const name = this.name || 'Agent';
    const now = this.stateLabel || STATE_LABELS[this._state];
    const auto = this._autonomy();
    const modelLine = [this.model, this.version && `v${String(this.version).replace(/^v/i, '')}`].filter(Boolean).join(' · ');
    const expanded = this.open ? 'true' : 'false';

    const trigger = this.variant === 'compact'
      ? html`<button class="chip" data-click="toggle" aria-haspopup="dialog" aria-expanded="${expanded}" aria-controls="${this._popId}" aria-label="${name}: ${now}. Show details">
          <vg-presence size="16" state="${this._state}" decorative></vg-presence>
          <span class="truncate">${name}</span>
          ${auto ? html`<span class="faint truncate">${auto.label}</span>` : ''}
          ${icon('chevron-down', 12)}
        </button>`
      : html`<div class="badge">
          <vg-presence size="40" state="${this._state}" decorative></vg-presence>
          <div>
            <div class="name">${name}</div>
            ${this.role ? html`<div class="role">${this.role}</div>` : ''}
            <div class="now">${now}</div>
          </div>
          <button class="btn btn-sm open" data-click="toggle" aria-haspopup="dialog" aria-expanded="${expanded}" aria-controls="${this._popId}">${icon('info', 14)} Details</button>
          <div class="facts">
            ${auto ? html`<span class="fact"><span class="caps">Autonomy</span>${this._pips(auto.rank)}<span>${auto.label}</span></span>` : ''}
            ${modelLine ? html`<span class="fact model mono" title="Model and version">${modelLine}</span>` : ''}
          </div>
        </div>`;

    return html`${trigger}${this.open ? this._popover(name, now, auto, modelLine) : ''}`;
  }

  _popover(name, now, auto, modelLine) {
    const reach = (this.reach || []).map((r) => (typeof r === 'string' ? { label: r } : r));
    const cannot = this.cannot || [];
    return html`
      <div class="pop" id="${this._popId}" role="dialog" aria-label="About ${name}" data-keydown="onKey">
        <header>
          <div class="grow">
            <h2>${name}</h2>
            ${this.role ? html`<div class="role">${this.role}</div>` : ''}
          </div>
          <button class="btn btn-ghost btn-icon btn-sm" data-click="close" aria-label="Close details">${icon('x', 14)}</button>
        </header>
        <dl>
          <dt>Right now</dt><dd>${now}</dd>
          <dt>Operated by</dt>
          <dd>${this.operator || html`<span class="none">Not stated</span>`}
            ${this.contact ? html`<small>${this.contact}</small>` : ''}</dd>
          <dt>Autonomy</dt>
          <dd>${auto ? html`${this._pips(auto.rank)} ${auto.label}${auto.detail ? html`<small>${auto.detail}</small>` : ''}` : html`<span class="none">Not stated</span>`}</dd>
          <dt>Model</dt><dd class="mono">${modelLine || html`<span class="none">Not stated</span>`}</dd>
        </dl>
        <h3 class="caps">Can reach</h3>
        ${reach.length
          ? html`<ul class="reach">${reach.map((r) => html`<li>
              <span class="grow">${r.label}${r.detail ? html`<small>${r.detail}</small>` : ''}</span>
              ${TIERS[r.tier] ? html`<span class="tier" data-tier="${r.tier}">${TIERS[r.tier].label}</span>` : ''}
            </li>`)}</ul>`
          : html`<p class="none">Nothing listed. Ask the operator before relying on it.</p>`}
        ${cannot.length
          ? html`<h3 class="caps">Cannot reach</h3>
              <ul class="reach">${cannot.map((c) => html`<li class="no">${icon('lock', 14)} <span class="grow">${typeof c === 'string' ? c : c.label}</span></li>`)}</ul>`
          : ''}
      </div>
    `;
  }

  toggle() { this.open ? this.close() : this.show(); }

  /** Open the details popover. */
  show() {
    if (this.open) return;
    this.open = true;
    this.emit('vg-badge-toggle', { open: true });
  }

  /** Close it; focus returns to the button that opened it. */
  close() {
    if (!this.open) return;
    this.open = false;
    this.emit('vg-badge-toggle', { open: false });
  }

  onKey(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      this.close();
    }
  }
}

define('vg-agent-badge', VgAgentBadge);
