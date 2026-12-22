// DOM-free logic of the controls. Everything here runs in node and is covered by tests/controls.test.mjs.

const num = (v, d) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : d);

/** How much a brand gives under the finger, from its press tokens: 0 for a brand whose press does not move
 *  (Orvelle dims, Segfault inverts), 0.12 for the default (0.97), capped at 0.3 for jelly.
 *  It sizes every bounce and squash of the library, so no component has to know which brand it wears. */
export function giveOf({ scale = 0.97, x = 0, y = 0 } = {}) {
  const g = (1 - num(scale, 0.97)) * 4 + Math.max(Math.abs(num(x, 0)), Math.abs(num(y, 0))) * 0.05;
  return Math.min(0.3, Math.max(0, Math.round(g * 1000) / 1000));
}

/** Scale keyframes of a bounce of amplitude `a`, starting at `from` (an interrupted bounce goes on from where it is).
 *  A soft brand (a > 0.2) squashes sideways and rebounds once, a firm one swells and comes back. */
export function bounceFrames(a, from = '1 1') {
  const r = (n) => Math.round(n * 1000) / 1000;
  if (!(a > 0)) return null;
  if (a <= 0.2) return [{ scale: from }, { scale: `${r(1 + a)} ${r(1 + a)}`, offset: 0.4 }, { scale: '1 1' }];
  return [
    { scale: from },
    { scale: `${r(1 + a)} ${r(1 - a * 0.35)}`, offset: 0.25 },
    { scale: `${r(1 - a * 0.3)} ${r(1 + a * 0.4)}`, offset: 0.55 },
    { scale: `${r(1 + a * 0.12)} ${r(1 - a * 0.08)}`, offset: 0.8 },
    { scale: '1 1' },
  ];
}

/** clip-path of a marker over [left, right] of a layer `width` wide, `y` px in from top and bottom. */
export function clipFor({ left, right, width, y = 0, radius = 0 }) {
  const r = (n) => Math.round(n * 100) / 100;
  return `inset(${r(y)}px ${r(width - right)}px ${r(y)}px ${r(left)}px round ${r(radius)}px)`;
}

/** Four sides and the radius of an inset() clip-path, with the shorthand browsers print filled in. null if it is not one. */
export function clipNumbers(clip) {
  const m = String(clip).match(/^inset\(([^()]*?)(?:\s*round\s+([-\d.]+)px[^()]*)?\)$/);
  if (!m) return null;
  const n = m[1].trim().split(/\s+/).map(parseFloat);
  if (n.some((v) => !Number.isFinite(v))) return null;
  const [t, r = t, b = t, l = r] = n;
  return [t, r, b, l, parseFloat(m[2]) || 0];
}

/** Where a roving selection goes on a key: the next enabled index, wrapping. Returns -1 when the key is not ours. */
export function rove(key, index, enabled) {
  const n = enabled.length;
  if (!enabled.some(Boolean)) return -1;
  let d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[key];
  let i;
  if (d) i = index < 0 && d < 0 ? n - 1 : index + d;
  else if (key === 'Home') { i = 0; d = 1; }
  else if (key === 'End') { i = n - 1; d = -1; }
  else return -1;
  for (let k = 0; k < n; k++) {
    i = (i + n) % n;
    if (enabled[i]) return i;
    i += d;
  }
  return -1;
}

/** Clamp to [min, max] and to the grid of `step` counted from min, without 0.1 + 0.2 noise.
 *  0 to 10 by 4 stops at 8, so minus and plus always land on the same marks. */
export function snap(value, { min = 0, max = Infinity, step = 1 } = {}) {
  const s = step > 0 ? step : 1;
  const base = Number.isFinite(min) ? min : 0;
  const digits = Math.max(...[s, base].map((n) => (String(n).split('.')[1] || '').length));
  const top = Number.isFinite(max) ? base + Math.floor((max - base) / s + 1e-9) * s : Infinity;
  const v = base + Math.round((num(value, base) - base) / s) * s;
  return Number(Math.min(top, Math.max(Number.isFinite(min) ? min : -Infinity, v)).toFixed(digits));
}

/** Two letters for an account: "Camille Durand" -> CD, "Jean-Marc de la Tour" -> JT, "Ines" -> IN, "" -> "?". */
export function initialsOf(name) {
  const words = String(name || '').trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const letters = (w) => Array.from(w.replace(/^[^\p{L}\p{N}]+/u, ''));
  if (!words.length) return '?';
  const l = words.length === 1 ? letters(words[0]).slice(0, 2) : [letters(words[0])[0], letters(words[words.length - 1])[0]];
  return l.join('').toLocaleUpperCase();
}

/** What a badge shows: a whole number, capped ("99+"). Anything that is not a positive number is 0. */
export function countParts(value, max = 99) {
  const v = Math.max(0, Math.floor(num(value, 0)));
  const m = num(max, 99) > 0 ? num(max, 99) : Infinity;
  return { value: v, shown: Math.min(v, m), over: v > m };
}

/** Heights (0 to 1) of the five bars for a level: the middle bar follows it most. A silent bar keeps a stub. */
export function barLevels(level) {
  const l = Math.min(1, Math.max(0, num(level, 0)));
  return [0.5, 0.8, 1, 0.75, 0.45].map((w) => Math.round((0.16 + 0.84 * l * w) * 100) / 100);
}

/** The item a typed prefix points at, starting after `index` and wrapping. -1 when none. */
export function typeahead(labels, text, index = -1) {
  const q = String(text).toLocaleLowerCase();
  if (!q) return -1;
  const from = q.length > 1 ? Math.max(0, index) : index + 1;
  for (let k = 0; k < labels.length; k++) {
    const i = (from + k) % labels.length;
    if (String(labels[i] || '').toLocaleLowerCase().startsWith(q)) return i;
  }
  return -1;
}

/** Only addresses a person can follow: a script address coming from outside data becomes ''. */
export function safeHref(href) {
  const h = String(href || '').trim();
  // Browsers skip control characters inside a scheme, so the check does too.
  const bare = Array.from(h).filter((c) => c.charCodeAt(0) > 32).join('');
  return /^[a-z][a-z0-9+.-]*:/i.test(bare) && !/^(https?|mailto|tel|sms):/i.test(bare) ? '' : h;
}
