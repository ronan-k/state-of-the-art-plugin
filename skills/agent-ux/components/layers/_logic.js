// Pure logic of the layers library. No DOM, so node:test reads it as is.

/** The same easing without overshoot: a panel as wide as a third of the screen may not bounce by a quarter
 *  of its width. steps(), linear and plain curves come back unchanged. */
export function calmEase(value) {
  const v = String(value || '').trim();
  const m = v.match(/^cubic-bezier\(([^)]+)\)$/);
  if (!m) return v || 'ease-out';
  const [x1, y1, x2, y2] = m[1].split(',').map(Number);
  if (![x1, y1, x2, y2].every(Number.isFinite)) return 'ease-out';
  const cap = (y) => Math.min(1, Math.max(0, y));
  // An overshooting curve lands from above (y2 < 1): once y1 is capped, land flat instead.
  return `cubic-bezier(${x1}, ${cap(y1)}, ${x2}, ${y1 > 1 || y2 > 1 ? 1 : cap(y2)})`;
}

/** Delay of block `i` in a cascade: every block after the `cap`th arrives with it. */
export const cascadeDelay = (i, step, cap = 5) => Math.min(Math.max(0, i), cap - 1) * step;

/* ---------- search ---------- */

/** Lower case without accents: "Épicerie" and "epicerie" are the same word. */
export const fold = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** 0 when `query` does not match. Every word must be found; the start of the label beats the start of a word, which beats the middle. */
export function scoreCommand(item, query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const label = fold(item.label);
  const rest = fold([item.keywords, item.hint, item.group].filter(Boolean).join(' '));
  let score = 0;
  for (const w of words) {
    const at = label.indexOf(w);
    if (at === 0) score += 8;
    else if (at > 0) score += /[^\p{L}\p{N}]/u.test(label[at - 1]) ? 5 : 2;
    else if (rest.includes(w)) score += 1;
    else return 0;
  }
  return score;
}

/** Groups in the order their best match comes, best match first inside a group: [{ group, items }]. */
export function searchCommands(items, query, limit = 60) {
  const hits = (items || []).map((item, i) => ({ item, i, s: scoreCommand(item, query) })).filter((h) => h.s > 0);
  if (String(query || '').trim()) hits.sort((a, b) => b.s - a.s || a.i - b.i);
  const groups = new Map();
  for (const { item } of hits.slice(0, limit)) {
    const g = item.group || '';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(item);
  }
  return [...groups].map(([group, list]) => ({ group, items: list }));
}

/** The label cut where the query matches: [{ text, hit }]. */
export function markMatches(label, query) {
  const chars = [...String(label ?? '')];
  // Folded one character at a time, so a position in `hay` is a position in the label.
  const hay = chars.map((c) => [...fold(c)][0] || c);
  const hit = new Array(chars.length).fill(false);
  for (const w of fold(query).split(/\s+/).filter(Boolean)) {
    const word = [...w];
    const at = hay.findIndex((_, i) => word.every((c, k) => hay[i + k] === c));
    if (at >= 0) hit.fill(true, at, at + word.length);
  }
  const out = [];
  chars.forEach((c, i) => {
    const last = out[out.length - 1];
    if (last && last.hit === hit[i]) last.text += c;
    else out.push({ text: c, hit: hit[i] });
  });
  return out;
}

/* ---------- lists ---------- */

/** Where an arrow, Home or End leads in a list of `n`, wrapping. -1 means nothing is active yet. */
export function moveIndex(i, key, n) {
  if (n < 1) return -1;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  if (key === 'ArrowDown') return i < 0 ? 0 : (i + 1) % n;
  if (key === 'ArrowUp') return i < 0 ? n - 1 : (i - 1 + n) % n;
  return i;
}

/** Typeahead: the next label that starts with `buffer`. One letter typed again moves on to the next match. */
export function typeahead(labels, buffer, from = -1) {
  const b = fold(buffer);
  if (!b) return -1;
  const same = [...b].every((c) => c === b[0]);
  const needle = same ? b[0] : b;
  const n = labels.length;
  const start = same ? from + 1 : Math.max(0, from);
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    if (fold(labels[i]).startsWith(needle)) return i;
  }
  return -1;
}

