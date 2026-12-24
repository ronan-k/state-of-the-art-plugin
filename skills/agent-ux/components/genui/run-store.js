// Run store: one pure reducer over the kit run events (see CONVENTIONS.md, "Run events"),
// producing one state object that components read as props. DOM-free.
//
//   const store = createRunStore();
//   const off = store.subscribe((state, event) => render(state));
//   agent.on(store.dispatch);
//
// Updates are immutable: a slice gets a new identity only when it changed, so `prev.steps === next.steps`
// is a valid "nothing to re-render" check.

export const RUN_STATUSES = [
  'idle', 'planning', 'awaiting-plan', 'running', 'paused',
  'awaiting-approval', 'awaiting-answer', 'stopped', 'finished', 'failed',
];

export const EVENT_TYPES = [
  'run.started', 'plan.proposed', 'plan.decided', 'step.started', 'step.finished',
  'approval.requested', 'approval.resolved', 'text.delta', 'text.done',
  'receipt.created', 'receipt.updated', 'question.asked', 'question.answered',
  'budget.updated', 'surface.shown',
  'run.paused', 'run.resumed', 'run.stopped', 'run.finished', 'run.failed',
];

const TERMINAL = new Set(['stopped', 'finished', 'failed']);
const DECISION_STATUS = { approve: 'approved', edit: 'edited', cancel: 'cancelled', expired: 'expired' };
export const DEFAULT_LOG_CAP = 2000;

/** A fresh, idle state. */
export function initialState({ logCap = DEFAULT_LOG_CAP } = {}) {
  return {
    runId: null,
    status: 'idle',
    paused: false,
    goal: '',
    autonomy: null,
    plan: null,
    planAwaiting: false,
    planDecision: null,
    steps: [],
    currentStepId: null,
    approvals: { byId: {}, order: [] },
    questions: { byId: {}, order: [] },
    messages: [],
    receipts: [],
    budget: null,
    surfaces: [],
    summary: null,
    stopped: null,
    error: null,
    failure: null,
    startedAt: null,
    endedAt: null,
    log: [],
    logCap,
    seq: 0,
    logDropped: 0,
    ignored: 0,
  };
}

/* ---------- small immutable helpers ---------- */

function mapById(list, id, fn) {
  let hit = false;
  const next = list.map((item) => {
    if (item.id !== id) return item;
    hit = true;
    return fn(item);
  });
  return hit ? next : list;
}

function setEntry(coll, id, value) {
  return {
    byId: { ...coll.byId, [id]: value },
    order: coll.order.includes(id) ? coll.order : [...coll.order, id],
  };
}

const pendingIn = (coll) => coll.order.some((id) => coll.byId[id].status === 'pending');

/** Status of a run that has not ended, derived from what it is waiting on. */
function liveStatus(s) {
  if (TERMINAL.has(s.status)) return s.status;
  if (!s.runId) return 'idle';
  if (s.paused) return 'paused';
  if (pendingIn(s.approvals)) return 'awaiting-approval';
  if (pendingIn(s.questions)) return 'awaiting-answer';
  if (s.plan && s.planAwaiting) return 'awaiting-plan';
  if (!s.plan && !s.steps.length) return 'planning';
  return 'running';
}

