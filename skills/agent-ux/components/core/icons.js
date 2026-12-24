// Icons: 16px grid, 1.5 stroke, currentColor. Drawn for this kit, no icon library.
import { raw } from './element.js';

const P = {
  check: '<path d="M3 8.5l3.2 3.2L13 4.8"/>',
  x: '<path d="M4 4l8 8M12 4l-8 8"/>',
  undo: '<path d="M6 3.5L2.5 7 6 10.5"/><path d="M3 7h6.5a3.5 3.5 0 010 7H7"/>',
  redo: '<path d="M10 3.5L13.5 7 10 10.5"/><path d="M13 7H6.5a3.5 3.5 0 000 7H9"/>',
  play: '<path d="M5 3.5v9l7.5-4.5z"/>',
  pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>',
  stop: '<rect x="4" y="4" width="8" height="8" rx="1"/>',
  search: '<circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2L13.5 13.5"/>',
  mail: '<rect x="2" y="3.5" width="12" height="9" rx="1"/><path d="M2.5 4.5L8 9l5.5-4.5"/>',
  edit: '<path d="M10.5 2.8l2.7 2.7-7.4 7.4-3.3.6.6-3.3z"/>',
  trash: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3.2l2 1.3"/>',
  alert: '<path d="M8 2.5l6 10.5H2z"/><path d="M8 6.5v3M8 11.3v.2"/>',
  info: '<circle cx="8" cy="8" r="5.5"/><path d="M8 7.2V11M8 5v.2"/>',
  'chevron-right': '<path d="M6 3.5L10.5 8 6 12.5"/>',
  'chevron-down': '<path d="M3.5 6L8 10.5 12.5 6"/>',
  'chevron-up': '<path d="M3.5 10L8 5.5 12.5 10"/>',
  'arrow-up': '<path d="M8 13V3M3.5 7.5L8 3l4.5 4.5"/>',
  'arrow-down': '<path d="M8 3v10M3.5 8.5L8 13l4.5-4.5"/>',
  'arrow-right': '<path d="M3 8h10M8.5 3.5L13 8l-4.5 4.5"/>',
  link: '<path d="M6.8 9.2a2.8 2.8 0 004 0l2-2a2.8 2.8 0 00-4-4l-.8.8"/><path d="M9.2 6.8a2.8 2.8 0 00-4 0l-2 2a2.8 2.8 0 004 4l.8-.8"/>',
  external: '<path d="M9 3h4v4M13 3L7.5 8.5M11 9.5V13H3V5h3.5"/>',
  file: '<path d="M4 2.5h5L12 5.5v8H4z"/><path d="M9 2.5v3h3"/>',
  shield: '<path d="M8 2.2l5 1.8v3.6c0 3-2 5.2-5 6.2-3-1-5-3.2-5-6.2V4z"/>',
  eye: '<path d="M1.8 8S4 3.8 8 3.8 14.2 8 14.2 8 12 12.2 8 12.2 1.8 8 1.8 8z"/><circle cx="8" cy="8" r="1.8"/>',
  bolt: '<path d="M8.8 2L3.5 9h4l-.8 5 5.3-7H8z"/>',
  copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5v-3h-8v8h3"/>',
  user: '<circle cx="8" cy="5.5" r="2.8"/><path d="M2.8 13.5c.6-2.6 2.6-4 5.2-4s4.6 1.4 5.2 4"/>',
  agent: '<rect x="3" y="5" width="10" height="8" rx="1.5"/><path d="M8 5V2.5M6 8.5v1M10 8.5v1"/>',
  dots: '<path d="M3.5 8h.01M8 8h.01M12.5 8h.01" stroke-width="2.2"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  minus: '<path d="M3 8h10"/>',
  lock: '<rect x="3.5" y="7" width="9" height="6.5" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/>',
  refresh: '<path d="M13 8a5 5 0 01-9 3M3 8a5 5 0 019-3"/><path d="M12.5 2.5V5H10M3.5 13.5V11H6"/>',
  send: '<path d="M8 13V3M3.5 7.5L8 3l4.5 4.5"/>',
  mic: '<rect x="6" y="2" width="4" height="7.5" rx="2"/><path d="M3.5 8a4.5 4.5 0 009 0M8 12.5V14"/>',
  clip: '<path d="M12.5 7.5l-5 5a3 3 0 01-4.2-4.2l5.6-5.6a2 2 0 012.8 2.8L6.3 10.9a1 1 0 01-1.4-1.4L9.5 5"/>',
  branch: '<circle cx="4.5" cy="3.5" r="1.5"/><circle cx="4.5" cy="12.5" r="1.5"/><circle cx="11.5" cy="5.5" r="1.5"/><path d="M4.5 5v6M11.5 7c0 2.5-7 1.5-7 4"/>',
  flag: '<path d="M4 14V2.5M4 3h8l-2 3 2 3H4"/>',
  coin: '<circle cx="8" cy="8" r="5.5"/><path d="M9.8 6.2c-.4-.6-1-.9-1.8-.9-1.1 0-1.9.6-1.9 1.4 0 2 3.8.8 3.8 2.7 0 .8-.8 1.4-1.9 1.4-.8 0-1.5-.3-1.9-.9M8 4v1.3M8 10.8V12"/>',
  calendar: '<rect x="2.5" y="3.5" width="11" height="10" rx="1"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3"/>',
  database: '<ellipse cx="8" cy="4" rx="5" ry="2"/><path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2"/>',
  globe: '<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c2 2 2 9 0 11M8 2.5c-2 2-2 9 0 11"/>',
  terminal: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M4.5 6.5L6.5 8l-2 1.5M8 10h3"/>',
  sliders: '<path d="M2.5 5h6M11.5 5h2M2.5 11h2M7.5 11h6"/><circle cx="10" cy="5" r="1.5"/><circle cx="6" cy="11" r="1.5"/>',
  layers: '<path d="M8 2.5L2.5 5.5 8 8.5l5.5-3z"/><path d="M2.5 8.5L8 11.5l5.5-3"/>',
  memory: '<rect x="3.5" y="3.5" width="9" height="9" rx="1"/><path d="M6 1.5v2M10 1.5v2M6 12.5v2M10 12.5v2M1.5 6h2M1.5 10h2M12.5 6h2M12.5 10h2"/>',
  hand: '<path d="M5 8V3.8a1 1 0 012 0V7M7 7V2.8a1 1 0 012 0V7M9 7V3.8a1 1 0 012 0V9"/><path d="M11 9V6.5a1 1 0 012 0V10c0 2.5-1.8 4-4.2 4C6.5 14 5.4 13 4.2 11L3 8.8a1 1 0 011.7-1L5 8.3"/>',
  spark: '<path d="M8 2v3.5M8 10.5V14M2 8h3.5M10.5 8H14M4 4l2 2M10 10l2 2M12 4l-2 2M6 10l-2 2"/>',
  thumbup: '<path d="M5.5 7l2.2-4.5c.9 0 1.6.7 1.6 1.6V6h3a1.2 1.2 0 011.2 1.4l-.7 4.4a1.2 1.2 0 01-1.2 1H5.5z"/><path d="M5.5 7H3v5.8h2.5"/>',
  thumbdown: '<path d="M10.5 9l-2.2 4.5c-.9 0-1.6-.7-1.6-1.6V10h-3a1.2 1.2 0 01-1.2-1.4l.7-4.4a1.2 1.2 0 011.2-1h6.1z"/><path d="M10.5 9H13V3.2h-2.5"/>',
  circle: '<circle cx="8" cy="8" r="5.5"/>',
  'circle-dot': '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.8" fill="currentColor" stroke="none"/>',
  'circle-check': '<circle cx="8" cy="8" r="5.5"/><path d="M5.5 8.2l1.8 1.8 3.3-3.6"/>',
  'circle-x': '<circle cx="8" cy="8" r="5.5"/><path d="M6 6l4 4M10 6l-4 4"/>',
  'circle-dash': '<circle cx="8" cy="8" r="5.5" stroke-dasharray="2.4 2.4"/>',
};

export const iconNames = Object.keys(P);

/** icon('check'), icon('undo', 14). Decorative by default; pass a label for a meaningful icon. */
export function icon(name, size = 16, label = '') {
  const body = P[name] || P.circle;
  const a11y = label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
  return raw(
    `<svg class="vg-i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${body}</svg>`
  );
}
