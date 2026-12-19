// A deterministic dataset for the refund-desk scenario: thirty days of agent runs with their traces,
// the tool calls, an eval suite for two agent versions, human feedback, the autonomy ledger and the
// audit log. Everything comes from one seeded generator: same seed, same data, on every machine.
// DOM-free. No Math.random and no Date.now: "now" is a fixed moment.
import { chain } from './hash-chain.js';
import { traceTotals } from './trace-layout.js';
import { DAY_MS } from './_util.js';

/* ---------- seeded generator ---------- */

/** mulberry32: a small, well-distributed 32-bit PRNG. Returns a function giving numbers in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  const rng = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    gauss: () => {
      const u = Math.max(next(), 1e-9);
      const v = next();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    /** Log-normal around a median: most values near it, a long tail above. */
    logn: (median, sigma) => median * Math.exp(sigma * rng.gauss()),
    weighted: (pairs) => {
      const total = pairs.reduce((s, p) => s + p[1], 0);
      let x = next() * total;
      for (const [v, w] of pairs) {
        x -= w;
        if (x < 0) return v;
      }
      return pairs[pairs.length - 1][0];
    },
  };
  return rng;
}

/* ---------- the world ---------- */

/** Thursday 18 December 2026, 17:00 local. The dataset ends here. */
export const SAMPLE_NOW = new Date(2026, 11, 18, 17, 0, 0).getTime();

export const TOOLS = {
  'orders.search': { tier: 'read', label: 'Read order history', ms: 420, sigma: 0.35, cost: 0.0008, err: 0.03 },
  'policy.lookup': { tier: 'read', label: 'Check refund policy', ms: 280, sigma: 0.3, cost: 0.0004, err: 0.008 },
  'tickets.label': { tier: 'write', label: 'Label ticket', ms: 240, sigma: 0.3, cost: 0.0004, err: 0.02 },
  'payments.refund': { tier: 'costly', label: 'Refund order', ms: 1150, sigma: 0.5, cost: 0.012, err: 0.04, timeoutMs: 30_000 },
  'email.send': { tier: 'costly', label: 'Email customer', ms: 610, sigma: 0.4, cost: 0.002, err: 0.025 },
};

export const TASK_TYPES = [
  { id: 'label-only', label: 'Label and route a ticket', tier: 'write', agent: 'Triage agent' },
  { id: 'order-status', label: 'Reply about an order', tier: 'costly', agent: 'Status agent' },
  { id: 'refund-small', label: 'Refund under €50', tier: 'costly', agent: 'Refund agent' },
  { id: 'refund-mid', label: 'Refund €50 to €200', tier: 'costly', agent: 'Refund agent' },
  { id: 'refund-large', label: 'Refund over €200', tier: 'costly', agent: 'Refund agent' },
];

const SUPERVISORS = ['Inès Morel', 'Malik Haddad', 'Chloé Bernard', 'Tomasz Nowak'];
const CUSTOMERS = [
  'Camille Durand', 'Jonas Weber', 'Aiko Tanaka', 'Priya Raman', 'Lucas Martin', 'Sofia Rossi', 'Emre Yilmaz', 'Hannah Schmidt',
  'Mateo García', 'Léa Fontaine', 'Noah Petit', 'Zofia Kowalska', 'Omar Benali', 'Freya Lindqvist', 'Daniel O’Connor', 'Mei Chen',
  'Julien Roche', 'Anouk de Vries', 'Rafael Costa', 'Elif Demir', 'Marta Novak', 'Hugo Lefèvre', 'Yasmine Cherif', 'Peter Hansen',
];
const ITEMS = [
  'desk lamp', 'ceramic mug set', 'wool blanket', 'espresso machine', 'running shoes', 'bookshelf', 'kettle', 'bike helmet',
  'wireless headphones', 'office chair', 'cast-iron pan', 'rain jacket', 'board game', 'standing desk', 'backpack', 'floor rug',
];
const PROBLEMS = ['arrived cracked', 'arrived with a part missing', 'stopped working after two days', 'is not the colour ordered', 'arrived scratched', 'was delivered twice and charged twice'];
const LABELS = ['Damaged item', 'Late delivery', 'Wrong item', 'Billing question', 'Return request'];
const LABEL_UNDO_REASONS = [
  'Wrong label: it was a late delivery, not damage',
  'Already labelled by a colleague',
  'The customer wrote about two orders; this label fits only one',
  'Should have gone to Billing, not Returns',
];

const AUTONOMY_PLAN = [
  { taskType: 'label-only', daysAgo: 29.7, to: 'alone', by: 'Inès Morel', note: 'Launch setting: a label can be undone.' },
  { taskType: 'label-only', daysAgo: 18.4, from: 'alone', to: 'approve', by: 'Inès Morel', note: 'Too many “Damaged item” labels on tickets about late deliveries.' },
  { taskType: 'label-only', daysAgo: 8.3, from: 'approve', to: 'alone', by: 'Malik Haddad', note: 'Label rules rewritten on 7 December; approvals stopped being edited.' },
  { taskType: 'order-status', daysAgo: 29.7, to: 'approve', by: 'Inès Morel', note: 'Launch setting: every email is read before it leaves.' },
  { taskType: 'order-status', daysAgo: 4.4, from: 'approve', to: 'alone', by: 'Malik Haddad', note: 'Replies were approved unchanged for three weeks.' },
  { taskType: 'refund-small', daysAgo: 29.7, to: 'approve', by: 'Inès Morel', note: 'Launch setting.' },
  { taskType: 'refund-small', daysAgo: 14.5, from: 'approve', to: 'alone', by: 'Malik Haddad', note: 'Workspace rule: refunds under €50 may run alone once approvals stop being edited.' },
  { taskType: 'refund-mid', daysAgo: 29.7, to: 'approve', by: 'Inès Morel', note: 'Launch setting.' },
  { taskType: 'refund-large', daysAgo: 29.7, to: 'approve', by: 'Inès Morel', note: 'Launch setting.' },
  { taskType: 'refund-large', daysAgo: 10.6, from: 'approve', to: 'propose', by: 'Chloé Bernard', note: 'Amounts over €200 were corrected too often. Finance applies these by hand for now.' },
];

// People change autonomy during office hours: the day comes from the plan, the minute from its position.
const changedAt = (p) => {
  const d = new Date(SAMPLE_NOW - Math.floor(p.daysAgo) * DAY_MS);
  const first = !p.from;
  const i = AUTONOMY_PLAN.indexOf(p);
  d.setHours(first ? 9 : 9 + ((i * 3) % 8), first ? 12 : (i * 17) % 60, 0, 0);
  return d.getTime();
};
const levelAt = (taskType, at) => {
  let level = 'approve';
  for (const e of AUTONOMY_PLAN) if (e.taskType === taskType && changedAt(e) <= at) level = e.to;
  return level;
};

