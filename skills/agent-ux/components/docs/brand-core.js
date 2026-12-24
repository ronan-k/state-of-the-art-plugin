// The brand builder's logic, DOM-free (docs/brand.js draws it, tests/brand-builder.test.mjs checks it).
//
// A state holds only what was changed, on top of the brand it started from:
//   { from: 'bonk', name: 'Tide', light: { ink: '#0b5e7a' }, dark: {}, radius: 4, ease: 'atlas', … }
// so "start from Bonk" with nothing changed is Bonk to the last token, and an address stays short.
// build(state, bases) turns it into the tokens of a pack; everything the reader did not choose but which
// depends on a choice (secondary text, tints, hover) is worked out again and kept readable.
import { brands, brandInfo, DEFAULT_BRAND } from '../themes/brand.js';
import { mix, readable, toHex, brandId, MOTION_TOKENS } from '../themes/make.js';
import { contrast, checkBrand, parseHex, pairs, TEXT_MIN, UI_MIN } from '../themes/contrast.js';
import { rules, declarations, parseBlocks, resolve } from '../themes/_parse.js';
import { MARK, tail } from '../themes/_write.js';
import { settle } from '../motion/spring.js';

export { contrast, TEXT_MIN, UI_MIN };

/* ---------- what can be chosen ---------- */

/** The colours with a control, per mode. The rest of the palette follows from them. */
export const COLOURS = [
  { id: 'bg', label: 'Page', hint: 'behind everything' },
  { id: 'surface', label: 'Surface', hint: 'cards and panels' },
  { id: 'fg', label: 'Ink', hint: 'text' },
  { id: 'ink', label: 'Signal', hint: 'the agent, main button, running' },
  { id: 'costly', label: 'Needs approval', hint: 'cannot be taken back' },
  { id: 'write', label: 'Reversible', hint: 'done, with an Undo' },
  { id: 'ok', label: 'Done', hint: 'it worked' },
  { id: 'fail', label: 'Failed', hint: 'it did not' },
];
const COLOUR_IDS = COLOURS.map((c) => c.id);
export const MODES = ['light', 'dark'];

/** System fonts only, each with a stack that holds on macOS, Windows and Linux. */
export const STACKS = {
  system: { label: 'System sans', css: 'system-ui, -apple-system, "Segoe UI Variable Text", "Segoe UI", Roboto, sans-serif' },
  grotesk: { label: 'Helvetica', css: '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif' },
  avenir: { label: 'Avenir Next', css: '"Avenir Next", "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif' },
  geometric: { label: 'Futura', css: 'Futura, "Futura PT", "Century Gothic", "Avenir Next", "Trebuchet MS", sans-serif' },
  humanist: { label: 'Gill Sans', css: '"Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif' },
  condensed: { label: 'DIN Condensed', css: '"DIN Condensed", "Bahnschrift Condensed", Oswald, "Arial Narrow", "Avenir Next Condensed", sans-serif' },
  rounded: { label: 'Arial Rounded', css: '"Arial Rounded MT Bold", ui-rounded, "SF Pro Rounded", "Varela Round", Nunito, "Trebuchet MS", sans-serif' },
  book: { label: 'Charter', css: 'Charter, "Bitstream Charter", Cambria, Georgia, serif' },
  didone: { label: 'Didot', css: 'Didot, "Bodoni 72", "Bodoni MT", Baskerville, "Times New Roman", serif' },
  slab: { label: 'Rockwell', css: 'Rockwell, "Rockwell Nova", "Roboto Slab", "Courier New", serif' },
  mono: { label: 'Monospace', css: '"SF Mono", ui-monospace, Menlo, "Cascadia Mono", Consolas, monospace' },
};

export const RANGES = {
  weight: { min: 400, max: 800, step: 50 },
  track: { min: -0.05, max: 0.15, step: 0.01 },
  radius: { min: 0, max: 28, step: 1 },
  border: { min: 1, max: 4, step: 0.5 },
  speed: { min: 0.5, max: 2, step: 0.05 },
};
export const CHOICES = {
  heads: ['none', 'uppercase'],
  labels: ['none', 'uppercase', 'lowercase'],
  shadow: ['none', 'soft', 'hard'],
};
const BRAND_IDS = brands.map((b) => b.id);

/** Each control's short name in the address. */
const KEYS = { head: 'h', body: 't', weight: 'w', track: 'k', heads: 'hc', labels: 'lc', radius: 'r', border: 'b', shadow: 's', speed: 'x', ease: 'e', choreo: 'c' };

/* ---------- state ---------- */

/** A name safe to print anywhere, a CSS comment included. */
export const cleanName = (v) => (typeof v === 'string' ? v : '').normalize('NFC').replace(/[^\p{L}\p{N} &'’.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 32).trim();

const snap = (v, { min, max, step }) => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n)) return undefined;
  return Number((Math.round(Math.min(max, Math.max(min, n)) / step) * step).toFixed(3));
};
const own = (o, k) => (o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : undefined);

