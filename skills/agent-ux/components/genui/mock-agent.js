// Mock agent: a scripted, in-memory "agent backend" that behaves like a real server.
// It emits kit run events with realistic timing and ENFORCES approvals on its own side:
// a costly step cannot execute until this module receives the one-time token it issued.
// The token never appears in an event; trusted host code gets `agent.approve()` instead.
// DOM-free. Timers are injectable (`clock`) so tests run instantly: see createFakeClock().

const realClock = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (id) => clearTimeout(id),
};

/** Deterministic clock for tests: `advance(ms)` fires due timers in order, moving `now()` with them. */
export function createFakeClock(start = 0) {
  let now = start;
  let seq = 0;
  const timers = new Map();
  const earliest = (limit) => {
    let pick = null;
    for (const t of timers.values()) {
      if (t.at > limit) continue;
      if (!pick || t.at < pick.at || (t.at === pick.at && t.id < pick.id)) pick = t;
    }
    return pick;
  };
  return {
    now: () => now,
    setTimeout(fn, ms = 0) {
      const id = ++seq;
      timers.set(id, { id, at: now + Math.max(0, Number(ms) || 0), fn });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    /** Move time forward by `ms`, running every timer that falls due (including ones they schedule). */
    advance(ms = 0) {
      const end = now + ms;
      for (let guard = 0; guard < 100000; guard++) {
        const t = earliest(end);
        if (!t) break;
        timers.delete(t.id);
        now = Math.max(now, t.at);
        t.fn();
      }
      now = end;
    },
    /** Run timers until none are left (bounded). Note: this also lets approvals expire. */
    runAll(max = 100000) {
      for (let i = 0; i < max && timers.size; i++) {
        const t = earliest(Infinity);
        timers.delete(t.id);
        now = Math.max(now, t.at);
        t.fn();
      }
    },
    get pending() { return timers.size; },
  };
}

/* ---------- script ---------- */

const TIERS = ['read', 'write', 'costly'];
export const AUTONOMY = ['watch', 'propose', 'approve', 'alone'];
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/**
 * Normalise a script (an array of entries, or { steps, ...options }) and fail loudly on mistakes.
 * See genui/README.md, "Script format".
 */
export function normalizeScript(script) {
  const src = Array.isArray(script) ? { steps: script } : script || {};
  if (!Array.isArray(src.steps)) throw new TypeError('mock-agent: script.steps must be an array');
  const entries = [];
  const ids = new Set();
  let sn = 0;
  let qn = 0;
  const addQuestion = (q) => {
    const id = q.id || `q${++qn}`;
    if (ids.has(id)) throw new TypeError(`mock-agent: duplicate id "${id}"`);
    ids.add(id);
    if (!Array.isArray(q.options) || !q.options.length) throw new TypeError(`mock-agent: question "${id}" needs options`);
    entries.push({ kind: 'question', id, prompt: String(q.prompt || ''), options: q.options.map((o) => ({ ...o })), allowOther: !!q.allowOther });
  };
  for (const raw of src.steps) {
    if (!raw || typeof raw !== 'object') throw new TypeError('mock-agent: every script entry must be an object');
    if (raw.question) addQuestion(raw.question);
    if (!raw.tool && raw.question) continue;
    const id = raw.id || `s${++sn}`;
    if (ids.has(id)) throw new TypeError(`mock-agent: duplicate id "${id}"`);
    ids.add(id);
    const tier = raw.tier || 'read';
    if (!TIERS.includes(tier)) throw new TypeError(`mock-agent: step "${id}" has unknown tier "${tier}"`);
    if (!raw.label || !raw.tool) throw new TypeError(`mock-agent: step "${id}" needs a label and a tool`);
    entries.push({ ...raw, kind: 'step', id, tier, durationMs: raw.durationMs ?? 600, onCancel: raw.onCancel || 'continue' });
  }
  return {
    agent: src.agent || 'Agent',
    planMs: src.planMs ?? 400,
    chunkMs: src.chunkMs ?? 40,
    chunkWords: src.chunkWords ?? 3,
    approvalExpiryMs: src.approvalExpiryMs ?? 60000,
    recheckExpiryAtStart: src.recheckExpiryAtStart === true,
    estimate: src.estimate || null,
    budget: src.budget || null,
    preApproved: Array.isArray(src.preApproved) ? src.preApproved : [],
    summary: src.summary || '',
    entries,
  };
}

function lookup(scope, path) {
  let v = scope;
  for (const key of path.split('.')) {
    if (v == null || typeof v !== 'object' || !Object.prototype.hasOwnProperty.call(v, key)) return undefined;
    v = v[key];
  }
  return v;
}

/** "Refunded {amount} € to {customer}" -> filled from scope; unknown placeholders are left as written. */
export function fillTemplate(value, scope) {
  if (typeof value === 'string') {
    return value.replace(/\{([A-Za-z_][\w.-]*)\}/g, (m, path) => {
      const v = lookup(scope, path);
      return v === undefined || v === null || typeof v === 'object' ? m : String(v);
    });
  }
  if (Array.isArray(value)) return value.map((v) => fillTemplate(v, scope));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = fillTemplate(v, scope);
    return out;
  }
  return value;
}

