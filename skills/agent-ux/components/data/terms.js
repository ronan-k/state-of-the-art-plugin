// <vg-terms> — a list of names and what they are: an order, a parcel, a recipe card. The brand decides how the two sides
// meet: a column, dotted leaders, a ruled ledger.
import { VgElement, define, html, css, nextId } from '../core/element.js';
import { frameStyles, frameTop } from './_frame.js';
import { safeUrl } from './_logic.js';
import { word } from './_words.js';

export class VgTerms extends VgElement {
  static props = {
    /** Title of the list */
    label: String,
    /** Small capitals on the top strip */
    kicker: String,
    /** [{ term, value, href?, note? }] */
    items: Array,
    /** The last line, set apart under a thick rule: { term, value } */
    total: Object,
    /** No frame, for a page that is already a card */
    plain: { type: Boolean, reflect: true },
    /** What to say when there is nothing in it. Empty: "Nothing to show.", in the language of the page. */
    empty: String,
    /** { nothing?: string, notGiven?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [frameStyles, css`
    :host { display: block; container-type: inline-size; }
    :host([plain]) .frame { --pad: 0px; background: none; border: 0; border-radius: 0; box-shadow: none; overflow: visible; }
    dl { display: grid; grid-template-columns: var(--vg-rows-cols, minmax(96px, max-content) minmax(0, 1fr)); gap: var(--vg-s-4) var(--vg-s-6); padding: var(--vg-s-5) var(--pad); font-size: var(--vg-text-md); }
    .ttl + dl { padding-top: 0; }
    :host([plain]) dl { padding-block: 0; }
    .kv { display: grid; grid-column: var(--vg-kv-span, 1 / -1); grid-template-columns: var(--vg-kv-cols, subgrid); align-items: baseline; padding-block: var(--vg-kv-pad, 0px); border-bottom: var(--vg-kv-rule, 0 solid transparent); }
    dt { color: var(--vg-fg-2); overflow-wrap: anywhere; }
    dd { min-width: 0; overflow-wrap: anywhere; justify-self: var(--vg-kv-justify, start); text-align: var(--vg-kv-justify, start); font-weight: var(--vg-kv-weight, inherit); font-variant-numeric: tabular-nums; }
    .n { display: block; font-size: var(--vg-text-xs); font-weight: 400; color: var(--vg-fg-2); }
    .tot { padding-top: var(--vg-s-4); border-top: max(3px, calc(var(--vg-border-w, 1px) * 1.5)) solid var(--vg-fg); border-bottom: 0; }
    .tot dt { color: var(--vg-fg); font-weight: 700; }
    .tot dd { font-weight: 700; font-size: var(--vg-text-lg); }
    @container (max-width: 300px) { dl { grid-template-columns: 1fr; } .kv { grid-column: 1 / -1; grid-template-columns: 1fr; } dd { justify-self: start; text-align: start; } }
  `];

  constructor() {
    super();
    this._uid = nextId('terms');
  }

  render() {
    const items = (Array.isArray(this.items) ? this.items : []).filter(Boolean);
    const row = (i, cls = '') => {
      const to = safeUrl(i.href);
      return html`<div class="kv ${cls}"><dt>${i.term}</dt><dd>${to ? html`<a href="${to}">${i.value}</a>` : i.value === 0 || i.value ? i.value : html`<span aria-label="${word(this, 'notGiven')}">–</span>`}${i.note ? html`<span class="n">${i.note}</span>` : ''}</dd></div>`;
    };
    return html`
      <section class="frame" ${this.label ? html`aria-labelledby="${this._uid}-t"` : ''}>
        ${frameTop({ kicker: this.kicker, title: this.label, id: `${this._uid}-t` })}
        ${items.length || this.total ? html`<dl data-key="dl">${items.map((i) => row(i))}${this.total ? row(this.total, 'tot') : ''}</dl>` : html`<p class="none" data-key="none">${this.empty || word(this, 'nothing')}</p>`}
      </section>`;
  }
}

define('vg-terms', VgTerms);