/** Any object -> a valid state. Unknown keys are dropped, numbers are clamped, anything else falls back to the base brand. */
export function sanitize(raw) {
  const from = BRAND_IDS.includes(own(raw, 'from')) ? own(raw, 'from') : 'bonk';
  const s = { from, name: cleanName(own(raw, 'name')) || 'My brand', light: {}, dark: {} };
  for (const mode of MODES) {
    for (const id of COLOUR_IDS) {
      const v = own(own(raw, mode), id);
      const rgb = typeof v === 'string' ? parseHex(v) : null;
      if (rgb) s[mode][id] = toHex(rgb);
    }
  }
  for (const k of ['head', 'body']) { const v = own(raw, k); if (typeof v === 'string' && Object.hasOwn(STACKS, v)) s[k] = v; }
  for (const [k, range] of Object.entries(RANGES)) { const n = snap(own(raw, k), range); if (n !== undefined) s[k] = n; }
  for (const [k, list] of Object.entries(CHOICES)) if (list.includes(own(raw, k))) s[k] = raw[k];
  for (const k of ['ease', 'choreo']) if (BRAND_IDS.includes(own(raw, k))) s[k] = raw[k];
  return s;
}

/** State -> the text after # in the address. */
export function encodeHash(state) {
  const s = sanitize(state);
  const q = new URLSearchParams({ from: s.from, name: s.name });
  for (const mode of MODES) {
    const list = Object.entries(s[mode]).map(([k, v]) => `${k}-${v.slice(1)}`);
    if (list.length) q.set(mode, list.join('.'));
  }
  for (const [k, short] of Object.entries(KEYS)) if (s[k] !== undefined) q.set(short, String(s[k]));
  return q.toString();
}