function makeToken() {
  const bytes = new Uint8Array(18);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Constant-time-ish comparison, so a wrong token costs the same whatever it shares with the real one.
function sameToken(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const ok = (extra) => ({ ok: true, ...extra });
const no = (reason) => ({ ok: false, reason });
const ENDED = new Set(['idle', 'stopped', 'finished', 'failed']);

/**
 * createMockAgent({ script, autonomy, speed, clock }) ->
 *   { start(goal), on(fn), send(command), pause(), resume(), stop(reason), undo(receiptId),
 *     approve(id, decision, args), untrusted(), state }
 *
 * Every method returns { ok: true, ... } or { ok: false, reason }.
 * `approve` is the capability: give it only to code that speaks for the user. Hand `untrusted()`
 * ({ on, send, state }) to anything else; without the token, its `approval.resolve` is rejected.
 */
export function createMockAgent({ script, autonomy = 'approve', speed = 1, clock = realClock } = {}) {
  if (!AUTONOMY.includes(autonomy)) throw new TypeError(`mock-agent: unknown autonomy "${autonomy}"`);
  const cfg = normalizeScript(script);
  const rate = speed > 0 ? speed : 1;
  const listeners = new Set();
  let runs = 0;
  let run = null;

  const active = () => !!run && !ENDED.has(run.status);

  function emit(type, payload = {}) {
    const event = { type, runId: run.id, ts: clock.now(), ...payload };
    for (const fn of [...listeners]) {
      try { fn(event); } catch (err) { console.error('[agent-ux] mock-agent listener failed', err); }
    }
    return event;
  }

  /* ----- timeline: one pending continuation at a time, which pause() can hold ----- */

  function schedule(ms, fn) {
    const r = run;
    const id = clock.setTimeout(() => {
      if (run !== r || r.timer?.id !== id) return;
      r.timer = null;
      if (active()) fn();
    }, ms);
    r.timer = { id, due: clock.now() + ms, fn };
  }
  function wait(ms, fn) {
    const d = Math.max(0, ms / rate);
    if (run.paused) run.held = { remaining: d, fn };
    else schedule(d, fn);
  }
  // Continue now, unless the user paused: then the continuation is held until resume().
  function next(fn) {
    if (run.paused) run.held = { remaining: 0, fn };
    else fn();
  }
  function clearTimeline() {
    if (run.timer) clock.clearTimeout(run.timer.id);
    run.timer = null;
    run.held = null;
  }

  /* ----- run lifecycle ----- */

  function start(goal = '') {
    if (active()) return no('already-running');
    const steps = {};
    for (const e of cfg.entries) if (e.kind === 'step') steps[e.id] = { status: 'pending', args: clone(e.args) ?? {}, result: undefined };
    run = {
      id: `run-${++runs}`, goal: String(goal), status: 'planning', paused: false,
      entries: cfg.entries, idx: 0, steps, skip: new Set(),
      timer: null, held: null,
      approvals: new Map(), approvalSeq: 0,
      question: null, questionSeq: 0, answers: {},
      receipts: new Map(), receiptSeq: 0, messageSeq: 0,
      spent: { ms: 0, cost: 0 },
      limit: cfg.budget ? { ...cfg.budget.limit } : null,
    };
    emit('run.started', { goal: run.goal, autonomy });
    if (run.limit) emitBudget();
    wait(cfg.planMs, propose);
    return ok({ runId: run.id });
  }

  const planStep = (e) => {
    const st = { id: e.id, label: e.label, tool: e.tool, tier: e.tier, status: 'pending' };
    if (e.targets) st.targets = [...e.targets];
    if (e.args) st.args = clone(e.args);
    if (e.reason) st.reason = e.reason;
    return st;
  };

  function currentPlan(entries = run.entries) {
    const plan = { id: `${run.id}-plan`, goal: run.goal, steps: entries.filter((e) => e.kind === 'step').map(planStep) };
    if (cfg.estimate) plan.estimate = { ...cfg.estimate };
    return plan;
  }

  function propose() {
    const awaits = autonomy === 'propose';
    emit('plan.proposed', { plan: currentPlan(), awaitsDecision: awaits });
    if (autonomy === 'watch') {
      // Watch never acts: the plan is the whole output.
      run.status = 'finished';
      emit('run.finished', { summary: 'Plan only. In watch mode the agent does not act.', planOnly: true });
      return;
    }
    if (awaits) { run.status = 'awaiting-plan'; return; }
    run.status = 'running';
    next(advance);
  }

  function decidePlan({ planId, decision, plan }) {
    if (!active() || run.status !== 'awaiting-plan') return no('not-awaiting-plan');
    if (planId != null && planId !== `${run.id}-plan`) return no('unknown-plan');
    if (decision === 'manual') {
      emit('plan.decided', { planId: `${run.id}-plan`, decision });
      halt('manual');
      return ok();
    }
    if (decision !== 'go' && decision !== 'edit') return no('bad-decision');
    let decided;
    if (decision === 'edit') {
      // The user may drop or reorder steps; they cannot invent one or change what a step does.
      const wanted = plan?.steps;
      if (!Array.isArray(wanted) || !wanted.length) return no('invalid-plan');
      const byId = new Map(run.entries.filter((e) => e.kind === 'step').map((e) => [e.id, e]));
      const kept = [];
      for (const st of wanted) {
        const e = byId.get(st?.id);
        if (!e || kept.includes(e)) return no('unknown-step');
        kept.push(e);
      }
      // Questions stay in front of the first kept step that followed them in the script.
      const entries = [];
      const pendingQs = run.entries.filter((e) => e.kind === 'question');
      for (const e of kept) {
        const at = run.entries.indexOf(e);
        while (pendingQs.length && run.entries.indexOf(pendingQs[0]) < at) entries.push(pendingQs.shift());
        entries.push(e);
      }
      run.entries = entries;
      for (const id of Object.keys(run.steps)) if (!kept.some((e) => e.id === id)) delete run.steps[id];
      decided = currentPlan();
    }
    emit('plan.decided', { planId: `${run.id}-plan`, decision, ...(decided ? { plan: decided } : {}) });
    run.status = 'running';
    next(advance);
    return ok();
  }

  /* ----- stepping through the script ----- */

  function scope(e) {
    const s = { answers: {} };
    for (const [id, st] of Object.entries(run.steps)) s[id] = { ...st.args, result: st.result };
    for (const [id, a] of Object.entries(run.answers)) s.answers[id] = a.label ?? a.text ?? a.optionId;
    if (e) Object.assign(s, run.steps[e.id].args);
    return s;
  }

  function needsApproval(e) {
    if (e.tier !== 'costly') return false;
    // Running alone still stops at a costly step, unless the script pre-approved that task type.
    return !(autonomy === 'alone' && cfg.preApproved.includes(e.taskType ?? e.tool));
  }

  function advance() {
    if (run.idx >= run.entries.length) return conclude();
    const e = run.entries[run.idx];
    if (e.kind === 'question') return ask(e);
    const blocked = (e.requires || []).find((id) => run.steps[id]?.status !== 'done');
    if (run.skip.has(e.id) || blocked) {
      return skipStep(e, blocked ? `Skipped because "${labelOf(blocked)}" did not run` : 'Skipped after your answer');
    }
    // Args may quote earlier steps ("{refund.amount}"): fill them in now that those steps are settled.
    run.steps[e.id].args = fillTemplate(run.steps[e.id].args, scope());
    if (needsApproval(e)) return requestApproval(e);
    execute(e);
  }

  const labelOf = (id) => run.entries.find((x) => x.id === id)?.label || id;

  function skipStep(e, reason) {
    run.steps[e.id].status = 'skipped';
    emit('step.finished', { stepId: e.id, status: 'skipped', reason });
    run.idx++;
    next(advance);
  }

  function execute(e) {
    run.status = 'running';
    run.steps[e.id].status = 'running';
    emit('step.started', { stepId: e.id, tool: e.tool, args: clone(run.steps[e.id].args) });
    wait(e.durationMs, () => finishStep(e));
  }

  function finishStep(e) {
    const live = run.steps[e.id];
    run.spent = { ms: run.spent.ms + e.durationMs, cost: round2(run.spent.cost + (e.cost || 0)) };
    if (e.fail) {
      const error = fillTemplate(e.fail.error || 'The tool returned an error', scope(e));
      live.status = 'failed';
      emit('step.finished', { stepId: e.id, status: 'failed', error, durationMs: e.durationMs });
      if (run.limit) emitBudget();
      if (e.fail.fatal === false) {
        run.idx++;
        return next(advance);
      }
      clearTimeline();
      voidApprovals();
      run.status = 'failed';
      emit('run.failed', {
        error,
        done: stepsWhere((s) => s.status === 'done').map(labelOf),
        notDone: stepsWhere((s) => s.status !== 'done').map(labelOf),
      });
      return;
    }
    live.result = fillTemplate(clone(e.result), scope(e));
    live.status = 'done';
    emit('step.finished', { stepId: e.id, status: 'done', ...(live.result !== undefined ? { result: live.result } : {}), durationMs: e.durationMs });
    if (e.receipt) leaveReceipt(e);
    if (run.limit) emitBudget();
    if (e.surface) emit('surface.shown', { surface: clone(e.surface) });
    const after = () => {
      run.idx++;
      budgetGate(advance);
    };
    if (e.text) stream(fillTemplate(e.text, scope(e)), after);
    else after();
  }

  const stepsWhere = (fn) => Object.keys(run.steps).filter((id) => fn(run.steps[id]));
  const round2 = (n) => Math.round(n * 100) / 100;

  function leaveReceipt(e) {
    const spec = fillTemplate(e.receipt, scope(e));
    const at = clock.now();
    const receipt = {
      id: `${run.id}-rc${++run.receiptSeq}`,
      action: spec.action || e.label,
      target: spec.target || (e.targets || []).join(', '),
      tier: e.tier,
      status: 'done',
      at,
      agent: cfg.agent,
      stepId: e.id,
    };
    if (spec.href) receipt.href = spec.href;
    if (spec.undoMs > 0) receipt.undoUntil = at + spec.undoMs;
    else if (spec.noUndoReason) receipt.noUndoReason = spec.noUndoReason;
    run.receipts.set(receipt.id, { ...receipt });
    emit('receipt.created', { receipt });
  }

  function stream(text, done) {
    const words = String(text).match(/\S+\s*/g) || [];
    const chunks = [];
    for (let i = 0; i < words.length; i += cfg.chunkWords) chunks.push(words.slice(i, i + cfg.chunkWords).join(''));
    const messageId = `${run.id}-m${++run.messageSeq}`;
    let i = 0;
    const tick = () => {
      emit('text.delta', { messageId, delta: chunks[i++] });
      if (i < chunks.length) return wait(cfg.chunkMs, tick);
      emit('text.done', { messageId });
      next(done);
    };
    if (!chunks.length) return next(done);
    wait(cfg.chunkMs, tick);
  }

  function conclude() {
    // A summary is a template string, or a function of what actually happened.
    const text = typeof cfg.summary === 'function'
      ? String(cfg.summary({ steps: clone(run.steps), answers: clone(run.answers) }) || '')
      : fillTemplate(cfg.summary, scope());
    const end = () => {
      run.status = 'finished';
      emit('run.finished', { summary: text || summarise() });
    };
    if (text) stream(text, end);
    else end();
  }

  function summarise() {
    const done = stepsWhere((s) => s.status === 'done').length;
    const total = Object.keys(run.steps).length;
    return `${done} of ${total} steps done.`;
  }

  /* ----- approvals: enforced here, on the "server" ----- */

  function requestApproval(e) {
    const id = `${run.id}-ap${++run.approvalSeq}`;
    const spec = e.approval || {};
    const expiresAt = clock.now() + (spec.expiresInMs ?? cfg.approvalExpiryMs);
    const rec = {
      id, entry: e, token: makeToken(), used: false, status: 'pending', expiresAt,
      fields: (spec.fields || []).map((f) => ({ ...f })),
      timer: null,
    };
    // Expiry is wall-clock: it is not scaled by `speed` and not held by pause().
    rec.timer = clock.setTimeout(() => expire(rec), expiresAt - clock.now());
    run.approvals.set(id, rec);
    run.steps[e.id].status = 'waiting';
    run.status = 'awaiting-approval';
    const approval = {
      id, stepId: e.id,
      title: fillTemplate(spec.title || e.label, scope(e)),
      tier: e.tier, tool: e.tool,
      args: clone(run.steps[e.id].args),
      expiresAt, status: 'pending',
    };
    if (rec.fields.length) approval.fields = rec.fields.map((f) => ({ ...f }));
    if (e.targets) approval.targets = [...e.targets];
    emit('approval.requested', { approval }); // note: no token in here
  }

  function expire(rec) {
    if (!active() || rec.status !== 'pending') return;
    rec.status = 'expired';
    emit('approval.resolved', { id: rec.id, decision: 'expired' });
    declined(rec.entry, 'expired');
  }

  function declined(e, why) {
    run.steps[e.id].status = 'skipped';
    emit('step.finished', { stepId: e.id, status: 'skipped', reason: why === 'expired' ? 'The approval request expired' : 'You cancelled this action' });
    if (e.onCancel === 'stop') return halt(`approval-${why}`);
    run.status = 'running';
    run.idx++;
    next(advance);
  }

  function checkEdit(rec, args) {
    if (!args || typeof args !== 'object' || Array.isArray(args)) return 'invalid-args';
    for (const [name, value] of Object.entries(args)) {
      const field = rec.fields.find((f) => f.name === name);
      if (!field) return 'field-not-editable';
      if (field.type === 'number') {
        if (typeof value !== 'number' || !Number.isFinite(value)) return 'invalid-args';
        if (field.min != null && value < field.min) return 'invalid-args';
        if (field.max != null && value > field.max) return 'invalid-args';
      } else if (field.type === 'select') {
        const allowed = (field.options || []).map((o) => (o && typeof o === 'object' ? o.value : o));
        if (!allowed.includes(value)) return 'invalid-args';
      } else if (typeof value !== 'string') return 'invalid-args';
    }
    return null;
  }

  function resolveApproval({ id, token, decision, args }) {
    if (!run) return no('unknown-approval');
    const rec = run.approvals.get(id);
    if (!rec) return no('unknown-approval');
    if (!sameToken(token, rec.token)) return no('bad-token');
    if (rec.used) return no('token-used');
    if (rec.status === 'expired' || clock.now() >= rec.expiresAt) return no('expired');
    if (rec.status !== 'pending' || !active()) return no('run-ended');
    if (!['approve', 'edit', 'cancel'].includes(decision)) return no('bad-decision');
    const live = run.steps[rec.entry.id];
    let finalArgs;
    if (decision === 'edit') {
      const problem = checkEdit(rec, args);
      if (problem) return no(problem);
      finalArgs = { ...live.args, ...clone(args) };
    }
    // From here the token is spent, whatever happens next.
    rec.used = true;
    rec.status = decision;
    clock.clearTimeout(rec.timer);
    if (decision === 'cancel') {
      emit('approval.resolved', { id, decision });
      declined(rec.entry, 'cancelled');
      return ok();
    }
    if (finalArgs) live.args = finalArgs;
    emit('approval.resolved', { id, decision, ...(finalArgs ? { args: clone(finalArgs) } : {}) });
    run.status = 'running';
    live.status = 'pending';
    next(() => startApproved(rec));
    return ok();
  }

  // An approved step can start later than the decision: a pause holds it. By default the decision stands,
  // however late the start. With `recheckExpiryAtStart`, an approval that ran out meanwhile is reported
  // as expired and the step asks again: new id, new token, same args (with the person's edits).
  function startApproved(rec) {
    if (cfg.recheckExpiryAtStart && clock.now() >= rec.expiresAt) {
      rec.status = 'expired';
      emit('approval.resolved', { id: rec.id, decision: 'expired' });
      requestApproval(rec.entry);
      return;
    }
    execute(rec.entry);
  }

  function voidApprovals() {
    for (const rec of run.approvals.values()) {
      if (rec.status !== 'pending') continue;
      rec.status = 'void';
      clock.clearTimeout(rec.timer);
    }
  }

  /** The capability: resolves approval `id` with the token only this module knows. */
  function approve(id, decision = 'approve', args) {
    const rec = run?.approvals.get(id);
    if (!rec) return no('unknown-approval');
    return resolveApproval({ id, token: rec.token, decision, args });
  }

  /* ----- questions and budget ----- */

  function ask(e) {
    run.status = 'awaiting-answer';
    run.question = { id: e.id, kind: 'script', entry: e, options: e.options, allowOther: e.allowOther };
    const question = {
      id: e.id,
      prompt: fillTemplate(e.prompt, scope()),
      options: e.options.map(({ id, label, detail }) => (detail ? { id, label, detail } : { id, label })),
    };
    if (e.allowOther) question.allowOther = true;
    emit('question.asked', { question });
  }

  function answer({ id, optionId, text }) {
    const q = run?.question;
    if (!active() || !q || q.id !== id) return no('unknown-question');
    const option = optionId != null ? q.options.find((o) => o.id === optionId) : null;
    const other = typeof text === 'string' && text.trim() ? text.trim() : null;
    if (optionId != null && !option) return no('bad-answer');
    if (!option && !(q.allowOther && other)) return no('bad-answer');
    run.question = null;
    run.answers[id] = { optionId: option?.id ?? null, text: option ? null : other, label: option?.label };
    emit('question.answered', { id, ...(option ? { optionId: option.id } : { text: other }) });
    if (q.kind === 'budget') {
      if (option.id === 'stop') { halt('budget'); return ok(); }
      const raise = cfg.budget.raiseBy || cfg.budget.limit;
      run.limit = {
        ...(run.limit.cost != null ? { cost: round2(run.limit.cost + (raise.cost ?? cfg.budget.limit.cost)) } : {}),
        ...(run.limit.ms != null ? { ms: run.limit.ms + (raise.ms ?? cfg.budget.limit.ms) } : {}),
      };
      emitBudget();
      emit('run.resumed', { reason: 'budget' });
      run.status = 'running';
      next(q.cont);
      return ok();
    }
    if (option?.stop) { halt('answer'); return ok(); }
    for (const sid of option?.skipSteps || []) run.skip.add(sid);
    run.status = 'running';
    run.idx++;
    next(advance);
    return ok();
  }

  function emitBudget() {
    emit('budget.updated', { spent: { ...run.spent }, limit: { ...run.limit }, currency: cfg.budget.currency || 'EUR' });
  }

  function budgetGate(cont) {
    const l = run.limit;
    const over = l && ((l.cost != null && run.spent.cost >= l.cost) || (l.ms != null && run.spent.ms >= l.ms));
    const workLeft = run.entries.slice(run.idx).some((e) => e.kind === 'step');
    if (!over || !workLeft) return next(cont);
    const id = `${run.id}-budget${++run.questionSeq}`;
    run.status = 'awaiting-answer';
    run.question = {
      id, kind: 'budget', cont,
      options: [
        { id: 'continue', label: 'Raise the limit and continue', detail: 'Doubles the allowance for this run' },
        { id: 'stop', label: 'Stop here', detail: 'Keeps what is already done' },
      ],
      allowOther: false,
    };
    emit('run.paused', { reason: 'budget' });
    emit('question.asked', {
      question: { id, prompt: 'This run reached its budget limit. Continue?', options: run.question.options.map((o) => ({ ...o })) },
    });
  }

  /* ----- pause, resume, stop, undo ----- */

  function pause(reason = 'user') {
    if (!active()) return no('not-active');
    if (run.paused) return no('already-paused');
    if (run.timer) {
      clock.clearTimeout(run.timer.id);
      run.held = { remaining: Math.max(0, run.timer.due - clock.now()), fn: run.timer.fn };
      run.timer = null;
    }
    run.paused = true;
    emit('run.paused', { reason });
    return ok();
  }

  function resume() {
    if (!active()) return no('not-active');
    if (!run.paused) return no('not-paused');
    run.paused = false;
    emit('run.resumed', {});
    const held = run.held;
    run.held = null;
    if (held) schedule(held.remaining, held.fn);
    return ok();
  }

  function partial() {
    const kept = [];
    const discarded = [];
    for (const e of run.entries) {
      if (e.kind !== 'step') continue;
      const st = run.steps[e.id];
      if (st.status === 'done') {
        const receipt = [...run.receipts.values()].find((r) => r.stepId === e.id);
        kept.push({ stepId: e.id, label: e.label, ...(receipt ? { receiptId: receipt.id } : {}) });
      } else if (st.status === 'running') discarded.push({ stepId: e.id, label: e.label, why: 'In progress when stopped: nothing was committed' });
      else if (st.status === 'pending' || st.status === 'waiting') discarded.push({ stepId: e.id, label: e.label, why: 'Not started' });
    }
    return { kept, discarded };
  }

  function halt(reason) {
    const p = partial();
    clearTimeline();
    voidApprovals();
    run.question = null;
    run.paused = false;
    for (const st of Object.values(run.steps)) if (st.status === 'running' || st.status === 'pending' || st.status === 'waiting') st.status = 'skipped';
    run.status = 'stopped';
    emit('run.stopped', { reason, partial: p });
  }

  function stop(reason = 'user') {
    if (!active()) return no('not-active');
    halt(reason);
    return ok();
  }

  function undo(receiptId) {
    const r = run?.receipts.get(receiptId);
    if (!r) return no('unknown-receipt');
    if (r.status === 'undone') return no('already-undone');
    if (r.undoUntil == null) return no('not-undoable');
    if (clock.now() > r.undoUntil) return no('undo-expired');
    r.status = 'undone';
    emit('receipt.updated', { id: receiptId, patch: { status: 'undone' } });
    return ok();
  }

  /* ----- the wire: everything a client can ask for ----- */

  function send(command) {
    if (!command || typeof command !== 'object') return no('bad-command');
    switch (command.type) {
      case 'plan.decide': return decidePlan(command);
      case 'approval.resolve': return resolveApproval(command);
      case 'question.answer': return answer(command);
      case 'receipt.undo': return undo(command.id);
      case 'run.pause': return pause();
      case 'run.resume': return resume();
      case 'run.stop': return stop(command.reason);
      default: return no('unknown-command');
    }
  }

  function on(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  const snapshot = () => ({
    runId: run?.id ?? null,
    status: run?.status ?? 'idle',
    paused: !!run?.paused,
    autonomy,
    currentStepId: run ? Object.keys(run.steps).find((id) => run.steps[id].status === 'running') ?? null : null,
    pendingApprovals: run ? [...run.approvals.values()].filter((a) => a.status === 'pending').map((a) => a.id) : [],
    pendingQuestion: run?.question?.id ?? null,
    spent: run ? { ...run.spent } : { ms: 0, cost: 0 },
    limit: run?.limit ? { ...run.limit } : null,
  });

  const agent = {
    start, on, send, pause, resume, stop, undo, approve,
    /** The same agent without the approval capability: safe to hand to less trusted code. */
    untrusted: () => Object.freeze({ on, send, get state() { return snapshot(); } }),
    get state() { return snapshot(); },
  };
  return agent;
}
