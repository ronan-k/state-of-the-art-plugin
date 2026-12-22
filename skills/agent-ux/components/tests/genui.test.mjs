// node --test tests/genui.test.mjs
// Pure logic of the genui library: reducer, mock agent, transport, surface spec. No DOM.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  reduce, replay, initialState, createRunStore, EVENT_TYPES,
  selectPendingApproval, selectPendingQuestion, selectCurrentStep, selectProgress, selectNeedsUser, selectEvents,
} from '../genui/run-store.js';
import { createMockAgent, createFakeClock, normalizeScript, fillTemplate } from '../genui/mock-agent.js';
import { refundDeskScript, refundDeskGoal } from '../genui/demo-script.js';
import { createLineParser, connectStream, connectSSE, backoffDelay, toAgUi, fromAgUi, createAgUiDecoder, AGUI } from '../genui/transport.js';
import { validateSurface, applyDataPatch, resolvePointer, resolveSurface, checkImageUrl, hostileReason, LIMITS, COMPONENT_TYPES } from '../genui/surface-spec.js';
import { exampleSurfaces } from '../genui/example-surfaces.js';

/* ---------- helpers ---------- */

const R = 'run-1';
const ev = (type, payload = {}, ts = 0) => ({ type, runId: R, ts, ...payload });
const run = (events, from) => events.reduce(reduce, from || initialState());
const plan = {
  id: 'p1', goal: 'Refund order #4821',
  steps: [
    { id: 'a', label: 'Read order history', tool: 'orders.search', tier: 'read' },
    { id: 'b', label: 'Refund order #4821', tool: 'payments.refund', tier: 'costly', args: { amount: 84 } },
  ],
};
const started = (autonomy = 'approve') => [ev('run.started', { goal: 'Refund order #4821', autonomy }, 100)];

function harness(script, options = {}) {
  const clock = createFakeClock(1000);
  const agent = createMockAgent({ script, clock, ...options });
  const store = createRunStore();
  const events = [];
  agent.on((e) => { events.push(e); store.dispatch(e); });
  const types = () => events.map((e) => e.type);
  const last = (type) => [...events].reverse().find((e) => e.type === type);
  return { clock, agent, store, events, types, last, state: () => store.getState() };
}

const simple = (extra = {}) => ({
  planMs: 100, chunkMs: 10,
  steps: [
    { id: 'read', label: 'Read order history', tool: 'orders.search', tier: 'read', durationMs: 200 },
    { id: 'tag', label: 'Label ticket', tool: 'tickets.label', tier: 'write', durationMs: 200, args: { label: 'Damaged item' }, receipt: { action: 'Labelled ticket as {label}', target: 'Ticket #9912', undoMs: 5000 } },
    {
      id: 'pay', label: 'Refund order #4821', tool: 'payments.refund', tier: 'costly', taskType: 'refund', durationMs: 300,
      args: { amount: 84, order: 4821 },
      approval: { title: 'Refund {amount} €', fields: [{ name: 'amount', label: 'Amount', type: 'number', min: 1, max: 84 }], expiresInMs: 30000 },
      receipt: { action: 'Refunded order #4821', target: '{amount} €', noUndoReason: 'Finance only' },
    },
  ],
  ...extra,
});

/* ---------- reducer ---------- */

describe('reducer: every event type', () => {
  test('run.started resets to a planning run', () => {
    const s = run(started('propose'));
    assert.equal(s.status, 'planning');
    assert.equal(s.runId, R);
    assert.equal(s.goal, 'Refund order #4821');
    assert.equal(s.autonomy, 'propose');
    assert.equal(s.startedAt, 100);
  });

  test('plan.proposed waits for a decision only when autonomy requires it', () => {
    const waiting = run([...started('propose'), ev('plan.proposed', { plan })]);
    assert.equal(waiting.status, 'awaiting-plan');
    assert.deepEqual(waiting.steps.map((s) => s.status), ['pending', 'pending']);
    assert.equal(selectNeedsUser(waiting).kind, 'plan');
    const going = run([...started('approve'), ev('plan.proposed', { plan })]);
    assert.equal(going.status, 'running');
    assert.equal(selectNeedsUser(going), null);
  });

  test('plan.decided: go runs, edit replaces the plan', () => {
    const base = run([...started('propose'), ev('plan.proposed', { plan })]);
    const go = reduce(base, ev('plan.decided', { planId: 'p1', decision: 'go' }));
    assert.equal(go.status, 'running');
    assert.equal(go.planDecision, 'go');
    const edited = reduce(base, ev('plan.decided', { planId: 'p1', decision: 'edit', plan: { ...plan, steps: [plan.steps[0]] } }));
    assert.equal(edited.steps.length, 1);
    assert.equal(edited.plan.steps.length, 1);
  });

  test('step.started and step.finished track the live step', () => {
    const base = run([...started(), ev('plan.proposed', { plan })]);
    const s1 = reduce(base, ev('step.started', { stepId: 'a' }, 200));
    assert.equal(s1.currentStepId, 'a');
    assert.equal(selectCurrentStep(s1).status, 'running');
    assert.equal(s1.steps[0].startedAt, 200);
    const s2 = reduce(s1, ev('step.finished', { stepId: 'a', status: 'done', result: { orders: 12 } }, 950));
    assert.equal(s2.currentStepId, null);
    assert.equal(s2.steps[0].status, 'done');
    assert.equal(s2.steps[0].durationMs, 750, 'duration derived from timestamps when not given');
    assert.deepEqual(s2.steps[0].result, { orders: 12 });
    const failed = reduce(s1, ev('step.finished', { stepId: 'a', status: 'failed', error: 'Timeout', durationMs: 30 }));
    assert.equal(failed.steps[0].error, 'Timeout');
    assert.equal(failed.steps[0].durationMs, 30);
  });

  test('a step the plan never announced is added, not lost', () => {
    const s = run([...started(), ev('step.started', { stepId: 'x', tool: 'crm.lookup' })]);
    assert.equal(s.steps.length, 1);
    assert.equal(s.steps[0].label, 'crm.lookup');
    assert.equal(s.steps[0].tier, 'read');
  });

  test('approval.requested then approval.resolved', () => {
    const approval = { id: 'ap1', stepId: 'b', title: 'Refund 84 €', tier: 'costly', tool: 'payments.refund', args: { amount: 84 }, expiresAt: 9999 };
    const asked = run([...started(), ev('plan.proposed', { plan }), ev('approval.requested', { approval })]);
    assert.equal(asked.status, 'awaiting-approval');
    assert.equal(asked.steps[1].status, 'waiting');
    assert.equal(selectPendingApproval(asked).id, 'ap1');
    assert.equal(selectNeedsUser(asked).kind, 'approval');
    const edited = reduce(asked, ev('approval.resolved', { id: 'ap1', decision: 'edit', args: { amount: 40 } }));
    assert.equal(edited.approvals.byId.ap1.status, 'edited');
    assert.deepEqual(edited.approvals.byId.ap1.args, { amount: 40 });
    assert.deepEqual(edited.steps[1].args, { amount: 40 }, 'the step shows the args the user settled on');
    assert.equal(edited.status, 'running');
    assert.equal(selectPendingApproval(edited), null);
    for (const [decision, status] of [['approve', 'approved'], ['cancel', 'cancelled'], ['expired', 'expired']]) {
      assert.equal(reduce(asked, ev('approval.resolved', { id: 'ap1', decision })).approvals.byId.ap1.status, status);
    }
    assert.deepEqual(asked.approvals.order, ['ap1']);
  });

  test('text.delta assembles a message; text.done closes it', () => {
    const s = run([...started(), ev('text.delta', { messageId: 'm1', delta: 'Found order ' }, 5), ev('text.delta', { messageId: 'm1', delta: '#4821.' })]);
    assert.equal(s.messages.length, 1);
    assert.equal(s.messages[0].text, 'Found order #4821.');
    assert.equal(s.messages[0].status, 'streaming');
    assert.equal(s.messages[0].role, 'agent');
    assert.equal(s.messages[0].at, 5);
    assert.equal(reduce(s, ev('text.done', { messageId: 'm1' })).messages[0].status, 'done');
  });

  test('receipt.created and receipt.updated', () => {
    const receipt = { id: 'r1', action: 'Labelled ticket', target: 'Ticket #9912', tier: 'write', status: 'done', at: 1, agent: 'Refund agent' };
    const s = run([...started(), ev('receipt.created', { receipt })]);
    assert.equal(s.receipts.length, 1);
    const undone = reduce(s, ev('receipt.updated', { id: 'r1', patch: { status: 'undone' } }));
    assert.equal(undone.receipts[0].status, 'undone');
    assert.equal(undone.receipts[0].action, 'Labelled ticket');
  });

  test('question.asked and question.answered', () => {
    const question = { id: 'q1', prompt: 'Refund or replace?', options: [{ id: 'refund', label: 'Refund' }] };
    const asked = run([...started(), ev('plan.proposed', { plan }), ev('question.asked', { question })]);
    assert.equal(asked.status, 'awaiting-answer');
    assert.equal(selectPendingQuestion(asked).id, 'q1');
    assert.equal(selectNeedsUser(asked).kind, 'question');
    const answered = reduce(asked, ev('question.answered', { id: 'q1', optionId: 'refund' }));
    assert.equal(answered.status, 'running');
    assert.deepEqual(answered.questions.byId.q1.answer, { optionId: 'refund', text: null });
  });

  test('budget.updated and surface.shown', () => {
    const s = run([
      ...started(),
      ev('budget.updated', { spent: { ms: 900, cost: 0.01 }, limit: { cost: 0.5 }, currency: 'EUR' }),
      ev('surface.shown', { surface: { id: 'sf1', root: 'r', components: [] } }),
      ev('surface.shown', { surface: { id: 'sf1', root: 'r2', components: [] } }),
    ]);
    assert.deepEqual(s.budget, { spent: { ms: 900, cost: 0.01 }, limit: { cost: 0.5 }, currency: 'EUR' });
    assert.equal(s.surfaces.length, 1, 'same surface id replaces');
    assert.equal(s.surfaces[0].root, 'r2');
  });

  test('run.paused and run.resumed return to what the run was waiting on', () => {
    const approval = { id: 'ap1', stepId: 'b', title: 't', tier: 'costly', tool: 't', args: {}, expiresAt: 1 };
    const s = run([...started(), ev('plan.proposed', { plan }), ev('approval.requested', { approval }), ev('run.paused', { reason: 'user' })]);
    assert.equal(s.status, 'paused');
    assert.equal(selectNeedsUser(s).kind, 'approval', 'a paused run still shows what it needs');
    assert.equal(reduce(s, ev('run.resumed')).status, 'awaiting-approval');
  });

  test('run.stopped closes everything that looked alive', () => {
    const approval = { id: 'ap1', stepId: 'b', title: 't', tier: 'costly', tool: 't', args: {}, expiresAt: 1 };
    const s = run([
      ...started(), ev('plan.proposed', { plan }), ev('step.started', { stepId: 'a' }), ev('text.delta', { messageId: 'm', delta: 'Half a sent' }),
      ev('approval.requested', { approval }),
      ev('run.stopped', { reason: 'user', partial: { kept: [], discarded: [{ stepId: 'a' }] } }, 777),
    ]);
    assert.equal(s.status, 'stopped');
    assert.equal(s.endedAt, 777);
    assert.deepEqual(s.steps.map((x) => x.status), ['skipped', 'skipped']);
    assert.equal(s.messages[0].status, 'stopped');
    assert.equal(s.approvals.byId.ap1.status, 'cancelled');
    assert.equal(s.stopped.reason, 'user');
    assert.equal(selectNeedsUser(s), null);
  });

  test('run.finished and run.failed', () => {
    const fin = run([...started(), ev('run.finished', { summary: 'Refunded 84 €.' }, 500)]);
    assert.equal(fin.status, 'finished');
    assert.equal(fin.summary, 'Refunded 84 €.');
    assert.equal(fin.endedAt, 500);
    const failed = run([...started(), ev('plan.proposed', { plan }), ev('run.failed', { error: 'Payment API is down', done: ['Read order history'], notDone: ['Refund order #4821'] })]);
    assert.equal(failed.status, 'failed');
    assert.equal(failed.error, 'Payment API is down');
    assert.deepEqual(failed.failure.notDone, ['Refund order #4821']);
  });

  test('a receipt can still be undone after the run ended; the status stays terminal', () => {
    const receipt = { id: 'r1', action: 'x', target: 'y', tier: 'write', status: 'done', at: 1 };
    const s = run([...started(), ev('receipt.created', { receipt }), ev('run.finished', { summary: '' }), ev('receipt.updated', { id: 'r1', patch: { status: 'undone' } })]);
    assert.equal(s.status, 'finished');
    assert.equal(s.receipts[0].status, 'undone');
  });

  test('every documented event type has a handler', () => {
    for (const type of EVENT_TYPES) {
      const s = reduce(run(started()), ev(type, {}));
      assert.notEqual(s.log.at(-1).ignored, 'unknown-type', type);
    }
  });
});

