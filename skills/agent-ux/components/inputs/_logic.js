// Pure logic of the inputs: no DOM, tested in tests/inputs.test.mjs.
// `say` turns a key of _words.js into words; without one, English.
import { numberFormat } from '../core/format.js';
import { speaker } from './_words.js';

const english = speaker('en');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "84,5" -> 84.5; '' -> null; "abc" -> NaN. A comma or a point, spaces between thousands. */
export function toNumber(raw) {
  const s = String(raw ?? '').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (s === '') return null;
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : NaN;
}

const decimal = (n, lang) => numberFormat(lang, { maximumFractionDigits: 10, useGrouping: false }).format(n);
export const lower = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');

/** What is wrong with a text value, or ''. */
export function textError({ type = 'text', label = '', required = false, min, max, maxlength = 0 } = {}, raw = '', say = english) {
  const text = String(raw ?? '').trim();
  if (!text) return required ? (label ? say('enterThis', { label: lower(label) }) : say('enterValue')) : '';
  if (type === 'email' && !EMAIL.test(text)) return say('badEmail');
  if (type === 'number') {
    const n = toNumber(text);
    if (Number.isNaN(n)) return say('badNumber');
    const lo = toNumber(min);
    const hi = toNumber(max);
    if (lo !== null && n < lo) return say('min', { n: decimal(lo, say.lang) });
    if (hi !== null && n > hi) return say('max', { n: decimal(hi, say.lang) });
  }
  if (maxlength > 0 && String(raw).length > maxlength) return say('tooLong', { max: maxlength, n: String(raw).length });
  return '';
}

/** One arrow press in a number field: keeps the decimals of the step and of the value, stays inside the limits. */
export function stepNumber(raw, dir, { step = 1, min, max } = {}) {
  const s = toNumber(step) || 1;
  const lo = toNumber(min);
  const hi = toNumber(max);
  const now = toNumber(raw);
  const empty = now === null || Number.isNaN(now);
  let n = empty ? (lo ?? dir * s) : now + dir * s;
  if (lo !== null) n = Math.max(lo, n);
  if (hi !== null) n = Math.min(hi, n);
  const decimals = (v) => (String(v).split('.')[1] || '').length;
  return String(Number(n.toFixed(Math.max(decimals(s), empty ? 0 : decimals(now)))));
}

/** The digits of a code out of anything pasted: "Your code: 482 913." -> "482913". */
export function codeFrom(raw, length = 6) {
  const text = String(raw ?? '');
  // A whole code somewhere in a sentence wins over loose digits before it.
  const m = length > 1 ? text.match(new RegExp(`(?<!\\d)\\d(?:[\\s\\u00a0-]?\\d){${length - 1}}(?!\\d)`)) : null;
  return (m ? m[0] : text).replace(/\D/g, '').slice(0, length);
}

/** 65 -> "1:05" */
export function clock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Lower case without accents, character for character, so positions still match the original. */
export const fold = (s) => [...String(s ?? '')].map((c) => {
  const f = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return f.length === c.length ? f : c;
}).join('');

/** { id, label, … } from a string or an object. `value` is accepted for `id`. */
export const optionOf = (o) => (o && typeof o === 'object'
  ? { ...o, id: String(o.id ?? o.value ?? o.label), label: String(o.label ?? o.id ?? o.value ?? '') }
  : { id: String(o), label: String(o) });

export const optionsOf = (list) => (Array.isArray(list) ? list : []).filter((o) => o !== null && o !== undefined).map(optionOf);

/** Options that contain what was typed: starts with it, then a word starts with it, then anywhere, then the detail. */
export function filterOptions(options, query, limit = 8) {
  const list = optionsOf(options);
  const q = fold(query).trim();
  if (!q) return list.slice(0, limit);
  const rank = (o) => {
    const l = fold(o.label);
    const at = l.indexOf(q);
    if (at === 0) return 0;
    if (at > 0) return /[\s\-'’(]/.test(l[at - 1]) ? 1 : 2;
    return fold(o.detail || '').includes(q) ? 3 : -1;
  };
  return list.map((o, i) => ({ o, i, r: rank(o) })).filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || a.i - b.i).slice(0, limit).map((x) => x.o);
}