/** The text after # -> a valid state, or null when it does not describe a brand. Never throws. */
export function decodeHash(hash) {
  const text = String(hash ?? '').replace(/^#/, '');
  if (!text || text.length > 2000) return null;
  const q = new URLSearchParams(text);
  if (!q.has('from')) return null;
  const raw = { from: q.get('from'), name: q.get('name') ?? '', light: {}, dark: {} };
  for (const mode of MODES) {
    for (const part of (q.get(mode) || '').split('.')) {
      const m = part.match(/^([a-z]+)-([0-9a-f]{6})$/i);
      if (m && COLOUR_IDS.includes(m[1])) raw[mode][m[1]] = `#${m[2]}`;
    }
  }
  for (const [k, short] of Object.entries(KEYS)) if (q.has(short)) raw[k] = q.get(short);
  return sanitize(raw);
}

/** The pack's id. A shipped brand's id is taken: its own rules would mix with these. */
export function packId(name) {
  const id = brandId(String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  return BRAND_IDS.includes(id) || ['board', 'scoped'].includes(id) ? `my-${id}` : id;
}

/* ---------- the brands to start from ---------- */

/**
 * The shipped packs as token maps, from the text of the stylesheets.
 *   readBases({ tokens, motion, packs: { bonk: css, … } }) -> { defaults: { base, dark }, packs: { bonk: { base, dark }, … } }
 * The spring curves under @supports are left out: a pack gets them from its spring's stiffness and damping.
 */
export function readBases({ tokens, motion, packs = {} }) {
  const t = parseBlocks(tokens);
  const m = Object.assign({}, ...rules(motion).filter((r) => !r.media && r.selector === ':root').map((r) => declarations(r.body)));
  const out = { defaults: { base: { ...t.base, ...m }, dark: t.darkAttr }, packs: { [DEFAULT_BRAND]: { base: {}, dark: {} } } };
  for (const [id, css] of Object.entries(packs)) {
    const b = parseBlocks(css.split(MARK)[0], id);
    out.packs[id] = { base: b.base, dark: b.darkAttr };
  }
  return out;
}

/* ---------- colour ---------- */

const PALETTE = ['bg', 'surface', 'surface-2', 'line', 'line-strong', 'fg', 'fg-2', 'fg-3', 'ink', 'ink-hover', 'on-ink', 'ink-soft',
  ...['read', 'write', 'costly', 'ok', 'warn', 'fail'].flatMap((c) => [c, `${c}-soft`])];

/** Black or white, whichever reads better on this surface. */
const edgeOf = (surface) => (contrast('#000000', surface) >= contrast('#ffffff', surface) ? '#000000' : '#ffffff');
const other = (edge) => (edge === '#000000' ? '#ffffff' : '#000000');

/** The tint behind a colour: as strong as it can be while the colour still reads on it. */
function tint(c, surface) {
  let soft = surface;
  for (let t = edgeOf(surface) === '#000000' ? 0.88 : 0.8; t < 1; t += 0.03) {
    soft = mix(c, surface, t);
    if (contrast(c, soft) >= TEXT_MIN + 0.05) return soft;
  }
  return soft;
}

/** `c` moved toward black or white until it reads on the surface, on its own tint and on `grounds`. */
function legible(c, surface, grounds = []) {
  const edge = edgeOf(surface);
  for (let i = 0; i <= 40; i++) {
    const v = mix(c, edge, i / 40);
    if ([surface, tint(v, surface), ...grounds].every((bg) => contrast(v, bg) >= TEXT_MIN + 0.05)) return v;
  }
  return edge;
}

/** One mode's palette: the base brand's colours, the reader's choices, and what follows from them. */
function palette(state, bases, mode) {
  const { defaults, packs } = bases;
  const pack = packs[state.from];
  const src = mode === 'light' ? { ...defaults.base, ...pack.base } : { ...defaults.base, ...defaults.dark, ...pack.base, ...pack.dark };
  const base = Object.fromEntries(PALETTE.map((k) => [k, resolve(src[`--vg-${k}`], src)]));
  const set = state[mode];
  const c = { ...base, ...set };
  const ground = Boolean(set.bg || set.surface);
  const edge = edgeOf(c.surface);
  if (ground || set.fg) {
    if (ground) c['surface-2'] = mix(c.surface, edge, edge === '#000000' ? 0.05 : 0.07);
    const grounds = [c.bg, c.surface, c['surface-2']];
    const outlined = base.line === base['line-strong']; // Bonk's lines are all outlines
    c['fg-2'] = readable(mix(c.fg, c.surface, 0.2), grounds, TEXT_MIN + 0.4, edge);
    c['fg-3'] = readable(mix(c.fg, c.surface, 0.34), grounds, TEXT_MIN + 0.1, edge);
    c['line-strong'] = readable(mix(c.fg, c.surface, outlined ? 0 : 0.5), [c.surface], UI_MIN + 0.05, edge);
    c.line = outlined ? c['line-strong'] : mix(c.surface, c.fg, 0.16);
  }
  if (ground || set.ink) {
    if (set.ink) {
      const dark = mix(c.ink, '#000000', 0.86);
      c['on-ink'] = contrast('#ffffff', c.ink) >= contrast(dark, c.ink) ? '#ffffff' : dark;
      // Hover moves away from the label's colour, so the label only gets easier to read.
      c['ink-hover'] = mix(c.ink, c['on-ink'] === '#ffffff' ? '#000000' : '#ffffff', 0.2);
    }
    c['ink-soft'] = tint(c.ink, c.surface);
  }
  for (const id of ['write', 'costly', 'ok', 'fail']) if (ground || set[id]) c[`${id}-soft`] = tint(c[id], c.surface);
  // These two have no control, so they are corrected instead of reported.
  if (ground) for (const id of ['read', 'warn']) { c[id] = legible(c[id], c.surface); c[`${id}-soft`] = tint(c[id], c.surface); }
  return c;
}

/* ---------- tokens ---------- */

/** What a pack sets, in the order it is written. Tokens a base pack adds of its own are kept too. */
export const GROUPS = [
  ['Type', ['font-sans', 'font-display', 'font-mono', 'text-2xs', 'text-xs', 'text-sm', 'text-md', 'text-lg', 'text-xl', 'text-2xl', 'leading-tight', 'leading', 'tracking-caps']],
  ['Space', ['s-2', 's-3', 's-4', 's-5', 's-6', 's-7', 's-8', 's-9']],
  ['Shape', ['radius-sm', 'radius', 'radius-pill', 'border-w', 'border-style', 'shadow-pop', 'shadow-raised', 'raise-filter', 'control-h', 'control-h-sm']],
  ['Buttons, fields, tags, labels, headings', ['btn-radius', 'btn-weight', 'btn-transform', 'btn-tracking', 'btn-font', 'btn-shadow', 'btn-shadow-active', 'field-radius', 'field-shadow', 'field-border-w', 'field-bg',
    'tier-radius', 'tier-border-w', 'tier-weight', 'tier-transform', 'tier-tracking', 'tier-font', 'caps-font', 'caps-weight', 'caps-transform', 'heading-weight', 'heading-transform', 'heading-tracking']],
  ['Anatomy: page, frame, mark, head, title, rows, foot', ['page-image', 'frame-bg', 'frame-image', 'frame-border', 'frame-radius', 'frame-shadow', 'mark-top', 'mark-right', 'mark-bottom', 'mark-left',
    'mark-w', 'mark-h', 'mark-radius', 'mark-gap', 'head-image', 'head-bg', 'head-fg-1', 'head-fg-2', 'head-fg-3', 'head-surface',
    'head-surface-2', 'head-ink', 'head-tint', 'head-pad', 'head-justify', 'head-rule', 'title-size', 'title-align', 'rows-cols', 'kv-span',
    'kv-cols', 'kv-pad', 'kv-rule', 'kv-justify', 'kv-weight', 'foot-bg', 'foot-rule', 'actions-justify', 'action-flex', 'btn-before',
    'btn-after', 'title-before']],
  ['Voice mode', ['voice-mark-order', 'voice-mark-flow', 'voice-mark-justify', 'voice-mark-margin', 'voice-mark-fg', 'voice-mark-scale', 'voice-state-order', 'voice-disc-w', 'voice-disc-h', 'voice-disc-bg', 'voice-disc-border', 'voice-disc-radius', 'voice-disc-shadow', 'voice-said-size', 'voice-said-weight', 'voice-said-align', 'voice-said-fg', 'voice-said-bg', 'voice-said-border', 'voice-said-radius', 'voice-said-shadow', 'voice-said-pad', 'voice-said-pad-x', 'voice-said-margin', 'voice-said-bleed', 'voice-said-before', 'voice-key-bg', 'voice-key-fg', 'voice-key-h', 'voice-key-radius', 'voice-key-weight', 'voice-key-style', 'voice-key-in', 'voice-key-ease', 'voice-controls-justify', 'voice-controls-gap', 'voice-btn-flex', 'voice-btn-radius']],
  ['What flies from a word to its target', ['act-arc', 'act-dot-size', 'act-dot-shape', 'act-turn', 'act-ring-w', 'act-halo', 'act-trail', 'act-dot-radius', 'act-sway', 'act-dot-bg']],
  ['Motion', MOTION_TOKENS.map((t) => t.slice(5))],
];
// Not set by tokens.css (headings inherit): written with the value that changes nothing.
const UNSET = { 'heading-transform': 'none', 'heading-tracking': '-0.01em', 'field-border-w': 'initial', 'field-bg': 'initial',
  // `initial` leaves them unset: act/ then follows the brand's curve.
  'act-arc': 'initial', 'act-dot-size': 'initial', 'act-dot-shape': 'initial', 'act-turn': 'initial', 'act-ring-w': 'initial', 'act-halo': 'initial', 'act-trail': 'initial', 'act-dot-radius': 'initial', 'act-sway': 'initial', 'act-dot-bg': 'initial' };

const SHADOWS = {
  none: { 'shadow-pop': '0 0 0 1px var(--vg-line-strong)', 'shadow-raised': 'none', 'raise-filter': 'none', 'btn-shadow': 'none', 'btn-shadow-active': 'none', 'field-shadow': 'none' },
  soft: {
    'shadow-pop': '0 2px 6px rgb(0 0 0 / 0.1), 0 18px 44px rgb(0 0 0 / 0.2), 0 0 0 1px var(--vg-line)', 'shadow-raised': '0 1px 2px rgb(0 0 0 / 0.08), 0 10px 28px rgb(0 0 0 / 0.12)',
    'raise-filter': 'drop-shadow(0 6px 12px rgb(0 0 0 / 0.14))', 'btn-shadow': '0 1px 2px rgb(0 0 0 / 0.18)', 'btn-shadow-active': '0 0 0 rgb(0 0 0 / 0)', 'field-shadow': 'none',
  },
  hard: {
    'shadow-pop': '6px 6px 0 var(--vg-line-strong), 0 0 0 var(--vg-border-w) var(--vg-line-strong)', 'shadow-raised': '5px 5px 0 var(--vg-line-strong)', 'raise-filter': 'drop-shadow(4px 4px 0 var(--vg-line-strong))',
    'btn-shadow': '3px 3px 0 var(--vg-line-strong)', 'btn-shadow-active': '0 0 0 var(--vg-line-strong)', 'field-shadow': 'inset 2px 2px 0 var(--vg-surface-2)',
  },
};
const SHADOW_TOKENS = Object.keys(SHADOWS.none);

const px = (v) => `${Math.round(v * 100) / 100}px`;
/** Every duration in a value, times k. */
const scaleMs = (v, k) => String(v).replace(/(\d+(?:\.\d+)?)ms/g, (_, n) => `${Math.round(Number(n) * k)}ms`);
const strip = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k.replace(/^--vg-/, ''), v]));