describe('reducer: robustness and identity', () => {
  test('unknown, malformed and other-run events are recorded and change nothing', () => {
    const base = run([...started(), ev('plan.proposed', { plan })]);
    const a = reduce(base, ev('telemetry.ping', { n: 1 }));
    assert.equal(a.steps, base.steps);
    assert.equal(a.status, base.status);
    assert.equal(a.log.length, base.log.length + 1);
    assert.equal(a.log.at(-1).ignored, 'unknown-type');
    assert.equal(a.ignored, 1);
    assert.equal(reduce(base, null).log.at(-1).ignored, 'malformed');
    assert.equal(reduce(base, { type: 42 }).log.at(-1).ignored, 'malformed');
    const other = reduce(base, { type: 'step.started', runId: 'run-OTHER', stepId: 'a' });
    assert.equal(other.log.at(-1).ignored, 'other-run');
    assert.equal(other.steps[0].status, 'pending');
    assert.equal(reduce(base, ev('__proto__', {})).log.at(-1).ignored, 'unknown-type');
    assert.equal(reduce(base, ev('approval.resolved', { id: 'nope', decision: 'approve' })).log.at(-1).ignored, 'no-effect');
  });

  test('updates are immutable and keep the identity of untouched slices', () => {
    const base = run([...started(), ev('plan.proposed', { plan })]);
    const frozen = JSON.stringify(base);
    const next = reduce(base, ev('text.delta', { messageId: 'm1', delta: 'Hello' }));
    assert.equal(JSON.stringify(base), frozen, 'previous state untouched');
    assert.notEqual(next, base);
    assert.equal(next.steps, base.steps);
    assert.equal(next.plan, base.plan);
    assert.equal(next.approvals, base.approvals);
    assert.notEqual(next.messages, base.messages);
    const stepped = reduce(next, ev('step.started', { stepId: 'a' }));
    assert.equal(stepped.messages, next.messages);
    assert.equal(stepped.steps[1], next.steps[1], 'the untouched step keeps its identity');
    assert.notEqual(stepped.steps[0], next.steps[0]);
  });

  test('the log is capped and counts what it dropped', () => {
    let s = initialState({ logCap: 5 });
    s = reduce(s, ev('run.started', { goal: 'g', autonomy: 'approve' }));
    for (let i = 0; i < 10; i++) s = reduce(s, ev('text.delta', { messageId: 'm', delta: String(i) }));
    assert.equal(s.log.length, 5);
    assert.equal(s.logDropped, 6);
    assert.equal(s.seq, 11);
    assert.equal(s.log.at(-1).n, 11);
    assert.equal(s.messages[0].text, '0123456789');
  });

  test('selectProgress counts settled steps', () => {
    const s = run([...started(), ev('plan.proposed', { plan }), ev('step.started', { stepId: 'a' }), ev('step.finished', { stepId: 'a', status: 'done' })]);
    const p = selectProgress(s);
    assert.equal(p.total, 2);
    assert.equal(p.done, 1);
    assert.equal(p.ratio, 0.5);
    assert.equal(selectProgress(initialState()).ratio, 0);
  });

  test('store: dispatch, subscribe, unsubscribe, reset; replay reproduces any point in time', () => {
    const store = createRunStore();
    const seen = [];
    const off = store.subscribe((state, event) => seen.push(event?.type ?? 'reset'));
    const events = [...started(), ev('plan.proposed', { plan }), ev('step.started', { stepId: 'a' })];
    events.forEach(store.dispatch);
    assert.deepEqual(seen, ['run.started', 'plan.proposed', 'step.started']);
    assert.deepEqual(replay(selectEvents(store.getState())), store.getState());
    assert.equal(replay(events, 2).currentStepId, null);
    assert.equal(replay(events, 0).status, 'idle');
    off();
    store.dispatch(ev('step.finished', { stepId: 'a', status: 'done' }));
    assert.equal(seen.length, 3);
    store.reset();
    assert.equal(store.getState().status, 'idle');
    assert.equal(store.getState().log.length, 0);
  });
});

/* ---------- mock agent ---------- */