function record(s, event, ignored) {
  const entry = ignored ? { n: s.seq + 1, event, ignored } : { n: s.seq + 1, event };
  let log = [...s.log, entry];
  let dropped = s.logDropped;
  if (log.length > s.logCap) {
    dropped += log.length - s.logCap;
    log = log.slice(log.length - s.logCap);
  }
  return { ...s, log, seq: s.seq + 1, logDropped: dropped, ignored: s.ignored + (ignored ? 1 : 0) };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const asSteps = (steps) => (Array.isArray(steps) ? steps : []).filter(isObj).map((st) => ({ status: 'pending', ...st }));

/* ---------- per-event handlers: (state, event) -> partial state, or null to ignore ---------- */

const HANDLERS = {
  'run.started'(s, e) {
    // A new run starts from a clean slate; only the log settings survive.
    return {
      ...initialState({ logCap: s.logCap }),
      runId: e.runId ?? null,
      goal: e.goal ?? '',
      autonomy: e.autonomy ?? null,
      startedAt: e.ts ?? null,
      status: 'planning',
    };
  },

  'plan.proposed'(s, e) {
    if (!isObj(e.plan)) return null;
    const awaiting = e.awaitsDecision ?? s.autonomy === 'propose';
    return { plan: e.plan, steps: asSteps(e.plan.steps), planAwaiting: !!awaiting, planDecision: null, currentStepId: null };
  },

  'plan.decided'(s, e) {
    const patch = { planAwaiting: false, planDecision: e.decision ?? null };
    if (isObj(e.plan)) {
      patch.plan = e.plan;
      patch.steps = asSteps(e.plan.steps);
    }
    return patch;
  },

  'step.started'(s, e) {
    if (e.stepId == null) return null;
    const start = (st) => ({
      ...st,
      status: 'running',
      startedAt: e.ts,
      ...(e.args !== undefined ? { args: e.args } : {}),
      ...(e.tool && !st.tool ? { tool: e.tool } : {}),
    });
    let steps = mapById(s.steps, e.stepId, start);
    if (steps === s.steps) {
      // A step the plan did not announce (a bare tool call): show it rather than lose it.
      const base = isObj(e.step) ? e.step : { label: e.label || e.tool || String(e.stepId), tool: e.tool, tier: e.tier || 'read' };
      steps = [...s.steps, start({ ...base, id: e.stepId })];
    }
    return { steps, currentStepId: e.stepId };
  },

  'step.finished'(s, e) {
    if (e.stepId == null) return null;
    const steps = mapById(s.steps, e.stepId, (st) => {
      const next = { ...st, status: e.status || 'done' };
      if (e.result !== undefined) next.result = e.result;
      if (e.error !== undefined) next.error = e.error;
      if (e.reason !== undefined) next.reason = e.reason;
      if (e.durationMs !== undefined) next.durationMs = e.durationMs;
      else if (st.startedAt != null && e.ts != null) next.durationMs = e.ts - st.startedAt;
      return next;
    });
    if (steps === s.steps) return null;
    return { steps, currentStepId: s.currentStepId === e.stepId ? null : s.currentStepId };
  },

  'approval.requested'(s, e) {
    const a = e.approval;
    if (!isObj(a) || a.id == null) return null;
    const patch = { approvals: setEntry(s.approvals, a.id, { status: 'pending', ...a }) };
    if (a.stepId != null) {
      const steps = mapById(s.steps, a.stepId, (st) => ({ ...st, status: 'waiting' }));
      if (steps !== s.steps) patch.steps = steps;
    }
    return patch;
  },

  'approval.resolved'(s, e) {
    const a = s.approvals.byId[e.id];
    const status = DECISION_STATUS[e.decision];
    if (!a || !status) return null;
    const next = { ...a, status, ...(e.args !== undefined ? { args: e.args } : {}) };
    const patch = { approvals: setEntry(s.approvals, a.id, next) };
    if (a.stepId != null && (e.decision === 'approve' || e.decision === 'edit')) {
      // Approved: back in the queue, with the args the user settled on.
      patch.steps = mapById(s.steps, a.stepId, (st) => ({ ...st, status: 'pending', ...(e.args !== undefined ? { args: e.args } : {}) }));
    }
    return patch;
  },

  'text.delta'(s, e) {
    if (e.messageId == null || typeof e.delta !== 'string') return null;
    const found = s.messages.some((m) => m.id === e.messageId);
    const messages = found
      ? mapById(s.messages, e.messageId, (m) => ({ ...m, text: m.text + e.delta, status: 'streaming' }))
      : [...s.messages, { id: e.messageId, role: e.role || 'agent', text: e.delta, status: 'streaming', at: e.ts ?? null }];
    return { messages };
  },

  'text.done'(s, e) {
    const messages = mapById(s.messages, e.messageId, (m) => ({ ...m, status: 'done' }));
    return messages === s.messages ? null : { messages };
  },

  'receipt.created'(s, e) {
    const r = e.receipt;
    if (!isObj(r) || r.id == null) return null;
    const exists = s.receipts.some((x) => x.id === r.id);
    return { receipts: exists ? mapById(s.receipts, r.id, () => r) : [...s.receipts, r] };
  },

  'receipt.updated'(s, e) {
    if (!isObj(e.patch)) return null;
    const receipts = mapById(s.receipts, e.id, (r) => ({ ...r, ...e.patch }));
    return receipts === s.receipts ? null : { receipts };
  },

  'question.asked'(s, e) {
    const q = e.question;
    if (!isObj(q) || q.id == null) return null;
    return { questions: setEntry(s.questions, q.id, { options: [], ...q, status: 'pending', answer: null }) };
  },

  'question.answered'(s, e) {
    const q = s.questions.byId[e.id];
    if (!q) return null;
    const answer = { optionId: e.optionId ?? null, text: e.text ?? null };
    return { questions: setEntry(s.questions, q.id, { ...q, status: 'answered', answer }) };
  },

  'budget.updated'(s, e) {
    return { budget: { spent: e.spent ?? { ms: 0, cost: 0 }, limit: e.limit ?? {}, currency: e.currency ?? s.budget?.currency ?? null } };
  },

  'surface.shown'(s, e) {
    const sf = e.surface;
    if (!isObj(sf)) return null;
    const exists = sf.id != null && s.surfaces.some((x) => x.id === sf.id);
    return { surfaces: exists ? mapById(s.surfaces, sf.id, () => sf) : [...s.surfaces, sf] };
  },

  'run.paused'(s, e) {
    return { paused: true, pauseReason: e.reason ?? null };
  },

  'run.resumed'() {
    return { paused: false, pauseReason: null };
  },

  'run.stopped'(s, e) {
    return {
      status: 'stopped',
      paused: false,
      stopped: { reason: e.reason ?? null, partial: e.partial ?? null },
      endedAt: e.ts ?? null,
      currentStepId: null,
      ...closeOpenWork(s, 'stopped'),
    };
  },

  'run.finished'(s, e) {
    return { status: 'finished', paused: false, summary: e.summary ?? null, endedAt: e.ts ?? null, currentStepId: null };
  },

  'run.failed'(s, e) {
    return {
      status: 'failed',
      paused: false,
      error: e.error ?? 'Unknown error',
      failure: { done: e.done ?? [], notDone: e.notDone ?? [] },
      endedAt: e.ts ?? null,
      currentStepId: null,
      ...closeOpenWork(s, 'failed'),
    };
  },
};

// When a run ends early nothing may be left looking alive: open steps are skipped,
// pending approvals and questions are closed, streaming text is cut.
function closeOpenWork(s, messageStatus) {
  const patch = {};
  if (s.steps.some((st) => st.status === 'running' || st.status === 'waiting' || st.status === 'pending')) {
    patch.steps = s.steps.map((st) => (st.status === 'running' || st.status === 'waiting' || st.status === 'pending' ? { ...st, status: 'skipped' } : st));
  }
  if (s.messages.some((m) => m.status === 'streaming')) {
    patch.messages = s.messages.map((m) => (m.status === 'streaming' ? { ...m, status: messageStatus } : m));
  }
  if (pendingIn(s.approvals)) {
    const byId = { ...s.approvals.byId };
    for (const id of s.approvals.order) if (byId[id].status === 'pending') byId[id] = { ...byId[id], status: 'cancelled' };
    patch.approvals = { byId, order: s.approvals.order };
  }
  if (pendingIn(s.questions)) {
    const byId = { ...s.questions.byId };
    for (const id of s.questions.order) if (byId[id].status === 'pending') byId[id] = { ...byId[id], status: 'closed' };
    patch.questions = { byId, order: s.questions.order };
  }
  return patch;
}

/**
 * Pure reducer. Never throws, never mutates. Every event is kept in `state.log` (capped at
 * `state.logCap`); unknown, malformed and other-run events are logged with `ignored: <reason>`
 * and change nothing else.
 */
export function reduce(state, event) {
  const s = state || initialState();
  if (!isObj(event) || typeof event.type !== 'string') return record(s, event, 'malformed');
  const handler = Object.prototype.hasOwnProperty.call(HANDLERS, event.type) ? HANDLERS[event.type] : null;
  if (!handler) return record(s, event, 'unknown-type');
  if (event.type !== 'run.started' && s.runId != null && event.runId != null && event.runId !== s.runId) {
    return record(s, event, 'other-run');
  }
  let patch;
  try {
    patch = handler(s, event);
  } catch {
    patch = null;
  }
  if (!patch) return record(s, event, 'no-effect');
  const base = event.type === 'run.started' ? patch : { ...s, ...patch };
  if (base.runId == null && event.runId != null) base.runId = event.runId;
  const next = record(event.type === 'run.started' ? { ...base, log: s.log, seq: s.seq, logDropped: s.logDropped, ignored: s.ignored } : base, event);
  next.status = liveStatus(next);
  return next;
}

/** Reduce the first `upTo` events (default all) from scratch: the time-travel primitive. */
export function replay(events, upTo = events.length, options) {
  let s = initialState(options);
  const n = Math.max(0, Math.min(upTo, events.length));
  for (let i = 0; i < n; i++) s = reduce(s, events[i]);
  return s;
}

/**
 * createRunStore() -> { getState(), dispatch(event), subscribe(fn), reset() }
 * `subscribe(fn)` calls fn(state, event) after every dispatch and returns an unsubscribe function.
 * `dispatch` is bound, so it can be passed directly: `agent.on(store.dispatch)`.
 */
export function createRunStore(options = {}) {
  let state = initialState(options);
  const subs = new Set();
  const notify = (event) => {
    for (const fn of [...subs]) {
      try { fn(state, event); } catch (err) { console.error('[agent-ux] run-store subscriber failed', err); }
    }
  };
  return {
    getState: () => state,
    dispatch(event) {
      state = reduce(state, event);
      notify(event);
      return state;
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    reset() {
      state = initialState(options);
      notify(null);
    },
  };
}

/* ---------- selectors ---------- */

/** The oldest approval still waiting for the user, or null. */
export function selectPendingApproval(state) {
  for (const id of state.approvals.order) {
    const a = state.approvals.byId[id];
    if (a.status === 'pending') return a;
  }
  return null;
}

/** The oldest unanswered question, or null. */
export function selectPendingQuestion(state) {
  for (const id of state.questions.order) {
    const q = state.questions.byId[id];
    if (q.status === 'pending') return q;
  }
  return null;
}

/** The step being executed right now, or null. */
export function selectCurrentStep(state) {
  if (state.currentStepId == null) return null;
  return state.steps.find((st) => st.id === state.currentStepId) || null;
}

/** { total, done, failed, skipped, running, waiting, pending, settled, ratio } with ratio in 0..1. */
export function selectProgress(state) {
  const p = { total: state.steps.length, done: 0, failed: 0, skipped: 0, running: 0, waiting: 0, pending: 0 };
  for (const st of state.steps) if (st.status in p) p[st.status]++;
  p.settled = p.done + p.failed + p.skipped;
  p.ratio = p.total ? p.settled / p.total : 0;
  return p;
}

/**
 * What the run is blocked on, if it is blocked on the user:
 * { kind: 'approval', approval } | { kind: 'question', question } | { kind: 'plan', plan } | null
 */
export function selectNeedsUser(state) {
  if (TERMINAL.has(state.status) || state.status === 'idle') return null;
  const approval = selectPendingApproval(state);
  if (approval) return { kind: 'approval', approval };
  const question = selectPendingQuestion(state);
  if (question) return { kind: 'question', question };
  if (state.plan && state.planAwaiting) return { kind: 'plan', plan: state.plan };
  return null;
}

/** Events only, oldest first (what `replay` takes). */
export const selectEvents = (state) => state.log.map((entry) => entry.event);
