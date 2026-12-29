// <vg-segmented> — two to five joined choices for a period, a sort or a view. One marker glides from the old choice
// to the new one. The marker is a window over an inverted copy of the labels, so each letter changes colour exactly
// where the edge passes. A radio group: one tab stop, arrows move and choose.
import { define, html, css } from '../core/element.js';
import { VgControl, controlStyles, glide } from './_util.js';
import { glyph } from './_icons.js';
import { clipFor, rove } from './_logic.js';

export class VgSegmented extends VgControl {
  static props = {
    /** [{ id, label, icon?, disabled? }] */
    options: Array,
    /** Id of the chosen option; the first one when empty */
    value: { type: String, reflect: true },
    /** What is being chosen, for screen readers: "Period" */
    label: String,
    /** solid (filled marker) | line (a rule under the choice, no box) */
    look: { type: String, default: 'solid', reflect: true },
    /** sm | md | lg */
    size: { type: String, default: 'md', reflect: true },
    /** Take the whole width */
    wide: { type: Boolean, reflect: true },
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: inline-block; max-width: 100%; vertical-align: middle; }
    :host([wide]) { display: block; }
    .g {
      position: relative; isolation: isolate; border: var(--bw) solid var(--vg-line-strong); border-radius: var(--vg-btn-radius, var(--vg-radius));
      background: var(--vg-frame-bg, var(--vg-surface)); box-shadow: var(--vg-btn-shadow, none);
    }
    .seg { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(min-content, 1fr); min-height: calc(var(--h) - 2 * var(--bw)); }
    .o, .c {
      display: flex; align-items: center; justify-content: center; gap: var(--vg-s-3); min-width: 0; margin: 0; padding: var(--vg-s-2) min(var(--vg-s-5), 3vw); border: 0; background: none;
      font-family: var(--vg-btn-font, inherit); font-size: var(--vg-text-md); font-weight: var(--vg-btn-weight, 550); line-height: var(--vg-leading-tight);
      letter-spacing: var(--vg-btn-tracking, normal); text-transform: var(--vg-btn-transform, none); text-align: center; overflow-wrap: break-word; color: var(--vg-fg);
      border-radius: calc(var(--vg-btn-radius, var(--vg-radius)) - var(--bw));
    }
    :host([size="sm"]) :is(.o, .c) { font-size: var(--vg-text-sm); padding-inline: var(--vg-s-4); }
    :host([size="lg"]) :is(.o, .c) { font-size: var(--vg-text-lg); }
    /* A thin line between two choices that are both off */
    .o[aria-checked="false"] + .o[aria-checked="false"] { box-shadow: -1px 0 0 var(--vg-line); }
    .o + .o { border-start-start-radius: 0; border-end-start-radius: 0; }
    .o:not(:last-child) { border-start-end-radius: 0; border-end-end-radius: 0; }
    .o:focus-visible { border-radius: calc(var(--vg-btn-radius, var(--vg-radius)) - var(--bw)); }
    @media (hover: hover) { .o:hover:not([aria-checked="true"], [aria-disabled="true"]) { background: var(--vg-surface-2); } }

    /* The inverted copy reaches 8 px past the box so a soft marker may overshoot its frame */
    .copy { position: absolute; inset: -8px; padding: 8px; pointer-events: none; background: var(--vg-ink); clip-path: inset(0 100% 0 0); z-index: 1; }
    .c { color: var(--vg-on-ink); border-radius: 0; }

    :host([look="line"]) .g { border-color: transparent; border-radius: 0; background: none; box-shadow: none; }
    :host([look="line"]) .o[aria-checked="false"] + .o[aria-checked="false"] { box-shadow: none; }
    :host([look="line"]) .o { padding-inline: min(var(--vg-s-5), 2vw); color: var(--vg-fg-2); }
    :host([look="line"]) .o[aria-checked="true"] { color: var(--vg-ink); }
    :host([look="line"]) .copy { inset: auto -8px 0; height: calc(var(--vg-border-w, 1px) + 2px); padding: 0; }
    :host([look="line"]) .copy .seg { display: none; }
    /* Too narrow for the words: the icons go first, then the words wrap */
    :host([data-tight]) { width: 100%; }
    :host([data-tight]) svg { display: none; }
    :host([data-tight]) .seg { grid-auto-columns: minmax(0, auto); }
    :host([data-tight]) :is(.o, .c) { padding-inline: 3px; letter-spacing: normal; hyphens: auto; }
    @media (forced-colors: active) { .copy { background: Highlight; forced-color-adjust: none; } .c { color: HighlightText; } }
  `];

  get _list() { return Array.isArray(this.options) ? this.options : []; }
  get _index() { return Math.max(0, this._list.findIndex((o) => String(o.id) === String(this.value))); }
  get formValue() { return this._list.length ? String(this._list[this._index].id) : null; }
  focus(o) { this.$('.o[tabindex="0"]')?.focus(o); }

  connected() {
    this._ro = new ResizeObserver(() => this._place(false));
    this._ro.observe(this.$('.g'));
  }
  disconnected() { this._ro?.disconnect(); }

  render() {
    const at = this._index;
    const inner = (o) => html`${o.icon ? glyph(o.icon, 18) : ''}${o.label ? html`<span>${o.label}</span>` : ''}`;
    return html`<div class="g" role="radiogroup" aria-label="${this.label}" aria-disabled="${this.disabled ? 'true' : 'false'}" data-keydown="onKey">
      <div class="seg">${this._list.map((o, i) => html`<button type="button" class="o press" role="radio" aria-checked="${i === at ? 'true' : 'false'}" tabindex="${i === at ? 0 : -1}"
        aria-disabled="${this.disabled || o.disabled ? 'true' : 'false'}" value="${o.id}" data-click="onPick">${inner(o)}</button>`)}</div>
      ${this._list.length ? html`<div class="copy" aria-hidden="true"><div class="seg">${this._list.map((o) => html`<span class="c">${inner(o)}</span>`)}</div></div>` : ''}
    </div>`;
  }

  updated() { this._place(true); }

  _place(animate) {
    const g = this.$('.g');
    if (!g || !g.offsetWidth) return;
    this.removeAttribute('data-tight');
    if (g.offsetWidth < this.$('.seg').scrollWidth || g.scrollWidth - 8 > g.offsetWidth + 1) this.setAttribute('data-tight', '');
    const copy = this.$('.copy');
    const o = this.$$('.o')[this._index];
    if (!copy || !o || !o.offsetWidth) return;
    const line = this.look === 'line';
    const left = o.offsetLeft + 8;
    const radius = line ? 0 : parseFloat(getComputedStyle(this.$('.g')).borderTopLeftRadius) || 0;
    glide(copy, clipFor({ left, right: left + o.offsetWidth, width: copy.offsetWidth, y: line ? 0 : 8, radius: Math.min(radius, o.offsetHeight / 2) }), { animate });
  }

  onPick(e, btn) { this.select(btn.value); }

  onKey(e) {
    const list = this._list;
    const i = rove(e.key, this._index, list.map((o) => !o.disabled && !this.disabled));
    if (i < 0) return;
    e.preventDefault();
    this.select(String(list[i].id));
    this.update();
    this.$$('.o')[this._index]?.focus();
  }

  /** Choose an option as a person would: fires the event, which may be refused. */
  select(id) {
    const o = this._list.find((x) => String(x.id) === String(id));
    if (!o || o.disabled || this.disabled || o === this._list[this._index]) return;
    if (this.emit('vg-segmented-change', { value: String(o.id), previous: this.formValue }, { cancelable: true })) this.value = String(o.id);
  }
}

define('vg-segmented', VgSegmented);