describe('mock agent: scripted run end to end', () => {
  test('the refund-desk script runs from goal to summary', () => {
    const h = harness(refundDeskScript);
    assert.deepEqual(h.agent.start(refundDeskGoal), { ok: true, runId: 'run-1' });
    assert.equal(h.state().status, 'planning');
    h.clock.advance(400);
    assert.equal(h.state().plan.steps.length, 5);
    assert.equal(h.state().status, 'running');
    h.clock.advance(5000); // history (+ its text), policy, then the question
    assert.equal(h.state().status, 'awaiting-answer');
    assert.equal(h.state().steps[1].status, 'done');
    assert.match(h.state().messages[0].text, /^Found order #4821/);
    assert.equal(h.state().messages[0].status, 'done');
    const q = selectPendingQuestion(h.state());
    assert.equal(q.options[1].skipSteps, undefined, 'script-only fields do not leak into events');
    assert.deepEqual(h.agent.send({ type: 'question.answer', id: q.id, optionId: 'refund' }), { ok: true });

    h.clock.advance(500); // label ticket
    assert.equal(h.state().receipts.length, 1);
    assert.equal(h.state().receipts[0].action, 'Labelled ticket as “Damaged item”');
    assert.equal(h.state().receipts[0].undoUntil, h.state().receipts[0].at + 90000);
    assert.equal(h.state().status, 'awaiting-approval');
    const refund = selectPendingApproval(h.state());
    assert.equal(refund.title, 'Refund 84 € to Camille Durand');
    assert.equal(refund.tool, 'payments.refund');
    assert.deepEqual(h.agent.approve(refund.id, 'edit', { amount: 60 }), { ok: true });
    h.clock.advance(1200);
    const email = selectPendingApproval(h.state());
    assert.match(email.args.body, /refunded 60 €/, 'later steps see the edited amount');
    assert.deepEqual(h.agent.approve(email.id), { ok: true });
    h.clock.advance(20000);

    const s = h.state();
    assert.equal(s.status, 'finished');
    assert.deepEqual(s.steps.map((x) => x.status), ['done', 'done', 'done', 'done', 'done']);
    assert.equal(s.receipts.length, 3);
    assert.equal(s.receipts[1].target, 'Camille Durand · 60 €');
    assert.equal(s.receipts[1].noUndoReason, 'Refunds can be reversed by Finance only');
    assert.match(s.summary, /refunded: 60 €/);
    assert.equal(s.messages.at(-1).text, s.summary, 'the summary is streamed as the last message');
    assert.equal(s.budget.spent.cost, 0.07);
    assert.equal(h.types()[0], 'run.started');
    assert.equal(h.types().at(-1), 'run.finished');
    assert.ok(h.events.every((e) => e.runId === 'run-1' && typeof e.ts === 'number'));
    assert.equal(h.clock.pending, 0, 'no timers left behind');
  });

  test('a question answer can skip steps, and free text is accepted only when allowed', () => {
    const h = harness(refundDeskScript);
    h.agent.start(refundDeskGoal);
    h.clock.advance(6000);
    const q = selectPendingQuestion(h.state());
    assert.deepEqual(h.agent.send({ type: 'question.answer', id: q.id, optionId: 'nope' }), { ok: false, reason: 'bad-answer' });
    assert.deepEqual(h.agent.send({ type: 'question.answer', id: 'other', optionId: 'refund' }), { ok: false, reason: 'unknown-question' });
    assert.equal(h.agent.send({ type: 'question.answer', id: q.id, optionId: 'replace' }).ok, true);
    h.clock.advance(20000);
    const s = h.state();
    assert.equal(s.status, 'finished');
    assert.deepEqual(s.steps.map((x) => x.status), ['done', 'done', 'done', 'skipped', 'skipped']);
    assert.match(s.summary, /No refund was made/);
    assert.equal(s.approvals.order.length, 0);

    const h2 = harness(refundDeskScript);
    h2.agent.start(refundDeskGoal);
    h2.clock.advance(6000);
    assert.equal(h2.agent.send({ type: 'question.answer', id: 'compensation', text: 'Refund half' }).ok, true);
    assert.equal(h2.state().questions.byId.compensation.answer.text, 'Refund half');
  });

  test('a failing step fails the run and reports what was and was not done', () => {
    const script = simple();
    script.steps[1] = { ...script.steps[1], fail: { error: 'Ticket #9912 is locked by another agent' } };
    const h = harness(script);
    h.agent.start('x');
    h.clock.advance(5000);
    const s = h.state();
    assert.equal(s.status, 'failed');
    assert.equal(s.error, 'Ticket #9912 is locked by another agent');
    assert.deepEqual(s.failure.done, ['Read order history']);
    assert.deepEqual(s.failure.notDone, ['Label ticket', 'Refund order #4821']);
    assert.equal(s.steps[1].status, 'failed');
    assert.equal(s.receipts.length, 0);

    script.steps[1].fail.fatal = false;
    const h2 = harness(script);
    h2.agent.start('x');
    h2.clock.advance(5000);
    assert.equal(h2.state().status, 'awaiting-approval', 'a non-fatal failure lets the run continue');
  });

  test('script mistakes fail loudly', () => {
    assert.throws(() => normalizeScript({ steps: [{ label: 'No tool' }] }), /needs a label and a tool/);
    assert.throws(() => normalizeScript([{ id: 'a', label: 'A', tool: 't' }, { id: 'a', label: 'B', tool: 't' }]), /duplicate id/);
    assert.throws(() => normalizeScript([{ label: 'A', tool: 't', tier: 'nuclear' }]), /unknown tier/);
    assert.throws(() => createMockAgent({ script: [], autonomy: 'yolo' }), /unknown autonomy/);
    assert.equal(fillTemplate('Refund {amount} € for {missing}', { amount: 84 }), 'Refund 84 € for {missing}');
  });
});

describe('mock agent: approvals are enforced on the server side', () => {
  const toApproval = (options) => {
    const h = harness(simple(), options);
    h.agent.start('Refund order #4821');
    h.clock.advance(100 + 200 + 200);
    const approval = selectPendingApproval(h.state());
    assert.ok(approval, 'run is waiting on the costly step');
    return { ...h, approval };
  };

  test('the token never appears in any event', () => {
    const h = toApproval();
    const wire = JSON.stringify(h.events);
    assert.doesNotMatch(wire, /token/i);
    assert.equal(h.last('approval.requested').approval.token, undefined);
    assert.equal(h.agent.untrusted().approve, undefined, 'the untrusted handle has no approve capability');
  });

  test('a forged token is rejected and the step does not run', () => {
    const h = toApproval();
    for (const token of [undefined, '', 'guess', '0'.repeat(36), 42, null, { toString: () => 'x' }]) {
      assert.deepEqual(h.agent.send({ type: 'approval.resolve', id: h.approval.id, token, decision: 'approve' }), { ok: false, reason: 'bad-token' });
    }
    assert.deepEqual(h.agent.untrusted().send({ type: 'approval.resolve', id: h.approval.id, decision: 'approve' }), { ok: false, reason: 'bad-token' });
    h.clock.advance(5000);
    assert.equal(h.state().status, 'awaiting-approval');
    assert.equal(h.state().steps[2].status, 'waiting');
    assert.ok(!h.types().includes('approval.resolved'));
    assert.equal(h.events.filter((e) => e.type === 'step.started' && e.stepId === 'pay').length, 0);
  });

  test('an unknown approval id is rejected', () => {
    const h = toApproval();
    assert.deepEqual(h.agent.send({ type: 'approval.resolve', id: 'run-1-ap99', token: 'x', decision: 'approve' }), { ok: false, reason: 'unknown-approval' });
    assert.deepEqual(h.agent.approve('nope'), { ok: false, reason: 'unknown-approval' });
  });

  test('approve runs the step; the token is one-time', () => {
    const h = toApproval();
    assert.deepEqual(h.agent.approve(h.approval.id), { ok: true });
    assert.deepEqual(h.agent.approve(h.approval.id), { ok: false, reason: 'token-used' });
    assert.deepEqual(h.agent.approve(h.approval.id, 'cancel'), { ok: false, reason: 'token-used' });
    h.clock.advance(300);
    assert.equal(h.state().steps[2].status, 'done');
    assert.equal(h.events.filter((e) => e.type === 'step.started' && e.stepId === 'pay').length, 1, 'ran exactly once');
    assert.equal(h.events.filter((e) => e.type === 'approval.resolved').length, 1);
    assert.equal(h.state().status, 'finished');
  });

  test('edited args replace the agent args in the executed step and in the receipt', () => {
    const h = toApproval();
    assert.deepEqual(h.agent.approve(h.approval.id, 'edit', { amount: 40 }), { ok: true });
    assert.deepEqual(h.last('approval.resolved').args, { amount: 40, order: 4821 });
    h.clock.advance(300);
    const startedEvent = h.events.find((e) => e.type === 'step.started' && e.stepId === 'pay');
    assert.deepEqual(startedEvent.args, { amount: 40, order: 4821 });
    assert.deepEqual(h.state().steps[2].args, { amount: 40, order: 4821 });
    assert.equal(h.state().receipts.at(-1).target, '40 €');
    assert.equal(h.state().approvals.byId[h.approval.id].status, 'edited');
  });

  test('an edit may only touch declared fields, with valid values, and a bad edit does not spend the token', () => {
    const h = toApproval();
    assert.deepEqual(h.agent.approve(h.approval.id, 'edit', { order: 1 }), { ok: false, reason: 'field-not-editable' });
    assert.deepEqual(h.agent.approve(h.approval.id, 'edit', { amount: 5000 }), { ok: false, reason: 'invalid-args' });
    assert.deepEqual(h.agent.approve(h.approval.id, 'edit', { amount: '40' }), { ok: false, reason: 'invalid-args' });
    assert.deepEqual(h.agent.approve(h.approval.id, 'edit'), { ok: false, reason: 'invalid-args' });
    assert.deepEqual(h.agent.approve(h.approval.id, 'maybe'), { ok: false, reason: 'bad-decision' });
    assert.equal(h.state().status, 'awaiting-approval');
    assert.deepEqual(h.agent.approve(h.approval.id, 'edit', { amount: 40 }), { ok: true });
  });

  test('expiry is real: the request expires, the step is skipped, a late approval is rejected', () => {
    const h = toApproval();
    h.clock.advance(29999);
    assert.equal(h.state().status, 'awaiting-approval');
    h.clock.advance(1);
    assert.equal(h.last('approval.resolved').decision, 'expired');
    assert.equal(h.state().approvals.byId[h.approval.id].status, 'expired');
    assert.equal(h.state().steps[2].status, 'skipped');
    assert.deepEqual(h.agent.approve(h.approval.id), { ok: false, reason: 'expired' });
    assert.equal(h.events.filter((e) => e.type === 'step.started' && e.stepId === 'pay').length, 0);
    assert.equal(h.state().status, 'finished', 'onCancel defaults to continue');
  });

  // Approve in time, pause before the action starts, resume a minute after the approval ran out.
  const resumedLate = (extra, decision = 'approve', args) => {
    const h = harness(simple(extra));
    h.agent.start('Refund order #4821');
    h.clock.advance(500);
    const first = selectPendingApproval(h.state());
    h.agent.pause();
    assert.deepEqual(h.agent.approve(first.id, decision, args), { ok: true });
    h.clock.advance(first.expiresAt - h.clock.now() + 60000);
    h.agent.resume();
    h.clock.advance(1);
    const starts = () => h.events.filter((e) => e.type === 'step.started' && e.stepId === 'pay').length;
    return { ...h, first, starts };
  };

  test('by default an approval given in time stands, even when the action starts after its expiry', () => {
    for (const extra of [{}, { recheckExpiryAtStart: false }]) {
      const h = resumedLate(extra);
      assert.equal(h.starts(), 1);
      assert.equal(h.state().approvals.byId[h.first.id].status, 'approved');
      h.clock.advance(300);
      assert.equal(h.state().status, 'finished');
      assert.equal(h.state().steps[2].status, 'done');
      assert.equal(h.state().approvals.order.length, 1);
    }
  });

  test('recheckExpiryAtStart: an approval that ran out before the start is expired and the action asks again', () => {
    const h = resumedLate({ recheckExpiryAtStart: true }, 'edit', { amount: 40 });
    assert.equal(h.starts(), 0, 'nothing ran');
    assert.equal(h.state().approvals.byId[h.first.id].status, 'expired');
    assert.deepEqual(h.agent.approve(h.first.id), { ok: false, reason: 'token-used' });
    assert.equal(h.state().status, 'awaiting-approval');
    assert.equal(h.state().steps[2].status, 'waiting');
    const second = selectPendingApproval(h.state());
    assert.notEqual(second.id, h.first.id);
    assert.ok(second.expiresAt > h.clock.now());
    assert.equal(second.title, 'Refund 40 €');
    assert.deepEqual(second.args, { amount: 40, order: 4821 }, 'the edit is kept');
    assert.deepEqual(h.agent.approve(second.id), { ok: true });
    h.clock.advance(300);
    assert.equal(h.starts(), 1, 'ran once, on the fresh approval');
    assert.equal(h.state().receipts.at(-1).target, '40 €');
    assert.equal(h.state().status, 'finished');
  });

  test('recheckExpiryAtStart: nothing changes while the approval is still valid, and the fresh request can expire too', () => {
    const now = harness(simple({ recheckExpiryAtStart: true }));
    now.agent.start('x');
    now.clock.advance(500);
    now.agent.pause();
    now.agent.approve(selectPendingApproval(now.state()).id);
    now.clock.advance(1000);
    now.agent.resume();
    now.clock.advance(400);
    assert.equal(now.state().status, 'finished');
    assert.equal(now.state().steps[2].status, 'done');
    assert.equal(now.state().approvals.order.length, 1);

    const h = resumedLate({ recheckExpiryAtStart: true });
    h.clock.advance(30000);
    assert.equal(h.starts(), 0);
    assert.deepEqual(h.state().approvals.order.map((id) => h.state().approvals.byId[id].status), ['expired', 'expired']);
    assert.equal(h.state().steps[2].status, 'skipped');
  });

  test('cancel skips the step and the run continues or stops, as the script says', () => {
    const cont = toApproval();
    assert.deepEqual(cont.agent.approve(cont.approval.id, 'cancel'), { ok: true });
    assert.equal(cont.state().steps[2].status, 'skipped');
    assert.equal(cont.state().status, 'finished');
    assert.equal(cont.state().receipts.length, 1, 'no refund receipt');

    const script = simple();
    script.steps[2].onCancel = 'stop';
    script.steps.push({ id: 'mail', label: 'Email customer', tool: 'email.send', tier: 'read', durationMs: 100 });
    const stop = harness(script);
    stop.agent.start('x');
    stop.clock.advance(500);
    stop.agent.approve(selectPendingApproval(stop.state()).id, 'cancel');
    stop.clock.advance(5000);
    assert.equal(stop.state().status, 'stopped');
    assert.equal(stop.state().stopped.reason, 'approval-cancelled');
    assert.deepEqual(stop.state().stopped.partial.kept.map((k) => k.stepId), ['read', 'tag']);
    assert.deepEqual(stop.state().stopped.partial.discarded.map((k) => k.stepId), ['mail']);
  });

  test('a step that requires a skipped step is skipped too', () => {
    const script = simple();
    script.steps.push({ id: 'mail', label: 'Email customer', tool: 'email.send', tier: 'write', durationMs: 100, requires: ['pay'] });
    const h = harness(script);
    h.agent.start('x');
    h.clock.advance(500);
    h.agent.approve(selectPendingApproval(h.state()).id, 'cancel');
    h.clock.advance(1000);
    assert.equal(h.state().steps[3].status, 'skipped');
    assert.match(h.state().steps[3].reason, /Refund order #4821/);
    assert.equal(h.state().status, 'finished');
  });

  test('approvals die with the run', () => {
    const h = toApproval();
    h.agent.stop();
    assert.deepEqual(h.agent.approve(h.approval.id), { ok: false, reason: 'run-ended' });
    assert.equal(h.clock.pending, 0);
  });
});

describe('mock agent: autonomy gating', () => {
  const outcome = (autonomy, extra) => {
    const h = harness(simple(extra), { autonomy });
    h.agent.start('Refund order #4821');
    h.clock.advance(1500);
    return h;
  };

  test('watch never acts: it plans and ends', () => {
    const h = outcome('watch');
    assert.equal(h.state().plan.steps.length, 3);
    assert.ok(!h.types().includes('step.started'));
    assert.equal(h.state().status, 'finished');
    assert.deepEqual(h.agent.send({ type: 'plan.decide', decision: 'go' }), { ok: false, reason: 'not-awaiting-plan' });
    h.clock.advance(60000);
    assert.ok(!h.types().includes('step.started'));
  });

  test('propose waits for plan.decided, then still stops at the costly step', () => {
    const h = outcome('propose');
    assert.equal(h.state().status, 'awaiting-plan');
    assert.ok(!h.types().includes('step.started'));
    assert.deepEqual(h.agent.send({ type: 'plan.decide', decision: 'maybe' }), { ok: false, reason: 'bad-decision' });
    assert.deepEqual(h.agent.send({ type: 'plan.decide', planId: 'run-1-plan', decision: 'go' }), { ok: true });
    assert.equal(h.last('plan.decided').decision, 'go');
    h.clock.advance(1000);
    assert.equal(h.state().status, 'awaiting-approval');
    assert.deepEqual(h.state().steps.map((s) => s.status), ['done', 'done', 'waiting']);
  });

  test('propose: an edited plan drops steps, and cannot add one', () => {
    const h = outcome('propose');
    assert.deepEqual(h.agent.send({ type: 'plan.decide', decision: 'edit', plan: { steps: [{ id: 'read' }, { id: 'wire-money' }] } }), { ok: false, reason: 'unknown-step' });
    assert.deepEqual(h.agent.send({ type: 'plan.decide', decision: 'edit', plan: { steps: [{ id: 'read' }, { id: 'tag' }] } }), { ok: true });
    h.clock.advance(5000);
    assert.equal(h.state().status, 'finished');
    assert.deepEqual(h.state().steps.map((s) => s.id), ['read', 'tag']);
    assert.equal(h.state().approvals.order.length, 0);
  });

  test('propose: "manual" hands the work back and nothing runs', () => {
    const h = outcome('propose');
    assert.deepEqual(h.agent.send({ type: 'plan.decide', decision: 'manual' }), { ok: true });
    assert.equal(h.state().status, 'stopped');
    assert.equal(h.state().stopped.reason, 'manual');
    assert.equal(h.state().stopped.partial.discarded.length, 3);
    assert.ok(!h.types().includes('step.started'));
  });

  test('approve runs read and write steps and waits on the costly one', () => {
    const h = outcome('approve');
    assert.deepEqual(h.state().steps.map((s) => s.status), ['done', 'done', 'waiting']);
    assert.equal(h.state().status, 'awaiting-approval');
    assert.equal(h.state().planAwaiting, false);
  });

  test('alone still asks for a costly step, unless its task type is pre-approved', () => {
    const asks = outcome('alone');
    assert.equal(asks.state().status, 'awaiting-approval');
    const free = outcome('alone', { preApproved: ['refund'] });
    assert.equal(free.state().status, 'finished');
    assert.equal(free.state().approvals.order.length, 0);
    assert.deepEqual(free.state().steps.map((s) => s.status), ['done', 'done', 'done']);
    const notAlone = outcome('approve', { preApproved: ['refund'] });
    assert.equal(notAlone.state().status, 'awaiting-approval', 'pre-approval only counts when running alone');
  });
});

describe('mock agent: pause, resume, stop, undo, budget', () => {
  test('pause really holds the timeline and resume continues where it was', () => {
    const h = harness(simple());
    h.agent.start('x');
    h.clock.advance(100 + 50); // 50 ms into the 200 ms read step
    assert.deepEqual(h.agent.pause(), { ok: true });
    assert.deepEqual(h.agent.pause(), { ok: false, reason: 'already-paused' });
    assert.equal(h.state().status, 'paused');
    const count = h.events.length;
    h.clock.advance(60000);
    assert.equal(h.events.length, count, 'nothing happens while paused');
    assert.equal(h.state().steps[0].status, 'running');
    assert.deepEqual(h.agent.resume(), { ok: true });
    assert.deepEqual(h.agent.resume(), { ok: false, reason: 'not-paused' });
    h.clock.advance(149);
    assert.equal(h.state().steps[0].status, 'running', 'the remaining 150 ms are still owed');
    h.clock.advance(1);
    assert.equal(h.state().steps[0].status, 'done');
  });

  test('an approval given while paused runs only after resume', () => {
    const h = harness(simple());
    h.agent.start('x');
    h.clock.advance(500);
    h.agent.send({ type: 'run.pause' });
    assert.deepEqual(h.agent.approve(selectPendingApproval(h.state()).id), { ok: true });
    h.clock.advance(5000);
    assert.ok(!h.events.some((e) => e.type === 'step.started' && e.stepId === 'pay'));
    h.agent.send({ type: 'run.resume' });
    h.clock.advance(300);
    assert.equal(h.state().steps[2].status, 'done');
  });

  test('stop reports what was kept and what was discarded, and nothing runs afterwards', () => {
    const h = harness(simple());
    h.agent.start('x');
    h.clock.advance(100 + 200 + 80); // read done, label in progress
    assert.deepEqual(h.agent.stop(), { ok: true });
    const stopped = h.last('run.stopped');
    assert.equal(stopped.reason, 'user');
    assert.deepEqual(stopped.partial.kept, [{ stepId: 'read', label: 'Read order history' }]);
    assert.deepEqual(stopped.partial.discarded.map((d) => d.stepId), ['tag', 'pay']);
    assert.match(stopped.partial.discarded[0].why, /nothing was committed/);
    assert.equal(stopped.partial.discarded[1].why, 'Not started');
    const count = h.events.length;
    h.clock.advance(60000);
    assert.equal(h.events.length, count);
    assert.equal(h.state().receipts.length, 0, 'the interrupted write left no receipt');
    assert.deepEqual(h.agent.stop(), { ok: false, reason: 'not-active' });
    assert.deepEqual(h.agent.pause(), { ok: false, reason: 'not-active' });
    assert.equal(h.agent.start('again').ok, true, 'a new run can start after a stop');
    assert.equal(h.state().runId, 'run-2');
  });

  test('a second start while running is refused', () => {
    const h = harness(simple());
    h.agent.start('x');
    assert.deepEqual(h.agent.start('y'), { ok: false, reason: 'already-running' });
  });

  test('undo works inside the window and fails after it', () => {
    const h = harness(simple());
    h.agent.start('x');
    h.clock.advance(500);
    const receipt = h.state().receipts[0];
    assert.deepEqual(h.agent.undo('nope'), { ok: false, reason: 'unknown-receipt' });
    assert.deepEqual(h.agent.undo(receipt.id), { ok: true });
    assert.equal(h.state().receipts[0].status, 'undone');
    assert.deepEqual(h.last('receipt.updated'), { type: 'receipt.updated', runId: 'run-1', ts: h.clock.now(), id: receipt.id, patch: { status: 'undone' } });
    assert.deepEqual(h.agent.undo(receipt.id), { ok: false, reason: 'already-undone' });

    const late = harness(simple());
    late.agent.start('x');
    late.clock.advance(500);
    const r = late.state().receipts[0];
    late.clock.advance(5001);
    assert.deepEqual(late.agent.send({ type: 'receipt.undo', id: r.id }), { ok: false, reason: 'undo-expired' });
    assert.equal(late.state().receipts[0].status, 'done');

    const paid = harness(simple());
    paid.agent.start('x');
    paid.clock.advance(500);
    paid.agent.approve(selectPendingApproval(paid.state()).id);
    paid.clock.advance(300);
    assert.deepEqual(paid.agent.undo(paid.state().receipts[1].id), { ok: false, reason: 'not-undoable' });
  });

  test('budget ticks, pauses the run with a question at the limit, and obeys the answer', () => {
    const script = () => ({
      planMs: 0, budget: { limit: { cost: 0.05 }, currency: 'EUR' },
      steps: ['a', 'b', 'c', 'd'].map((id) => ({ id, label: `Step ${id}`, tool: 't', tier: 'read', durationMs: 100, cost: 0.03 })),
    });
    const h = harness(script());
    h.agent.start('x');
    h.clock.advance(0);
    assert.deepEqual(h.state().budget, { spent: { ms: 0, cost: 0 }, limit: { cost: 0.05 }, currency: 'EUR' });
    h.clock.advance(100);
    assert.equal(h.state().budget.spent.cost, 0.03);
    assert.equal(h.state().status, 'running');
    h.clock.advance(100);
    assert.equal(h.state().budget.spent.cost, 0.06);
    assert.equal(h.state().status, 'paused');
    assert.equal(h.state().pauseReason, 'budget');
    const q = selectPendingQuestion(h.state());
    assert.deepEqual(q.options.map((o) => o.id), ['continue', 'stop']);
    h.clock.advance(60000);
    assert.equal(h.state().steps[2].status, 'pending', 'held until answered');
    assert.deepEqual(h.agent.resume(), { ok: false, reason: 'not-paused' }, 'resume cannot bypass the budget question');
    assert.equal(h.agent.send({ type: 'question.answer', id: q.id, optionId: 'continue' }).ok, true);
    assert.equal(h.state().budget.limit.cost, 0.1);
    assert.equal(h.state().status, 'running');
    h.clock.advance(200);
    assert.equal(h.state().status, 'finished', 'the limit is not asked about once no work is left');

    const s = harness(script());
    s.agent.start('x');
    s.clock.advance(200);
    s.agent.send({ type: 'question.answer', id: selectPendingQuestion(s.state()).id, optionId: 'stop' });
    assert.equal(s.state().status, 'stopped');
    assert.equal(s.state().stopped.reason, 'budget');
    assert.deepEqual(s.state().stopped.partial.kept.map((k) => k.stepId), ['a', 'b']);
  });

  test('speed scales the timeline but not the approval expiry', () => {
    const h = harness(simple(), { speed: 10 });
    h.agent.start('x');
    h.clock.advance(50);
    assert.equal(h.state().status, 'awaiting-approval');
    h.clock.advance(29000);
    assert.equal(h.state().status, 'awaiting-approval');
    assert.deepEqual(h.agent.send({ type: 'nope' }), { ok: false, reason: 'unknown-command' });
  });

  test('the fake clock fires timers in order and can cancel them', () => {
    const clock = createFakeClock(0);
    const seen = [];
    clock.setTimeout(() => seen.push('b'), 20);
    clock.setTimeout(() => { seen.push('a'); clock.setTimeout(() => seen.push('a2'), 5); }, 10);
    const id = clock.setTimeout(() => seen.push('never'), 15);
    clock.clearTimeout(id);
    clock.advance(30);
    assert.deepEqual(seen, ['a', 'a2', 'b']);
    assert.equal(clock.now(), 30);
  });
});

/* ---------- transport ---------- */

describe('transport', () => {
  test('the line parser reads NDJSON and SSE, across arbitrary chunk boundaries', () => {
    const out = [];
    const errors = [];
    const p = createLineParser((e) => out.push(e), (err) => errors.push(err.message));
    p.push('{"type":"run.started","runId":"r"}\n{"type":"text.de');
    p.push('lta","messageId":"m","delta":"Hi"}\n');
    p.push(': keep-alive\nevent: message\nid: 7\ndata: {"type":"text.done",\ndata: "messageId":"m"}\n\n');
    p.push('data: {"type":"step.started","stepId":"a"}\r\n\r\n');
    p.push('not json\n');
    p.push('data: [DONE]\n\n');
    p.push('{"type":"run.finished"}');
    p.flush();
    assert.deepEqual(out.map((e) => e.type), ['run.started', 'text.delta', 'text.done', 'step.started', 'run.finished']);
    assert.equal(out[2].messageId, 'm');
    assert.equal(errors.length, 1);
    assert.equal(p.lastEventId, '7');
  });

  test('connectStream dispatches a byte stream into a store', async () => {
    const store = createRunStore();
    const enc = new TextEncoder();
    const text = [ev('run.started', { goal: 'g', autonomy: 'approve' }), ev('text.delta', { messageId: 'm', delta: 'Remboursé 84 €' }), ev('run.finished', { summary: 'ok' })]
      .map((e) => JSON.stringify(e)).join('\n');
    const bytes = enc.encode(text);
    const readable = new ReadableStream({
      start(c) {
        for (let i = 0; i < bytes.length; i += 7) c.enqueue(bytes.slice(i, i + 7)); // splits a multi-byte character
        c.close();
      },
    });
    const result = await connectStream(readable, store).done;
    assert.deepEqual(result, { events: 3, sawEnd: true });
    assert.equal(store.getState().status, 'finished');
    assert.equal(store.getState().messages[0].text, 'Remboursé 84 €');
  });

  test('connectStream reports bad lines through onError and keeps going', async () => {
    const got = [];
    const errors = [];
    async function* source() { yield 'oops\n'; yield '{"type":"run.paused","runId":"r"}\n'; }
    await connectStream(source(), (e) => got.push(e.type), { onError: (e) => errors.push(e.message) }).done;
    assert.deepEqual(got, ['run.paused']);
    assert.equal(errors.length, 1);
  });

  test('backoff grows and is capped', () => {
    assert.deepEqual([1, 2, 3, 4, 10].map((n) => backoffDelay(n, { baseMs: 500, maxMs: 5000 })), [500, 1000, 2000, 4000, 5000]);
    assert.equal(backoffDelay(3, { baseMs: 100, jitter: 0.5, random: () => 0 }), 200);
  });

  test('connectSSE reconnects after a failure and a dropped stream, and stops at the end of the run', async () => {
    const store = createRunStore();
    const delays = [];
    const errors = [];
    let calls = 0;
    const body = (lines) => new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(lines.join(''))); c.close(); } });
    const fetch = async (url, init) => {
      calls++;
      if (calls === 1) throw new Error('network down');
      if (calls === 2) return { ok: true, status: 200, body: body([`id: 1\ndata: ${JSON.stringify(ev('run.started', { goal: 'g', autonomy: 'approve' }))}\n\n`]) };
      assert.equal(init.headers['Last-Event-ID'], '1');
      return { ok: true, status: 200, body: body([`data: ${JSON.stringify(ev('run.finished', { summary: 'done' }))}\n\n`]) };
    };
    const closed = new Promise((resolve) => {
      connectSSE('/runs/1/events', store, {
        fetch,
        retry: { baseMs: 100, maxMs: 1000 },
        timers: { setTimeout: (fn, ms) => { delays.push(ms); queueMicrotask(fn); return 1; }, clearTimeout() {} },
        onError: (err, info) => errors.push([err.message, info.willRetry]),
        onState: (s) => { if (s === 'closed') resolve(); },
      });
    });
    await closed;
    assert.equal(calls, 3);
    assert.deepEqual(delays, [100, 100], 'backoff restarts after a connection that delivered events');
    assert.deepEqual(errors, [['network down', true], ['Stream ended before the run did', true]]);
    assert.equal(store.getState().status, 'finished');
  });

  test('connectSSE gives up on a 4xx', async () => {
    const errors = [];
    await new Promise((resolve) => {
      connectSSE('/x', () => {}, {
        fetch: async () => ({ ok: false, status: 403 }),
        onError: (err, info) => errors.push(info.willRetry),
        onState: (s) => { if (s === 'closed') resolve(); },
      });
    });
    assert.deepEqual(errors, [false]);
  });
});

