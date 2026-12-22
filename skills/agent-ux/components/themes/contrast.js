// WCAG 2 contrast for brand packs. DOM-free: runs in node (tests/themes.test.mjs) and in
// the browser (docs/brand-core.js: the contrast of docs/themes.html and docs/brand.html).
// A brand may be as loud as it likes; it may not buy that with text nobody can read.

/** "#abc" | "#aabbcc" | "#aabbccdd" -> [r, g, b] in 0..255, or null when it is not a hex colour. */
export function parseHex(hex) {
  const m = String(hex || '').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

const linear = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** Relative luminance of a hex colour, 0 (black) to 1 (white). NaN when it does not parse. */
export function luminance(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return NaN;
  const [r, g, b] = rgb.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio of two hex colours, 1 to 21. NaN when either does not parse. */
export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  if (Number.isNaN(la) || Number.isNaN(lb)) return NaN;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** CIE L*a*b* (D65) of a hex colour. */
export function lab(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map(linear);
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
  const z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** Colour difference (CIE76). About 2 is "just noticeable"; the tiers must be far apart. */
export function deltaE(a, b) {
  const p = lab(a);
  const q = lab(b);
  if (!p || !q) return NaN;
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

export const TEXT_MIN = 4.5;
export const UI_MIN = 3;
/** Smallest colour difference allowed between two risk tiers, or two outcomes. */
export const DISTINCT_MIN = 18;

const TIERS = ['read', 'write', 'costly'];
const OUTCOMES = ['ok', 'warn', 'fail'];

/** Every [foreground token, background token, minimum ratio, kind] a brand must satisfy. */
export function pairs() {
  const list = [];
  for (const fg of ['fg', 'fg-2', 'fg-3']) for (const bg of ['bg', 'surface', 'surface-2']) list.push([fg, bg, TEXT_MIN, 'text']);
  list.push(['on-ink', 'ink', TEXT_MIN, 'text'], ['on-ink', 'ink-hover', TEXT_MIN, 'text']);
  // The agent's colour is also used as text: links, the current navigation item, a running state.
  list.push(['ink', 'surface', TEXT_MIN, 'text'], ['ink', 'bg', TEXT_MIN, 'text'], ['ink', 'ink-soft', TEXT_MIN, 'text']);
  for (const c of [...TIERS, ...OUTCOMES]) list.push([c, `${c}-soft`, TEXT_MIN, 'text'], [c, 'surface', TEXT_MIN, 'text']);
  // .btn-danger writes its label in the surface colour on the costly colour.
  list.push(['surface', 'costly', TEXT_MIN, 'text']);
  list.push(['line-strong', 'surface', UI_MIN, 'boundary']);
  return list;
}

/** Tokens checkBrand() needs, without the --vg- prefix. */
export const REQUIRED = [...new Set(pairs().flatMap(([a, b]) => [a, b]))];

const pick = (tokens, name) => tokens[name] ?? tokens[`--vg-${name}`];

/**
 * Check one mode of one brand.
 * `tokens` maps token names to hex colours; names may carry the `--vg-` prefix or not.
 * Returns { ok, results, failures, missing }: one result per pair
 * { fg, bg, ratio, min, kind, pass, fgColor, bgColor }, plus one per pair of tiers / outcomes
 * { kind: 'distinct', a, b, delta, min, pass }.
 */
export function checkBrand(tokens = {}) {
  const results = [];
  const missing = REQUIRED.filter((n) => !parseHex(pick(tokens, n)));
  for (const [fg, bg, min, kind] of pairs()) {
    const fgColor = pick(tokens, fg);
    const bgColor = pick(tokens, bg);
    const ratio = contrast(fgColor, bgColor);
    results.push({ kind, fg, bg, fgColor, bgColor, ratio, min, pass: ratio >= min });
  }
  for (const group of [TIERS, OUTCOMES]) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const delta = deltaE(pick(tokens, group[i]), pick(tokens, group[j]));
        results.push({ kind: 'distinct', a: group[i], b: group[j], delta, min: DISTINCT_MIN, pass: delta >= DISTINCT_MIN });
      }
    }
  }
  const failures = results.filter((r) => !r.pass);
  return { ok: failures.length === 0 && missing.length === 0, results, failures, missing };
}

/** One line per failure, for a test message or a console. */
export function describeFailures(report) {
  const lines = report.missing.map((n) => `missing or not a hex colour: --vg-${n}`);
  for (const f of report.failures) {
    lines.push(f.kind === 'distinct'
      ? `--vg-${f.a} and --vg-${f.b} are too close (ΔE ${f.delta.toFixed(1)} < ${f.min})`
      : `--vg-${f.fg} ${f.fgColor} on --vg-${f.bg} ${f.bgColor} is ${Number.isNaN(f.ratio) ? 'not computable' : f.ratio.toFixed(2)}:1, needs ${f.min}:1`);
  }
  return lines;
}
