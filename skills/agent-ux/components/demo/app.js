// Refund desk demo. Every request is a real run on the mock agent (genui/), reduced by a run
// store; the screen is only kit components fed from that state. Nothing here fakes a state:
// approvals are refused by the mock server unless they come through its capability.
import '../agent/index.js';
import '../chat/index.js';
import '../presence/index.js';
import '../states/index.js';
import '../motion/index.js';
import { createRunStore, createMockAgent, selectNeedsUser, selectCurrentStep } from '../genui/index.js';
import { toast } from '../states/toaster.js';

const $ = (id) => document.getElementById(id);
const money = (n) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' €'; // a ledger column: always two decimals

/* ---------- the requests on the desk ---------- */

const REQUESTS = [
  { id: 'r1', customer: 'Camille Durand', email: 'camille.durand@example.com', ticket: 9912, order: 4821, item: 'desk lamp', amount: 84, issue: 'arrived cracked', label: 'Damaged item', rule: 'Damaged on arrival: full refund, no return needed under 100 €', delivered: '9 December',
    received: '09:14', message: 'Hello, the desk lamp came this morning with a crack right across the base. The box looked fine. What can you do?' },
  { id: 'r2', customer: 'Idris Benali', email: 'idris.benali@example.com', ticket: 9915, order: 4790, item: 'standing desk frame', amount: 129, issue: 'was charged twice', label: 'Duplicate charge', rule: 'Duplicate charge: refund the second payment in full', delivered: '4 December', failRefund: true,
    received: '09:31', message: 'My bank shows two payments of 129 € for the same desk frame. Please refund the second one.' },
  { id: 'r3', customer: 'Maëlle Le Goff', email: 'maelle.legoff@example.com', ticket: 9921, order: 4833, item: 'monitor arm', amount: 19.9, issue: 'arrived nine days late', label: 'Late delivery', rule: 'Late by more than 7 days: refund the shipping fee', delivered: '15 December',
    received: '10:02', message: 'The monitor arm arrived nine days after the date you gave me. It works, but I paid for shipping on time.' },
  { id: 'r4', customer: 'Tomás Ferreira', email: 'tomas.ferreira@example.com', ticket: 9926, order: 4802, item: 'ergonomic chair', amount: 240, issue: 'is the wrong size', label: 'Wrong item', rule: 'Over 100 €: the item must be returned before a refund', delivered: '11 December',
    received: '10:47', message: 'The chair I received is the medium, I ordered the large. Can I get my money back?' },
];

const goalOf = (r) => `${r.customer} says the ${r.item} ${r.issue} (ticket #${r.ticket}). Sort it out.`;

