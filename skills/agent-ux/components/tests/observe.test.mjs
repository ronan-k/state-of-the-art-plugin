// Pure logic of the observe library. Run: node --test tests/observe.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  plural, pct, fmtMs, fmtMsAxis, fmtCost, fmtTokens, niceStep, niceTicks, percentile, histogram, logHistogram, summarize,
  sortRows, matchesRun, filterRuns, statusCounts, nextSort, costBuckets, scorecard, changeSummary, countOf,
  toolHealth, sparkPoints, ledgerLines, changeDirection, evidenceText, argChanges, filterAudit,
  csvEscape, toCsv, AUDIT_CSV_COLUMNS, feedbackGroups, startOfWeek, DAY_MS,
} from '../observe/_util.js';
import {
  traceBounds, buildRows, timeToX, xToTime, spanBox, clampWindow, zoomWindow, panWindow, isFullWindow,
  timeTicks, assignLanes, unionMs, traceTotals, rollup, treeKey, waitGaps, waitsDominate, compressTime, gapLength, compressedTicks,
} from '../observe/trace-layout.js';
import { tokenize, diffWords, diffStats, sides } from '../observe/diff.js';
import { hashString, stableStringify, chain, append, verifyChain, hashEntry, shortHash, GENESIS } from '../observe/hash-chain.js';
import { traceFromRun } from '../observe/trace-from-run.js';
import { mulberry32, makeRng, makeDataset, makeEvalSuite, featuredEvents, featuredTrace, SAMPLE_NOW, TOOLS } from '../observe/sample-data.js';
import { SERIES, resolveSeries, contrast, oklabDistance } from '../observe/_palette.js';

const at = (d, h = 12, m = 0) => new Date(2026, 11, d, h, m).getTime();

/* ---------- formatters ---------- */

test('durations read in the unit a person would use', () => {
  assert.equal(fmtMs(840), '840 ms');
  assert.equal(fmtMs(1200), '1.2 s');
  assert.equal(fmtMs(1200, 'fr-FR'), '1,2 s');
  assert.equal(fmtMs(2000, 'fr-FR'), '2 s');
  assert.equal(fmtMsAxis(1500, 'fr-FR'), '1,5 s');
  assert.equal(fmtTokens(12_400, 'fr-FR'), '12,4k');
  assert.equal(fmtTokens(12_400, 'en-US'), '12.4k');
  assert.equal(fmtMs(2000), '2 s');
  assert.equal(fmtMs(12_400), '12 s');
  assert.equal(fmtMs(80_000), '1 min 20 s');
  assert.equal(fmtMs(7_500_000), '2 h 05');
  assert.equal(fmtMs(undefined), '–');
  assert.equal(fmtMsAxis(0), '0');
  assert.equal(fmtMsAxis(500), '500 ms');
  assert.equal(fmtMsAxis(1500), '1.5 s');
  assert.equal(fmtMsAxis(30_000), '30 s');
  assert.equal(fmtMsAxis(120_000), '2 min');
});

test('cost keeps three decimals under ten cents and none over a hundred', () => {
  assert.equal(fmtCost(0, 'EUR', 'en-US'), '€0.00');
  assert.equal(fmtCost(0.0124, 'EUR', 'en-US'), '€0.012');
  assert.equal(fmtCost(1.239, 'EUR', 'en-US'), '€1.24');
  assert.equal(fmtCost(128.4, 'EUR', 'en-US'), '€128.40');
  assert.equal(fmtCost(12400, 'EUR', 'en-US'), '€12,400');
  assert.equal(fmtCost(3, 'USD', 'en-US'), '$3.00');
  // The kit locale decides the shape: comma decimals and the sign after the amount in French.
  assert.equal(fmtCost(84, 'EUR', 'fr-FR').replace(/\s/g, ' '), '84 €');
  assert.equal(fmtCost(0.088, 'EUR', 'fr-FR').replace(/\s/g, ' '), '0,088 €');
  assert.equal(fmtCost(null), '–');
});

test('tokens, plural, pct', () => {
  assert.equal(fmtTokens(842), '842');
  assert.equal(fmtTokens(1234), '1.2k');
  assert.equal(fmtTokens(128_400), '128k');
  assert.equal(plural(1, 'run'), '1 run');
  assert.equal(plural(2, 'fix', 'fixes'), '2 fixes');
  assert.equal(pct(1, 3), 33);
  assert.equal(pct(1, 0), 0);
});

/* ---------- scales, histogram, percentiles ---------- */

test('nice ticks start at zero and end at or above the maximum', () => {
  assert.deepEqual(niceTicks(0.83), [0, 0.25, 0.5, 0.75, 1]);
  assert.deepEqual(niceTicks(100), [0, 25, 50, 75, 100]);
  assert.deepEqual(niceTicks(7, 4), [0, 2, 4, 6, 8]);
  assert.equal(niceTicks(0)[0], 0);
  assert.equal(niceStep(0.3), 0.5);
  assert.equal(niceStep(30), 50);
});

test('percentile interpolates between closest ranks and ignores order', () => {
  assert.equal(percentile([1, 2, 3, 4, 5], 0.5), 3);
  assert.equal(percentile([5, 1, 4, 2, 3], 0.5), 3);
  assert.equal(percentile([10, 20], 0.5), 15);
  assert.equal(percentile([10, 20, 30, 40], 0.95), 38.5);
  assert.equal(percentile([7], 0.95), 7);
  assert.ok(Number.isNaN(percentile([], 0.5)));
  assert.equal(percentile([1, 2, 3], 0), 1);
  assert.equal(percentile([1, 2, 3], 1), 3);
});

test('histogram bins from zero on a round width and keeps every value', () => {
  const h = histogram([100, 150, 900, 1000, 1900, 2000], { bins: 4, time: true });
  assert.equal(h.step, 500);
  assert.equal(h.bins.length, 4);
  assert.deepEqual(h.bins.map((b) => b.count), [2, 1, 1, 2]); // 1000 opens its bin, 2000 (the top edge) closes the last
  assert.equal(h.bins[0].x0, 0);
  assert.equal(h.total, 6);
  assert.equal(h.bins.reduce((s, b) => s + b.count, 0), 6);
});

test('histogram puts a long tail in one named overflow bin instead of dropping it', () => {
  const h = histogram([100, 200, 300, 400, 30_000, 45_000], { bins: 4, clipAt: 400 });
  const last = h.bins[h.bins.length - 1];
  assert.equal(last.overflow, true);
  assert.equal(last.count, 2);
  assert.equal(last.x1, 45_000);
  assert.equal(h.bins.reduce((s, b) => s + b.count, 0), 6);
  assert.equal(histogram([], {}).total, 0);
  assert.equal(histogram([], {}).bins.length, 1);
});

test('log histogram: equal bins per decade, out-of-range values kept in the end bins', () => {
  const h = logHistogram([50, 150, 150, 900, 1000, 5000, 90_000], { min: 100, max: 10_000, perDecade: 1 });
  assert.deepEqual(h.bins.map((b) => [Math.round(b.x0), Math.round(b.x1), b.count]), [[100, 1000, 4], [1000, 10_000, 3]]);
  assert.equal(h.total, 7);
  assert.equal(logHistogram([], {}).maxCount, 0);
  assert.equal(logHistogram([300], { min: 100, max: 100_000, perDecade: 5 }).bins.length, 15);
});