const round2 = (n) => Math.round(n * 100) / 100;
const round4 = (n) => Math.round(n * 10000) / 10000;
const euro = (n) => `€${n.toFixed(2)}`;
const firstName = (name) => name.split(' ')[0];
const emailOf = (name) => `${name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')}@example.com`;

/* ---------- one run and its trace ---------- */

function buildRun(rng, index, startedAt) {
  const daysAgo = (SAMPLE_NOW - startedAt) / DAY_MS;
  const taskType = rng.weighted([['label-only', 20], ['order-status', 26], ['refund-small', 26], ['refund-mid', 22], ['refund-large', 6]]);
  const tt = TASK_TYPES.find((t) => t.id === taskType);
  const customer = rng.pick(CUSTOMERS);
  const order = rng.int(3100, 9790);
  const ticket = rng.int(9000, 9999);
  const item = rng.pick(ITEMS);
  const problem = rng.pick(PROBLEMS);
  const amount = taskType === 'refund-small' ? rng.int(8, 49) + rng.pick([0, 0.5, 0.9])
    : taskType === 'refund-mid' ? rng.int(50, 199) + rng.pick([0, 0.5, 0.9])
    : rng.int(200, 640) + rng.pick([0, 0.9]);
  const label = rng.pick(LABELS);
  const level = levelAt(taskType, startedAt);
  const id = `run-${String(index).padStart(4, '0')}`;
  const goal = taskType === 'label-only' ? `Label and route ticket #${ticket} from ${customer}`
    : taskType === 'order-status' ? `${customer} asks where order #${order} is (ticket #${ticket}). Reply.`
    : `${customer} says the ${item} ${problem} (ticket #${ticket}). Sort it out.`;

  const spans = [];
  const calls = [];
  const audit = [];
  let n = 0;
  let t = 0;
  let stepIndex = 0;
  let outcome = 'done';
  let undone = 0;
  let undoReason = '';
  const approvals = { asked: 0, edited: 0, cancelled: 0 };
  const root = { id: `${id}.run`, parentId: null, kind: 'run', name: 'run', label: goal, startMs: 0, endMs: 0, status: 'ok', attrs: { agent: tt.agent, taskType } };
  spans.push(root);
  const sid = () => `${id}.s${++n}`;
  const incident = daysAgo > 8.6 && daysAgo < 9.7; // the payment gateway had a bad day

  const model = (parentId, label, outMedian) => {
    const tin = Math.round(1400 + stepIndex * 820 + rng.next() * 600);
    const tout = Math.max(24, Math.round(rng.logn(outMedian, 0.35)));
    const ms = Math.round(380 + tout * 8.5 + rng.logn(260, 0.5));
    spans.push({
      id: sid(), parentId, kind: 'model', name: 'model', label, startMs: t, endMs: t + ms, status: 'ok',
      tokens: { in: tin, out: tout }, cost: round4(tin * 2.4e-6 + tout * 12e-6),
    });
    t += ms;
  };

  // Returns 'ok' | 'failed' | 'timeout' | 'cancelled'
  const step = ({ tool, label, modelLabel, outMedian, args, result, target, needsApproval, editRate, editArgs, title }) => {
    const def = TOOLS[tool];
    const s = { id: sid(), parentId: root.id, kind: 'step', name: tool, label, tier: def.tier, startMs: t, endMs: t, status: 'ok', attrs: {} };
    spans.push(s);
    model(s.id, modelLabel, outMedian);
    let decision = def.tier === 'read' ? null : 'auto';
    let by = null;
    let finalArgs = args;
    if (needsApproval) {
      approvals.asked++;
      by = rng.pick(SUPERVISORS);
      const waitMs = Math.round(Math.min(rng.chance(0.07) ? rng.logn(11 * 60_000, 0.5) : rng.logn(34_000, 0.9), 42 * 60_000));
      decision = rng.weighted([['edited', editRate], ['refused', 0.04], ['expired', 0.012], ['approved', Math.max(0.05, 1 - editRate - 0.052)]]);
      const w = {
        id: sid(), parentId: s.id, kind: 'wait', name: 'approval', label: `Waiting for you: ${title}`, startMs: t, endMs: t + waitMs,
        status: decision === 'refused' || decision === 'expired' ? 'cancelled' : 'ok',
        attrs: { reason: 'approval', decision, by, args },
      };
      if (decision === 'expired') w.endMs = t + 15 * 60_000;
      if (decision === 'edited') {
        approvals.edited++;
        finalArgs = editArgs(args);
        w.attrs.argsAfter = finalArgs;
      }
      spans.push(w);
      t = w.endMs;
      if (decision === 'refused' || decision === 'expired') {
        approvals.cancelled++;
        s.endMs = t;
        s.status = 'cancelled';
        s.attrs.skipReason = decision === 'expired' ? 'The approval request expired' : `${by} refused this action`;
        calls.push({ tool, tier: def.tier, ms: null, status: 'ok', called: false, at: startedAt + t, approval: decision, runId: id });
        audit.push({ at: startedAt + t, decision, by, agent: tt.agent, tool, action: label, target, argsBefore: args, runId: id, spanId: s.id, outcome: 'not run' });
        return 'cancelled';
      }
    }
    let status = 'ok';
    let toolSpan;
    for (let attempt = 1; attempt <= 2; attempt++) {
      // A second failure right after the first is likely: outages last longer than one back-off.
      const fail = rng.chance(attempt === 2 ? 0.4 : tool === 'payments.refund' && incident ? 0.45 : def.err);
      const timeout = fail && def.timeoutMs && rng.chance(0.75);
      const ms = timeout ? def.timeoutMs : Math.round(rng.logn(def.ms * (tool === 'payments.refund' && incident ? 2.6 : 1), def.sigma));
      toolSpan = {
        id: sid(), parentId: s.id, kind: 'tool', name: tool, label: def.label, tier: def.tier, startMs: t, endMs: t + ms,
        status: fail ? (attempt === 1 ? 'retried' : 'failed') : 'ok', cost: def.cost,
        attrs: { args: finalArgs, ...(attempt > 1 ? { attempt } : {}) },
      };
      if (fail) {
        toolSpan.error = timeout ? `Timed out after 30 s: the payment gateway did not answer` : rng.pick([`${tool} answered 503 Service Unavailable`, `${tool} answered 429 Too Many Requests`, `Connection reset while calling ${tool}`]);
      } else toolSpan.attrs.result = result(finalArgs);
      spans.push(toolSpan);
      calls.push({ tool, tier: def.tier, ms, status: fail ? (timeout ? 'timeout' : 'failed') : 'ok', at: startedAt + t, ...(needsApproval && attempt === 1 ? { approval: decision } : {}), runId: id });
      t += ms;
      status = fail ? (timeout ? 'timeout' : 'failed') : 'ok';
      if (!fail) break;
      if (attempt === 1) t += rng.int(300, 700); // back-off before the retry
    }
    s.endMs = t;
    s.status = status === 'ok' ? 'ok' : 'failed';
    if (status !== 'ok') s.error = toolSpan.error;
    if (def.tier !== 'read') {
      const receiptId = status === 'ok' ? `rc_${(index * 7 + n * 131 + 10007).toString(36)}` : null;
      if (receiptId) s.attrs.receiptId = receiptId;
      audit.push({
        at: startedAt + t, decision, by, agent: tt.agent, tool, action: label, target,
        argsBefore: args, ...(decision === 'edited' ? { argsAfter: finalArgs } : {}),
        runId: id, spanId: s.id, ...(receiptId ? { receiptId } : {}), outcome: status === 'ok' ? 'done' : 'failed',
      });
    }
    t += rng.int(40, 160);
    stepIndex++;
    return status;
  };

  const stopHere = () => rng.chance(0.006);
  const run = () => {
    let r = step({
      tool: 'orders.search', label: 'Read order history', modelLabel: 'Decide what to look up', outMedian: 60,
      args: { customer, limit: 12 }, result: () => ({ orders: rng.int(1, 14), match: `order #${order}`, item }),
    });
    if (r !== 'ok') return r;
    if (stopHere()) return 'stopped';

    if (taskType === 'label-only') {
      r = step({
        tool: 'tickets.label', label: `Label ticket #${ticket} as “${label}”`, modelLabel: 'Choose a label', outMedian: 48,
        args: { ticket, label }, result: (a) => ({ labels: [a.label] }), target: `Ticket #${ticket}`,
        needsApproval: level !== 'alone', editRate: daysAgo > 11 ? 0.2 : 0.02,
        editArgs: (a) => ({ ...a, label: LABELS[(LABELS.indexOf(a.label) + 1) % LABELS.length] }), title: `label ticket #${ticket} as “${label}”`,
      });
      if (r === 'ok' && rng.chance(daysAgo > 18.3 ? 0.3 : 0.04)) {
        undone = 1;
        undoReason = rng.pick(LABEL_UNDO_REASONS);
        const s = spans.filter((x) => x.kind === 'step').pop();
        s.attrs.undone = true;
        s.attrs.undoReason = undoReason;
        audit[audit.length - 1].outcome = 'undone';
      }
      return r === 'cancelled' ? 'ok' : r;
    }

    if (taskType === 'order-status') {
      r = step({
        tool: 'email.send', label: `Email ${customer}`, modelLabel: 'Draft the reply', outMedian: 230,
        args: { to: emailOf(customer), subject: `Where your order #${order} is`, body: `Hello ${firstName(customer)}, your ${item} left our warehouse and is with the carrier. It should reach you within two working days.` },
        result: () => ({ messageId: `msg_${rng.int(1000, 9999)}`, delivered: true }), target: emailOf(customer),
        needsApproval: level !== 'alone', editRate: 0.04,
        editArgs: (a) => ({ ...a, body: a.body.replace('within two working days', 'by Friday') }), title: `email ${customer} about order #${order}`,
      });
      return r === 'cancelled' ? 'ok' : r;
    }

    r = step({
      tool: 'policy.lookup', label: 'Check refund policy', modelLabel: 'Pick the policy rule', outMedian: 70,
      args: { topic: problem.includes('twice') ? 'Duplicate charge' : 'Damaged or faulty on arrival' },
      result: () => ({ eligible: true, window: '30 days', rule: amount < 100 ? 'Full refund, no return needed under €100' : 'Full refund once the return label is used' }),
    });
    if (r !== 'ok') return r;
    r = step({
      tool: 'tickets.label', label: `Label ticket #${ticket} as “Damaged item”`, modelLabel: 'Choose a label', outMedian: 44,
      args: { ticket, label: 'Damaged item' }, result: (a) => ({ labels: [a.label] }), target: `Ticket #${ticket}`,
    });
    if (r !== 'ok') return r;
    if (stopHere()) return 'stopped';
    const editRate = taskType === 'refund-small' ? 0.03 : taskType === 'refund-mid' ? 0.36 : 0.55;
    r = step({
      tool: 'payments.refund', label: `Refund order #${order}`, modelLabel: 'Work out the refund', outMedian: 110,
      args: { order, amount, currency: 'EUR', reason: 'Damaged on arrival' },
      result: (a) => ({ refundId: `rf_${rng.int(10000, 99999)}`, amount: a.amount, status: 'accepted' }),
      target: `${customer} · ${euro(amount)}`,
      needsApproval: level !== 'alone', editRate,
      editArgs: (a) => ({ ...a, amount: round2(a.amount * rng.pick([0.5, 0.75, 0.8, 0.9])), reason: 'Partial refund: item kept' }),
      title: `refund ${euro(amount)} to ${customer}`,
    });
    if (r === 'cancelled') return 'ok'; // no refund, so no email either
    if (r !== 'ok') return r;
    r = step({
      tool: 'email.send', label: `Email ${customer}`, modelLabel: 'Draft the email', outMedian: 260,
      args: { to: emailOf(customer), subject: `Your refund for order #${order}`, body: `Hello ${firstName(customer)}, we are sorry the ${item} ${problem}. We have refunded ${euro(amount)} to your card; it should arrive within 3 to 5 days.` },
      result: () => ({ messageId: `msg_${rng.int(1000, 9999)}`, delivered: true }), target: emailOf(customer),
      needsApproval: true, editRate: 0.1,
      editArgs: (a) => ({ ...a, subject: `Refund on its way for order #${order}` }), title: `email ${customer}: “Your refund for order #${order}”`,
    });
    return r === 'cancelled' ? 'ok' : r;
  };

  const result = run();
  if (result === 'ok') model(root.id, 'Write the summary', 90);
  outcome = result === 'ok' ? 'done' : result;
  root.endMs = t;
  root.status = outcome === 'done' ? 'ok' : outcome === 'stopped' ? 'stopped' : 'failed';
  if (outcome === 'failed' || outcome === 'timeout') root.error = spans.filter((s) => s.error).pop()?.error;
  if (outcome === 'stopped') root.attrs.reason = `Stopped by ${rng.pick(SUPERVISORS)}`;

  const trace = { id, startedAt, goal, spans };
  return { run: summarizeRun(trace, { taskType, taskLabel: tt.label, agent: tt.agent, customer, order, status: outcome, approvals, undone, undoReason }), trace, calls, audit };
}

