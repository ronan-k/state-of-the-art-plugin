// Pure logic of the presence library. No DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STATES, STATE_LABELS, TRANSITIONS, MIN_DWELL, canTransition, createPresence, reducePresence, requestPresence,
  tickPresence, nextDeadline, describeEvent, progressive, createPresenceStore,
} from '../presence/state-machine.js';
import {
  smoothLevel, rmsLevel, tailTruncate, formatClock, createLabelThrottle, pushLabel, tickLabels, nextLabelDue,
  cubicBezier, parseEasing, parseMs,
} from '../presence/_util.js';
import { poseFor, lerpPose, snapSize, snapUnit, snapOffset, loops, POSE_LEN, SEGMENTS, STRIDE, STEP_EVERY, ACT_PERIOD } from '../presence/_poses.js';

const ev = (type, extra = {}) => ({ type, runId: 'r1', ...extra });
/** Feed [time, event] pairs through the reducer. */
const run = (pairs, p = createPresence(0)) => pairs.reduce((acc, [t, e]) => reducePresence(acc, e, t), p);

/* ---------- transitions ---------- */

test('every state has a label, a dwell and a transition row', () => {
  for (const s of STATES) {
    assert.ok(STATE_LABELS[s], s);
    assert.equal(typeof MIN_DWELL[s], 'number', s);
    assert.ok(Array.isArray(TRANSITIONS[s]), s);
    for (const to of TRANSITIONS[s]) assert.ok(STATES.includes(to), `${s} -> ${to}`);
  }
});

test('offline can only reconnect; an error is not left straight into speech or action', () => {
  assert.deepEqual(TRANSITIONS.offline, ['idle']);
  assert.equal(canTransition('offline', 'speaking'), false);
  assert.equal(canTransition('error', 'acting'), false);
  assert.equal(canTransition('error', 'speaking'), false);
  assert.equal(canTransition('error', 'thinking'), true);
  assert.equal(canTransition('thinking', 'thinking'), true);
  assert.equal(canTransition('idle', 'listening'), true);
});

test('a disallowed request leaves presence untouched', () => {
  const offline = run([[0, ev('connection.lost')]]);
  assert.equal(offline.state, 'offline');
  const still = reducePresence(offline, ev('voice.speaking'), 5000);
  assert.equal(still.state, 'offline');
  assert.equal(still.pending, null);
  const back = run([[6000, ev('connection.restored')], [6001, ev('voice.speaking')]], still);
  assert.equal(back.state, 'speaking');
});

test('unknown states and events are ignored', () => {
  const p = createPresence(0);
  assert.equal(requestPresence(p, { state: 'dancing' }, 10), p);
  assert.equal(reducePresence(p, ev('budget.updated'), 10), p);
  assert.equal(reducePresence(p, null, 10), p);
});

/* ---------- dwell ---------- */

test('thinking is shown for at least 400 ms even if the next event comes at once', () => {
  let p = run([[1000, ev('run.started', { goal: 'Refund order #4821' })]]);
  assert.equal(p.state, 'thinking');
  p = reducePresence(p, ev('text.delta', { delta: 'I' }), 1050);
  assert.equal(p.state, 'thinking', 'still thinking 50 ms in');
  assert.equal(p.pending.state, 'speaking');
  assert.equal(nextDeadline(p), 1400);
  assert.equal(tickPresence(p, 1399).state, 'thinking');
  const shown = tickPresence(p, 1400);
  assert.equal(shown.state, 'speaking');
  assert.equal(shown.since, 1400);
  assert.equal(shown.pending, null);
});

test('a burst of events never shows more than one state per dwell, and the latest request wins', () => {
  const seen = [];
  let p = createPresence(0);
  const feed = (t, e) => { p = reducePresence(p, e, t); if (seen[seen.length - 1] !== p.state) seen.push(p.state); };
  feed(0, ev('run.started'));
  feed(20, ev('step.started', { label: 'Search order history' }));
  feed(40, ev('step.finished'));
  feed(60, ev('text.delta'));
  feed(80, ev('step.started', { label: 'Read ticket #9912' }));
  assert.deepEqual(seen, ['thinking'], 'nothing flickered during the burst');
  assert.equal(p.pending.state, 'acting');
  assert.equal(p.pending.label, 'Reading ticket #9912');
  p = tickPresence(p, 400);
  assert.equal(p.state, 'acting');
});