function scriptFor(r, { failRefund = r.failRefund } = {}) {
  const amt = money(r.amount);
  return {
    agent: 'Refund agent',
    estimate: { ms: 9000, cost: 0.08, currency: 'EUR' },
    budget: { limit: { cost: 0.5 }, currency: 'EUR' },
    approvalExpiryMs: 90000,
    steps: [
      { id: 'history', label: 'Read order history', tool: 'orders.search', tier: 'read', targets: [r.customer],
        args: { customer: r.customer, limit: 12 }, reason: 'To find the order this ticket is about', durationMs: 1500, cost: 0.01,
        result: { orders: 12, match: `order #${r.order}`, total: r.amount, currency: 'EUR', deliveredOn: r.delivered },
        text: `Found **order #${r.order}**: a ${r.item}, ${amt}, delivered on ${r.delivered}. The ticket says it ${r.issue}.` },
      { id: 'policy', label: 'Check refund policy', tool: 'policy.lookup', tier: 'read', targets: ['Refund policy v7'],
        args: { topic: r.label }, durationMs: 1300, cost: 0.01, result: { eligible: true, rule: r.rule },
        text: `The policy applies: *${r.rule}*.` },
      { question: { id: 'compensation', prompt: `How should ${r.customer.split(' ')[0]} be compensated?`,
        options: [
          { id: 'refund', label: 'Refund to the original card', detail: `${amt}, arrives in 3 to 5 days` },
          { id: 'replace', label: 'Send a replacement instead', detail: 'No refund; I only label the ticket', skipSteps: ['refund', 'email'] },
        ], allowOther: true } },
      { id: 'label', label: `Label ticket as “${r.label}”`, tool: 'tickets.label', tier: 'write', targets: [`Ticket #${r.ticket}`],
        args: { ticket: r.ticket, label: r.label }, durationMs: 1000, cost: 0.01, result: { labels: [r.label] },
        receipt: { action: `Labelled ticket as “${r.label}”`, target: `Ticket #${r.ticket}`, href: `#ticket-${r.ticket}`, undoMs: 120000 } },
      { id: 'refund', label: `Refund order #${r.order}`, tool: 'payments.refund', tier: 'costly', taskType: 'refund',
        targets: [r.customer, `order #${r.order}`], args: { order: r.order, amount: r.amount, currency: 'EUR', reason: r.label },
        approval: { title: `Refund {amount} € to ${r.customer}`, fields: [
          { name: 'amount', label: 'Amount (€)', type: 'number', min: 1, max: r.amount },
          { name: 'reason', label: 'Reason shown to the customer', type: 'text' } ] },
        onCancel: 'continue', durationMs: 1800, cost: 0.02,
        ...(failRefund ? { fail: { error: 'The Finance API did not answer within 30 seconds.', fatal: true } } : {}),
        result: { refundId: 'rf_' + (20000 + r.order), amount: '{amount}', status: 'accepted' },
        receipt: { action: `Refunded order #${r.order}`, target: `${r.customer} · {amount} €`, href: `#refund-${r.order}`, noUndoReason: 'Refunds can be reversed by Finance only' } },
      { id: 'email', label: `Email ${r.customer}`, tool: 'email.send', tier: 'costly', taskType: 'email', targets: [r.email], requires: ['refund'],
        args: { to: r.email, subject: `Your refund for order #${r.order}`,
          body: `Hello ${r.customer.split(' ')[0]}, we are sorry the ${r.item} ${r.issue}. We have refunded {refund.amount} € to your card; it should arrive within 3 to 5 days.` },
        approval: { title: `Email ${r.customer}: “{subject}”`, fields: [
          { name: 'subject', label: 'Subject', type: 'text' }, { name: 'body', label: 'Message', type: 'textarea' } ] },
        durationMs: 1100, cost: 0.02, result: { messageId: 'msg_' + (7000 + r.ticket), delivered: true },
        receipt: { action: `Emailed ${r.customer}`, target: '“{subject}”', noUndoReason: 'Sent emails can’t be recalled' } },
    ],
    summary: ({ steps }) => {
      const parts = [`Ticket #${r.ticket} is labelled “${r.label}”.`];
      parts.push(steps.refund?.status === 'done' ? `Order #${r.order} is refunded: **${steps.refund.args.amount} €** to ${r.customer}’s card.` : 'No refund was made.');
      parts.push(steps.email?.status === 'done' ? 'The customer has been told by email.' : 'No email was sent.');
      return parts.join(' ');
    },
  };
}

/* ---------- sessions: one store + one mock agent per request ---------- */

let autonomy = 'propose';
let selectedId = 'r1';
const sessions = new Map(); // requestId -> { req, store, agent, userTurns: [], startedAt }

function session(id) {
  if (!sessions.has(id)) sessions.set(id, { req: REQUESTS.find((r) => r.id === id), store: createRunStore(), agent: null, userTurns: [], edits: new Map(), retried: false });
  return sessions.get(id);
}

function startRun(id, goal, opts = {}) {
  const s = session(id);
  if (s.agent && !['idle', 'stopped', 'finished', 'failed'].includes(s.agent.state.status)) return;
  s.store.reset();
  s.agent = createMockAgent({ script: scriptFor(s.req, opts), autonomy, speed: 1 });
  s.agent.on((e) => s.store.dispatch(e));
  s.edits = new Map();
  s.userTurns = [{ id: 'u0', text: goal || goalOf(s.req), at: Date.now() }];
  s.startedAt = Date.now();
  s.agent.start(goal || goalOf(s.req));
}

for (const r of REQUESTS) session(r.id).store.subscribe(() => schedule());

/* ---------- what the operator decides: one path for the UI and the guided demo ---------- */

// The operator's own decisions are part of the record: each leaves a line in the conversation.
function note(s, text) { s.userTurns.push({ id: 'u' + s.userTurns.length, text, at: Date.now() }); schedule(); }

function decidePlan(s, decision, plan) {
  const res = decision === 'manual' ? s.agent.send({ type: 'plan.decide', decision: 'manual' })
    : s.agent.send(plan ? { type: 'plan.decide', decision: 'edit', plan } : { type: 'plan.decide', decision: 'go' });
  if (res.ok) note(s, decision === 'manual' ? 'I will do this one myself.' : plan ? 'Plan approved with my changes.' : 'Plan approved as proposed.');
  return res;
}

