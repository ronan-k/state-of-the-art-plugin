// Glyphs the presence library needs that core/icons.js does not have.
// Same style: 16px grid, 1.5 stroke, currentColor.
import { raw } from '../core/element.js';

const P = {
  'mic-off': '<path d="M6 6.2V4a2 2 0 014 0v3.5M9.6 9.1A2 2 0 016 7.6"/><path d="M3.5 8a4.5 4.500 0 007.300 3.500M12.500 8c0 .5-.1 1-.2 1.400M8 12.500V14M2.500 2.500l11 11"/>',
  keyboard: '<rect x="1.500" y="4" width="13" height="8.500" rx="1"/><path d="M4.200 7h.01M6.700 7h.01M9.300 7h.01M11.800 7h.01M5 9.800h6"/>',
  'hang-up': '<path d="M2.200 9.600c3.300-3 8.300-3 11.600 0l-1.300 1.700-2.300-.9V8.700a6.500 6.500 0 00-4.400 0v1.700l-2.300.9z"/>',
};

/** picon('mic-off', 16). Decorative: always pair with text or an aria-label on the control. */
export function picon(name, size = 16) {
  return raw(
    `<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`
  );
}