test('returning to the showing state inside its dwell cancels the pending change', () => {
  let p = run([[0, ev('run.started')], [100, ev('step.started', { label: 'Search orders' })]]);
  assert.equal(p.state, 'thinking');
  assert.ok(p.pending);
  p = reducePresence(p, ev('step.finished'), 150);
  assert.equal(p.state, 'thinking');
  assert.equal(p.pending, null);
  assert.equal(p.label, 'Deciding the next step');
  assert.equal(tickPresence(p, 5000), p);
});

test('urgent states interrupt the dwell: waiting, error, offline', () => {
  const cases = [
    [ev('approval.requested', { approval: { title: 'Refund 84,00 €' } }), 'waiting'],
    [ev('run.failed', { error: 'Payment provider timed out' }), 'error'],
    [ev('connection.lost'), 'offline'],
  ];
  for (const [event, state] of cases) {
    const p = run([[0, ev('run.started')], [10, event]]);
    assert.equal(p.state, state);
    assert.equal(p.since, 10);
  }
});

test('the reducer applies a due pending state before handling the next event', () => {
  let p = run([[0, ev('run.started')], [100, ev('text.delta')]]);
  p = reducePresence(p, ev('voice.level', { level: 0.5 }), 450);
  assert.equal(p.state, 'speaking');
  assert.equal(p.level, 0.5);
});

test('the store applies pending states on time with injected clock and timers', () => {
  let now = 0;
  const timers = [];
  const store = createPresenceStore({
    now: () => now,
    setTimer: (f, ms) => { const t = { f, at: now + ms }; timers.push(t); return t; },
    clearTimer: (t) => { const i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); },
  });
  const seen = [];
  store.subscribe((p) => seen.push(p.state));
  store.dispatch(ev('run.started'));
  now = 100;
  store.dispatch(ev('step.started', { label: 'Search orders' }));
  assert.equal(store.presence.state, 'thinking');
  assert.equal(timers.length, 1);
  assert.equal(timers[0].at, 400);
  now = 400;
  timers.shift().f();
  assert.equal(store.presence.state, 'acting');
  assert.equal(timers.length, 0);
  assert.deepEqual(seen, ['thinking', 'thinking', 'acting']);
  store.destroy();
});

/* ---------- event -> state and label ---------- */

test('each run and voice event maps to a state with a plain label', () => {
  const ctx = { steps: { s1: { label: 'Search orders', targets: ['Camille Durand'] } } };
  const cases = [
    [ev('run.started', { goal: 'Refund order #4821' }), 'thinking', 'Planning'],
    [ev('step.started', { stepId: 's1' }), 'acting', 'Searching orders'],
    [ev('step.started', { label: 'Email 3 people: Ana, Bo, Cy' }), 'acting', 'Emailing 3 people: Ana, Bo, Cy'],
    [ev('step.started', { activity: 'Looking through 12 orders' }), 'acting', 'Looking through 12 orders'],
    [ev('step.started', {}), 'acting', 'Working'],
    [ev('text.delta', { delta: 'Hi' }), 'speaking', 'Replying'],
    [ev('approval.requested', { approval: { title: 'Refund 84,00 € to Camille Durand' } }), 'waiting', 'Waiting for your approval'],
    [ev('question.asked', { question: { prompt: 'Which card?' } }), 'waiting', 'Waiting for your answer'],
    [ev('run.paused'), 'waiting', 'Paused. Resume when you are ready'],
    [ev('run.failed', { error: { message: 'Payment provider timed out' } }), 'error', 'Stopped: Payment provider timed out'],
    [ev('run.failed', {}), 'error', 'Stopped before finishing'],
    [ev('run.finished', { summary: 'Refunded 84,00 €' }), 'idle', 'Done'],
    [ev('voice.listening'), 'listening', 'Listening'],
    [ev('voice.speaking'), 'speaking', 'Speaking'],
  ];
  for (const [event, state, label] of cases) {
    const t = describeEvent(event, ctx);
    assert.equal(t.state, state, event.type);
    assert.equal(t.label, label, event.type);
  }
  assert.equal(describeEvent(ev('approval.requested', { approval: { title: 'Refund 84,00 €' } })).detail, 'Refund 84,00 €');
  assert.equal(describeEvent(ev('step.started', { stepId: 's1' }), ctx).detail, 'Camille Durand');
  assert.equal(describeEvent(ev('voice.level', { level: 0.4 })), null);
  assert.equal(describeEvent(ev('receipt.created')), null);
});

