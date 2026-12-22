// node --test tests/canvas.test.mjs
// Pure logic of the canvas library: diff, suggestions, versions, record diff, email, split. No DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  splitLines, splitWords, diffTokens, diffLines, diffWords, sides, patch,
  buildBlocks, resolveBlocks, pairRows, diffStats, summarize, summarizeShort,
} from '../canvas/diff.js';
import {
  createDoc, accept, reject, acceptAll, rejectAll, undo, redo, canUndo, canRedo,
  conflicts, overlaps, counts, reviewLabel, segments, paragraphs, rangeOf, get,
} from '../canvas/suggestions.js';
import {
  createHistory, addVersion, restore, compare, step, select, describe, changeSummary, currentVersion, authorLabel,
} from '../canvas/versions.js';
import { flatten, diffRecord, recordSummary, recordHeadline, recordCounts, resolveRecord, labelFor, formatValue } from '../canvas/record.js';
import {
  isValidEmail, parseAddress, parseRecipients, addRecipients, invalidRecipients, sendLabel, editedFields, sendBlocker, formatBytes,
} from '../canvas/email.js';
import {
  clampSplit, splitBounds, splitKey, isStacked, changedSince, setItemStatus, setItemOwner, addItem, progressLabel,
} from '../canvas/split.js';

/* ---------- a small seeded generator, so a failure can be replayed ---------- */

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const WORDS = ['refund', 'order', '#4821', 'Camille', 'Durand', 'kettle', 'cracked', '84,00 €', 'sorry', 'we', 'will', 'the', 'a', 'é', '東京', '👩‍🔧', "don't", 'co-op', '', '  ', '.', ',', '—'];

function randomText(r, lines = 12) {
  const out = [];
  const n = Math.floor(r() * lines);
  for (let i = 0; i < n; i++) {
    const words = [];
    const w = Math.floor(r() * 7);
    for (let j = 0; j < w; j++) words.push(pick(r, WORDS));
    out.push(words.join(pick(r, [' ', ' ', '  ', ''])));
  }
  return out.join('\n');
}

function mutate(r, text) {
  const lines = splitLines(text);
  const edits = Math.floor(r() * 5);
  for (let i = 0; i < edits; i++) {
    const at = Math.floor(r() * (lines.length + 1));
    const kind = r();
    if (kind < 0.35) lines.splice(at, 0, randomText(r, 2).split('\n')[0] ?? '');
    else if (kind < 0.65) lines.splice(at, 1);
    else if (lines[at] != null) lines[at] = lines[at] + ' ' + pick(r, WORDS);
  }
  return lines.join('\n');
}

/* ---------- diff ---------- */

test('splitLines and splitWords lose nothing', () => {
  for (const s of ['', 'a', 'a\n', '\n', 'a\n\nb', 'Bonjour, ça va ? 84,00 € — #4821', '東京 に 行く', '👩‍🔧 fixed it', 'tab\there  two']) {
    assert.equal(splitLines(s).join('\n'), s);
    assert.equal(splitWords(s).join(''), s);
  }
  assert.deepEqual(splitLines(''), []);
  assert.deepEqual(splitLines('a\n'), ['a', '']);
});

test('word tokens keep numbers, contractions and hyphenated words whole', () => {
  assert.deepEqual(splitWords("We'll refund 84,00 € to co-op."), ["We'll", ' ', 'refund', ' ', '84,00', ' ', '€', ' ', 'to', ' ', 'co-op', '.']);
  assert.deepEqual(splitWords('l’été à Zürich'), ['l’été', ' ', 'à', ' ', 'Zürich']);
  assert.deepEqual(splitWords('#4821!'), ['#', '4821', '!']);
});

test('line diff of a small edit', () => {
  const ops = diffLines('a\nb\nc', 'a\nB\nc\nd');
  assert.deepEqual(ops.map((o) => o.op + ':' + o.text), ['eq:a', 'del:b', 'ins:B', 'eq:c', 'ins:d']);
});

test('diff is minimal on a classic case', () => {
  const ops = diffTokens([...'ABCABBA'], [...'CBABAC']);
  assert.equal(ops.filter((o) => o.op !== 'eq').length, 5); // Myers' example: edit distance 5
});

test('property: applying the line diff to before yields after (500 generated pairs)', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const r = rng(seed);
    const before = randomText(r);
    const after = r() < 0.15 ? randomText(r) : mutate(r, before);
    const ops = diffLines(before, after);
    assert.equal(patch(before, ops, 'line'), after, `seed ${seed}`);
    assert.deepEqual(sides(ops, '\n'), { before, after }, `seed ${seed}`);
  }
});

test('property: applying the word diff to before yields after (500 generated pairs)', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const r = rng(seed * 7919);
    const before = randomText(r, 6);
    const after = r() < 0.2 ? randomText(r, 6) : mutate(r, before);
    const ops = diffWords(before, after);
    assert.equal(patch(before, ops, 'word'), after, `seed ${seed}`);
    assert.deepEqual(sides(ops), { before, after }, `seed ${seed}`);
    for (let i = 1; i < ops.length; i++) assert.notEqual(ops[i].op, ops[i - 1].op, 'adjacent ops are merged');
  }
});

