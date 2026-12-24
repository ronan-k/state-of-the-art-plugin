// Presence state machine. DOM-free: no imports, safe to load in node.
// It turns the run/voice event stream into one presence state with a plain label, and holds
// each state for a minimum dwell time so the mark never flickers when events arrive in bursts.

/** Every pose the mark can take. */
export const STATES = ['idle', 'listening', 'thinking', 'speaking', 'acting', 'waiting', 'error', 'offline'];

/** Label used when the host gives none. */
export const STATE_LABELS = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Working out the next step',
  speaking: 'Speaking',
  acting: 'Working',
  waiting: 'Waiting for you',
  error: 'Something went wrong',
  offline: 'Offline',
};

const WORKING = ['idle', 'listening', 'thinking', 'speaking', 'acting', 'waiting', 'error', 'offline'];

/** Allowed moves. A state may always refresh its own label. Offline must reconnect (idle) first;
 *  an error is left by a new start (idle, thinking, listening), never straight into speech or action. */
export const TRANSITIONS = {
  idle: WORKING.filter((s) => s !== 'idle'),
  listening: WORKING.filter((s) => s !== 'listening'),
  thinking: WORKING.filter((s) => s !== 'thinking'),
  speaking: WORKING.filter((s) => s !== 'speaking'),
  acting: WORKING.filter((s) => s !== 'acting'),
  waiting: WORKING.filter((s) => s !== 'waiting'),
  error: ['idle', 'thinking', 'listening', 'offline'],
  offline: ['idle'],
};

/** Minimum time (ms) a state stays on screen once shown. */
export const MIN_DWELL = {
  idle: 0,
  listening: 300,
  thinking: 400,
  speaking: 300,
  acting: 400,
  waiting: 600,
  error: 1200,
  offline: 0,
};

/** States that interrupt the dwell of whatever is showing: the user must not wait to learn these. */
export const URGENT = ['waiting', 'error', 'offline'];

export const canTransition = (from, to) => from === to || (TRANSITIONS[from] || []).includes(to);

const clamp01 = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** A fresh presence value. */
export function createPresence(now = 0) {
  return { state: 'idle', label: STATE_LABELS.idle, detail: '', since: now, level: 0, pending: null, ctx: { autonomy: '', goal: '', steps: {} } };
}

/* ---------- labels ---------- */

const VERBS = new Set(
  ('search find look read check get fetch load open list review compare verify validate calculate compute draft write ' +
    'compose send email reply notify message create add update edit change set label tag assign move close cancel refund ' +
    'charge issue apply submit save delete remove archive schedule book call ask summarize summarise analyze analyse ' +
    'prepare plan run test build deploy upload download import export sync merge escalate approve confirm generate ' +
    'translate extract scan query pull post log record wait retry restore resolve process collect gather match flag').split(' ')
);
const ING = { submit: 'submitting', cancel: 'cancelling', label: 'labelling' };

/** "Search order history" -> "Searching order history". Only rewrites a leading verb it knows;
 *  anything else is returned as given. */
export function progressive(label) {
  const s = String(label ?? '').trim();
  const m = s.match(/^([A-Za-z]+)([\s\S]*)$/);
  if (!m) return s;
  const verb = m[1].toLowerCase();
  if (!VERBS.has(verb)) return s;
  let ing;
  if (ING[verb]) ing = ING[verb];
  else if (verb.endsWith('ie')) ing = verb.slice(0, -2) + 'ying';
  else if (verb.endsWith('e') && !/(ee|ye|oe)$/.test(verb)) ing = verb.slice(0, -1) + 'ing';
  else if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(verb)) ing = verb + verb.slice(-1) + 'ing';
  else ing = verb + 'ing';
  const cased = m[1][0] === m[1][0].toUpperCase() ? ing[0].toUpperCase() + ing.slice(1) : ing;
  return cased + m[2];
}

const AUTONOMOUS = ['auto', 'autonomous', 'full'];
const errorText = (e) => (typeof e === 'string' ? e : e && (e.message || e.reason)) || '';

/** Map one event to the presence it asks for: { state, label, detail } or null when the event
 *  does not change presence. `ctx` is the presence context (step labels, autonomy). */
