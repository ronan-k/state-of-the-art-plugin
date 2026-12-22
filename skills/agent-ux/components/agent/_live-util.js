// Pure helpers for the "before it acts" and "while it works" components.
// No DOM (its imports are pure too), so tests/agent-live.test.mjs can load this file in node.
import { safeLocale, numberFormat } from '../core/format.js';
import { TIER_NAMES, TIER_TEXT, APPROVED_TEXT, RUNNING_TEXT, tierLabel, stepTierLabel, approvalOf, hasRun, WAITING_ON, WAITING_SHORT } from './_tiers.js';
export { TIER_NAMES, TIER_TEXT, APPROVED_TEXT, RUNNING_TEXT, tierLabel, stepTierLabel, approvalOf, hasRun, WAITING_ON, WAITING_SHORT };

/* ---------- vocabulary ---------- */

export const STATUS = {
  pending: { label: 'Not started', icon: 'circle' },
  running: { label: 'Running', icon: 'circle-dot' },
  done: { label: 'Done', icon: 'circle-check' },
  failed: { label: 'Failed', icon: 'circle-x' },
  skipped: { label: 'Skipped', icon: 'circle-dash' },
  waiting: { label: 'Waiting for approval', icon: 'hand' },
};
export const statusOf = (step) => (step && STATUS[step.status] ? step.status : 'pending');

export const tierOf = (step) => (step && TIER_NAMES.includes(step.tier) ? step.tier : 'read');

/* ---------- time ---------- */

/** Accepts ms, a numeric string or an ISO date. NaN when there is nothing usable. */
export function toMs(v) {
  if (v == null || v === '') return NaN;
  if (typeof v === 'number') return v;
  const n = Number(v);
  return Number.isNaN(n) ? new Date(v).getTime() : n;
}

