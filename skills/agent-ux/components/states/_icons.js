// Glyphs and small line illustrations the states library needs that core/icons.js lacks.
// Same hand as the core set: 1.5 stroke, round caps, currentColor, no fills.
import { raw } from '../core/element.js';
import { icon } from '../core/icons.js';

// 16 grid, like core/icons.js
const G = {
  offline: '<path d="M2.2 6.4a8.2 8.2 0 013.3-2M8 3.8c2.2 0 4.3.9 5.8 2.6M4.6 8.9A4.9 4.9 0 017 7.6M10 8a4.9 4.9 0 011.4.9M8 11.8v.2M2.5 2l11 12"/>',
  online: '<path d="M2.2 6.4a8.2 8.2 0 0111.6 0M4.6 8.9a4.9 4.9 0 016.8 0M8 11.8v.2"/>',
  filter: '<path d="M2.5 3.5h11L9.5 8.4v3.8l-3 1.3V8.4z"/>',
  slow: '<path d="M2.5 11.5a5.5 5.5 0 0111 0"/><path d="M8 11.5L5.2 7.4M8 11.5v.2"/>',
  key: '<circle cx="5.2" cy="10.8" r="2.7"/><path d="M7.2 8.8l6-6M10.8 5.2l1.8 1.8M9 7l1.4 1.4"/>',
};

/** A 16px glyph from this file, falling back to the core set. */
export function glyph(name, size = 16, label = '') {
  if (!G[name]) return icon(name, size, label);
  const a11y = label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
  return raw(
    `<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${G[name]}</svg>`
  );
}

// 64 grid illustrations for <vg-empty>. Three stroke roles, styled by the host component:
//   (plain)  the object      .soft  what is absent or behind      .acc  the one accented mark
const TRAY = '<path d="M11 35l6-13h6M53 35l-6-13h-6"/><path d="M11 35h13a8 8 0 0016 0h13v15a3 3 0 01-3 3H14a3 3 0 01-3-3z"/>';
const A = {
  // A tray with the outline of the first slip about to drop in.
  'first-use': `<path class="soft" d="M24 8h16v19H24z" stroke-dasharray="2.5 3.5"/><path class="acc" d="M32 13v9M27.500 17.500h9"/>${TRAY}`,
  // A list that the lens found nothing in.
  'no-results': '<path class="soft" d="M9 14h34M9 24h17M9 34h13M9 44h17M9 54h30"/><circle cx="40" cy="36" r="11"/><path d="M48.200 44.200L56 52"/><path class="acc" d="M35.500 36h9"/>',
  // The same tray, emptied, with a check above it.
  cleared: `<path class="acc" d="M24 15l6 6 11-12"/>${TRAY}`,
  // A page with a lock over it.
  'no-access': '<path class="soft" d="M17 8h21l10 10v38H17z"/><path class="soft" d="M38 8v10h10"/><rect x="23.500" y="33" width="17" height="13" rx="2"/><path d="M27 33v-4a5 5 0 0110 0v4"/><path class="acc" d="M32 38v3.500"/>',
};

export const artNames = Object.keys(A);

/** A 56px line illustration for an empty state. Decorative: the words next to it carry the meaning. */
export function art(name, size = 56) {
  return raw(
    `<svg class="vg-art" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${A[name] || A['first-use']}</svg>`
  );
}
