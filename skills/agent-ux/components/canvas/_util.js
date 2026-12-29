// Helpers the core lacks, for the canvas library only.
import { raw, css, html } from '../core/element.js';
import { icon, iconNames } from '../core/icons.js';

// Extra glyphs in the kit's style: 16 grid, 1.5 stroke, currentColor.
const P = {
  'chevron-left': '<path d="M10 3.5L5.5 8 10 12.5"/>',
  expand: '<path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9"/>',
  shrink: '<path d="M13 7H9V3M3 9h4v4M9 7l4.5-4.5M7 9l-4.5 4.5"/>',
  split: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M8 3v10"/>',
  unified: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M2 8h12"/>',
  quote: '<path d="M3 11.5h3V8H3V7a2.5 2.5 0 012.5-2.5M9.5 11.5h3V8h-3V7A2.5 2.5 0 0112 4.5"/>',
  history: '<path d="M3 8a5 5 0 105-5 5 5 0 00-3.6 1.5L2.5 6"/><path d="M2.5 3v3h3M8 5.5V8l1.8 1.2"/>',
  doc: '<path d="M4 2.5h5L12 5.5v8H4z"/><path d="M6 8h4M6 10.5h4"/>',
  table: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M2 6.5h12M2 10h12M6.5 3v10"/>',
  code: '<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>',
  form: '<rect x="2.5" y="2.5" width="11" height="4" rx="1"/><rect x="2.5" y="9.5" width="11" height="4" rx="1"/>',
  list: '<path d="M6 4h7.5M6 8h7.5M6 12h7.5M2.5 4h.01M2.5 8h.01M2.5 12h.01"/>',
  compare: '<path d="M5.5 2.5v11M10.5 2.5v11M2.5 5.5l3-3 3 3M7.5 10.5l3 3 3-3"/>',
};

/** icon() from the core, plus the canvas glyphs above. */
export function cicon(name, size = 16, label = '') {
  if (!P[name] || iconNames.includes(name)) return icon(name, size, label);
  const a11y = label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
  return raw(`<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${P[name]}</svg>`);
}

/** The focused element, looking through shadow roots. */
export function deepActive(root = document) {
  let el = root.activeElement;
  while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
  return el;
}

/** Is the event coming from a place where typing a letter means typing a letter? */
export function isTyping(e) {
  const t = e.composedPath ? e.composedPath()[0] : e.target;
  return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.nodeName));
}

export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/** ms from a prop that may be a number, a numeric string or an ISO date. */
export function toMs(v) {
  if (v == null || v === '') return null;
  const n = Number(v);
  if (!Number.isNaN(n)) return n;
  const t = new Date(v).getTime();
  return Number.isNaN(t) ? null : t;
}

/** Styles shared by the canvas components: inserted and removed text, marked by more than colour. */
export const changeStyles = css`
  ins, del { text-decoration: none; border-radius: var(--vg-radius-sm); padding: 0 1px; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  ins { background: var(--vg-ok-soft); color: var(--vg-fg); box-shadow: inset 0 -2px 0 var(--vg-ok); }
  del { background: var(--vg-fail-soft); color: var(--vg-fg-2); text-decoration: line-through; text-decoration-color: var(--vg-fail); text-decoration-thickness: 1px; }
  .kbd {
    display: inline-block; min-width: 18px; padding: 0 var(--vg-s-2); text-align: center;
    border: var(--vg-border); border-bottom-width: 2px; border-radius: var(--vg-radius-sm);
    background: var(--vg-surface); color: var(--vg-fg-2);
    font: 550 var(--vg-text-2xs) / 16px var(--vg-font-mono);
  }
`;

/**
 * Word-diff ops as markup: removed words struck, added words marked. Spaces around a changed run stay
 * outside the mark, so a strike never runs through the gap between words.
 * `side`: 'del' or 'ins' shows one side only (side-by-side rows); omitted shows both, with spoken labels.
 */
export function marks(ops, side) {
  return ops.map((o) => {
    if (o.op === 'eq') return o.text;
    if (side && o.op !== side) return '';
    const [, pre, mid, post] = o.text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!mid) return side || o.op === 'ins' ? o.text : '';
    const say = side ? '' : html`<span class="sr-only"> ${o.op === 'ins' ? 'added' : 'removed'}: </span>`;
    return o.op === 'ins' ? html`${pre}<ins>${say}${mid}</ins>${post}` : html`${pre}<del>${say}${mid}</del>${post}`;
  });
}
