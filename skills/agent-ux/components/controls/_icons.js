// Glyphs the core set does not have, same grid (16) and stroke (1.5). glyph(name) looks here first, then in core.
import { raw } from '../core/element.js';
import { icon } from '../core/icons.js';

const P = {
  bell: '<path d="M3.5 11.5h9c-1-1-1.3-2-1.3-4.3a3.2 3.2 0 00-6.4 0c0 2.3-.3 3.300-1.300 4.300z"/><path d="M6.800 13.600a1.300 1.300 0 002.400 0"/>',
  heart: '<path d="M8 13.300S2.300 10 2.300 6.200A2.900 2.900 0 018 5a2.900 2.900 0 015.700 1.200C13.700 10 8 13.300 8 13.300z"/>',
  star: '<path d="M8 2.300l1.750 3.650 4 .55-2.900 2.800.7 4L8 11.400l-3.550 1.900.7-4-2.900-2.800 4-.55z"/>',
  bookmark: '<path d="M4.200 2.500h7.600v11L8 10.600l-3.800 2.900z"/>',
  home: '<path d="M2.500 7.700L8 2.800l5.500 4.900"/><path d="M4 6.500v7h8v-7"/><path d="M6.700 13.500V9.800h2.600v3.700"/>',
  bag: '<path d="M3.300 5.500h9.400l.8 8h-11z"/><path d="M5.700 7.300V4.600a2.300 2.300 0 014.600 0v2.700"/>',
  gift: '<path d="M2.500 5.500h11v3h-11z"/><path d="M3.500 8.500v5h9v-5M8 5.500v8"/><path d="M8 5.500C5 5.500 4.300 2.500 6 2.500S8 5.500 8 5.500s.3-3 2-3 1 3-2 3z"/>',
  ticket: '<path d="M2.500 4.500h11v2.200a1.300 1.300 0 000 2.600v2.200h-11V9.300a1.300 1.300 0 000-2.600z"/><path d="M9.800 6v.01M9.800 8v.01M9.800 10v.01"/>',
  server: '<rect x="2.500" y="3" width="11" height="4.300" rx=".8"/><rect x="2.500" y="8.700" width="11" height="4.300" rx=".8"/><path d="M5 5.200h.01M5 10.900h.01M8 5.200h3M8 10.900h3"/>',
  'arrow-left': '<path d="M13 8H3M7.500 3.500L3 8l4.500 4.500"/>',
};

export const glyphNames = Object.keys(P);

/** glyph('bell', 20): decorative, currentColor. */
export function glyph(name, size = 16) {
  if (!P[name]) return icon(name, size);
  return raw(`<svg class="vg-i" width="${Number(size)}" height="${Number(size)}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`);
}
