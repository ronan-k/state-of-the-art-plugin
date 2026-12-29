// <vg-mic-button> — the wide button that opens the microphone. While it listens it is solid, thick-edged, a halo
// breathes round it, and five bars follow the voice. It draws the level it is given and never opens the microphone:
// set `level` from your own analyser. For the strip of a whole voice session, see <vg-voice-bar>.
import { define, html, css, announce } from '../core/element.js';
import { VgControl, controlStyles, bounce } from './_util.js';
import { glyph } from './_icons.js';
import { barLevels } from './_logic.js';

export class VgMicButton extends VgControl {
  static props = {
    /** The microphone is open */
    on: { type: Boolean, reflect: true },
    /** Words while closed: "Speak your order" */
    label: { type: String, default: 'Speak' },
    /** Words while open: "Listening, press to stop" */
    labelOn: { type: String, default: 'Listening' },
    /** Loudness now, 0 to 1 */
    level: { type: Number, default: 0 },
    /** md | lg */
    size: { type: String, default: 'md', reflect: true },
    /** Take the whole width */
    wide: { type: Boolean, reflect: true },
    /** Not available now (no permission, no device) */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-flex; max-width: 100%; vertical-align: middle; --fill: var(--vg-costly); --halo: 8px; }
    :host([wide]) { display: flex; }
    :host([wide]) .w { flex: 1; }
    .w { position: relative; display: flex; isolation: isolate; max-width: 100%; }
    .btn.ctl { flex: 1; min-width: min(240px, 100%); }
    .btn.ctl[data-on] { color: var(--vg-surface); border-color: var(--vg-costly); box-shadow: 0 0 0 var(--bw) var(--vg-costly); }
    @media (hover: hover) { .btn.ctl[data-on]:hover:not([aria-disabled="true"]) { background: var(--vg-costly); } }

    /* From the edge of the button to 8 px out and back, 1.6 s */
    .halo {
      position: absolute; inset: calc(var(--halo) * -1); z-index: -1; pointer-events: none; opacity: 0;
      border-radius: calc(var(--vg-btn-radius, var(--vg-radius)) + min(var(--vg-btn-radius, var(--vg-radius)), var(--halo)));
      background: color-mix(in srgb, var(--vg-costly) 32%, transparent); transition: opacity var(--vg-dur-2) var(--vg-ease-out);
    }
    [data-on] + .halo { opacity: 1; animation: breathe max(1600ms, calc(var(--vg-dur-3) * 4)) var(--vg-ease-in-out) infinite; }
    @keyframes breathe { 0%, 100% { clip-path: inset(var(--halo) round var(--vg-btn-radius, 6px)); } 50% { clip-path: inset(0 round calc(var(--vg-btn-radius, 6px) + 4px)); } }

    .two { display: grid; }
    .face { grid-area: 1 / 1; display: flex; align-items: center; justify-content: center; gap: var(--vg-s-4); transition: opacity var(--vg-dur-1) var(--vg-ease-out); }
    .fon, [data-on] .foff { opacity: 0; }
    [data-on] .fon { opacity: 1; }
    .bars { display: flex; align-items: center; gap: 2px; height: 20px; }
    .bars i { width: 3px; height: 100%; border-radius: var(--vg-radius-pill); background: currentColor; transform: scaleY(var(--l, 0.16)); transition: transform 90ms linear; }
    @media (prefers-reduced-motion: reduce) { [data-on] + .halo { animation: none; clip-path: inset(4px round var(--vg-btn-radius, 6px)); } }
  `];

  get formValue() { return null; }
  focus(o) { this.$('.btn')?.focus(o); }

  render() {
    const bars = barLevels(this.on ? this.level : 0);
    return html`<span class="w"><button type="button" class="btn ctl press" aria-pressed="${this.on ? 'true' : 'false'}" aria-label="${this.label}" aria-disabled="${this.disabled ? 'true' : 'false'}" ${this.on ? 'data-on' : ''} data-click="toggle">
      <span class="fill"></span>
      <span class="two"><span class="face foff">${glyph('mic', 20)}<span>${this.label}</span></span><span class="face fon"><span class="bars">${bars.map((l) => html`<i style="--l: ${l}"></i>`)}</span><span>${this.labelOn}</span></span></span>
    </button><span class="halo" aria-hidden="true"></span></span>`;
  }

  toggle() {
    if (this.disabled) return;
    const on = !this.on;
    if (!this.emit('vg-mic-change', { on }, { cancelable: true })) return;
    this.on = on;
    if (on) bounce(this.$('.bars'), { by: 2 });
    announce(on ? this.labelOn : 'Microphone closed');
  }
}

define('vg-mic-button', VgMicButton);
