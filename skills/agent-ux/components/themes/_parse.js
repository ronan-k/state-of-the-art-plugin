// Reads a stylesheet (tokens.css or a brand pack) into plain token maps. DOM-free: used by
// themes/_extract.mjs in node and by docs/brand-core.js in the browser (docs/themes.html and docs/brand.html: tokens, contrast report).
// It is not a CSS parser: it understands the one shape these files have, which is a :root rule,
// a dark rule under the prefers-color-scheme media query, and a [data-theme="dark"] rule.

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Top-level rules of a stylesheet: [{ selector, body, media }] with at-rule blocks flattened. */
export function rules(css, media = '') {
  const out = [];
  const src = stripComments(css);
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf('{', i);
    if (open < 0) break;
    const selector = src.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < src.length && depth > 0) {
      if (src[j] === '{') depth++;
      else if (src[j] === '}') depth--;
      j++;
    }
    const body = src.slice(open + 1, j - 1);
    if (selector.startsWith('@media') || selector.startsWith('@supports')) out.push(...rules(body, selector));
    else out.push({ selector, body, media });
    i = j;
  }
  return out;
}

/** Custom properties declared in a rule body: { '--vg-bg': '#fff', … } */
export function declarations(body) {
  const map = {};
  // Values may contain commas, parentheses and spaces, never a semicolon.
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) map[m[1]] = m[2].trim().replace(/\s+/g, ' ');
  return map;
}

const isDarkMedia = (media) => /prefers-color-scheme:\s*dark/.test(media);
const isReducedMedia = (media) => /prefers-reduced-motion/.test(media);
const isDarkAttr = (selector) => /\[data-theme=["']?dark["']?\]/.test(selector);
const isRoot = (selector) => /^:root\b/.test(selector);

/**
 * Split a stylesheet into the blocks a brand has:
 *   base        tokens that hold in both modes, with the light colours
 *   darkMedia   overrides under @media (prefers-color-scheme: dark)
 *   darkAttr    overrides under [data-theme="dark"]
 *   reduced     overrides under @media (prefers-reduced-motion: reduce)
 * A rule counts only when its selector starts with :root and, when `brand` is given, names it.
 */
export function parseBlocks(css, brand = '') {
  const blocks = { base: {}, darkMedia: {}, darkAttr: {}, reduced: {} };
  for (const r of rules(css)) {
    for (const selector of r.selector.split(',').map((s) => s.trim())) {
      if (!isRoot(selector)) continue;
      const named = selector.match(/\[data-brand=["']?([\w-]+)["']?\]/);
      if (brand ? !named || named[1] !== brand : named) continue;
      if (/@supports/.test(r.media) && !isDarkMedia(r.media) && !isReducedMedia(r.media)) { Object.assign(blocks.base, declarations(r.body)); continue; }
      const target = isReducedMedia(r.media) ? 'reduced' : isDarkMedia(r.media) ? 'darkMedia' : isDarkAttr(selector) ? 'darkAttr' : r.media ? null : 'base';
      if (target) Object.assign(blocks[target], declarations(r.body));
    }
  }
  return blocks;
}

/** Resolve var(--x) and var(--x, fallback) against a token map. Unknown tokens keep their fallback, or the var() text. */
export function resolve(value, tokens, depth = 0) {
  if (depth > 8 || typeof value !== 'string' || !value.includes('var(')) return value;
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g, (all, name, fallback) => {
    const v = tokens[name];
    if (v != null) return resolve(v, tokens, depth + 1);
    return fallback != null ? resolve(fallback.trim(), tokens, depth + 1) : all;
  });
}

/**
 * Token maps of one brand in both modes, on top of the defaults.
 *   parseBrand(brandCss, 'bonk', parseBlocks(tokensCss))
 * -> { light, dark, overrides: { light, dark }, blocks }
 * `light` and `dark` are complete maps (defaults included, var() resolved); `overrides` holds
 * only what the brand itself declares. `dark` uses the [data-theme="dark"] block.
 */
export function parseBrand(css, brand, defaults = { base: {}, darkAttr: {} }) {
  const blocks = parseBlocks(css, brand);
  const light = { ...defaults.base, ...blocks.base };
  const dark = { ...defaults.base, ...defaults.darkAttr, ...blocks.base, ...blocks.darkAttr };
  const flat = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, resolve(v, map)]));
  return {
    light: flat(light),
    dark: flat(dark),
    overrides: { light: blocks.base, dark: { ...blocks.base, ...blocks.darkAttr } },
    blocks,
  };
}

/** The colour tokens of a map, without the --vg- prefix, for checkBrand(). */
export function colours(tokens) {
  const out = {};
  for (const [k, v] of Object.entries(tokens)) if (/^#[0-9a-f]{3,8}$/i.test(v)) out[k.replace(/^--vg-/, '')] = v;
  return out;
}
