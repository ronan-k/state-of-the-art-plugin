// <vg-empty> — an empty state that says why it is empty and what to do next.
// Left-aligned, one clear next step. Never a dead end. The four reasons do not share one mould:
//   first-use   a line drawing, the words and the way to start
//   no-results  no drawing: the filters in force are the content, each removable
//   cleared     one quiet line with a check: nothing to do is not an event
//   no-access   a lock at the heading and who can fix it
// `plain` drops the drawing from first-use too; slot="art" puts your own back anywhere.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { art } from './_icons.js';

// Which variants carry the 56px drawing, and the 16px mark the others put before the heading.
const DRAWN = { 'first-use': true };
const MARK = { cleared: 'circle-check', 'no-access': 'lock' };

const DEFAULTS = {
  'first-use': { heading: 'Nothing here yet', message: '' },
  'no-results': { heading: 'Nothing matches these filters', message: 'Remove a filter, or clear them all to see everything.', action: 'Clear filters' },
  cleared: { heading: 'All done', message: '' },
  'no-access': { heading: "You don’t have access to this", message: 'Ask the owner of this workspace to give you access.' },
};

export class VgEmpty extends VgElement {
  static props = {
    /** first-use | no-results | cleared | no-access */
    variant: { type: String, default: 'first-use', reflect: true },
    /** Why it is empty, as a statement: "No refund requests yet", "All 14 refund requests handled" */
    heading: String,
    /** What will appear here or what to do next (or use the default slot for richer text) */
    message: String,
    /** no-results: the active filters, as strings or { id, label, value }; each can be removed */
    filters: Array,
    /** Label of the primary action: "Import refund requests". no-results defaults to "Clear filters" */
    actionLabel: String,
    /** Label of a quieter second action: "View handled requests" */
    secondaryLabel: String,
    /** No line drawing (first-use shows one by default) */
    plain: { type: Boolean, reflect: true },
    /** Heading level for the document outline */
    level: { type: Number, default: 3 },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .empty { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 var(--vg-s-7); align-items: start; padding: var(--vg-s-7); }
    .art { grid-row: 1 / span 2; }
    .txt, .actions { grid-column: 2; min-width: 0; }
    .empty[data-bare] .txt, .empty[data-bare] .actions { grid-column: 1; }
    .empty[data-bare] { grid-template-columns: minmax(0, 1fr); padding: var(--vg-s-6); }
    /* Drawn in text colours, so the lines hold their contrast in dark as in light. */
    .art { color: var(--vg-fg-2); padding-top: var(--vg-s-1); }
    .art svg .soft { stroke: var(--vg-fg-3); }
    .art svg .acc { stroke: var(--vg-ink); stroke-width: 2; }
    :host([variant="cleared"]) .art svg .acc { stroke: var(--vg-ok); }
    :host([variant="no-access"]) .art svg .acc { stroke: var(--vg-fg); }
    .h .mk { display: inline-block; vertical-align: -2px; margin-right: var(--vg-s-3); color: var(--vg-fg-2); }
    :host([variant="cleared"]) .h .mk { color: var(--vg-ok); }
    /* cleared: a single line, the words left and the way back right. */
    :host([variant="cleared"]) .empty[data-bare] { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-6); padding: var(--vg-s-5) var(--vg-s-6); }
    :host([variant="cleared"]) .empty[data-bare] .txt { flex: 1 1 28ch; min-width: 0; }
    :host([variant="cleared"]) .empty[data-bare] .h { font: 600 var(--vg-text-md) / var(--vg-leading-tight) var(--vg-font-sans); }
    :host([variant="cleared"]) .empty[data-bare] .msg { margin-top: var(--vg-s-1); font-size: var(--vg-text-sm); }
    :host([variant="cleared"]) .empty[data-bare] .actions { margin-top: 0; }
    :host([variant="no-results"]) .empty[data-bare] .h { font: 600 var(--vg-text-md) / var(--vg-leading-tight) var(--vg-font-sans); }
    :host([variant="no-results"]) .empty[data-bare] .msg { margin-top: var(--vg-s-2); font-size: var(--vg-text-sm); }
    :host([variant="no-results"]) .empty[data-bare] .actions { margin-top: var(--vg-s-5); }