function answerQuestion(s, q, { optionId, text }) {
  const res = s.agent.send({ type: 'question.answer', id: q.id, optionId, text });
  if (res.ok) note(s, text || q.options.find((o) => o.id === optionId)?.label || optionId);
  return res;
}

function resolveApproval(s, a, decision, args) {
  // The server accepts edits to the declared fields only: send those, typed.
  const edited = {};
  const changes = [];
  for (const f of a.fields || []) {
    if (!args || !(f.name in args)) continue;
    const v = f.type === 'number' ? Number(args[f.name]) : String(args[f.name]);
    if (v !== a.args?.[f.name]) { edited[f.name] = v; changes.push(`${f.label.toLowerCase()}: ${a.args?.[f.name]} → ${v}`); }
  }
  const isEdit = decision === 'edit' && changes.length > 0;
  // The capability: only this trusted code holds agent.approve().
  const res = s.agent.approve(a.id, isEdit ? 'edit' : decision === 'edit' ? 'approve' : decision, isEdit ? edited : undefined);
  if (res.ok) {
    let what = a.title || a.label || 'the action';
    // The title was written with the agent's values: quote the ones that will actually run.
    if (isEdit) for (const [k, v] of Object.entries(edited)) what = what.split(String(a.args?.[k])).join(String(v));
    if (isEdit) s.edits.set(a.stepId || a.id, changes.join('; '));
    note(s, decision === 'cancel' ? `Cancelled: ${what}.` : isEdit ? `Approved with a change (${changes.join('; ')}): ${what}.` : `Approved: ${what}.`);
  }
  return res;
}

function setAutonomy(level) {
  autonomy = level;
  for (const x of $('autonomy').querySelectorAll('[data-level]')) x.setAttribute('aria-pressed', String(x.dataset.level === level));
}

/* ---------- before the first run: the request, the plan the agent would follow ---------- */

// What the agent would do, from the same script it will run: drawn on the track as a preview.
const previewSteps = (r) => scriptFor(r).steps.filter((x) => x.id).map(({ id, label, tier, targets }) => ({ id, label, tier, targets, status: 'pending' }));
const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

let idleFor = null;
function renderIdle(r) {
  if (idleFor === r.id) return;
  idleFor = r.id;
  const script = scriptFor(r);
  const gates = script.steps.filter((x) => x.tier === 'costly').length;
  $('case-when').textContent = `Today, ${r.received}`;
  $('case-initials').textContent = initials(r.customer);
  $('case-name').textContent = r.customer;
  $('case-email').textContent = r.email;
  $('case-quote').textContent = r.message;
  const facts = [
    ['Order', `#${r.order}`, 'num'], ['Item', r.item.charAt(0).toUpperCase() + r.item.slice(1), ''], ['Paid', money(r.amount), 'big'],
    ['Delivered', r.delivered, ''], ['Policy', r.rule, 'rule'],
  ];
  $('case-facts').replaceChildren(...facts.flatMap(([k, v, cls]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v; if (cls) dd.className = cls;
    return [dt, dd];
  }));
  $('go-meta').textContent = `The agent first proposes the ${previewSteps(r).length} steps above, about ${Math.round(script.estimate.ms / 1000)} s of work, and stops ${gates === 2 ? 'twice' : `${gates} times`} for your yes.`;
}

/* ---------- render ---------- */

let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; render(); });
}

const STATE_TEXT = { idle: 'Not started', planning: 'Planning', 'awaiting-plan': 'Plan needs you', running: 'Running', paused: 'Paused',
  'awaiting-approval': 'Approval needed', 'awaiting-answer': 'Question for you', stopped: 'Stopped by you', finished: 'Done', failed: 'Failed' };
const rowState = (st) => (st.paused ? 'paused' : st.status.startsWith('awaiting') ? 'needs-you' : ['running', 'planning'].includes(st.status) ? 'running' : st.status === 'finished' ? 'done' : st.status);