/* ---------- time ---------- */

/** A delay that can be held: left() stops going down between pause() and resume(). */
export function createDrain(duration, now = () => Date.now()) {
  let used = 0;
  let since = now();
  let held = false;
  const spent = () => used + (held ? 0 : now() - since);
  return {
    left: () => Math.max(0, duration - spent()),
    ratio: () => (duration > 0 ? Math.max(0, 1 - spent() / duration) : 0),
    pause() { if (!held) { used = spent(); held = true; } },
    resume() { if (held) { since = now(); held = false; } },
    get held() { return held; },
  };
}

/** 90 -> "1:30", 3700 -> "1:01:40" */
export function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

/** The same, to be read aloud: "1 minute 30 seconds" */
export function spokenClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const parts = [[Math.floor(s / 3600), 'hour'], [Math.floor((s % 3600) / 60), 'minute'], [s % 60, 'second']]
    .filter(([n]) => n > 0)
    .map(([n, u]) => `${n} ${u}${n > 1 ? 's' : ''}`);
  return parts.join(' ') || '0 seconds';
}

/* ---------- geometry ---------- */

/** Released after a drag of `delta` px (positive = towards the edge) at `speed` px/ms: does the drawer close? */
export const dragCloses = ({ delta, size, speed }) => delta > 0 && (speed > 0.5 || (speed > -0.2 && delta > size * 0.4));

/** Where a floating panel goes: under its anchor, above when there is more room there, always inside the view. */
export function placeFloat({ anchor, panel, view, gap = 6, margin = 8, align = 'start' }) {
  const below = view.height - anchor.bottom - gap - margin;
  const above = anchor.top - gap - margin;
  const side = panel.height <= below || below >= above ? 'bottom' : 'top';
  const maxHeight = Math.max(96, side === 'bottom' ? below : above);
  const h = Math.min(panel.height, maxHeight);
  const wanted = align === 'end' ? anchor.right - panel.width
    : align === 'center' ? (anchor.left + anchor.right - panel.width) / 2 : anchor.left;
  const x = Math.max(margin, Math.min(wanted, view.width - panel.width - margin));
  const y = side === 'bottom' ? anchor.bottom + gap : anchor.top - gap - h;
  const originX = Math.max(0, Math.min(panel.width, (anchor.left + anchor.right) / 2 - x));
  return { x, y, side, maxHeight, originX };
}

/** Position of `v` on a scale, in percent, kept inside it. */
export const onScale = (v, min, max) => (max > min ? Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100)) : 0);

/** Heights 0..1 of `n` level bars: tallest in the middle, all resting on a floor when it is silent. */
export function levelBars(level, n = 5, floor = 0.16) {
  const l = Math.min(1, Math.max(0, Number(level) || 0));
  const mid = (n - 1) / 2;
  return Array.from({ length: n }, (_, i) => {
    const weight = 1 - 0.55 * (mid ? Math.abs(i - mid) / mid : 0);
    return Math.round((floor + (1 - floor) * l * weight) * 1000) / 1000;
  });
}

/** "Camille Durand" -> "CD" */
export function initials(name) {
  const w = String(name || '').trim().split(/\s+/).filter(Boolean);
  const letters = w.length > 1 ? [...w[0]][0] + [...w[w.length - 1]][0] : [...(w[0] || '')].slice(0, 2).join('');
  return letters.toUpperCase();
}

/** An address that may go in a link: pages, mail and phone. Anything that would run code comes back empty. */
export function safeHref(href) {
  const h = String(href || '').trim();
  const scheme = h.replace(/[\u0000-\u0020]/g, '').match(/^([a-z][a-z0-9+.-]*):/i);
  return !scheme || /^(https?|mailto|tel)$/i.test(scheme[1]) ? h : '';
}
