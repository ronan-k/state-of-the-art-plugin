// <vg-footer> — the end of a page: who this is, the few links nobody looks for until they need them.
import { VgElement, define, html, css } from '../core/element.js';
import { safeHref } from './_logic.js';

export class VgFooter extends VgElement {
  static props = {
    /** Name of the product or company */
    name: String,
    /** One sentence under it */
    line: String,
    /** Links: [{ label, href, group }]. With groups, they stand in columns. */
    links: Array,
    /** Last line: "© 2026 Lapcount, Lyon" */
    legal: String,
    /** Accessible name of the links */
    label: { type: String, default: 'Footer' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    footer { position: relative; border-top: var(--vg-frame-border, var(--vg-border)); border-width: max(1px, var(--vg-border-w, 1px)) 0 0; border-style: solid; border-color: var(--vg-line-strong); background: var(--vg-foot-bg, transparent); padding: var(--vg-s-7) var(--vg-s-6) var(--vg-s-6); }
    /* The brand's header strip closes the page as it opened it */
    .band { position: absolute; inset: 0 0 auto; height: var(--vg-head-pad, 0px); background: var(--vg-head-image, none), color-mix(in srgb, var(--vg-ink) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent)); border-bottom: var(--vg-head-rule, 0 solid transparent); }
    .in { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--vg-s-7); padding-top: var(--vg-head-pad, 0px); }
    .who { flex: 1 1 220px; max-width: 42ch; }
    .name { font: var(--vg-heading-weight, 650) var(--vg-text-xl) / var(--vg-leading-tight) var(--vg-font-display); text-transform: var(--vg-heading-transform, none); letter-spacing: var(--vg-heading-tracking, normal); }
    .line { margin-top: var(--vg-s-3); color: var(--vg-fg-2); }
    nav { display: flex; flex-wrap: wrap; gap: var(--vg-s-6) var(--vg-s-8); }
    ul { display: grid; align-content: start; gap: var(--vg-s-1); }
    .flat ul { display: flex; flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-6); }
    a { display: inline-flex; align-items: center; min-height: 28px; color: var(--vg-fg); text-decoration: underline; text-decoration-color: transparent; transition: text-decoration-color var(--vg-dur-1) var(--vg-ease-out); }
    a:hover { text-decoration-color: currentColor; }
    .caps { margin-bottom: var(--vg-s-2); }
    .legal { margin-top: var(--vg-s-7); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    @container (max-width: 560px) { a { min-height: 40px; } .in { flex-direction: column; gap: var(--vg-s-6); } .who { flex: none; } }
  `;

  render() {
    const groups = new Map();
    for (const l of this.links || []) {
      const g = l.group || '';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(l);
    }
    const list = (items) => html`<ul>${items.map((l) => html`<li><a href="${safeHref(l.href) || '#'}">${l.label}</a></li>`)}</ul>`;
    return html`
      <footer>
        <div class="band"></div>
        <div class="in">
          <div class="who">${this.name ? html`<p class="name">${this.name}</p>` : ''}${this.line ? html`<p class="line">${this.line}</p>` : ''}<slot></slot></div>
          ${groups.size ? html`<nav aria-label="${this.label}" class="${groups.size === 1 && groups.has('') ? 'flat' : ''}">
            ${[...groups].map(([g, items]) => html`<div>${g ? html`<p class="caps">${g}</p>` : ''}${list(items)}</div>`)}
          </nav>` : ''}
        </div>
        ${this.legal ? html`<p class="legal">${this.legal}</p>` : ''}
      </footer>`;
  }
}

define('vg-footer', VgFooter);