function renderQueue() {
  const ul = $('requests');
  if (!ul.children.length) {
    ul.innerHTML = REQUESTS.map((r) => `<li><button class="req" data-id="${r.id}"><span class="who"></span><span class="amt"></span><span class="what"></span><span class="st"></span></button></li>`).join('');
    ul.addEventListener('click', (e) => {
      const b = e.target.closest('.req');
      if (b) { selectedId = b.dataset.id; lastNeedKey = null; render(); }
    });
  }
  let open = 0;
  for (const r of REQUESTS) {
    const b = ul.querySelector(`[data-id="${r.id}"]`);
    const st = session(r.id).store.getState();
    b.querySelector('.who').textContent = r.customer;
    b.querySelector('.amt').textContent = money(r.amount);
    b.querySelector('.what').textContent = `The ${r.item} ${r.issue}`;
    b.querySelector('.st').textContent = st.paused ? 'Paused' : STATE_TEXT[st.status] || st.status;
    b.dataset.state = rowState(st);
    b.setAttribute('aria-current', r.id === selectedId ? 'true' : 'false');
    if (st.status !== 'finished') open++;
  }
  $('queue-count').textContent = `${open} open`;
}

let lastNeedKey = null;
function renderNeeds(s, st) {
  const box = $('needs');
  const need = selectNeedsUser(st);
  const key = need ? `${s.req.id}:${need.kind}:${need.approval?.id || need.question?.id || need.plan?.id}` : null;
  if (key === lastNeedKey) {
    // Same card: keep the element (and whatever the user typed), refresh its data only.
    if (need?.kind === 'plan') box.querySelector('vg-plan').plan = need.plan;
    return;
  }
  lastNeedKey = key;
  box.replaceChildren();
  if (!need) return;
  const label = document.createElement('p');
  label.className = 'needs-label';
  label.textContent = 'Needs you';
  box.append(label);
  if (need.kind === 'plan') {
    const el = document.createElement('vg-plan');
    el.plan = need.plan;
    el.addEventListener('vg-plan-decide', (e) => {
      const { decision, plan } = e.detail;
      if (decision === 'edit') { s.pendingPlan = plan; return; }
      const edited = s.pendingPlan;
      s.pendingPlan = null;
      const res = decidePlan(s, decision, decision === 'manual' ? null : edited);
      if (!res.ok) { e.preventDefault(); toast({ message: `The agent refused: ${res.reason}`, tone: 'error' }); }
    });
    box.append(el);
  } else if (need.kind === 'approval') {
    const a = need.approval;
    const el = document.createElement('vg-approval');
    el.setAttribute('enforced-by', a.tool === 'payments.refund' ? 'Finance API' : 'Mail gateway');
    el.approval = { ...a, toolLabel: a.tool === 'payments.refund' ? 'Refund through the Finance API' : 'Email through the mail gateway', consequence: a.tool === 'payments.refund' ? 'Money leaves the account at once. Only Finance can reverse a refund.' : 'A sent email cannot be recalled.' };
    el.addEventListener('vg-approval-resolve', (e) => {
      const { id, decision, args } = e.detail;
      if (decision === 'expired') return;
      const res = resolveApproval(s, a, decision, args);
      if (!res.ok) { e.preventDefault(); toast({ message: `The server refused this approval: ${res.reason}`, tone: 'error' }); }
    });
    box.append(el);
  } else if (need.kind === 'question') {
    const el = document.createElement('vg-clarify');
    el.question = need.question;
    el.addEventListener('vg-clarify-answer', (e) => {
      const res = answerQuestion(s, need.question, e.detail);
      if (!res.ok) { e.preventDefault(); toast({ message: `The agent could not use that answer: ${res.reason}`, tone: 'error' }); }
    });
    el.addEventListener('vg-handoff', () => { s.agent.stop('handoff'); toast({ message: 'Handed off to Léa Martin, support lead. The plan and the steps done are attached.' }); });
    box.append(el);
  }
  revealNeed();
}

// A new decision is brought into view once, when it appears: its buttons must not sit below the fold.
function revealNeed() {
  const card = $('needs').lastElementChild;
  if (!card || card === $('needs').firstElementChild) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const sc = $('run-scroll');
    const over = card.getBoundingClientRect().bottom - sc.getBoundingClientRect().bottom;
    if (over > 0) sc.scrollBy({ top: Math.min(over + 16, card.getBoundingClientRect().top - sc.getBoundingClientRect().top - 40) });
  }));
}

