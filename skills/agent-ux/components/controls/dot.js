// <vg-dot> — the smallest marks: a day (empty or filled), the ear of the microphone, the blink of thinking.
// Its shape is the brand's pill radius: a disc here, a character cell in a terminal, a square of ink elsewhere.
import { VgElement, define, html, css } from '../core/element.js';
import { play, tokenMs, tokenEasing, motionOff, give, bounce } from './_util.js';

export class VgDot extends VgElement {
  static props = {
    /** day | listening | thinking */
    kind: { type: String, default: 'day', reflect: true },
    /** day: something is planned. listening: the microphone is open. */
    on: { type: Boolean, reflect: true },
    /** Place in a row of dots: each one fills a beat after the one before */
    order: { type: Number, default: 0 },
    /** Spoken name ("Tuesday, 2 deliveries"). Empty: decorative, the text beside it says it. */
    label: String,
  };

  static styles = css`
    :host { display: inline-flex; vertical-align: middle; --bw: calc(var(--vg-border-w, 1px) + 0.5px); }
    .d { position: relative; width: 12px; height: 12px; border-radius: var(--vg-radius-pill); }
    .core { position: absolute; inset: calc(var(--bw) * -1); border-radius: inherit; opacity: 0; }
    :host(:not([kind="listening"], [kind="thinking"])) .d { border: var(--bw) solid var(--vg-line-strong); transition: border-color var(--vg-dur-1) var(--vg-ease-out); }
    :host([on]:not([kind="listening"], [kind="thinking"])) .d { border-color: var(--vg-ink); }
    :host(:not([kind="listening"], [kind="thinking"])) .core { background: var(--vg-ink); transition: opacity var(--vg-dur-1) var(--vg-ease-out); }
    :host([on]:not([kind="listening"], [kind="thinking"])) .core { opacity: 1; }
    :host([kind="listening"]) .d { width: 11px; height: 11px; background: var(--vg-line-strong); transition: background-color var(--vg-dur-2) var(--vg-ease-out); }
    :host([kind="listening"][on]) .d { background: var(--vg-costly); }
    :host([kind="thinking"]) .d {
      width: 8px; height: 8px; background: var(--vg-ink);
      /* 0.9 s here, slower in an unhurried brand; a stepped easing makes it a cursor */
      animation: blink max(900ms, calc(var(--vg-dur-3) * 2.8)) var(--vg-ease-in-out) infinite;
    }
    @keyframes blink { 50% { opacity: 0.25; } }
    @media (prefers-reduced-motion: reduce) { :host([kind="thinking"]) .d { animation: none; } }
  `;

  changed(name, value, old) {
    if (name === 'on' && value !== old && this._connected) this._turned = value;
  }

  render() {
    return html`<span class="d" ${this.label ? html`role="img" aria-label="${this.label}"` : html`aria-hidden="true"`}><span class="core"></span></span>`;
  }

  updated() {
    if (!this._turned) return;
    this._turned = false;
    this.pop();
  }

  /** Play the fill again, for a row that arrives on screen already filled. */
  pop() {
    const d = this.$('.d');
    if (!d || motionOff(this)) return;
    // 55 ms between two days in the default brand
    const delay = Math.max(0, this.order) * tokenMs(this, '--vg-stagger-step', 40) * 1.375;
    if (this.kind === 'day') {
      const core = this.$('.core');
      core._in?.cancel();
      core._in = play(core, [{ opacity: 0, scale: give(this) > 0 ? 0 : 1 }, { opacity: 1, scale: 1 }], { duration: tokenMs(this, '--vg-dur-2', 200), delay, easing: tokenEasing(this, '--vg-ease-out'), fill: 'backwards' });
    }
    bounce(d, { delay });
  }
}

define('vg-dot', VgDot);
