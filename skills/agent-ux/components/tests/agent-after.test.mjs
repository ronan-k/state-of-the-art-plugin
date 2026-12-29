// Pure logic of the "after it acted" components. Run: node --test tests/agent-after.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  toMs, plural, clock, formatTokens, pct, originOf, safeHref, dayLabel, elapsed,
  receiptCounts, matchesQuery, filterReceipts, filterCounts, sortReceipts, groupReceipts, countsPhrase,
  groupSummary, awaySummary, timelineSummary, noMatchLabel,
  sourceIndex, sourcedFacts, resumeStep, failurePosition, restoreSummary,
  groupTasks, taskSummary, moveItem, contextBreakdown,
  planReading, undoReading, undoFlag, undoTotals, escalationReading, stopsReading, whyReading,
  trendReading, sparkPoints, trustRows,
} from '../agent/_after-util.js';

const at = (h, m, day = 18) => new Date(2026, 11, day, h, m).getTime();
const NOW = at(16, 0);
const R = (id, h, m, status = 'done', tier = 'write', extra = {}) => ({ id, action: `Action ${id}`, target: 'Ticket #1', tier, status, at: at(h, m), agent: 'Refund agent', ...extra });

test('toMs accepts ms, numeric strings, ISO strings and dates', () => {
  assert.equal(toMs(1000), 1000);
  assert.equal(toMs('1000'), 1000);
  assert.equal(toMs('2026-12-18T10:00:00Z'), Date.UTC(2026, 11, 18, 10));
  assert.equal(toMs(new Date(5)), 5);
  assert.ok(Number.isNaN(toMs('')));
  assert.ok(Number.isNaN(toMs(undefined)));
});

test('plural and clock', () => {
  assert.equal(plural(1, 'action'), '1 action');
  assert.equal(plural(0, 'action'), '0 actions');
  assert.equal(plural(2, 'reply', 'replies'), '2 replies');
  assert.equal(clock(at(9, 5)), '09:05');
  assert.equal(clock('nope'), '');
});

test('formatTokens', () => {
  assert.equal(formatTokens(0), '0');
  assert.equal(formatTokens(842), '842');
  assert.equal(formatTokens(1000), '1k');
  assert.equal(formatTokens(1240), '1.2k');
  assert.equal(formatTokens(12_449), '12.4k');
  assert.equal(formatTokens(99_999), '99.9k');
  assert.equal(formatTokens(128_000), '128k');
  assert.equal(formatTokens(200_000), '200k');
  assert.equal(formatTokens(1_250_000), '1.2M');
  assert.equal(formatTokens(-5), '0');
  assert.equal(formatTokens(undefined), '0');
});

test('pct guards against a zero denominator', () => {
  assert.equal(pct(7, 9), 78);
  assert.equal(pct(1, 0), 0);
});

test('originOf extracts the host', () => {
  assert.equal(originOf('https://www.dhl.com/track?x=1'), 'dhl.com');
  assert.equal(originOf('http://help.maison-lune.example/refunds#late'), 'help.maison-lune.example');
  assert.equal(originOf('crm.example.org/orders/4821'), 'crm.example.org');
  assert.equal(originOf('mailto:camille@durand.example'), 'durand.example');
  assert.equal(originOf('#local'), '');
  assert.equal(originOf('/orders/4821'), '');
  assert.equal(originOf('javascript:alert(1)'), '');
  assert.equal(originOf(''), '');
  assert.equal(originOf(null), '');
});

test('safeHref keeps web, mail and same-page links only', () => {
  assert.equal(safeHref('https://a.example/x'), 'https://a.example/x');
  assert.equal(safeHref('#orders'), '#orders');
  assert.equal(safeHref('/orders/1'), '/orders/1');
  assert.equal(safeHref('mailto:a@b.example'), 'mailto:a@b.example');
  assert.equal(safeHref('javascript:alert(1)'), '');
  assert.equal(safeHref(' JavaScript:alert(1)'), '');
  assert.equal(safeHref('data:text/html,x'), '');
  assert.equal(safeHref('//evil.example'), '');
  assert.equal(safeHref(undefined), '');
});

test('dayLabel', () => {
  assert.equal(dayLabel(at(9, 0), NOW), 'Today');
  assert.equal(dayLabel(at(23, 50, 17), NOW), 'Yesterday');
  assert.equal(dayLabel(at(9, 0, 16), NOW), 'Wed 16 Dec');
});