/** The label cut around what matched: [before, match, after]. */
export function splitMatch(label, query) {
  const q = fold(query).trim();
  const at = q ? fold(label).indexOf(q) : -1;
  return at < 0 ? [label, '', ''] : [label.slice(0, at), label.slice(at, at + q.length), label.slice(at + q.length)];
}

/** Next index in a list for a key, skipping disabled options and wrapping. -1 when there is nowhere to go. */
export function moveIndex(key, from, items) {
  const ok = items.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  if (!ok.length) return -1;
  if (key === 'Home') return ok[0];
  if (key === 'End') return ok[ok.length - 1];
  if (key === 'ArrowDown') return ok.find((i) => i > from) ?? ok[0];
  if (key === 'ArrowUp') return [...ok].reverse().find((i) => i < from) ?? ok[ok.length - 1];
  return from;
}

/** Type-ahead: the next option that starts with the typed letters. The same letter again moves on. */
export function typeAhead(items, typed, from = -1) {
  const q = fold(typed);
  if (!q || !items.length) return -1;
  const same = [...q].every((c) => c === q[0]);
  const needle = same ? q[0] : q;
  const start = same ? from + 1 : Math.max(0, from);
  for (let k = 0; k < items.length; k++) {
    const i = (start + k) % items.length;
    if (!items[i].disabled && fold(items[i].label).startsWith(needle)) return i;
  }
  return -1;
}

/* ---------- days: plain ISO strings (2026-12-24), counted in UTC so no time zone can move them ---------- */

const pad = (n) => String(n).padStart(2, '0');
export function iso(y, m, d) {
  const t = new Date(Date.UTC(y, m - 1, d));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}
export function partsOf(day) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(day || ''));
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}
export function isDay(day) {
  const p = partsOf(day);
  return !!p && iso(p.y, p.m, p.d) === String(day).slice(0, 10);
}
export function utc(day) {
  const p = partsOf(day);
  return new Date(Date.UTC(p.y, p.m - 1, p.d));
}
export function addDays(day, n) {
  const p = partsOf(day);
  return iso(p.y, p.m, p.d + n);
}
/** Same day n months on; 31 January goes to the last day of February. */
export function addMonths(day, n) {
  const p = partsOf(day);
  const last = new Date(Date.UTC(p.y, p.m + n, 0)).getUTCDate();
  return iso(p.y, p.m + n, Math.min(p.d, last));
}
export const localToday = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

/** 'dmy' | 'mdy' | 'ymd': the order a locale writes a date in. */
export function dayOrder(locale) {
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(Date.UTC(2026, 10, 25)))
    .filter((p) => ['day', 'month', 'year'].includes(p.type)).map((p) => p.type[0]).join('');
}

// Folded: no accents, no capitals. Every start of three letters or more is understood ("ven", "dec", "sept").
const DAYS = {
  en: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
  fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
};
const MONTHS = {
  en: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
  fr: ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'],
};
const COUNTS = { a: 1, an: 1, one: 1, un: 1, une: 1, two: 2, deux: 2, three: 3, trois: 3, four: 4, quatre: 4, five: 5, cinq: 5, six: 6 };

/** Position of a name in either language, the page's first. -1 when it is none, or could be two ("jui": juin, juillet). */
function named(lists, text, lang) {
  if (text.length < 3) return -1;
  for (const l of lang === 'fr' ? ['fr', 'en'] : ['en', 'fr']) {
    const hits = lists[l].flatMap((n, i) => (n.startsWith(text) ? [i] : []));
    if (hits.length) return hits.length === 1 ? hits[0] : -1;
  }
  return -1;
}

/** What a person types for a day, to ISO: 24/12, 24.12.26, 2026-12-24, "24 dec", "tomorrow", "friday", "in 3 days", and
 *  the same in French: "24 déc", "vendredi 25 décembre", "demain", "après-demain", "vendredi prochain", "dans 3 jours".
 *  Both languages are always understood; `lang` settles what reads two ways ("mar 24": 24 March, or Tuesday the 24th).
 *  A week day is the next one to come, never today. '' when empty, null when it is no day. Without a year: the next time
 *  that date comes. A week day that does not fall on the date given with it is refused, not guessed. */