let lastOutcomeKey = null;
function renderOutcome(s, st) {
  const box = $('outcome');
  const key = `${s.req.id}:${st.status}:${st.runId}`;
  if (key === lastOutcomeKey) return;
  lastOutcomeKey = key;
  box.replaceChildren();
  if (st.status === 'failed') {
    const el = document.createElement('vg-failure');
    el.failure = { title: 'The refund did not go through', error: { message: st.error, detail: 'payments.refund → 504 Gateway Timeout (attempt 1 of 1)', code: 'FIN-504' },
      done: st.failure?.done || [], notDone: st.failure?.notDone || [], canResume: false, canRetry: true, canHandoff: true,
      uncertain: 'whether the refund reached the card. Check with Finance before starting over.',
      // The scripted agent can only run a plan from the top, so the label says so.
      retryFrom: 1, retryLabel: 'Start over from step 1' };
    el.addEventListener('vg-run-retry', () => startRun(s.req.id, null, { failRefund: false }));
    el.addEventListener('vg-handoff', () => toast({ message: `Handed off to Léa Martin, support lead, with the plan and the ${(st.failure?.done || []).length} finished steps.` }));
    box.append(el);
    // The failure replaces the card that was in view: show it from its title, not from wherever the scroll was.
    requestAnimationFrame(() => { $('run-scroll').scrollTop = 0; });
  } else if (st.status === 'stopped') {
    const kept = st.stopped?.partial?.kept || [];
    const dropped = st.stopped?.partial?.discarded || [];
    const el = document.createElement('vg-rationale');
    el.setAttribute('because', st.stopped?.reason === 'manual' ? 'you chose to do it yourself' : st.stopped?.reason === 'handoff' ? 'you handed it to a person' : 'you pressed Stop');
    el.setAttribute('did', `stopped. Kept: ${kept.length ? kept.map((k) => k.label).join(', ') : 'nothing'}. Not done: ${dropped.length ? dropped.map((k) => k.label).join(', ') : 'nothing'}.`);
    box.append(el);
  }
}

function renderThread(s, st) {
  const thread = $('thread');
  if (thread.dataset.owner !== s.req.id + ':' + st.runId) {
    thread.replaceChildren();
    thread.dataset.owner = s.req.id + ':' + st.runId;
  }
  const want = [...s.userTurns.map((u) => ({ ...u, role: 'user', status: 'done' })), ...st.messages.map((m) => ({ ...m, role: 'agent' }))]
    .sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  if (st.summary && !want.some((m) => m.id === 'summary' || m.text === st.summary)) want.push({ id: 'summary', role: 'agent', text: st.summary, status: 'done', at: st.endedAt });
  for (const m of want) {
    let el = thread.querySelector(`[data-mid="${m.id}"]`);
    if (!el) {
      el = document.createElement('vg-message');
      el.dataset.mid = m.id;
      el.setAttribute('role', m.role);
      el.setAttribute('author', m.role === 'user' ? 'You' : 'Refund agent');
      el.setAttribute('actions', m.role === 'agent' ? 'copy' : '');
      if (m.at) el.setAttribute('at', String(m.at));
      // User turns are plain text; agent turns are streamed Markdown.
      if (m.role === 'user') el.textContent = m.text;
      else el.append(document.createElement('vg-markdown'));
      thread.append(el);
    }
    const md = el.firstElementChild;
    if (md) {
      if (md.text !== m.text) md.text = m.text;
      md.streaming = m.status === 'streaming';
    }
    el.setAttribute('status', m.status || 'done');
  }
}

