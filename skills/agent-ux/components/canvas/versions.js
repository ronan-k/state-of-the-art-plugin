// Version history of one artifact. DOM-free and immutable.
//   Version = { id, n, text, author: 'you' | <agent name>, label, at, restoredFrom? }
// Restoring never deletes: it adds a new version with the old text, so the history only grows.
import { diffLines, diffStats, summarize, summarizeShort } from './diff.js';

/** Start a history, optionally from existing versions (oldest first). */
export function createHistory(versions = []) {
  let h = { versions: [], current: null };
  for (const v of versions || []) h = addVersion(h, v, { keepDuplicates: true });
  return h;
}

/** Append a version and make it current. A version identical to the current text is not added. */
export function addVersion(history, { id, text = '', author = 'you', label = '', at = Date.now(), restoredFrom } = {}, { keepDuplicates = false } = {}) {
  const cur = currentVersion(history);
  if (cur && cur.text === String(text) && !restoredFrom && !keepDuplicates) return history;
  const n = history.versions.length + 1;
  const v = { id: String(id ?? `v${n}`), n, text: String(text), author, label, at, ...(restoredFrom ? { restoredFrom } : {}) };
  return { versions: [...history.versions, v], current: v.id };
}

export const getVersion = (history, id) => history.versions.find((v) => v.id === String(id)) || null;
export const currentVersion = (history) => getVersion(history, history.current);

/** Look at another version without changing the history. */
export function select(history, id) {
  return getVersion(history, id) ? { ...history, current: String(id) } : history;
}

/** Step to the previous (-1) or next (+1) version. Stops at the ends. */
export function step(history, by) {
  const i = history.versions.findIndex((v) => v.id === history.current);
  const to = history.versions[Math.min(history.versions.length - 1, Math.max(0, i + by))];
  return to ? { ...history, current: to.id } : history;
}

/** Bring an old version back as a new one. Nothing is removed. */
export function restore(history, id, { at = Date.now(), author = 'you' } = {}) {
  const v = getVersion(history, id);
  if (!v) return history;
  return addVersion(history, { text: v.text, author, at, label: `Restored v${v.n}`, restoredFrom: v.id });
}

/** Diff two versions, in the order they were made whichever way they are passed. */
export function compare(history, idA, idB) {
  let a = getVersion(history, idA), b = getVersion(history, idB);
  if (!a || !b) return null;
  if (a.n > b.n) [a, b] = [b, a];
  const stats = diffStats(a.text, b.text);
  return { from: a, to: b, before: a.text, after: b.text, ops: diffLines(a.text, b.text), stats, summary: summarize(stats) };
}

/** What a version changed compared with the one before it: "12 words added, 4 removed". */
export function changeSummary(history, id) {
  const v = getVersion(history, id);
  if (!v) return '';
  if (v.n === 1) return 'First draft';
  return summarizeShort(history.versions[v.n - 2].text, v.text);
}

/** "edited by you", "written by Refund agent" */
export function authorLabel(v) {
  if (!v) return '';
  if (v.restoredFrom) return `restored by ${v.author}`;
  if (v.author === 'you') return 'edited by you';
  return `${v.n === 1 ? 'written' : 'edited'} by ${v.author}`;
}

/** "v3 of 5 · edited by you" */
export function describe(history, id = history.current) {
  const v = getVersion(history, id);
  return v ? `v${v.n} of ${history.versions.length} · ${authorLabel(v)}` : 'No versions';
}
