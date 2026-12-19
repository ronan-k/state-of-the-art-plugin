// Text diff for the canvas library. DOM-free.
// - diffTokens(): Myers O(ND) over any token arrays, bounded so a huge or unrelated pair degrades
//   to "replace the middle" instead of freezing the page.
// - diffLines() / diffWords(): the two granularities the components use.
// - buildBlocks(): hunks with context and the collapsed gaps between them.
// - resolveBlocks(): the text you get when some hunks are accepted and others are not.

/** @typedef {{ op: 'eq'|'del'|'ins', text: string }} Op */

const WORD = /\p{N}+(?:[.,]\p{N}+)*|[\p{L}\p{N}\p{M}_]+(?:['’-][\p{L}\p{N}\p{M}_]+)*|\s+|[^\s\p{L}\p{N}\p{M}_]/gu;
const HAS_WORD = /[\p{L}\p{N}]/u;

/** "a\nb\n" -> ["a", "b", ""]; "" -> []. join("\n") gives the text back. */
export function splitLines(text) {
  const s = String(text ?? '');
  return s === '' ? [] : s.split(/\r?\n/);
}

/** Words, numbers (84,00 stays whole), runs of whitespace, single punctuation marks. join("") gives the text back. */
export function splitWords(text) {
  return String(text ?? '').match(WORD) || [];
}

/** True for a token a person would count as a word. */
export const isWord = (token) => HAS_WORD.test(token);

function middle(a, b, maxD) {
  const n = a.length, m = b.length;
  const out = [];
  if (!n || !m) {
    for (const t of a) out.push({ op: 'del', text: t });
    for (const t of b) out.push({ op: 'ins', text: t });
    return out;
  }
  // The work is (n + m) * D: shrink the edit budget as the input grows.
  const max = Math.min(n + m, maxD, Math.max(64, Math.floor(8e6 / (n + m))));
  const off = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trace = [];
  let found = -1;
  outer: for (let d = 0; d <= max; d++) {
    trace.push(v.slice(off - d - 1, off + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { found = d; break outer; }
    }
  }
  if (found < 0) {
    // Too different to be worth aligning: one removal, one addition. Still a correct diff.
    for (const t of a) out.push({ op: 'del', text: t });
    for (const t of b) out.push({ op: 'ins', text: t });
    return out;
  }
  let x = n, y = m;
  for (let d = found; d > 0; d--) {
    const snap = trace[d];
    const at = (k) => snap[k + d + 1];
    const k = x - y;
    const pk = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1;
    const px = at(pk), py = px - pk;
    while (x > px && y > py) { x--; y--; out.push({ op: 'eq', text: a[x] }); }
    if (x === px) { y--; out.push({ op: 'ins', text: b[y] }); }
    else { x--; out.push({ op: 'del', text: a[x] }); }
  }
  while (x > 0 && y > 0) { x--; y--; out.push({ op: 'eq', text: a[x] }); }
  out.reverse();
  // Removals before additions inside one change, so "old then new" reads in order.
  for (let i = 0; i < out.length;) {
    if (out[i].op === 'eq') { i++; continue; }
    let j = i;
    while (j < out.length && out[j].op !== 'eq') j++;
    const run = out.slice(i, j);
    const sorted = [...run.filter((o) => o.op === 'del'), ...run.filter((o) => o.op === 'ins')];
    for (let q = 0; q < sorted.length; q++) out[i + q] = sorted[q];
    i = j;
  }
  return out;
}

/** Diff two token arrays. Returns one op per token: eq (in both), del (only before), ins (only after). */
export function diffTokens(a, b, { maxD = 1200 } = {}) {
  const n = a.length, m = b.length;
  let pre = 0;
  while (pre < n && pre < m && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < n - pre && suf < m - pre && a[n - 1 - suf] === b[m - 1 - suf]) suf++;
  const out = [];
  for (let i = 0; i < pre; i++) out.push({ op: 'eq', text: a[i] });
  for (const o of middle(a.slice(pre, n - suf), b.slice(pre, m - suf), maxD)) out.push(o);
  for (let i = n - suf; i < n; i++) out.push({ op: 'eq', text: a[i] });
  return out;
}

/** One op per line. */
export const diffLines = (before, after, opts) => diffTokens(splitLines(before), splitLines(after), opts);

/**
 * Make a word diff read like an edit a person made. A short unchanged scrap caught between two changes
 * ("and", a space, a comma) is folded into them, so "photos[, and we are very → . We are] sorry" shows as
 * one replacement instead of six fragments. A scrap goes when it is no longer than the change on each side.
 * The result is still an exact diff.
 */
export function tidyWords(ops) {
  // Runs: { eq } or { del, ins } with each change run collapsed to one removal and one addition.
  const runs = [];
  for (const o of ops) {
    const last = runs[runs.length - 1];
    if (o.op === 'eq') { if (last && last.eq != null) last.eq += o.text; else runs.push({ eq: o.text }); }
    else if (last && last.eq == null) last[o.op] += o.text;
    else runs.push({ del: '', ins: '', [o.op]: o.text });
  }
  for (let i = 1; i < runs.length - 1;) {
    const prev = runs[i - 1], cur = runs[i], next = runs[i + 1];
    if (cur.eq != null && prev.eq == null && next.eq == null
      && cur.eq.length <= Math.max(prev.del.length, prev.ins.length)
      && cur.eq.length <= Math.max(next.del.length, next.ins.length)) {
      prev.del += cur.eq + next.del;
      prev.ins += cur.eq + next.ins;
      runs.splice(i, 2);
      if (i > 1) i--;   // the grown change may now swallow the scrap before it
    } else i++;
  }
  const out = [];
  for (const r of runs) {
    if (r.eq != null) { if (r.eq) out.push({ op: 'eq', text: r.eq }); continue; }
    if (r.del) out.push({ op: 'del', text: r.del });
    if (r.ins) out.push({ op: 'ins', text: r.ins });
  }
  return out;
}

/** One op per run of same-kind tokens ("the red kettle" removed is one op, not five), tidied for reading. */
export function diffWords(before, after, { tidy = true, ...opts } = {}) {
  const merged = [];
  for (const o of diffTokens(splitWords(before), splitWords(after), opts)) {
    const last = merged[merged.length - 1];
    if (last && last.op === o.op) last.text += o.text;
    else merged.push({ ...o });
  }
  return tidy ? tidyWords(merged) : merged;
}

/** Rebuild both sides from ops. `sep` is "\n" for line ops, "" for word ops. */
export function sides(ops, sep = '') {
  const before = [], after = [];
  for (const o of ops) {
    if (o.op !== 'ins') before.push(o.text);
    if (o.op !== 'del') after.push(o.text);
  }
  return { before: before.join(sep), after: after.join(sep) };
}

/** Apply ops to `before`, checking every kept or removed token is really there. Throws if the ops do not fit. */
export function patch(before, ops, granularity = 'line') {
  const tokens = granularity === 'line' ? splitLines(before) : null;
  const out = [];
  let i = 0, pos = 0;
  for (const o of ops) {
    if (o.op === 'ins') { out.push(o.text); continue; }
    if (tokens) {
      if (tokens[i] !== o.text) throw new Error(`patch: line ${i + 1} does not match`);
      i++;
    } else {
      if (!before.startsWith(o.text, pos)) throw new Error(`patch: text at ${pos} does not match`);
      pos += o.text.length;
    }
    if (o.op === 'eq') out.push(o.text);
  }
  if (tokens ? i !== tokens.length : pos !== before.length) throw new Error('patch: ops end before the text does');
  return out.join(tokens ? '\n' : '');
}

/**
 * Group line ops into hunks with `context` unchanged lines around each change.
 * Returns blocks in document order:
 *   { type: 'gap',  id, rows }                                  unchanged lines between hunks
 *   { type: 'hunk', id, index, rows, oldStart, oldLines, newStart, newLines, added, removed }
 * Each row: { op, text, oldNo, newNo } (a number is null on the side the line is not on).
 */
export function buildBlocks(ops, context = 3) {
  const rows = [];
  let oldNo = 0, newNo = 0;
  for (const o of ops) {
    rows.push({
      op: o.op, text: o.text,
      oldNo: o.op === 'ins' ? null : ++oldNo,
      newNo: o.op === 'del' ? null : ++newNo,
    });
  }
  const ranges = [];
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].op === 'eq') continue;
    const from = Math.max(0, i - context), to = Math.min(rows.length - 1, i + context);
    const last = ranges[ranges.length - 1];
    if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to);
    else ranges.push([from, to]);
  }
  const blocks = [];
  let cur = 0, index = 0;
  const gap = (from, to) => { if (to > from) blocks.push({ type: 'gap', id: `g${from}`, rows: rows.slice(from, to) }); };
  for (const [from, to] of ranges) {
    gap(cur, from);
    const part = rows.slice(from, to + 1);
    const firstOld = part.find((r) => r.oldNo != null), firstNew = part.find((r) => r.newNo != null);
    const before = rows[from - 1];
    blocks.push({
      type: 'hunk', id: `h${index}`, index: index++, rows: part,
      oldStart: firstOld ? firstOld.oldNo : (before?.oldNo ?? 0),
      newStart: firstNew ? firstNew.newNo : (before?.newNo ?? 0),
      oldLines: part.filter((r) => r.oldNo != null).length,
      newLines: part.filter((r) => r.newNo != null).length,
      added: part.filter((r) => r.op === 'ins').length,
      removed: part.filter((r) => r.op === 'del').length,
    });
    cur = to + 1;
  }
  gap(cur, rows.length);
  return blocks;
}