test('elapsed', () => {
  assert.equal(elapsed(4000), '4 s');
  assert.equal(elapsed(80_000), '1 min 20 s');
  assert.equal(elapsed(7_500_000), '2 h 05');
});

test('receiptCounts counts statuses and tiers, unknowns never lost', () => {
  const c = receiptCounts([R(1, 9, 0), R(2, 9, 1, 'failed', 'costly'), R(3, 9, 2, 'weird', 'odd'), R(4, 9, 3, 'undone', 'read')]);
  assert.equal(c.total, 4);
  assert.deepEqual(c.status, { done: 2, running: 0, undone: 1, failed: 1 });
  assert.deepEqual(c.tier, { read: 2, write: 1, costly: 1 });
});

test('matchesQuery is case and accent insensitive and needs every word', () => {
  const r = { action: 'Refunded order #4821', target: 'Camille Durand · 84,00 €', agent: 'Refund agent' };
  assert.ok(matchesQuery(r, ''));
  assert.ok(matchesQuery(r, 'camille 4821'));
  assert.ok(matchesQuery({ action: 'Emailed Léa' }, 'lea'));
  assert.ok(!matchesQuery(r, 'camille 9999'));
});

test('filterReceipts and filterCounts', () => {
  const rs = [R(1, 9, 0), R(2, 9, 1, 'failed', 'costly'), R(3, 9, 2, 'failed', 'write'), R(4, 9, 3, 'running', 'read'), R(5, 9, 4, 'done', 'costly', { action: 'Refunded Camille' })];
  assert.deepEqual(filterReceipts(rs, { statuses: ['failed'] }).map((r) => r.id), [2, 3]);
  assert.deepEqual(filterReceipts(rs, { statuses: ['failed'], tiers: ['costly'] }).map((r) => r.id), [2]);
  assert.deepEqual(filterReceipts(rs, { statuses: ['failed', 'running'] }).map((r) => r.id), [2, 3, 4]);
  assert.deepEqual(filterReceipts(rs, { query: 'camille' }).map((r) => r.id), [5]);
  assert.equal(filterReceipts(rs, {}).length, 5);

  const c = filterCounts(rs, { statuses: ['failed'], tiers: ['costly'] });
  // status chips are counted with the tier filter applied, tier chips with the status filter applied
  assert.deepEqual(c.status, { done: 1, running: 0, undone: 0, failed: 1 });
  assert.deepEqual(c.tier, { read: 0, write: 1, costly: 1 });
  assert.equal(c.shown, 1);
  assert.equal(c.total, 5);
});

test('sortReceipts does not mutate and orders both ways', () => {
  const rs = [R(1, 9, 5), R(2, 9, 0), R(3, 9, 9)];
  assert.deepEqual(sortReceipts(rs).map((r) => r.id), [3, 1, 2]);
  assert.deepEqual(sortReceipts(rs, 'oldest').map((r) => r.id), [2, 1, 3]);
  assert.deepEqual(rs.map((r) => r.id), [1, 2, 3]);
});

test('groupReceipts splits on a time gap, on the day, and at the moment the user left', () => {
  const rs = sortReceipts([
    R('a', 9, 0, 'done', 'write', { at: at(9, 0, 17) }),
    R('b', 9, 10), R('c', 9, 20),
    R('d', 14, 2), R('e', 14, 30, 'failed'), R('f', 15, 40),
  ], 'oldest');
  const groups = groupReceipts(rs, { since: at(13, 0), now: NOW });
  assert.equal(groups.length, 3);
  assert.deepEqual(groups.map((g) => g.items.map((r) => r.id).join('')), ['a', 'bc', 'def']);
  assert.deepEqual(groups.map((g) => g.day), ['Yesterday', 'Today', 'Today']);
  assert.deepEqual(groups.map((g) => g.away), [false, false, true]);
  assert.equal(groups[2].from, at(14, 2));
  assert.equal(groups[2].to, at(15, 40));
  assert.equal(groups[2].counts.status.failed, 1);

  // b and c are 10 min apart: one group at the default 30 min gap, two at 5 min.
  // The away stretch (d, e, f) stays whole even though e and f are 70 min apart.
  assert.deepEqual(groupReceipts(rs, { since: at(13, 0), now: NOW, gapMs: 5 * 60_000 }).map((g) => g.items.length), [1, 1, 1, 3]);
  // without `since`, the 70 min gap splits it
  assert.deepEqual(groupReceipts(rs, { now: NOW }).map((g) => g.items.length), [1, 2, 2, 1]);
  // newest-first input gives the same groups in reverse
  const rev = groupReceipts(sortReceipts(rs), { since: at(13, 0), now: NOW });
  assert.deepEqual(rev.map((g) => g.items.length), [3, 2, 1]);
  assert.equal(rev[0].from, at(14, 2));
  assert.equal(groupReceipts([]).length, 0);
});