export function describeEvent(event, ctx = {}) {
  if (!event || !event.type) return null;
  const steps = ctx.steps || {};
  const t = (state, label, detail = '') => ({ state, label: label || STATE_LABELS[state], detail });
  switch (event.type) {
    case 'run.started':
      return t('thinking', 'Planning', event.goal || '');
    case 'plan.proposed': {
      const auto = AUTONOMOUS.includes(ctx.autonomy);
      return auto ? t('thinking', 'Starting the plan', event.plan?.goal || '') : t('waiting', 'Waiting for you to review the plan', event.plan?.goal || '');
    }
    case 'plan.decided':
      return event.decision === 'manual' ? t('idle', 'You took over') : t('thinking', 'Starting the plan');
    case 'step.started': {
      const step = event.step || steps[event.stepId] || {};
      const label = event.activity || (event.label || step.label ? progressive(event.label || step.label) : '');
      return t('acting', label, (event.targets || step.targets || []).join(', '));
    }
    case 'step.finished':
      return t('thinking', 'Deciding the next step');
    case 'text.delta':
      return t('speaking', ctx.voice ? 'Speaking' : 'Replying');
    case 'text.done':
      return t('thinking', 'Deciding the next step');
    case 'approval.requested':
      return t('waiting', 'Waiting for your approval', event.approval?.title || '');
    case 'approval.resolved':
      return t('thinking', event.decision === 'cancel' || event.decision === 'expired' ? 'Skipping that step' : 'Continuing');
    case 'question.asked':
      return t('waiting', 'Waiting for your answer', event.question?.prompt || '');
    case 'question.answered':
      return t('thinking', 'Continuing');
    case 'run.paused':
      return t('waiting', 'Paused. Resume when you are ready', event.reason || '');
    case 'run.resumed':
      return t('thinking', 'Resuming');
    case 'run.failed': {
      const msg = errorText(event.error);
      return t('error', msg ? `Stopped: ${msg}` : 'Stopped before finishing');
    }
    case 'run.finished':
      return t('idle', 'Done', event.summary || '');
    case 'run.stopped':
      return t('idle', 'Stopped', event.reason || '');
    case 'voice.listening':
      return t('listening', 'Listening');
    case 'voice.speaking':
      return t('speaking', 'Speaking');
    case 'voice.ended':
      return t('idle', 'Ready');
    case 'connection.lost':
      return t('offline', 'Offline. Reconnecting');
    case 'connection.restored':
      return t('idle', 'Ready');
    default:
      return null;
  }
}

function nextCtx(ctx, event) {
  switch (event.type) {
    case 'run.started':
      return { ...ctx, autonomy: event.autonomy || '', goal: event.goal || '', steps: {} };
    case 'plan.proposed':
    case 'plan.decided': {
      const plan = event.plan;
      if (!plan || !Array.isArray(plan.steps)) return ctx;
      const steps = { ...ctx.steps };
      for (const s of plan.steps) steps[s.id] = { label: s.label, tier: s.tier, targets: s.targets };
      return { ...ctx, steps };
    }
    case 'voice.listening':
    case 'voice.speaking':
      return ctx.voice ? ctx : { ...ctx, voice: true };
    case 'voice.ended':
      return ctx.voice ? { ...ctx, voice: false } : ctx;
    default:
      return ctx;
  }
}

/* ---------- dwell ---------- */

/** When the pending state is due (ms), or null when nothing is waiting. */
export const nextDeadline = (p) => (p.pending ? p.pending.due : null);

/** Apply the pending state once the current one has been shown long enough. */
export function tickPresence(p, now) {
  if (!p.pending || now < p.pending.due) return p;
  const { state, label, detail } = p.pending;
  return { ...p, state, label, detail, since: now, pending: null };
}

/** Ask for a state. Applied at once when allowed and the dwell has passed (or the target is urgent);
 *  otherwise held as `pending`, where the latest request wins. A request for the state already
 *  showing just refreshes its label and drops whatever was pending. */
export function requestPresence(p, target, now) {
  if (!target || !STATES.includes(target.state)) return p;
  const label = target.label || STATE_LABELS[target.state];
  const detail = target.detail || '';
  if (target.state === p.state) {
    if (!p.pending && p.label === label && p.detail === detail) return p;
    return { ...p, label, detail, pending: null };
  }
  if (!canTransition(p.state, target.state)) return p;
  const due = p.since + (MIN_DWELL[p.state] || 0);
  if (now >= due || URGENT.includes(target.state)) {
    return { ...p, state: target.state, label, detail, since: now, pending: null };
  }
  return { ...p, pending: { state: target.state, label, detail, due } };
}

/** The reducer: presence + event -> presence. Pure; pass `now` (defaults to event.ts). */
export function reducePresence(p, event, now = event?.ts ?? 0) {
  let next = tickPresence(p, now);
  if (!event || !event.type) return next;
  if (event.type === 'voice.level') {
    const level = clamp01(Number(event.level));
    return level === next.level ? next : { ...next, level };
  }
  const ctx = nextCtx(next.ctx, event);
  if (ctx !== next.ctx) next = { ...next, ctx };
  return requestPresence(next, describeEvent(event, ctx), now);
}

/** A tiny driver around the reducer that applies pending states on time.
 *  Clock and timers are injectable so it runs in tests. */
export function createPresenceStore({ now = () => Date.now(), setTimer = (f, ms) => setTimeout(f, ms), clearTimer = (id) => clearTimeout(id) } = {}) {
  let p = createPresence(now());
  let timer = null;
  const subs = new Set();
  const schedule = () => {
    if (timer != null) { clearTimer(timer); timer = null; }
    if (p.pending) timer = setTimer(() => { timer = null; set(tickPresence(p, now())); }, Math.max(0, p.pending.due - now()));
  };
  function set(next) {
    const changed = next !== p;
    p = next;
    schedule();
    if (changed) for (const f of subs) f(p);
  }
  return {
    get presence() { return p; },
    dispatch(event) { set(reducePresence(p, event, now())); return p; },
    reset() { set(createPresence(now())); return p; },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
    destroy() { if (timer != null) clearTimer(timer); timer = null; subs.clear(); },
  };
}
