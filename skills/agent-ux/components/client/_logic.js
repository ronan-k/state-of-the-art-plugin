// Pure logic of the client library. No DOM: tests/client.test.mjs imports this file in node.
import { safeLocale } from '../core/format.js';

const DAY = 86400000;

const toMs = (t) => (t == null || t === '' ? NaN : typeof t === 'number' ? t : /^\d+$/.test(String(t)) ? Number(t) : new Date(t).getTime());
export { toMs };

const dayStart = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };

/** "Today", "Yesterday", else "Monday 14 December". */
export function dayLabel(t, now = Date.now(), locale) {
  const diff = Math.round((dayStart(now) - dayStart(toMs(t))) / DAY);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return new Date(toMs(t)).toLocaleDateString(safeLocale(locale || 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Items with an `at` grouped by calendar day, newest day first, newest item first inside a day. */
export function groupByDay(items = [], now = Date.now(), locale) {
  const groups = new Map();
  const sorted = [...items].filter((i) => Number.isFinite(toMs(i.at))).sort((a, b) => toMs(b.at) - toMs(a.at));
  for (const item of sorted) {
    const key = dayStart(toMs(item.at));
    if (!groups.has(key)) groups.set(key, { key, label: dayLabel(item.at, now, locale), items: [] });
    groups.get(key).items.push(item);
  }
  return [...groups.values()];
}

/** Milliseconds of undo left, never negative; 0 when there is no window. */
export function undoLeft(undoUntil, now = Date.now()) {
  const t = toMs(undoUntil);
  return Number.isFinite(t) ? Math.max(0, t - now) : 0;
}

/** "under a minute", "24 min", "2 h 05", "3 days". */
export function formatLeft(ms) {
  if (ms <= 0) return '';
  const m = Math.ceil(ms / 60000);
  if (m < 2 && ms < 60000) return 'under a minute';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h} h ${String(m % 60).padStart(2, '0')}` : `${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? '1 day' : `${d} days`;
}

/** Split a transcript into words and flag those inside a key phrase (case and punctuation ignored). */
export function tokenize(text = '', keywords = []) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}€£$.]/gu, '').replace(/\.$/, '');
  const phrases = keywords.map((k) => String(k).split(/\s+/).map(norm)).filter((p) => p.length && p[0]);
  const flags = new Array(words.length).fill(false);
  for (let i = 0; i < words.length; i++) {
    for (const p of phrases) {
      if (p.every((w, j) => norm(words[i + j] || '') === w)) {
        for (let j = 0; j < p.length; j++) flags[i + j] = true;
      }
    }
  }
  return words.map((word, index) => ({ word, index, key: flags[index] }));
}

/** Stations of a tracker with a status each: done before `current`, current at it, upcoming after. */
export function stationStates(stations = [], current = 0, finished = false) {
  return stations.map((s, i) => ({
    ...s,
    status: finished || i < current ? 'done' : i === current ? 'current' : 'upcoming',
  }));
}

/** Steps of a wait at position `active` (index of the step in progress; >= length means all done). */
export function stepStates(steps = [], active = 0) {
  return steps.map((s, i) => ({ ...(typeof s === 'string' ? { label: s } : s), status: i < active ? 'done' : i === active ? 'active' : 'pending' }));
}

/** "Camille Durand" -> "CD"; one name -> its first two letters. */
export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * The timeline of an agent filling a form: one entry per field with when it starts and ends.
 * perChar ms per character, pause ms between fields (the highlight travels in that time).
 */
export function fillTimeline(fields = [], perChar = 38, pause = 420) {
  let t = 0;
  return fields.map((f, index) => {
    const len = String(f.value ?? '').length;
    const start = t + pause;
    const end = start + Math.max(1, len) * perChar;
    t = end;
    return { index, name: f.name, start, end };
  });
}

/** Where a fill stands at time t: index of the field being typed and how many characters show. */
export function fillAt(timeline, fields, t) {
  for (const step of timeline) {
    if (t < step.start) return { index: step.index, chars: 0, moving: true };
    if (t < step.end) {
      const len = String(fields[step.index].value ?? '').length;
      return { index: step.index, chars: Math.min(len, Math.floor(((t - step.start) / (step.end - step.start)) * len) + 1), moving: false };
    }
  }
  return { index: fields.length, chars: 0, moving: false };
}

/** Which action chips are visible once `shown` words have been heard: a chip at `at` shows with its `at`-th word. */
export function chipsAt(actions = [], shown = 0) {
  return actions.filter((a) => (a.at ?? 0) <= shown);
}