test('step labels come from the proposed plan; the plan waits for you unless the run is autonomous', () => {
  const plan = { id: 'p1', goal: 'Refund the duplicate charge', steps: [{ id: 's1', label: 'Search order history', tier: 'read' }] };
  let p = run([[0, ev('run.started', { autonomy: 'ask' })], [1000, ev('plan.proposed', { plan })]]);
  assert.equal(p.state, 'waiting');
  assert.equal(p.label, 'Waiting for you to review the plan');
  p = run([[2000, ev('plan.decided', { planId: 'p1', decision: 'go' })], [3000, ev('step.started', { stepId: 's1' })]], p);
  assert.equal(p.state, 'acting');
  assert.equal(p.label, 'Searching order history');

  const auto = run([[0, ev('run.started', { autonomy: 'auto' })], [1000, ev('plan.proposed', { plan })]]);
  assert.equal(auto.state, 'thinking');
});

test('text.delta says Speaking inside a voice session and Replying otherwise', () => {
  const voice = run([[0, ev('voice.listening')], [1000, ev('text.delta')]]);
  assert.equal(voice.label, 'Speaking');
  const chat = run([[0, ev('run.started')], [1000, ev('text.delta')]]);
  assert.equal(chat.label, 'Replying');
});

test('voice.level only moves the level, clamped', () => {
  let p = run([[0, ev('voice.listening')]]);
  p = reducePresence(p, ev('voice.level', { level: 1.7 }), 10);
  assert.equal(p.level, 1);
  assert.equal(p.state, 'listening');
  p = reducePresence(p, ev('voice.level', { level: 'x' }), 20);
  assert.equal(p.level, 0);
});

test('progressive rewrites a known leading verb and leaves the rest alone', () => {
  assert.equal(progressive('Search order history'), 'Searching order history');
  assert.equal(progressive('Get ticket #9912'), 'Getting ticket #9912');
  assert.equal(progressive('Compare both charges'), 'Comparing both charges');
  assert.equal(progressive('Submit the refund'), 'Submitting the refund');
  assert.equal(progressive('Refund 84,00 €'), 'Refunding 84,00 €');
  assert.equal(progressive('Tag ticket as duplicate'), 'Tagging ticket as duplicate');
  assert.equal(progressive('Order lookup'), 'Order lookup');
  assert.equal(progressive('Searching orders'), 'Searching orders');
  assert.equal(progressive(''), '');
});

/* ---------- level smoothing ---------- */

test('smoothLevel moves toward the target, faster up than down, and never overshoots', () => {
  const up = smoothLevel(0, 1, 16);
  const down = 1 - smoothLevel(1, 0, 16);
  assert.ok(up > 0 && up < 1);
  assert.ok(up > down, 'attack is faster than release');
  let v = 0;
  for (let i = 0; i < 200; i++) {
    const next = smoothLevel(v, 0.8, 16);
    assert.ok(next >= v && next <= 0.8);
    v = next;
  }
  assert.equal(v, 0.8, 'settles exactly on the target');
});

test('smoothLevel is frame-rate independent and clamps bad input', () => {
  const oneStep = smoothLevel(0, 1, 32);
  const twoSteps = smoothLevel(smoothLevel(0, 1, 16), 1, 16);
  assert.ok(Math.abs(oneStep - twoSteps) < 1e-9);
  assert.equal(smoothLevel(0.3, 1, 0), 0.3);
  assert.equal(smoothLevel(NaN, 5, 1e6), 1);
  assert.equal(smoothLevel(0.5, -3, 1e6), 0);
});

test('rmsLevel reads silence as 0 and loud input as 1', () => {
  assert.equal(rmsLevel(new Uint8Array(256).fill(128)), 0);
  assert.equal(rmsLevel(new Uint8Array(0)), 0);
  const loud = Uint8Array.from({ length: 256 }, (_, i) => (i % 2 ? 255 : 0));
  assert.equal(rmsLevel(loud), 1);
  const quiet = Uint8Array.from({ length: 256 }, (_, i) => (i % 2 ? 133 : 123));
  assert.ok(rmsLevel(quiet) > 0 && rmsLevel(quiet) < 0.2);
});

/* ---------- transcript tail ---------- */