test('summarize gives n, p50, p95, min, max', () => {
  const s = summarize([1, 2, 3, 4, 100]);
  assert.equal(s.n, 5);
  assert.equal(s.p50, 3);
  assert.equal(s.max, 100);
  assert.equal(s.min, 1);
});

/* ---------- trace layout ---------- */

const SPANS = [
  { id: 'run', parentId: null, kind: 'run', startMs: 0, endMs: 10_000, status: 'ok' },
  { id: 'b', parentId: 'run', kind: 'step', startMs: 4000, endMs: 9000, status: 'ok' },
  { id: 'a', parentId: 'run', kind: 'step', startMs: 0, endMs: 3000, status: 'ok' },
  { id: 'a1', parentId: 'a', kind: 'model', startMs: 0, endMs: 1000, status: 'ok', tokens: { in: 100, out: 10 }, cost: 0.01 },
  { id: 'a2', parentId: 'a', kind: 'tool', startMs: 1000, endMs: 3000, status: 'ok', cost: 0.02 },
  { id: 'b1', parentId: 'b', kind: 'wait', startMs: 4000, endMs: 8000, status: 'ok' },
  { id: 'b2', parentId: 'b', kind: 'tool', startMs: 8000, endMs: 9000, status: 'failed', cost: 0.05 },
  { id: 'orphan', parentId: 'gone', kind: 'model', startMs: 9500, endMs: 9800, status: 'ok', tokens: { in: 50, out: 5 } },
];

test('rows follow the tree in start order, with depth and position in set', () => {
  const rows = buildRows(SPANS);
  assert.deepEqual(rows.map((r) => r.span.id), ['run', 'a', 'a1', 'a2', 'b', 'b1', 'b2', 'orphan']);
  assert.deepEqual(rows.map((r) => r.depth), [0, 1, 2, 2, 1, 2, 2, 0]);
  const a = rows.find((r) => r.span.id === 'a');
  assert.equal(a.hasChildren, true);
  assert.equal(a.expanded, true);
  assert.equal(a.pos, 1);
  assert.equal(a.size, 2);
  assert.equal(rows.find((r) => r.span.id === 'orphan').parentId, null);
});

test('collapsing a span hides its descendants only', () => {
  const rows = buildRows(SPANS, new Set(['a']));
  assert.deepEqual(rows.map((r) => r.span.id), ['run', 'a', 'b', 'b1', 'b2', 'orphan']);
  assert.equal(rows[1].expanded, false);
  assert.deepEqual(buildRows(SPANS, new Set(['run'])).map((r) => r.span.id), ['run', 'orphan']);
});

test('a cycle in bad data does not hang', () => {
  const rows = buildRows([{ id: 'x', parentId: 'y', startMs: 0, endMs: 1 }, { id: 'y', parentId: 'x', startMs: 0, endMs: 1 }]);
  assert.ok(rows.length <= 2);
});

test('time maps to x and back inside a window', () => {
  const win = { start: 2000, end: 6000 };
  assert.equal(timeToX(2000, win, 400), 0);
  assert.equal(timeToX(4000, win, 400), 200);
  assert.equal(timeToX(6000, win, 400), 400);
  assert.equal(xToTime(100, win, 400), 3000);
  assert.equal(xToTime(timeToX(5123, win, 400), win, 400), 5123);
});

test('span boxes are clipped to the window and never thinner than the minimum', () => {
  const win = { start: 0, end: 10_000 };
  assert.deepEqual(spanBox({ startMs: 1000, endMs: 3000 }, win, 100), { x: 10, w: 20, visible: true, cutLeft: false, cutRight: false });
  const tiny = spanBox({ startMs: 5000, endMs: 5001 }, win, 100, 0.5);
  assert.equal(tiny.w, 0.5);
  const zoom = { start: 2000, end: 4000 };
  const cut = spanBox({ startMs: 1000, endMs: 3000 }, zoom, 100);
  assert.equal(cut.x, 0);
  assert.equal(cut.w, 50);
  assert.equal(cut.cutLeft, true);
  assert.equal(spanBox({ startMs: 5000, endMs: 6000 }, zoom, 100).visible, false);
  const edge = spanBox({ startMs: 9999, endMs: 10_000 }, win, 100, 2);
  assert.ok(edge.x + edge.w <= 100);
});

test('zoom keeps the anchor in place and stays inside the trace', () => {
  const bounds = { start: 0, end: 10_000 };
  const z = zoomWindow(bounds, 2, 5000, bounds);
  assert.deepEqual(z, { start: 2500, end: 7500 });
  const left = zoomWindow(bounds, 2, 0, bounds);
  assert.deepEqual(left, { start: 0, end: 5000 });
  const q = zoomWindow({ start: 2000, end: 4000 }, 2, 2500, bounds);
  assert.equal((2500 - q.start) / (q.end - q.start), 0.25);
  assert.deepEqual(zoomWindow(z, 0.25, 5000, bounds), bounds); // zooming out past the trace clamps to it
  const deep = zoomWindow(bounds, 1e6, 5000, bounds, 50);
  assert.equal(deep.end - deep.start, 50);
  assert.equal(isFullWindow(bounds, bounds), true);
  assert.equal(isFullWindow(z, bounds), false);
});

test('pan moves by a share of the window and stops at the edges', () => {
  const bounds = { start: 0, end: 10_000 };
  assert.deepEqual(panWindow({ start: 2000, end: 4000 }, 0.5, bounds), { start: 3000, end: 5000 });
  assert.deepEqual(panWindow({ start: 8000, end: 10_000 }, 0.5, bounds), { start: 8000, end: 10_000 });
  assert.deepEqual(panWindow({ start: 500, end: 2500 }, -1, bounds), { start: 0, end: 2000 });
  assert.deepEqual(clampWindow({ start: -50, end: 20_000 }, bounds), bounds);
});

test('time ticks fall on round durations inside the window', () => {
  assert.deepEqual(timeTicks({ start: 0, end: 10_000 }, 5), [0, 2000, 4000, 6000, 8000, 10_000]);
  const t = timeTicks({ start: 2500, end: 7500 }, 5);
  assert.deepEqual(t, [3000, 4000, 5000, 6000, 7000]);
});

test('lanes: overlapping spans get different lanes, a span that starts where another ends reuses its lane', () => {
  const { lane, count } = assignLanes([
    { id: 'a', startMs: 0, endMs: 10 }, { id: 'b', startMs: 5, endMs: 15 }, { id: 'c', startMs: 10, endMs: 20 }, { id: 'd', startMs: 16, endMs: 18 },
  ]);
  assert.equal(count, 2);
  assert.equal(lane.get('a'), 0);
  assert.equal(lane.get('b'), 1);
  assert.equal(lane.get('c'), 0);
  assert.equal(lane.get('d'), 1);
  assert.equal(assignLanes([]).count, 0);
});

