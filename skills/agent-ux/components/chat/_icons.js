// Glyphs the chat library needs that core/icons.js does not have. Same style: 16 grid, 1.5 stroke, currentColor.
import { raw } from '../core/element.js';
import { icon, iconNames } from '../core/icons.js';

const P = {
  'chevron-left': '<path d="M10 3.5L5.500 8 10 12.500"/>',
  image: '<rect x="2.500" y="3" width="11" height="10" rx="1"/><circle cx="6" cy="6.500" r="1.200"/><path d="M3 12l3.500-3.500 2.500 2.500 2-2 2.500 2.500"/>',
  sheet: '<rect x="2.500" y="3" width="11" height="10" rx="1"/><path d="M2.500 6.500h11M2.500 9.800h11M6.500 3v10"/>',
  text: '<path d="M4 2.500h5L12 5.500v8H4z"/><path d="M9 2.500v3h3M6 8.500h4M6 11h4"/>',
  wrap: '<path d="M2.500 4h11M2.500 8h8.500a2 2 0 010 4H8.500"/><path d="M10 10.500L8.500 12l1.500 1.500M2.500 12h3"/>',
  lines: '<path d="M7 4h6.500M7 8h6.500M7 12h6.500"/><path d="M3 3.200L4 2.800v2.700M3 7.200h1.500L3 9.300h1.500M3 11h1.500v2.200H3M3.600 12.100h.9"/>',
  queue: '<path d="M2.500 4h8M2.500 8h8M2.500 12h5"/><path d="M11.500 10v4M9.500 12h4"/>',
};

/** Chat icon: own glyphs first, then the core set. */
export function cicon(name, size = 16, label = '') {
  if (!P[name]) return icon(name, size, label);
  const a11y = label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
  return raw(
    `<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${P[name]}</svg>`
  );
}

export const chatIconNames = [...Object.keys(P), ...iconNames];
