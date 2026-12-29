// Glyphs the core set lacks, in the same style: 16 grid, 1.5 stroke, currentColor.
import { raw } from '../core/element.js';
import { icon } from '../core/icons.js';

const P = {
  'chevron-left': '<path d="M10 3.5L5.5 8l4.5 4.5"/>',
  image: '<rect x="2.5" y="3" width="11" height="10" rx="1"/><path d="M3 11.5l3.2-3.2 2.3 2.2 1.8-1.8 2.9 2.8"/><circle cx="10.6" cy="6" r=".9"/>',
  upload: '<path d="M8 10.5V3M4.8 6L8 2.8 11.2 6"/><path d="M2.8 10.5v2.7h10.4v-2.7"/>',
  heart: '<path d="M8 13.2S2.4 9.9 2.4 6.2A2.9 2.9 0 018 5a2.9 2.9 0 015.6 1.2C13.6 9.9 8 13.2 8 13.2z"/>',
  bag: '<path d="M3.5 5.5h9l-.7 8H4.2z"/><path d="M6 5.5V4.3a2 2 0 014 0v1.2"/>',
  box: '<path d="M2.5 5L8 2.5 13.5 5v6L8 13.5 2.5 11z"/><path d="M2.5 5L8 7.5 13.5 5M8 7.5v6"/>',
};

export function glyph(name, size = 16) {
  if (!P[name]) return icon(name, size);
  size = Number(size) > 0 ? Number(size) : 16;
  return raw(`<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`);
}