test('tailTruncate keeps the newest words and cuts at a word boundary', () => {
  const text = 'I was charged twice for order 4821 and I would like the second charge refunded';
  assert.equal(tailTruncate(text, 200), text);
  const cut = tailTruncate(text, 30);
  assert.ok(cut.startsWith('…'));
  assert.ok(cut.length <= 30);
  assert.ok(cut.endsWith('second charge refunded'));
  assert.ok(text.includes(' ' + cut.slice(1)), 'starts on a whole word');
  assert.equal(tailTruncate('one two three', 10), '…two three');
});

test('tailTruncate handles whitespace, one long word and empty input', () => {
  assert.equal(tailTruncate('  refund \n  sent  ', 50), 'refund sent');
  assert.equal(tailTruncate('', 10), '');
  assert.equal(tailTruncate(null, 10), '');
  const long = tailTruncate('x'.repeat(50), 10);
  assert.equal(long.length, 10);
  assert.ok(long.startsWith('…'));
  assert.equal(tailTruncate('abc', 0), '');
});

test('formatClock', () => {
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(84_000), '1:24');
  assert.equal(formatClock(3_729_000), '1:02:09');
  assert.equal(formatClock(-5), '0:00');
});

/* ---------- activity label throttle ---------- */

test('the first label shows at once; later ones wait 600 ms each', () => {
  let s = createLabelThrottle(600);
  s = pushLabel(s, 'Searching order history', 1000);
  assert.equal(s.current, 'Searching order history');
  s = pushLabel(s, 'Reading ticket #9912', 1100);
  s = pushLabel(s, 'Comparing both charges', 1200);
  assert.equal(s.current, 'Searching order history');
  assert.equal(nextLabelDue(s), 1600);
  assert.equal(tickLabels(s, 1599), s);
  s = tickLabels(s, 1600);
  assert.equal(s.current, 'Reading ticket #9912');
  assert.equal(tickLabels(s, 1700).current, 'Reading ticket #9912');
  s = tickLabels(s, 2200);
  assert.equal(s.current, 'Comparing both charges');
  assert.equal(nextLabelDue(s), null);
});

test('text never changes faster than the interval, whatever the tick rate', () => {
  let s = createLabelThrottle(600);
  const changes = [];
  let last = '';
  for (let t = 0; t <= 6000; t += 50) {
    if (t <= 1000 && t % 100 === 0) s = pushLabel(s, `Step ${t / 100}`, t);
    s = tickLabels(s, t);
    if (s.current !== last) { changes.push(t); last = s.current; }
  }
  for (let i = 1; i < changes.length; i++) assert.ok(changes[i] - changes[i - 1] >= 600, `gap ${changes[i] - changes[i - 1]}`);
  assert.equal(last, 'Step 10', 'ends on the newest label');
});

test('repeats are ignored, blanks are ignored, a long backlog drops the oldest waiting labels', () => {
  let s = createLabelThrottle(600, 3);
  s = pushLabel(s, 'A', 0);
  assert.equal(pushLabel(s, 'A', 10), s);
  assert.equal(pushLabel(s, '   ', 10), s);
  for (const l of ['B', 'B', 'C', 'D', 'E']) s = pushLabel(s, l, 20);
  assert.deepEqual(s.queue, ['C', 'D', 'E']);
  s = pushLabel(tickLabels(s, 5000), 'E', 5001);
  assert.deepEqual(s.queue, ['D', 'E']);
});

test('a label pushed after a quiet spell shows immediately', () => {
  let s = pushLabel(createLabelThrottle(600), 'A', 0);
  s = pushLabel(s, 'B', 700);
  assert.equal(s.current, 'B');
  assert.equal(s.shownAt, 700);
});

/* ---------- easing helpers ---------- */

test('cubicBezier matches the token curve at the ends and eases out', () => {
  const f = parseEasing('cubic-bezier(0.2, 0.8, 0.2, 1)');
  assert.equal(f(0), 0);
  assert.equal(f(1), 1);
  assert.ok(f(0.25) > 0.5, 'most of the move happens early');
  let prev = 0;
  for (let x = 0.05; x <= 1; x += 0.05) { const y = f(x); assert.ok(y >= prev - 1e-9); prev = y; }
  assert.ok(Math.abs(cubicBezier(0, 0, 1, 1)(0.3) - 0.3) < 1e-3);
  assert.equal(typeof parseEasing('nonsense')(0.5), 'number');
  assert.equal(parseMs('200ms'), 200);
  assert.equal(parseMs(' 0.32s '), 320);
  assert.equal(parseMs('', 7), 7);
});