test('totals: waiting time is the union of wait spans, cost and tokens come from leaves', () => {
  assert.equal(unionMs([[0, 10], [5, 20], [30, 40]]), 30);
  const t = traceTotals({ spans: SPANS });
  assert.equal(t.durationMs, 10_000);
  assert.equal(t.waitMs, 4000);
  assert.equal(t.activeMs, 6000);
  assert.deepEqual(t.tokens, { in: 150, out: 15 });
  assert.ok(Math.abs(t.cost - 0.08) < 1e-9);
  assert.equal(t.failed, 1);
  assert.deepEqual(traceBounds({ spans: [] }), { start: 0, end: 1000 });
});

test('rollup adds descendants to each span', () => {
  const r = rollup(SPANS);
  assert.deepEqual(r.get('a'), { in: 100, out: 10, cost: 0.03 });
  assert.ok(Math.abs(r.get('run').cost - 0.08) < 1e-9);
  assert.equal(r.get('run').in, 100);
});

test('treegrid keys: arrows move, right opens then enters, left closes then goes to the parent', () => {
  const rows = buildRows(SPANS, new Set(['b']));
  const idx = (id) => rows.findIndex((r) => r.span.id === id);
  assert.deepEqual(treeKey(rows, 0, 'ArrowDown'), { index: 1 });
  assert.equal(treeKey(rows, 0, 'ArrowUp'), null);
  assert.deepEqual(treeKey(rows, idx('b'), 'ArrowRight'), { toggle: 'b' });
  assert.deepEqual(treeKey(rows, idx('a'), 'ArrowRight'), { index: idx('a1') });
  assert.deepEqual(treeKey(rows, idx('a'), 'ArrowLeft'), { toggle: 'a' });
  assert.deepEqual(treeKey(rows, idx('a1'), 'ArrowLeft'), { index: idx('a') });
  assert.deepEqual(treeKey(rows, 2, 'End'), { index: rows.length - 1 });
  assert.deepEqual(treeKey(rows, 2, 'Home'), { index: 0 });
  assert.equal(treeKey(rows, idx('a1'), 'ArrowRight'), null);
});

/* ---------- trace from a run event log ---------- */

test('an event log becomes nested spans with the human waits', () => {
  const trace = traceFromRun(featuredEvents());
  const by = Object.fromEntries(trace.spans.map((s) => [s.id, s]));
  assert.equal(trace.id, 'run-4821');
  assert.equal(by.run.kind, 'run');
  assert.equal(by.run.startMs, 0);
  assert.equal(by.run.endMs, 171_000);
  assert.equal(by.run.status, 'ok');
  assert.equal(by.run.cost, 0.0734);
  assert.match(trace.goal, /Camille Durand/);

  // nesting: run → step → tool call
  assert.equal(by['step-history'].parentId, 'run');
  assert.equal(by['step-history-call'].parentId, 'step-history');
  assert.equal(by['step-history-call'].kind, 'tool');
  assert.equal(by['step-history-call'].name, 'orders.search');
  assert.equal(by['step-history'].tier, 'read');
  assert.equal(by['step-history'].label, 'Read order history');
  assert.deepEqual(by['step-history-call'].attrs.result, { orders: 12, match: 'order #4821' });

  // waits: plan, question (no step open: child of the run), approvals (children of their step)
  const waits = trace.spans.filter((s) => s.kind === 'wait');
  assert.deepEqual(waits.map((w) => w.attrs.reason), ['plan', 'question', 'approval', 'approval']);
  const q = by['wait-question-compensation'];
  assert.equal(q.parentId, 'run');
  assert.equal(q.endMs - q.startMs, 38_200);
  assert.equal(q.attrs.answer, 'Refund to her card');
  const ap = by['wait-approval-ap-1'];
  assert.equal(ap.parentId, 'step-refund');
  assert.equal(ap.startMs, 45_020);
  assert.equal(ap.endMs, 118_400);
  assert.equal(by['step-refund'].startMs, 45_020, 'the step opens when it starts waiting, not when the tool runs');
  assert.equal(by['step-refund-call'].startMs, 118_400);
  assert.equal(by['wait-approval-ap-2'].attrs.decision, 'edit');
  assert.deepEqual(by['wait-approval-ap-2'].attrs.argsAfter, { subject: 'Your refund for the cracked lamp' });
  assert.equal(by['step-email'].attrs.edited, true);

  // the retry: first attempt marked retried, second is its own span
  assert.equal(by['step-refund'].status, 'retried');
  assert.equal(by['step-refund-call'].status, 'retried');
  assert.match(by['step-refund'].error, /Timed out/);
  assert.equal(by['step-refund-2'].status, 'ok');
  assert.equal(by['step-refund-2'].attrs.attempt, 2);
  assert.equal(by['step-refund-2'].attrs.receiptId, 'rc_9k2f');

  // text deltas become one model span
  assert.equal(by['model-m-1'].kind, 'model');
  assert.equal(by['model-m-1'].startMs, 169_600);
  assert.equal(by['model-m-1'].endMs, 171_000);

  const totals = traceTotals(trace);
  assert.equal(totals.waitMs, 100 + 38_200 + 73_380 + 15_290);
  for (const s of trace.spans) assert.ok(s.endMs >= s.startMs, s.id);
});

test('refused approval, skipped step, pause and a run that stops mid-step', () => {
  const ev = (ts, type, p = {}) => ({ type, runId: 'r1', ts: 1000 + ts, ...p });
  const trace = traceFromRun([
    ev(0, 'run.started', { goal: 'Refund order #7' }),
    ev(10, 'approval.requested', { approval: { id: 'a', stepId: 'refund', title: 'refund €20', tool: 'payments.refund', tier: 'costly' } }),
    ev(500, 'approval.resolved', { id: 'a', decision: 'cancel' }),
    ev(500, 'step.finished', { stepId: 'refund', status: 'skipped', reason: 'You cancelled this action' }),
    ev(600, 'run.paused'),
    ev(900, 'run.resumed'),
    ev(950, 'step.started', { stepId: 'email', tool: 'email.send' }),
    ev(1200, 'run.stopped', { reason: 'Stopped by you' }),
  ]);
  const by = Object.fromEntries(trace.spans.map((s) => [s.id, s]));
  assert.equal(by['wait-approval-a'].status, 'cancelled');
  assert.equal(by['step-refund'].status, 'cancelled');
  assert.equal(by['step-refund'].tier, 'costly');
  assert.equal(by['step-refund'].endMs, 500);
  assert.equal(trace.spans.some((s) => s.kind === 'tool' && s.parentId === 'step-refund'), false, 'a refused action has no tool call');
  const pause = trace.spans.find((s) => s.attrs?.reason === 'paused');
  assert.equal(pause.endMs - pause.startMs, 300);
  assert.equal(by.run.status, 'stopped');
  assert.equal(by['step-email'].status, 'stopped');
  assert.equal(by['step-email'].endMs, 1200);
  assert.equal(by['step-email-call'].name, 'email.send');
});

