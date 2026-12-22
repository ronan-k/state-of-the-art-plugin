// node --test tests/agent-live.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatClock, formatCountdown, countdownWords, countdownState, formatSpan, formatCost, formatWhen, toMs,
  listWords, formatTargets, stepLine, parseTargets, humanizeKey,
  planSummary, moveItem, canMove, removeAt, validatePlanSteps,
  validateFields, argsChanged, displayValue,
  meterState, budgetState, extendLimit, meterHint, isMoneyArg,
  trackSummary, segmentFilled, stationText,
  LEVELS, maxLevelOf, isLocked, effectiveLevel, stepLevel,
  flattenValue, toClipboardText,
} from '../agent/_live-util.js';

const step = (id, tier, status = 'pending', extra = {}) => ({ id, label: `Step ${id}`, tool: `t.${id}`, tier, status, ...extra });

test('clock and countdown formatting', () => {
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(7400), '0:07');
  assert.equal(formatClock(760000), '12:40');
  assert.equal(formatClock(3725000), '1:02:05');
  assert.equal(formatClock(-50), '0:00');
  // countdown rounds up: one millisecond left still reads 0:01
  assert.equal(formatCountdown(1), '0:01');
  assert.equal(formatCountdown(59001), '1:00');
  assert.equal(formatCountdown(272000), '4:32');
  assert.equal(formatCountdown(0), '0:00');
  assert.equal(formatCountdown(-10), '0:00');
  assert.equal(countdownWords(272000), '4 minutes 32 seconds');
  assert.equal(countdownWords(60000), '1 minute');
  assert.equal(countdownWords(1000), '1 second');
  assert.equal(countdownWords(0), '0 seconds');
});

test('countdown state', () => {
  assert.equal(countdownState(120000), 'ok');
  assert.equal(countdownState(30000), 'urgent');
  assert.equal(countdownState(1), 'urgent');
  assert.equal(countdownState(0), 'expired');
  assert.equal(countdownState(-5), 'expired');
  assert.equal(countdownState(NaN), 'expired');
});

test('spans, cost and time parsing', () => {
  assert.equal(formatSpan(4200), '4 s');
  assert.equal(formatSpan(80000), '1 min 20 s');
  assert.equal(formatSpan(300000), '5 min');
  assert.equal(formatSpan(7500000), '2 h 05');
  assert.equal(formatCost(0.4, 'EUR', 'en'), '€0.40');
  assert.equal(formatCost(84, 'EUR', 'en'), '€84.00');
  const noon = Date.UTC(2026, 11, 18, 12);
  assert.equal(formatWhen(noon - 20000, noon), 'just now');
  assert.equal(formatWhen(noon - 42 * 60000, noon), '42 min ago');
  assert.equal(formatWhen(noon - 5 * 3600000, noon), '5 h ago');
  assert.equal(formatWhen(noon - 86400000, noon), 'yesterday');
  assert.equal(formatWhen(noon - 6 * 86400000, noon), '6 days ago');
  assert.equal(formatWhen(noon - 20 * 86400000, noon, 'en-GB'), '28 Nov');
  assert.equal(formatWhen(noon - 400 * 86400000, noon, 'en-GB'), '13 Nov 2025');
  assert.equal(formatWhen('', noon), '');
  assert.equal(toMs(1500), 1500);
  assert.equal(toMs('1500'), 1500);
  assert.equal(toMs('2026-01-01T00:00:00Z'), Date.UTC(2026, 0, 1));
  assert.ok(Number.isNaN(toMs('')));
  assert.ok(Number.isNaN(toMs(null)));
});

