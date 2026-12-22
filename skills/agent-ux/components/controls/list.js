// <vg-list> — a short written list: steps with a bold number in the accent colour, or points in the brand's own shape.
// For the live steps of a run, with their status, use <vg-steps>.
import { VgElement, define, html, css } from '../core/element.js';

export class VgList extends VgElement {
  static props = {
    /** ["Line", …] or [{ text, detail? }] */
    items: Array,
    /** points | steps */
    kind: { type: String, default: 'points', reflect: true },
    /** First number, when a list goes on after a picture */
    start: { type: Number, default: 1 },
  };

  static styles = css`
    :host { display: block; }
    li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 var(--vg-s-5); align-items: baseline; }
    li + li { margin-top: var(--vg-s-4); }
    .n { min-width: 1.2em; font: 700 var(--vg-text-lg) / 1 var(--vg-font-display); font-variant-numeric: tabular-nums; color: var(--vg-ink); text-align: end; }
    .p { width: 0.4em; height: 0.4em; align-self: start; margin-top: calc(var(--vg-leading) * 0.5em - 0.2em); border-radius: var(--vg-radius-pill); background: var(--vg-ink); }
    .t { overflow-wrap: anywhere; max-width: 62ch; }
    .d { display: block; color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .none { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
  `;

  render() {
    const list = (Array.isArray(this.items) ? this.items : []).map((i) => (typeof i === 'object' && i ? i : { text: i }));
    if (!list.length) return html`<p class="none">Nothing listed.</p>`;
    const steps = this.kind === 'steps';
    // The marks are drawn, so the roles are written back: a list without bullets is not a list to every screen reader.
    const rows = list.map((o, i) => html`<li role="listitem">${steps ? html`<span class="n">${this.start + i}</span>` : html`<span class="p" aria-hidden="true"></span>`}<span class="t">${o.text}${o.detail ? html`<span class="d">${o.detail}</span>` : ''}</span></li>`);
    return steps ? html`<ol role="list">${rows}</ol>` : html`<ul role="list">${rows}</ul>`;
  }
}

define('vg-list', VgList);
