// <vg-danger-button> — the destructive flow in one part: an outlined button in the alert colour, then, in the same place,
// the confirmation that names what goes, then a line that says it is done. The confirmation is <vg-confirm> from states/;
// this part adds the button before it, the double ring under the pointer and the line after it.
// Prefer an Undo wherever one can exist; this is for what cannot come back.
import { define, html, css, announce } from '../core/element.js';
import '../states/confirm.js';
import { VgControl, controlStyles, draw } from './_util.js';
import { glyph } from './_icons.js';
import './button.js';

// Laid over the <vg-confirm> this part owns: the ring on its solid button, and the brand's frame round it.
const confirmStyles = css`
  .panel { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); }
  .panel::before { display: none; }
  .btn { min-height: max(44px, var(--vg-control-h)); height: auto; padding-block: var(--vg-s-3); white-space: normal; line-height: var(--vg-leading-tight); }
  .btn .truncate { white-space: normal; }
  .actions { justify-content: var(--vg-actions-justify, flex-start); gap: calc(var(--vg-s-4) + 6px); }
  .btn:focus-visible { outline: calc(var(--vg-border-w, 1px) + 2px) var(--vg-border-style, solid) var(--vg-ink); outline-offset: 2px; box-shadow: none; }
  @media (hover: hover) {
    .btn-danger:hover:not([aria-disabled="true"]) {
      --r: calc(var(--vg-border-w, 1px) + 0.5px); filter: none;
      box-shadow: 0 0 0 2px var(--vg-surface), 0 0 0 calc(2px + var(--r)) var(--vg-costly), 0 0 0 calc(4px + var(--r)) var(--vg-surface), 0 0 0 calc(4px + 2 * var(--r)) var(--vg-costly);
    }
  }
`;

export class VgDangerButton extends VgControl {
  static props = {
    /** The first button, verb and object: "Cancel the subscription" */
    label: { type: String, default: 'Delete' },
    /** The question of the confirmation, naming the thing: "Cancel Noa's monthly box?" */
    heading: String,
    /** What goes with it: "The January box is packed and will not be sent." */
    consequence: String,
    /** The button that does it, verb and object */
    confirmLabel: { type: String, default: 'Delete for good' },
    /** The safe way out */
    cancelLabel: { type: String, default: 'Keep it' },
    /** High stakes: this exact name must be typed first */
    typed: String,
    /** The line left behind once done: "Subscription cancelled". Empty: the first button comes back. */
    doneLabel: String,
    /** idle | asking | done */
    step: { type: String, default: 'idle', reflect: true },
    /** The action is in flight (keep the confirmation open with preventDefault, then set this) */
    busy: { type: Boolean, reflect: true },
    /** Words on the button while busy: "Cancelling" */
    busyLabel: { type: String, default: 'Working' },
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: block; }
    .done { display: inline-flex; align-items: center; gap: var(--vg-s-4); min-height: var(--h); color: var(--vg-fg-2); }
    .done:focus { outline: none; }
    .done > span { animation: in var(--vg-dur-2) var(--vg-ease-out); }
    @keyframes in { from { opacity: 0; } }
  `];

  get formValue() { return null; }

  render() {
    if (this.step === 'done' && this.doneLabel) return html`<p class="done" tabindex="-1">${glyph('check', 18)}<span>${this.doneLabel}</span></p>`;
    const asking = this.step === 'asking';
    return html`
      <vg-button id="b" variant="danger" ${asking ? 'hidden' : ''} ${this.disabled ? 'disabled' : ''} data-click="ask">${this.label}</vg-button>
      <vg-confirm id="c" ${asking ? 'open' : ''} heading="${this.heading || `${this.label}?`}" consequence="${this.consequence}" confirm-label="${this.confirmLabel}" cancel-label="${this.cancelLabel}"
        typed="${this.typed}" busy-label="${this.busyLabel}" ${this.busy ? 'busy' : ''}></vg-confirm>`;
  }

  updated() {
    const c = this.$('#c');
    if (c && !c._dressed) {
      c._dressed = true;
      c.shadowRoot.adoptedStyleSheets = [...c.shadowRoot.adoptedStyleSheets, confirmStyles];
      // vg-confirm's own events reach the host as they are; this only follows them.
      c.addEventListener('vg-cancel', () => { this.step = 'idle'; this._back = true; });
      this.addEventListener('vg-confirm', (e) => setTimeout(() => { if (!e.defaultPrevented) this.done(); }));
    }
    if (this._back && this.step === 'idle') { this._back = false; this.$('#b')?.focus(); }
    if (this._finished) {
      this._finished = false;
      const d = this.$('.done');
      if (d) { d.focus(); draw(d.querySelector('svg')); } else this.$('#b')?.focus();
    }
  }

  /** Open the confirmation. */
  ask() { if (!this.disabled) this.step = 'asking'; }

  /** Say it is done. Called for you unless the vg-confirm event was prevented. */
  done() {
    this.busy = false;
    this._finished = true;
    this.step = this.doneLabel ? 'done' : 'idle';
    if (this.doneLabel) announce(this.doneLabel);
  }
}

define('vg-danger-button', VgDangerButton);
