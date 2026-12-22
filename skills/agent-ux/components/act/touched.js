// <vg-touched> — wraps a field, a figure or a paragraph the assistant wrote. When it is written the content is tinted
// for a moment; after that a quiet line says who wrote it and what was there before, with a way to put it back.
// For a row or a cell you cannot wrap, call trace(el, 'written') from act/index.js instead.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { trace, KINDS } from './trace.js';

export class VgTouched extends VgElement {
  static props = {
    /** What to show when it is marked: written, pointed, target, row or reply */
    kind: { type: String, default: 'written' },
    /** The content was written by the assistant: shows the line under it. Setting it plays the trace. */
    on: { type: Boolean, default: false, reflect: true },
    /** Who wrote it */
    by: { type: String, default: 'Assistant' },
    /** What was there before, in words: "19:00". Offers Put back */
    was: String,
    /** Why, or from where: "from Nora's message" */
    note: String,
  };

  static styles = css`
    :host { display: block; min-width: 0; }
    .what { display: flow-root; border-radius: var(--vg-field-radius, var(--vg-radius)); }
    .who {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-3); min-height: 24px; margin-top: var(--vg-s-2);
      font-size: var(--vg-text-xs); color: var(--vg-fg-2); animation: in var(--vg-dur-2) var(--vg-ease-out) both;
    }
    .who > i { width: 6px; height: 6px; border-radius: var(--vg-act-dot-radius, 50%); background: var(--vg-ink); }
    .who > span { overflow-wrap: anywhere; }
    .was { text-decoration: line-through; }
    .back {
      display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: 24px; padding: 0 var(--vg-s-2); border: 0; background: none;
      color: var(--vg-ink); font-weight: 600; cursor: pointer;
    }
    .back:hover { text-decoration: underline; text-underline-offset: 2px; }
    @keyframes in { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) / -2)); } }
  `;

  changed(name, value, old) {
    if (name === 'on' && value && !old && this._connected) this.mark();
  }

  render() {
    return html`
      <div class="what"><slot></slot></div>
      ${this.on ? html`
        <div class="who"><i></i><span>${this.by}${this.note ? `, ${this.note}` : ''}</span>
          ${this.was ? html`<span>was <span class="was">${this.was}</span></span>
            <button class="back" type="button" data-click="putBack" aria-label="Put back ${this.was}">${icon('undo', 12)} Put back</button>` : ''}
        </div>` : ''}
    `;
  }

  /** Play the trace now, on a line of its own or with another kind. */
  mark(kind = this.kind) {
    const box = this.$('.what');
    return box ? trace(box, KINDS[kind] ? kind : 'written') : null;
  }

  putBack() {
    // The host restores the value; preventDefault() means it could not.
    if (!this.emit('vg-touched-back', { was: this.was }, { cancelable: true })) return;
    this.on = false;
    announce(`Put back: ${this.was}`);
    const slot = this.$('slot').assignedElements()[0];
    slot?.focus?.({ preventScroll: true });
  }
}

define('vg-touched', VgTouched);