function render() {
  renderQueue();
  const s = session(selectedId);
  const st = s.store.getState();
  const r = s.req;
  const idle = st.status === 'idle';
  const live = !idle && !['finished', 'stopped', 'failed'].includes(st.status);
  const current = selectCurrentStep(st);

  $('run-title').textContent = `${r.customer}: the ${r.item} ${r.issue}`;
  $('run-sub').textContent = `Ticket #${r.ticket} · order #${r.order} · ${money(r.amount)} · ${st.paused ? 'Paused' : STATE_TEXT[st.status]}`;
  $('start').hidden = live || idle;
  $('forge').disabled = selectNeedsUser(st)?.kind !== 'approval';
  $('idle').hidden = !idle;
  if (idle) renderIdle(r);
  $('steps-wrap').hidden = idle || !st.steps.length;
  $('run-foot').hidden = !live;

  const steps = idle ? previewSteps(r) : st.steps.length ? st.steps : (st.plan?.steps || []);
  $('track').steps = steps;
  $('track').blocked = selectNeedsUser(st)?.kind || '';
  $('steps').steps = st.steps;

  renderNeeds(s, st);
  renderOutcome(s, st);
  renderThread(s, st);

  const done = st.steps.filter((x) => x.status === 'done').length;
  const controls = $('controls');
  const waitingOn = selectNeedsUser(st);
  controls.status = st.status === 'finished' ? 'finished' : ['stopped', 'failed'].includes(st.status) ? 'stopped' : st.paused ? 'paused' : waitingOn ? 'waiting' : 'running';
  controls.setAttribute('waiting-on', waitingOn ? waitingOn.kind : '');
  controls.label = current ? current.label : st.status.startsWith('awaiting') ? 'Waiting for you' : STATE_TEXT[st.status];
  controls.setAttribute('partial-note', `${done} finished ${done === 1 ? 'step is' : 'steps are'} kept with ${done === 1 ? 'its receipt' : 'their receipts'}. Nothing in progress is committed, and pending approvals are cancelled.`);
  if (s.startedAt) controls.setAttribute('started-at', String(s.startedAt));
  if (st.budget) { $('budget').spent = st.budget.spent; $('budget').limit = st.budget.limit; $('budget').currency = st.budget.currency || 'EUR'; }

  // One fixed signal, wherever the operator has scrolled: who is waiting on them.
  const waiting = [...sessions.values()].filter((x) => selectNeedsUser(x.store.getState()));
  const wb = $('waiting');
  wb.hidden = !waiting.length;
  if (waiting.length) {
    wb.textContent = waiting.length === 1 ? `Needs you: ${waiting[0].req.customer}` : `${waiting.length} requests need you`;
    wb.dataset.id = waiting[0].req.id;
  }

  // Presence follows the run, never an animation of its own.
  const badge = $('badge');
  const need = selectNeedsUser(st);
  badge.state = st.status === 'failed' ? 'error' : need ? 'waiting' : st.paused ? 'idle' : st.messages.some((m) => m.status === 'streaming') ? 'speaking' : current ? 'acting' : st.status === 'planning' ? 'thinking' : 'idle';
  badge.stateLabel = need ? 'Waiting for you' : current ? current.label : STATE_TEXT[st.status];
  badge.autonomy = { propose: 'Proposes a plan first', approve: 'Asks before costly actions', alone: 'Acts alone, except refunds and emails' }[autonomy];
  badge.reach = [{ label: 'Order history', tier: 'read' }, { label: 'Refund policy', tier: 'read' }, { label: 'Ticket labels', tier: 'write' }, { label: 'Refunds up to the order total', tier: 'costly' }, { label: 'Email to the customer', tier: 'costly' }];
  badge.cannot = ['Card numbers', 'Other customers’ orders', 'Refunds above the order total'];

  // Activity: every receipt of every run, outside the conversation.
  const all = [];
  const pending = [];
  for (const [id, ses] of sessions) {
    const sst = ses.store.getState();
    const who = ses.req.customer;
    for (const rc of sst.receipts) {
      const edit = ses.edits.get(rc.stepId);
      all.push({ ...rc, id: `${id}|${rc.id}`, target: String(rc.target || '').includes(who) ? rc.target : `${rc.target} · ${who}`, ...(edit ? { edited: edit } : {}) });
    }
    const failedStep = sst.status === 'failed' ? sst.steps.find((x) => x.status === 'failed') : null;
    if (failedStep) all.push({ id: `${id}|failed-${failedStep.id}`, action: failedStep.label, attempted: failedStep.label, status: 'failed', tier: failedStep.tier,
      target: who, agent: 'Refund agent', at: failedStep.endedAt || sst.endedAt || Date.now(), error: sst.error });
    const n = selectNeedsUser(sst);
    if (n) pending.push({ kind: n.kind, label: `${who}, ${n.kind === 'plan' ? 'plan to review' : n.kind === 'question' ? 'question for you' : 'approval needed'}` });
    else if (sst.status === 'failed') pending.push({ kind: 'failure', label: `${who}, the run failed` });
  }
  all.sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
  const tl = $('timeline');
  const sig = all.map((x) => x.id + x.status).join(',') + '#' + pending.map((x) => x.label).join(',');
  if (tl.dataset.sig !== sig) { tl.dataset.sig = sig; tl.receipts = all; tl.pending = pending; }
}

/* ---------- wiring ---------- */

