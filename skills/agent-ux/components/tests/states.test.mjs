// node --test tests/states.test.mjs
// Pure logic of the states library, driven by a fake clock. No DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { fakeClock } from '../states/clock.js';
import { createAsync, countOf } from '../states/async-machine.js';
import { backoffDelay, createRetry } from '../states/backoff.js';
import { createToastQueue } from '../states/toast-queue.js';
import { undoable } from '../states/undoable.js';
import { progressText, plural, formatElapsed, formatCountdown, spokenCountdown, asyncMessage, inlineEditText } from '../states/format.js';

/** Let every pending promise callback run. */
const flush = () => new Promise((r) => setImmediate(r));

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

/** A load() whose every call is resolved by hand. */
function manualLoad() {
  const calls = [];
  const load = (ctx) => {
    const d = deferred();
    calls.push({ ...d, signal: ctx.signal, attempt: ctx.attempt });
    return d.promise;
  };
  return { load, calls };
}

function views(machine) {
  const seen = [];
  machine.subscribe((s) => { if (seen[seen.length - 1] !== s.view) seen.push(s.view); });
  return seen;
}

/* ---------- async machine: flicker rules ---------- */

test('a fast response never shows loading UI', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });
  const seen = views(m);

  m.run();
  await flush();
  assert.equal(m.state.status, 'loading', 'status is loading at once (for aria-busy)');
  assert.equal(m.state.view, 'idle', 'but nothing is shown yet');
  assert.equal(m.state.busy, true);

  clock.advance(100);
  calls[0].resolve(['a', 'b']);
  await flush();
  assert.equal(m.state.view, 'ready');
  assert.equal(m.state.busy, false);

  clock.advance(1000);
  assert.deepEqual(seen, ['idle', 'ready'], 'loading was never a view');
});

test('a slow response shows loading after the delay and keeps it at least minVisible', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock, delay: 150, minVisible: 400 });

  m.run();
  await flush();
  clock.advance(149);
  assert.equal(m.state.view, 'idle');
  clock.advance(1);
  assert.equal(m.state.view, 'loading', 'shown at 150 ms');

  clock.advance(50); // t = 200: the data arrives 50 ms after the skeleton appeared
  calls[0].resolve(['a']);
  await flush();
  assert.equal(m.state.view, 'loading', 'held: only 50 ms on screen');

  clock.advance(349); // t = 549
  assert.equal(m.state.view, 'loading');
  clock.advance(1); // t = 550 = 150 + 400
  assert.equal(m.state.view, 'ready');
  assert.deepEqual(m.state.data, ['a']);
});

test('loading UI that has already been up long enough is replaced at once', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });
  m.run();
  await flush();
  clock.advance(2000);
  assert.equal(m.state.view, 'loading');
  calls[0].resolve([1, 2, 3]);
  await flush();
  assert.equal(m.state.view, 'ready');
});

test('results are classified as empty, partial and error', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });

  m.run(); await flush();
  calls[0].resolve([]); await flush();
  assert.equal(m.state.view, 'empty');

  m.run(); await flush();
  calls[1].resolve({ items: [1, 2], failed: ['#4821'] }); await flush();
  assert.equal(m.state.view, 'partial');
  assert.equal(countOf(m.state.data), 2);

  m.run(); await flush();
  calls[2].reject(new Error('503')); await flush();
  assert.equal(m.state.view, 'error');
  assert.equal(m.state.error.message, '503');
  assert.equal(m.state.stale, true, 'the previous data is still there');
  assert.deepEqual(m.state.data.items, [1, 2]);
});

test('refreshing keeps the stale data visible', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });
  m.run(); await flush();
  calls[0].resolve(['old']); await flush();

  m.run(); await flush();
  assert.equal(m.state.status, 'refreshing');
  assert.equal(m.state.view, 'ready', 'no indicator before the delay');
  assert.deepEqual(m.state.data, ['old']);
  clock.advance(150);
  assert.equal(m.state.view, 'refreshing');
  assert.deepEqual(m.state.data, ['old']);

  clock.advance(500);
  calls[1].resolve(['new']); await flush();
  assert.equal(m.state.view, 'ready');
  assert.deepEqual(m.state.data, ['new']);
});

/* ---------- async machine: latest wins ---------- */

