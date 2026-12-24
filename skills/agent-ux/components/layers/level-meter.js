// <vg-level-meter> — five bars that say "I hear you". Given a level, they follow it; told only that something is
// going on, they ripple. For the recent history of a voice use <vg-waveform>.
import { VgElement, define, html, css } from '../core/element.js';
import { levelBars } from './_logic.js';

const TEXT = { off: 'Microphone off', level: 'Listening', working: 'Working', speaking: 'Speaking' };

export class VgLevelMeter extends VgElement {
  static props = {
    /** 0..1, how loud it is now. Used in the level state. */
    level: { type: Number, default: 0 },
    /** level: follow the voice; working: a slow ripple; speaking: a quick one; off: flat */
    state: { type: String, default: 'level', reflect: true },
    /** What is shown to assistive tech, and beside the bars with show-label. A default per state. */
    label: String,
    /** Write the label beside the bars */
    showLabel: Boolean,
    /** Height in px */
    size: { type: Number, default: 24 },
  };

  static styles = css`
    :host { display: inline-flex; vertical-align: middle; }
    .m { display: inline-flex; align-items: center; gap: var(--vg-s-4); }
    .bars { display: inline-flex; align-items: center; gap: max(2px, calc(var(--h) * 0.1)); height: var(--h); }
    /* A bar is a full-height shape scaled down: width and radius follow the brand's edge and corners */
    .bars i { width: max(3px, calc(var(--h) * 0.14)); height: 100%; border-radius: min(var(--vg-radius), 99px); background: var(--vg-ink); transform: scaleY(var(--v)); transition: transform 90ms linear; }
    :host([state="off"]) i { background: var(--vg-line-strong); }
    :host([state="working"]) i, :host([state="speaking"]) i { animation: ripple calc(var(--vg-dur-3) * 5) var(--vg-ease-in-out) infinite; animation-delay: calc(var(--i) * var(--vg-dur-2) - 2s); }
    :host([state="speaking"]) i { animation-duration: calc(var(--vg-dur-3) * 2.2); animation-delay: calc(var(--i) * var(--vg-dur-2) * 0.5 - 2s); }
    @keyframes ripple { 0%, 100% { transform: scaleY(0.22); } 50% { transform: scaleY(0.9); } }
    .t { font-size: var(--vg-text-sm); font-weight: 600; }
    @media (prefers-reduced-motion: reduce) {
      .bars i { transition: none; }
      :host([state="working"]) i, :host([state="speaking"]) i { animation: none; transform: scaleY(0.6); }
    }
  `;

  render() {
    const state = TEXT[this.state] ? this.state : 'level';
    const v = levelBars(state === 'level' ? this.level : 0);
    const label = this.label || TEXT[state];
    return html`
      <span class="m" style="--h:${Math.max(12, this.size || 24)}px" ${this.showLabel ? '' : html`role="img" aria-label="${label}"`}>
        <span class="bars" aria-hidden="true">${v.map((h, i) => html`<i style="--v:${h};--i:${i}"></i>`)}</span>
        ${this.showLabel ? html`<span class="t">${label}</span>` : ''}
      </span>`;
  }
}

define('vg-level-meter', VgLevelMeter);