$('start').addEventListener('click', () => startRun(selectedId));
$('waiting').addEventListener('click', () => {
  selectedId = $('waiting').dataset.id; lastNeedKey = null; render();
  const card = $('needs').lastElementChild;
  card?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  card?.focus?.();
});
$('start-main').addEventListener('click', () => startRun(selectedId));
$('forge').addEventListener('click', () => {
  const s = session(selectedId);
  const a = selectNeedsUser(s.store.getState())?.approval;
  if (!a) return;
  const res = s.agent.untrusted().send({ type: 'approval.resolve', id: a.id, token: 'forged-by-the-page', decision: 'approve' });
  toast({ message: res.ok ? 'The forged approval went through. That is a bug.' : `Refused by the server: ${res.reason}. Nothing ran.`, tone: res.ok ? 'error' : 'info', duration: 7000 });
});
$('controls').addEventListener('vg-run-pause', (e) => { if (!session(selectedId).agent?.pause().ok) e.preventDefault(); });
$('controls').addEventListener('vg-run-resume', (e) => { if (!session(selectedId).agent?.resume().ok) e.preventDefault(); });
document.addEventListener('vg-run-stop', (e) => {
  if (e.target.closest?.('vg-failure')) return;
  const res = session(selectedId).agent?.stop('user');
  if (!res?.ok) e.preventDefault();
});
$('timeline').addEventListener('vg-undo', (e) => {
  const [sid, rid] = String(e.detail.id ?? e.detail.receipt?.id).split('|');
  const res = sessions.get(sid)?.agent?.undo(rid);
  if (!res?.ok) { e.preventDefault(); toast({ message: `Could not undo: ${res?.reason || 'unknown receipt'}`, tone: 'error' }); }
  else toast({ message: `Undone: ${e.detail.action || 'action'}` });
});
$('timeline').addEventListener('vg-open', (e) => { e.preventDefault(); toast({ message: 'In a real desk this opens the record. The demo has no back office.' }); });
$('track').addEventListener('vg-step-select', (e) => { $('steps').selected = e.detail.stepId || ''; });

$('prompt').addEventListener('vg-submit', (e) => {
  const s = session(selectedId);
  const st = s.store.getState();
  const text = e.detail.text.trim();
  if (!text) return;
  if (['idle', 'finished', 'stopped', 'failed'].includes(st.status)) startRun(selectedId, text);
  else {
    const q = selectNeedsUser(st);
    if (!(q?.kind === 'question' && q.question.allowOther && answerQuestion(s, q.question, { text }).ok)) {
      toast({ message: 'The scripted agent only takes a goal, or an answer to its question. Stop the run to give it a new goal.' });
    }
  }
  schedule();
});

$('autonomy').addEventListener('click', (e) => {
  const b = e.target.closest('[data-level]');
  if (!b) return;
  setAutonomy(b.dataset.level);
  toast({ message: `New runs: ${b.textContent.toLowerCase()}. Runs in progress keep the level they started with.` });
  schedule();
});