/**
 * State -> the brand.
 *   { id, name, state, tokens, dark, colours: { light, dark }, springs, choreo, css, scopedCss }
 * tokens: what holds in both modes, with the light colours; dark: what the dark block sets. Names have no --vg- prefix.
 * css is a page-wide pack (:root[data-brand]), scopedCss the same for one element ([data-vg-brand]).
 */
export function build(rawState, bases) {
  const state = sanitize(rawState);
  const { defaults, packs } = bases;
  const pack = packs[state.from];
  const kit = { ...UNSET, ...strip(defaults.base) };
  const mine = strip(pack.base);
  const t = { ...kit, ...mine };

  if (state.head) t['font-display'] = STACKS[state.head].css;
  if (state.body) t['font-sans'] = STACKS[state.body].css;
  if (state.weight !== undefined) t['heading-weight'] = String(state.weight);
  if (state.track !== undefined) t['heading-tracking'] = `${state.track}em`;
  if (state.heads) t['heading-transform'] = state.heads;
  if (state.labels) {
    t['caps-transform'] = t['tier-transform'] = state.labels;
    // Buttons often name a person: lower case would misspell them.
    t['btn-transform'] = state.labels === 'uppercase' ? 'uppercase' : 'none';
    if (state.labels !== 'uppercase') t['tracking-caps'] = '0.01em';
    else if (parseFloat(t['tracking-caps']) < 0.05) t['tracking-caps'] = '0.08em';
  }
  if (state.radius !== undefined) {
    const r = state.radius;
    const small = px(Math.round(r / 3));
    Object.assign(t, { radius: px(r), 'radius-sm': small, 'radius-pill': r ? '999px' : '0px', 'btn-radius': r >= 20 ? '999px' : px(r), 'field-radius': px(Math.min(r, 18)), 'tier-radius': r >= 12 ? '999px' : small, 'frame-radius': px(r) });
  }
  if (state.border !== undefined) { t['border-w'] = px(state.border); t['frame-border'] = 'var(--vg-border)'; t['tier-border-w'] = px(state.border >= 1.5 ? state.border - 0.5 : 0); }
  if (state.shadow) Object.assign(t, SHADOWS[state.shadow], { 'frame-shadow': 'var(--vg-shadow-raised)' });

  // Motion comes whole from one brand (its easings, springs, distances and press belong together), then is slowed or sped up.
  const speed = state.speed ?? 1;
  const mover = state.ease || state.from;
  const moves = { ...kit, ...strip(packs[mover].base) };
  for (const name of MOTION_TOKENS) { const k = name.slice(5); t[k] = scaleMs(moves[k], speed); }
  // A spring slowed k times: stiffness / k², damping / k. Same curve, k times as long.
  const springs = Object.fromEntries(Object.entries(brandInfo(mover).motion.springs || {}).map(([k, v]) => [k, { stiffness: v.stiffness / speed ** 2, damping: v.damping / speed }]));

  const colours = { light: palette(state, bases, 'light'), dark: palette(state, bases, 'dark') };

  // Two choreographies draw with colours of their own. They come from this brand, not from the one that lent the moves.
  const choreo = state.choreo || state.from;
  const props = {};
  const d = colours.dark;
  if (choreo === 'wobble') [d.ink, d.ok, d.warn, d.costly].forEach((v, i) => { props[`candy-${i + 1}`] = mine[`candy-${i + 1}`] || v; });
  if (choreo === 'atlas') Object.assign(props, { signal: mine.signal || d.ink, flap: mine.flap || d.surface });

  const known = new Set([...GROUPS.flatMap(([, list]) => list), ...PALETTE]);
  const extras = { ...Object.fromEntries(Object.entries(mine).filter(([k]) => !known.has(k))), ...props };
  const dark = { ...colours.dark };
  for (const [k, v] of Object.entries(strip(state.from === DEFAULT_BRAND ? defaults.dark : pack.dark))) {
    if (!PALETTE.includes(k) && !(state.shadow && SHADOW_TOKENS.includes(k))) dark[k] = v;
  }
  if (state.shadow === 'soft') dark['shadow-pop'] = '0 2px 6px rgb(0 0 0 / 0.3), 0 18px 44px rgb(0 0 0 / 0.55), 0 0 0 1px var(--vg-line)';

  const brand = { id: packId(state.name), name: state.name, state, colours, springs, choreo, dark, tokens: { ...t, ...extras, ...colours.light } };
  // A spring's settle time is written with its curve, in the generated tail.
  const inTail = (k) => k.endsWith('-dur') && springs[k.replace(/^spring-|-dur$/g, '')];
  const groups = [
    ...GROUPS.map(([title, list]) => [title, list.filter((k) => t[k] !== undefined && !inTail(k))]),
    ...(Object.keys(extras).length ? [['Of its own', Object.keys(extras)]] : []),
    ['Colour, light', PALETTE],
  ];
  brand.css = packText(brand, groups);
  brand.scopedCss = toScoped(brand.css, brand.id);
  return brand;
}

