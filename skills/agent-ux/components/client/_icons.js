// Glyphs the client library needs that core/icons.js does not have. Same style: 16 grid, 1.5 stroke, currentColor.
import { raw } from '../core/element.js';
import { icon } from '../core/icons.js';

const P = {
  'chevron-left': '<path d="M10 3.5L5.5 8l4.5 4.5"/>',
  share: '<path d="M8 10V2.5M5 5.300L8 2.500l3 2.800"/><path d="M5.500 7.500H4a1 1 0 00-1 1V13a1 1 0 001 1h8a1 1 0 001-1V8.500a1 1 0 00-1-1h-1.500"/>',
  save: '<path d="M8 2.500V10M5 7.200L8 10l3-2.800"/><path d="M3 11.500V13a1 1 0 001 1h8a1 1 0 001-1v-1.500"/>',
  bag: '<path d="M3.500 5.500h9l-.7 8h-7.600z"/><path d="M6 5.500V4.500a2 2 0 014 0v1"/>',
  box: '<path d="M2.500 5L8 2.500 13.500 5v6L8 13.500 2.500 11z"/><path d="M2.500 5L8 7.500 13.500 5M8 7.500v6"/>',
  needle: '<path d="M13.500 2.500L4 12l-1.500 1.500"/><path d="M11 3.500a1 1 0 011.500 1.500"/><path d="M3 9c2 0 2 3 4 3s2-3 4-3"/>',
  card: '<rect x="1.500" y="3.500" width="13" height="9" rx="1.500"/><path d="M1.500 6.500h13M4 10h3"/>',
  server: '<rect x="2" y="2.500" width="12" height="4.500" rx="1"/><rect x="2" y="9" width="12" height="4.500" rx="1"/><path d="M4.500 4.750h.01M4.500 11.250h.01"/>',
  print: '<path d="M4.500 6V2.500h7V6"/><rect x="2" y="6" width="12" height="5.500" rx="1"/><path d="M4.500 9.500h7v4h-7z"/>',
  home: '<path d="M2.500 7.500L8 3l5.500 4.500V13a.5.5 0 01-.5.5H9.500v-3.500h-3V13.500H3a.5.5 0 01-.5-.5z"/>',
};

/** cicon('share', 16): a client glyph, or the core icon of that name. */
export function cicon(name, size = 16) {
  if (!P[name]) return icon(name, size);
  return raw(`<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`);
}