    .h { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); text-wrap: balance; overflow-wrap: anywhere; }
    .msg { margin-top: var(--vg-s-3); color: var(--vg-fg-2); max-width: 56ch; overflow-wrap: anywhere; }

    .filters { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); margin-top: var(--vg-s-5); }
    .f {
      display: inline-flex; align-items: center; max-width: 100%; min-height: var(--vg-control-h-sm);
      border: var(--vg-border); border-radius: var(--vg-radius-sm); background: var(--vg-surface);
      font-size: var(--vg-text-xs);
    }
    .f .t { padding: 0 var(--vg-s-2) 0 var(--vg-s-4); min-width: 0; }
    .f .k { color: var(--vg-fg-3); }
    .f button {
      display: grid; place-items: center; width: var(--vg-control-h-sm); height: var(--vg-control-h-sm); flex: none;
      border: 0; background: none; color: var(--vg-fg-3); cursor: pointer; border-radius: var(--vg-radius-sm);
    }
    .f button:hover { color: var(--vg-fg); background: var(--vg-surface-2); }

    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4); margin-top: var(--vg-s-6); }
    .actions:not(:has(button)):not(:has(slot[data-filled])) { display: none; }

    @container (max-width: 400px) {
      .empty { grid-template-columns: 1fr; padding: var(--vg-s-6); }
      .art { grid-row: auto; margin-bottom: var(--vg-s-5); }
      .txt, .actions { grid-column: 1; }
    }
  `;

  get _filters() {
    return (this.filters || []).map((f, i) =>
      typeof f === 'string' ? { id: f, label: '', value: f } : { id: f.id ?? f.label ?? String(i), label: f.label || '', value: f.value ?? '' }
    );
  }

  render() {
    const d = DEFAULTS[this.variant] || DEFAULTS['first-use'];
    const heading = this.heading || d.heading;
    const message = this.message || d.message;
    const filters = this.variant === 'no-results' ? this._filters : [];
    const action = this.actionLabel || (this.variant === 'no-results' && filters.length ? d.action : '');
    const clears = this.variant === 'no-results' && !this.actionLabel;
    const variant = DEFAULTS[this.variant] ? this.variant : 'first-use';
    const own = this._ownArt;
    const drawn = own || (DRAWN[variant] && !this.plain);
    const mark = !drawn && MARK[variant];
    return html`
      <section class="empty" ${drawn ? '' : html`data-bare`} aria-labelledby="h">
        <div class="art" ${drawn ? '' : html`hidden`}><slot name="art">${drawn ? art(variant) : ''}</slot></div>
        <div class="txt">
          <p class="h" id="h" role="heading" aria-level="${this.level}">${mark ? html`<span class="mk">${icon(mark, 16)}</span>` : ''}${heading}</p>
          <div class="msg"><slot>${message}</slot></div>
          ${filters.length
            ? html`<ul class="filters" aria-label="Active filters">
                ${filters.map((f) => html`
                  <li class="f" data-key="${f.id}">
                    <span class="t truncate" title="${f.label ? f.label + ': ' : ''}${f.value}">${f.label ? html`<span class="k">${f.label}</span> ` : ''}${f.value}</span>
                    <button type="button" data-click="removeFilter" data-id="${f.id}" aria-label="Remove filter ${f.label ? f.label + ': ' : ''}${f.value}">${icon('x', 12)}</button>
                  </li>`)}
              </ul>`
            : ''}
        </div>
        <div class="actions">
            ${action ? html`<button type="button" class="btn ${this.variant === 'first-use' ? 'btn-primary' : ''}" data-click="${clears ? 'clear' : 'act'}">${action}</button>` : ''}
            ${this.secondaryLabel ? html`<button type="button" class="btn" data-click="second">${this.secondaryLabel}</button>` : ''}
          <slot name="actions"></slot>
        </div>
      </section>
    `;
  }

  /** True when the host supplied its own drawing in slot="art". */
  get _ownArt() { return !!this.querySelector(':scope > [slot="art"]'); }

  updated() {
    const slot = this.$('slot[name="actions"]');
    if (slot) slot.toggleAttribute('data-filled', slot.assignedElements().length > 0);
  }

  act() { this.emit('vg-action', { variant: this.variant }); }
  second() { this.emit('vg-secondary', { variant: this.variant }); }
  clear() { this.emit('vg-clear-filters', { filters: this._filters }); }
  removeFilter(_e, node) {
    const filter = this._filters.find((f) => String(f.id) === node.dataset.id);
    this.emit('vg-remove-filter', { filter });
  }
}

define('vg-empty', VgEmpty);