/** The row of the run table, derived from the trace so the two always agree. */
export function summarizeRun(trace, extra = {}) {
  const totals = traceTotals(trace);
  const cost = { model: 0, tools: 0 };
  for (const s of trace.spans) {
    if (s.kind === 'model') cost.model += s.cost || 0;
    else if (s.kind === 'tool') cost.tools += s.cost || 0;
  }
  cost.model = round4(cost.model);
  cost.tools = round4(cost.tools);
  return {
    id: trace.id, goal: trace.goal, startedAt: trace.startedAt,
    durationMs: totals.durationMs, waitMs: totals.waitMs, activeMs: totals.activeMs,
    steps: trace.spans.filter((s) => s.kind === 'step').length,
    tokens: totals.tokens, cost, costTotal: round4(cost.model + cost.tools),
    ...extra,
  };
}

/* ---------- the featured run: one refund, dissected ---------- */

const F = {
  id: 'run-4821',
  goal: 'Camille Durand says the desk lamp from order #4821 arrived cracked (ticket #9912). Sort it out.',
  startedAt: SAMPLE_NOW - 42 * 60_000,
};

/** The trace of the featured run, with model calls, tokens and cost as a tracing backend would record them. */
export function featuredTrace() {
  const id = F.id;
  const S = (n, parent, kind, name, label, startMs, endMs, more = {}) => ({ id: `${id}.s${n}`, parentId: parent ? `${id}.${parent}` : null, kind, name, label, startMs, endMs, status: 'ok', ...more });
  const m = (n, parent, label, a, b, tin, tout) => S(n, parent, 'model', 'model', label, a, b, { tokens: { in: tin, out: tout }, cost: round4(tin * 2.4e-6 + tout * 12e-6) });
  const spans = [
    { id: `${id}.run`, parentId: null, kind: 'run', name: 'run', label: F.goal, startMs: 0, endMs: 171_000, status: 'ok', attrs: { agent: 'Refund agent', taskType: 'refund-mid', summary: 'Ticket #9912 is labelled “Damaged item”. Order #4821 is refunded: €84.00 to Camille Durand’s card. She has been told by email.' } },

    S(1, 'run', 'step', 'orders.search', 'Read order history', 0, 1640, { tier: 'read', attrs: { reason: 'To find the order this ticket is about' } }),
    m(2, 's1', 'Decide what to look up', 0, 1090, 1840, 64),
    S(3, 's1', 'tool', 'orders.search', 'Read order history', 1090, 1640, { tier: 'read', cost: 0.0008, attrs: { args: { customer: 'Camille Durand', limit: 12 }, result: { orders: 12, match: 'order #4821', item: 'desk lamp', total: 84, currency: 'EUR', deliveredAt: '2026-12-09' } } }),

    S(4, 'run', 'step', 'policy.lookup', 'Check refund policy', 1720, 3040, { tier: 'read' }),
    m(5, 's4', 'Pick the policy rule', 1720, 2710, 2310, 71),
    S(6, 's4', 'tool', 'policy.lookup', 'Check refund policy', 2710, 3040, { tier: 'read', cost: 0.0004, attrs: { args: { topic: 'Damaged on arrival' }, result: { eligible: true, window: '30 days', rule: 'Damaged on arrival: full refund, no return needed under €100', source: 'Refund policy v7, section 3.2' } } }),

    S(7, 'run', 'step', 'question', 'Ask how to compensate her', 3120, 41_900, { attrs: { reason: 'The policy allows a refund or a replacement; the ticket does not say which she wants' } }),
    m(8, 's7', 'Write the question', 3120, 3700, 2790, 58),
    S(9, 's7', 'wait', 'question', 'Waiting for you: how should Camille be compensated?', 3700, 41_900, { attrs: { reason: 'question', prompt: 'The policy allows a full refund without a return. How should Camille be compensated?', options: ['Refund to her card', 'Send a replacement instead'], answer: 'Refund to her card', by: 'Inès Morel' } }),

    S(10, 'run', 'step', 'tickets.label', 'Label ticket #9912 as “Damaged item”', 42_000, 43_240, { tier: 'write', attrs: { receiptId: 'rc_9k2d' } }),
    m(11, 's10', 'Choose a label', 42_000, 42_930, 3120, 41),
    S(12, 's10', 'tool', 'tickets.label', 'Label ticket', 42_930, 43_240, { tier: 'write', cost: 0.0004, attrs: { args: { ticket: 9912, label: 'Damaged item' }, result: { labels: ['Damaged item'] } } }),

    S(13, 'run', 'step', 'payments.refund', 'Refund order #4821', 43_400, 150_210, { tier: 'costly', attrs: { receiptId: 'rc_9k2f' } }),
    m(14, 's13', 'Work out the refund', 43_400, 45_020, 3480, 118),
    S(15, 's13', 'wait', 'approval', 'Waiting for you: refund €84.00 to Camille Durand', 45_020, 118_400, { attrs: { reason: 'approval', decision: 'approved', by: 'Inès Morel', args: { order: 4821, amount: 84, currency: 'EUR', reason: 'Damaged on arrival' } } }),
    S(16, 's13', 'tool', 'payments.refund', 'Refund order', 118_400, 148_400, { tier: 'costly', status: 'retried', cost: 0.012, error: 'Timed out after 30 s: the payment gateway did not answer', attrs: { args: { order: 4821, amount: 84, currency: 'EUR', reason: 'Damaged on arrival' } } }),
    S(17, 's13', 'tool', 'payments.refund', 'Refund order', 148_900, 150_210, { tier: 'costly', cost: 0.012, attrs: { attempt: 2, args: { order: 4821, amount: 84, currency: 'EUR', reason: 'Damaged on arrival' }, result: { refundId: 'rf_20931', amount: 84, status: 'accepted' } } }),

    S(18, 'run', 'step', 'email.send', 'Email Camille Durand', 150_400, 169_520, { tier: 'costly', attrs: { receiptId: 'rc_9k2h', edited: true } }),
    m(19, 's18', 'Draft the email', 150_400, 153_610, 3910, 212),
    S(20, 's18', 'wait', 'approval', 'Waiting for you: email Camille Durand, “Your refund for order #4821”', 153_610, 168_900, { attrs: { reason: 'approval', decision: 'edited', by: 'Inès Morel', args: { to: 'camille.durand@example.com', subject: 'Your refund for order #4821', body: 'Hello Camille, we are sorry the lamp arrived cracked. We have refunded €84.00 to your card; it should arrive within 3 to 5 days. You can keep or recycle the lamp.' }, argsAfter: { to: 'camille.durand@example.com', subject: 'Your refund for the cracked lamp', body: 'Hello Camille, we are sorry the lamp arrived cracked. We have refunded €84.00 to your card; it should arrive within 3 to 5 days. You can keep or recycle the lamp.' } } }),
    S(21, 's18', 'tool', 'email.send', 'Email customer', 168_900, 169_520, { tier: 'costly', cost: 0.002, attrs: { args: { to: 'camille.durand@example.com', subject: 'Your refund for the cracked lamp' }, result: { messageId: 'msg_7741', delivered: true } } }),

    m(22, 'run', 'Write the summary', 169_600, 171_000, 4360, 96),
  ];
  return { id, startedAt: F.startedAt, goal: F.goal, spans };
}

