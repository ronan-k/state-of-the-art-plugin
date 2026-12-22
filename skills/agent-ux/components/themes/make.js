// "Make your own brand": turns a handful of choices into the tokens of a brand pack and the text
// of its themes/<id>.css. DOM-free: the brand builder (docs/brand.html, through docs/brand-core.js) takes its colour
// helpers and motion tokens from here; scripts and the tests call makeBrand().
// Whatever accent is picked, the result passes checkBrand() in light and dark: the accent is
// darkened or lightened until it reads, never used as given when it would not.
import { parseHex, contrast, luminance, TEXT_MIN, UI_MIN } from './contrast.js';
import { packCss, springTokens } from './_write.js';

const hex2 = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
export const toHex = ([r, g, b]) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;

/** Mix two hex colours in sRGB: t = 0 gives `a`, 1 gives `b`. */
export function mix(a, b, t) {
  const p = parseHex(a);
  const q = parseHex(b);
  return toHex(p.map((v, i) => v + (q[i] - v) * t));
}

/** Move `colour` toward `toward` (black or white) until it has `min` contrast on every one of `backgrounds`. */
export function readable(colour, backgrounds, min = TEXT_MIN, toward = '#000000') {
  let c = colour;
  for (let i = 0; i <= 40; i++) {
    c = mix(colour, toward, i / 40);
    if (backgrounds.every((bg) => contrast(c, bg) >= min)) return c;
  }
  return c;
}

/** Defaults makeBrand() starts from (the kit neutrals), per mode. */
export const NEUTRALS = {
  light: { bg: '#f4f5f2', surface: '#ffffff', 'surface-2': '#eceee9', 'line-strong': '#b4b9ad', 'fg-3': '#666d74' },
  dark: { bg: '#0e1012', surface: '#16191c', 'surface-2': '#1e2226', 'line-strong': '#454d56', 'fg-3': '#8b949d' },
};

/** The four ink tokens for one mode, from any accent. Always AA. */
export function inkTokens(accent, mode = 'light') {
  const n = NEUTRALS[mode];
  const light = mode === 'light';
  const edge = light ? '#000000' : '#ffffff';
  const margin = TEXT_MIN + 0.15;
  let ink = accent;
  let soft = accent;
  // The soft partner is a tint of the ink itself, so the two are solved together.
  for (let i = 0; i <= 40; i++) {
    ink = mix(accent, edge, i / 40);
    soft = mix(ink, n.surface, light ? 0.88 : 0.8);
    if ([n.bg, n.surface, soft].every((bg) => contrast(ink, bg) >= margin)) break;
  }
  const hover = mix(ink, edge, light ? 0.2 : 0.3);
  const onInk = light
    ? readable('#ffffff', [ink, hover], TEXT_MIN, '#ffffff')
    : readable(mix(ink, '#000000', 0.86), [ink, hover], TEXT_MIN, '#000000');
  return { ink, 'ink-hover': hover, 'on-ink': onInk, 'ink-soft': soft };
}

export const DENSITY = {
  compact: { label: 'Compact', tokens: { 's-3': '5px', 's-4': '6px', 's-5': '10px', 's-6': '13px', 's-7': '20px', 's-8': '26px', 's-9': '39px', 'control-h': '28px', 'control-h-sm': '24px', 'text-md': '13px', 'text-sm': '12px' } },
  regular: { label: 'Regular', tokens: {} },
  roomy: { label: 'Roomy', tokens: { 's-3': '8px', 's-4': '11px', 's-5': '16px', 's-6': '20px', 's-7': '28px', 's-8': '40px', 's-9': '56px', 'control-h': '40px', 'control-h-sm': '32px', 'text-md': '15.5px', 'text-sm': '14px' } },
};

/** Font choices: system fonts only, each with a cross-platform fallback stack. */
export const FONTS = {
  system: { label: 'System sans', sans: null, display: null },
  geometric: { label: 'Geometric (Futura)', sans: '"Avenir Next", "Segoe UI", "Trebuchet MS", system-ui, sans-serif', display: 'Futura, "Century Gothic", "Avenir Next", "Trebuchet MS", sans-serif' },
  humanist: { label: 'Humanist (Gill Sans)', sans: '"Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif', display: 'Optima, Candara, "Gill Sans", "Segoe UI", sans-serif' },
  serif: { label: 'Serif (Baskerville)', sans: 'Baskerville, "Hoefler Text", Garamond, "Times New Roman", serif', display: 'Didot, "Bodoni 72", "Bodoni MT", Baskerville, "Times New Roman", serif' },
  slab: { label: 'Slab (Rockwell)', sans: 'Charter, "Bitstream Charter", Cambria, Georgia, serif', display: 'Rockwell, "Rockwell Nova", "Roboto Slab", "Courier New", serif' },
  mono: { label: 'Monospace', sans: '"SF Mono", ui-monospace, Menlo, "Cascadia Mono", Consolas, monospace', display: '"SF Mono", ui-monospace, Menlo, "Cascadia Mono", Consolas, monospace' },
};