/** Fixed-width clock for a ticking value: 0:07, 12:40, 1:02:05. */
export function formatClock(ms) {
  const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Time left, rounded up so "0:01" is shown until the deadline really passes. */
export function formatCountdown(msLeft) {
  return formatClock(Math.ceil(Math.max(0, Number(msLeft) || 0) / 1000) * 1000);
}

/** Spoken form of a countdown: "4 minutes 32 seconds". */
export function countdownWords(msLeft) {
  const s = Math.ceil(Math.max(0, Number(msLeft) || 0) / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  const parts = [];
  if (m) parts.push(`${m} minute${m === 1 ? '' : 's'}`);
  if (r || !m) parts.push(`${r} second${r === 1 ? '' : 's'}`);
  return parts.join(' ');
}

/** 'expired' at zero, 'urgent' in the last `urgentMs`, otherwise 'ok'. */
export function countdownState(msLeft, urgentMs = 30000) {
  if (!(msLeft > 0)) return 'expired';
  return msLeft <= urgentMs ? 'urgent' : 'ok';
}

/** The one duration format of the library, for finished and for ticking values alike: 4 s, 1 min 20 s,
 *  5 min, 2 h 05. Same shape as the core's formatDuration, except that whole minutes drop the seconds. */
export function formatSpan(ms) {
  const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return s % 60 ? `${m} min ${String(s % 60).padStart(2, '0')} s` : `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

/** When something was noted: "just now", "42 min ago", "5 h ago", "6 days ago", then the date. */
export function formatWhen(t, now = Date.now(), locale) {
  const then = toMs(t);
  if (Number.isNaN(then)) return '';
  const s = Math.max(0, Math.round((now - then) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  if (d < 14) return d === 1 ? 'yesterday' : `${d} days ago`;
  const date = new Date(then);
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString(safeLocale(locale), { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
}

export function formatCost(amount, currency = 'EUR', locale) {
  return numberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(amount) || 0);
}

/* ---------- words ---------- */

/** ["4"] -> "4", [4, 5] -> "4 and 5", [2, 4, 5] -> "2, 4 and 5" */
export function listWords(items) {
  const a = items.map(String);
  if (a.length <= 1) return a.join('');
  return `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
}

/** The real things a step touches: "Ana, Bo, Cy" or "Ana, Bo, Cy and 4 more". */
export function formatTargets(targets, max = 3) {
  const t = (Array.isArray(targets) ? targets : []).map((x) => String(x).trim()).filter(Boolean);
  if (t.length <= max) return t.join(', ');
  return `${t.slice(0, max).join(', ')} and ${t.length - max} more`;
}

/** "Email 3 people: Ana, Bo, Cy" */
export function stepLine(step, max = 3) {
  const targets = formatTargets(step?.targets, max);
  return targets ? `${step.label}: ${targets}` : String(step?.label ?? '');
}

/** "Ana, Bo ,, Cy" -> ["Ana", "Bo", "Cy"] */
export function parseTargets(text) {
  return String(text ?? '').split(',').map((s) => s.trim()).filter(Boolean);
}

/** order_id -> "Order id", customerEmail -> "Customer email" */
export function humanizeKey(key) {
  const s = String(key).replace(/[_\-.]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim().toLowerCase();
  return s ? s[0].toUpperCase() + s.slice(1) : '';
}

/* ---------- plan ---------- */

/** What a plan asks of the user, derived from the tiers of its steps. */
export function planSummary(plan) {
  const steps = Array.isArray(plan?.steps) ? plan.steps : [];
  const byTier = { read: 0, write: 0, costly: 0 };
  const approvalSteps = [];
  steps.forEach((s, i) => {
    const t = tierOf(s);
    byTier[t]++;
    if (t === 'costly') approvalSteps.push(i + 1);
  });
  const n = approvalSteps.length;
  return {
    total: steps.length,
    byTier,
    approvals: n,
    approvalSteps,
    countText: `${steps.length} step${steps.length === 1 ? '' : 's'}`,
    text: n === 0 ? 'No step needs your approval' : n === 1 ? '1 step needs your approval' : `${n} steps need your approval`,
    askText: n === 0
      ? 'Runs start to finish without stopping.'
      : n === steps.length
        ? 'You will be asked before every step.'
        : `You will be asked before step${n === 1 ? '' : 's'} ${listWords(approvalSteps)}.`,
  };
}

export const canMove = (list, index, delta) => index >= 0 && index < list.length && index + delta >= 0 && index + delta < list.length;

/** Copy of `list` with the item at `index` moved by `delta` places. Out of range: an unchanged copy. */
export function moveItem(list, index, delta) {
  const out = [...list];
  if (!canMove(list, index, delta)) return out;
  const [item] = out.splice(index, 1);
  out.splice(index + delta, 0, item);
  return out;
}

export function removeAt(list, index) {
  return list.filter((_, i) => i !== index);
}

/** Problems that stop an edited plan from being saved: { stepId: message }. */
export function validatePlanSteps(steps) {
  const errors = {};
  for (const s of steps) if (!String(s.label ?? '').trim()) errors[s.id] = 'Say what this step does';
  return errors;
}

/* ---------- step list ---------- */

const BUCKET = { done: 'done', running: 'now', waiting: 'now', failed: 'failed', skipped: 'skipped', pending: 'next' };
const BUCKET_LABEL = { done: 'Done', now: 'Now', failed: 'Failed', skipped: 'Skipped', next: 'Next' };

/**
 * The run as sections, in plan order. A section is a stretch of consecutive steps in the same state,
 * so a failed step is never filed under "Now" and a skipped one never under "Done".
 * -> { sections: [{ kind: 'done'|'now'|'failed'|'skipped'|'next', label, items: [{ step, index }] }], counts }
 * Steps not started are "Next" while the run can still reach them, "Not run" once a step has failed
 * and nothing is running or waiting.
 */
export function groupSteps(steps) {
  const list = Array.isArray(steps) ? steps : [];
  const counts = { done: 0, now: 0, failed: 0, skipped: 0, next: 0 };
  const sections = [];
  for (let index = 0; index < list.length; index++) {
    const step = list[index];
    const kind = BUCKET[statusOf(step)];
    counts[kind]++;
    const last = sections[sections.length - 1];
    if (last && last.kind === kind) last.items.push({ step, index });
    else sections.push({ kind, label: BUCKET_LABEL[kind], items: [{ step, index }] });
  }
  const halted = counts.failed > 0 && counts.now === 0;
  for (const sec of sections) if (sec.kind === 'next' && halted) sec.label = 'Not run';
  return { sections, counts, halted };
}

/**
 * How many rows of a long list fold away. Only a run of more than `minTotal` steps folds, and only when
 * at least `minHidden` rows would go: hiding 2 of 5 steps saves nothing.
 * -> { earlier, later }: finished steps hidden at the top (the last `keep` stay), upcoming steps hidden at the end.
 */
export function foldSteps(steps, { keep = 3, ahead = 6, minTotal = 8, minHidden = 3 } = {}) {
  const { sections } = groupSteps(steps);
  const total = Array.isArray(steps) ? steps.length : 0;
  if (total <= minTotal) return { earlier: 0, later: 0 };
  const first = sections[0];
  const last = sections[sections.length - 1];
  const earlier = first && first.kind === 'done' && sections.length > 1 ? first.items.length - keep : 0;
  const later = last && last.kind === 'next' ? last.items.length - ahead : 0;
  return { earlier: earlier >= minHidden ? earlier : 0, later: later >= minHidden ? later : 0 };
}

/* ---------- clarifying question ---------- */

/** The option a question recommends: question.recommended (an option id) or the first option flagged
 *  `recommended: true`. '' when there is none or the id matches no option. */
export function recommendedOption(question) {
  const options = Array.isArray(question?.options) ? question.options : [];
  const byId = question?.recommended != null && options.find((o) => o.id === question.recommended);
  const flagged = options.find((o) => o && o.recommended === true);
  return (byId || flagged || {}).id ?? '';
}

/* ---------- approval form ---------- */

const optionValue = (o) => (o && typeof o === 'object' ? o.value : o);
export const optionLabel = (o) => (o && typeof o === 'object' ? o.label ?? o.value : o);

/** Validate and coerce what the user typed. Returns { ok, errors: { name: message }, args }. */
export function validateFields(fields, values, baseArgs = {}) {
  const errors = {};
  const args = { ...baseArgs };
  for (const f of fields || []) {
    const rawValue = values?.[f.name];
    const text = rawValue == null ? '' : String(rawValue).trim();
    const required = f.required !== false;
    if (!text) {
      if (required) errors[f.name] = `Enter ${lowerFirst(f.label || humanizeKey(f.name))}`;
      else args[f.name] = f.type === 'number' ? null : '';
      continue;
    }
    if (f.type === 'number') {
      const n = Number(text.replace(',', '.'));
      if (!Number.isFinite(n)) { errors[f.name] = 'Enter a number, for example 84.00'; continue; }
      if (f.min != null && n < f.min) { errors[f.name] = `Must be ${f.min} or more`; continue; }
      if (f.max != null && n > f.max) { errors[f.name] = `Must be ${f.max} or less`; continue; }
      args[f.name] = n;
    } else if (f.type === 'select') {
      const match = (f.options || []).find((o) => String(optionValue(o)) === text);
      if (match === undefined) { errors[f.name] = 'Choose one of the options'; continue; }
      args[f.name] = optionValue(match);
    } else {
      if (f.maxLength != null && text.length > f.maxLength) { errors[f.name] = `Keep it under ${f.maxLength} characters`; continue; }
      args[f.name] = f.type === 'textarea' ? String(rawValue).replace(/\s+$/, '') : text;
    }
  }
  return { ok: Object.keys(errors).length === 0, errors, args };
}

const lowerFirst = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);

/** Has the user changed anything? Compares only the editable fields. */
export function argsChanged(fields, before, after) {
  return (fields || []).some((f) => String(before?.[f.name] ?? '') !== String(after?.[f.name] ?? ''));
}

/** A short, readable form of one argument value for a definition list. */
export function displayValue(v) {
  if (v == null || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.every((x) => x === null || typeof x !== 'object') ? v.join(', ') : `${v.length} item${v.length === 1 ? '' : 's'}`;
  if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `${humanizeKey(k)}: ${displayValue(x)}`).join(' · ');
  return String(v);
}

/** True when an argument holds money: a field marked format "money", or a numeric value under a money-like key. */
export function isMoneyArg(key, value, field) {
  if (value === '' || value == null || typeof value === 'boolean' || !Number.isFinite(Number(value))) return false;
  if (field && field.format === 'money') return true;
  if (field && field.format) return false;
  return /^(amount|price|cost|total|fee|refund|subtotal|balance)$/i.test(String(key));
}

/* ---------- budget ---------- */

/** One meter: how far `spent` is into `limit`. level: 'ok' | 'warn' (from warnAt) | 'over' (at the limit). */
export function meterState(spent, limit, warnAt = 0.8) {
  const s = Math.max(0, Number(spent) || 0);
  const l = Number(limit);
  if (!(l > 0)) return { hasLimit: false, ratio: 0, pct: 0, level: 'ok', left: Infinity };
  const ratio = s / l;
  const level = ratio >= 1 - 1e-9 ? 'over' : ratio >= warnAt - 1e-9 ? 'warn' : 'ok';
  return { hasLimit: true, ratio, pct: Math.min(100, Math.floor(ratio * 100 + 1e-9)), level, left: Math.max(0, l - s) };
}

/** The line under a meter. A finished run has nothing "left": it reads what share of the limit it used. */
export function meterHint(m, leftText, finished = false) {
  if (m.level === 'over') return { alert: true, text: 'Limit reached' };
  if (finished) return { alert: false, text: `${m.pct}% of the limit used` };
  return { alert: m.level === 'warn', text: `${m.pct}% used, ${leftText} left` };
}

const RANK = { ok: 0, warn: 1, over: 2 };

/** Both meters plus the overall level and which limits are reached. */
export function budgetState(spent, limit, warnAt = 0.8) {
  const time = meterState(spent?.ms, limit?.ms, warnAt);
  const cost = meterState(spent?.cost, limit?.cost, warnAt);
  const level = RANK[time.level] >= RANK[cost.level] ? time.level : cost.level;
  const over = [];
  if (time.level === 'over') over.push('time');
  if (cost.level === 'over') over.push('cost');
  return { time, cost, level, over };
}

/** New limit object after the user extends one of the two limits. */
export function extendLimit(limit, kind, by) {
  const next = { ms: Number(limit?.ms) || 0, cost: Number(limit?.cost) || 0 };
  if (kind === 'time') next.ms += by;
  else next.cost = Math.round((next.cost + by) * 100) / 100;
  return next;
}

/* ---------- run track ---------- */

/** Where a run stands: which step is current, and in what state. */
export function trackSummary(steps, now = Date.now(), { blocked = '' } = {}) {
  const list = Array.isArray(steps) ? steps : [];
  const total = list.length;
  const closed = (s) => s.status === 'done' || s.status === 'skipped';
  const done = list.filter(closed).length;
  const find = (st) => list.findIndex((s) => s.status === st);
  let index = -1;
  let state = 'idle';
  if (!total) state = 'empty';
  else if ((index = find('running')) >= 0) state = 'running';
  else if ((index = find('waiting')) >= 0) state = 'waiting';
  else if ((index = find('failed')) >= 0) state = 'failed';
  else if (done === total) { state = 'finished'; index = total - 1; }
  else { index = list.findIndex((s) => !closed(s)); state = done ? 'between' : 'idle'; }
  // The host says the run is held for the user (a question, a plan to review, a limit): that wins over
  // "up next", which would read as if the agent were about to carry on by itself.
  const held = blocked && (state === 'between' || state === 'idle');
  if (held) state = 'blocked';
  const step = index >= 0 ? list[index] : null;
  const started = step ? toMs(step.startedAt) : NaN;
  const elapsedMs = state === 'running' && !Number.isNaN(started) ? Math.max(0, now - started) : null;
  const totalMs = list.reduce((sum, s) => sum + (Number(s.durationMs) || 0), 0);
  const completed = list.filter((s) => s.status === 'done').length;
  const skipped = done - completed;
  const word = {
    empty: 'No steps', idle: 'Not started', between: 'Up next', running: 'Running', waiting: WAITING_ON.approval, failed: 'Failed',
    blocked: WAITING_ON[blocked] || (blocked === true || blocked === 'true' ? WAITING_SHORT : String(blocked)),
    finished: skipped ? 'Ended early' : 'Finished',
  }[state];
  // A plan that is not accepted yet has no "step 1 of 5": nothing has a position before the run exists.
  const position = state === 'empty' ? 'No steps yet' : state === 'finished' ? `${completed} of ${total} steps done`
    : state === 'blocked' && blocked === 'plan' ? `Plan of ${total} step${total === 1 ? '' : 's'}`
    : `Step ${index + 1} of ${total}`;
  // One sentence for a finished run; the eyebrow already carries the count and the state.
  const closing = state !== 'finished' ? ''
    : skipped ? `${completed} of ${total} steps done, ${skipped} skipped`
    : `All ${total} step${total === 1 ? '' : 's'} done`;
  return { total, done, completed, skipped, index, state, step, elapsedMs, totalMs, word, position, closing };
}

/** Is the line leaving station `i` travelled? */
export function segmentFilled(steps, i) {
  const s = steps[i];
  return i < steps.length - 1 && !!s && (s.status === 'done' || s.status === 'skipped');
}

/**
 * How much a station can say in the room it has, so the line degrades in steps instead of all at once.
 * 'full'  name on two lines, tier and time under every station
 * 'mid'   name on one line (cut with an ellipsis) and time
 * 'lean'  number and time only
 * 'dense' numbers and shapes only
 */
export function trackDensity(room, count, { full = 104, mid = 72, lean = 52 } = {}) {
  if (!(room > 0) || !(count > 0)) return 'full';
  const per = room / count;
  return per >= full ? 'full' : per >= mid ? 'mid' : per >= lean ? 'lean' : 'dense';
}

/** Which side of its station the caption of the current step opens to, so it never leaves the line. */
export const captionSide = (i, count) => (i < count / 2 ? 'start' : 'end');

/** Spoken name of a station: "Step 3 of 7, running: Draft the reply. Reversible." */
export function stationText(step, i, total, tierLabel = '') {
  const st = STATUS[statusOf(step)].label.toLowerCase();
  return `Step ${i + 1} of ${total}, ${st}: ${stepLine(step)}${tierLabel ? `. ${tierLabel}.` : ''}`;
}

/* ---------- run controls ---------- */

const RUN_STATE = {
  running: { word: 'Running', icon: 'circle-dot', tone: 'running', live: true, ticking: true },
  waiting: { word: WAITING_SHORT, icon: 'hand', tone: 'waiting', live: true, more: 'Nothing runs until you answer.' },
  paused: { word: 'Paused', icon: 'pause', tone: 'pending', live: true, more: 'Nothing happens until you resume.' },
  stopping: { word: 'Stopping', icon: 'stop', tone: 'pending', more: 'Closing the step in progress.' },
  stopped: { word: 'Stopped', icon: 'stop', tone: 'pending' },
  finished: { word: 'Finished', icon: 'circle-check', tone: 'done' },
};
export const RUN_STATUSES = Object.keys(RUN_STATE);

/**
 * What <vg-run-controls> says for a status. A run that waits on the user is not "running":
 * it gets its own word, the hand mark, no ticking clock, and keeps Pause and Stop.
 * `waitingOn` is approval | question | plan | budget | failure (the kit's phrase for each), or the host's own words.
 * -> { key, word, icon, tone, more, live (Pause/Resume and Stop offered), ticking (the clock runs) }
 */
export function runControlsState(status, waitingOn = '') {
  const key = RUN_STATE[status] ? status : 'running';
  const st = { key, live: false, ticking: false, more: '', ...RUN_STATE[key] };
  if (key !== 'waiting') return st;
  const on = String(waitingOn ?? '').trim();
  if (WAITING_ON[on]) return { ...st, word: WAITING_ON[on] };
  // The host's own words follow the fixed phrase, so the bar always starts the same way.
  return on ? { ...st, more: on } : st;
}

/* ---------- autonomy ---------- */

export const LEVELS = [
  { id: 'watch', label: 'Watch only', short: 'Watch', detail: 'Reads and reports. Changes nothing.' },
  { id: 'propose', label: 'Propose', short: 'Propose', detail: 'Prepares the change. You apply it.' },
  { id: 'approve', label: 'Act after approval', short: 'Approve', detail: 'Acts once you approve each action.' },
  { id: 'alone', label: 'Act alone', short: 'Alone', detail: 'Acts by itself and leaves a receipt.' },
];

// What a level means depends on what the task can do: a lookup has nothing to undo, a costly
// action has no undo to promise.
const LEVEL_DETAIL = {
  read: {
    watch: 'Looks things up only when you ask.',
    propose: 'Says what it would look up. You run it.',
    approve: 'Looks things up once you approve each lookup.',
    alone: 'Looks things up by itself and shows each step. Nothing is changed.',
  },
  write: {
    watch: 'Reads and reports. Changes nothing.',
    propose: 'Prepares the change. You apply it.',
    approve: 'Makes the change once you approve it. You can undo it afterwards.',
    alone: 'Acts by itself and leaves a receipt you can undo.',
  },
  costly: {
    watch: 'Reads and reports. Changes nothing.',
    propose: 'Prepares the action. You carry it out.',
    approve: 'Acts once you approve each action. There is no undo afterwards.',
    alone: 'Acts without asking and leaves a receipt. There is no undo.',
  },
};
/** What `level` lets the agent do for a task of this tier. */
export function levelDetail(level, tier) {
  const id = LEVELS[levelIndex(level)].id;
  return LEVEL_DETAIL[tierOf({ tier })][id];
}
export const levelIndex = (id) => Math.max(0, LEVELS.findIndex((l) => l.id === id));

/** The highest level a task may be given. Costly tasks stop at "act after approval" unless stated. */
export function maxLevelOf(task) {
  if (task?.maxLevel && LEVELS.some((l) => l.id === task.maxLevel)) return task.maxLevel;
  return task?.tier === 'costly' ? 'approve' : 'alone';
}
export const isLocked = (task, level) => levelIndex(level) > levelIndex(maxLevelOf(task));

/** The level actually in force: never above the task's maximum. */
export function effectiveLevel(task) {
  return isLocked(task, task?.level) ? maxLevelOf(task) : LEVELS[levelIndex(task?.level)].id;
}

/** Arrow-key target inside one radio group: the next allowed level, wrapping. */
export function stepLevel(task, from, delta) {
  const allowed = LEVELS.filter((l) => !isLocked(task, l.id)).map((l) => l.id);
  const i = Math.max(0, allowed.indexOf(from));
  return allowed[(i + delta + allowed.length) % allowed.length];
}

/* ---------- value tree ---------- */

const isPlain = (v) => v !== null && typeof v === 'object';
const primitiveKind = (v) => (v === null || v === undefined ? 'null' : typeof v === 'string' ? 'string' : typeof v === 'number' ? 'number' : typeof v === 'boolean' ? 'boolean' : 'string');

/**
 * Turn any JSON-like value into flat rows a template can print as an indented key/value tree.
 * Row: { path, depth, key, kind, text, count?, long?, more? }
 * kind: 'string' | 'number' | 'boolean' | 'null' | 'object' | 'array' | 'list' | 'more'
 * - short arrays of primitives become one 'list' row ("a, b, c")
 * - strings over maxString are cut (long: true) unless their path is in `expanded`
 * - arrays/objects over maxItems end with a 'more' row unless their path is in `expanded`
 */
export function flattenValue(value, { maxDepth = 6, maxItems = 20, maxString = 160, expanded = null } = {}) {
  const rows = [];
  const open = expanded || new Set();
  const seen = new Set();

  const leaf = (path, depth, key, v) => {
    const kind = primitiveKind(v);
    let text = v === null || v === undefined ? 'none' : kind === 'boolean' ? (v ? 'yes' : 'no') : String(v);
    let long = false;
    if (kind === 'string' && text.length > maxString) {
      long = true;
      if (!open.has(path)) text = text.slice(0, maxString).replace(/\s+\S*$/, '') + '…';
    }
    if (kind === 'string' && text === '') text = 'empty';
    rows.push({ path, depth, key, kind: kind === 'string' && v === '' ? 'null' : kind, text, long });
  };

  const walk = (path, depth, key, v) => {
    if (!isPlain(v)) return leaf(path, depth, key, v);
    if (seen.has(v)) return rows.push({ path, depth, key, kind: 'null', text: 'circular reference', long: false });
    const isArr = Array.isArray(v);
    const entries = isArr ? v.map((x, i) => [`#${i + 1}`, x]) : Object.entries(v);
    const n = entries.length;
    if (!n) return rows.push({ path, depth, key, kind: 'null', text: isArr ? 'empty list' : 'empty', long: false });
    if (isArr && n <= 8 && v.every((x) => !isPlain(x))) {
      const joined = v.map((x) => (x === null || x === undefined ? 'none' : String(x))).join(', ');
      if (joined.length <= 80) return rows.push({ path, depth, key, kind: 'list', text: joined, count: n, long: false });
    }
    if (depth >= maxDepth) {
      return rows.push({ path, depth, key, kind: 'null', text: isArr ? `${n} item${n === 1 ? '' : 's'}, not shown` : `${n} field${n === 1 ? '' : 's'}, not shown`, long: false });
    }
    if (key !== null) rows.push({ path, depth, key, kind: isArr ? 'array' : 'object', text: isArr ? `${n} item${n === 1 ? '' : 's'}` : '', count: n, long: false });
    seen.add(v);
    const childDepth = key === null ? depth : depth + 1;
    const limit = open.has(path) ? n : maxItems;
    entries.slice(0, limit).forEach(([k, x]) => walk(path ? `${path}.${k}` : k, childDepth, k, x));
    if (n > limit) rows.push({ path, depth: childDepth, key: '', kind: 'more', text: `Show ${n - limit} more`, more: n - limit, long: false });
    seen.delete(v);
  };

  walk('', 0, null, value);
  if (rows.length === 1 && rows[0].key === null) rows[0].key = '';
  return rows;
}

/** Text put on the clipboard by a Copy button. */
export function toClipboardText(value) {
  if (typeof value === 'string') return value;
  try { return JSON.stringify(value, null, 2) ?? ''; } catch { return String(value); }
}

/* ---------- shared look ---------- */

// One stylesheet text shared by the eleven components (tokens only). Components turn it into
// a CSSStyleSheet with liveSheet(css); it stays a string here so this file loads without a DOM.
export const LIVE_CSS = `
  :host { display: block; container-type: inline-size; }
  .card { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); }
  .body { padding: var(--vg-s-6); }
  .card { --tone: var(--vg-ink); }
  /* The strip at the top of a card's body: bleeds to the edges and takes the brand's header */
  .band {
    --vg-fg: var(--vg-head-fg-1); --vg-fg-2: var(--vg-head-fg-2); --vg-fg-3: var(--vg-head-fg-3); --vg-surface: var(--vg-head-surface); --vg-surface-2: var(--vg-head-surface-2); --vg-ink: var(--vg-head-ink);
    color: var(--vg-head-fg-1);
    background: var(--vg-head-image, none), color-mix(in srgb, var(--tone) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent));
    margin: calc(var(--vg-s-6) * -1) calc(var(--vg-s-6) * -1) var(--vg-s-3); padding: var(--vg-s-6) var(--vg-s-6) var(--vg-head-pad, 0px);
    border-bottom: var(--vg-head-rule, 0 solid transparent); border-radius: calc(var(--vg-frame-radius, var(--vg-radius)) - 1px) calc(var(--vg-frame-radius, var(--vg-radius)) - 1px) 0 0;
  }
  .foot { padding: var(--vg-s-5) var(--vg-s-6); border-top: var(--vg-foot-rule, var(--vg-border)); background: var(--vg-foot-bg, transparent); }
  .title::before { content: var(--vg-title-before, none); color: var(--vg-ink); }
  .actions > .btn { flex: var(--vg-action-flex, 0 1 auto); }
  .eyebrow { display: flex; align-items: center; gap: var(--vg-s-3); min-height: 18px; }
  .title { font: var(--vg-heading-weight, 650) var(--vg-title-size, var(--vg-text-lg)) / var(--vg-leading-tight) var(--vg-font-display); text-align: var(--vg-title-align, start); text-wrap: balance; overflow-wrap: anywhere; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: var(--vg-actions-justify, flex-start); gap: var(--vg-s-4); }
  .note { font-size: var(--vg-text-xs); color: var(--vg-fg-2); line-height: var(--vg-leading); }
  .note svg { display: inline-block; vertical-align: -2px; margin-right: var(--vg-s-2); }
  .err { display: flex; align-items: center; gap: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fail); }
  .st { display: inline-flex; align-items: center; gap: var(--vg-s-2); color: var(--vg-fg-3); }
  .st[data-s="running"] { color: var(--vg-ink); }
  .st[data-s="done"] { color: var(--vg-ok); }
  .st[data-s="failed"] { color: var(--vg-fail); }
  .st[data-s="waiting"], .st[data-s="blocked"] { color: var(--vg-costly); }
  /* A duration set in the mono face ("33 s"): a mono space is as wide as a digit, which reads as a hole. */
  .span { word-spacing: -0.3em; white-space: nowrap; }
  .empty { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
  label.lbl, .lbl { display: block; font-size: var(--vg-text-xs); font-weight: 600; color: var(--vg-fg-2); margin-bottom: var(--vg-s-2); }
  summary { cursor: pointer; }
  .linkish {
    border: 0; background: none; padding: var(--vg-s-2) 0; min-height: 24px; cursor: pointer;
    color: var(--vg-ink); font-size: var(--vg-text-sm); text-decoration: underline; text-underline-offset: 2px;
  }
  .linkish:hover { color: var(--vg-ink-hover); }
  @keyframes vg-live-pulse { from { transform: scale(1); opacity: 0.55; } to { transform: scale(2.1); opacity: 0; } }
`;

let sheet;
/** Build the shared stylesheet once. Pass the core's css tag. */
export function liveSheet(cssTag) {
  if (!sheet) sheet = cssTag({ raw: [LIVE_CSS] });
  return sheet;
}
