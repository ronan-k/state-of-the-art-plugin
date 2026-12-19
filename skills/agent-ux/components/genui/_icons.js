// Glyphs the core set lacks, drawn in the same style: 16 grid, 1.5 stroke, currentColor.
import { raw } from '../core/element.js';

const P = {
  // Unsorted column: a pair of small arrowheads, up and down.
  sort: '<path d="M5 6.5L8 3.5l3 3M5 9.5l3 3 3-3"/>',
};

export function glyph(name, size = 16) {
  // The size goes into raw markup, so it is forced to a number first.
  size = Number(size) > 0 ? Number(size) : 16;
  return raw(`<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`);
}
