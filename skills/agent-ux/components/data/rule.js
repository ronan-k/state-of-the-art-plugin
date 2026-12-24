// <vg-rule> — a line that means something: plain between two things, thick above a total or a section, dotted before what
// comes next, or a bar down the side of a remark.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { play, motionOff, settle } from '../inputs/_util.js';
import { word } from './_words.js';

const TONES = { alert: 'circle-x', ok: 'circle-check', info: 'info', warn: 'alert' };

export class VgRule extends VgElement {
  static props = {
    /** solid | thick | dotted | bar */
    kind: { type: String, default: 'solid', reflect: true },
    /** Words on the line, or at the head of a bar */
    label: String,
    /** alert | ok | info | warn (for a bar) */
    tone: { type: String, default: 'info', reflect: true },
    /** Draw the line when it comes on screen */
    intro: Boolean,
    /** { alert?: string, ok?: string, info?: string, warn?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = css`
    :host { display: block; }
    .r { display: flex; align-items: center; gap: var(--vg-s-5); }
    .l { flex: 1; height: 0; border-top: max(1px, var(--vg-border-w, 1px)) solid var(--vg-line-strong); transform-origin: left; }
    :host([kind="thick"]) .l { border-top: max(3px, calc(var(--vg-border-w, 1px) * 2)) solid var(--vg-fg); }
    :host([kind="dotted"]) .l { border-top: max(2px, var(--vg-border-w, 1px)) dotted var(--vg-line-strong); }
    :host([kind="thick"]) .r { flex-direction: column; align-items: stretch; gap: var(--vg-s-3); }
    :host([kind="thick"]) .l { flex: none; }
    .n { flex: none; max-width: 80%; font-family: var(--vg-caps-font, inherit); font-size: var(--vg-text-sm); font-weight: var(--vg-caps-weight, 600); color: var(--vg-fg-2); overflow-wrap: anywhere; }
    :host([kind="thick"]) .n { max-width: none; color: var(--vg-fg); font-size: var(--vg-text-lg); font-family: var(--vg-font-display); font-weight: var(--vg-heading-weight, 650); line-height: var(--vg-leading-tight); }

    .bar { --t: var(--vg-ink); position: relative; padding: var(--vg-s-2) 0 var(--vg-s-2) calc(var(--vg-s-5) + 4px); font-size: var(--vg-text-md); }
    .bar::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: max(4px, calc(var(--vg-border-w, 1px) * 2)); background: var(--t); border-radius: min(var(--vg-radius-sm), 2px); }
    :host([tone="alert"]) .bar { --t: var(--vg-fail); }
    :host([tone="ok"]) .bar { --t: var(--vg-ok); }
    :host([tone="warn"]) .bar { --t: var(--vg-warn); }
    .w { display: flex; align-items: center; gap: var(--vg-s-3); color: var(--t); font-size: var(--vg-text-sm); font-weight: 600; }
  `;

  render() {
    if (this.kind === 'bar') {
      const tone = TONES[this.tone] ? this.tone : 'info';
      return html`<div class="bar" role="note"><p class="w">${icon(TONES[tone], 14)} ${this.label || word(this, tone)}</p><slot></slot></div>`;
    }
    return html`<div class="r" ${this.label ? '' : html`role="separator"`}><span class="l"></span>${this.label ? html`<span class="n">${this.label}</span>` : ''}${this.label && this.kind !== 'thick' ? html`<span class="l"></span>` : ''}</div>`;
  }

  connected() { if (this.intro) this.play(); }

  /** Draw the line again, from its start. */
  play() {
    if (motionOff(this)) return;
    for (const l of this.$$('.l')) play(l, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { ...settle(this, 1.4), fill: 'none' });
  }
}

define('vg-rule', VgRule);
