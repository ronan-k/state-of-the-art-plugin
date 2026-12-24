// <vg-status> — a small status indicator for an agent or a connection: a mark whose SHAPE changes
// with the state (not only its colour) and a label that says it.
import { VgElement, define, html, css, raw, announce } from '../core/element.js';
import { icon } from '../core/icons.js';

// The marks are the kit's own, shared with the agent library (agent/_live-util.js STATUS and
// <vg-run-track>): running is a ring with a core in the agent's ink, "needs you" is the hand in
// the costly colour, failed is a circled X in the failure colour. 16 grid, 1.5 stroke, like
// core/icons.js; hand, pause and circle-x come straight from there so they cannot drift.
// Two states exist only here: online (a solid disc) and offline (an empty ring).
const OWN = {
  online: '<circle cx="8" cy="8" r="4.5" fill="currentColor" stroke="none"/>',
  // circle-dot, with a class on the core so it can pulse
  working: '<circle cx="8" cy="8" r="5.5"/><circle class="core" cx="8" cy="8" r="1.8" fill="currentColor" stroke="none"/>',
  offline: '<circle cx="8" cy="8" r="5.5"/>',
};
const CORE = { 'needs-you': 'hand', paused: 'pause', failed: 'circle-x' };
const SHAPES = { online: 1, working: 1, 'needs-you': 1, paused: 1, failed: 1, offline: 1 };
const SIZE = 14;

function mark(state) {
  if (CORE[state]) return icon(CORE[state], SIZE);
  return raw(`<svg class="vg-i" width="${SIZE}" height="${SIZE}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OWN[state]}</svg>`);
}

export const STATUS_LABELS = {
  online: 'Online',
  working: 'Working',
  'needs-you': 'Needs you',
  paused: 'Paused',
  failed: 'Failed',
  offline: 'Offline',
};

export class VgStatus extends VgElement {
  static props = {
    /** online | working | needs-you | paused | failed | offline */
    state: { type: String, default: 'online', reflect: true },
    /** Replaces the state's default label: "Needs your approval" */
    label: String,
    /** Second, quieter part: what it is working on, since when */
    detail: String,
    /** Pulse the mark while working. Stops under reduced motion. */
    pulse: { type: Boolean, default: false, reflect: true },
  };

  static styles = css`
    :host { display: inline-flex; min-width: 0; max-width: 100%; vertical-align: middle; }
    .st { display: inline-flex; align-items: center; gap: var(--vg-s-3); min-width: 0; font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); }
    svg { flex: none; display: block; color: var(--vg-ok); }
    :host([state="working"]) svg { color: var(--vg-ink); }
    :host([state="needs-you"]) svg { color: var(--vg-costly); }
    :host([state="paused"]) svg { color: var(--vg-fg-2); }
    :host([state="failed"]) svg { color: var(--vg-fail); }
    :host([state="offline"]) svg { color: var(--vg-fg-3); }
    .label { font-weight: 550; white-space: nowrap; }
    .detail { color: var(--vg-fg-2); min-width: 0; }
    .core { transform-origin: 8px 8px; }
    :host([pulse][state="working"]) .core { animation: beat calc(var(--vg-dur-3) * 4) var(--vg-ease-in-out) infinite alternate; }
    @keyframes beat { from { transform: scale(1); opacity: 1; } to { transform: scale(0.45); opacity: 0.55; } }
    @media (prefers-reduced-motion: reduce) { :host([pulse][state="working"]) .core { animation: none; } }
  `;

  get _state() { return SHAPES[this.state] ? this.state : 'offline'; }

  changed(name, value, old) {
    if (name === 'state' && value !== old && this._connected && (value === 'needs-you' || value === 'failed')) {
      queueMicrotask(() => announce([this.label || STATUS_LABELS[value], this.detail].filter(Boolean).join(': ')));
    }
  }

  render() {
    const s = this._state;
    return html`
      <span class="st">
        ${mark(s)}
        <span class="label">${this.label || STATUS_LABELS[s]}</span>
        ${this.detail ? html`<span class="detail truncate" title="${this.detail}">${this.detail}</span>` : ''}
      </span>
    `;
  }
}

define('vg-status', VgStatus);