test('groupSummary and awaySummary read like a sentence', () => {
  const items = [R(1, 14, 2), R(2, 14, 30, 'failed'), ...Array.from({ length: 7 }, (_, i) => R(10 + i, 15, i)), ];
  items[8].at = at(15, 40);
  assert.equal(awaySummary(items), 'While you were away, 14:02 to 15:40: 9 actions, 1 failed');
  assert.equal(awaySummary([]), 'Nothing happened while you were away');
  const [g] = groupReceipts([R(1, 9, 10), R(2, 9, 12, 'undone'), R(3, 9, 13, 'running')], { now: NOW });
  assert.equal(groupSummary(g), 'Today, 09:10 to 09:13: 3 actions, 1 undone, 1 still running');
  const [one] = groupReceipts([R(1, 9, 10)], { now: NOW });
  assert.equal(groupSummary(one), 'Today, 09:10: 1 action');
  const [y] = groupReceipts([R(1, 9, 10, 'done', 'write', { at: at(22, 0, 17) })], { now: NOW, since: at(18, 0, 17) });
  assert.equal(groupSummary(y), 'While you were away, Yesterday, 22:00: 1 action');
  assert.equal(countsPhrase(receiptCounts([])), '0 actions');
});

test('timelineSummary gives totals and what needs attention', () => {
  const rs = [R(1, 9, 0, 'done', 'write', { undoUntil: NOW + 60_000 }), R(2, 9, 1, 'done', 'write', { undoUntil: NOW - 1 }), R(3, 9, 2, 'failed'), R(4, 9, 3, 'running'), R(5, 9, 4, 'undone')];
  const s = timelineSummary(rs, NOW);
  assert.equal(s.text, '5 actions: 2 done, 1 running, 1 undone, 1 failed');
  assert.deepEqual(s.attention, ['1 failed', '1 still running']);
  assert.equal(s.undoable, 1);
  assert.equal(timelineSummary([]).text, 'No actions yet');
  assert.deepEqual(timelineSummary([R(1, 9, 0)], NOW).attention, []);
});

test('noMatchLabel names what is missing', () => {
  assert.equal(noMatchLabel({ statuses: ['failed'] }), 'No failed actions');
  assert.equal(noMatchLabel({ statuses: ['failed'], tiers: ['costly'] }), 'No failed actions in the tier “Needs approval”');
  assert.equal(noMatchLabel({ tiers: ['write'] }), 'No actions in the tier “Reversible”');
  assert.equal(noMatchLabel({ query: ' camille ' }), 'No actions match “camille”');
  assert.equal(noMatchLabel({ statuses: ['failed', 'undone'] }), 'No actions match these filters');
});

test('evidence helpers', () => {
  const ev = { facts: [{ text: 'a', sourceIds: ['s2'] }, { text: 'b', sourceIds: ['gone'] }, { text: 'c' }], sources: [{ id: 's1' }, { id: 's2' }] };
  assert.deepEqual(sourceIndex(ev.sources), { s1: 1, s2: 2 });
  assert.equal(sourcedFacts(ev), 1);
  assert.equal(sourcedFacts(null), 0);
});

test('failure and checkpoint wording', () => {
  const f = { done: ['a', 'b', 'c'], notDone: ['d', 'e', 'f'] };
  assert.equal(resumeStep(f), 4);
  assert.equal(failurePosition(f), 'Stopped at step 4 of 6');
  assert.equal(failurePosition({ done: ['a'], notDone: [] }), 'All 1 step ran');
  assert.equal(failurePosition({}), '');
  assert.equal(restoreSummary({ restores: 3, discards: 2 }), 'Restores 3 files, discards 2 later steps');
  assert.equal(restoreSummary({ restores: 1, discards: 1, unit: 'record' }), 'Restores 1 record, discards 1 later step');
  assert.equal(restoreSummary({}), 'Restores this state, nothing later to discard');
});