test('an unfinished log leaves spans running; an empty one gives an empty trace; other runs are ignored', () => {
  const t = traceFromRun([
    { type: 'run.started', runId: 'a', ts: 0, goal: 'x' },
    { type: 'step.started', runId: 'b', ts: 5, stepId: 'other' },
    { type: 'step.started', runId: 'a', ts: 10, stepId: 's' },
    { type: 'question.asked', runId: 'a', ts: 20, question: { id: 'q', prompt: 'Which order?' } },
  ]);
  assert.equal(t.spans.find((s) => s.id === 'run').status, 'running');
  assert.equal(t.spans.find((s) => s.id === 'wait-question-q').parentId, 'step-s');
  assert.equal(t.spans.find((s) => s.id === 'wait-question-q').status, 'running');
  assert.equal(t.spans.some((s) => s.id === 'step-other'), false);
  assert.deepEqual(traceFromRun([]).spans, []);
});

/* ---------- diff ---------- */

const text = (ops, ...types) => ops.filter((o) => types.includes(o.type)).map((o) => o.text).join('');

test('tokenize is lossless and keeps words whole', () => {
  const s = 'Refunded €84.00 — she’s told (order #4821).\n Done';
  assert.equal(tokenize(s).join(''), s);
  assert.ok(tokenize(s).includes('she’s'));
  assert.ok(tokenize('well-known fact').includes('well-known'));
  assert.deepEqual(tokenize(''), []);
});

test('diff: insert, delete, replace', () => {
  assert.deepEqual(diffWords('Refund today', 'Refund 84 € today').ops, [
    { type: 'equal', text: 'Refund ' }, { type: 'insert', text: '84 € ' }, { type: 'equal', text: 'today' },
  ]);
  assert.deepEqual(diffWords('Refund 84 € today', 'Refund today').ops, [
    { type: 'equal', text: 'Refund ' }, { type: 'delete', text: '84 € ' }, { type: 'equal', text: 'today' },
  ]);
  const rep = diffWords('Refund 84 € today', 'Refund 60 € today').ops;
  assert.deepEqual(rep, [
    { type: 'equal', text: 'Refund ' }, { type: 'delete', text: '84' }, { type: 'insert', text: '60' }, { type: 'equal', text: ' € today' },
  ]);
  assert.deepEqual(diffStats(rep), { removed: 1, added: 1, same: false });
});

test('diff: both sides can always be rebuilt from the operations', () => {
  const a = 'Refunded €84.00 for order #4466 after approval. Emailed Mei the amount and the delay.';
  const b = 'Refunded €67.20 for order #4466 after approval: the amount paid after the 20% code. Emailed Mei the amount and the delay.';
  const { ops, bounded } = diffWords(a, b);
  assert.equal(bounded, false);
  assert.equal(text(ops, 'equal', 'delete'), a);
  assert.equal(text(ops, 'equal', 'insert'), b);
  const s = sides(ops);
  assert.equal(s.a.map((x) => x.text).join(''), a);
  assert.equal(s.b.map((x) => x.text).join(''), b);
  assert.ok(s.a.some((x) => x.changed) && s.b.some((x) => x.changed));
  for (let i = 1; i < ops.length; i++) assert.notEqual(ops[i].type, ops[i - 1].type, 'adjacent operations of one type are merged');
});

test('diff: identical, empty, and unicode texts', () => {
  assert.deepEqual(diffWords('same text', 'same text').ops, [{ type: 'equal', text: 'same text' }]);
  assert.equal(diffStats(diffWords('same', 'same').ops).same, true);
  assert.deepEqual(diffWords('', '').ops, []);
  assert.deepEqual(diffWords('', 'new').ops, [{ type: 'insert', text: 'new' }]);
  assert.deepEqual(diffWords('old', '').ops, [{ type: 'delete', text: 'old' }]);
  const u = diffWords('Le sac à dos est arrivé déchiré 😞', 'Le sac à dos est arrivé abîmé 😞').ops;
  assert.deepEqual(u.filter((o) => o.type !== 'equal'), [{ type: 'delete', text: 'déchiré' }, { type: 'insert', text: 'abîmé' }]);
  const j = diffWords('注文 4821 を返金', '注文 4822 を返金').ops;
  assert.deepEqual(j.filter((o) => o.type !== 'equal'), [{ type: 'delete', text: '4821' }, { type: 'insert', text: '4822' }]);
  const e = diffWords('ok 👍🏽 done', 'ok 👎🏽 done').ops;
  assert.equal(text(e, 'equal', 'insert'), 'ok 👎🏽 done');
  const acc = diffWords('café ouvert', 'café ouvert').ops; // combining accent vs precomposed: different text, still whole words
  assert.equal(text(acc, 'equal', 'delete'), 'café ouvert');
});

test('diff: long inputs are bounded, and still exact where they share a start and an end', () => {
  const words = (n, salt) => Array.from({ length: n }, (_, i) => `w${(i * salt) % 9973}`).join(' ');
  const a = `Common start. ${words(4000, 7)} Common end.`;
  const b = `Common start. ${words(4000, 13)} Common end.`;
  const t0 = Date.now();
  const r = diffWords(a, b, { maxCells: 200_000 });
  assert.ok(Date.now() - t0 < 2000);
  assert.equal(r.bounded, true);
  assert.equal(r.ops[0].type, 'equal');
  assert.ok(r.ops[0].text.startsWith('Common start. '));
  assert.ok(r.ops[r.ops.length - 1].text.endsWith(' Common end.'));
  assert.equal(text(r.ops, 'equal', 'delete'), a);
  assert.equal(text(r.ops, 'equal', 'insert'), b);
  // a long text with one changed word is not bounded: the common start and end are set aside first
  const long = words(20_000, 3);
  const one = diffWords(long + ' alpha tail', long + ' beta tail');
  assert.equal(one.bounded, false);
  assert.deepEqual(one.ops.filter((o) => o.type !== 'equal'), [{ type: 'delete', text: 'alpha' }, { type: 'insert', text: 'beta' }]);
});

/* ---------- scorecard ---------- */

const SUITE = {
  graders: [{ id: 'g1', label: 'Amount' }, { id: 'g2', label: 'Tone' }],
  cases: [{ id: 'c1', title: 'One' }, { id: 'c2', title: 'Two' }, { id: 'c3', title: 'Three' }, { id: 'c4', title: 'Four' }],
  results: {
    old: {
      c1: { output: 'a', grades: { g1: { pass: true }, g2: { pass: false, reason: 'stiff' } } },
      c2: { output: 'a', grades: { g1: { pass: true }, g2: { pass: true } } },
      c3: { output: 'a', grades: { g1: { pass: false }, g2: { pass: false } } },
    },
    new: {
      c1: { output: 'b', grades: { g1: { pass: true }, g2: { pass: true, reason: 'plain' } } },
      c2: { output: 'b', grades: { g1: { pass: false, reason: 'wrong amount' }, g2: { pass: true } } },
      c3: { output: 'b', grades: { g1: { pass: false }, g2: { pass: false } } },
      c4: { output: 'b', grades: { g1: { pass: true } } },
    },
  },
};

test('scorecard counts passes per grader and per case', () => {
  const c = scorecard(SUITE, 'new');
  assert.deepEqual(c.graders.map((g) => [g.pass, g.total]), [[2, 4], [2, 3]]);
  assert.equal(countOf(c.graders[0].pass, c.graders[0].total), '2 of 4');
  assert.equal(c.casesPassed, 2); // c1 and c4 (c4 has one grade, which passes)
  assert.equal(c.casesRun, 4);
  assert.equal(c.baseline, null);
  assert.equal(c.regressions.length, 0);
  assert.equal(c.rows[3].cells[1].pass, null, 'a grade that was not run is neither pass nor fail');
});

