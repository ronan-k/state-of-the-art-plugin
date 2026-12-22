// Before/after of a structured record (a CRM contact, an order, a ticket). DOM-free.
import { diffWords } from './diff.js';

const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date);

/** { customer: { name: 'Camille' }, tags: ['vip'] } -> { 'customer.name': 'Camille', tags: ['vip'] }.
 *  Arrays of plain values stay whole (shown as a list); arrays of objects are indexed: items.0.sku. */
export function flatten(obj, prefix = '', out = {}) {
  if (!isPlain(obj)) return out;
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isPlain(v)) {
      if (Object.keys(v).length) flatten(v, path, out); else out[path] = v;
    } else if (Array.isArray(v) && v.some((x) => x !== null && typeof x === 'object')) {
      v.forEach((x, i) => (isPlain(x) ? flatten(x, `${path}.${i}`, out) : (out[`${path}.${i}`] = x)));
    } else out[path] = v;
  }
  return out;
}

/** The value as a person reads it. */
export function formatValue(v) {
  if (v === undefined || v === null || v === '') return '';
  if (v === true) return 'Yes';
  if (v === false) return 'No';
  if (v instanceof Date) return v.toISOString();
  if (Array.isArray(v)) return v.map(formatValue).join(', ');
  if (typeof v === 'object') return Object.keys(v).length ? JSON.stringify(v) : '';
  return String(v);
}

/** "customer.shippingAddress" -> "Customer · Shipping address"; "items.0.sku" -> "Items · #1 · Sku" */
export function labelFor(path, labels = {}) {
  if (labels && labels[path]) return labels[path];
  return path.split('.').map((part) => {
    if (/^\d+$/.test(part)) return `#${Number(part) + 1}`;
    const words = part.replace(/[_-]+/g, ' ').replace(/([a-z\d])([A-Z])/g, '$1 $2').toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }).join(' · ');
}

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Compare two records field by field, in the order of `before` then any new fields.
 * Returns [{ path, label, kind: 'changed'|'added'|'removed'|'unchanged', before, after, beforeText, afterText, long, words? }].
 * `long` fields (multi-line or over `longAt` characters) carry a word diff in `words` when they changed.
 */
export function diffRecord(before, after, { labels = {}, longAt = 80 } = {}) {
  const a = flatten(before || {}), b = flatten(after || {});
  const paths = [...Object.keys(a), ...Object.keys(b).filter((k) => !(k in a))];
  return paths.map((path) => {
    const inA = path in a, inB = path in b;
    const beforeText = inA ? formatValue(a[path]) : '', afterText = inB ? formatValue(b[path]) : '';
    const kind = !inA ? 'added' : !inB ? 'removed' : same(a[path], b[path]) ? 'unchanged' : 'changed';
    const long = /\n/.test(beforeText + afterText) || Math.max(beforeText.length, afterText.length) > longAt;
    const field = { path, label: labelFor(path, labels), kind, before: a[path], after: b[path], beforeText, afterText, long };
    if (kind === 'changed' && long) field.words = diffWords(beforeText, afterText);
    return field;
  });
}

/** { changed, added, removed, unchanged } */
export function recordCounts(fields) {
  const c = { changed: 0, added: 0, removed: 0, unchanged: 0 };
  for (const f of fields) c[f.kind]++;
  return c;
}

const KINDS = ['changed', 'added', 'removed'];
const nFields = (n) => `${n} ${n === 1 ? 'field' : 'fields'}`;
const kindsOf = (c) => KINDS.filter((k) => c[k]);
const totalOf = (c) => KINDS.reduce((n, k) => n + c[k], 0);
const split = (c) => kindsOf(c).map((k) => `${c[k]} ${k}`).join(', ');

/** The total first, always the number of rows listed: "5 fields: 3 changed, 1 added, 1 removed", or "3 fields changed". */
export function recordSummary(fields) {
  const c = recordCounts(fields), kinds = kindsOf(c), n = totalOf(c);
  if (!n) return 'No fields changed';
  return kinds.length === 1 ? `${nFields(n)} ${kinds[0]}` : `${nFields(n)}: ${split(c)}`;
}

/**
 * The line under the heading: who did what to how many fields, then what was decided since.
 * "Refund agent changed 7 fields: 4 changed, 2 added, 1 removed · 2 reverted · 11 unchanged"
 * `decided` counts the decisions by name: { reverted: 2 } or { accepted: 1, rejected: 1 }.
 */
export function recordHeadline(fields, { agent = 'The agent', proposed = false, decided = {} } = {}) {
  const c = recordCounts(fields), kinds = kindsOf(c), n = totalOf(c);
  const same = c.unchanged ? ` · ${c.unchanged} unchanged` : '';
  if (!n) return `No fields changed${same}`;
  const kind = kinds.length === 1 ? kinds[0] : 'changed';
  const verb = proposed ? `proposes to ${{ changed: 'change', added: 'add', removed: 'remove' }[kind]}` : kind;
  const so = Object.entries(decided).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(', ');
  return `${agent} ${verb} ${nFields(n)}${kinds.length > 1 ? `: ${split(c)}` : ''}${so ? ` · ${so}` : ''}${same}`;
}

/**
 * The flat record that results from per-field decisions. `kept` holds the paths that take the new value;
 * every other changed path keeps (or goes back to) the old one.
 */
export function resolveRecord(fields, kept) {
  const yes = kept instanceof Set ? kept : new Set(kept);
  const out = {};
  for (const f of fields) {
    const useAfter = f.kind === 'unchanged' || yes.has(f.path);
    if (useAfter ? f.kind !== 'removed' : f.kind !== 'added') out[f.path] = useAfter ? f.after : f.before;
  }
  return out;
}