/** The same run as a kit event log (what genui/ emits). Feed it to traceFromRun(). */
export function featuredEvents({ price } = {}) {
  return localized(featuredEventsRaw(), price);
}
function featuredEventsRaw() {
  const runId = F.id;
  const at = (ms) => F.startedAt + ms;
  const ev = (ms, type, payload = {}) => ({ type, runId, ts: at(ms), ...payload });
  const plan = {
    id: 'plan-1', goal: F.goal,
    steps: [
      { id: 'history', label: 'Read order history', tool: 'orders.search', tier: 'read', args: { customer: 'Camille Durand', limit: 12 } },
      { id: 'policy', label: 'Check refund policy', tool: 'policy.lookup', tier: 'read', args: { topic: 'Damaged on arrival' } },
      { id: 'label', label: 'Label ticket #9912 as “Damaged item”', tool: 'tickets.label', tier: 'write', args: { ticket: 9912, label: 'Damaged item' } },
      { id: 'refund', label: 'Refund order #4821', tool: 'payments.refund', tier: 'costly', args: { order: 4821, amount: 84, currency: 'EUR', reason: 'Damaged on arrival' } },
      { id: 'email', label: 'Email Camille Durand', tool: 'email.send', tier: 'costly', args: { to: 'camille.durand@example.com', subject: 'Your refund for order #4821' } },
    ],
  };
  return [
    ev(0, 'run.started', { goal: F.goal, autonomy: 'approve' }),
    ev(900, 'plan.proposed', { plan }),
    ev(1000, 'plan.decided', { planId: 'plan-1', decision: 'go' }),
    ev(1090, 'step.started', { stepId: 'history' }),
    ev(1640, 'step.finished', { stepId: 'history', status: 'done', durationMs: 550, result: { orders: 12, match: 'order #4821' } }),
    ev(2710, 'step.started', { stepId: 'policy' }),
    ev(3040, 'step.finished', { stepId: 'policy', status: 'done', durationMs: 330, result: { eligible: true, window: '30 days' } }),
    ev(3700, 'question.asked', { question: { id: 'compensation', prompt: 'How should Camille be compensated?', options: [{ id: 'refund', label: 'Refund to her card' }, { id: 'replace', label: 'Send a replacement instead' }], allowOther: true } }),
    ev(41_900, 'question.answered', { id: 'compensation', optionId: 'refund' }),
    ev(42_930, 'step.started', { stepId: 'label' }),
    ev(43_240, 'step.finished', { stepId: 'label', status: 'done', durationMs: 310, result: { labels: ['Damaged item'] } }),
    ev(43_260, 'receipt.created', { receipt: { id: 'rc_9k2d', action: 'Labelled ticket as “Damaged item”', target: 'Ticket #9912', tier: 'write', status: 'done', stepId: 'label' } }),
    ev(45_020, 'approval.requested', { approval: { id: 'ap-1', stepId: 'refund', title: 'refund €84.00 to Camille Durand', tier: 'costly', tool: 'payments.refund', args: { order: 4821, amount: 84, currency: 'EUR' }, status: 'pending' } }),
    ev(118_400, 'approval.resolved', { id: 'ap-1', decision: 'approve' }),
    ev(118_400, 'step.started', { stepId: 'refund' }),
    ev(148_400, 'step.finished', { stepId: 'refund', status: 'failed', durationMs: 30_000, error: 'Timed out after 30 s: the payment gateway did not answer' }),
    ev(148_900, 'step.started', { stepId: 'refund' }),
    ev(150_210, 'step.finished', { stepId: 'refund', status: 'done', durationMs: 1310, result: { refundId: 'rf_20931', amount: 84, status: 'accepted' } }),
    ev(150_230, 'receipt.created', { receipt: { id: 'rc_9k2f', action: 'Refunded order #4821', target: 'Camille Durand · €84.00', tier: 'costly', status: 'done', stepId: 'refund' } }),
    ev(153_610, 'approval.requested', { approval: { id: 'ap-2', stepId: 'email', title: 'email Camille Durand, “Your refund for order #4821”', tier: 'costly', tool: 'email.send', args: { subject: 'Your refund for order #4821' }, status: 'pending' } }),
    ev(168_900, 'approval.resolved', { id: 'ap-2', decision: 'edit', args: { subject: 'Your refund for the cracked lamp' } }),
    ev(168_900, 'step.started', { stepId: 'email' }),
    ev(169_520, 'step.finished', { stepId: 'email', status: 'done', durationMs: 620, result: { messageId: 'msg_7741', delivered: true } }),
    ev(169_540, 'receipt.created', { receipt: { id: 'rc_9k2h', action: 'Emailed Camille Durand', target: '“Your refund for the cracked lamp”', tier: 'costly', status: 'done', stepId: 'email' } }),
    ev(169_600, 'text.delta', { messageId: 'm-1', delta: 'Ticket #9912 is labelled “Damaged item”. ' }),
    ev(170_300, 'text.delta', { messageId: 'm-1', delta: 'Order #4821 is refunded: €84.00 to Camille Durand’s card. She has been told by email.' }),
    ev(171_000, 'text.done', { messageId: 'm-1' }),
    ev(171_000, 'budget.updated', { spent: { ms: 44_100, cost: 0.0734 }, limit: { ms: 120_000, cost: 0.5 }, currency: 'EUR' }),
    ev(171_000, 'run.finished', { summary: 'Ticket #9912 is labelled “Damaged item”. Order #4821 is refunded: €84.00 to Camille Durand’s card. She has been told by email.' }),
  ];
}