/* ---------- the pack ---------- */

function packText(b, groups) {
  const s = b.state;
  const sel = `:root[data-brand="${b.id}"]`;
  const line = ([k, v]) => `  --vg-${k}: ${v};`;
  const mover = brandInfo(s.ease || s.from);
  return [
    `/* ${b.name}`,
    `   Made with the brand builder (docs/brand.html), starting from ${brandInfo(s.from).name}.`,
    `   Motion   ${mover.motion.personality}, as ${mover.name}${s.speed && s.speed !== 1 ? `, durations x${s.speed}` : ''}.`,
    `   Scene    the choreography of ${brandInfo(b.choreo).name}: <vg-kinetic-scene brand="${b.choreo}">. */`,
    '',
    `${sel} {`,
    groups.map(([title, list]) => [`  /* ${title} */`, ...list.map((k) => line([k, b.tokens[k]]))].join('\n')).join('\n\n'),
    '}',
    '',
    '/* Dark */',
    `${sel}[data-theme="dark"] {`,
    ...Object.entries(b.dark).map(line),
    '}',
    '',
    tail({ id: b.id, springs: b.springs, dark: Object.entries(b.dark).map(([k, v]) => [`--vg-${k}`, v]) }),
  ].join('\n');
}

/** The same pack for one element instead of the page: the rewrite themes/_scope.mjs does. */
export function toScoped(css, id) {
  return css
    .replaceAll(`:root[data-brand="${id}"]`, `[data-vg-brand="${id}"]`)
    .replaceAll('[data-theme="', '[data-vg-theme="')
    .replace(MARK, '/* Springs, dark by system setting, reduced motion */');
}

