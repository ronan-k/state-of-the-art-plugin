// <vg-radio-group> — one of several, always visible, for a form or a settings page. Native radios under the drawing, so
// arrows, Space and forms work as people expect. The point travels from the old choice to the new one.
// A question an agent asks in the conversation, with its own frame per answer, is <vg-choice>.
import { define, html, css, nextId } from '../core/element.js';
import { VgControl, controlStyles, give, travels, play, tokenMs, tokenEasing, motionOff } from './_util.js';

export class VgRadioGroup extends VgControl {
  static props = {
    /** [{ id, label, detail?, disabled? }] */
    options: Array,
    /** Id of the chosen option; empty when nothing is chosen */
    value: { type: String, reflect: true },
    /** The question, shown above */
    label: String,
    /** Side by side when there is room */
    inline: { type: Boolean, reflect: true },
    /** Not available now */
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [controlStyles, css`
    :host { display: block; }
    fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
    legend { padding: 0; margin-bottom: var(--vg-s-3); font-weight: 600; }
    .g { display: grid; justify-items: start; }
    :host([inline]) .g { display: flex; flex-wrap: wrap; gap: 0 var(--vg-s-7); }
    label { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 var(--vg-s-5); align-items: center; min-height: max(44px, var(--h)); padding: var(--vg-s-3) 0; cursor: pointer; }
    label[data-off] { opacity: 0.55; cursor: not-allowed; }
    input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
    /* Turned an eighth: a disc does not notice, a brand without curves gets a diamond, which nobody takes for a checkbox */
    .r {
      rotate: 45deg; position: relative; display: grid; place-items: center; width: 20px; height: 20px; margin-inline: 2px; border: var(--bw) solid var(--vg-line-strong); border-radius: var(--vg-radius-pill);
      background: var(--vg-surface); transition: border-color var(--vg-dur-1) var(--vg-ease-out), background-color var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out));
    }
    .p { width: 9px; height: 9px; border-radius: inherit; background: var(--vg-ink); opacity: 0; }
    input:checked + .r { border-color: var(--vg-ink); }
    input:checked + .r .p { opacity: 1; }
    input:focus-visible + .r { outline: calc(var(--vg-border-w, 1px) + 2px) var(--vg-border-style, solid) var(--vg-ink); outline-offset: 2px; }
    input:active:not(:disabled) + .r { transform: scale(var(--vg-press-scale, 0.97)); filter: var(--vg-press-filter, none); }
    @media (hover: hover) { label:hover:not([data-off]) .r { border-color: var(--vg-ink); background: var(--vg-ink-soft); } }
    .d { display: block; color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .t { overflow-wrap: anywhere; line-height: var(--vg-leading-tight); }
    .none { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
    @media (forced-colors: active) { .p { background: Highlight; } }
  `];

  constructor() {
    super();
    this._uid = nextId('radio');
  }

  focus(o) { (this.$('input:checked') || this.$('input:not(:disabled)'))?.focus(o); }

  render() {
    const list = Array.isArray(this.options) ? this.options : [];
    return html`<fieldset>
      ${this.label ? html`<legend>${this.label}</legend>` : ''}
      ${list.length ? html`<div class="g">${list.map((o) => {
        const off = this.disabled || o.disabled;
        return html`<label data-key="r-${o.id}" ${off ? 'data-off' : ''}><input type="radio" name="${this._uid}" value="${o.id}" ${String(o.id) === String(this.value) ? 'checked' : ''} ${off ? 'disabled' : ''} data-change="onPick"><span class="r"><span class="p"></span></span><span class="t">${o.label}${o.detail ? html`<span class="d">${o.detail}</span>` : ''}</span></label>`;
      })}</div>` : html`<p class="none">No options to choose from.</p>`}
    </fieldset>`;
  }

  changed(name, value, old) {
    if (name !== 'value' || value === old || !this._connected) return;
    // Where the point is now, mid-flight included.
    const p = this._point;
    this._from = p?.isConnected ? p.getBoundingClientRect() : null;
    p?._go?.cancel();
    this._moved = true;
  }

  updated() {
    const p = this.$('input:checked + .r .p');
    this._point = p;
    if (!this._moved) return;
    this._moved = false;
    if (!p || motionOff(this)) return;
    const to = p.getBoundingClientRect();
    const from = this._from;
    const go = from && travels(this);
    // The point lives in a box turned 45 degrees, so the way it has to go is turned back.
    const dx = go ? from.left + from.width / 2 - to.left - to.width / 2 : 0;
    const dy = go ? from.top + from.height / 2 - to.top - to.height / 2 : 0;
    const frames = go
      ? [{ transform: `translate(${(dx + dy) * Math.SQRT1_2}px, ${(dy - dx) * Math.SQRT1_2}px)`, opacity: 1 }, { transform: 'none', opacity: 1 }]
      : [{ opacity: 0, transform: give(this) > 0 ? 'scale(0)' : 'none' }, { opacity: 1, transform: 'none' }];
    p._go = play(p, frames, {
      duration: go ? tokenMs(this, '--vg-spring-snappy-dur', 227) : tokenMs(this, '--vg-dur-2', 200),
      easing: go ? tokenEasing(this, '--vg-spring-snappy', '--vg-ease-out') : tokenEasing(this, '--vg-ease-out'), fill: 'none',
    });
  }

  onPick(e, input) {
    const previous = this.value;
    if (this.emit('vg-radio-change', { value: input.value, previous }, { cancelable: true })) this.value = input.value;
    else this.update(); // the native radio has already moved: put it back
  }
}

define('vg-radio-group', VgRadioGroup);