/** The text that results when hunks in `accepted` (a Set or array of hunk ids) take the new side and the rest keep the old. */
export function resolveBlocks(blocks, accepted = []) {
  const yes = accepted instanceof Set ? accepted : new Set(accepted);
  const out = [];
  for (const b of blocks) {
    const take = b.type === 'hunk' && yes.has(b.id) ? 'del' : 'ins';
    for (const r of b.rows) if (r.op === 'eq' || r.op !== take) out.push(r.text);
  }
  return out.join('\n');
}

/**
 * Inside a hunk, pair each removed line with the added line that replaces it, so a row can show
 * what changed inside the line. Unrelated lines (less than `minShared` of their words in common) stay separate.
 * Returns [{ kind: 'eq'|'del'|'ins', row } | { kind: 'pair', del, ins, words }].
 */
export function pairRows(rows, { minShared = 0.35, words = true } = {}) {
  const out = [];
  for (let i = 0; i < rows.length;) {
    if (rows[i].op === 'eq') { out.push({ kind: 'eq', row: rows[i++] }); continue; }
    const dels = [], inss = [];
    while (i < rows.length && rows[i].op === 'del') dels.push(rows[i++]);
    while (i < rows.length && rows[i].op === 'ins') inss.push(rows[i++]);
    const n = words ? Math.min(dels.length, inss.length) : 0;
    const solo = [];
    for (let j = 0; j < n; j++) {
      const w = diffWords(dels[j].text, inss[j].text);
      const total = w.reduce((s, o) => s + (isWord(o.text) ? o.text.length : 0), 0);
      const shared = w.reduce((s, o) => s + (o.op === 'eq' && isWord(o.text) ? o.text.length * 2 : 0), 0);
      if (total && shared / total >= minShared) out.push({ kind: 'pair', del: dels[j], ins: inss[j], words: w });
      else solo.push(j);
    }
    for (const j of solo) out.push({ kind: 'del', row: dels[j] });
    for (let j = n; j < dels.length; j++) out.push({ kind: 'del', row: dels[j] });
    for (const j of solo) out.push({ kind: 'ins', row: inss[j] });
    for (let j = n; j < inss.length; j++) out.push({ kind: 'ins', row: inss[j] });
  }
  return out;
}