/* ---------- mark geometry ---------- */

const key = (pose) => Array.from(pose, (n) => n.toFixed(2)).join(',');

test('every state has its own still pose, at every size', () => {
  for (const size of [16, 24, 40, 96]) {
    const seen = new Map();
    for (const s of STATES) {
      const pose = poseFor(s, { still: true, size });
      assert.equal(pose.length, POSE_LEN);
      for (const n of pose) assert.ok(Number.isFinite(n));
      const k = key(pose);
      assert.ok(!seen.has(k), `${s} looks like ${seen.get(k)} at ${size}`);
      seen.set(k, s);
    }
  }
});

test('still poses do not depend on level or time', () => {
  for (const s of STATES) {
    assert.equal(key(poseFor(s, { still: true, level: 0, t: 0 })), key(poseFor(s, { still: true, level: 1, t: 12345 })));
  }
});

test('visible strokes stay inside the box in still poses', () => {
  for (const s of STATES) {
    const p = poseFor(s, { still: true });
    for (let i = 0; i < SEGMENTS; i++) {
      if (p[i * STRIDE + 4] === 0) continue;
      for (let j = 0; j < 4; j++) assert.ok(p[i * STRIDE + j] >= 2 && p[i * STRIDE + j] <= 22, `${s} stroke ${i}`);
    }
  }
});

test('the listening aperture opens with the level; speaking bars grow with it', () => {
  const top = (p) => p[1 * STRIDE + 1]; // top of the aperture (smaller y = more open)
  assert.ok(top(poseFor('listening', { level: 1 })) < top(poseFor('listening', { level: 0 })));
  const centre = (p) => p[2 * STRIDE + 3] - p[2 * STRIDE + 1];
  const quiet = poseFor('speaking', { history: [0, 0, 0] });
  const loud = poseFor('speaking', { history: [1, 1, 1] });
  assert.ok(centre(loud) > centre(quiet));
  assert.ok(centre(quiet) > 0, 'silent speech still shows bars, not a flat line');
});

test('the loops close: thinking and acting return to their starting pose', () => {
  assert.equal(key(poseFor('thinking', { t: 0 })), key(poseFor('thinking', { t: STEP_EVERY })));
  assert.equal(key(poseFor('acting', { t: ACT_PERIOD * 3 })), key(poseFor('acting', { t: ACT_PERIOD * 4 })));
  assert.equal(loops('thinking'), true);
  assert.equal(loops('acting'), true);
  assert.equal(loops('acting', 0.4), false, 'known progress is not a loop');
  assert.equal(loops('waiting'), false);
});

test('known progress places the arrow head; 1 equals the still arrow', () => {
  const head = (p) => p[2];
  assert.ok(head(poseFor('acting', { progress: 0.2 })) < head(poseFor('acting', { progress: 0.9 })));
  assert.equal(key(poseFor('acting', { progress: 1 })), key(poseFor('acting', { still: true })));
});

test('lerpPose interpolates and snapping lands strokes on the pixel grid', () => {
  const a = poseFor('idle', { still: true });
  const b = poseFor('waiting', { still: true });
  assert.equal(key(lerpPose(a, b, 0)), key(a));
  assert.equal(key(lerpPose(a, b, 1)), key(b));
  const mid = lerpPose(a, b, 0.5);
  assert.ok(Math.abs(mid[1] - (a[1] + b[1]) / 2) < 1e-9);
  assert.equal(snapSize(20), 16);
  assert.equal(snapSize(30), 24);
  assert.equal(snapSize(1000), 96);
  assert.equal(snapOffset(2), 0);
  assert.equal(snapOffset(1.5), 0.25);
  for (const u of [3, 7.3, 12, 20.9]) {
    const px16 = (snapUnit(u, 16, 0.25) * 16) / 24;
    assert.ok(Math.abs(px16 - 0.25 - Math.round(px16 - 0.25)) < 1e-9);
    const px24 = snapUnit(u, 24, 0);
    assert.ok(Math.abs(px24 - Math.round(px24)) < 1e-9);
  }
});

/* ---------- styles that hold a layout ---------- */

test('vg-status can be narrower than its detail, so it truncates instead of widening a grid', () => {
  const src = readFileSync(new URL('../presence/status.js', import.meta.url), 'utf8');
  assert.match(src, /:host \{[^}]*min-width: 0;[^}]*max-width: 100%/);
});
