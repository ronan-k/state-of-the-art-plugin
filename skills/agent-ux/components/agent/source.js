// <vg-source> — one source the agent read: what kind of thing it is, where it lives, the passage
// that was used and when it was fetched. The link opens the thing itself.
import { VgElement, define, html, css, formatTime } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, originOf, safeHref, toMs, dayLabel } from './_after-util.js';

export const SOURCE_KINDS = {
  doc: { label: 'Document', icon: 'file' },
  web: { label: 'Web page', icon: 'globe' },
  record: { label: 'Record', icon: 'database' },
  file: { label: 'File', icon: 'clip' },
  tool: { label: 'Tool result', icon: 'terminal' },
};

export class VgSource extends VgElement {
  static props = {
    /** Source = { id, title, url?, kind: 'doc'|'web'|'record'|'file'|'tool', snippet?, retrievedAt? } */
    source: Object,
    /** Citation number shown in front, matching the markers in the text. 0: none */
    index: Number,
    /** Row form: one line, no snippet */
    compact: { type: Boolean, reflect: true },
    /** Draw no border (when the parent already frames it, e.g. inside a popover) */
    bare: { type: Boolean, reflect: true },
  };

  static styles = [afterStyles(), css`
    .src {
      display: grid; grid-template-columns: auto auto minmax(0, 1fr); gap: var(--vg-s-2) var(--vg-s-4); align-items: start;
      padding: var(--vg-s-4) var(--vg-s-5); background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
    }
    :host([bare]) .src { border: 0; padding: 0; background: none; }
    .mark { min-width: 2ch; color: var(--vg-fg-3); font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); text-align: right; }
    .mark:empty { display: none; }
    .mark:empty + .kind { grid-column: 1 / span 2; }
    .kind { color: var(--vg-fg-2); }
    .name { font-weight: 550; font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .name a { color: var(--vg-fg); text-decoration: underline; text-decoration-color: var(--vg-line-strong); display: inline; }
    .name a:hover { color: var(--vg-ink); text-decoration-color: currentColor; }
    .name a svg { display: inline; vertical-align: -1px; color: var(--vg-fg-3); }
    .name .ext { white-space: nowrap; }
    .where { display: flex; flex-wrap: wrap; gap: 0 var(--vg-s-4); margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .where .origin { color: var(--vg-fg); }
    .snippet {
      margin: var(--vg-s-3) 0 0; padding-left: var(--vg-s-4); border-left: 2px solid var(--vg-line-strong);
      font-size: var(--vg-text-sm); color: var(--vg-fg-2); overflow-wrap: anywhere;
      display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
    }
    :host([compact]) .src { padding: var(--vg-s-3) var(--vg-s-4); }
    :host([compact]) .body { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--vg-s-4); }
    :host([compact]) .where { margin-top: 0; }
    .none { color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
  `];

  render() {
    const s = this.source;
    if (!s) return html`<p class="none">No source given.</p>`;
    const kind = SOURCE_KINDS[s.kind] || SOURCE_KINDS.doc;
    const href = safeHref(s.url);
    const origin = originOf(s.url);
    const t = toMs(s.retrievedAt);
    const when = Number.isNaN(t) ? '' : `${dayLabel(t) === 'Today' ? '' : dayLabel(t) + ' '}${formatTime(t)}`;
    const title = s.title || origin || 'Untitled source';
    return html`
      <article class="src" aria-label="${this.index ? `Source ${this.index}: ` : 'Source: '}${title}">
        <span class="mark mono" aria-hidden="true">${this.index ? this.index : ''}</span>
        <span class="kind">${icon(kind.icon, 16)}</span>
        <div class="body">
          <div class="name">
            ${href
              ? html`<a href="${href}" target="_blank" rel="noopener noreferrer" data-click="open">${title}<span class="ext"> ${icon('external', 12)}</span><span class="sr-only"> (opens in a new tab)</span></a>`
              : html`<span>${title}</span>`}
          </div>
          <div class="where">
            ${origin ? html`<span class="origin mono">${origin}</span>` : ''}
            <span>${kind.label}</span>
            ${when ? html`<span>Retrieved <time class="num">${when}</time></span>` : ''}
            ${s.url && !href ? html`<span>Link not opened: unsupported address</span>` : ''}
          </div>
          ${s.snippet && !this.compact ? html`<blockquote class="snippet">${s.snippet}</blockquote>` : ''}
        </div>
      </article>
    `;
  }

  open(e) {
    // The host may route the link itself (open a side panel); preventDefault() stops the navigation.
    if (!this.emit('vg-source-open', { source: this.source }, { cancelable: true })) e.preventDefault();
  }
}

define('vg-source', VgSource);