test('groupTasks puts "Needs you" first and drops empty groups', () => {
  const tasks = [
    { id: 1, status: 'done', updatedAt: 1 }, { id: 2, status: 'running', updatedAt: 2 },
    { id: 3, status: 'needs-you', updatedAt: 3 }, { id: 4, status: 'needs-you', updatedAt: 9 },
    { id: 5, status: 'mystery', updatedAt: 4 }, { id: 6, status: 'failed', updatedAt: 5 },
  ];
  const g = groupTasks(tasks);
  assert.deepEqual(g.map((x) => x.status), ['needs-you', 'failed', 'running', 'queued', 'done']);
  assert.deepEqual(g[0].tasks.map((t) => t.id), [4, 3]);
  assert.deepEqual(g[3].tasks.map((t) => t.id), [5]);
  assert.deepEqual(groupTasks([{ id: 1, status: 'done' }]).map((x) => x.label), ['Done']);
  assert.equal(taskSummary(tasks), '6 tasks: 2 need you, 1 failed, 1 running, 1 done');
  assert.equal(taskSummary([{ status: 'needs-you' }]), '1 task: 1 needs you');
  assert.equal(taskSummary([]), 'No tasks');
});

test('moveItem', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 1, 1), ['a', 'c', 'b']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c']);
  const src = ['a', 'b'];
  assert.notEqual(moveItem(src, 0, 1), src);
  assert.deepEqual(src, ['a', 'b']);
});

test('contextBreakdown sums categories and sets the level', () => {
  const b = contextBreakdown({ total: 200_000, categories: { system: 6000, tools: 22_000, conversation: 96_000, files: 18_000 } });
  assert.equal(b.used, 142_000);
  assert.equal(b.free, 58_000);
  assert.equal(b.pct, 71);
  assert.equal(b.level, 'ok');
  assert.equal(b.text, '142k of 200k tokens used, 71%');
  assert.equal(b.segments.length, 4);
  assert.equal(b.segments[2].pct, 48);
  assert.equal(contextBreakdown({ total: 200_000, categories: { conversation: 170_000 } }).level, 'high');
  assert.equal(contextBreakdown({ total: 200_000, categories: { conversation: 196_000 } }).level, 'full');
  assert.equal(contextBreakdown({ total: 200_000, categories: { conversation: 120_000 } }, 0.5).level, 'high');
  const none = contextBreakdown(null);
  assert.equal(none.used, 0);
  assert.equal(none.text, 'Context size unknown');
  assert.equal(contextBreakdown({ total: 100, categories: { files: 250 } }).free, 0);
});

test('trust metric readings', () => {
  assert.equal(planReading({ proposed: 9, acceptedUnchanged: 7 }), '7 of 9 plans accepted unchanged');
  assert.equal(planReading({ proposed: 1, acceptedUnchanged: 1 }), '1 of 1 plan accepted unchanged');
  assert.equal(planReading({}), 'No plans proposed yet');
  assert.equal(undoReading({ type: 'Refunds', actions: 42, undone: 2 }), '2 of 42 refunds undone');
  assert.equal(undoReading({ type: 'Refunds', actions: 0, undone: 0 }), 'No refunds yet');
  assert.equal(escalationReading({ total: 6, succeeded: 5 }), '5 of 6 escalations then succeeded');
  assert.equal(escalationReading({ total: 0 }), 'No escalations');
  assert.equal(stopsReading({ runs: 58, stopped: 3 }), '3 of 58 runs stopped mid-run');
  assert.equal(whyReading({ runs: 58, requests: 4 }), '4 “why did it do that?” requests in 58 runs');
  assert.equal(whyReading({ runs: 58, requests: 1 }), '1 “why did it do that?” request in 58 runs');
});

test('undoFlag flags a task type undone often, not a tiny sample', () => {
  assert.equal(undoFlag({ actions: 18, undone: 5 }), true);
  assert.equal(undoFlag({ actions: 42, undone: 2 }), false);
  assert.equal(undoFlag({ actions: 3, undone: 2 }), false);
  assert.equal(undoFlag({ actions: 20, undone: 3 }), true); // exactly 15%
  assert.equal(undoFlag({ actions: 20, undone: 3 }, 0.2), false);
  const t = undoTotals([{ type: 'Refunds', actions: 42, undone: 2 }, { type: 'Address changes', actions: 18, undone: 5 }]);
  assert.deepEqual(t, { actions: 60, undone: 7, flagged: ['Address changes'] });
});

test('trendReading respects the target direction', () => {
  assert.equal(trendReading([60, 62, 70, 78, 80], 'up'), 'improving');
  assert.equal(trendReading([60, 62, 70, 78, 80], 'down'), 'worsening');
  assert.equal(trendReading([8, 7, 5, 4], 'down'), 'improving');
  assert.equal(trendReading([50, 51, 50, 51], 'up'), 'steady');
  assert.equal(trendReading([5], 'up'), '');
  assert.equal(trendReading([0, 0, 0], 'down'), 'steady');
});