test('patch refuses ops that do not fit the text', () => {
  assert.throws(() => patch('a\nb', diffLines('a\nX', 'a\nY')));
  assert.throws(() => patch('a\nb\nc', diffLines('a\nb', 'a')));
});

test('word diff on unicode and punctuation', () => {
  const ops = diffWords('Votre remboursement de 84,00 € arrivera sous 5 jours.', 'Votre remboursement de 48,00 € arrivera sous 3 à 5 jours ouvrés !');
  assert.equal(sides(ops).after, 'Votre remboursement de 48,00 € arrivera sous 3 à 5 jours ouvrés !');
  assert.ok(ops.some((o) => o.op === 'del' && o.text === '84,00'));
  assert.ok(ops.some((o) => o.op === 'ins' && o.text === '48,00'));
  const cjk = diffWords('東京 駅 で', '京都 駅 で');
  assert.deepEqual(cjk.filter((o) => o.op !== 'eq').map((o) => o.op + o.text), ['del東京', 'ins京都']);
  const emoji = diffWords('fixed 👩‍🔧 today', 'fixed 👨‍🔧 today');
  assert.equal(sides(emoji).before, 'fixed 👩‍🔧 today');
  assert.equal(sides(emoji).after, 'fixed 👨‍🔧 today');
  const punct = diffWords('Hello, Camille.', 'Hello Camille!');
  assert.deepEqual(punct.filter((o) => o.op !== 'eq').map((o) => o.op + o.text), ['del,', 'del.', 'ins!']);
});

