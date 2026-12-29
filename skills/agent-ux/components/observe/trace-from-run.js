// Turn a kit run event log (CONVENTIONS.md, "Run events") into the trace shape <vg-trace> draws.
// DOM-free. The log has no model-call events, so model spans come from text.delta … text.done only;
// what it does have, and a server trace does not, is every moment the run stood still for a person:
// plan approval, action approval, a question, a pause. Those become `wait` spans.
//
//   traceFromRun(events) -> { id, startedAt, goal, spans: [{ id, parentId, kind, name, label, tier?,
//                             startMs, endMs, status, cost?, error?, attrs? }] }
//
// Span status: 'ok' | 'failed' | 'retried' (failed, then run again) | 'cancelled' | 'skipped' | 'stopped' | 'running'

const STEP_STATUS = { done: 'ok', failed: 'failed', skipped: 'skipped' };

export function traceFromRun(events, { runId } = {}) {
  const all = (events || []).filter((e) => e && e.type);
  const id = runId ?? all.find((e) => e.runId != null)?.runId ?? 'run';
  const log = all
    .filter((e) => e.runId == null || e.runId === id)
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.ts ?? 0) - (b.e.ts ?? 0) || a.i - b.i)
    .map((x) => x.e);
  if (!log.length) return { id, startedAt: 0, goal: '', spans: [] };

  const t0 = log[0].ts ?? 0;
  const at = (e) => (e.ts ?? t0) - t0;
  const spans = [];
  const root = { id: 'run', parentId: null, kind: 'run', name: 'run', label: 'Run', startMs: 0, endMs: null, status: 'running', attrs: {} };
  spans.push(root);

  const meta = new Map(); // stepId -> plan step
  const stepSpan = new Map(); // stepId -> current step span
  const toolSpan = new Map(); // stepId -> open tool span
  const attempts = new Map(); // stepId -> count
  const waits = new Map(); // key -> open wait span
  const models = new Map(); // messageId -> open model span
  let openStep = null; // id of the step currently executing or waiting
  let planWait = null;
  let pauseWait = null;
  let ended = false;

  const learnPlan = (plan) => {
    for (const s of plan?.steps || []) meta.set(s.id, { ...meta.get(s.id), ...s });
  };
  const parentNow = () => (openStep && stepSpan.get(openStep) && stepSpan.get(openStep).endMs == null ? stepSpan.get(openStep).id : 'run');
  const openStepSpan = (stepId, t, extra = {}) => {
    const m = meta.get(stepId) || {};
    const n = (attempts.get(stepId) || 0) + 1;
    attempts.set(stepId, n);
    const prev = stepSpan.get(stepId);
    if (prev && n > 1 && prev.status === 'failed') {
      prev.status = 'retried';
      for (const s of spans) if (s.parentId === prev.id && s.kind === 'tool' && s.status === 'failed') s.status = 'retried';
    }
    const span = {
      id: n > 1 ? `step-${stepId}-${n}` : `step-${stepId}`, parentId: 'run', kind: 'step',
      name: extra.tool || m.tool || stepId, label: m.label || extra.label || String(stepId),
      ...(m.tier || extra.tier ? { tier: m.tier || extra.tier } : {}),
      startMs: t, endMs: null, status: 'running',
      attrs: { stepId, ...(n > 1 ? { attempt: n, retryOf: prev?.id } : {}), ...(m.reason ? { reason: m.reason } : {}), ...(m.targets ? { targets: m.targets } : {}) },
    };
    spans.push(span);
    stepSpan.set(stepId, span);
    openStep = stepId;
    return span;
  };
  const openWait = (key, t, parentId, label, attrs) => {
    const span = { id: `wait-${key}`, parentId, kind: 'wait', name: attrs.reason, label, startMs: t, endMs: null, status: 'running', attrs };
    spans.push(span);
    waits.set(key, span);
    return span;
  };
  const close = (span, t, status) => {
    if (!span || span.endMs != null) return;
    span.endMs = Math.max(span.startMs, t);
    span.status = status;
  };

  for (const e of log) {
    const t = at(e);
    switch (e.type) {
      case 'run.started':
        root.label = e.goal || root.label;
        if (e.autonomy) root.attrs.autonomy = e.autonomy;
        break;

      case 'plan.proposed':
        learnPlan(e.plan);
        planWait = { t, planId: e.plan?.id };
        break;
      case 'plan.decided':
        if (planWait) {
          const w = openWait('plan', planWait.t, 'run', 'Waiting for you: approve the plan', { reason: 'plan', decision: e.decision });
          close(w, t, 'ok');
          planWait = null;
        }
        if (e.plan) learnPlan(e.plan);
        break;

      case 'step.started': {
        const cur = stepSpan.get(e.stepId);
        const step = cur && cur.endMs == null ? cur : openStepSpan(e.stepId, t, { tool: e.tool });
        openStep = e.stepId;
        if (e.tool && (!step.name || step.name === e.stepId)) step.name = e.tool;
        const args = e.args ?? meta.get(e.stepId)?.args;
        const tool = {
          id: `${step.id}-call`, parentId: step.id, kind: 'tool', name: step.name, label: step.label,
          ...(step.tier ? { tier: step.tier } : {}),
          startMs: t, endMs: null, status: 'running', attrs: { ...(args !== undefined ? { args } : {}) },
        };
        spans.push(tool);
        toolSpan.set(e.stepId, tool);
        break;
      }
      case 'step.finished': {
        const status = STEP_STATUS[e.status] || 'ok';
        let step = stepSpan.get(e.stepId);
        if (!step || step.endMs != null) step = openStepSpan(e.stepId, t); // finished without ever starting: skipped
        const tool = toolSpan.get(e.stepId);
        if (tool && tool.endMs == null) {
          close(tool, t, status);
          if (e.result !== undefined) tool.attrs.result = e.result;
          if (e.error) tool.error = typeof e.error === 'string' ? e.error : e.error.message || JSON.stringify(e.error);
        }
        toolSpan.delete(e.stepId);
        close(step, t, status === 'skipped' && step.attrs.cancelled ? 'cancelled' : status);
        if (e.error) step.error = typeof e.error === 'string' ? e.error : e.error.message || JSON.stringify(e.error);
        if (e.reason) step.attrs.skipReason = e.reason;
        if (openStep === e.stepId) openStep = null;
        break;
      }

      case 'approval.requested': {
        const a = e.approval || {};
        let stepId = a.stepId ?? (openStep && stepSpan.get(openStep)?.endMs == null ? openStep : null);
        if (stepId == null) stepId = [...meta.values()].find((s) => s.tool === a.tool && !stepSpan.has(s.id))?.id ?? null;
        let parentId = 'run';
        if (stepId != null) {
          const cur = stepSpan.get(stepId);
          parentId = (cur && cur.endMs == null ? cur : openStepSpan(stepId, t, { tool: a.tool, tier: a.tier, label: a.title })).id;
        }
        openWait(`approval-${a.id}`, t, parentId, `Waiting for you: ${a.title || 'approve this action'}`, {
          reason: 'approval', approvalId: a.id, ...(a.tool ? { tool: a.tool } : {}), ...(a.args !== undefined ? { args: a.args } : {}), stepId,
        });
        break;
      }
      case 'approval.resolved': {
        const w = waits.get(`approval-${e.id}`);
        if (!w) break;
        const refused = e.decision === 'cancel' || e.decision === 'expired';
        close(w, t, refused ? 'cancelled' : 'ok');
        w.attrs.decision = e.decision;
        if (e.decision === 'edit' && e.args !== undefined) w.attrs.argsAfter = e.args;
        const step = w.attrs.stepId != null ? stepSpan.get(w.attrs.stepId) : null;
        if (step && refused) step.attrs.cancelled = e.decision;
        if (step && e.decision === 'edit') step.attrs.edited = true;
        waits.delete(`approval-${e.id}`);
        break;
      }

      case 'question.asked': {
        const q = e.question || {};
        openWait(`question-${q.id}`, t, parentNow(), `Waiting for you: ${q.prompt || 'answer a question'}`, {
          reason: 'question', prompt: q.prompt, ...(q.options ? { options: q.options.map((o) => o.label) } : {}), _options: q.options || [],
        });
        break;
      }
      case 'question.answered': {
        const w = waits.get(`question-${e.id}`);
        if (!w) break;
        close(w, t, 'ok');
        const opt = w.attrs._options.find((o) => o.id === e.optionId);
        w.attrs.answer = e.text ?? opt?.label ?? e.optionId ?? '';
        delete w.attrs._options;
        waits.delete(`question-${e.id}`);
        break;
      }

      case 'run.paused':
        if (!pauseWait) pauseWait = openWait(`pause-${t}`, t, 'run', 'Paused by you', { reason: 'paused' });
        break;
      case 'run.resumed':
        close(pauseWait, t, 'ok');
        pauseWait = null;
        break;

      case 'text.delta': {
        let m = models.get(e.messageId);
        if (!m) {
          m = { id: `model-${e.messageId}`, parentId: parentNow(), kind: 'model', name: 'text', label: 'Writing a message', startMs: t, endMs: null, status: 'running', attrs: { messageId: e.messageId, chars: 0 } };
          spans.push(m);
          models.set(e.messageId, m);
        }
        m.attrs.chars += String(e.delta ?? '').length;
        m._last = t;
        break;
      }
      case 'text.done': {
        const m = models.get(e.messageId);
        close(m, t, 'ok');
        models.delete(e.messageId);
        break;
      }

      case 'receipt.created': {
        const r = e.receipt || {};
        const step = r.stepId != null ? stepSpan.get(r.stepId) : null;
        if (step) step.attrs.receiptId = r.id;
        break;
      }
      case 'budget.updated':
        if (e.spent?.cost != null) root.cost = e.spent.cost;
        if (e.currency) root.attrs.currency = e.currency;
        break;

      case 'run.finished':
        close(root, t, 'ok');
        if (e.summary) root.attrs.summary = e.summary;
        ended = true;
        break;
      case 'run.stopped':
        close(root, t, 'stopped');
        if (e.reason) root.attrs.reason = e.reason;
        ended = true;
        break;
      case 'run.failed':
        close(root, t, 'failed');
        root.error = typeof e.error === 'string' ? e.error : e.error?.message || 'The run failed';
        ended = true;
        break;
      default:
        break;
    }
  }

  // Whatever is still open ends where the log ends: stopped with the run, or still running.
  const last = at(log[log.length - 1]);
  if (planWait) openWait('plan', planWait.t, 'run', 'Waiting for you: approve the plan', { reason: 'plan' });
  const leftover = ended ? (root.status === 'ok' ? 'ok' : 'stopped') : 'running';
  for (const s of spans) {
    if (s.endMs == null) {
      s.endMs = Math.max(s.startMs, s.kind === 'run' ? last : Math.min(last, root.endMs ?? last));
      s.status = s.kind === 'run' ? s.status : leftover;
    }
    delete s._last;
    if (s.attrs && '_options' in s.attrs) delete s.attrs._options;
    if (s.attrs && !Object.keys(s.attrs).length) delete s.attrs;
  }
  return { id, startedAt: t0, goal: root.label, spans };
}