test('a superseded request is aborted and its result ignored', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });

  m.run(); await flush();
  m.run(); await flush();
  assert.equal(calls.length, 2);
  assert.equal(calls[0].signal.aborted, true, 'first request got an abort signal');
  assert.equal(calls[1].signal.aborted, false);

  calls[1].resolve(['second']); await flush();
  assert.deepEqual(m.state.data, ['second']);

  calls[0].resolve(['first, late']); await flush();
  assert.deepEqual(m.state.data, ['second'], 'the late answer does not overwrite the newer one');

  // Same when the old request fails late.
  m.run(); await flush();
  m.run(); await flush();
  calls[3].resolve(['fourth']); await flush();
  calls[2].reject(new Error('late failure')); await flush();
  assert.equal(m.state.view, 'ready');
  assert.deepEqual(m.state.data, ['fourth']);
});

test('run() resolves when the latest request settles', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });
  const first = m.run();
  await flush();
  const second = m.run();
  await flush();
  calls[1].resolve(['x']);
  const [a, b] = await Promise.all([first, second]);
  assert.equal(a.view, 'ready');
  assert.equal(b.view, 'ready');
});

test('retry counts attempts and resets on success; the error stays up until loading UI is due', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });
  m.run(); await flush();
  calls[0].reject(new Error('down')); await flush();
  assert.equal(m.state.view, 'error');

  m.retry(); await flush();
  assert.equal(calls[1].attempt, 1);
  assert.equal(m.state.view, 'error', 'no blank flash between error and loading');
  clock.advance(150);
  assert.equal(m.state.view, 'loading');
  calls[1].reject(new Error('down')); await flush();
  clock.advance(400);
  assert.equal(m.state.view, 'error');

  m.retry(); await flush();
  assert.equal(calls[2].attempt, 2);
  calls[2].resolve(['ok']); await flush();
  assert.equal(m.state.view, 'ready');
  assert.equal(m.state.attempt, 0);
});

test('cancel returns to what was on screen', async () => {
  const clock = fakeClock();
  const { load, calls } = manualLoad();
  const m = createAsync({ load, clock });
  m.run(); await flush();
  calls[0].resolve(['kept']); await flush();
  m.run(); await flush();
  clock.advance(200);
  assert.equal(m.state.view, 'refreshing');
  m.cancel();
  assert.equal(m.state.view, 'ready');
  assert.equal(calls[1].signal.aborted, true);
  calls[1].resolve(['ignored']); await flush();
  assert.deepEqual(m.state.data, ['kept']);
});

/* ---------- backoff ---------- */

test('backoff doubles from the base and is capped', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => backoffDelay(n)), [1000, 2000, 4000, 8000, 16000, 30000, 30000]);
  assert.equal(backoffDelay(3, { base: 500, factor: 3, max: 60000 }), 4500);
  assert.equal(backoffDelay(0), 1000, 'never below the base');
});

test('retry controller counts down, fires, and backs off further after each failure', async () => {
  const clock = fakeClock();
  const runs = [];
  let succeed = false;
  const r = createRetry({
    clock,
    maxAttempts: 4,
    run: (ctx) => { runs.push(ctx); return succeed ? Promise.resolve() : Promise.reject(new Error('still down')); },
  });

  r.fail(); // first failure: wait 1 s
  assert.equal(r.state.attempt, 1);
  assert.equal(r.state.waiting, true);
  assert.equal(r.state.remainingMs, 1000);
  clock.advance(999);
  assert.equal(runs.length, 0);
  clock.advance(1);
  assert.equal(runs.length, 1);
  assert.equal(r.state.running, true);
  await flush(); // it fails again: wait 2 s

  assert.equal(r.state.attempt, 2);
  assert.equal(r.state.remainingMs, 2000);
  clock.advance(1000);
  assert.equal(r.state.remainingMs, 1000, 'the countdown ticks every second');
  assert.equal(runs.length, 1);
  clock.advance(1000);
  assert.equal(runs.length, 2);
  await flush(); // third failure: wait 4 s

  assert.equal(r.state.attempt, 3);
  assert.equal(r.state.remainingMs, 4000);
  succeed = true;
  r.now(); // the user does not wait
  assert.equal(runs.length, 3);
  assert.equal(runs[2].manual, true);
  await flush();
  assert.deepEqual(r.state, { attempt: 0, waiting: false, remainingMs: 0, running: false, exhausted: false });
  clock.advance(60000);
  assert.equal(runs.length, 3, 'nothing left scheduled after success');
});