/** Tokens a motion personality may set. */
export const MOTION_TOKENS = [
  '--vg-dur-1', '--vg-dur-2', '--vg-dur-3', '--vg-ease-out', '--vg-ease-in-out',
  '--vg-spring-snappy', '--vg-spring-snappy-dur', '--vg-spring-gentle', '--vg-spring-gentle-dur',
  '--vg-stagger-step', '--vg-stagger-max', '--vg-enter-distance', '--vg-exit-distance', '--vg-swap-distance',
  '--vg-press-scale', '--vg-press-x', '--vg-press-y', '--vg-press-ease', '--vg-press-filter',
];

/** A valid brand id from any text: "My Shop!" -> "my-shop". */
export function brandId(text) {
  const id = String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return /^[a-z]/.test(id) ? id : `brand-${id || 'new'}`.replace(/-$/, '');
}

const clampNum = (v, lo, hi, fallback) => (Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : fallback);

/**
 * Build a brand.
 *   makeBrand({ id, accent, radius, borderWidth, density, font, motion })
 *     accent       any hex colour
 *     radius       0..24 (px)
 *     borderWidth  1..4 (px)
 *     density      'compact' | 'regular' | 'roomy'
 *     font         a key of FONTS
 *     motion       { name, tokens: { '--vg-dur-1': '140ms', … }, springs?: { snappy, gentle } } or null
 * -> { id, base, dark, light, vars: { light, dark }, css }
 *   base / dark  [[token, value]] as written to the pack
 *   vars         complete custom-property maps to set on a preview root, per mode
 */
export function makeBrand(opts = {}) {
  const id = brandId(opts.id || 'my-brand');
  const accent = parseHex(opts.accent) ? opts.accent : '#2438e0';
  const radius = clampNum(opts.radius, 0, 24, 6);
  const borderWidth = clampNum(opts.borderWidth, 1, 4, 1);
  const density = DENSITY[opts.density] ? opts.density : 'regular';
  const font = FONTS[opts.font] ? opts.font : 'system';
  const motion = opts.motion && opts.motion.tokens ? opts.motion : null;

  const base = [];
  const f = FONTS[font];
  if (f.sans) base.push(['--vg-font-sans', f.sans], ['--vg-font-display', f.display]);
  if (font === 'mono') base.push(['--vg-font-mono', f.sans]);
  for (const [k, v] of Object.entries(DENSITY[density].tokens)) base.push([`--vg-${k}`, v]);
  base.push(['--vg-radius-sm', `${Math.round(radius / 3)}px`], ['--vg-radius', `${radius}px`]);
  base.push(['--vg-border-w', `${borderWidth}px`]);
  if (motion) for (const name of MOTION_TOKENS) if (motion.tokens[name] != null) base.push([name, motion.tokens[name]]);

  const modeTokens = (mode) => {
    const n = NEUTRALS[mode];
    const out = Object.entries(inkTokens(accent, mode)).map(([k, v]) => [`--vg-${k}`, v]);
    // The default neutrals miss two targets by a hair; a new brand starts clean.
    const edge = mode === 'light' ? '#000000' : '#ffffff';
    out.push(['--vg-line-strong', readable(n['line-strong'], [n.surface], UI_MIN + 0.05, edge)]);
    out.push(['--vg-fg-3', readable(n['fg-3'], [n.bg, n.surface, n['surface-2']], TEXT_MIN + 0.05, edge)]);
    return out;
  };
  const light = modeTokens('light');
  const dark = modeTokens('dark');
  const allBase = [...base, ...light];

  const comment = `${id}: made with makeBrand() in themes/make.js. Accent ${accent}, radius ${radius}px, ` +
    `border ${borderWidth}px, ${density} density, ${FONTS[font].label.toLowerCase()} type, ${motion ? motion.name.toLowerCase() : 'quiet'} motion.`;
  const css = packCss({ id, comment, base: allBase, dark, springs: motion?.springs || {} });

  const obj = (list) => Object.fromEntries(list);
  // The preview needs the spring curves too; in the pack they live in the generated tail.
  const sp = springTokens(motion?.springs || {});
  const springs = obj([...sp.durations, ...sp.easings]);
  return {
    id, accent, base: allBase, dark, light,
    vars: { light: { ...obj(allBase), ...springs }, dark: { ...obj(base), ...obj(dark), ...springs } },
    css,
  };
}

export { luminance };