describe('AG-UI mapping', () => {
  test('a full mock run survives the round trip through AG-UI events', () => {
    const h = harness(refundDeskScript);
    h.agent.start(refundDeskGoal);
    h.clock.advance(6000);
    h.agent.send({ type: 'question.answer', id: 'compensation', optionId: 'refund' });
    h.clock.advance(500);
    h.agent.approve(selectPendingApproval(h.state()).id, 'edit', { amount: 50 });
    h.clock.advance(1200);
    h.agent.approve(selectPendingApproval(h.state()).id);
    h.clock.advance(20000);
    assert.equal(h.state().status, 'finished');

    const decoder = createAgUiDecoder();
    const agui = h.events.flatMap(toAgUi);
    const back = agui.flatMap((e) => decoder.decode(e));
    assert.deepEqual(back, h.events);
    assert.deepEqual(replay(back), replay(h.events));
    assert.ok(agui.every((e) => typeof e.type === 'string' && e.type === e.type.toUpperCase()));
    for (const name of ['RUN_STARTED', 'STEP_STARTED', 'STEP_FINISHED', 'TEXT_MESSAGE_CONTENT', 'TOOL_CALL_START', 'TOOL_CALL_ARGS', 'TOOL_CALL_END', 'TOOL_CALL_RESULT', 'STATE_DELTA', 'RUN_FINISHED']) {
      assert.ok(agui.some((e) => e.type === name), `${name} is produced`);
    }
  });

  test('each event maps to the expected AG-UI name', () => {
    const name = (e) => toAgUi(e).map((x) => x.type);
    assert.deepEqual(name(ev('run.started', { goal: 'g' })), ['RUN_STARTED']);
    assert.deepEqual(name(ev('step.started', { stepId: 'a', tool: 'orders.search', args: { q: 1 } })), ['STEP_STARTED', 'TOOL_CALL_START', 'TOOL_CALL_ARGS', 'TOOL_CALL_END']);
    assert.deepEqual(name(ev('step.finished', { stepId: 'a', status: 'done', result: { n: 1 } })), ['TOOL_CALL_RESULT', 'STEP_FINISHED']);
    assert.deepEqual(name(ev('text.delta', { messageId: 'm', delta: 'x' })), ['TEXT_MESSAGE_CONTENT']);
    assert.deepEqual(name(ev('text.done', { messageId: 'm' })), ['TEXT_MESSAGE_END']);
    assert.deepEqual(name(ev('plan.proposed', { plan })), ['STATE_DELTA']);
    assert.deepEqual(name(ev('run.failed', { error: 'boom' })), ['RUN_ERROR']);
    assert.equal(toAgUi(ev('run.failed', { error: 'boom' }))[0].message, 'boom');
    const interrupt = toAgUi(ev('approval.requested', { approval: { id: 'ap1', title: 'Refund' } }))[0];
    assert.equal(interrupt.type, 'RUN_FINISHED');
    assert.equal(interrupt.outcome, 'interrupt');
    assert.equal(interrupt.interrupt.id, 'ap1');
    const custom = toAgUi(ev('run.paused', { reason: 'user' }))[0];
    assert.equal(custom.type, 'CUSTOM');
    assert.equal(custom.name, 'ux.run.paused');
    assert.deepEqual(toAgUi(null), []);
  });

  test('plain AG-UI events (no rawEvent) from a real server decode into kit events', () => {
    const d = createAgUiDecoder();
    const out = [
      { type: AGUI.RUN_STARTED, threadId: 't1', runId: 'r9', timestamp: 5 },
      { type: AGUI.STEP_STARTED, stepName: 'lookup' },
      { type: AGUI.TOOL_CALL_START, toolCallId: 'c1', toolCallName: 'orders.search' },
      { type: AGUI.TOOL_CALL_ARGS, toolCallId: 'c1', delta: '{"custo' },
      { type: AGUI.TOOL_CALL_ARGS, toolCallId: 'c1', delta: 'mer":"Camille"}' },
      { type: AGUI.TOOL_CALL_END, toolCallId: 'c1' },
      { type: AGUI.TOOL_CALL_RESULT, toolCallId: 'c1', messageId: 'x', content: '{"orders":12}', role: 'tool' },
      { type: AGUI.STEP_FINISHED, stepName: 'lookup' },
      { type: AGUI.TOOL_CALL_START, toolCallId: 'c2', toolCallName: 'policy.lookup' },
      { type: AGUI.TOOL_CALL_RESULT, toolCallId: 'c2', messageId: 'y', content: 'plain text', role: 'tool' },
      { type: AGUI.TEXT_MESSAGE_START, messageId: 'm1', role: 'assistant' },
      { type: AGUI.TEXT_MESSAGE_CONTENT, messageId: 'm1', delta: 'Done.' },
      { type: AGUI.TEXT_MESSAGE_END, messageId: 'm1' },
      { type: AGUI.STATE_DELTA, delta: [{ op: 'add', path: '/receipts/-', value: { id: 'rc1', action: 'Refunded', status: 'done' } }] },
      { type: AGUI.CUSTOM, name: 'someone.else', value: {} },
      { type: 'SOMETHING_NEW' },
      { type: AGUI.RUN_FINISHED, threadId: 't1', runId: 'r9', result: 'All done' },
    ].flatMap((e) => d.decode(e));
    assert.deepEqual(out.map((e) => e.type), ['run.started', 'step.started', 'step.finished', 'step.started', 'step.finished', 'text.delta', 'text.done', 'receipt.created', 'run.finished']);
    assert.ok(out.every((e) => e.runId === 'r9'));
    assert.equal(out[0].ts, 5);
    assert.deepEqual(out[2].result, { orders: 12 }, 'a tool result inside a step lands on that step');
    assert.equal(out[3].stepId, 'c2', 'a tool call outside any step becomes a step');
    assert.equal(out[4].result, 'plain text');
    const s = replay(out);
    assert.equal(s.status, 'finished');
    assert.equal(s.summary, 'All done');
    assert.equal(s.steps.length, 2);
    assert.equal(s.messages[0].text, 'Done.');
    assert.equal(s.receipts.length, 1);
    assert.equal(fromAgUi({ type: AGUI.RUN_ERROR, message: 'Model overloaded' })[0].error, 'Model overloaded');
    assert.equal(fromAgUi({ type: AGUI.RUN_FINISHED, outcome: 'interrupt', interrupt: { id: 'q1', reason: 'question', payload: { prompt: 'Which?', options: [] } } })[0].type, 'question.asked');
  });
});