test('words: lists, targets, step lines', () => {
  assert.equal(listWords([4]), '4');
  assert.equal(listWords([4, 5]), '4 and 5');
  assert.equal(listWords([2, 4, 5]), '2, 4 and 5');
  assert.equal(formatTargets(['Ana', 'Bo', 'Cy']), 'Ana, Bo, Cy');
  assert.equal(formatTargets(['Ana', 'Bo', 'Cy', 'Di', 'Eli']), 'Ana, Bo, Cy and 2 more');
  assert.equal(formatTargets(undefined), '');
  assert.equal(stepLine({ label: 'Email 3 people', targets: ['Ana', 'Bo', 'Cy'] }), 'Email 3 people: Ana, Bo, Cy');
  assert.equal(stepLine({ label: 'Read order history' }), 'Read order history');
  assert.deepEqual(parseTargets(' Ana, Bo ,, Cy '), ['Ana', 'Bo', 'Cy']);
  assert.equal(humanizeKey('order_id'), 'Order id');
  assert.equal(humanizeKey('customerEmail'), 'Customer email');
});

test('plan summary is derived from tiers', () => {
  const plan = { id: 'p', goal: 'g', steps: [step('a', 'read'), step('b', 'write'), step('c', 'read'), step('d', 'costly'), step('e', 'costly')] };
  const s = planSummary(plan);
  assert.equal(s.total, 5);
  assert.deepEqual(s.byTier, { read: 2, write: 1, costly: 2 });
  assert.equal(s.approvals, 2);
  assert.equal(s.text, '2 steps need your approval');
  assert.equal(s.askText, 'You will be asked before steps 4 and 5.');
  assert.equal(s.countText, '5 steps');

  const one = planSummary({ steps: [step('a', 'read'), step('b', 'costly')] });
  assert.equal(one.text, '1 step needs your approval');
  assert.equal(one.askText, 'You will be asked before step 2.');

  const none = planSummary({ steps: [step('a', 'read')] });
  assert.equal(none.text, 'No step needs your approval');
  assert.equal(none.countText, '1 step');

  assert.equal(planSummary({ steps: [step('a', 'costly'), step('b', 'costly')] }).askText, 'You will be asked before every step.');
  // unknown tier counts as read; a missing plan is an empty one
  assert.equal(planSummary({ steps: [step('a', 'weird')] }).byTier.read, 1);
  assert.equal(planSummary(null).total, 0);
});

