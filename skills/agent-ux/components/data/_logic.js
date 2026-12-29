// Pure logic of the data parts: no DOM, tested in tests/data.test.mjs.
import { numberFormat, kitLocale } from '../core/format.js';
import { addDays, isDay, utc } from '../inputs/_logic.js';

/** Groups from either shape: `groups`, or a flat `items` list as one group without a name. */
export function groupsOf(groups, items) {
  const g = (Array.isArray(groups) ? groups : []).filter(Boolean).map((x, i) => ({ ...x, id: String(x.id ?? `g${i}`), items: list(x.items) }));
  return g.length || !list(items).length ? g : [{ id: 'all', label: '', items: list(items) }];
}
const list = (a) => (Array.isArray(a) ? a : []).filter(Boolean).map((x, i) => (typeof x === 'object' ? { ...x, id: String(x.id ?? i) } : { id: String(i), label: String(x) }));

export function countDone(groups) {
  const all = groups.flatMap((g) => g.items);
  return { done: all.filter((i) => i.done).length, total: all.length };
}

/** A copy with one item ticked or not. */
export const setDone = (groups, id, done) => groups.map((g) => (g.items.some((i) => i.id === id) ? { ...g, items: g.items.map((i) => (i.id === id ? { ...i, done } : i)) } : g));

/** A copy without some items; a named group left empty goes too. */
export const without = (groups, ids) => groups.map((g) => ({ ...g, items: g.items.filter((i) => !ids.includes(i.id)) })).filter((g) => g.items.length);

/** Cut a text around the phrases to mark: [{ text, mark? }]. The first occurrence of each, no overlaps. */
export function splitMarks(text, marks) {
  const src = String(text ?? '');
  const found = [];
  for (const m of Array.isArray(marks) ? marks : []) {
    const mark = typeof m === 'string' ? { text: m } : m;
    if (!mark?.text) continue;
    let at = src.indexOf(mark.text);
    while (at >= 0 && found.some((f) => at < f.to && at + mark.text.length > f.at)) at = src.indexOf(mark.text, at + 1);
    if (at >= 0) found.push({ at, to: at + mark.text.length, mark: { kind: 'highlight', ...mark } });
  }
  found.sort((a, b) => a.at - b.at);
  const out = [];
  let i = 0;
  for (const f of found) {
    if (f.at > i) out.push({ text: src.slice(i, f.at) });
    out.push({ text: src.slice(f.at, f.to), mark: f.mark });
    i = f.to;
  }
  if (i < src.length) out.push({ text: src.slice(i) });
  return out;
}

/** The heading cut around its accented words: [before, accent, after]. */
export function splitAccent(heading, accent) {
  const h = String(heading ?? '');
  const at = accent ? h.toLowerCase().indexOf(String(accent).toLowerCase()) : -1;
  return at < 0 ? [h, '', ''] : [h.slice(0, at), h.slice(at, at + accent.length), h.slice(at + accent.length)];
}

/** Seven days from `start`, each with what `days` says about it. */
export function weekOf(start, days) {
  const known = new Map((Array.isArray(days) ? days : []).filter((d) => d && isDay(d.date)).map((d) => [d.date, d]));
  const first = isDay(start) ? start : [...known.keys()].sort()[0];
  if (!first) return [];
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(first, i);
    const d = known.get(date) || {};
    return { ...d, date, items: (Array.isArray(d.items) ? d.items : []).map((x) => (typeof x === 'object' ? x : { label: String(x) })) };
  });
}

/** The Monday (or other first day) of the week `day` is in. */
export const weekStart = (day, first = 1) => addDays(day, -(((utc(day).getUTCDay() || 7) - first + 7) % 7));

/** Which steps are behind, which is now. `current` is an id or a position; past the end, all are done. */
export function stepStates(steps, current) {
  const all = (Array.isArray(steps) ? steps : []).map((s, i) => (typeof s === 'object' ? { ...s, id: String(s.id ?? i) } : { id: String(i), label: String(s) }));
  let at = all.findIndex((s) => s.id === String(current));
  if (at < 0) at = current === 'done' ? all.length : Number.isFinite(Number(current)) && current !== '' ? Number(current) : 0;
  return all.map((s, i) => ({ ...s, state: i < at ? 'done' : i === at ? 'current' : 'todo' }));
}

/** One cell as text. Empty values stay empty: the table shows a dash. */
export function cellText(value, col = {}, locale = kitLocale()) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value !== 'number') return String(value);
  if (col.type === 'money') return numberFormat(locale, { style: 'currency', currency: col.currency || 'EUR' }).format(value);
  return `${numberFormat(locale, { maximumFractionDigits: col.decimals ?? 2, minimumFractionDigits: col.decimals ?? 0 }).format(value)}${col.unit ? `\u00a0${col.unit}` : ''}`;
}
export const isNumeric = (col) => col.type === 'number' || col.type === 'money';

/** Only addresses a link or an image may carry: no javascript:, no data: except pictures. */
export function safeUrl(url, picture = false) {
  const u = String(url ?? '').trim();
  if (!u) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) return u;
  if (picture && /^(blob:|data:image\/)/i.test(u)) return u;
  return /^(https?|mailto|tel):/i.test(u) ? u : '';
}