test('retry controller stops at maxAttempts and can be cancelled', async () => {
  const clock = fakeClock();
  let runs = 0;
  const r = createRetry({ clock, maxAttempts: 2, run: () => { runs++; return Promise.reject(new Error('no')); } });
  r.fail();
  clock.advance(1000);
  await flush();
  assert.equal(r.state.exhausted, true);
  assert.equal(r.state.waiting, false);
  clock.advance(120000);
  assert.equal(runs, 1, 'no automatic try after the last attempt');

  const r2 = createRetry({ clock, run: () => { runs++; } });
  r2.fail();
  r2.cancel();
  clock.advance(60000);
  assert.equal(runs, 1);
  assert.equal(r2.state.waiting, false);
});

/* ---------- toast queue ---------- */

test('at most 3 toasts are visible; the rest queue in order', () => {
  const clock = fakeClock();
  const q = createToastQueue({ clock });
  const ids = [1, 2, 3, 4, 5].map((n) => q.add({ message: `Toast ${n}` }));
  assert.deepEqual(q.state.visible.map((t) => t.message), ['Toast 1', 'Toast 2', 'Toast 3']);
  assert.deepEqual(q.state.queued.map((t) => t.message), ['Toast 4', 'Toast 5']);

  q.dismiss(ids[1]);
  assert.deepEqual(q.state.visible.map((t) => t.message), ['Toast 1', 'Toast 3', 'Toast 4']);
  assert.deepEqual(q.state.queued.map((t) => t.message), ['Toast 5']);
});

test('a queued toast gets its full duration once it becomes visible', () => {
  const clock = fakeClock();
  const q = createToastQueue({ clock, max: 1, duration: 5000 });
  q.add({ message: 'first' });
  const second = q.add({ message: 'second' });
  clock.advance(4000);
  assert.equal(q.remaining(second), 5000, 'its timer has not started while it waits');
  clock.advance(1000); // first leaves, second appears
  assert.deepEqual(q.state.visible.map((t) => t.message), ['second']);
  clock.advance(4999);
  assert.equal(q.state.visible.length, 1);
  clock.advance(1);
  assert.equal(q.state.visible.length, 0);
});

test('timers pause and resume with the time that was left', () => {
  const clock = fakeClock();
  const q = createToastQueue({ clock });
  const reasons = [];
  const id = q.add({ message: 'Saved note on order #4821', duration: 5000, onDismiss: (r) => reasons.push(r) });

  clock.advance(3000);
  q.pause('hover');
  assert.equal(q.state.paused, true);
  clock.advance(60000);
  assert.equal(q.state.visible.length, 1, 'still there after a minute of hovering');
  assert.equal(q.remaining(id), 2000);

  q.pause('hidden'); // the tab is hidden too
  q.resume('hover');
  clock.advance(60000);
  assert.equal(q.state.visible.length, 1, 'one reason left: still paused');

  q.resume('hidden');
  assert.equal(q.state.paused, false);
  clock.advance(1999);
  assert.equal(q.state.visible.length, 1);
  clock.advance(1);
  assert.equal(q.state.visible.length, 0);
  assert.deepEqual(reasons, ['timeout']);
});

test('errors persist; toasts with an action stay longer', () => {
  const clock = fakeClock();
  const q = createToastQueue({ clock, duration: 5000, actionDuration: 8000 });
  q.add({ message: "Couldn’t send the refund email", tone: 'error', duration: 1000 });
  q.add({ message: 'Saved' });
  q.add({ message: 'Deleted request', action: { label: 'Undo', onAction() {} } });

  clock.advance(5000);
  assert.deepEqual(q.state.visible.map((t) => t.message), ["Couldn’t send the refund email", 'Deleted request']);
  clock.advance(3000);
  assert.deepEqual(q.state.visible.map((t) => t.message), ["Couldn’t send the refund email"]);
  clock.advance(3600000);
  assert.equal(q.state.visible.length, 1, 'an error waits for the user');
  assert.equal(q.remaining(q.state.visible[0].id), 0);
});