test('scorecard finds regressions and fixes on the same cases only', () => {
  const c = scorecard(SUITE, 'new', 'old');
  assert.deepEqual(c.regressions, [{ caseId: 'c2', caseTitle: 'Two', graderId: 'g1', graderLabel: 'Amount' }]);
  assert.deepEqual(c.fixes, [{ caseId: 'c1', caseTitle: 'One', graderId: 'g2', graderLabel: 'Tone' }]);
  assert.equal(changeSummary(c), '1 regression, 1 fix');
  assert.equal(c.rows[2].cells[0].change, 'same', 'failing in both is not a regression');
  assert.equal(c.rows[3].cells[0].change, 'new', 'a case the baseline never ran is new, not fixed');
  assert.equal(c.baseRun, 3);
  assert.equal(c.basePassed, 1);
  assert.deepEqual(c.graders.map((g) => [g.basePass, g.baseTotal]), [[2, 3], [1, 3]]);
  assert.equal(c.rows[0].cells[1].baseReason, 'stiff');
  assert.equal(changeSummary(scorecard(SUITE, 'new', 'new')), 'No regression, no fix');
});

test('the sample suite: 20 cases, 6 graders, 3 regressions and 5 fixes', () => {
  const suite = makeEvalSuite();
  assert.equal(suite.cases.length, 20);
  assert.equal(suite.graders.length, 6);
  const c = scorecard(suite, 'v1.4', 'v1.3');
  assert.equal(changeSummary(c), '3 regressions, 5 fixes');
  for (const g of c.graders) assert.equal(g.total, 20);
  for (const r of [...c.regressions, ...c.fixes]) {
    assert.notEqual(suite.results['v1.3'][r.caseId].output, suite.results['v1.4'][r.caseId].output, 'a regression or a fix shows in the output');
  }
  for (const row of c.rows) for (const cell of row.cells) assert.ok(cell.reason.length > 10, 'every grade explains itself');
});

/* ---------- hash chain ---------- */

test('hash is stable, short, and independent of key order', () => {
  assert.equal(hashString('refund'), hashString('refund'));
  assert.notEqual(hashString('refund'), hashString('refunD'));
  assert.match(hashString(''), /^[0-9a-f]{14}$/);
  assert.equal(hashString('a'), '1c2ba782c97901', 'pinned: the function must not drift between engines or versions');
  assert.equal(hashString('Refund order #4821'), '0a93c0833f0ec4');
  assert.equal(stableStringify({ b: 1, a: { d: [1, { z: 1, y: 2 }], c: null } }), '{"a":{"c":null,"d":[1,{"y":2,"z":1}]},"b":1}');
  assert.equal(hashEntry({ a: 1, b: 2 }), hashEntry({ b: 2, a: 1 }));
  assert.equal(shortHash('0123456789abcd'), '01234567');
});

test('the same log always gives the same chain', () => {
  const log = [{ id: 1, action: 'Refund', args: { amount: 84 } }, { id: 2, action: 'Email' }, { id: 3, action: 'Label' }];
  const a = chain(log);
  const b = chain(JSON.parse(JSON.stringify(log)));
  assert.deepEqual(a.map((e) => e.hash), b.map((e) => e.hash));
  assert.equal(a[0].prev, GENESIS);
  assert.equal(a[1].prev, a[0].hash);
  assert.equal(a[2].seq, 3);
  assert.equal(verifyChain(a).ok, true);
  assert.equal(verifyChain(a).head, a[2].hash);
  assert.equal(log[0].hash, undefined, 'the input is not modified');
  const more = append(a, { id: 4, action: 'Refund' });
  assert.equal(more[3].prev, a[2].hash);
  assert.equal(verifyChain(more).ok, true);
  assert.deepEqual(verifyChain([]), { ok: true, brokenAt: -1, checked: 0, head: GENESIS, states: [] });
});

test('altering, removing or reordering an entry breaks the chain from that point', () => {
  const a = chain([{ id: 1, args: { amount: 84 } }, { id: 2 }, { id: 3 }, { id: 4 }]);
  const altered = a.map((e) => ({ ...e, args: e.args ? { ...e.args } : undefined }));
  altered[0].args.amount = 840;
  const v = verifyChain(altered);
  assert.equal(v.ok, false);
  assert.equal(v.brokenAt, 0);
  assert.deepEqual(v.states, ['changed', 'after', 'after', 'after']);
  assert.notEqual(chain([{ id: 1, args: { amount: 840 } }, { id: 2 }])[1].hash, a[1].hash, 'every later hash depends on the altered entry');

  const removed = [a[0], a[2], a[3]];
  assert.deepEqual(verifyChain(removed).states, ['ok', 'unlinked', 'after']);
  const swapped = [a[0], a[2], a[1], a[3]];
  assert.equal(verifyChain(swapped).brokenAt, 1);
  assert.equal(verifyChain(a).ok, true);
});

/* ---------- CSV ---------- */

test('csv cells are quoted only when needed, and quotes are doubled', () => {
  assert.equal(csvEscape('plain'), 'plain');
  assert.equal(csvEscape('a,b'), '"a,b"');
  assert.equal(csvEscape('say "hi"'), '"say ""hi"""');
  assert.equal(csvEscape('two\nlines'), '"two\nlines"');
  assert.equal(csvEscape(' padded '), '" padded "');
  assert.equal(csvEscape(null), '');
  assert.equal(csvEscape(undefined), '');
  assert.equal(csvEscape(84), '84');
  assert.equal(csvEscape(-5), '-5', 'a negative number is a number, not a formula');
  assert.equal(csvEscape(false), 'false');
  assert.equal(csvEscape({ amount: 84, reason: 'Damaged, cracked' }), '"{""amount"":84,""reason"":""Damaged, cracked""}"');
  assert.equal(csvEscape('Camille “Cam” Durand'), 'Camille “Cam” Durand');
});

test('csv neutralises cells a spreadsheet would run as a formula', () => {
  assert.equal(csvEscape('=HYPERLINK("http://x","y")'), `"'=HYPERLINK(""http://x"",""y"")"`);
  assert.equal(csvEscape('+33 6 12 34 56 78'), "'+33 6 12 34 56 78");
  assert.equal(csvEscape('-refund'), "'-refund");
  assert.equal(csvEscape('@mention'), "'@mention");
});

test('toCsv writes a header, CRLF line ends, and the audit columns', () => {
  const csv = toCsv([{ a: 1, b: 'x,y' }, { a: 2, b: null }], [{ key: 'a', label: 'A' }, { key: 'b' }]);
  assert.equal(csv, 'A,b\r\n1,"x,y"\r\n2,\r\n');
  const d = makeDataset();
  const out = toCsv(d.audit.slice(0, 3), AUDIT_CSV_COLUMNS);
  const lines = out.trimEnd().split('\r\n');
  assert.equal(lines.length, 4);
  assert.equal(lines[0], 'seq,at,decision,decided_by,agent,tool,action,target,args_proposed,args_after_edit,run_id,receipt_id,prev_hash,hash');
  assert.match(lines[1], /^1,\d{4}-\d\d-\d\dT/);
});

