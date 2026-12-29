// Glyphs this library needs and core/icons.js does not have. Same grid: 16 px, 1.5 stroke, currentColor.
import { raw } from '../core/element.js';
import { icon } from '../core/icons.js';

const P = {
  bell: '<path d="M4 11V7a4 4 0 018 0v4l1.2 1.5H2.8z"/><path d="M6.7 14.3h2.6"/>',
  menu: '<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>',
  rail: '<rect x="2.5" y="3" width="11" height="10" rx="1.2"/><path d="M6.3 3v10"/>',
  home: '<path d="M2.5 7.5L8 3l5.5 4.5"/><path d="M4 6.5V13h8V6.5"/>',
  bag: '<path d="M3.5 5.5h9l.7 8H2.8z"/><path d="M5.8 7V4.8a2.2 2.2 0 014.4 0V7"/>',
  book: '<path d="M3 3.3h4.2c.5 0 .8.3.8.8v9c0-.5-.3-.8-.8-.8H3z"/><path d="M13 3.3H8.800c-.5 0-.8.3-.8.8v9c0-.5.3-.8.8-.8H13z"/>',
  sound: '<path d="M2.5 6.3h2.3L8 3.5v9L4.8 9.7H2.5z"/><path d="M10.3 6a3 3 0 010 4M12 4.3a5.4 5.4 0 010 7.4"/>',
  mute: '<path d="M2.5 6.3h2.3L8 3.5v9L4.8 9.7H2.5z"/><path d="M10.5 6.300l3.3 3.4M13.8 6.3l-3.3 3.400"/>',
  enter: '<path d="M13 4v4.5H3.5"/><path d="M6.3 5.7L3.5 8.5l2.8 2.8"/>',
};

/** Icon by name: this library's first, then the core's. */
export function licon(name, size = 16) {
  if (!P[name]) return icon(name, size);
  return raw(`<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`);
}