/** Counts for the summary line. `changes` is the number of hunks at the given context. */
export function diffStats(before, after, { context = 3 } = {}) {
  const lineOps = diffLines(before, after);
  let wordsAdded = 0, wordsRemoved = 0;
  // Count words only inside changed lines: cheaper, and immune to a word-level realignment elsewhere.
  const b = [], a = [];
  for (const o of lineOps) {
    if (o.op === 'del') b.push(o.text);
    else if (o.op === 'ins') a.push(o.text);
  }
  for (const o of diffTokens(splitWords(b.join('\n')), splitWords(a.join('\n')))) {
    if (!isWord(o.text)) continue;
    if (o.op === 'ins') wordsAdded++;
    else if (o.op === 'del') wordsRemoved++;
  }
  return {
    changes: buildBlocks(lineOps, context).filter((x) => x.type === 'hunk').length,
    linesAdded: a.length, linesRemoved: b.length, wordsAdded, wordsRemoved,
  };
}

const n = (count, one, many = one + 's') => `${count} ${count === 1 ? one : many}`;

/** "3 changes: 12 words added, 4 removed" */
export function summarize(stats, unit = 'word') {
  const added = unit === 'line' ? stats.linesAdded : stats.wordsAdded;
  const removed = unit === 'line' ? stats.linesRemoved : stats.wordsRemoved;
  if (!stats.changes && !added && !removed) return 'No changes';
  const parts = [];
  if (added) parts.push(`${n(added, unit)} added`);
  if (removed) parts.push(added ? `${removed} removed` : `${n(removed, unit)} removed`);
  if (!parts.length) parts.push('whitespace only');
  return `${n(stats.changes, 'change')}: ${parts.join(', ')}`;
}

/** Short form for a timeline row: "12 words added, 4 removed", "No changes". */
export function summarizeShort(before, after) {
  const s = summarize(diffStats(before, after));
  return s.includes(': ') ? s.slice(s.indexOf(': ') + 2) : s;
}