test('hunks carry context, line numbers and merge when close', () => {
  const before = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`);
  const after = [...before];
  after[4] = 'LINE 5';       // change near the top
  after[7] = 'LINE 8';       // close enough to merge with the first at context 3
  after.splice(24, 1);       // far away: its own hunk
  const blocks = buildBlocks(diffLines(before.join('\n'), after.join('\n')), 3);
  assert.deepEqual(blocks.map((b) => b.type), ['gap', 'hunk', 'gap', 'hunk', 'gap']);
  const [g0, h0, g1, h1, g2] = blocks;
  assert.equal(g0.rows.length, 1);
  assert.equal(h0.oldStart, 2); assert.equal(h0.newStart, 2);
  assert.equal(h0.oldLines, 10); assert.equal(h0.newLines, 10);
  assert.equal(h0.added, 2); assert.equal(h0.removed, 2);
  assert.equal(h0.rows[0].op, 'eq'); assert.equal(h0.rows[0].oldNo, 2);
  assert.equal(g1.rows.length, 10);
  assert.equal(h1.oldStart, 22); assert.equal(h1.oldLines, 7); assert.equal(h1.newLines, 6);
  assert.equal(h1.rows.find((r) => r.op === 'del').oldNo, 25);
  assert.equal(h1.rows.find((r) => r.op === 'del').newNo, null);
  assert.equal(g2.rows.length, 2);
  assert.equal(buildBlocks(diffLines(before.join('\n'), after.join('\n')), 0).filter((b) => b.type === 'hunk').length, 3);
});

test('no changes gives one gap and no hunk; empty inputs give nothing', () => {
  assert.deepEqual(buildBlocks(diffLines('a\nb', 'a\nb')).map((b) => b.type), ['gap']);
  assert.deepEqual(buildBlocks(diffLines('', '')), []);
  const only = buildBlocks(diffLines('', 'new'));
  assert.equal(only.length, 1); assert.equal(only[0].oldLines, 0); assert.equal(only[0].newStart, 1);
});

test('property: resolving hunks gives before, after, or a mix that only differs inside the chosen hunks', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const r = rng(seed * 31);
    const before = randomText(r, 30), after = mutate(r, mutate(r, before));
    const blocks = buildBlocks(diffLines(before, after), Math.floor(r() * 4));
    const ids = blocks.filter((b) => b.type === 'hunk').map((b) => b.id);
    assert.equal(resolveBlocks(blocks, []), before, `seed ${seed}`);
    assert.equal(resolveBlocks(blocks, ids), after, `seed ${seed}`);
    const some = new Set(ids.filter(() => r() < 0.5));
    const mixed = resolveBlocks(blocks, some);
    // Accepting the rest on top of the mix lands on `after`.
    const rest = buildBlocks(diffLines(mixed, after), 0);
    assert.equal(resolveBlocks(rest, rest.filter((b) => b.type === 'hunk').map((b) => b.id)), after, `seed ${seed}`);
  }
});

test('pairRows pairs a rewritten line and keeps unrelated lines apart', () => {
  const rows = buildBlocks(diffLines('We will refund you in 5 days.\nkeep\nGoodbye', 'We will refund you within 3 days.\nkeep\n#4821 shipped Tuesday'), 3)[0].rows;
  const paired = pairRows(rows);
  assert.deepEqual(paired.map((p) => p.kind), ['pair', 'eq', 'del', 'ins']);
  assert.ok(paired[0].words.some((o) => o.op === 'ins' && o.text.includes('within')));
  assert.deepEqual(pairRows(rows, { words: false }).map((p) => p.kind), ['del', 'ins', 'eq', 'del', 'ins']);
});

test('stats and summary', () => {
  const s = diffStats('one two three\nsame\nfour', 'one two 3 extra\nsame\nfour');
  assert.deepEqual(s, { changes: 1, linesAdded: 1, linesRemoved: 1, wordsAdded: 2, wordsRemoved: 1 });
  assert.equal(summarize(s), '1 change: 2 words added, 1 removed');
  assert.equal(summarize(diffStats('a', 'a')), 'No changes');
  assert.equal(summarize(diffStats('a b', 'a')), '1 change: 1 word removed');
  assert.equal(summarize(diffStats('a\nb', 'a\nb\nc\nd'), 'line'), '1 change: 2 lines added');
  assert.equal(summarize(diffStats('a  b', 'a b')), '1 change: whitespace only');
  assert.equal(summarizeShort('a', 'a b c'), '2 words added');
});

test('huge and unrelated inputs stay bounded and correct', () => {
  const r = rng(42);
  const a = Array.from({ length: 6000 }, (_, i) => `row ${i} ${Math.floor(r() * 1e6)}`);
  const b = Array.from({ length: 6000 }, (_, i) => `other ${i} ${Math.floor(r() * 1e6)}`);
  const t0 = Date.now();
  const ops = diffLines(a.join('\n'), b.join('\n'));
  assert.ok(Date.now() - t0 < 3000, 'gives up aligning instead of running for ever');
  assert.equal(patch(a.join('\n'), ops, 'line'), b.join('\n'));
  // A big file with a few edits is still aligned exactly.
  const c = [...a]; c[10] = 'changed'; c.splice(3000, 2); c.push('tail');
  const ops2 = diffLines(a.join('\n'), c.join('\n'));
  assert.equal(ops2.filter((o) => o.op !== 'eq').length, 5);
  assert.equal(patch(a.join('\n'), ops2, 'line'), c.join('\n'));
});

/* ---------- suggestions ---------- */

const EMAIL = 'Hello Camille,\n\nWe are very sorry that your kettle arrived cracked. We will refund 84,00 € in 5 days.\n\nBest regards,\nThe refund desk';
const at = (needle, replacement, extra = {}) => ({ range: rangeOf(EMAIL, needle), replacement, ...extra });
const three = () => createDoc(EMAIL, [
  { id: 'tone', ...at('very sorry', 'sorry', { reason: 'You asked for a plainer tone' }) },
  { id: 'days', ...at('in 5 days', 'within 5 working days', { reason: 'Policy says working days', tier: 'costly' }) },
  { id: 'sign', ...at('The refund desk', 'Inès, refund desk', { reason: 'Signed by a person' }) },
]);

test('accept applies the replacement and moves the ranges after it', () => {
  let d = three();
  assert.deepEqual(counts(d), { total: 3, pending: 3, accepted: 0, rejected: 0 });
  assert.equal(reviewLabel(d), '3 of 3 to review');
  d = accept(d, 'tone');
  assert.ok(d.text.includes('We are sorry that'));
  for (const id of ['days', 'sign']) {
    const s = get(d, id);
    assert.equal(d.text.slice(s.range.start, s.range.end), s.original, `${id} still points at its words`);
  }
  const tone = get(d, 'tone');
  assert.equal(d.text.slice(tone.range.start, tone.range.end), 'sorry');
  assert.equal(reviewLabel(d), '2 of 3 to review');
  d = accept(d, 'sign'); d = accept(d, 'days');
  assert.equal(d.text, 'Hello Camille,\n\nWe are sorry that your kettle arrived cracked. We will refund 84,00 € within 5 working days.\n\nBest regards,\nInès, refund desk');
  assert.equal(reviewLabel(d), 'All 3 reviewed');
});

test('reject leaves the text alone; a resolved suggestion cannot be resolved again', () => {
  let d = reject(three(), 'days');
  assert.equal(d.text, EMAIL);
  assert.equal(get(d, 'days').status, 'rejected');
  assert.equal(accept(d, 'days'), d);
  assert.equal(reject(d, 'days'), d);
  assert.equal(accept(d, 'nope'), d);
});

test('"Edit instead": accept with the user\'s own words', () => {
  const d = accept(three(), 'days', 'by Friday');
  assert.ok(d.text.includes('refund 84,00 € by Friday.'));
  assert.equal(get(d, 'days').edited, true);
  assert.equal(get(d, 'days').applied, 'by Friday');
  assert.equal(get(accept(three(), 'tone'), 'tone').edited, false);
});

test('insertions and deletions rebase too', () => {
  let d = createDoc('abcdef', [
    { id: 'ins', range: { start: 3, end: 3 }, replacement: 'XY' },
    { id: 'del', range: [4, 6], replacement: '' },
    { id: 'head', range: { start: 0, end: 1 }, replacement: 'AAA' },
  ]);
  d = accept(d, 'head');
  assert.equal(d.text, 'AAAbcdef');
  d = accept(d, 'del');
  assert.equal(d.text, 'AAAbcd');
  d = accept(d, 'ins');
  assert.equal(d.text, 'AAAbcXYd');
});

test('property: accepting all non-conflicting suggestions in any order yields the same text', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const r = rng(seed * 104729);
    const text = randomText(r, 8) + ' the end';
    // Build suggestions over disjoint ranges (touching allowed, insertions at distinct points).
    const cuts = new Set([0, text.length]);
    const n = 2 + Math.floor(r() * 7);
    while (cuts.size < Math.min(n * 2, text.length + 1)) cuts.add(Math.floor(r() * (text.length + 1)));
    const pts = [...cuts].sort((a, b) => a - b);
    const sugg = [];
    const usedPoints = new Set();
    for (let i = 0; i + 1 < pts.length; i++) {
      const kind = r();
      if (kind < 0.25) continue;                                   // leave this stretch alone
      if (kind < 0.45) {                                           // pure insertion at the start of the stretch
        if (usedPoints.has(pts[i])) continue;
        usedPoints.add(pts[i]);
        sugg.push({ id: `s${i}`, range: { start: pts[i], end: pts[i] }, replacement: pick(r, WORDS) + '+' });
      } else {                                                     // replacement or deletion of the stretch
        sugg.push({ id: `s${i}`, range: { start: pts[i], end: pts[i + 1] }, replacement: r() < 0.3 ? '' : pick(r, WORDS) });
      }
    }
    const doc = createDoc(text, sugg);
    assert.equal(conflicts(doc).size, 0, `seed ${seed}: generator made a conflict`);
    const expected = acceptAll(doc).text;
    for (let round = 0; round < 4; round++) {
      const order = sugg.map((s) => s.id).sort(() => r() - 0.5);
      let d = doc;
      for (const id of order) d = accept(d, id);
      assert.equal(d.text, expected, `seed ${seed}, order ${order.join(',')}`);
      assert.equal(counts(d).pending, 0);
    }
    // Reference: apply from the end of the text backwards, where no rebasing is needed.
    let ref = text;
    for (const s of [...doc.suggestions].sort((a, b) => b.range.start - a.range.start || b.range.end - a.range.end)) {
      ref = ref.slice(0, s.range.start) + s.replacement + ref.slice(s.range.end);
    }
    assert.equal(expected, ref, `seed ${seed}`);
  }
});

test('conflict detection', () => {
  assert.equal(overlaps({ start: 0, end: 5 }, { start: 5, end: 9 }), false, 'touching is fine');
  assert.equal(overlaps({ start: 0, end: 6 }, { start: 5, end: 9 }), true);
  assert.equal(overlaps({ start: 3, end: 3 }, { start: 3, end: 3 }), true, 'two insertions at one point');
  assert.equal(overlaps({ start: 3, end: 3 }, { start: 3, end: 6 }), false, 'insertion at the edge');
  assert.equal(overlaps({ start: 4, end: 4 }, { start: 3, end: 6 }), true, 'insertion inside a replaced stretch');
  const d = createDoc(EMAIL, [
    { id: 'a', ...at('refund 84,00 €', 'refund the full 84,00 €') },
    { id: 'b', ...at('84,00 € in 5 days', '84,00 € today', { tier: 'costly' }) },
    { id: 'c', ...at('Best regards', 'Kind regards') },
  ]);
  const map = conflicts(d);
  assert.deepEqual([...map.keys()].sort(), ['a', 'b']);
  assert.deepEqual(map.get('a'), ['b']);
  // Accept-all takes only what needs no choice.
  const all = acceptAll(d);
  assert.equal(get(all, 'c').status, 'accepted');
  assert.equal(get(all, 'a').status, 'pending'); assert.equal(get(all, 'b').status, 'pending');
  // Accepting one side closes the other and says why.
  const chosen = accept(all, 'a');
  assert.equal(get(chosen, 'b').status, 'rejected');
  assert.equal(get(chosen, 'b').supersededBy, 'a');
  assert.equal(conflicts(chosen).size, 0);
  assert.ok(chosen.text.includes('refund the full 84,00 € in 5 days'));
});

test('accept-all can leave a tier for one-by-one review; reject-all closes everything', () => {
  const d = acceptAll(three(), { skipTiers: ['costly'] });
  assert.equal(get(d, 'days').status, 'pending');
  assert.deepEqual(counts(d), { total: 3, pending: 1, accepted: 2, rejected: 0 });
  assert.deepEqual(d.last, { type: 'accept', ids: ['tone', 'sign'] });
  const none = rejectAll(three());
  assert.equal(none.text, EMAIL);
  assert.equal(counts(none).rejected, 3);
  assert.equal(rejectAll(none), none);
  assert.equal(acceptAll(none), none);
});

test('undo and redo walk the exact states, and a new action clears redo', () => {
  const s0 = three();
  const s1 = accept(s0, 'tone');
  const s2 = reject(s1, 'days');
  const s3 = acceptAll(s2);
  assert.equal(canUndo(s0), false); assert.equal(undo(s0), s0); assert.equal(redo(s0), s0);
  let d = undo(s3);
  assert.equal(d.text, s2.text); assert.deepEqual(d.suggestions, s2.suggestions);
  d = undo(d);
  assert.equal(d.text, s1.text); assert.deepEqual(d.suggestions, s1.suggestions);
  assert.equal(canRedo(d), true);
  d = redo(d);
  assert.deepEqual(d.suggestions, s2.suggestions);
  d = redo(d);
  assert.equal(d.text, s3.text); assert.deepEqual(d.suggestions, s3.suggestions);
  assert.equal(canRedo(d), false);
  d = undo(undo(undo(d)));
  assert.equal(d.text, EMAIL); assert.equal(counts(d).pending, 3); assert.equal(canUndo(d), false);
  d = redo(d);                 // tone accepted again
  d = reject(d, 'sign');       // a new action
  assert.equal(canRedo(d), false);
  assert.equal(undo(d).text, s1.text);
});

test('property: undoing everything returns the original text, redoing everything the final one', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const r = rng(seed * 13);
    let d = three();
    const steps = [];
    for (const id of ['tone', 'days', 'sign'].sort(() => r() - 0.5)) {
      d = r() < 0.6 ? accept(d, id) : reject(d, id);
      steps.push(d.text);
    }
    const final = d.text;
    while (canUndo(d)) d = undo(d);
    assert.equal(d.text, EMAIL);
    assert.equal(counts(d).pending, 3);
    while (canRedo(d)) d = redo(d);
    assert.equal(d.text, final);
  }
});

test('segments and paragraphs for rendering', () => {
  let d = three();
  const segs = segments(d);
  assert.equal(segs.filter((s) => s.type === 'suggestion').length, 3);
  assert.equal(segs.map((s) => (s.type === 'text' ? s.text : s.del)).join(''), EMAIL, 'old side reads as the original');
  assert.equal(segs.map((s) => (s.type === 'text' ? s.text : s.ins)).join(''), acceptAll(d).text, 'new side reads as accept-all');
  assert.equal(paragraphs(d).length, 3);
  d = reject(accept(d, 'tone'), 'days');
  const types = segments(d).map((s) => s.type);
  assert.deepEqual(types, ['text', 'applied', 'text', 'suggestion']);
  assert.equal(segments(d).map((s) => (s.type === 'suggestion' ? s.del : s.text)).join(''), d.text);
  // Overlapping pending suggestions never duplicate text.
  const c = createDoc('abcdefgh', [{ id: 'x', range: [1, 5], replacement: 'X' }, { id: 'y', range: [3, 7], replacement: 'Y' }]);
  assert.equal(segments(c).map((s) => (s.type === 'text' ? s.text : s.del)).join(''), 'abcdefgh');
});

test('out-of-range and reversed ranges are clamped', () => {
  const d = createDoc('abc', [{ id: 'a', range: { start: 9, end: 2 }, replacement: 'Z' }, { id: 'b', range: { start: -4, end: 1 }, replacement: 'Q' }]);
  assert.deepEqual(get(d, 'a').range, { start: 2, end: 3 });
  assert.deepEqual(get(d, 'b').range, { start: 0, end: 1 });
  assert.equal(acceptAll(d).text, 'QbZ');
  assert.equal(rangeOf('abc', 'zz'), null);
});

/* ---------- versions ---------- */

const history = () => createHistory([
  { text: 'Hello Camille,\nWe will refund 84,00 €.', author: 'Refund agent', at: 1000 },
  { text: 'Hello Camille,\nWe will refund 84,00 € within 5 working days.', author: 'Refund agent', at: 2000, label: 'Added the delay' },
  { text: 'Hello Camille,\nWe are sorry. We will refund 84,00 € within 5 working days.', author: 'you', at: 3000 },
]);

test('versions: add, describe, step', () => {
  let h = history();
  assert.equal(h.versions.length, 3);
  assert.equal(h.current, 'v3');
  assert.equal(describe(h), 'v3 of 3 · edited by you');
  assert.equal(describe(h, 'v1'), 'v1 of 3 · written by Refund agent');
  assert.equal(authorLabel(h.versions[1]), 'edited by Refund agent');
  assert.equal(addVersion(h, { text: currentVersion(h).text }), h, 'identical text is not a new version');
  h = step(h, -1);
  assert.equal(h.current, 'v2');
  assert.equal(step(step(h, -1), -1).current, 'v1', 'stops at the first');
  assert.equal(step(select(h, 'v3'), 1).current, 'v3', 'stops at the last');
  assert.equal(select(h, 'nope'), h);
  assert.equal(describe(createHistory()), 'No versions');
});

test('versions: restore is non-destructive', () => {
  const h = history();
  const r = restore(h, 'v1', { at: 4000 });
  assert.equal(r.versions.length, 4);
  assert.deepEqual(r.versions.slice(0, 3), h.versions, 'nothing was removed or rewritten');
  const v4 = currentVersion(r);
  assert.equal(v4.text, h.versions[0].text);
  assert.equal(v4.label, 'Restored v1'); assert.equal(v4.restoredFrom, 'v1'); assert.equal(v4.at, 4000);
  assert.equal(describe(r), 'v4 of 4 · restored by you');
  assert.equal(restore(h, 'nope'), h);
  // Restoring the version that is already current still records the act.
  assert.equal(restore(h, 'v3').versions.length, 4);
});

test('versions: compare any two, in either order, and summarise each step', () => {
  const h = history();
  const c = compare(h, 'v3', 'v1');
  assert.equal(c.from.id, 'v1'); assert.equal(c.to.id, 'v3');
  assert.equal(c.before, h.versions[0].text); assert.equal(c.after, h.versions[2].text);
  assert.equal(patch(c.before, c.ops, 'line'), c.after);
  assert.equal(c.summary, '1 change: 7 words added');
  assert.equal(compare(h, 'v1', 'zz'), null);
  assert.equal(changeSummary(h, 'v1'), 'First draft');
  assert.equal(changeSummary(h, 'v2'), '4 words added');
  assert.equal(changeSummary(h, 'v3'), '3 words added');
  assert.equal(compare(h, 'v2', 'v2').summary, 'No changes');
});

/* ---------- record diff ---------- */

test('flatten: nested objects get dotted paths, lists of values stay whole', () => {
  assert.deepEqual(flatten({
    name: 'Camille Durand',
    address: { city: 'Lyon', geo: { lat: 45.76 } },
    tags: ['vip', 'damaged'],
    orders: [{ id: 4821, total: 84 }, { id: 4500, total: 12 }],
    empty: {}, none: null,
  }), {
    name: 'Camille Durand', 'address.city': 'Lyon', 'address.geo.lat': 45.76, tags: ['vip', 'damaged'],
    'orders.0.id': 4821, 'orders.0.total': 84, 'orders.1.id': 4500, 'orders.1.total': 12, empty: {}, none: null,
  });
  assert.deepEqual(flatten(null), {});
  assert.equal(labelFor('address.postalCode'), 'Address · Postal code');
  assert.equal(labelFor('orders.0.total_amount'), 'Orders · #1 · Total amount');
  assert.equal(labelFor('x.y', { 'x.y': 'Custom' }), 'Custom');
  assert.equal(formatValue(['a', 2, true]), 'a, 2, Yes');
  assert.equal(formatValue(null), '');
});

test('diffRecord: changed, added, removed, unchanged, long values', () => {
  const before = {
    name: 'Camille Durand', email: 'camille.durand@example.com', status: 'Open',
    address: { city: 'Lyon', postalCode: '69003' }, phone: '+33 6 12 34 56 78',
    notes: 'Kettle arrived cracked.\nCustomer sent two photos.', vip: false,
  };
  const after = {
    name: 'Camille Durand', email: 'camille.durand@example.com', status: 'Refunded',
    address: { city: 'Lyon', postalCode: '69007' },
    notes: 'Kettle arrived cracked.\nCustomer sent two photos.\nRefunded 84,00 € on order #4821.', vip: true,
    refund: { amount: 84, currency: 'EUR' },
  };
  const fields = diffRecord(before, after);
  const by = Object.fromEntries(fields.map((f) => [f.path, f]));
  assert.equal(by.status.kind, 'changed'); assert.equal(by.status.beforeText, 'Open'); assert.equal(by.status.afterText, 'Refunded');
  assert.equal(by['address.postalCode'].kind, 'changed');
  assert.equal(by['address.city'].kind, 'unchanged');
  assert.equal(by.phone.kind, 'removed');
  assert.equal(by['refund.amount'].kind, 'added'); assert.equal(by['refund.amount'].afterText, '84');
  assert.equal(by.vip.afterText, 'Yes');
  assert.equal(by.notes.long, true);
  assert.ok(by.notes.words.some((o) => o.op === 'ins' && o.text.includes('Refunded')));
  assert.equal(by.status.words, undefined);
  assert.deepEqual(recordCounts(fields), { changed: 4, added: 2, removed: 1, unchanged: 3 });
  // The first number is the number of rows listed (changed, added and removed), whatever was decided since.
  assert.equal(recordSummary(fields), '7 fields: 4 changed, 2 added, 1 removed');
  assert.equal(recordSummary(fields.filter((f) => f.kind === 'added')), '2 fields added');
  assert.equal(recordHeadline(fields, { agent: 'Refund agent' }), 'Refund agent changed 7 fields: 4 changed, 2 added, 1 removed · 3 unchanged');
  assert.equal(recordHeadline(fields, { agent: 'Refund agent', decided: { reverted: 2 } }), 'Refund agent changed 7 fields: 4 changed, 2 added, 1 removed · 2 reverted · 3 unchanged');
  assert.equal(recordHeadline(fields.filter((f) => f.path === 'status'), { proposed: true, decided: { accepted: 1, rejected: 0 } }), 'The agent proposes to change 1 field · 1 accepted');
  assert.equal(recordHeadline(diffRecord(before, before)), 'No fields changed · 8 unchanged');
  assert.equal(recordSummary(diffRecord(before, before)), 'No fields changed');
  assert.deepEqual(fields.map((f) => f.path).slice(0, 3), ['name', 'email', 'status'], 'order of the record is kept');
  // Per-field decisions: keep only the status change.
  assert.deepEqual(resolveRecord(fields, ['status']), { ...flatten(before), status: 'Refunded' });
  assert.deepEqual(resolveRecord(fields, fields.map((f) => f.path)), flatten(after));
  assert.deepEqual(resolveRecord(fields, []), flatten(before));
});

test('diffRecord tells 1 from "1" and treats equal lists as unchanged', () => {
  const f = diffRecord({ n: 1, tags: ['a', 'b'] }, { n: '1', tags: ['a', 'b'] });
  assert.equal(f[0].kind, 'changed');
  assert.equal(f[1].kind, 'unchanged');
});

/* ---------- email ---------- */

test('email address validation', () => {
  for (const ok of ['camille.durand@example.com', 'a@b.co', 'first+tag@sub.example.org', 'o\'brien@example.ie', 'x_y-z@exa-mple.fr', 'ines@société.fr']) {
    assert.equal(isValidEmail(ok), true, ok);
  }
  for (const bad of ['', ' ', 'camille', 'camille@', '@example.com', 'camille@example', 'camille durand@example.com', 'a@@b.com', 'a@b@c.com',
    '.a@b.com', 'a.@b.com', 'a..b@c.com', 'a@-b.com', 'a@b-.com', 'a@b..com', 'a@b.c', 'a@b.com.', 'a@b,com', 'x'.repeat(65) + '@b.com', null, undefined]) {
    assert.equal(isValidEmail(bad), false, String(bad));
  }
  assert.equal(isValidEmail('  camille.durand@example.com '), true, 'surrounding spaces are trimmed');
});

test('recipients: parse, add without duplicates, find invalid ones', () => {
  assert.deepEqual(parseAddress('Camille Durand <camille.durand@example.com>'), { name: 'Camille Durand', address: 'camille.durand@example.com' });
  assert.deepEqual(parseAddress('"Durand, Camille" <c@example.com>'), { name: 'Durand, Camille', address: 'c@example.com' });
  assert.deepEqual(parseAddress(' a@b.co '), { name: '', address: 'a@b.co' });
  assert.deepEqual(parseRecipients('a@x.com; Bo <b@y.org>, c@z.net\n"Durand, Camille" <c@example.com>'), ['a@x.com', 'Bo <b@y.org>', 'c@z.net', '"Durand, Camille" <c@example.com>']);
  assert.deepEqual(parseRecipients('a@x.com b@y.org'), ['a@x.com', 'b@y.org']);
  assert.deepEqual(parseRecipients('Camille Durand'), ['Camille Durand'], 'a name with a space stays one (invalid) entry');
  assert.deepEqual(parseRecipients(' , ;'), []);
  assert.deepEqual(addRecipients(['a@x.com'], 'A@X.com, b@y.org'), ['a@x.com', 'b@y.org']);
  assert.deepEqual(invalidRecipients(['a@x.com', 'camille@'], ['Bo <b@y.org>', 'nope']), ['camille@', 'nope']);
});

test('send label names the real recipients; blockers explain themselves', () => {
  assert.equal(sendLabel(['camille.durand@example.com']), 'Send to 1 person: camille.durand@example.com');
  assert.equal(sendLabel(['Camille <c@example.com>'], ['finance@example.com']), 'Send to 2 people: c@example.com, finance@example.com');
  assert.equal(sendLabel(['a@x.co', 'b@x.co', 'c@x.co'], ['d@x.co', 'e@x.co']), 'Send to 5 people: a@x.co, b@x.co, c@x.co and 2 more');
  assert.equal(sendLabel([], []), 'No recipient yet');
  assert.equal(sendBlocker({ to: [], body: 'x' }), 'Add a recipient to send');
  assert.equal(sendBlocker({ to: ['camille@'], body: 'x' }), 'Fix 1 address before sending: camille@');
  assert.equal(sendBlocker({ to: ['a@'], cc: ['b'], body: 'x' }), 'Fix 2 addresses before sending');
  assert.equal(sendBlocker({ to: ['a@b.co'], body: '  ' }), 'The message is empty');
  assert.equal(sendBlocker({ to: ['a@b.co'], body: 'Hello' }), '');
});

test('edited fields: what differs from the agent\'s draft', () => {
  const agent = { to: ['camille.durand@example.com'], cc: [], subject: 'Your refund for order #4821', body: 'Hello' };
  assert.deepEqual(editedFields(agent, { ...agent }), []);
  assert.deepEqual(editedFields(agent, { ...agent, to: ['Camille.Durand@example.com'] }), [], 'case of an address is not an edit');
  assert.deepEqual(editedFields(agent, { ...agent, subject: 'Refund', cc: ['finance@example.com'] }), ['cc', 'subject']);
  assert.deepEqual(editedFields(agent, { ...agent, body: 'Hello ' }), ['body']);
  assert.deepEqual(editedFields({}, {}), []);
  assert.equal(formatBytes(1536), '1.5 KB'); assert.equal(formatBytes(240000), '234 KB'); assert.equal(formatBytes(3 * 1024 * 1024), '3.0 MB');
  assert.equal(formatBytes(undefined), ''); assert.equal(formatBytes(12), '12 B');
});

/* ---------- split ---------- */

test('split size clamping', () => {
  const opts = { minA: 280, minB: 360 };
  assert.equal(clampSplit(0.4, 1000, opts), 0.4);
  assert.equal(clampSplit(0.05, 1000, opts), 0.28, 'conversation never under 280px');
  assert.equal(clampSplit(0.95, 1000, opts), 0.64, 'artifact never under 360px');
  assert.equal(clampSplit(NaN, 1000, opts), 0.4);
  assert.equal(clampSplit(0.5, 0, opts), 0.5, 'unknown width: only keep it inside 0..1');
  assert.equal(clampSplit(7, 0, opts), 1);
  assert.equal(clampSplit(0.9, 500, opts), 280 / 640, 'minimums do not fit: share in proportion');
  assert.deepEqual(splitBounds(1000, opts), { min: 28, max: 64 });
  assert.equal(isStacked(639, opts), true); assert.equal(isStacked(640, opts), false); assert.equal(isStacked(0, opts), false);
  for (let seed = 1; seed <= 200; seed++) {
    const r = rng(seed);
    const total = 640 + Math.floor(r() * 2000);
    const f = clampSplit(r() * 3 - 1, total, opts);
    assert.ok(f * total >= 280 - 1e-6 && (1 - f) * total >= 360 - 1e-6, `seed ${seed}`);
  }
});

test('separator keys', () => {
  const opts = { minA: 280, minB: 360 };
  assert.ok(Math.abs(splitKey(0.4, 'ArrowRight', 1000, opts) - 0.42) < 1e-9);
  assert.ok(Math.abs(splitKey(0.4, 'ArrowLeft', 1000, opts, { shift: true }) - 0.3) < 1e-9);
  assert.ok(Math.abs(splitKey(0.4, 'ArrowLeft', 1000, opts, { rtl: true }) - 0.42) < 1e-9);
  assert.equal(splitKey(0.4, 'Home', 1000, opts), 0.28);
  assert.equal(splitKey(0.4, 'End', 1000, opts), 0.64);
  assert.equal(splitKey(0.6, 'Enter', 1000, opts, { initial: 0.45 }), 0.45);
  assert.equal(splitKey(0.29, 'ArrowLeft', 1000, opts), 0.28, 'stops at the minimum');
  assert.equal(splitKey(0.4, 'a', 1000, opts), null);
});

test('checklist: changed-while-away markers, status, owner, add', () => {
  const items = [
    { id: 'a', label: 'Check the photos', owner: 'agent', status: 'done', changedBy: 'Refund agent', changedAt: 500 },
    { id: 'b', label: 'Approve the refund', owner: 'you', status: 'todo', changedBy: 'you', changedAt: 900 },
    { id: 'c', label: 'Email Camille', owner: 'agent', status: 'doing', changedBy: 'Refund agent', changedAt: 950 },
  ];
  assert.deepEqual(changedSince(items, 600), ['c'], 'only what the agent changed after the user last looked');
  assert.deepEqual(changedSince(items, 100), ['a', 'c']);
  assert.deepEqual(changedSince(items, 100, new Set(['a'])), ['c'], 'a marker clears once seen');
  assert.deepEqual(changedSince(items, 0), [], 'no last-seen time: nothing to flag');
  const done = setItemStatus(items, 'b', 'done', { at: 1000 });
  assert.equal(done[1].status, 'done'); assert.equal(done[1].changedAt, 1000); assert.equal(items[1].status, 'todo');
  const given = setItemOwner(items, 'b', 'agent', { at: 1000 });
  assert.equal(given[1].owner, 'agent'); assert.equal(given[1].changedBy, 'you');
  const more = addItem(items, '  Close ticket #9912 ');
  assert.equal(more.length, 4); assert.equal(more[3].label, 'Close ticket #9912'); assert.equal(more[3].id, 'item-4'); assert.equal(more[3].owner, 'you');
  assert.equal(addItem(items, '   '), items);
  assert.equal(progressLabel(items, 'Refund agent'), '1 of 3 done · 1 with Refund agent');
  assert.equal(progressLabel([{ status: 'blocked', owner: 'you' }]), '0 of 1 done · 1 blocked');
  assert.equal(progressLabel([]), 'Nothing on the list yet');
});