export function parseDay(raw, { order = 'dmy', today = localToday(), lang = 'en' } = {}) {
  const s = fold(raw).toLowerCase().replace(/[\u2019',]/g, ' ').replace(/([a-z])\.(?=\s|$)/g, '$1').replace(/\b(\d{1,2})(?:er|st|nd|rd|th)\b/g, '$1').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (s === 'today' || s === 'aujourd hui') return today;
  if (s === 'tomorrow' || s === 'demain') return addDays(today, 1);
  if (/^apres[ -]?demain$/.test(s) || s === 'day after tomorrow') return addDays(today, 2);
  const ahead = s.match(/^(?:in|dans) (\d{1,3}|[a-z]+) (days?|jours?|weeks?|semaines?|months?|mois)$/);
  if (ahead) {
    const n = /\d/.test(ahead[1]) ? +ahead[1] : COUNTS[ahead[1]];
    if (n === undefined) return null;
    return /^mo/.test(ahead[2]) ? addMonths(today, n) : addDays(today, n * (/^[ws]/.test(ahead[2]) ? 7 : 1));
  }
  // "vendredi", "ce vendredi", "vendredi prochain": the same one, the first to come. "vendredi en huit": the one after.
  const alone = s.match(/^(?:ce |this )?([a-z]+)( prochain| en huit)?$/);
  if (alone) {
    const w = named(DAYS, alone[1], lang);
    return w < 0 ? null : addDays(today, (((w - utc(today).getUTCDay() + 7) % 7) || 7) + (alone[2] === ' en huit' ? 7 : 0));
  }

  // A week day in front ("vendredi 25 decembre", "friday 25 dec"), or "le": taken off, and checked at the end.
  let rest = s.replace(/^le /, '');
  let week = -1;
  const front = rest.match(/^([a-z]{3,}) (?=\d)(.+)$/);
  if (front) {
    const w = named(DAYS, front[1], lang);
    const month = named(MONTHS, front[1], lang) >= 0 && /^\d{1,2}( \d{4})?$/.test(front[2]);
    if (w >= 0 && (!month || (lang === 'fr' && front[1] === 'mar'))) { week = w; rest = front[2]; }
  }
  const fits = (day) => (day && week >= 0 && utc(day).getUTCDay() !== week ? null : day);

  let y = null;
  let m;
  let d;
  const words = rest.match(/^(?:(\d{1,2}) ([a-z]{3,})|([a-z]{3,}) (\d{1,2}))(?: (\d{4}))?$/);
  if (words) {
    d = +(words[1] || words[4]);
    m = named(MONTHS, words[2] || words[3], lang) + 1;
    if (words[5]) y = +words[5];
    if (!m) return null;
  } else if (/^\d{1,2}$/.test(rest) && rest !== s) {
    // "mardi 24", "le 24": this month, or the next that has that day
    const now = partsOf(today);
    for (let k = 0; k < 3; k++) {
      const v = iso(now.y, now.m + k, +rest);
      if (partsOf(v).d === +rest && v >= today) return fits(v);
    }
    return null;
  } else {
    const n = rest.split(/[\s./-]+/).filter(Boolean);
    if (n.length < 2 || n.length > 3 || n.some((x) => !/^\d{1,4}$/.test(x))) return null;
    const full = n[0].length === 4 ? 'ymd' : order;
    const seq = n.length === 2 ? full.replace('y', '') : full;
    const got = Object.fromEntries([...seq].map((c, i) => [c, +n[i]]));
    ({ m, d } = got);
    if (got.y !== undefined) y = got.y < 100 ? got.y + 2000 : got.y;
  }
  const make = (yy) => {
    const v = `${String(yy).padStart(4, '0')}-${pad(m)}-${pad(d)}`;
    return isDay(v) ? v : null;
  };
  if (y !== null) return fits(make(y));
  const now = partsOf(today).y;
  const soon = make(now);
  return fits(soon && soon >= today ? soon : make(now + 1) || soon);
}

/** Rows of 7 ISO days covering the month of `day`. first: 1 = Monday, 7 = Sunday. */
export function monthGrid(day, first = 1) {
  const { y, m } = partsOf(day);
  const start = iso(y, m, 1);
  const lead = ((utc(start).getUTCDay() || 7) - first + 7) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const rows = Math.ceil((lead + days) / 7);
  return Array.from({ length: rows }, (_, r) => Array.from({ length: 7 }, (_, c) => addDays(start, r * 7 + c - lead)));
}

/** 1 (Monday) to 7 (Sunday): the day a week starts on in a locale. Monday where the engine cannot say. */
export function firstWeekday(locale) {
  try {
    const l = new Intl.Locale(locale || Intl.DateTimeFormat().resolvedOptions().locale);
    return (l.getWeekInfo?.() || l.weekInfo)?.firstDay || 1;
  } catch { return 1; }
}

/* ---------- files ---------- */

const rulesOf = (accept) => String(accept || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

/** "image/*,.pdf" the way the browser's accept attribute reads it. */
export function accepts(file, accept) {
  const rules = rulesOf(accept);
  if (!rules.length) return true;
  const name = String(file?.name || '').toLowerCase();
  const type = String(file?.type || '').toLowerCase();
  return rules.some((r) => (r.startsWith('.') ? name.endsWith(r) : r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r));
}

/** "image/*,.pdf" -> "an image or a PDF" */
export function acceptWords(accept, say = english) {
  const kind = (r) => {
    if (r === 'image/*') return say('image');
    if (r === 'video/*') return say('video');
    if (r === 'audio/*') return say('audio');
    return /pdf$/.test(r) ? say('pdf') : say('kindOf', { ext: r.replace(/^.*[/.]/, '').toUpperCase() });
  };
  const list = [...new Set(rulesOf(accept).map(kind))];
  return list.length < 2 ? list[0] || '' : `${list.slice(0, -1).join(', ')}${say('or')}${list[list.length - 1]}`;
}

/** 2 400 000 -> "2.4 MB", "2,4 Mo" in French */
export function bytes(n, say = english) {
  if (!(n >= 0)) return '';
  const names = say('units').split(' ');
  if (n < 1000) return `${n} ${names[0]}`;
  const k = n < 1e6 ? 1 : n < 1e9 ? 2 : 3;
  const v = n / 1000 ** k;
  return `${v < 10 && k > 1 ? decimal(Number(v.toFixed(1)), say.lang) : Math.round(v)} ${names[k]}`;
}

/** Why a file cannot be taken, or ''. maxSize in bytes. */
export function fileProblem(file, { accept = '', maxSize = 0 } = {}, say = english) {
  if (!accepts(file, accept)) return say('notAccepted', { kinds: acceptWords(accept, say) });
  if (maxSize > 0 && file.size > maxSize) return say('tooLarge', { size: bytes(file.size, say), max: bytes(maxSize, say) });
  return '';
}

/* ---------- chips ---------- */

/** What was typed or pasted, cut into chips: commas, semicolons and new lines; bullets and spaces trimmed. */
export const splitChips = (raw) => String(raw ?? '').split(/[,;\n\t]+/)
  .map((s) => s.replace(/^[\s•*–-]+|\s+$/g, '').replace(/\s+/g, ' ')).filter(Boolean);

/** Add chips without repeating one (case and accents ignored). Returns { list, added, repeated, refused }. */
export function mergeChips(list, incoming, max = 0) {
  const out = [...(list || [])];
  const seen = new Set(out.map(fold));
  const added = [];
  const repeated = [];
  const refused = [];
  for (const c of incoming) {
    if (seen.has(fold(c))) repeated.push(c);
    else if (max > 0 && out.length >= max) refused.push(c);
    else {
      seen.add(fold(c));
      out.push(c);
      added.push(c);
    }
  }
  return { list: out, added, repeated, refused };
}