test('sparkPoints stays inside the box', () => {
  const pts = sparkPoints([1, 3, 2], 72, 20);
  assert.equal(pts.length, 3);
  assert.deepEqual(pts[0], [1, 19]);
  assert.deepEqual(pts[1], [36, 1]);
  assert.deepEqual(pts[2], [71, 10]);
  assert.deepEqual(sparkPoints([4, 4], 72, 20), [[1, 10], [71, 10]]);
  assert.deepEqual(sparkPoints([4], 72, 20), [[36, 10]]);
  assert.deepEqual(sparkPoints([]), []);
});

test('trustRows builds one row per measure with a reading and a direction', () => {
  const rows = trustRows({
    plans: { proposed: 9, acceptedUnchanged: 7, trend: [50, 60, 78] },
    undo: [{ type: 'Refunds', actions: 42, undone: 2 }, { type: 'Address changes', actions: 18, undone: 5 }],
    undoTrend: [14, 13, 12],
    escalations: { total: 6, succeeded: 5 },
    stops: { runs: 58, stopped: 3, trend: [2, 4, 6] },
    why: { runs: 58, requests: 4 },
  });
  assert.deepEqual(rows.map((r) => r.key), ['plans', 'undo', 'escalations', 'stops', 'why']);
  assert.equal(rows[0].value, 78);
  assert.equal(rows[0].direction, 'improving');
  assert.equal(rows[1].reading, '7 of 60 actions undone');
  assert.equal(rows[1].value, 12);
  assert.equal(rows[1].flag, '1 task type is undone often');
  assert.equal(rows[1].direction, 'improving');
  assert.equal(rows[2].direction, '');
  assert.equal(rows[3].direction, 'worsening');
  assert.equal(rows[4].value, 4);
  assert.deepEqual(trustRows({}), []);
});

/* ---------- fixes after the design review ---------- */
import { receiptWording, editedNote, retryPlan, placeCard, normalizePending, tierLabel as afterTierLabel } from '../agent/_after-util.js';

test('timeline summary states what is pending first and is never calm while something waits', () => {
  const NOW2 = Date.UTC(2026, 11, 18, 15, 0);
  const done = [{ id: 1, action: 'Labelled ticket', tier: 'write', status: 'done', at: NOW2 - 60000 }];
  const calm = timelineSummary(done, NOW2);
  assert.equal(calm.calm, true);
  assert.equal(calm.waiting, '');
  assert.deepEqual(calm.pending, []);

  const one = timelineSummary(done, NOW2, [{ kind: 'approval', label: 'Camille Durand: approval needed' }]);
  assert.equal(one.calm, false);
  assert.equal(one.waiting, 'Waiting for you'); // the item itself is listed under it, never joined with a colon
  assert.deepEqual(one.pending, [{ kind: 'approval', label: 'Camille Durand: approval needed' }]);
  assert.deepEqual(one.attention, []);

  const two = timelineSummary(done, NOW2, [{ kind: 'question', label: 'A' }, { kind: 'failure', label: 'B' }]);
  assert.equal(two.waiting, '2 things are waiting for you');
  assert.equal(two.calm, false);

  // a failed or running receipt is not calm either, pending or not
  assert.equal(timelineSummary([{ id: 2, action: 'x', status: 'failed', at: NOW2 }], NOW2).calm, false);
  // nothing recorded yet, but something waits: still said
  const empty = timelineSummary([], NOW2, [{ kind: 'plan', label: 'Hugo Marchand: plan to review' }]);
  assert.equal(empty.text, 'No actions yet');
  assert.equal(empty.waiting, 'Waiting for you');
  assert.equal(empty.calm, false);
});

test('normalizePending tolerates junk and fills a missing label or kind', () => {
  assert.deepEqual(normalizePending(undefined), []);
  assert.deepEqual(normalizePending('nope'), []);
  assert.deepEqual(normalizePending([null, { kind: 'plan' }, { kind: 'weird', label: ' x ' }]), [
    { kind: 'plan', label: 'plan to review' },
    { kind: 'approval', label: 'x' },
  ]);
});