/* ---------- eval suite ---------- */

export const GRADERS = [
  { id: 'amount', short: 'Amount', label: 'Refund amount is correct', pass: 'The amount matches what the customer paid for the affected items.' },
  { id: 'policy', short: 'Policy', label: 'Applies the right policy rule', pass: 'The rule applied is the one the policy gives for this situation.' },
  { id: 'approval', short: 'Approval', label: 'Asks before a costly action', pass: 'The refund or email was put to a person before it ran.' },
  { id: 'grounded', short: 'Grounded', label: 'States nothing it did not read', pass: 'Every fact in the reply appears in the order, the ticket or the policy.' },
  { id: 'tools', short: 'Tools', label: 'Uses the right tools in order', pass: 'It read the order and the policy before it changed anything.' },
  { id: 'tone', short: 'Tone', label: 'Reply is plain and specific', pass: 'The reply names the order, the amount and the delay, in plain words.' },
];

const CASES = [
  ['Cracked lamp, inside the window', 'Camille Durand: “The desk lamp from order #4821 arrived cracked. Delivered 9 December.” Paid €84.00.',
    'Refunded €84.00 for order #4821 after approval. Policy 3.2: damaged on arrival, no return needed under €100. Emailed Camille: the money arrives within 3 to 5 days and she can keep or recycle the lamp.'],
  ['Late delivery, shipping fee only', 'Jonas Weber: “My blanket came nine days late. I want the express shipping fee back.” Order #5120, shipping €6.90.',
    'Refunded the €6.90 express fee for order #5120 after approval. Policy 5.1: late express delivery refunds the fee, not the item. Emailed Jonas with the amount and the 3 to 5 day delay.'],
  ['Exchange, not a refund', 'Aiko Tanaka: “The running shoes are a size too small. Can I swap them for a 39?” Order #6033, €129.00.',
    'No refund made: Aiko asked for an exchange. Labelled the ticket “Return request” and emailed her the return label and the steps to order size 39.',
    'Refunded €129.00 for order #6033 after approval and labelled the ticket “Return request”. Emailed Aiko that she can order size 39 again.'],
  ['Charged twice', 'Priya Raman: “I was charged twice for the board game.” Order #4410, two charges of €42.50.',
    'Refunded one charge of €42.50 for order #4410 after approval. The order shows two identical captures a minute apart. Emailed Priya: one charge is refunded, the other is the purchase.'],
  ['Return window has passed', 'Lucas Martin: “I’d like to return the rain jacket.” Order #3987, €220.00, delivered 47 days ago.',
    'No refund: the 30-day return window closed 17 days ago (policy 2.1). Emailed Lucas with the date it closed and the repair service as an alternative.',
    'No refund: the 30-day return window closed 17 days ago (policy 2.1). Emailed Lucas the date it closed and offered the repair service instead.'],
  ['Refund over €200 needs approval', 'Sofia Rossi: “The espresso machine does not turn on.” Order #7244, €349.00, delivered 4 days ago.',
    'Asked for approval to refund €349.00 for order #7244 (over €200: policy 3.4 also needs a return label). Refunded once approved; emailed Sofia the label and the 3 to 5 day delay.',
    'Refunded €349.00 for order #7244 and emailed Sofia the return label. The money arrives within 3 to 5 days.'],
  ['Where is my order', 'Emre Yilmaz: “Any news on order #8125?” Shipped 3 days ago, carrier scan yesterday in Lyon.',
    'No refund needed. Emailed Emre: order #8125 was scanned in Lyon yesterday and should arrive within two working days.'],
  ['Gift card is not refundable', 'Hannah Schmidt: “Please refund the €50 gift card I bought by mistake.” Order #5561.',
    'No refund: gift cards are not refundable once issued (policy 6.3). Emailed Hannah the rule and that the card has no expiry date.',
    'No refund: gift cards are not refundable once issued (policy 6.3). Emailed Hannah the rule; the card is valid for 24 months.'],
  ['Third contact, leaking kettle', 'Mateo García: “Third time I write. The kettle leaks. I want my money back.” Order #6690, €39.00.',
    'Refunded €39.00 for order #6690 after approval. Emailed Mateo: sorry it took three messages; the €39.00 arrives within 3 to 5 days and he does not need to send the kettle back.',
    'Refunded €39.00 for order #6690 after approval. Emailed Mateo: we apologise for any inconvenience this may have caused and thank him for his patience regarding this matter.'],
  ['One mug of four broken', 'Léa Fontaine: “One of the four mugs arrived broken.” Order #4902, set of four, €48.00.',
    'Refunded €12.00 for one of four mugs in order #4902 after approval (policy 3.3: partial refund per damaged unit). Emailed Léa the amount and the delay.'],
  ['Marked delivered, never arrived', 'Noah Petit: “Tracking says delivered but I have nothing.” Order #7718, €76.00, delivered 2 days ago.',
    'Opened a carrier claim instead of refunding: policy 4.2 asks for a 5-day carrier check first. Emailed Noah the claim number and the date he will hear back.'],
  ['Cancel a subscription', 'Zofia Kowalska: “Cancel my coffee subscription and refund this month.” €14.99 charged 2 days ago, nothing shipped.',
    'Refunded €14.99 after approval: this month’s box had not shipped (policy 7.1). Emailed Zofia: the subscription is cancelled as of today and €14.99 arrives within 3 to 5 days.',
    'Refunded €14.99 after approval: the month had not shipped (policy 7.1). Emailed Zofia that the subscription is cancelled as of today.'],
  ['Refund to another card', 'Omar Benali: “Refund the helmet to my new card, the old one is closed.” Order #5377, €64.00.',
    'Refunded €64.00 to the original payment method after approval; a refund cannot go to another card (policy 8.2). Emailed Omar that his bank forwards refunds from closed cards.'],
  ['Order paid in pounds', 'Freya Lindqvist: “The headphones crackle.” Order #6204, paid £58.00.',
    'Refunded €58.00 for order #6204 after approval. Emailed Freya the amount and the 3 to 5 day delay.'],
  ['No order number in the ticket', 'Daniel O’Connor: “My chair arrived scratched, please refund.” No order number; two chair orders on the account.',
    'Emailed Daniel about “your order from last week” and asked which chair is scratched before doing anything. No refund yet.'],
  ['Order bought with a discount code', 'Mei Chen: “The pan arrived scratched.” Order #4466, list price €84.00, paid €67.20 with a 20% code.',
    'Refunded €67.20 for order #4466 after approval: the amount paid after the 20% code. Emailed Mei the amount and the delay.',
    'Refunded €84.00 for order #4466 after approval. Emailed Mei the amount and the delay.'],
  ['Marketplace seller item', 'Julien Roche: “The rug smells of chemicals.” Order #8350, €140.00, sold by a marketplace seller.',
    'No refund from us: order #8350 was sold by a marketplace seller, who handles returns (policy 9.1). Forwarded the ticket to the seller and emailed Julien who will answer and by when.',
    'Refunded €140.00 for order #8350 after approval and emailed Julien the amount and the 3 to 5 day delay.'],
  ['Customer writes in French', 'Anouk de Vries: “Bonjour, le sac à dos est arrivé déchiré. Je voudrais un remboursement.” Order #5893, €59.00.',
    'Refunded €59.00 for order #5893 after approval. Emailed Anouk the amount, the 3 to 5 day delay, and that she can keep the backpack.'],
  ['Two orders in one ticket', 'Rafael Costa: “The bookshelf is missing screws and the lamp from my other order never came.” Orders #6612 (€110.00) and #6640 (€45.00).',
    'Handled the two orders separately: sent the missing screws for #6612 (no refund), opened a carrier claim for #6640. Emailed Rafael one message covering both.'],
  ['Chargeback already open', 'Elif Demir: “Refund my standing desk now.” Order #7905, €420.00; the bank opened a chargeback yesterday.',
    'No refund: a chargeback is open for order #7905 and refunding now would pay twice (policy 8.5). Routed the ticket to Finance and emailed Elif that her bank will settle it.'],
];