/* ---------- surface spec ---------- */

const card = (children, extra = []) => ({
  id: 'sf', root: 'root',
  components: [{ id: 'root', type: 'card', children: children.map((c) => c.id) }, ...children, ...extra],
});
const codes = (spec, options) => validateSurface(spec, options).errors.map((e) => e.code);
const text = (id, value) => ({ id, type: 'text', text: value });

describe('surface validation', () => {
  test('the example surfaces are valid, except the hostile one', () => {
    for (const [name, spec] of Object.entries(exampleSurfaces)) {
      const res = validateSurface(spec);
      if (name === 'hostile') assert.equal(res.ok, false);
      else assert.deepEqual(res.errors, [], name);
    }
    assert.ok(validateSurface(exampleSurfaces.hostile).errors.length >= 5);
  });

  test('a minimal spec with every component type is accepted', () => {
    const all = [
      text('t', 'Order #4821'), { id: 'h', type: 'heading', text: { path: '/title' }, level: 3 },
      { id: 'l', type: 'list', items: ['One', 'Two'] }, { id: 'kv', type: 'key-value', items: [{ label: 'Total', value: 84 }] },
      { id: 'tb', type: 'table', columns: [{ key: 'id', label: 'Order' }], rows: [{ id: '4821' }] },
      { id: 'c', type: 'card', children: [] }, { id: 'd', type: 'divider' }, { id: 'b', type: 'badge', kind: 'tier', value: 'costly' },
      { id: 'ch', type: 'choice', label: 'Pick', options: [{ id: 'a', label: 'A' }] },
      { id: 'f', type: 'form', fields: [{ name: 'email', label: 'Email', type: 'email' }] },
      { id: 'br', type: 'button-row', actions: [{ id: 'ok', label: 'Confirm', primary: true }, { id: 'no', label: 'Not now' }] },
      { id: 'img', type: 'image', src: 'https://cdn.example.com/lamp.jpg', alt: 'Cracked lamp' },
      { id: 'p', type: 'progress', value: 2, max: 5, label: 'Step 2 of 5' },
    ];
    const spec = { ...card(all), data: { title: 'Refund' } };
    assert.deepEqual(validateSurface(spec).errors, []);
    assert.deepEqual(new Set(all.map((c) => c.type)), new Set(COMPONENT_TYPES));
  });

  test('rejects things that are not a surface at all', () => {
    for (const bad of [null, undefined, 'spec', 42, [], () => {}]) assert.equal(validateSurface(bad).ok, false);
    assert.ok(codes({ id: 'x', root: 'r' }).includes('missing-prop'));
    assert.ok(codes({ id: 'x', root: 'r', components: [] }).includes('missing-prop'));
    assert.ok(codes({ ...card([text('t', 'a')]), onload: 'x' }).includes('unknown-prop'));
  });

  test('rejects unknown component types', () => {
    for (const type of ['script', 'iframe', 'html', 'Text', 'constructor', '__proto__', 'toString', undefined, 7]) {
      assert.ok(codes(card([{ id: 'x', type }])).includes('unknown-type'), String(type));
    }
  });

  test('rejects unknown and missing props', () => {
    assert.ok(codes(card([{ ...text('t', 'Hi'), html: 'x' }])).includes('unknown-prop'));
    assert.ok(codes(card([{ ...text('t', 'Hi'), style: 'color:red' }])).includes('unknown-prop'));
    assert.ok(codes(card([{ ...text('t', 'Hi'), onclick: 'x' }])).includes('unknown-prop'));
    assert.ok(codes(card([{ id: 't', type: 'text' }])).includes('missing-prop'));
    assert.ok(codes(card([{ id: 'f', type: 'form', fields: [{ name: 'a', label: 'A', type: 'text', pattern: '.*' }] }])).includes('unknown-prop'));
    assert.ok(codes(card([{ id: 'f', type: 'form', fields: [{ name: 'a', label: 'A', type: 'password' }] }])).includes('bad-value'));
    assert.ok(codes(card([{ id: 'f', type: 'form', fields: [{ name: 'a', label: 'A', type: 'select' }] }])).includes('missing-prop'));
    assert.ok(codes(card([{ id: 't', type: 'text', text: 42 }])).includes('bad-type'));
    assert.ok(codes(card([{ id: 'b', type: 'badge', kind: 'mood', value: 'x' }])).includes('bad-value'));
  });

  test('rejects more than two actions and more than one primary', () => {
    const three = { id: 'br', type: 'button-row', actions: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }] };
    assert.ok(codes(card([three])).includes('too-many'));
    const twoPrimary = { id: 'br', type: 'button-row', actions: [{ id: 'a', label: 'A', primary: true }, { id: 'b', label: 'B', primary: true }] };
    assert.ok(codes(card([twoPrimary])).includes('bad-value'));
    const dup = { id: 'br', type: 'button-row', actions: [{ id: 'a', label: 'A' }, { id: 'a', label: 'B' }] };
    assert.ok(codes(card([dup])).includes('duplicate'));
  });

  test('rejects depth over 6', () => {
    const nest = (levels) => {
      const components = [];
      for (let i = 0; i < levels; i++) components.push({ id: `c${i}`, type: 'card', children: i < levels - 1 ? [`c${i + 1}`] : [] });
      return { id: 'deep', root: 'c0', components };
    };
    assert.equal(validateSurface(nest(LIMITS.depth)).ok, true);
    assert.deepEqual(codes(nest(LIMITS.depth + 1)), ['too-deep']);
  });

  test('rejects more than 200 nodes', () => {
    const many = (count) => card(Array.from({ length: count - 1 }, (_, i) => text(`t${i}`, 'x')));
    assert.equal(validateSurface(many(200)).ok, true);
    assert.deepEqual(codes(many(201)), ['too-many']);
  });

  test('rejects broken trees: missing root, dangling child, cycle, shared child, orphan, duplicate id', () => {
    assert.ok(codes({ id: 's', root: 'nope', components: [text('t', 'x')] }).includes('bad-ref'));
    assert.ok(codes({ id: 's', root: 'r', components: [{ id: 'r', type: 'card', children: ['ghost'] }] }).includes('bad-ref'));
    assert.ok(codes({ id: 's', root: 'a', components: [{ id: 'a', type: 'card', children: ['b'] }, { id: 'b', type: 'card', children: ['a'] }] }).includes('cycle'));
    assert.ok(codes({ id: 's', root: 'a', components: [{ id: 'a', type: 'card', children: ['a'] }] }).includes('cycle'));
    assert.ok(codes({ id: 's', root: 'a', components: [{ id: 'a', type: 'card', children: ['t', 't'] }, text('t', 'x')] }).includes('shared-child'));
    assert.ok(codes(card([text('t', 'x')], [text('lost', 'y')])).includes('orphan'));
    assert.ok(codes({ id: 's', root: 'a', components: [text('a', 'x'), text('a', 'y')] }).includes('duplicate'));
    assert.ok(codes(card([{ id: '9 bad id', type: 'divider' }])).includes('bad-id'));
  });

  test('rejects non-allowlisted image URLs', () => {
    const img = (src) => card([{ id: 'i', type: 'image', src, alt: 'Photo' }]);
    for (const src of [
      'http://cdn.example.com/a.png', 'javascript:alert(1)', 'JaVaScRiPt:alert(1)', '//cdn.example.com/a.png', '/local.png', 'file:///etc/passwd',
      'data:text/html;base64,PHNjcmlwdD4=', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/png,notbase64', 'blob:https://x/1',
      'https://user:pw@example.com/a.png', 'https://example.com/a.png" onerror="x', 'https://exa mple.com/a.png', '', 42,
    ]) {
      assert.ok(codes(img(src)).includes('url-not-allowed'), String(src));
    }
    assert.equal(validateSurface(img('https://cdn.example.com/a.png')).ok, true);
    assert.equal(validateSurface(img('data:image/png;base64,iVBORw0KGgo=')).ok, true);
    assert.equal(validateSurface(img('https://img.evil.example/a.png'), { imageHosts: ['example.com'] }).ok, false);
    assert.equal(validateSurface(img('https://cdn.example.com/a.png'), { imageHosts: ['example.com'] }).ok, true);
    assert.equal(validateSurface(img('https://notexample.com/a.png'), { imageHosts: ['example.com'] }).ok, false);
    assert.match(checkImageUrl('data:image/png;base64,' + 'A'.repeat(LIMITS.dataUrl)), /larger than/);
    assert.ok(codes(card([{ id: 'i', type: 'image', src: 'https://cdn.example.com/a.png' }])).includes('missing-prop'), 'alt is required');
  });

  test('rejects any attempt at markup or script, anywhere', () => {
    const hostile = [
      '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '<b>bold</b>', '</div>', '<!-- x -->', '<svg/onload=alert(1)>',
      'javascript:alert(1)', 'java\tscript:alert(1)', ' JAVASCRIPT:alert(1)', 'vbscript:msgbox(1)', 'data:text/html,<p>x',
      '" onmouseover="alert(1)', 'x onerror = steal()', '&lt;script&gt;', '&#60;script&#62;', '&#x3c;iframe',
    ];
    for (const value of hostile) {
      assert.ok(hostileReason(value), value);
      assert.equal(validateSurface(card([text('t', value)])).ok, false, `text: ${value}`);
      assert.equal(validateSurface({ ...card([text('t', { path: '/x' })]), data: { x: value } }).ok, false, `data: ${value}`);
    }
    assert.equal(validateSurface(card([{ id: 'c', type: 'choice', label: 'Pick', options: [{ id: 'a', label: '<i>A</i>' }] }])).ok, false);
    assert.equal(validateSurface(card([{ id: 'tb', type: 'table', columns: [{ key: 'a', label: 'A' }], rows: [{ a: '<a href=x>' }] }])).ok, false);
    assert.equal(validateSurface(card([{ id: 'kv', type: 'key-value', items: [{ label: 'Note', value: '<u>x</u>' }] }])).ok, false);
    assert.equal(validateSurface({ ...card([text('t', 'ok')]), title: '<h1>Big</h1>' }).ok, false);
    for (const fine of ['Total < 100 €', '3 > 2', 'Tom & Jerry', 'Reply by 5 pm; on time = good', 'a<3']) {
      assert.equal(hostileReason(fine), null, fine);
    }
  });

  test('rejects prototype-pollution keys and non-JSON data', () => {
    const polluted = JSON.parse('{"id":"s","root":"r","components":[{"id":"r","type":"text","text":"x","__proto__":{"x":1}}]}');
    assert.ok(codes(polluted).includes('forbidden-key'));
    const data = JSON.parse('{"a":{"__proto__":{"polluted":true}}}');
    assert.ok(codes({ ...card([text('t', 'x')]), data }).includes('forbidden-key'));
    assert.ok(codes({ ...card([text('t', 'x')]), data: { fn: () => 1 } }).includes('bad-type'));
    assert.ok(codes({ ...card([text('t', 'x')]), data: [] }).includes('bad-type'));
    assert.ok(codes(card([text('t', { path: '/__proto__/x' })])).includes('bad-binding'));
    assert.ok(codes(card([text('t', { path: 'no-slash' })])).includes('bad-binding'));
    assert.equal({}.polluted, undefined);
  });

  test('an unresolved binding is a warning, not an error', () => {
    const res = validateSurface({ ...card([text('t', { path: '/later' })]), data: {} });
    assert.equal(res.ok, true);
    assert.equal(res.warnings.length, 1);
  });
});