/* theme + brand */
const root = document.documentElement;
const savedTheme = localStorage.getItem('vg-theme');
if (savedTheme) root.dataset.theme = savedTheme;
const isDark = () => (root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
const paintTheme = () => { $('theme').textContent = isDark() ? 'Light' : 'Dark'; };
$('theme').addEventListener('click', () => { root.dataset.theme = isDark() ? 'light' : 'dark'; localStorage.setItem('vg-theme', root.dataset.theme); paintTheme(); });
paintTheme();

import('../themes/brand.js').then(async (m) => {
  m.initBrand?.();
  const paintBrand = () => {
    const b = (m.brands || []).find((x) => x.id === m.getBrand?.());
    if (!b) return;
    $('brand-name').textContent = b.name;
    if (b.logoSvg) $('brand-logo').innerHTML = b.logoSvg; // authored in themes/brand.js, not user content
  };
  document.addEventListener('vg-brand-change', paintBrand);
  paintBrand();
  // A toolbar has no room for six marks: a plain select does the job.
  const sel = document.createElement('select');
  sel.className = 'bar-btn';
  sel.setAttribute('aria-label', 'Brand');
  for (const b of m.brands || []) sel.add(new Option(b.name, b.id));
  sel.value = m.getBrand?.() || sel.value;
  sel.addEventListener('change', () => m.setBrand?.(sel.value));
  document.addEventListener('vg-brand-change', () => { sel.value = m.getBrand?.() || sel.value; });
  $('brand-slot').append(sel);
}).catch(() => {});

/* ---------- guided demo: drives the real UI, with a caption for the audience ---------- */

const caption = $('caption');
const say = (htmlText) => { caption.innerHTML = htmlText; caption.hidden = false; }; // fixed strings below only
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let touring = false;
async function until(fn, timeout = 30000) {
  const t0 = Date.now();
  while (touring && !fn()) { if (Date.now() - t0 > timeout) throw new Error('timeout'); await sleep(120); }
  if (!touring) throw new Error('cancelled');
}

async function tour() {
  if (touring) { touring = false; return; }
  touring = true;
  $('tour').textContent = 'Stop guided demo';
  $('tour').setAttribute('aria-pressed', 'true');
  const s = session('r1');
  const st = () => s.store.getState();
  const need = () => selectNeedsUser(st());
  try {
    selectedId = 'r1'; setAutonomy('propose'); lastNeedKey = null;
    if (s.agent) s.agent.stop('user');
    say('<b>1 · The goal.</b> An operator picks a request. The agent is set to propose a plan before it touches anything.');
    render(); await sleep(2600);
    startRun('r1');
    await until(() => need()?.kind === 'plan');
    say('<b>2 · Plan before action.</b> Real targets, a risk tier on each step, and three exits: run, edit, or do it myself. Two steps are marked as needing approval.');
    await sleep(5200);
    decidePlan(s, 'go');
    say('<b>3 · While it works.</b> The run track is the line; stations fill as steps finish. Read-only steps just run and show their sources. Stop is always there.');
    await until(() => need()?.kind === 'question');
    say('<b>4 · Doubt is shown.</b> The agent does not guess how to compensate: it asks, with options, and offers a hand-off to a person.');
    await sleep(4800);
    answerQuestion(s, need().question, { optionId: 'refund' });
    await until(() => need()?.kind === 'approval');
    say('<b>5 · A reversible write left a receipt.</b> Look at Activity on the right: the label has an Undo with a countdown. No approval was asked for it.');
    await sleep(4800);
    say('<b>6 · A costly action waits.</b> The refund cannot run until the server receives an approval the page cannot forge. Watch a tampered page try.');
    await sleep(3600);
    const a = need().approval;
    const forged = s.agent.untrusted().send({ type: 'approval.resolve', id: a.id, token: 'forged-by-the-page', decision: 'approve' });
    toast({ message: `Forged approval refused by the server: ${forged.reason}. The refund did not run.`, duration: 6000 });
    await sleep(4200);
    say('<b>7 · Approve, edit or cancel.</b> The operator lowers the amount to 60 €; the edited arguments replace the agent’s, in the action and in the receipt.');
    await sleep(3600);
    const edit = resolveApproval(s, a, 'edit', { amount: 60 });
    if (!edit.ok) throw new Error('edit refused: ' + edit.reason);
    await until(() => need()?.kind === 'approval' && need().approval.id !== a.id);
    say('<b>8 · Each costly action gets its own gate.</b> The email quotes the edited amount. Approving it sends it; the receipt says it cannot be recalled.');
    await sleep(4600);
    resolveApproval(s, need().approval, 'approve');
    await until(() => st().status === 'finished');
    say('<b>9 · After.</b> The timeline alone tells what happened: three receipts, one still undoable, and the refund shows the amount you changed. The conversation only carried intent, your decisions and the summary.');
    await sleep(6000);
    say('<b>10 · Failure is a state.</b> Next request: the Finance API times out. The screen says what was done, what was not, and offers retry or hand-off.');
    selectedId = 'r2'; setAutonomy('approve'); lastNeedKey = null; render();
    await sleep(2400);
    const s2 = session('r2');
    if (s2.agent) s2.agent.stop('user');
    startRun('r2');
    await until(() => selectNeedsUser(s2.store.getState())?.kind === 'question');
    answerQuestion(s2, selectNeedsUser(s2.store.getState()).question, { optionId: 'refund' });
    await until(() => selectNeedsUser(s2.store.getState())?.kind === 'approval');
    await sleep(1800);
    resolveApproval(s2, selectNeedsUser(s2.store.getState()).approval, 'approve');
    await until(() => s2.store.getState().status === 'failed');
    await sleep(6500);
    say('<b>End of the guided demo.</b> Everything on screen is a kit component fed by one run store. Try it yourself, switch the brand, or open the libraries from the logo.');
    await sleep(7000);
  } catch (err) { if (err.message !== 'cancelled') console.warn('[demo] guided demo stopped:', err.message); }
  touring = false;
  caption.hidden = true;
  $('tour').textContent = 'Play guided demo';
  $('tour').setAttribute('aria-pressed', 'false');
}
$('tour').addEventListener('click', tour);
if (new URLSearchParams(location.search).has('tour')) setTimeout(tour, 600);

render();
