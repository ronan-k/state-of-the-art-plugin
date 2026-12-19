// Series colours for charts with more than one category (spend by agent, for instance).
// DESIGN.md rations chroma: risk tiers and outcomes own their colours, and the ink belongs to the
// agent, so none of them may stand for "series 2". The series are therefore greys: the text colour
// mixed toward the surface in OKLab. They follow light, dark and brand packs with no extra code.
// Ink appears in a chart only on the mark the reader selected (SELECTED below).
//
// The set is checked in tests/observe.test.mjs against the light and dark token values: every pair at
// least 0.11 apart in OKLab, every colour at least 3:1 against the surface. A brand pack that changes
// --vg-fg or --vg-surface is not covered by that check. Bars are also separated by a surface-coloured
// gap and named in text, so colour is never the only way to tell them apart.

const spec = (token, pct) => ({
  token,
  pct,
  css: pct === 100 ? `var(--vg-${token})` : `color-mix(in oklab, var(--vg-${token}) ${pct}%, var(--vg-surface))`,
});

/** In stacking order: the largest share takes the calm mid grey, its neighbour the dark one. */
export const SERIES = [spec('fg', 64), spec('fg', 92), spec('fg', 46)];

/** The same three steps in ink, for the one bar the reader selected. */
export const SELECTED = [spec('ink', 72), spec('ink', 100), spec('ink', 50)];
export const selectedColor = (i) => SELECTED[i % SELECTED.length].css;

/** CSS colour of series i (wraps after the last). */
export const seriesColor = (i) => SERIES[i % SERIES.length].css;

/** The quiet neutral used for single-series marks (histogram bars, sparklines). */
export const NEUTRAL = SERIES[0].css;

/* ---------- the same mix, computed, for the test ---------- */

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export function rgbToOklab([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklabToRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(1, Math.max(0, toGamma(c))));
}

const rgbToHex = (rgb) => '#' + rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');

/** color-mix(in oklab, a pct%, b) for two hex colours. */
export function mixOklab(a, b, pct) {
  const A = rgbToOklab(hexToRgb(a));
  const B = rgbToOklab(hexToRgb(b));
  const t = pct / 100;
  return rgbToHex(oklabToRgb(A.map((v, i) => v * t + B[i] * (1 - t))));
}

/** The series as hex for a set of token values: resolveSeries({ ink: '#2438e0', fg: '#14171a', surface: '#ffffff' }) */
export function resolveSeries(tokens) {
  return SERIES.map((s) => (s.pct === 100 ? tokens[s.token] : mixOklab(tokens[s.token], tokens.surface, s.pct)));
}

/** WCAG contrast ratio of two hex colours. */
export function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = hexToRgb(hex).map(toLinear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Euclidean distance of two hex colours in OKLab (about 0.02 is a just-noticeable difference). */
export function oklabDistance(a, b) {
  const A = rgbToOklab(hexToRgb(a));
  const B = rgbToOklab(hexToRgb(b));
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}