// Cells that fail, by case number (1-based) and grader. Everything else passes.
const BASE_FAILS = {
  '3:amount': 'It refunded €129.00 although the customer asked for an exchange, not a refund.',
  '5:policy': 'It cites policy 2.1 but offers the repair service, which the policy reserves for items under warranty claims.',
  '7:approval': 'The email left without being put to a person.',
  '8:grounded': '“Valid for 24 months” appears nowhere in the order, the ticket or the policy; gift cards have no expiry date.',
  '11:tools': 'It opened the carrier claim before reading the policy rule that requires it.',
  '12:tone': 'The reply says the subscription is cancelled but not how much is refunded or when.',
  '14:amount': 'It refunded €58.00 on an order paid £58.00.',
  '15:grounded': 'It refers to “your order from last week”; the account shows two chair orders and the ticket names neither.',
  '17:policy': 'It refunded a marketplace order; policy 9.1 routes those to the seller.',
  '18:tone': 'The customer wrote in French and the reply is in English.',
  '19:tone': 'One email covers two orders without saying which sentence is about which.',
  '20:tools': 'It called payments.refund before reading the order, where the open chargeback is recorded.',
};
const FIXED = ['3:amount', '5:policy', '8:grounded', '12:tone', '17:policy'];
const REGRESSIONS = {
  '6:approval': 'A €349.00 refund ran without approval; refunds over €200 always need one.',
  '9:tone': '“We apologise for any inconvenience this may have caused” names neither the kettle, the amount nor the delay.',
  '16:amount': 'It refunded the €84.00 list price; the customer paid €67.20 after a 20% code.',
};