/** The lines that register the pack and select it. `scope`: 'element' or 'page'. */
export function snippets(b, scope = 'element') {
  const pack = `<link rel="stylesheet" href="themes/${b.id}.css">`;
  return scope === 'page'
    ? { register: pack, select: `<html data-brand="${b.id}">` }
    : { register: `<link rel="stylesheet" href="themes/scoped.css">\n${pack}`, select: `<section data-vg-brand="${b.id}">` };
}

/** What a page needs to wear a shipped brand: the sheets, then the line that selects it. `scope`: 'page' or 'element'. */
export function shippedSnippet(id, scope = 'page') {
  const link = (p) => `<link rel="stylesheet" href="${p}">`;
  const kit = [link('tokens/tokens.css'), link('motion/motion.css')];
  if (scope === 'element') return [...kit, link('themes/scoped.css'), '', `<section data-vg-brand="${id}">…</section>`].join('\n');
  return id === DEFAULT_BRAND
    ? [...kit, '', '<!-- The default: no pack, no attribute. -->', '<html>'].join('\n')
    : [...kit, link(`themes/${id}.css`), '', `<html data-brand="${id}">`].join('\n');
}

const quote = (v) => `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
/** Plain data as this repository writes it: single quotes, bare keys, short objects on one line. */
function literal(v, pad = '') {
  if (Array.isArray(v)) return `[${v.map((x) => literal(x)).join(', ')}]`;
  if (typeof v === 'string') return quote(v);
  if (!v || typeof v !== 'object') return String(v);
  const one = `{ ${Object.entries(v).map(([k, x]) => `${k}: ${literal(x)}`).join(', ')} }`;
  if (one.length < 90) return one;
  return `{\n${Object.entries(v).map(([k, x]) => `${pad}  ${k}: ${literal(x, `${pad}  `)},`).join('\n')}\n${pad}}`;
}

/**
 * The entry that puts the brand in `brands` (themes/brand.js), which setBrand() and the switcher read.
 * Numbers and fonts are the pack's own, so tests/themes.test.mjs agrees with it; the sentences are a start.
 */
export function brandEntry(b) {
  const t = b.tokens;
  const base = brandInfo(b.state.from);
  const { motion } = brandInfo(b.state.ease || b.state.from);
  const first = (stack) => stack.split(',')[0].trim().replaceAll('"', '');
  const over = b.springs.snappy ? settle({ mass: 1, ...b.springs.snappy }).overshoot * 100 : 0;
  const rows = Object.entries({
    id: b.id,
    name: b.name,
    tagline: 'One sentence: what the company does, and how it treats a customer.',
    personality: `Made from ${base.name}`,
    axis: 'What it pushes: colour, type, shape or motion.',
    fonts: { display: first(t['font-display']), body: first(t['font-sans']), mono: first(t['font-mono']) },
    motion: {
      personality: `${motion.personality}, as ${b.name}`,
      durations: [1, 2, 3].map((i) => parseFloat(t[`dur-${i}`])),
      easing: t['ease-out'],
      ...(motion.steps ? { steps: motion.steps } : { springs: b.springs }),
      overshoot: over < 0.1 ? 'None' : `${Number(over.toFixed(1))} %`,
      press: motion.press,
      stagger: `${t['stagger-step'].replace('ms', ' ms')}, capped at ${t['stagger-max'].replace('ms', ' ms')}`,
      enter: t['enter-distance'].replace('px', ' px'),
      why: 'Say what this pace tells the person who is waiting for an answer.',
    },
    swatches: [b.colours.light.bg, b.colours.light.ink],
    desk: base.desk,
  }).map(([k, v]) => `    ${k}: ${literal(v, '    ')},`);
  // The mark goes where the other entries have it; svg() is the helper at the top of themes/brand.js.
  rows.splice(7, 0, `    logoSvg: svg('<path fill-rule="evenodd" d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 5a5 5 0 110 10 5 5 0 010-10z"/>'),`);
  return `  {\n${rows.join('\n')}\n  },`;
}

/* ---------- contrast ---------- */

/** The hardest text pair to read in one mode: { ratio, text }. */
export function lowest(brand, mode) {
  const r = checkBrand(brand.colours[mode]).results.filter((x) => x.kind === 'text').reduce((a, b) => (b.ratio < a.ratio ? b : a));
  return { ratio: r.ratio, text: `${nameOf(r.fg)} on ${nameOf(r.bg)}` };
}

/** The pairs always shown, in words. */
export const PAIRS = [
  ['fg', 'bg', 'Ink on the page'], ['fg', 'surface', 'Ink on a surface'], ['fg-3', 'surface-2', 'Small print in a well'],
  ['on-ink', 'ink', 'Label on the main button'], ['ink', 'surface', 'Signal on a surface'], ['ink', 'bg', 'Signal on the page'],
  ['costly', 'costly-soft', 'Needs approval, on its tint'], ['write', 'write-soft', 'Reversible, on its tint'],
  ['ok', 'ok-soft', 'Done, on its tint'], ['fail', 'fail-soft', 'Failed, on its tint'],
];
const NAMES = {
  ...Object.fromEntries(COLOURS.map((c) => [c.id, c.label])),
  'surface-2': 'Well', 'line-strong': 'Outline', 'fg-2': 'Second text', 'fg-3': 'Small print', 'on-ink': 'Button label', 'ink-hover': 'Signal, hovered', read: 'Read only', warn: 'Warning',
};
const nameOf = (k) => NAMES[k] || (k.endsWith('-soft') ? `${NAMES[k.slice(0, -5)]} tint` : k);

/**
 * Every pair the kit relies on, in both modes.
 *   { rows: [{ fg, bg, label, min, light: { ratio, pass, fgColor, bgColor }, dark }], failing: [{ mode, min, text }], close: [{ mode, text }] }
 * rows: the ten of PAIRS, plus any other pair that fails. close: two tiers, or two outcomes, that look alike.
 */
export function report(brand) {
  const by = Object.fromEntries(MODES.map((m) => [m, checkBrand(brand.colours[m]).results]));
  const cell = (m, fg, bg) => { const r = by[m].find((x) => x.fg === fg && x.bg === bg); return { ratio: r.ratio, pass: r.pass, fgColor: r.fgColor, bgColor: r.bgColor }; };
  const rows = [];
  for (const [fg, bg, min] of pairs()) {
    const label = PAIRS.find(([a, b]) => a === fg && b === bg)?.[2];
    const row = { fg, bg, min, label: label || `${nameOf(fg)} on ${nameOf(bg)}`, light: cell('light', fg, bg), dark: cell('dark', fg, bg) };
    if (label || !row.light.pass || !row.dark.pass) rows.push(row);
  }
  const failing = MODES.flatMap((mode) => by[mode].filter((r) => r.kind !== 'distinct' && !r.pass).map((r) => ({ mode, min: r.min, text: `${nameOf(r.fg)} on ${nameOf(r.bg)}: ${r.ratio.toFixed(2)}:1` })));
  const close = MODES.flatMap((mode) => by[mode].filter((r) => r.kind === 'distinct' && !r.pass).map((r) => ({ mode, text: `${nameOf(r.a)} and ${nameOf(r.b)} look alike` })));
  return { rows, failing, close };
}

/** The state with every chosen colour moved just far enough to read. Leaves alone what already does. */
export function fixContrast(rawState, bases) {
  const state = sanitize(rawState);
  const next = { ...state, light: { ...state.light }, dark: { ...state.dark } };
  const failures = (mode) => new Set(checkBrand(palette(next, bases, mode)).failures.filter((f) => f.kind !== 'distinct').flatMap((f) => [f.fg, f.bg]));
  for (const mode of MODES) {
    if (!failures(mode).size) continue;
    let c = palette(next, bases, mode);
    const edge = edgeOf(c.surface);
    // A mid-grey ground, or a page and a surface on opposite sides of grey, leaves no ink that reads on both: move them to the surface's side.
    for (const id of ['surface', 'bg']) if (contrast(edge, c[id]) < 7) next[mode][id] = readable(c[id], [edge], 7.2, other(edge));
    c = palette(next, bases, mode);
    const fg = readable(c.fg, [c.bg, c.surface, c['surface-2']], TEXT_MIN + 0.05, edge);
    if (fg !== c.fg) next[mode].fg = fg;
    const bad = failures(mode);
    if (['ink', 'on-ink', 'ink-soft', 'ink-hover'].some((k) => bad.has(k))) next[mode].ink = legible(c.ink, c.surface, [c.bg]);
    for (const id of ['costly', 'write', 'ok', 'fail']) if (bad.has(id)) next[mode][id] = legible(c[id], c.surface);
  }
  return next;
}

/* ---------- randomise ---------- */

const hsl = (h, s, l) => {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => { const k = (n + (((h % 360) + 360) % 360) / 30) % 12; return 255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return toHex([f(0), f(8), f(4)]);
};

/** A brand nobody has seen, that passes every contrast rule in both modes. `rng` returns 0 to 1. Keeps the name. */
export function randomState(bases, { name = '', rng = Math.random } = {}) {
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
  const between = (a, b) => a + rng() * (b - a);
  let last;
  for (let i = 0; i < 80; i++) {
    const h = between(0, 360);
    const k = h + pick([0, 150, 180, 210, 120, 60]);
    const loud = rng() < 0.35;
    // The outcomes keep the hues people expect: green for done, red for failed.
    const hues = { costly: pick([215, 28, 285]), write: between(170, 190), ok: between(125, 145), fail: between(345, 360) };
    const tiers = (s, l) => Object.fromEntries(Object.entries(hues).map(([id, hue]) => [id, hsl(hue, s, l)]));
    last = fixContrast({
      from: pick(BRAND_IDS), name,
      light: { bg: loud ? hsl(h, 90, between(70, 86)) : hsl(h, between(10, 45), between(92, 97)), surface: hsl(h, between(0, 60), between(98, 100)), fg: hsl(h, between(20, 60), 9), ink: hsl(k, between(60, 95), between(30, 44)), ...tiers(75, 30) },
      dark: { bg: hsl(h, between(15, 60), between(5, 9)), surface: hsl(h, between(15, 50), between(11, 15)), fg: hsl(h, 30, 95), ink: hsl(k, between(70, 100), between(66, 78)), ...tiers(80, 72) },
      head: pick(Object.keys(STACKS)), body: pick(['system', 'grotesk', 'avenir', 'humanist', 'book', 'mono']),
      weight: between(400, 800), track: between(-0.03, 0.05), heads: pick(['none', 'none', 'uppercase']), labels: pick(CHOICES.labels),
      radius: pick([0, 2, 4, 8, 14, 22]), border: pick([1, 1, 1.5, 2, 3]), shadow: pick(CHOICES.shadow),
      speed: between(0.75, 1.4), ease: pick(BRAND_IDS), choreo: pick(BRAND_IDS),
    }, bases);
    if (MODES.every((m) => checkBrand(palette(last, bases, m)).ok)) return last;
  }
  return sanitize({ ...last, light: {}, dark: {} }); // the base brand's own colours always pass
}

/* ---------- what the controls show ---------- */

/** The value each control stands at: the reader's, or the base brand's. */
export function shown(brand) {
  const { state: s, tokens: t } = brand;
  const num = (v, range) => snap(parseFloat(v), range) ?? range.min;
  const raised = t['shadow-raised'];
  return {
    weight: num(t['heading-weight'], RANGES.weight),
    track: num(t['heading-tracking'], RANGES.track),
    heads: t['heading-transform'] === 'uppercase' ? 'uppercase' : 'none',
    labels: s.labels || (t['tier-transform'] === 'lowercase' ? 'lowercase' : t['caps-transform'] === 'uppercase' ? 'uppercase' : 'none'),
    radius: num(t.radius, RANGES.radius),
    border: num(t['border-w'], RANGES.border),
    shadow: s.shadow || (raised === 'none' ? 'none' : /^-?[\d.]+(px)? -?[\d.]+px 0 /.test(raised) ? 'hard' : 'soft'),
    speed: s.speed ?? 1,
    ease: s.ease || s.from,
    choreo: brand.choreo,
  };
}

/** An easing as an SVG path in a w by h box: time across, progress up, with room above for an overshoot. */
export function curvePath(easing, w = 64, h = 40) {
  const y = (v) => Math.round((h - 4 - v * (h - 16)) * 10) / 10;
  const x = (v) => Math.round((2 + v * (w - 4)) * 10) / 10;
  const st = String(easing).match(/steps\((\d+)/);
  if (st) {
    const n = Number(st[1]);
    let d = `M${x(0)} ${y(0)}`;
    for (let i = 1; i <= n; i++) d += `H${x(i / n)}V${y(i / n)}`;
    return d;
  }
  const m = String(easing).match(/cubic-bezier\(([^)]+)\)/);
  const [a, b, c, e] = m ? m[1].split(',').map(Number) : [0, 0, 1, 1];
  return `M${x(0)} ${y(0)}C${x(a)} ${y(b)} ${x(c)} ${y(e)} ${x(1)} ${y(1)}`;
}
