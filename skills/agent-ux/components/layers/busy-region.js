// <vg-busy-region> — this part of the page is being worked on. What was there stays readable, a little back,
// and a line goes to and fro above it. For a first load with nothing to show yet, use <vg-skeleton>.
import { VgElement, define, html, css, announce } from '../core/element.js';

export class VgBusyRegion extends VgElement {
  static props = {
    /** Work is going on. The line waits 150 ms, so quick work never flickers. */
    busy: { type: Boolean, reflect: true },
    /** What is going on, read aloud and shown: "Drafting next week" */
    label: { type: String, default: 'Updating' },
    /** Read aloud when it is over: "Next week is ready" */
    doneLabel: String,
    /** Show the label under the line */
    showLabel: Boolean,
    /** Clicks inside do nothing while it is busy */
    block: Boolean,
  };

  static styles = css`
    :host { display: block; position: relative; }
    .c { transition: opacity var(--vg-dur-2) var(--vg-ease-out); }
    .on .c { opacity: 0.7; transition-delay: var(--wait); }
    .rail {
      --wait: 150ms; position: relative; height: 3px; overflow: hidden; margin-bottom: var(--vg-s-4); border-radius: var(--vg-radius-pill);
      opacity: 0; transition: opacity var(--vg-dur-1) var(--vg-ease-out);
    }
    .box { --wait: 150ms; }
    .on .rail { opacity: 1; transition-delay: var(--wait); background: color-mix(in srgb, var(--vg-ink) 16%, transparent); }
    .rail::before { content: ""; position: absolute; inset: 0; width: 34%; border-radius: inherit; background: var(--vg-ink); }
    /* 1.1 s in the default brand; the brand's own step, slide or bounce elsewhere */
    .on .rail::before { animation: fro calc(var(--vg-dur-3) * 3.4) var(--vg-ease-in-out) infinite alternate; }
    @keyframes fro { from { transform: translateX(0); } to { transform: translateX(194.2%); } }
    .label { position: absolute; inset-inline-end: 0; top: calc(3px + var(--vg-s-3)); z-index: 1; padding: var(--vg-s-2) var(--vg-s-4); font-size: var(--vg-text-xs); font-weight: 600; background: var(--vg-surface); border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-tier-radius, var(--vg-radius-sm)); }
    @media (prefers-reduced-motion: reduce) { .on .rail::before { width: 100%; animation: none; } }
  `;

  changed(name, value, old) {
    if (name !== 'busy' || value === old || !this._connected) return;
    clearTimeout(this._say);
    if (value) this._say = setTimeout(() => { this._said = true; announce(this.label); }, 400);
    else if (this._said) { this._said = false; if (this.doneLabel) announce(this.doneLabel); }
  }

  disconnected() { clearTimeout(this._say); }

  render() {
    return html`
      <div class="box ${this.busy ? 'on' : ''}" aria-busy="${String(this.busy)}">
        <div class="rail"></div>
        ${this.busy && this.showLabel ? html`<p class="label" aria-hidden="true">${this.label}</p>` : ''}
        <div class="c" ${this.busy && this.block ? html`inert` : ''}><slot></slot></div>
      </div>`;
  }
}

define('vg-busy-region', VgBusyRegion);