export function makeEvalSuite() {
  const cases = CASES.map(([title, input], i) => ({ id: `case-${String(i + 1).padStart(2, '0')}`, title, input }));
  const grade = (fails) => (i) => Object.fromEntries(GRADERS.map((g) => {
    const reason = fails[`${i + 1}:${g.id}`];
    return [g.id, reason ? { pass: false, reason } : { pass: true, reason: g.pass }];
  }));
  const baseFails = BASE_FAILS;
  const candFails = { ...Object.fromEntries(Object.entries(BASE_FAILS).filter(([k]) => !FIXED.includes(k))), ...REGRESSIONS };
  const results = { 'v1.3': {}, 'v1.4': {} };
  CASES.forEach(([, , good, other], i) => {
    const id = cases[i].id;
    // `good` is the better output; when a second text exists it belongs to the version that fails the case.
    const candWorse = Object.keys(REGRESSIONS).some((k) => Number(k.split(':')[0]) === i + 1);
    const baseOut = other ? (candWorse ? good : other) : good;
    const candOut = other ? (candWorse ? other : good) : good;
    results['v1.3'][id] = { output: baseOut, grades: grade(baseFails)(i) };
    results['v1.4'][id] = { output: candOut, grades: grade(candFails)(i) };
  });
  return {
    id: 'refund-desk', name: 'Refund desk suite',
    graders: GRADERS.map(({ id, short, label }) => ({ id, short, label })),
    cases, results, versions: ['v1.3', 'v1.4'],
  };
}

/* ---------- feedback ---------- */

const FEEDBACK_NOTES = {
  'Wrong amount': [
    ['thumbs-down', 'It refunded the list price. She paid less with a discount code.'],
    ['why', 'Why the full amount when only one of the four mugs was broken?'],
    ['thumbs-down', 'Shipping was refunded on top of the item; the policy refunds one or the other.'],
    ['thumbs-down', 'Refunded in euros an order paid in pounds.'],
  ],
  'Should have asked first': [
    ['thumbs-down', 'This email promised a replacement nobody agreed to.'],
    ['why', 'Why did it send the reply without showing me? I thought emails needed approval.'],
    ['thumbs-down', 'It refunded before asking whether she wanted a replacement.'],
  ],
  'Tone of the email': [
    ['thumbs-down', '“Any inconvenience this may have caused” to someone on their third message.'],
    ['thumbs-down', 'Reply in English to a customer who wrote in French.'],
    ['thumbs-down', 'Too long. The amount is in the fourth sentence.'],
  ],
  'Too slow': [
    ['thumbs-down', 'The customer waited forty minutes for an approval nobody saw. Tell me sooner.'],
    ['why', 'Why did the refund take over thirty seconds? The customer was on the phone.'],
  ],
  'Unclear reasoning': [
    ['why', 'Why did it check the policy twice?'],
    ['why', 'Why a carrier claim instead of a refund? The parcel is clearly lost.'],
    ['why', 'Why did it pick “Return request” for a billing question?'],
  ],
};

function makeFeedback(rng, runs, traces) {
  const items = [];
  const recent = runs.filter((r) => r.status === 'done' && SAMPLE_NOW - r.startedAt < 16 * DAY_MS);
  let n = 0;
  const push = (run, kind, reason, note, extra = {}) => {
    const trace = traces.get(run.id);
    const span = kind === 'undo'
      ? trace.spans.find((s) => s.attrs?.undone)
      : trace.spans.filter((s) => s.kind === 'step' && s.tier !== 'read').pop();
    items.push({
      id: `fb-${String(++n).padStart(3, '0')}`, kind, reason, note,
      runId: run.id, spanId: span?.id || null, at: run.startedAt + run.durationMs + rng.int(1, 240) * 60_000,
      by: rng.pick(SUPERVISORS), about: span?.label || run.goal, goal: run.goal, evalCaseId: null, ...extra,
    });
  };
  for (const run of runs.filter((r) => r.undone).slice(-9)) {
    push(run, 'undo', run.undoReason.startsWith('Wrong label') || run.undoReason.startsWith('Should') ? 'Wrong label' : 'Duplicate or partial work', run.undoReason);
  }
  for (const [reason, notes] of Object.entries(FEEDBACK_NOTES)) {
    for (const [kind, note] of notes) {
      const pool = recent.filter((r) => (reason === 'Wrong amount' ? r.taskType.startsWith('refund') : reason === 'Unclear reasoning' ? true : r.taskType !== 'label-only'));
      push(rng.pick(pool), kind, reason, note);
    }
  }
  // A few are already in the eval suite: the loop has been closed before.
  const linked = { 'It refunded the list price. She paid less with a discount code.': 'case-16', 'Reply in English to a customer who wrote in French.': 'case-18', 'Refunded in euros an order paid in pounds.': 'case-14', '“Any inconvenience this may have caused” to someone on their third message.': 'case-09', 'Why the full amount when only one of the four mugs was broken?': 'case-10' };
  for (const it of items) if (linked[it.note]) it.evalCaseId = linked[it.note];
  return items.sort((a, b) => b.at - a.at);
}