test('act() runs the action once and reports reason "action"; re-adding an id updates in place', () => {
  const clock = fakeClock();
  const q = createToastQueue({ clock });
  let undone = 0;
  const reasons = [];
  const id = q.add({ message: 'Deleted', action: { label: 'Undo', onAction: () => undone++ }, onDismiss: (r) => reasons.push(r) });
  assert.equal(q.act(id), true);
  assert.equal(q.act(id), false);
  assert.equal(undone, 1);
  assert.deepEqual(reasons, ['action']);

  q.add({ id: 'sync', message: 'Syncing 1 change' });
  q.add({ id: 'sync', message: 'Syncing 2 changes' });
  assert.deepEqual(q.state.visible.map((t) => t.message), ['Syncing 2 changes']);
});

/* ---------- undoable ---------- */

function harness() {
  const clock = fakeClock();
  const q = createToastQueue({ clock });
  const toast = (o) => q.add(o);
  const log = [];
  const rows = new Set(['r1', 'r2']);
  return { clock, q, toast, log, rows };
}

test('undoable applies at once and commits when the window closes', async () => {
  const { clock, q, toast, log, rows } = harness();
  const p = undoable({
    toast,
    do: () => { rows.delete('r1'); log.push('do'); },
    undo: () => { rows.add('r1'); log.push('undo'); },
    commit: () => { log.push('commit'); },
    message: 'Deleted refund request from Camille Durand',
    window: 6000,
  });
  await flush();
  assert.equal(rows.has('r1'), false, 'removed before any confirmation');
  const [t] = q.state.visible;
  assert.equal(t.action.label, 'Undo');
  assert.equal(t.countdown, true);
  assert.equal(q.remaining(t.id), 6000);

  clock.advance(5999);
  assert.deepEqual(log, ['do']);
  clock.advance(1);
  assert.deepEqual(await p, { status: 'committed' });
  assert.deepEqual(log, ['do', 'commit']);
  assert.equal(q.state.visible.length, 0);
});

test('undoable reverts on Undo and never commits', async () => {
  const { clock, q, toast, log, rows } = harness();
  const p = undoable({
    toast,
    do: () => rows.delete('r1'),
    undo: () => { rows.add('r1'); log.push('undo'); },
    commit: () => log.push('commit'),
    message: 'Deleted refund request',
  });
  await flush();
  clock.advance(2000);
  q.act(q.state.visible[0].id);
  assert.deepEqual(await p, { status: 'undone' });
  assert.equal(rows.has('r1'), true);
  clock.advance(60000);
  await flush();
  assert.deepEqual(log, ['undo']);
});

test('dismissing the toast commits; it does not undo', async () => {
  const { q, toast, log } = harness();
  const p = undoable({ toast, do() {}, undo: () => log.push('undo'), commit: () => log.push('commit'), message: 'Archived ticket #9912' });
  await flush();
  q.dismiss(q.state.visible[0].id);
  assert.equal((await p).status, 'committed');
  assert.deepEqual(log, ['commit']);
});

test('a failed commit puts things back and says so in an error toast that stays', async () => {
  const { clock, q, toast, rows } = harness();
  const p = undoable({
    toast,
    do: () => rows.delete('r2'),
    undo: () => rows.add('r2'),
    commit: () => Promise.reject(new Error('409')),
    message: 'Deleted refund request from Bo Lindqvist',
    window: 4000,
  });
  await flush();
  clock.advance(4000);
  const out = await p;
  assert.equal(out.status, 'reverted');
  assert.equal(out.error.message, '409');
  assert.equal(rows.has('r2'), true);
  const [t] = q.state.visible;
  assert.equal(t.tone, 'error');
  assert.match(t.message, /put back: deleted refund request from Bo Lindqvist/);
  clock.advance(600000);
  assert.equal(q.state.visible.length, 1);
});

test('when do() throws nothing is offered to undo', async () => {
  const { q, toast } = harness();
  const out = await undoable({ toast, do: () => { throw new Error('offline'); }, undo() {}, message: 'Approved refund' });
  assert.equal(out.status, 'failed');
  assert.equal(q.state.visible[0].tone, 'error');
  assert.equal(q.state.visible[0].action, null);
});

/* ---------- formatting ---------- */