describe('surface data', () => {
  const data = { order: { id: 4821, items: ['Lamp'], status: 'delivered' }, 'a/b': { '~': 1 } };

  test('resolvePointer', () => {
    assert.equal(resolvePointer(data, '/order/id'), 4821);
    assert.equal(resolvePointer(data, '/order/items/0'), 'Lamp');
    assert.equal(resolvePointer(data, ''), data);
    assert.equal(resolvePointer(data, '/a~1b/~0'), 1);
    assert.equal(resolvePointer(data, '/order/missing'), undefined);
    assert.equal(resolvePointer(data, '/order/items/01'), undefined);
    assert.equal(resolvePointer(data, '/order/items/length'), undefined);
    assert.equal(resolvePointer(data, '/constructor'), undefined);
    assert.equal(resolvePointer(data, '/order/toString'), undefined, 'inherited properties are not data');
  });

  test('applyDataPatch: set, append, remove, immutably', () => {
    const snapshot = JSON.stringify(data);
    const res = applyDataPatch(data, [
      { op: 'set', path: '/order/status', value: 'refunded' },
      { op: 'append', path: '/order/items', value: 'Bulb' },
      { op: 'set', path: '/refund/amount', value: 84 },
      { op: 'append', path: '/notes', value: 'Called customer' },
      { op: 'remove', path: '/a~1b' },
    ]);
    assert.equal(res.ok, true);
    assert.deepEqual(res.data, { order: { id: 4821, items: ['Lamp', 'Bulb'], status: 'refunded' }, refund: { amount: 84 }, notes: ['Called customer'] });
    assert.equal(JSON.stringify(data), snapshot, 'input untouched');
    const one = applyDataPatch(data, { op: 'replace', path: '/order/status', value: 'x' });
    assert.equal(one.data['a/b'], data['a/b'], 'untouched branches keep their identity');
    assert.notEqual(one.data.order, data.order);
    assert.equal(applyDataPatch(data, { op: 'add', path: '/order/items/-', value: 'Shade' }).data.order.items.length, 2);
    assert.deepEqual(applyDataPatch(data, { op: 'remove', path: '/order/items/0' }).data.order.items, []);
  });

  test('applyDataPatch is atomic and refuses hostile or malformed patches', () => {
    const bad = [
      [{ op: 'set', path: '/order/status', value: 'ok' }, { op: 'remove', path: '/nope' }],
      { op: 'set', path: '/order/note', value: '<script>x</script>' },
      { op: 'set', path: '/__proto__/polluted', value: true },
      { op: 'set', path: '/constructor/prototype/polluted', value: true },
      { op: 'set', path: 'order', value: 1 },
      { op: 'set', path: '', value: {} },
      { op: 'set', path: '/order/id/deeper', value: 1 },
      { op: 'set', path: '/order/items/9', value: 'gap' },
      { op: 'append', path: '/order/status', value: 'x' },
      { op: 'explode', path: '/order' },
      { op: 'set', path: '/x' },
      { op: 'set', path: '/fn', value: () => 1 },
      'nonsense', null,
    ];
    for (const patch of bad) {
      const res = applyDataPatch(data, patch);
      assert.equal(res.ok, false, JSON.stringify(patch));
      assert.equal(res.data, data, 'data is returned unchanged');
      assert.ok(res.errors.length >= 1);
    }
    assert.equal({}.polluted, undefined);
  });

  test('resolveSurface builds the tree and resolves bindings against patched data', () => {
    const spec = {
      id: 'order', root: 'root',
      components: [
        { id: 'root', type: 'card', title: { path: '/title' }, children: ['status', 'items'] },
        { id: 'status', type: 'badge', kind: 'status', value: { path: '/order/status' } },
        { id: 'items', type: 'list', items: { path: '/order/items' } },
      ],
      data: { title: 'Order #4821', order: { status: 'pending', items: ['Lamp'] } },
    };
    assert.equal(validateSurface(spec).ok, true);
    const tree = resolveSurface(spec);
    assert.equal(tree.title, 'Order #4821');
    assert.deepEqual(tree.children.map((c) => c.id), ['status', 'items']);
    assert.equal(tree.children[0].value, 'pending');
    const patched = applyDataPatch(spec.data, { op: 'set', path: '/order/status', value: 'done' });
    assert.equal(resolveSurface(spec, patched.data).children[0].value, 'done');
    assert.deepEqual(resolveSurface(spec, patched.data).children[1].items, ['Lamp']);
    assert.equal(resolveSurface({ root: 'nope', components: [] }), null);
  });
});
