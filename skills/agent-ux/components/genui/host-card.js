// <vg-host-card> — the frame for a card that is rendered INSIDE someone else's assistant
// (MCP App style). The host owns the conversation; the card gets one job.
// Rules it enforces or flags: at most two actions (a third is dropped), no
// nested scrolling, no tabs, at most one text input, and the current state is written in the card
// itself (idle / working / done / failed), not left to the surrounding chat. Fits 320 to 480 px.
// A card whose action moves money or cannot be taken back says so: set `tier`, and a costly card
// carries its tier mark, a consequence line and who enforces the gate, like <vg-approval>.
// Rule violations never go to the console: read the `violations` property, listen for
// `vg-card-violation`, or set the `dev` attribute to have them written inside the card.
import { VgElement, define, html, css, TIERS } from '../core/element.js';
import { icon } from '../core/icons.js';

const STATES = {
  idle: { icon: 'circle', text: 'Nothing has been sent yet' },
  working: { icon: 'circle-dot', text: 'Working' },
  done: { icon: 'circle-check', text: 'Done' },
  failed: { icon: 'circle-x', text: 'Failed. Nothing was changed' },
};
const TEXT_INPUT = 'textarea, input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="url"], input[type="tel"], input[type="number"], input[type="password"], [contenteditable=""], [contenteditable="true"]';