/* ---------- run table: sort, filter ---------- */

const RUNS = [
  { id: 'r1', goal: 'Refund order #4821 for Camille Durand', status: 'done', startedAt: at(16, 9), durationMs: 4000, steps: 5, approvals: { asked: 2 }, undone: 0, costTotal: 0.07, agent: 'Refund agent', customer: 'Camille Durand' },
  { id: 'r2', goal: 'Label ticket #9912', status: 'failed', startedAt: at(17, 9), durationMs: 900, steps: 2, approvals: { asked: 0 }, undone: 1, costTotal: 0.01, agent: 'Triage agent', customer: 'Jonas Weber' },
  { id: 'r3', goal: 'answer where order #5120 is', status: 'done', startedAt: at(15, 9), durationMs: null, steps: 3, approvals: { asked: 1 }, undone: 0, costTotal: 0.03, agent: 'Status agent', customer: 'Aiko Tanaka' },
  { id: 'r4', goal: 'Refund order #6033', status: 'timeout', startedAt: at(17, 15), durationMs: 31_000, steps: 4, approvals: { asked: 1 }, undone: 0, costTotal: 0.05, agent: 'Refund agent', customer: 'Camille Durand' },
];

test('sorting is stable, works both ways, and keeps missing values last', () => {
  assert.deepEqual(sortRows(RUNS, 'startedAt', 'desc').map((r) => r.id), ['r4', 'r2', 'r1', 'r3']);
  assert.deepEqual(sortRows(RUNS, 'cost', 'asc').map((r) => r.id), ['r2', 'r3', 'r4', 'r1']);
  assert.deepEqual(sortRows(RUNS, 'durationMs', 'asc').map((r) => r.id), ['r2', 'r1', 'r4', 'r3']);
  assert.deepEqual(sortRows(RUNS, 'durationMs', 'desc').map((r) => r.id), ['r4', 'r1', 'r2', 'r3']);
  assert.deepEqual(sortRows(RUNS, 'goal', 'asc').map((r) => r.id), ['r3', 'r2', 'r1', 'r4'], 'goal sorts without regard to case');
  assert.deepEqual(sortRows(RUNS, 'status', 'asc').map((r) => r.id), ['r1', 'r3', 'r2', 'r4'], 'ties keep their order');
  assert.deepEqual(RUNS.map((r) => r.id), ['r1', 'r2', 'r3', 'r4'], 'the input is not reordered');
  assert.deepEqual(nextSort({ key: 'cost', dir: 'asc' }, 'cost'), { key: 'cost', dir: 'desc' });
  assert.deepEqual(nextSort({ key: 'cost', dir: 'asc' }, 'startedAt', { startedAt: 'desc' }), { key: 'startedAt', dir: 'desc' });
});

test('filter by status, by every word of the query, and by time range', () => {
  assert.deepEqual(filterRuns(RUNS, { status: 'done' }).map((r) => r.id), ['r1', 'r3']);
  assert.deepEqual(filterRuns(RUNS, { q: 'durand refund' }).map((r) => r.id), ['r1', 'r4']);
  assert.deepEqual(filterRuns(RUNS, { q: '  CAMILLE ' }).map((r) => r.id), ['r1', 'r4']);
  assert.deepEqual(filterRuns(RUNS, { q: 'durand', status: 'timeout' }).map((r) => r.id), ['r4']);
  assert.deepEqual(filterRuns(RUNS, { q: 'triage' }).map((r) => r.id), ['r2']);
  assert.deepEqual(filterRuns(RUNS, { q: 'r3' }).map((r) => r.id), ['r3']);
  assert.deepEqual(filterRuns(RUNS, { q: 'nobody' }), []);
  assert.deepEqual(filterRuns(RUNS, { range: { start: at(17, 0), end: at(18, 0) } }).map((r) => r.id), ['r2', 'r4']);
  assert.equal(matchesRun(RUNS[0], ''), true);
  assert.deepEqual(statusCounts(RUNS, { q: 'refund' }), { all: 2, done: 1, timeout: 1 });
});

/* ---------- cost, tool health, ledger, audit, feedback ---------- */

test('cost buckets keep empty days, split by category or agent, and add up', () => {
  const runs = [
    { startedAt: at(16, 9), agent: 'Refund agent', cost: { model: 0.05, tools: 0.01 } },
    { startedAt: at(16, 15), agent: 'Triage agent', cost: { model: 0.02, tools: 0 } },
    { startedAt: at(18, 10), agent: 'Refund agent', cost: { model: 0.04, tools: 0.02 } },
    { startedAt: at(2, 10), agent: 'Refund agent', cost: { model: 9, tools: 9 } }, // outside the range
  ];
  const c = costBuckets(runs, { now: at(18, 17), days: 4 });
  assert.equal(c.buckets.length, 4);
  assert.deepEqual(c.buckets.map((b) => b.label), ['15 Dec', '16 Dec', '17 Dec', '18 Dec']);
  assert.deepEqual(c.buckets.map((b) => b.runs), [0, 2, 0, 1]);
  assert.ok(Math.abs(c.buckets[1].parts.model - 0.07) < 1e-9);
  assert.ok(Math.abs(c.total - 0.14) < 1e-9);
  assert.ok(Math.abs(c.max - 0.08) < 1e-9);
  assert.deepEqual(c.series.map((s) => s.id), ['model', 'tools']);
  const byAgent = costBuckets(runs, { now: at(18, 17), days: 4, by: 'agent' });
  assert.deepEqual(byAgent.series.map((s) => s.id), ['Refund agent', 'Triage agent']);
  assert.ok(Math.abs(byAgent.total - c.total) < 1e-9);
  const weeks = costBuckets(runs, { now: at(18, 17), days: 4, period: 'week' });
  assert.equal(weeks.buckets.length, 1);
  assert.equal(weeks.buckets[0].start, startOfWeek(at(18)));
  assert.equal(new Date(weeks.buckets[0].start).getDay(), 1);
  assert.equal(weeks.buckets[0].partial, true);
});

test('tool health: rates, p95, approvals, and the sentence for a tool whose approvals are often edited', () => {
  const calls = [];
  for (let i = 0; i < 20; i++) calls.push({ tool: 'payments.refund', tier: 'costly', ms: 1000 + i * 10, status: i < 2 ? 'timeout' : 'ok', at: i * 1000, approval: i < 8 ? 'edited' : 'approved' });
  calls.push({ tool: 'payments.refund', tier: 'costly', ms: null, status: 'ok', called: false, at: 21_000, approval: 'refused' });
  for (let i = 0; i < 40; i++) calls.push({ tool: 'orders.search', tier: 'read', ms: 400, status: i === 0 ? 'failed' : 'ok', at: i * 500 });
  const rows = toolHealth(calls);
  assert.deepEqual(rows.map((r) => r.tool), ['orders.search', 'payments.refund']);
  const pay = rows[1];
  assert.equal(pay.calls, 20, 'a refused request is not a call');
  assert.equal(pay.errors, 2);
  assert.equal(pay.errorRate, 0.1);
  assert.equal(pay.timeouts, 2);
  assert.equal(pay.asked, 21);
  assert.equal(pay.edited, 8);
  assert.equal(pay.refused, 1);
  assert.equal(pay.approvalShare, 1);
  assert.match(pay.flag, /^People change 38% of payments\.refund requests before approving them \(8 of 21\)/);
  assert.equal(rows[0].flag, '');
  assert.equal(rows[0].approvalShare, 0);
  assert.equal(rows[0].p95, 400);
  assert.equal(pay.p95Series.length, 12);
  const few = toolHealth(calls.filter((c) => c.tool === 'payments.refund').slice(0, 4));
  assert.equal(few[0].flag, '', 'four approvals are too few to call a pattern');
  const pts = sparkPoints([null, 10, 20, null, 5], 60, 20);
  assert.equal(pts.length, 3);
  assert.equal(pts[1][1], 3, 'the highest value touches the top padding');
});