test('reorder helpers never mutate and ignore out-of-range moves', () => {
  const list = ['a', 'b', 'c'];
  assert.deepEqual(moveItem(list, 0, 1), ['b', 'a', 'c']);
  assert.deepEqual(moveItem(list, 2, -1), ['a', 'c', 'b']);
  assert.deepEqual(moveItem(list, 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(moveItem(list, 2, 1), ['a', 'b', 'c']);
  assert.deepEqual(list, ['a', 'b', 'c']);
  assert.notEqual(moveItem(list, 0, -1), list);
  assert.equal(canMove(list, 0, -1), false);
  assert.equal(canMove(list, 1, 1), true);
  assert.equal(canMove(list, 5, -1), false);
  assert.deepEqual(removeAt(list, 1), ['a', 'c']);
  assert.deepEqual(removeAt(list, 9), ['a', 'b', 'c']);
  assert.deepEqual(validatePlanSteps([{ id: 'x', label: ' ' }, { id: 'y', label: 'ok' }]), { x: 'Say what this step does' });
});

test('approval field validation and coercion', () => {
  const fields = [
    { name: 'amount', label: 'Amount', type: 'number', min: 0.01, max: 84 },
    { name: 'reason', label: 'Reason', type: 'select', options: ['damaged', { value: 'late', label: 'Arrived late' }] },
    { name: 'note', label: 'Note to customer', type: 'textarea', required: false, maxLength: 20 },
  ];
  const base = { order: '#4821', amount: 84, reason: 'damaged', note: '' };

  const ok = validateFields(fields, { amount: '42,5', reason: 'late', note: ' Sorry  ' }, base);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.args, { order: '#4821', amount: 42.5, reason: 'late', note: ' Sorry' });

  const bad = validateFields(fields, { amount: 'abc', reason: 'other', note: 'x'.repeat(21) }, base);
  assert.equal(bad.ok, false);
  assert.deepEqual(Object.keys(bad.errors), ['amount', 'reason', 'note']);

  assert.equal(validateFields(fields, { amount: '200', reason: 'damaged' }, base).errors.amount, 'Must be 84 or less');
  assert.equal(validateFields(fields, { amount: '0', reason: 'damaged' }, base).errors.amount, 'Must be 0.01 or more');
  assert.equal(validateFields(fields, { amount: '', reason: 'damaged' }, base).errors.amount, 'Enter amount');
  // optional and empty is fine
  assert.equal(validateFields(fields, { amount: '1', reason: 'damaged', note: '' }, base).ok, true);
  assert.equal(validateFields(undefined, {}, base).ok, true);

  assert.equal(argsChanged(fields, base, { ...base, amount: 84 }), false);
  assert.equal(argsChanged(fields, base, { ...base, amount: 40 }), true);
  assert.equal(argsChanged(fields, base, { ...base, order: 'x' }), false);
});

test('display values for the definition list', () => {
  assert.equal(displayValue(''), '—');
  assert.equal(displayValue(null), '—');
  assert.equal(displayValue(true), 'Yes');
  assert.equal(displayValue(['a', 'b']), 'a, b');
  assert.equal(displayValue([{ a: 1 }]), '1 item');
  assert.equal(displayValue({ orderId: 4821, vip: false }), 'Order id: 4821 · Vip: No');
});

test('budget ratio and thresholds', () => {
  assert.deepEqual(meterState(60000, 300000), { hasLimit: true, ratio: 0.2, pct: 20, level: 'ok', left: 240000 });
  assert.equal(meterState(239999, 300000).level, 'ok');
  assert.equal(meterState(240000, 300000).level, 'warn');
  assert.equal(meterState(299999, 300000).level, 'warn');
  assert.equal(meterState(299999, 300000).pct, 99);
  assert.equal(meterState(300000, 300000).level, 'over');
  assert.equal(meterState(450000, 300000).pct, 100);
  assert.equal(meterState(450000, 300000).left, 0);
  // floating point: 1.6 of 2.0 is exactly the 80% mark
  assert.equal(meterState(1.6, 2).level, 'warn');
  assert.equal(meterState(0.1 + 0.2, 0.3).level, 'over');
  // no limit set: never warns
  assert.equal(meterState(999, 0).hasLimit, false);
  assert.equal(meterState(999, undefined).level, 'ok');
  assert.equal(meterState(-5, 10).pct, 0);

  const b = budgetState({ ms: 300000, cost: 1.7 }, { ms: 300000, cost: 2 });
  assert.equal(b.level, 'over');
  assert.deepEqual(b.over, ['time']);
  assert.equal(b.cost.level, 'warn');
  assert.equal(budgetState({ ms: 1, cost: 0 }, { ms: 100, cost: 1 }).level, 'ok');
  assert.deepEqual(budgetState({ ms: 5, cost: 5 }, { ms: 5, cost: 5 }).over, ['time', 'cost']);
  assert.equal(budgetState(null, null).level, 'ok');

  assert.deepEqual(extendLimit({ ms: 300000, cost: 2 }, 'time', 300000), { ms: 600000, cost: 2 });
  assert.deepEqual(extendLimit({ ms: 300000, cost: 0.1 }, 'cost', 0.2), { ms: 300000, cost: 0.3 });
});

test('run track summary', () => {
  const now = 100000;
  assert.equal(trackSummary([], now).state, 'empty');
  assert.equal(trackSummary(undefined, now).position, 'No steps yet');

  const idle = trackSummary([step('a', 'read'), step('b', 'write')], now);
  assert.equal(idle.state, 'idle');
  assert.equal(idle.index, 0);

  const running = trackSummary([step('a', 'read', 'done', { durationMs: 4000 }), step('b', 'write', 'running', { startedAt: 88000 }), step('c', 'costly')], now);
  assert.equal(running.state, 'running');
  assert.equal(running.position, 'Step 2 of 3');
  assert.equal(running.elapsedMs, 12000);
  assert.equal(running.done, 1);
  assert.equal(running.totalMs, 4000);

  const waiting = trackSummary([step('a', 'read', 'done'), step('b', 'costly', 'waiting')], now);
  assert.equal(waiting.state, 'waiting');
  assert.equal(waiting.word, 'Waiting for your approval');
  assert.equal(waiting.elapsedMs, null);

  const failed = trackSummary([step('a', 'read', 'done'), step('b', 'write', 'failed'), step('c', 'read')], now);
  assert.equal(failed.state, 'failed');
  assert.equal(failed.index, 1);

  const between = trackSummary([step('a', 'read', 'done'), step('b', 'write')], now);
  assert.equal(between.state, 'between');
  assert.equal(between.index, 1);

  const finished = trackSummary([step('a', 'read', 'done'), step('b', 'write', 'skipped')], now);
  assert.equal(finished.state, 'finished');
  assert.equal(finished.position, '1 of 2 steps done');
  assert.equal(finished.word, 'Ended early');
  const clean = trackSummary([step('a', 'read', 'done'), step('b', 'write', 'done')], now);
  assert.equal(clean.position, '2 of 2 steps done');
  assert.equal(clean.word, 'Finished');
});

test('track segments and station text', () => {
  const steps = [step('a', 'read', 'done'), step('b', 'write', 'skipped'), step('c', 'write', 'running'), step('d', 'costly', 'done')];
  assert.deepEqual(steps.map((_, i) => segmentFilled(steps, i)), [true, true, false, false]);
  assert.equal(
    stationText({ label: 'Refund €84.00', targets: ['Camille Durand'], status: 'waiting' }, 4, 7, 'Needs approval'),
    'Step 5 of 7, waiting for approval: Refund €84.00: Camille Durand. Needs approval.'
  );
  assert.equal(stationText({ label: 'Read', status: 'nonsense' }, 0, 1), 'Step 1 of 1, not started: Read');
});

test('autonomy levels and locks', () => {
  assert.deepEqual(LEVELS.map((l) => l.id), ['watch', 'propose', 'approve', 'alone']);
  const refund = { id: 'refund', tier: 'costly', level: 'approve' };
  const label = { id: 'label', tier: 'write', level: 'alone' };
  assert.equal(maxLevelOf(refund), 'approve');
  assert.equal(maxLevelOf(label), 'alone');
  assert.equal(maxLevelOf({ tier: 'write', maxLevel: 'propose' }), 'propose');
  assert.equal(maxLevelOf({ tier: 'costly', maxLevel: 'bogus' }), 'approve');
  assert.equal(isLocked(refund, 'alone'), true);
  assert.equal(isLocked(refund, 'approve'), false);
  assert.equal(effectiveLevel({ tier: 'costly', level: 'alone' }), 'approve');
  assert.equal(effectiveLevel({ tier: 'read' }), 'watch');
  // arrows skip locked levels and wrap
  assert.equal(stepLevel(refund, 'approve', 1), 'watch');
  assert.equal(stepLevel(refund, 'watch', -1), 'approve');
  assert.equal(stepLevel(label, 'propose', 1), 'approve');
});

test('value tree: nested objects, arrays, long strings', () => {
  const rows = flattenValue({ order: '#4821', amount: 84, vip: false, note: null, customer: { name: 'Camille Durand', tags: ['vip', 'fr'] }, lines: [{ sku: 'A1', qty: 2 }] });
  assert.deepEqual(rows.map((r) => [r.depth, r.key, r.kind, r.text]), [
    [0, 'order', 'string', '#4821'],
    [0, 'amount', 'number', '84'],
    [0, 'vip', 'boolean', 'no'],
    [0, 'note', 'null', 'none'],
    [0, 'customer', 'object', ''],
    [1, 'name', 'string', 'Camille Durand'],
    [1, 'tags', 'list', 'vip, fr'],
    [0, 'lines', 'array', '1 item'],
    [1, '#1', 'object', ''],
    [2, 'sku', 'string', 'A1'],
    [2, 'qty', 'number', '2'],
  ]);
  assert.equal(rows[5].path, 'customer.name');
  assert.equal(rows[9].path, 'lines.#1.sku');

  const long = 'word '.repeat(100).trim();
  const cut = flattenValue({ body: long }, { maxString: 40 });
  assert.equal(cut[0].long, true);
  assert.ok(cut[0].text.endsWith('…'));
  assert.ok(cut[0].text.length <= 41);
  const full = flattenValue({ body: long }, { maxString: 40, expanded: new Set(['body']) });
  assert.equal(full[0].text, long);
  assert.equal(full[0].long, true);
});

test('value tree: extremes', () => {
  assert.deepEqual(flattenValue('plain').map((r) => [r.key, r.kind, r.text]), [['', 'string', 'plain']]);
  assert.deepEqual(flattenValue(null).map((r) => r.text), ['none']);
  assert.deepEqual(flattenValue({}).map((r) => r.text), ['empty']);
  assert.deepEqual(flattenValue({ a: [], b: {}, c: '' }).map((r) => r.text), ['empty list', 'empty', 'empty']);

  const many = flattenValue({ ids: Array.from({ length: 50 }, (_, i) => ({ id: i })) }, { maxItems: 5 });
  const more = many.find((r) => r.kind === 'more');
  assert.equal(more.text, 'Show 45 more');
  assert.equal(more.path, 'ids');
  assert.equal(many.filter((r) => r.kind === 'object').length, 5);
  const all = flattenValue({ ids: Array.from({ length: 50 }, (_, i) => ({ id: i })) }, { maxItems: 5, expanded: new Set(['ids']) });
  assert.equal(all.filter((r) => r.kind === 'object').length, 50);
  assert.equal(all.some((r) => r.kind === 'more'), false);

  const deep = flattenValue({ a: { b: { c: { d: 1 } } } }, { maxDepth: 2 });
  assert.equal(deep[deep.length - 1].text, '1 field, not shown');

  const loop = { name: 'x' };
  loop.self = loop;
  assert.equal(flattenValue(loop).find((r) => r.key === 'self').text, 'circular reference');

  assert.equal(toClipboardText('abc'), 'abc');
  assert.equal(toClipboardText({ a: 1 }), '{\n  "a": 1\n}');
  assert.equal(typeof toClipboardText(loop), 'string');
});

/* ---------- fixes after the design review ---------- */
import { groupSteps, foldSteps, trackDensity, levelDetail, recommendedOption, tierLabel as liveTierLabel, TIER_TEXT } from '../agent/_live-util.js';

const mk = (statuses) => statuses.map((status, i) => ({ id: `s${i + 1}`, label: `Step ${i + 1}`, tier: 'read', status }));
const shape = (g) => g.sections.map((s) => `${s.label}:${s.items.map((x) => x.index + 1).join('')}`).join(' | ');

test('steps are grouped honestly and stay in plan order', () => {
  // the reviewer's case: three done, the fourth failed, the fifth skipped
  const g = groupSteps(mk(['done', 'done', 'done', 'failed', 'skipped']));
  assert.equal(shape(g), 'Done:123 | Failed:4 | Skipped:5');
  assert.deepEqual(g.counts, { done: 3, now: 0, failed: 1, skipped: 1, next: 0 });
  // every step appears once, in its plan position
  assert.deepEqual(g.sections.flatMap((s) => s.items.map((x) => x.index)), [0, 1, 2, 3, 4]);

  assert.equal(shape(groupSteps(mk(['done', 'done', 'waiting', 'pending', 'pending']))), 'Done:12 | Now:3 | Next:45');
  assert.equal(shape(groupSteps(mk(['done', 'running', 'pending']))), 'Done:1 | Now:2 | Next:3');
  // a failure with nothing running: what is left was not run, it is not "next"
  assert.equal(shape(groupSteps(mk(['done', 'failed', 'pending', 'pending']))), 'Done:1 | Failed:2 | Not run:34');
  // a skipped step in the middle stays where the plan put it
  assert.equal(shape(groupSteps(mk(['done', 'skipped', 'done', 'running']))), 'Done:1 | Skipped:2 | Done:3 | Now:4');
  // unknown statuses count as not started
  assert.equal(shape(groupSteps(mk(['done', 'bogus']))), 'Done:1 | Next:2');
  assert.deepEqual(groupSteps(undefined).sections, []);
});

test('short runs never fold; long ones fold only when it saves rows', () => {
  assert.deepEqual(foldSteps(mk(['done', 'done', 'done', 'done', 'running'])), { earlier: 0, later: 0 });
  assert.deepEqual(foldSteps(mk([...Array(5).fill('done'), 'failed', 'pending', 'pending'])), { earlier: 0, later: 0 }, '8 steps is under the threshold');
  assert.deepEqual(foldSteps(mk([...Array(7).fill('done'), 'failed', ...Array(6).fill('pending')])), { earlier: 4, later: 0 });
  assert.deepEqual(foldSteps(mk([...Array(5).fill('done'), 'running', ...Array(4).fill('pending')])), { earlier: 0, later: 0 }, 'hiding 2 is not worth a button');
  assert.deepEqual(foldSteps(mk(['running', ...Array(12).fill('pending')])), { earlier: 0, later: 6 });
  assert.deepEqual(foldSteps(mk(Array(12).fill('done'))), { earlier: 0, later: 0 }, 'a finished run is one section and stays whole');
});

test('a run held for the user never reads "Up next"', () => {
  const steps = [step('a', 'read', 'done'), step('b', 'costly')];
  assert.equal(trackSummary(steps, 0).word, 'Up next');
  const q = trackSummary(steps, 0, { blocked: 'question' });
  assert.equal(q.state, 'blocked');
  assert.equal(q.word, 'Waiting for your answer');
  assert.equal(q.index, 1);
  assert.equal(trackSummary(steps, 0, { blocked: 'plan' }).word, 'Plan waiting for your review');
  assert.equal(trackSummary(steps, 0, { blocked: 'Waiting for Finance' }).word, 'Waiting for Finance');
  // a step that says more wins over the host's flag
  assert.equal(trackSummary([step('a', 'read', 'running')], 0, { blocked: 'question' }).state, 'running');
  assert.equal(trackSummary([step('a', 'read', 'done')], 0, { blocked: 'question' }).state, 'finished');
});

test('a finished run says it once', () => {
  assert.equal(trackSummary([step('a', 'read', 'done'), step('b', 'write', 'done')], 0).closing, 'All 2 steps done');
  assert.equal(trackSummary([step('a', 'read', 'done')], 0).closing, 'All 1 step done');
  assert.equal(trackSummary([step('a', 'read', 'done'), step('b', 'write', 'skipped'), step('c', 'write', 'skipped')], 0).closing, '1 of 3 steps done, 2 skipped');
  assert.equal(trackSummary([step('a', 'read', 'running')], 0).closing, '');
});

test('the track gives up detail in steps', () => {
  assert.equal(trackDensity(1211, 7), 'full');
  assert.equal(trackDensity(1211, 14), 'mid');
  assert.equal(trackDensity(880, 14), 'lean');
  assert.equal(trackDensity(288, 7), 'dense');
  assert.equal(trackDensity(0, 7), 'full');
  assert.equal(trackDensity(500, 0), 'full');
});

test('what a level means depends on the tier', () => {
  assert.doesNotMatch(levelDetail('alone', 'read'), /undo/i);
  assert.match(levelDetail('alone', 'read'), /Nothing is changed/);
  assert.match(levelDetail('alone', 'write'), /receipt you can undo/);
  assert.match(levelDetail('approve', 'costly'), /no undo/);
  for (const t of ['read', 'write', 'costly']) for (const l of LEVELS) assert.ok(levelDetail(l.id, t).length > 10);
  assert.equal(levelDetail('bogus', 'bogus'), levelDetail('watch', 'read'));
});

test('a question may recommend an option', () => {
  const options = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B', recommended: true }];
  assert.equal(recommendedOption({ options }), 'b');
  assert.equal(recommendedOption({ options, recommended: 'a' }), 'a');
  assert.equal(recommendedOption({ options: [{ id: 'a' }], recommended: 'zz' }), '');
  assert.equal(recommendedOption({ options: [{ id: 'a' }] }), '');
  assert.equal(recommendedOption(undefined), '');
});

test('one tier vocabulary', () => {
  assert.deepEqual(Object.keys(TIER_TEXT), ['read', 'write', 'costly']);
  assert.equal(liveTierLabel('write'), 'Reversible');
  assert.equal(liveTierLabel('costly', { ran: true }), 'Needed approval');
  assert.equal(trackSummary([step('a', 'costly', 'waiting')], 0).word, 'Waiting for your approval');
});

test('a running step is never told in the past tense', async () => {
  const { stepTierLabel } = await import('../agent/_tiers.js');
  const run = (status, approval) => stepTierLabel({ id: 'r', tier: 'costly', status, approval });
  assert.equal(run('pending'), 'Needs approval');
  assert.equal(run('pending', 'approved'), 'Approved by you');
  assert.equal(run('running', 'approved'), 'With your approval');
  assert.equal(run('running', 'edited'), 'With your changes');
  assert.equal(run('running'), 'With approval');
  assert.equal(run('done', 'approved'), 'Needed approval');
  assert.equal(stepTierLabel({ id: 'r', tier: 'costly', status: 'running' }, [{ stepId: 'r', status: 'approved' }]), 'With your approval');
});

test('station shapes do not read a radius token, so a brand cannot change them', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../agent/run-track.js', import.meta.url), 'utf8');
  assert.match(src, /read: html`<circle /); assert.match(src, /write: html`<rect [^`]*rx="1\.5"/); assert.match(src, /costly: html`<path d="M12 1\.5/);
  for (const line of src.split('\n')) if (/^\s*\.(node|shape|ring|stn)\b/.test(line)) assert.doesNotMatch(line, /radius/, line.trim());
  const steps = readFileSync(new URL('../agent/steps.js', import.meta.url), 'utf8');
  for (const line of steps.split('\n')) if (/^\s*\.mark\b.*border-radius/.test(line)) assert.match(line, /border-radius: 50%/, line.trim());
});

test('a step’s label never shares its line with the tier in a narrow list', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../agent/steps.js', import.meta.url), 'utf8');
  const at = (px) => src.match(new RegExp(`@container \\(max-width: ${px}px\\) \\{\\n([\\s\\S]*?)\\n    \\}`))?.[1] || '';
  // Measured in Bonk and Segfault: beside a time and a tier chip the label had 32 px at 401 and was still cramped at 520.
  assert.match(at(540), /\.lab \{ grid-column: 1 \/ 4; \}/);
  assert.match(at(540), /\.tgl \.tier \{ grid-area: 2 \//);
  assert.match(at(540), /\.dur \{ grid-area: 2 \//);
  assert.match(at(400), /\.tgl \.tier \{ display: none; \}/);
  assert.ok(src.indexOf('max-width: 540px') < src.indexOf('max-width: 400px'), 'the narrower rule comes last, or it loses');
});

test('a finished run never says "left" under a meter', () => {
  const m = meterState(41000, 300000);
  assert.equal(meterHint(m, '4 min 19 s', false).text, '13% used, 4 min 19 s left');
  assert.equal(meterHint(m, '4 min 19 s', true).text, '13% of the limit used');
  assert.doesNotMatch(meterHint(meterState(290000, 300000), '10 s', true).text, /left/);
  assert.deepEqual(meterHint(meterState(300000, 300000), '0 s', true), { alert: true, text: 'Limit reached' });
  assert.equal(meterHint(meterState(250000, 300000), '50 s', false).alert, true);
});

test('approval arguments that hold money are recognised', () => {
  assert.equal(isMoneyArg('amount', 84), true);
  assert.equal(isMoneyArg('Total', '12.5'), true);
  assert.equal(isMoneyArg('order', '#4821'), false);
  assert.equal(isMoneyArg('amount', 'all'), false);
  assert.equal(isMoneyArg('amount', ''), false);
  assert.equal(isMoneyArg('qty', 3), false);
  assert.equal(isMoneyArg('credit', 15, { format: 'money' }), true);
  assert.equal(isMoneyArg('amount', 3, { format: 'number' }), false);
});