test('a failed receipt is not worded as if it happened', () => {
  assert.deepEqual(receiptWording({ action: 'Refunded order #4907', status: 'done' }), { title: 'Refunded order #4907', status: 'Done', spoken: 'Done: Refunded order #4907' });
  const bare = receiptWording({ action: 'Refunded order #4907', status: 'failed' });
  assert.equal(bare.title, 'Not done: Refunded order #4907');
  assert.equal(bare.spoken, 'Failed, not done: Refunded order #4907');
  const told = receiptWording({ action: 'Refunded order #4907', status: 'failed', attempted: 'Refund order #4907' });
  assert.equal(told.title, 'Refund order #4907');
  assert.equal(told.spoken, 'Failed: Refund order #4907');
  // attempted is only used on a failure
  assert.equal(receiptWording({ action: 'Refunded', status: 'done', attempted: 'Refund' }).title, 'Refunded');
});

test('editedNote shows what the operator changed', () => {
  assert.equal(editedNote('amount (€): 84 → 60'), 'Edited by you: amount (€): 84 → 60');
  assert.equal(editedNote(['amount: 84 → 60', ' reason: late → damaged ']), 'Edited by you: amount: 84 → 60, reason: late → damaged');
  assert.equal(editedNote(''), '');
  assert.equal(editedNote(undefined), '');
  assert.equal(editedNote('   '), '');
});

test('the retry label follows the data', () => {
  const done = ['a', 'b', 'c'];
  // finished steps kept, no separate resume: retry the failed step
  assert.deepEqual(retryPlan({ done, notDone: ['d', 'e'], canRetry: true, canResume: false }), { fromStep: 4, label: 'Retry step 4', doing: 'Retrying step 4' });
  // resume is offered and already continues from step 4: retry means starting over, and says so
  assert.deepEqual(retryPlan({ done, notDone: ['d', 'e'], canRetry: true, canResume: true }), { fromStep: 1, label: 'Start over from step 1', doing: 'Starting over from step 1' });
  // nothing ran
  assert.equal(retryPlan({ done: [], notDone: ['a', 'b'], canRetry: true }).label, 'Retry from step 1');
  assert.equal(retryPlan({ done: [], notDone: ['a'], canRetry: true }).label, 'Retry');
  // the host decides
  assert.deepEqual(retryPlan({ done, notDone: ['d', 'e'], retryFrom: 2 }), { fromStep: 2, label: 'Retry from step 2', doing: 'Retrying from step 2' });
  assert.equal(retryPlan({ done, notDone: ['d'], retryFrom: 4, retryLabel: 'Try the refund again' }).label, 'Try the refund again');
  assert.equal(retryPlan({ done, notDone: ['d'], retryFrom: 99 }).fromStep, 4);
  assert.equal(retryPlan(undefined).fromStep, 1);
});

test('a citation card starts at its marker and stays inside its block of text', () => {
  const box = { left: 268, right: 800 };
  // in the middle: starts just left of the marker
  assert.equal(placeCard({ marker: { left: 400 }, width: 340, box, viewport: 1280 }).left, 388);
  // near the left edge of the block: never left of it
  assert.equal(placeCard({ marker: { left: 270 }, width: 340, box, viewport: 1280 }).left, 268);
  // near the right edge: pulled back inside
  assert.equal(placeCard({ marker: { left: 790 }, width: 340, box, viewport: 1280 }).left, 460);
  // block narrower than the card: only the viewport limits it
  assert.equal(placeCard({ marker: { left: 20 }, width: 340, box: { left: 16, right: 200 }, viewport: 375 }).left, 8);
  assert.equal(placeCard({ marker: { left: 300 }, width: 340, box: null, viewport: 375 }).left, 27);
});

test('tier names come from one place, past tense for what already ran', () => {
  assert.equal(afterTierLabel('costly'), 'Needs approval');
  assert.equal(afterTierLabel('costly', { ran: true }), 'Needed approval');
  assert.equal(afterTierLabel('read', { ran: true }), 'Read only');
  assert.equal(afterTierLabel('nonsense'), 'Read only');
  assert.equal(noMatchLabel({ tiers: ['write'] }), 'No actions in the tier “Reversible”');
});

import { showFilters } from '../agent/_after-util.js';
test('timeline filters: auto shows them from 8 receipts, always and never win', () => {
  assert.equal(showFilters('auto', 3), false);
  assert.equal(showFilters('auto', 7), false);
  assert.equal(showFilters('auto', 8), true);
  assert.equal(showFilters(undefined, 20), true);
  assert.equal(showFilters('always', 0), true);
  assert.equal(showFilters('never', 500), false);
});