test('ledger lines: a step per change, no line before the first known level', () => {
  const types = [{ id: 'label', label: 'Label' }, { id: 'refund', label: 'Refund' }];
  const entries = [
    { id: 1, taskType: 'label', at: 100, to: 'alone', by: 'Inès' },
    { id: 2, taskType: 'label', at: 400, from: 'alone', to: 'approve', by: 'Inès' },
    { id: 3, taskType: 'label', at: 700, from: 'approve', to: 'alone', by: 'Malik' },
    { id: 4, taskType: 'refund', at: 50, to: 'approve', by: 'Inès' },
  ];
  const [label, refund] = ledgerLines(entries, types, { from: 0, to: 1000 });
  assert.deepEqual(label.segments, [{ start: 100, end: 400, level: 'alone' }, { start: 400, end: 700, level: 'approve' }, { start: 700, end: 1000, level: 'alone' }]);
  assert.equal(label.current, 'alone');
  assert.deepEqual(label.changes.map((c) => c.direction), ['set', 'lowered', 'raised']);
  assert.deepEqual(refund.segments, [{ start: 50, end: 1000, level: 'approve' }]);
  const later = ledgerLines(entries, types, { from: 500, to: 1000 })[0];
  assert.deepEqual(later.segments, [{ start: 500, end: 700, level: 'approve' }, { start: 700, end: 1000, level: 'alone' }]);
  assert.equal(changeDirection({ from: 'approve', to: 'propose' }), 'lowered');
  assert.equal(evidenceText({ runs: 38, actions: 38, undone: 8 }), '8 of 38 actions undone (21%) over 38 runs');
  assert.equal(evidenceText({ runs: 12, approvals: 10, edited: 4 }), '4 of 10 approvals edited (40%) over 12 runs');
  assert.equal(evidenceText(null), 'No evidence recorded');
});

test('audit: changed arguments and filters', () => {
  assert.deepEqual(argChanges({ amount: 84, reason: 'Damaged' }, { amount: 60, reason: 'Damaged', note: 'kept' }), [
    { key: 'amount', before: 84, after: 60 }, { key: 'note', before: undefined, after: 'kept' },
  ]);
  assert.deepEqual(argChanges({ a: 1 }, null), []);
  const log = [
    { decision: 'approved', tool: 'payments.refund', action: 'Refund order #4821', by: 'Inès Morel', target: 'Camille Durand' },
    { decision: 'edited', tool: 'email.send', action: 'Email Camille Durand', by: 'Malik Haddad' },
    { decision: 'auto', tool: 'tickets.label', action: 'Label ticket #9912', by: null, argsBefore: { label: 'Damaged item' } },
  ];
  assert.equal(filterAudit(log, { decision: 'edited' }).length, 1);
  assert.equal(filterAudit(log, { tool: 'payments.refund' }).length, 1);
  assert.equal(filterAudit(log, { q: 'camille' }).length, 2);
  assert.equal(filterAudit(log, { q: 'damaged item' }).length, 1, 'arguments are searched too');
  assert.equal(filterAudit(log, { q: 'camille', decision: 'approved' }).length, 1);
  assert.equal(filterAudit(log).length, 3);
});

test('feedback groups by reason, biggest first, and counts what reached the eval suite', () => {
  const items = [
    { id: 1, reason: 'Tone' }, { id: 2, reason: 'Wrong amount', evalCaseId: 'c1' }, { id: 3, reason: 'Wrong amount' }, { id: 4 }, { id: 5, reason: 'Wrong amount' },
  ];
  const g = feedbackGroups(items);
  assert.deepEqual(g.map((x) => [x.key, x.items.length, x.inEvals]), [['Wrong amount', 3, 1], ['Tone', 1, 0], ['No reason given', 1, 0]]);
  assert.deepEqual(feedbackGroups(items, { only: 'open' }).map((x) => x.items.length), [2, 1, 1]);
  assert.deepEqual(feedbackGroups(items, { only: 'done' }).map((x) => x.key), ['Wrong amount']);
});

/* ---------- seeded data ---------- */

test('the generator is deterministic: same seed, same numbers', () => {
  const a = mulberry32(42);
  const b = mulberry32(42);
  const xs = Array.from({ length: 5 }, () => a());
  assert.deepEqual(xs, Array.from({ length: 5 }, () => b()));
  assert.ok(xs.every((x) => x >= 0 && x < 1));
  assert.notDeepEqual(xs, Array.from({ length: 5 }, mulberry32(43)));
  const r = makeRng(7);
  for (let i = 0; i < 200; i++) {
    const n = r.int(3, 9);
    assert.ok(n >= 3 && n <= 9 && Number.isInteger(n));
  }
  assert.ok(['a', 'b'].includes(makeRng(1).weighted([['a', 1], ['b', 3]])));
});

test('the dataset is identical on every run and changes with the seed', () => {
  const a = makeDataset(1218);
  const b = makeDataset(1218);
  assert.deepEqual(a.runs, b.runs);
  assert.deepEqual(a.calls, b.calls);
  assert.deepEqual(a.audit, b.audit);
  assert.deepEqual(a.feedback, b.feedback);
  assert.deepEqual(a.autonomy, b.autonomy);
  assert.deepEqual(a.traceOf(a.runs[10].id), b.traceOf(b.runs[10].id));
  assert.notDeepEqual(makeDataset(7).runs.map((r) => r.goal), a.runs.map((r) => r.goal));
  assert.equal(a.now, SAMPLE_NOW);
});