test('progress value text', () => {
  assert.deepEqual(progressText({ value: 7, max: 12, unit: 'refund' }), { numbers: '7 of 12 refunds', valueText: '7 of 12 refunds, 58%', percent: 58 });
  assert.equal(progressText({ value: 0, max: 1, unit: 'refund' }).numbers, '0 of 1 refund', 'singular follows the total');
  assert.equal(progressText({ value: 2, max: 3, unit: 'entry', units: 'entries' }).numbers, '2 of 3 entries');
  assert.equal(progressText({ value: 40, max: 80 }).valueText, '50%');
  assert.equal(progressText({ value: 99, max: 12, unit: 'refund' }).numbers, '12 of 12 refunds', 'clamped');
  assert.equal(progressText({ value: -3, max: 12, unit: 'refund' }).percent, 0);
  assert.equal(progressText({ value: 5, max: 0 }).percent, 0, 'no division by zero');

  assert.equal(progressText({ value: 12, max: 12, unit: 'refund', state: 'done' }).valueText, 'Done: 12 of 12 refunds');
  assert.deepEqual(progressText({ value: 7, max: 12, unit: 'refund', state: 'failed' }), {
    numbers: 'Stopped at 7 of 12', valueText: 'Stopped at 7 of 12 refunds', percent: 58,
  });

  assert.equal(progressText({ variant: 'indeterminate', label: 'Exporting refund report', elapsedMs: 12400 }).valueText, 'Exporting refund report, 12 s elapsed');
  assert.equal(progressText({ variant: 'indeterminate', elapsedMs: 83000, state: 'done' }).numbers, 'Done in 1 min 23 s');

  const steps = ['Check order', 'Check balance', 'Send refund', 'Email customer'];
  assert.deepEqual(progressText({ variant: 'steps', steps, step: 2 }), { numbers: 'Step 2 of 4', valueText: 'Step 2 of 4: Check balance', percent: 25 });
  assert.equal(progressText({ variant: 'steps', steps, step: 3, state: 'failed' }).valueText, 'Stopped at step 3 of 4: Send refund');
  assert.equal(progressText({ variant: 'steps', steps, step: 4, state: 'done' }).valueText, 'Done: all 4 steps');
});

test('small formatters', () => {
  assert.equal(plural(1, 'order'), 'order');
  assert.equal(plural(0, 'order'), 'orders');
  assert.equal(formatElapsed(999), '0 s');
  assert.equal(formatElapsed(65000), '1 min 05 s');
  assert.equal(formatElapsed(7380000), '2 h 03 min');
  assert.equal(formatCountdown(299001), '5:00');
  assert.equal(formatCountdown(9000), '0:09');
  assert.equal(formatCountdown(1), '0:01', 'never 0:00 while time is left');
  assert.equal(formatCountdown(-50), '0:00');
  assert.equal(spokenCountdown(300000), '5 minutes');
  assert.equal(spokenCountdown(60000), '1 minute');
  assert.equal(spokenCountdown(1000), '1 second');
});

test('async announcements', () => {
  assert.equal(asyncMessage('ready', { label: 'orders', count: 12 }), 'Loaded 12 orders');
  assert.equal(asyncMessage('ready', { label: 'orders', labelOne: 'order', count: 1 }), 'Loaded 1 order');
  assert.equal(asyncMessage('error', { label: 'orders' }), "Couldn’t load orders");
  assert.equal(asyncMessage('empty', { label: 'orders' }), 'No orders');
  assert.equal(asyncMessage('loading', { label: 'orders' }), 'Loading orders…');
  assert.equal(asyncMessage('idle'), '');
});

test('inlineEditText: a state set from markup shows the saved value, never an empty field', () => {
  const v = 'Customer sent photos of the damage';
  // No edit started (draft null): saving and failed fall back to the saved value.
  assert.deepEqual(inlineEditText('saving', v, null), { text: v, field: v });
  assert.deepEqual(inlineEditText('failed', v, null), { text: v, field: v });
  assert.deepEqual(inlineEditText('idle', v, null), { text: v, field: v });
  assert.deepEqual(inlineEditText('saved', v, null), { text: v, field: v });
  // A real edit: saving shows the typed text optimistically, the read view of other states the saved one.
  assert.deepEqual(inlineEditText('saving', v, 'Carrier accepted'), { text: 'Carrier accepted', field: 'Carrier accepted' });
  assert.deepEqual(inlineEditText('failed', v, 'Carrier accepted'), { text: v, field: 'Carrier accepted' });
  // The user cleared the field on purpose: an empty draft is kept, not replaced by the value.
  assert.deepEqual(inlineEditText('saving', v, ''), { text: '', field: '' });
  // No value at all: empty text, so the placeholder shows.
  assert.deepEqual(inlineEditText('saving', undefined, null), { text: '', field: '' });
});