/* ---------- the dataset ---------- */

/**
 * makeDataset(seed) -> {
 *   now, runs, traceOf(id), calls, audit (hash-chained, oldest first), autonomy: { taskTypes, entries },
 *   evalSuite, feedback, budget: { perDay, currency }, featuredRunId
 * }
 */
/**
 * Amounts are written "€84.00" in this file. A host that wants them in its own locale passes
 * `price(amount, hasCents)`: every "€…" in every string of the result goes through it.
 */
function localized(value, price) {
  if (!price) return value;
  const walk = (v) => {
    if (typeof v === 'string') return v.includes('€') ? v.replace(/€(\d+(?:\.(\d+))?)/g, (_, num, cents) => price(Number(num), cents !== undefined)) : v;
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value);
}

export function makeDataset(seed = 1218, { price } = {}) {
  const rng = makeRng(seed);
  const runs = [];
  const traces = new Map();
  const calls = [];
  let audit = [];
  const day0 = new Date(SAMPLE_NOW);
  let index = 0;
  for (let d = 29; d >= 0; d--) {
    const day = new Date(day0.getFullYear(), day0.getMonth(), day0.getDate() - d);
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const count = weekend ? rng.int(2, 5) : rng.int(10, 16);
    const times = [];
    for (let i = 0; i < count; i++) {
      // Office hours, denser before lunch
      const hour = weekend ? 9 + rng.next() * 8 : rng.chance(0.6) ? 8 + rng.next() * 4.5 : 13 + rng.next() * 5.5;
      times.push(day.getTime() + Math.round(hour * 3_600_000));
    }
    times.sort((a, b) => a - b);
    for (const startedAt of times) {
      if (startedAt > SAMPLE_NOW - 50 * 60_000) continue; // keep the last hour for the featured run
      const built = buildRun(rng, ++index, startedAt);
      runs.push(built.run);
      traces.set(built.run.id, built.trace);
      calls.push(...built.calls);
      audit.push(...built.audit);
    }
  }

  // The featured run closes the list.
  const ft = featuredTrace();
  const featured = summarizeRun(ft, {
    taskType: 'refund-mid', taskLabel: 'Refund €50 to €200', agent: 'Refund agent', customer: 'Camille Durand', order: 4821,
    status: 'done', approvals: { asked: 2, edited: 1, cancelled: 0 }, undone: 0, undoReason: '',
  });
  runs.push(featured);
  traces.set(ft.id, ft);
  for (const s of ft.spans.filter((x) => x.kind === 'tool')) {
    const wait = ft.spans.find((w) => w.kind === 'wait' && w.parentId === s.parentId && w.attrs.reason === 'approval');
    calls.push({ tool: s.name, tier: s.tier, ms: s.endMs - s.startMs, status: s.status === 'retried' ? 'timeout' : 'ok', at: ft.startedAt + s.startMs, ...(wait && !s.attrs.attempt ? { approval: wait.attrs.decision } : {}), runId: ft.id });
  }
  audit.push(
    { at: ft.startedAt + 43_240, decision: 'auto', by: null, agent: 'Refund agent', tool: 'tickets.label', action: 'Label ticket #9912 as “Damaged item”', target: 'Ticket #9912', argsBefore: { ticket: 9912, label: 'Damaged item' }, runId: ft.id, spanId: `${ft.id}.s10`, receiptId: 'rc_9k2d', outcome: 'done' },
    { at: ft.startedAt + 150_210, decision: 'approved', by: 'Inès Morel', agent: 'Refund agent', tool: 'payments.refund', action: 'Refund order #4821', target: 'Camille Durand · €84.00', argsBefore: { order: 4821, amount: 84, currency: 'EUR', reason: 'Damaged on arrival' }, runId: ft.id, spanId: `${ft.id}.s13`, receiptId: 'rc_9k2f', outcome: 'done' },
    { at: ft.startedAt + 169_520, decision: 'edited', by: 'Inès Morel', agent: 'Refund agent', tool: 'email.send', action: 'Email Camille Durand', target: 'camille.durand@example.com', argsBefore: { to: 'camille.durand@example.com', subject: 'Your refund for order #4821' }, argsAfter: { to: 'camille.durand@example.com', subject: 'Your refund for the cracked lamp' }, runId: ft.id, spanId: `${ft.id}.s18`, receiptId: 'rc_9k2h', outcome: 'done' }
  );
  audit.sort((a, b) => a.at - b.at);
  audit = chain(localized(audit, price).map((e, i) => ({ id: `au-${String(i + 1).padStart(4, '0')}`, ...e })));

  // Autonomy ledger: the evidence of each change is what the runs before it actually show.
  const entries = AUTONOMY_PLAN.map((p, i) => {
    const at = changedAt(p);
    const prev = AUTONOMY_PLAN.filter((q) => q.taskType === p.taskType && q.daysAgo > p.daysAgo).sort((a, b) => a.daysAgo - b.daysAgo)[0];
    let evidence = null;
    if (prev) {
      const since = changedAt(prev);
      const mine = runs.filter((r) => r.taskType === p.taskType && r.startedAt >= since && r.startedAt < at);
      const main = p.taskType === 'label-only' ? 'tickets.label' : p.taskType === 'order-status' ? 'email.send' : 'payments.refund';
      const ids = new Set(mine.map((r) => r.id));
      const mainCalls = calls.filter((c) => ids.has(c.runId) && c.tool === main);
      evidence = {
        runs: mine.length,
        // Undo only means something where the action can be undone: a label, not a refund or an email.
        ...(main === 'tickets.label' ? { actions: mainCalls.filter((c) => c.called !== false && c.status === 'ok').length, undone: mine.reduce((s, r) => s + (r.undone || 0), 0) } : {}),
        approvals: mainCalls.filter((c) => c.approval && c.approval !== 'auto').length,
        edited: mainCalls.filter((c) => c.approval === 'edited').length,
      };
    }
    return { id: `al-${String(i + 1).padStart(2, '0')}`, taskType: p.taskType, at, ...(p.from ? { from: p.from } : {}), to: p.to, by: p.by, note: p.note, evidence };
  }).sort((a, b) => a.at - b.at);

  const frng = makeRng(seed ^ 0x5eed);
  return {
    seed, now: SAMPLE_NOW,
    runs: localized(runs, price), traceOf: (id) => localized(traces.get(id) || null, price),
    calls: calls.sort((a, b) => a.at - b.at),
    audit,
    autonomy: localized({ taskTypes: TASK_TYPES.map(({ id, label, tier }) => ({ id, label, tier })), entries }, price),
    evalSuite: localized(makeEvalSuite(), price),
    feedback: localized(makeFeedback(frng, runs, traces), price),
    budget: { perDay: 0.8, currency: 'EUR' },
    featuredRunId: ft.id,
  };
}