export class VgHostCard extends VgElement {
  static props = {
    /** The one job of this card: "Refund order #4821" */
    heading: String,
    /** Which app the card comes from, shown small above the heading */
    app: String,
    /** idle | working | done | failed */
    state: { type: String, default: 'idle', reflect: true },
    /** The status line, in plain words: "Refund of 84,00 € sent to Camille Durand" */
    statusText: String,
    /** [{ id, label, primary?, danger? }], two at most */
    actions: Array,
    /** Key/value lines drawn above the slot: [{ label, value }] */
    facts: Array,
    /** Risk tier of the card's primary action: read | write | costly. Shows the tier mark and edge. */
    tier: String,
    /** What pressing the primary action costs, in plain words. A costly card has a default line. */
    consequence: String,
    /** Who refuses the action without this approval: "Refund desk" */
    enforcedBy: String,
    /** Development aid: write rule violations inside the card (the card never logs to the console) */
    dev: Boolean,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; width: 100%; max-width: 480px; min-width: 0; }
    .card { position: relative; background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: clip; }
    /* The tier edge and mark of vg-approval, so a refund looks the same wherever it is asked for. */
    .card[data-tier]::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--vg-read); z-index: 1; }
    .card[data-tier="write"]::before { background: var(--vg-write); }
    .card[data-tier="costly"]::before { background: var(--vg-costly); }
    .card[data-tier][data-closed]::before { background: var(--vg-line-strong); }
    header { padding: var(--vg-s-5) var(--vg-s-6) 0; }
    .app { display: flex; align-items: center; justify-content: space-between; gap: var(--vg-s-3); margin-bottom: var(--vg-s-3); min-height: 18px; }
    dl.facts { display: grid; grid-template-columns: minmax(96px, max-content) minmax(0, 1fr); gap: var(--vg-s-3) var(--vg-s-6); font-size: var(--vg-text-sm); }
    dl.facts dt { color: var(--vg-fg-2); }
    dl.facts dd { overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
    ::slotted(a) { color: var(--vg-ink); text-underline-offset: 2px; }
    dl.facts + slot::slotted(*) { margin-top: var(--vg-s-4); }
    .weight { display: flex; gap: var(--vg-s-3); margin-top: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-costly); }
    .weight svg { margin-top: 2px; flex: none; }
    .weight span { color: var(--vg-fg); }
    .gate { display: flex; gap: var(--vg-s-3); padding: 0 var(--vg-s-6) var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); line-height: var(--vg-leading-tight); }
    .gate svg { flex: none; }
    @container (max-width: 339px) { dl.facts { grid-template-columns: 1fr; gap: 0; } dl.facts dd { margin-bottom: var(--vg-s-3); } }
    h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; }
    .body { padding: var(--vg-s-4) var(--vg-s-6) var(--vg-s-5); font-size: var(--vg-text-md); overflow-wrap: anywhere; }
    .status {
      display: flex; align-items: flex-start; gap: var(--vg-s-3); padding: var(--vg-s-4) var(--vg-s-6);
      border-top: var(--vg-border); background: var(--vg-surface-2);
      font-size: var(--vg-text-sm); font-weight: 550; line-height: var(--vg-leading-tight); color: var(--vg-fg-2); text-wrap: pretty;
    }
    .status svg { margin-top: 1px; }
    :host([state="working"]) .status { color: var(--vg-ink); background: var(--vg-ink-soft); }
    :host([state="done"]) .status { color: var(--vg-ok); background: var(--vg-ok-soft); }
    :host([state="failed"]) .status { color: var(--vg-fail); background: var(--vg-fail-soft); }
    .track { height: 2px; background: var(--vg-ink-soft); overflow: hidden; }
    .track i { display: block; height: 100%; width: 40%; background: var(--vg-ink); animation: slide calc(var(--vg-dur-3) * 4) var(--vg-ease-in-out) infinite; }
    @keyframes slide { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
    @media (prefers-reduced-motion: reduce) { .track i { animation: none; width: 100%; } }
    .actions { display: flex; gap: var(--vg-s-4); padding: var(--vg-s-5) var(--vg-s-6); border-top: var(--vg-border); }
    .actions .btn { flex: 1 1 0; min-width: 0; height: 36px; }
    .actions .btn span { overflow: hidden; text-overflow: ellipsis; }
    @container (max-width: 339px) { .actions { flex-direction: column; } .actions .btn { flex: none; } }
    .flag {
      display: flex; gap: var(--vg-s-3); align-items: flex-start; padding: var(--vg-s-3) var(--vg-s-6); border-top: var(--vg-border);
      background: var(--vg-warn-soft); color: var(--vg-warn); font-size: var(--vg-text-xs); line-height: var(--vg-leading-tight);
    }
    .flag svg { margin-top: 1px; }
  `;

  constructor() {
    super();
    /** What this card was asked to do that a host card must not do (dev aid). */
    this.violations = [];
  }

  connected() {
    this.$('slot')?.addEventListener('slotchange', () => this._audit());
    this._audit();
  }

  changed(name) {
    if (name === 'actions') this._audit();
  }

  // Look for what does not belong in a card someone else hosts, and say so once per problem.
  _audit() {
    const found = [];
    const actions = Array.isArray(this.actions) ? this.actions : [];
    if (actions.length > 2) found.push(`${actions.length} actions were given; a host card shows two at most, so "${actions.slice(2).map((a) => a.label).join('", "')}" was dropped`);
    if (actions.filter((a) => a.primary).length > 1) found.push('more than one primary action; only the first is shown as primary');
    const inputs = this.querySelectorAll(TEXT_INPUT).length;
    if (inputs > 1) found.push(`${inputs} text inputs; a host card has one at most (the host already has the conversation)`);
    if (this.querySelector('[role="tablist"], [role="tab"]')) found.push('tabs; a host card does one job');
    for (const el of this.querySelectorAll('*:not(textarea, select, input)')) {
      const o = getComputedStyle(el);
      if (/(auto|scroll)/.test(o.overflowY + o.overflowX)) {
        found.push(`a scrolling region (<${el.localName}>); the host already scrolls`);
        break;
      }
    }
    const before = this.violations.join('|');
    this.violations = found;
    if (found.join('|') !== before) {
      this.requestUpdate();
      if (found.length) this.emit('vg-card-violation', { violations: found });
    }
  }

  render() {
    const st = STATES[this.state] ? this.state : 'idle';
    const given = Array.isArray(this.actions) ? this.actions : [];
    const actions = given.slice(0, 2);
    const primaryAt = actions.findIndex((a) => a.primary);
    const busy = st === 'working';
    const tier = TIERS[this.tier] ? this.tier : '';
    const facts = (Array.isArray(this.facts) ? this.facts : []).filter((f) => f && f.label != null);
    const open = st !== 'done' && actions.length > 0;
    const weight = open ? this.consequence || (tier === 'costly' ? 'This cannot be undone from here once it runs.' : '') : '';
    return html`
      <article class="card" ${tier ? html`data-tier="${tier}"` : ''} ${open ? '' : html`data-closed`} aria-labelledby="h" aria-busy="${busy ? 'true' : 'false'}">
        <header>
          ${this.app || tier ? html`<p class="app"><span class="caps">${this.app}</span>${tier ? html`<span class="tier" data-tier="${tier}">${st === 'done' && tier === 'costly' ? 'Needed approval' : TIERS[tier].label}</span>` : ''}</p>` : ''}
          <h3 id="h">${this.heading}</h3>
        </header>
        <div class="body">
          ${facts.length ? html`<dl class="facts">${facts.map((f) => html`<dt>${f.label}</dt><dd>${f.value ?? ''}</dd>`)}</dl>` : ''}<slot></slot>
          ${weight ? html`<p class="weight">${icon('alert', 16)}<span>${weight}</span></p>` : ''}
        </div>
        ${busy ? html`<div class="track" aria-hidden="true"><i></i></div>` : ''}
        <p class="status" role="status" data-state="${st}">
          ${icon(STATES[st].icon, 16)}
          <span><span class="sr-only">Status: </span>${this.statusText || STATES[st].text}</span>
        </p>
        ${actions.length && st !== 'done'
          ? html`<div class="actions">
              ${actions.map((a, i) => html`
                <button class="btn ${i === primaryAt ? (a.danger ? 'btn-danger' : 'btn-primary') : ''}" data-click="act" data-action="${a.id}"
                  aria-disabled="${busy ? 'true' : 'false'}" title="${a.label}"><span>${a.label}</span></button>`)}
            </div>`
          : ''}
        ${this.enforcedBy && open ? html`<p class="gate">${icon('shield', 14)} <span>Enforced by ${this.enforcedBy}: it refuses this action without your approval.</span></p>` : ''}
        ${this.dev && this.violations.length
          ? html`<p class="flag">${icon('alert', 14)} <span>Dev: ${this.violations.join('; ')}.</span></p>`
          : ''}
      </article>
    `;
  }

  act(e, el) {
    if (this.state === 'working') return;
    this.emit('vg-card-action', { id: el.dataset.action });
  }
}

define('vg-host-card', VgHostCard);