test('the dataset is the refund desk: a few hundred runs over 30 days, five tools, some failures', () => {
  const d = makeDataset();
  assert.ok(d.runs.length >= 250 && d.runs.length <= 420, `${d.runs.length} runs`);
  assert.ok(d.runs.every((r) => r.startedAt <= d.now && r.startedAt > d.now - 30 * DAY_MS));
  assert.deepEqual([...new Set(d.calls.map((c) => c.tool))].sort(), Object.keys(TOOLS).sort());
  const status = (s) => d.runs.filter((r) => r.status === s).length;
  assert.ok(status('failed') >= 2 && status('timeout') >= 1 && status('stopped') >= 1);
  assert.ok(status('done') / d.runs.length > 0.9);
  assert.equal(d.runs[d.runs.length - 1].id, d.featuredRunId);
  // rows and traces agree
  for (const r of d.runs.slice(0, 40)) {
    const t = traceTotals(d.traceOf(r.id));
    assert.equal(t.durationMs, r.durationMs);
    assert.equal(t.waitMs, r.waitMs);
    assert.ok(Math.abs(t.cost - r.costTotal) < 1e-3);
    for (const s of d.traceOf(r.id).spans) assert.ok(s.endMs >= s.startMs && s.startMs >= 0);
  }
  assert.equal(verifyChain(d.audit).ok, true);
  assert.ok(d.feedback.length >= 15);
  assert.ok(d.feedback.every((f) => d.traceOf(f.runId)), 'every feedback item links to a run that exists');
  assert.ok(toolHealth(d.calls).some((t) => t.flag), 'one tool carries the design-smell sentence');
  assert.equal(JSON.stringify(d).includes('lorem'), false);
});

test('the featured trace and its event log tell the same story', () => {
  const rich = featuredTrace();
  const fromLog = traceFromRun(featuredEvents());
  assert.equal(traceTotals(rich).durationMs, traceTotals(fromLog).durationMs);
  const waits = (t) => t.spans.filter((s) => s.kind === 'wait' && s.attrs.reason !== 'plan').map((s) => [s.startMs, s.endMs]);
  assert.deepEqual(waits(rich), waits(fromLog));
  assert.equal(rich.spans.filter((s) => s.status === 'retried').length, 1);
});

/* ---------- waits, compressed ---------- */

test('waitGaps merges overlapping waits and ignores other spans', () => {
  const spans = [
    { kind: 'run', startMs: 0, endMs: 1000 },
    { kind: 'wait', startMs: 100, endMs: 400 },
    { kind: 'wait', startMs: 300, endMs: 500 },
    { kind: 'tool', startMs: 500, endMs: 600 },
    { kind: 'wait', startMs: 700, endMs: 900 },
    { kind: 'wait', startMs: 950, endMs: 950 },
  ];
  assert.deepEqual(waitGaps(spans), [{ start: 100, end: 500, ms: 400 }, { start: 700, end: 900, ms: 200 }]);
  assert.deepEqual(waitGaps([]), []);
  assert.equal(waitsDominate(spans, { start: 0, end: 1000 }), true); // 600 of 1000
  assert.equal(waitsDominate(spans.slice(0, 2), { start: 0, end: 1000 }), false); // 300 of 1000
  assert.equal(waitsDominate([], { start: 0, end: 0 }), false);
});

test('compressTime draws each long wait at a fixed length and keeps order', () => {
  const gaps = [{ start: 100, end: 500, ms: 400 }, { start: 700, end: 900, ms: 200 }];
  const m = compressTime(gaps, 50);
  assert.equal(m.compressed, true);
  assert.equal(m.savedMs, 350 + 150);
  assert.equal(m.v(0), 0);
  assert.equal(m.v(100), 100); // work before a wait is untouched
  assert.equal(m.v(500), 150); // the 400 ms wait took 50
  assert.equal(m.v(300), 125); // halfway through the wait is halfway through its break
  assert.equal(m.v(700), 350); // 200 ms of work after it keeps its length
  assert.equal(m.v(900), 400);
  assert.equal(m.v(1000), 500);
  // Monotonic: no two moments swap places
  let last = -1;
  for (let t = 0; t <= 1000; t += 7) {
    assert.ok(m.v(t) >= last);
    last = m.v(t);
  }
  // A wait shorter than the break length is left alone; no gap length means no compression at all.
  assert.equal(compressTime([{ start: 10, end: 30, ms: 20 }], 50).compressed, false);
  const id = compressTime(gaps, null);
  assert.equal(id.compressed, false);
  assert.equal(id.v(640), 640);
});

test('gapLength is a share of the working time, and compressed ticks never fall inside a break', () => {
  const spans = [{ kind: 'run', startMs: 0, endMs: 171_000 }, { kind: 'wait', startMs: 3700, endMs: 41_900 }, { kind: 'wait', startMs: 45_020, endMs: 118_400 }, { kind: 'wait', startMs: 153_610, endMs: 168_900 }];
  const bounds = { start: 0, end: 171_000 };
  const active = 171_000 - (38_200 + 73_380 + 15_290);
  assert.equal(gapLength(spans, bounds, 0.07), Math.round(active * 0.07));
  const map = compressTime(waitGaps(spans), gapLength(spans, bounds));
  assert.equal(map.gaps.length, 3);
  const ticks = compressedTicks(bounds, map, 5);
  assert.ok(ticks.length >= 3);
  assert.equal(ticks[0], 0);
  for (const t of ticks) assert.ok(!map.gaps.some((g) => t > g.start && t < g.end), `tick ${t} is inside a wait`);
  // The work now has most of the axis: before, waiting took 74% of it.
  const drawn = map.v(bounds.end);
  assert.ok((drawn - 3 * map.gaps[0].drawn) / drawn > 0.8);
});

/* ---------- palette ---------- */

test('series colours stay apart from each other and from the surface, in light and in dark', () => {
  const css = readFileSync(new URL('../tokens/tokens.css', import.meta.url), 'utf8');
  const block = (re) => Object.fromEntries([...css.match(re)[0].matchAll(/--vg-([a-z0-9-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
  const light = block(/:root \{[\s\S]*?\n\}/);
  const dark = { ...light, ...block(/:root\[data-theme="dark"\] \{[\s\S]*?\n\}/) };
  assert.ok(SERIES.length >= 3);
  assert.ok(SERIES.every((x) => x.token === 'fg'), 'series are neutral: the ink is reserved for the agent');
  for (const [name, tokens] of [['light', light], ['dark', dark]]) {
    const cols = resolveSeries(tokens);
    for (let i = 0; i < cols.length; i++) {
      assert.ok(contrast(cols[i], tokens.surface) >= 3, `${name} series ${i + 1} against the surface: ${contrast(cols[i], tokens.surface).toFixed(2)}`);
      for (let j = i + 1; j < cols.length; j++) {
        assert.ok(oklabDistance(cols[i], cols[j]) >= 0.11, `${name} series ${i + 1} and ${j + 1} are too close: ${oklabDistance(cols[i], cols[j]).toFixed(3)}`);
      }
    }
  }
});

test('audit log marks do not read a radius token, so a brand cannot change their shape', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../observe/audit-log.js', import.meta.url), 'utf8');
  const lines = src.split('\n').filter((l) => /^\s*\..*\.(node|rail)\b.*\{|^\s*\.(node|rail)\b.*\{/.test(l));
  assert.ok(lines.length >= 5);
  for (const line of lines) assert.doesNotMatch(line, /radius-|var\(--vg-radius/, line.trim());
  assert.match(lines.find((l) => /^\s*\.node \{/.test(l)), /border-radius: 50%/);
});

test('the run table’s scroller holds its hidden status words: they never stretch the page', () => {
  const src = readFileSync(new URL('../observe/run-table.js', import.meta.url), 'utf8');
  assert.match(src, /\.st-l \{ position: absolute/);
  assert.match(src, /\.scroll \{ position: relative;[^}]*overflow: auto/);
});
