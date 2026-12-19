// A model of proposed edits over a plain-text document. DOM-free and immutable: every function
// returns a new state, so undo and redo are just the previous and next states.
//
//   Suggestion = { id, range: { start, end }, replacement, reason, tier?, status: 'pending'|'accepted'|'rejected' }
//
// `range` is in characters of the current text. Accepting a suggestion rewrites the text and moves every
// range after it, so the remaining suggestions still point at the words they were written for.

const clampInt = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));

function normalise(text, s, i) {
  const r = Array.isArray(s.range) ? { start: s.range[0], end: s.range[1] } : s.range || {};
  let start = clampInt(r.start, 0, text.length), end = clampInt(r.end ?? r.start, 0, text.length);
  if (end < start) [start, end] = [end, start];
  return {
    id: String(s.id ?? `s${i + 1}`),
    range: { start, end },
    replacement: String(s.replacement ?? ''),
    reason: s.reason || '',
    tier: s.tier || 'write',
    status: ['accepted', 'rejected'].includes(s.status) ? s.status : 'pending',
    original: text.slice(start, end),
  };
}

/** Start a document. Suggestions are kept in the order of the text. */
export function createDoc(text = '', suggestions = []) {
  const t = String(text ?? '');
  const list = (suggestions || []).map((s, i) => normalise(t, s, i));
  list.sort((a, b) => a.range.start - b.range.start || a.range.end - b.range.end);
  return { text: t, suggestions: list, past: [], future: [], last: null };
}

/** Do two ranges fight over the same characters? Touching ends do not; two insertions at one point do. */
export function overlaps(a, b) {
  const ea = a.start === a.end, eb = b.start === b.end;
  if (ea && eb) return a.start === b.start;
  if (ea) return b.start < a.start && a.start < b.end;
  if (eb) return a.start < b.start && b.start < a.end;
  return a.start < b.end && b.start < a.end;
}

/** Map of pending suggestion id -> ids of the pending suggestions it overlaps. Empty when nothing conflicts. */
export function conflicts(state) {
  const pending = state.suggestions.filter((s) => s.status === 'pending' && s.range);
  const map = new Map();
  for (let i = 0; i < pending.length; i++) {
    for (let j = i + 1; j < pending.length; j++) {
      if (!overlaps(pending[i].range, pending[j].range)) continue;
      map.set(pending[i].id, [...(map.get(pending[i].id) || []), pending[j].id]);
      map.set(pending[j].id, [...(map.get(pending[j].id) || []), pending[i].id]);
    }
  }
  return map;
}

export const get = (state, id) => state.suggestions.find((s) => s.id === String(id));

const snapshot = (s) => ({ text: s.text, suggestions: s.suggestions });
const commit = (state, next, last) => ({
  ...next, past: [...state.past, snapshot(state)].slice(-200), future: [], last,
});

function applyOne(base, id, replacement) {
  const s = get(base, id);
  if (!s || s.status !== 'pending' || !s.range) return null;
  const { start, end } = s.range;
  const rep = replacement == null ? s.replacement : String(replacement);
  const delta = rep.length - (end - start);
  const suggestions = base.suggestions.map((o) => {
    if (o.id === s.id) {
      return { ...o, status: 'accepted', range: { start, end: start + rep.length }, applied: rep, edited: rep !== s.replacement };
    }
    if (!o.range) return o;
    if (overlaps(o.range, s.range)) {
      // The words it was written for are gone. A pending one is closed and says why.
      return o.status === 'pending' ? { ...o, status: 'rejected', range: null, supersededBy: s.id } : { ...o, range: null };
    }
    if (o.range.start >= end) return { ...o, range: { start: o.range.start + delta, end: o.range.end + delta } };
    return o;
  });
  return { text: base.text.slice(0, start) + rep + base.text.slice(end), suggestions };
}

/** Accept one suggestion, optionally with the user's own replacement ("Edit instead"). */
export function accept(state, id, replacement) {
  const next = applyOne(state, id, replacement);
  return next ? commit(state, next, { type: 'accept', ids: [String(id)] }) : state;
}

/** Reject one suggestion. The text does not change. */
export function reject(state, id) {
  const s = get(state, id);
  if (!s || s.status !== 'pending') return state;
  const suggestions = state.suggestions.map((o) => (o.id === s.id ? { ...o, status: 'rejected' } : o));
  return commit(state, { text: state.text, suggestions }, { type: 'reject', ids: [s.id] });
}

