// <vg-notice> — a sentence the page has to say, beside the thing it is about: saved, refused, careful.
// For a condition of the whole page use <vg-banner>; for a failed load with a retry, <vg-error>.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { surfaceStyles } from './_styles.js';
import { play, tokenMs, tokenEasing, motionOff } from '../motion/_util.js';

const TONE = {
  neutral: { icon: 'info', word: 'Note' },
  success: { icon: 'circle-check', word: 'Done' },
  warning: { icon: 'alert', word: 'Warning' },
  error: { icon: 'circle-x', word: 'Error' },
};

export class VgNotice extends VgElement {
  static props = {
    /** neutral | success | warning | error */
    tone: { type: String, default: 'neutral', reflect: true },
    /** The sentence, in a few words */
    heading: String,
    /** What it means or what to do. Or the default slot. */
    message: String,
    /** A way forward, as a button */
    actionLabel: String,
    /** Can be closed by the reader */
    dismissible: Boolean,
    /** It answers something the person just did: read it aloud when it appears */
    live: Boolean,
  };

  static styles = [surfaceStyles, css`
    :host { display: block; container-type: inline-size; --tone: var(--vg-fg-3); --soft: var(--vg-surface); }
    :host([tone="success"]) { --tone: var(--vg-ok); --soft: var(--vg-ok-soft); }
    :host([tone="warning"]) { --tone: var(--vg-warn); --soft: var(--vg-warn-soft); }
    :host([tone="error"]) { --tone: var(--vg-fail); --soft: var(--vg-fail-soft); }
    .n {
      position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: var(--vg-s-2) var(--vg-s-4);
      padding: var(--vg-s-5); padding-inline-start: calc(var(--vg-s-5) + max(4px, var(--vg-border-w, 1px) * 2) + var(--vg-s-2));
      border: var(--vg-border-w, 1px) solid color-mix(in srgb, var(--tone) 50%, var(--soft)); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 18px);
      background: var(--soft); overflow: hidden;
    }
    /* The bar grows from the top: the eye lands on the tone first, then reads */
    .n::before {
      content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: max(4px, calc(var(--vg-border-w, 1px) * 2)); background: var(--tone); transform-origin: top;
      animation: bar var(--vg-dur-3) var(--vg-ease-out) backwards;
    }
    @keyframes bar { from { transform: scaleY(0); } }
    .i { display: grid; place-items: center; height: calc(var(--vg-text-md) * var(--vg-leading)); color: var(--tone); animation: land var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)) var(--vg-stagger-step, 40ms) backwards; }
    @keyframes land { from { opacity: 0; transform: translateY(var(--vg-swap-distance, 6px)); } }
    .h { font-weight: 650; overflow-wrap: anywhere; }
    .m { color: var(--vg-fg-2); overflow-wrap: anywhere; max-width: 68ch; }
    .m ::slotted(a) { color: var(--vg-ink); }
    .a { margin-top: var(--vg-s-4); }
    .x { margin: calc(var(--vg-s-3) * -1) calc(var(--vg-s-3) * -1) 0 0; }
  `];

  connected() {
    if (this.live) announce(`${(TONE[this.tone] || TONE.neutral).word}: ${[this.heading, this.message].filter(Boolean).join('. ') || this.textContent.trim()}`, this.tone === 'error' ? 'assertive' : 'polite');
  }

  render() {
    const t = TONE[this.tone] || TONE.neutral;
    return html`
      <div class="n" role="note">
        <span class="i">${icon(t.icon, 18)}<span class="sr-only">${t.word}: </span></span>
        <div class="grow">
          ${this.heading ? html`<p class="h">${this.heading}</p>` : ''}
          <div class="m">${this.message}<slot></slot></div>
          ${this.actionLabel ? html`<button type="button" class="btn btn-sm a" data-click="act">${this.actionLabel}</button>` : ''}
        </div>
        ${this.dismissible ? html`<button type="button" class="btn btn-ghost btn-icon btn-sm x" data-click="dismiss" aria-label="Close">${icon('x', 14)}</button>` : ''}
      </div>`;
  }

  act() { this.emit('vg-action'); }

  async dismiss() {
    if (this._going || !this.emit('vg-dismiss', {}, { cancelable: true })) return;
    this._going = true;
    if (!motionOff(this)) await play(this, [{ opacity: 1 }, { opacity: 0 }], { duration: tokenMs(this, '--vg-dur-1', 120), easing: tokenEasing(this, '--vg-ease-out') })?.finished.catch(() => {});
    this.remove();
  }
}

define('vg-notice', VgNotice);