/**
 * Accept every pending suggestion that can be accepted without a choice: those in conflict stay pending,
 * and so do the tiers listed in `skipTiers` (a caller usually skips 'costly': edits that change a fact
 * or a commitment are read one by one). One undo step.
 */
export function acceptAll(state, { skipTiers = [] } = {}) {
  const fight = conflicts(state);
  const ids = state.suggestions
    .filter((s) => s.status === 'pending' && !fight.has(s.id) && !skipTiers.includes(s.tier))
    .map((s) => s.id);
  if (!ids.length) return state;
  let cur = { text: state.text, suggestions: state.suggestions };
  for (const id of ids) cur = applyOne(cur, id) || cur;
  return commit(state, cur, { type: 'accept', ids });
}

/** Reject every pending suggestion. One undo step. */
export function rejectAll(state) {
  const ids = state.suggestions.filter((s) => s.status === 'pending').map((s) => s.id);
  if (!ids.length) return state;
  const suggestions = state.suggestions.map((o) => (o.status === 'pending' ? { ...o, status: 'rejected' } : o));
  return commit(state, { text: state.text, suggestions }, { type: 'reject', ids });
}

export const canUndo = (state) => state.past.length > 0;
export const canRedo = (state) => state.future.length > 0;

export function undo(state) {
  if (!state.past.length) return state;
  const prev = state.past[state.past.length - 1];
  return { ...prev, past: state.past.slice(0, -1), future: [snapshot(state), ...state.future], last: { type: 'undo', ids: [] } };
}

export function redo(state) {
  if (!state.future.length) return state;
  const [next, ...rest] = state.future;
  return { ...next, past: [...state.past, snapshot(state)], future: rest, last: { type: 'redo', ids: [] } };
}

/** { total, pending, accepted, rejected } */
export function counts(state) {
  const c = { total: state.suggestions.length, pending: 0, accepted: 0, rejected: 0 };
  for (const s of state.suggestions) c[s.status]++;
  return c;
}

/** "4 of 9 to review", "All 9 reviewed", "No suggestions" */
export function reviewLabel(state) {
  const c = counts(state);
  if (!c.total) return 'No suggestions';
  if (!c.pending) return c.total === 1 ? 'Reviewed' : `All ${c.total} reviewed`;
  return `${c.pending} of ${c.total} to review`;
}

/**
 * The document as a flat list of pieces for rendering:
 *   { type: 'text', text }
 *   { type: 'suggestion', suggestion, del, ins }   pending: `del` is struck, `ins` is proposed
 *   { type: 'applied', suggestion, text }          accepted: the text now in the document
 * Rejected suggestions leave no trace in the text. Where two pending suggestions overlap, the second
 * shows only the part the first did not already cover.
 */
export function segments(state) {
  const { text } = state;
  const marks = state.suggestions
    .filter((s) => s.range && s.status !== 'rejected')
    .sort((a, b) => a.range.start - b.range.start || a.range.end - b.range.end);
  const out = [];
  let cur = 0;
  for (const s of marks) {
    const start = Math.max(cur, s.range.start), end = Math.max(start, s.range.end);
    if (start > cur) out.push({ type: 'text', text: text.slice(cur, start) });
    if (s.status === 'accepted') out.push({ type: 'applied', suggestion: s, text: text.slice(start, end) });
    else out.push({ type: 'suggestion', suggestion: s, del: text.slice(start, end), ins: s.replacement });
    cur = end;
  }
  if (cur < text.length) out.push({ type: 'text', text: text.slice(cur) });
  return out;
}

/** Split segments into paragraphs at blank lines (only inside plain text, never inside a suggestion). */
export function paragraphs(state) {
  const paras = [[]];
  for (const seg of segments(state)) {
    if (seg.type !== 'text') { paras[paras.length - 1].push(seg); continue; }
    const parts = seg.text.split(/\n{2,}/);
    parts.forEach((part, i) => {
      if (i > 0) paras.push([]);
      if (part) paras[paras.length - 1].push({ type: 'text', text: part });
    });
  }
  return paras.filter((p) => p.length);
}

/** Find `needle` in the text and build a range for it: a convenience for hosts that receive quoted edits. */
export function rangeOf(text, needle, from = 0) {
  const start = String(text).indexOf(needle, from);
  return start < 0 ? null : { start, end: start + needle.length };
}
