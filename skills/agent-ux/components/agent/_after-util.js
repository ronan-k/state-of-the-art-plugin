// Pure helpers for the "after it acted" half of the agent library.
// No DOM at module level: everything here runs under node --test.
// (afterStyles() is the one browser-only export; it builds its sheet lazily.)
import { TIER_NAMES, TIER_TEXT, tierLabel, hasRun, WAITING_ON } from './_tiers.js';
export { TIER_TEXT, tierLabel, hasRun, WAITING_ON };

/* ---------- small formatters ---------- */

/** Accepts ms, a numeric string, an ISO string or a Date. Returns ms, or NaN. */
export function toMs(t) {
  if (t == null || t === '') return NaN;
  if (t instanceof Date) return t.getTime();
  if (typeof t === 'number') return t;
  const n = Number(t);
  return Number.isNaN(n) ? new Date(t).getTime() : n;
}

/** plural(1, 'action') -> "1 action"; plural(3, 'action') -> "3 actions"; plural(2, 'reply', 'replies') */
export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many || one + 's'}`;
}

/** 24-hour local clock, zero padded: 14:02. Deterministic (no locale), used by tests and as a default. */
export function clock(t) {
  const d = new Date(toMs(t));
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** 842, 1.2k, 12.4k, 128k, 1.2M. Never more than one decimal; no trailing ".0". */
export function formatTokens(n) {
  const v = Math.max(0, Math.round(Number(n) || 0));
  const trim = (x) => String(x).replace(/\.0$/, '');
  if (v < 1000) return String(v);
  if (v < 100_000) return trim((Math.floor(v / 100) / 10).toFixed(1)) + 'k';
  if (v < 1_000_000) return Math.round(v / 1000) + 'k';
  return trim((Math.floor(v / 100_000) / 10).toFixed(1)) + 'M';
}

/** Whole percent of a/b, 0 when b is 0. */
export function pct(a, b) {
  return b > 0 ? Math.round((a / b) * 100) : 0;
}

/** Host of a URL without "www.": "https://www.dhl.com/track?x=1" -> "dhl.com". '' when there is none. */
export function originOf(url) {
  if (!url || typeof url !== 'string') return '';
  const s = url.trim();
  if (!s || s.startsWith('#') || s.startsWith('/')) return '';
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s);
    if (u.protocol === 'mailto:') return s.slice(s.indexOf('@') + 1).split('?')[0] || '';
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** A link a model or tool supplied is followed only if it is http(s), mailto, or stays on the page. */
export function safeHref(url) {
  if (!url || typeof url !== 'string') return '';
  const s = url.trim();
  if (s.startsWith('#') || (s.startsWith('/') && !s.startsWith('//')) || s.startsWith('./') || s.startsWith('../')) return s;
  return /^(https?:|mailto:)/i.test(s) ? s : '';
}

/** Today / Yesterday / "Wed 16 Dec" */
export function dayLabel(t, now = Date.now()) {
  const d = new Date(toMs(t));
  const n = new Date(toMs(now));
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(n) - start(d)) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}`;
}

/** 4 s, 1 min 20 s, 2 h 05 (same shape as the core formatter, kept here so it is testable without a DOM). */
export function elapsed(ms) {
  const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

/* ---------- timeline ---------- */

export const RECEIPT_STATUSES = ['done', 'running', 'undone', 'failed'];
export const RECEIPT_TIERS = TIER_NAMES;
export const STATUS_WORDS = { done: 'done', running: 'running', undone: 'undone', failed: 'failed' };

/** Does the timeline show its search field and filter chips? auto: only from `min` receipts, where filtering starts to pay. */
export function showFilters(mode, count, min = 8) {
  return mode === 'always' || (mode !== 'never' && count >= min);
}

/** Counts per status and per tier. Unknown values are counted as done / read so totals always add up. */
export function receiptCounts(receipts = []) {
  const status = { done: 0, running: 0, undone: 0, failed: 0 };
  const tier = { read: 0, write: 0, costly: 0 };
  for (const r of receipts) {
    status[status[r.status] === undefined ? 'done' : r.status]++;
    tier[tier[r.tier] === undefined ? 'read' : r.tier]++;
  }
  return { total: receipts.length, status, tier };
}

const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Does a receipt match the free-text query (action, target, agent)? Accent and case insensitive, all words must match. */
export function matchesQuery(r, query) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = norm(`${r.action} ${r.target ?? ''} ${r.agent ?? ''}`);
  return words.every((w) => hay.includes(w));
}

/** Filter by status set, tier set and text. An empty set means "any". */
export function filterReceipts(receipts = [], { statuses = [], tiers = [], query = '' } = {}) {
  const st = new Set(statuses);
  const ti = new Set(tiers);
  return receipts.filter((r) => {
    const s = RECEIPT_STATUSES.includes(r.status) ? r.status : 'done';
    const t = RECEIPT_TIERS.includes(r.tier) ? r.tier : 'read';
    return (!st.size || st.has(s)) && (!ti.size || ti.has(t)) && matchesQuery(r, query);
  });
}

/** Counts shown on the filter chips: each dimension is counted with the other filters applied, so a chip
 *  says how many rows pressing it would leave. */
export function filterCounts(receipts = [], { statuses = [], tiers = [], query = '' } = {}) {
  return {
    status: receiptCounts(filterReceipts(receipts, { tiers, query })).status,
    tier: receiptCounts(filterReceipts(receipts, { statuses, query })).tier,
    shown: filterReceipts(receipts, { statuses, tiers, query }).length,
    total: receipts.length,
  };
}

export function sortReceipts(receipts = [], order = 'newest') {
  const dir = order === 'oldest' ? 1 : -1;
  return [...receipts].sort((a, b) => dir * ((toMs(a.at) || 0) - (toMs(b.at) || 0)));
}

/**
 * Split receipts into stretches of activity. A new group starts when the calendar day changes, when
 * two consecutive receipts are more than `gapMs` apart, or at `since` (the moment the user left).
 * Each group: { key, day, from, to, away, items, counts }. `away` is true for everything after `since`;
 * the away stretch of a day stays one group whatever its gaps, so it reads as one answer.
 * Input order is kept (sort first with sortReceipts).
 */
export function groupReceipts(receipts = [], { gapMs = 30 * 60_000, since = NaN, now = Date.now() } = {}) {
  const groups = [];
  let cur = null;
  let prev = NaN;
  const sinceMs = toMs(since);
  for (const r of receipts) {
    const t = toMs(r.at);
    const away = !Number.isNaN(sinceMs) && t >= sinceMs;
    const day = Number.isNaN(t) ? '' : dayLabel(t, now);
    const split = !cur || cur.day !== day || cur.away !== away || (!away && Math.abs(t - prev) > gapMs);
    if (split) {
      cur = { key: `g-${r.id ?? groups.length}`, day, away, from: t, to: t, items: [] };
      groups.push(cur);
    }
    cur.items.push(r);
    if (!Number.isNaN(t)) {
      cur.from = Number.isNaN(cur.from) ? t : Math.min(cur.from, t);
      cur.to = Number.isNaN(cur.to) ? t : Math.max(cur.to, t);
    }
    prev = t;
  }
  for (const g of groups) g.counts = receiptCounts(g.items);
  return groups;
}

/** "9 actions, 1 failed" / "9 actions, 1 failed, 2 undone, 1 still running" */
export function countsPhrase(counts) {
  const parts = [plural(counts.total, 'action')];
  if (counts.status.failed) parts.push(`${counts.status.failed} failed`);
  if (counts.status.undone) parts.push(`${counts.status.undone} undone`);
  if (counts.status.running) parts.push(`${counts.status.running} still running`);
  return parts.join(', ');
}

/** The rule above a group: "While you were away, 14:02 to 15:40: 9 actions, 1 failed" */
export function groupSummary(group, fmt = clock) {
  const span = Number.isNaN(group.from) ? '' : group.from === group.to || fmt(group.from) === fmt(group.to) ? fmt(group.from) : `${fmt(group.from)} to ${fmt(group.to)}`;
  const lead = group.away ? (group.day && group.day !== 'Today' ? `While you were away, ${group.day}` : 'While you were away') : group.day || 'Undated';
  return `${lead}${span ? ', ' + span : ''}: ${countsPhrase(group.counts)}`;
}

/** Same sentence for a plain list of receipts that all happened while the user was away. */
export function awaySummary(receipts = [], fmt = clock) {
  const times = receipts.map((r) => toMs(r.at)).filter((t) => !Number.isNaN(t));
  if (!receipts.length) return 'Nothing happened while you were away';
  return groupSummary(
    { away: true, day: 'Today', from: times.length ? Math.min(...times) : NaN, to: times.length ? Math.max(...times) : NaN, counts: receiptCounts(receipts) },
    fmt
  );
}

export const PENDING_KINDS = ['approval', 'question', 'plan', 'failure'];
const PENDING_WORD = { approval: 'approval needed', question: 'question for you', plan: 'plan to review', failure: 'a run failed' };
/** The word printed before each pending item, so the item itself never has to start with "Waiting for you:". */
export const PENDING_KIND_LABEL = { approval: 'Approval', question: 'Question', plan: 'Plan', failure: 'Failed run' };

/** Clean a host's `pending` list: [{ label, kind }] with a known kind ('approval' when unknown) and a label. */
export function normalizePending(pending) {
  return (Array.isArray(pending) ? pending : [])
    .filter((p) => p && typeof p === 'object')
    .map((p) => {
      const kind = PENDING_KINDS.includes(p.kind) ? p.kind : 'approval';
      return { kind, label: String(p.label ?? '').trim() || PENDING_WORD[kind] };
    });
}

/**
 * The line at the top of the timeline: totals, then what needs attention.
 * `pending` is what the host says is waiting for the user right now: [{ label, kind: 'approval'|'question'|'plan'|'failure' }].
 * Receipts only know what already happened, so without it a run that is waiting for a yes would read as calm.
 * -> { text: "42 actions: 38 done, 1 running, 2 undone, 1 failed", headline (the one counts line: text plus what can still be undone),
 *      pending: [{ kind, label }], waiting: "Waiting for you" | "2 things are waiting for you" | '' (the lead of the pending list;
 *      the labels are listed under it, never glued behind a colon), attention: ["1 failed", …],
 *      calm: true only when nothing is pending and nothing failed or runs, undoable: 3 }
 */
export function timelineSummary(receipts = [], now = Date.now(), pending = []) {
  const c = receiptCounts(receipts);
  const waitingOn = normalizePending(pending);
  const waiting = !waitingOn.length ? ''
    : waitingOn.length === 1 ? 'Waiting for you'
    : `${waitingOn.length} things are waiting for you`;
  if (!c.total) return { text: 'No actions yet', headline: 'No actions yet', pending: waitingOn, waiting, attention: [], calm: false, undoable: 0, counts: c };
  const parts = RECEIPT_STATUSES.filter((s) => c.status[s]).map((s) => `${c.status[s]} ${STATUS_WORDS[s]}`);
  const undoable = receipts.filter((r) => r.status === 'done' && toMs(r.undoUntil) > toMs(now)).length;
  const attention = [];
  if (c.status.failed) attention.push(`${c.status.failed} failed`);
  if (c.status.running) attention.push(`${c.status.running} still running`);
  const text = `${plural(c.total, 'action')}: ${parts.join(', ')}`;
  const headline = undoable ? `${text} · ${undoable} can still be undone` : text;
  return { text, headline, pending: waitingOn, waiting, attention, calm: !waitingOn.length && !attention.length, undoable, counts: c };
}

/**
 * Which lines the timeline needs above its receipts, so one receipt is not introduced by four lines of counting.
 * -> { count: the "n of m" line (only when filters or paging hide something), rules: the group headers
 *      (not for a single ordinary group; a "While you were away" group always keeps its rule) }
 */
export function timelineChrome({ total = 0, shown = 0, filtered = false, groups = [] } = {}) {
  return {
    count: !!filtered || shown < total,
    rules: groups.length > 1 || groups.some((g) => g.away),
  };
}

/**
 * The words on a receipt. `action` is written in the past ("Refunded order #4907"), which is a lie on a
 * receipt that failed. A failed receipt shows `attempted` when the host gives it ("Refund order #4907"),
 * otherwise the action marked as not done.
 * -> { title, status: 'Done'|'Running'|'Undone'|'Failed', spoken }
 */
export function receiptWording({ action = '', status = 'done', attempted = '' } = {}) {
  const word = { done: 'Done', running: 'Running', undone: 'Undone', failed: 'Failed' }[status] || 'Done';
  if (status !== 'failed') return { title: action, status: word, spoken: `${word}: ${action}` };
  const tried = String(attempted || '').trim();
  const title = tried || `Not done: ${action}`;
  return { title, status: 'Failed', spoken: tried ? `Failed: ${tried}` : `Failed, not done: ${action}` };
}

/** "Edited by you: amount (€): 84 → 60". `edited` is the host's own wording of what the operator changed. '' when nothing. */
export function editedNote(edited) {
  if (edited == null || edited === false) return '';
  const text = Array.isArray(edited) ? edited.map((e) => String(e).trim()).filter(Boolean).join(', ') : String(edited).trim();
  return text ? `Edited by you: ${text}` : '';
}

/** Empty line when filters leave nothing: "No failed actions", "No reversible actions", "No actions match “camille”". */
export function noMatchLabel({ statuses = [], tiers = [], query = '' } = {}) {
  const q = String(query).trim();
  if (q) return `No actions match “${q}”`;
  if (statuses.length === 1 && tiers.length <= 1) {
    return `No ${statuses[0]} actions${tiers.length ? ` in the tier “${tierLabel(tiers[0])}”` : ''}`;
  }
  if (!statuses.length && tiers.length === 1) return `No actions in the tier “${tierLabel(tiers[0])}”`;
  return 'No actions match these filters';
}

/* ---------- citation ---------- */

/**
 * Where a citation card goes sideways. It starts just left of its marker and is kept inside `box`
 * (the block of text the marker is in) when the card fits there, and always inside the viewport.
 * marker and box: { left, right }. -> { left }
 */
export function placeCard({ marker, width, box, viewport, margin = 8, lead = 12 }) {
  let min = margin;
  let max = viewport - margin - width;
  if (box && box.right - box.left >= width) {
    min = Math.max(min, box.left);
    max = Math.min(max, box.right - width);
  }
  if (max < min) max = min;
  return { left: Math.max(min, Math.min(marker.left - lead, max)) };
}

/* ---------- evidence ---------- */

/** Number sources 1..n in list order: { id -> 1-based index }. */
export function sourceIndex(sources = []) {
  const map = {};
  sources.forEach((s, i) => { if (s && s.id != null) map[s.id] = i + 1; });
  return map;
}

/** How many of the facts cite at least one source that exists. */
export function sourcedFacts(evidence) {
  const idx = sourceIndex(evidence?.sources);
  const facts = evidence?.facts || [];
  return facts.filter((f) => (f.sourceIds || []).some((id) => idx[id])).length;
}

/* ---------- failure / checkpoint ---------- */

/** The step a failed run would resume from: the first one not done. */
export function resumeStep(failure) {
  return (failure?.done?.length || 0) + 1;
}

/**
 * What "retry" does on a failed run, so its label follows the data instead of always saying "step 1".
 * The host can say it outright: failure.retryFrom (1-based step) and failure.retryLabel.
 * Otherwise: with finished steps kept and no separate Resume, retry runs the failed step again;
 * when Resume is offered too (it already continues from the failed step), retry means starting over.
 * -> { fromStep, label, doing }
 */
export function retryPlan(failure) {
  const done = failure?.done?.length || 0;
  const total = done + (failure?.notDone?.length || 0);
  const resumable = !!failure?.canResume && (failure?.notDone?.length || 0) > 0;
  const asked = Number(failure?.retryFrom);
  let fromStep = Number.isInteger(asked) && asked >= 1 ? asked : done > 0 && !resumable && done < total ? done + 1 : 1;
  if (total) fromStep = Math.min(fromStep, total);
  const auto = fromStep === 1 ? (done > 0 ? 'Start over from step 1' : total > 1 ? 'Retry from step 1' : 'Retry')
    : fromStep === done + 1 ? `Retry step ${fromStep}`
    : `Retry from step ${fromStep}`;
  const label = String(failure?.retryLabel || '').trim() || auto;
  const doing = fromStep === 1 ? (done > 0 ? 'Starting over from step 1' : 'Retrying') : fromStep === done + 1 ? `Retrying step ${fromStep}` : `Retrying from step ${fromStep}`;
  return { fromStep, label, doing };
}

/**
 * The sentence under the title of a failed run. It states what is kept as a certainty only when the host
 * did not flag a doubt: with failure.uncertain (a string: what could not be confirmed) the certain half is
 * left out and the doubt is returned on its own, to be shown as "Not confirmed: …".
 * -> { position, kept, uncertain }
 */
export function failureLead(failure) {
  const done = failure?.done?.length || 0;
  const uncertain = typeof failure?.uncertain === 'string' ? failure.uncertain.trim() : '';
  const kept = uncertain ? '' : done ? `${plural(done, 'step')} already done ${done === 1 ? 'stays' : 'stay'} done.` : 'Nothing was changed.';
  return { position: failurePosition(failure), kept, uncertain };
}

/** What keeping the plan means for the buttons on offer, or '' when no button continues it. */
export function planKeptNote(failure) {
  const total = (failure?.done?.length || 0) + (failure?.notDone?.length || 0);
  if (!total || !(failure?.canRetry || (failure?.canResume && failure?.notDone?.length))) return '';
  return `The plan of ${plural(total, 'step')} is kept: nothing is planned again.`;
}

/** "Stopped at step 4 of 6" */
export function failurePosition(failure) {
  const done = failure?.done?.length || 0;
  const total = done + (failure?.notDone?.length || 0);
  if (!total) return '';
  if (!failure.notDone?.length) return `All ${plural(total, 'step')} ran`;
  return `Stopped at step ${done + 1} of ${total}`;
}

/** "Restores 3 files, discards 2 later steps" */
export function restoreSummary({ restores = 0, discards = 0, unit = 'file' } = {}) {
  const a = restores > 0 ? `Restores ${plural(restores, unit)}` : 'Restores this state';
  const b = discards > 0 ? `discards ${plural(discards, 'later step')}` : 'nothing later to discard';
  return `${a}, ${b}`;
}

/* ---------- taskboard ---------- */

export const TASK_GROUPS = [
  { status: 'needs-you', label: 'Needs you' },
  { status: 'failed', label: 'Failed' },
  { status: 'running', label: 'Running' },
  { status: 'queued', label: 'Queued' },
  { status: 'done', label: 'Done' },
];

/** Group tasks by status in attention order (Needs you first); inside a group, most recently updated first.
 *  Empty groups are left out. Unknown statuses fall into Queued. */
export function groupTasks(tasks = []) {
  const known = new Set(TASK_GROUPS.map((g) => g.status));
  return TASK_GROUPS.map((g) => ({
    ...g,
    tasks: tasks
      .filter((t) => (known.has(t.status) ? t.status : 'queued') === g.status)
      .sort((a, b) => (toMs(b.updatedAt) || 0) - (toMs(a.updatedAt) || 0)),
  })).filter((g) => g.tasks.length);
}

/** "12 tasks: 2 need you, 1 failed, 3 running" */
export function taskSummary(tasks = []) {
  if (!tasks.length) return 'No tasks';
  const n = (s) => tasks.filter((t) => t.status === s).length;
  const parts = [];
  if (n('needs-you')) parts.push(`${n('needs-you')} ${n('needs-you') === 1 ? 'needs' : 'need'} you`);
  if (n('failed')) parts.push(`${n('failed')} failed`);
  if (n('running')) parts.push(`${n('running')} running`);
  if (n('queued')) parts.push(`${n('queued')} queued`);
  if (n('done')) parts.push(`${n('done')} done`);
  return `${plural(tasks.length, 'task')}: ${parts.join(', ')}`;
}

/* ---------- queue ---------- */

/** Move item at index i by dir (-1 up, +1 down). Returns a new array; out-of-range moves return a copy unchanged. */
export function moveItem(list, i, dir) {
  const next = [...list];
  const j = i + dir;
  if (i < 0 || i >= next.length || j < 0 || j >= next.length) return next;
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/* ---------- context meter ---------- */

export const CONTEXT_CATEGORIES = [
  { key: 'system', label: 'System instructions' },
  { key: 'tools', label: 'Tool definitions and results' },
  { key: 'conversation', label: 'Conversation' },
  { key: 'files', label: 'Files and records' },
];

/**
 * usage = { total, categories: { system, tools, conversation, files } }
 * -> { used, total, free, pct, level: 'ok'|'high'|'full', segments: [{ key, label, tokens, pct }], text }
 * level is 'high' at or above `threshold` (share of the window), 'full' at 95%.
 */
export function contextBreakdown(usage, threshold = 0.8) {
  const total = Math.max(0, Number(usage?.total) || 0);
  const cats = usage?.categories || {};
  const segments = CONTEXT_CATEGORIES.map((c) => ({ ...c, tokens: Math.max(0, Number(cats[c.key]) || 0) }));
  const used = segments.reduce((a, s) => a + s.tokens, 0);
  for (const s of segments) s.pct = total > 0 ? (s.tokens / total) * 100 : 0;
  const share = total > 0 ? used / total : 0;
  const level = share >= 0.95 ? 'full' : share >= threshold ? 'high' : 'ok';
  const free = Math.max(0, total - used);
  return {
    used, total, free, level, pct: pct(used, total), segments,
    text: total ? `${formatTokens(used)} of ${formatTokens(total)} tokens used, ${pct(used, total)}%` : 'Context size unknown',
  };
}

/* ---------- trust metrics ---------- */

const lower = (s) => String(s || '').toLowerCase();

/** "7 of 9 plans accepted unchanged" */
export function planReading(p) {
  if (!p?.proposed) return 'No plans proposed yet';
  return `${p.acceptedUnchanged} of ${plural(p.proposed, 'plan')} accepted unchanged`;
}

/** "2 of 42 refunds undone" */
export function undoReading(row) {
  if (!row?.actions) return `No ${lower(row?.type) || 'actions'} yet`;
  return `${row.undone} of ${row.actions} ${lower(row.type)} undone`;
}

/** A task type is flagged when its undo share reaches `threshold` on at least `minActions` actions. */
export function undoFlag(row, threshold = 0.15, minActions = 5) {
  return !!row && row.actions >= minActions && row.undone / row.actions >= threshold;
}

/** Totals across task types: { actions, undone, flagged: [type…] } */
export function undoTotals(rows = [], threshold = 0.15) {
  return {
    actions: rows.reduce((a, r) => a + (r.actions || 0), 0),
    undone: rows.reduce((a, r) => a + (r.undone || 0), 0),
    flagged: rows.filter((r) => undoFlag(r, threshold)).map((r) => r.type),
  };
}

/** "5 of 6 escalations then succeeded" */
export function escalationReading(e) {
  if (!e?.total) return 'No escalations';
  return `${e.succeeded} of ${plural(e.total, 'escalation')} then succeeded`;
}

/** "3 of 58 runs stopped mid-run" */
export function stopsReading(s) {
  if (!s?.runs) return 'No runs yet';
  return `${s.stopped} of ${plural(s.runs, 'run')} stopped mid-run`;
}

/** "4 “why did it do that?” requests in 58 runs" */
export function whyReading(w) {
  if (!w?.runs) return 'No runs yet';
  return `${plural(w.requests, '“why did it do that?” request')} in ${plural(w.runs, 'run')}`;
}

/**
 * Is a series moving the right way? Compares the mean of the last third with the mean of the first third.
 * better: 'up' | 'down'. -> 'improving' | 'worsening' | 'steady' ('' with fewer than 2 points)
 */
export function trendReading(series = [], better = 'up', tolerance = 0.05) {
  const v = series.filter((x) => Number.isFinite(x));
  if (v.length < 2) return '';
  const k = Math.max(1, Math.floor(v.length / 3));
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const first = mean(v.slice(0, k));
  const last = mean(v.slice(-k));
  const span = Math.max(Math.abs(first), Math.abs(last), 1e-9);
  const delta = (last - first) / span;
  if (Math.abs(delta) <= tolerance) return 'steady';
  return (delta > 0) === (better === 'up') ? 'improving' : 'worsening';
}

/** Points for an SVG polyline inside a w×h box (1px inset), oldest left. A flat series sits on the mid line. */
export function sparkPoints(series = [], w = 72, h = 20) {
  const v = series.filter((x) => Number.isFinite(x));
  if (!v.length) return [];
  const min = Math.min(...v);
  const max = Math.max(...v);
  const x = (i) => (v.length === 1 ? w / 2 : 1 + (i * (w - 2)) / (v.length - 1));
  const y = (val) => (max === min ? h / 2 : h - 1 - ((val - min) / (max - min)) * (h - 2));
  return v.map((val, i) => [Math.round(x(i) * 10) / 10, Math.round(y(val) * 10) / 10]);
}

/** One row per trust measure, ready to render. Missing sections are skipped. */
export function trustRows(m = {}, threshold = 0.15) {
  const rows = [];
  if (m.plans) {
    rows.push({ key: 'plans', label: 'Plans accepted without edits', better: 'up', value: pct(m.plans.acceptedUnchanged, m.plans.proposed), unit: '%', reading: planReading(m.plans), trend: m.plans.trend || [] });
  }
  if (m.undo) {
    const t = undoTotals(m.undo, threshold);
    rows.push({
      key: 'undo', label: 'Actions undone', better: 'down', value: pct(t.undone, t.actions), unit: '%',
      reading: t.actions ? `${t.undone} of ${plural(t.actions, 'action')} undone` : 'No actions yet', trend: m.undoTrend || [],
      flag: t.flagged.length ? `${t.flagged.length === 1 ? '1 task type is' : t.flagged.length + ' task types are'} undone often` : '',
    });
  }
  if (m.escalations) {
    rows.push({ key: 'escalations', label: 'Escalations that then succeeded', better: 'up', value: pct(m.escalations.succeeded, m.escalations.total), unit: '%', reading: escalationReading(m.escalations), trend: m.escalations.trend || [] });
  }
  if (m.stops) {
    rows.push({ key: 'stops', label: 'Runs stopped mid-run', better: 'down', value: pct(m.stops.stopped, m.stops.runs), unit: '%', reading: stopsReading(m.stops), trend: m.stops.trend || [] });
  }
  if (m.why) {
    rows.push({ key: 'why', label: '“Why did it do that?” requests', better: 'down', value: m.why.requests || 0, unit: '', reading: whyReading(m.why), trend: m.why.trend || [] });
  }
  for (const r of rows) r.direction = trendReading(r.trend, r.better);
  return rows;
}

/* ---------- shared styles (browser only, built on first use) ---------- */

const AFTER_CSS = `
  :host { display: block; container-type: inline-size; }
  .panel { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); }
  .panel { --tone: var(--vg-ink); }
  .panel > :is(header, .top):first-child {
    --vg-fg: var(--vg-head-fg-1); --vg-fg-2: var(--vg-head-fg-2); --vg-fg-3: var(--vg-head-fg-3); --vg-surface: var(--vg-head-surface); --vg-surface-2: var(--vg-head-surface-2); --vg-ink: var(--vg-head-ink);
    color: var(--vg-head-fg-1);
    background: var(--vg-head-image, none), color-mix(in srgb, var(--tone) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent));
    border-radius: calc(var(--vg-frame-radius, var(--vg-radius)) - 1px) calc(var(--vg-frame-radius, var(--vg-radius)) - 1px) 0 0;
  }
  .head { display: flex; align-items: baseline; gap: var(--vg-s-4); flex-wrap: wrap; }
  .title { font: var(--vg-heading-weight, 650) var(--vg-title-size, var(--vg-text-lg)) / var(--vg-leading-tight) var(--vg-font-display); text-align: var(--vg-title-align, start); }
  .sub { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
  .empty { color: var(--vg-fg-2); font-size: var(--vg-text-sm); padding: var(--vg-s-5) 0; }
  .empty strong { display: block; color: var(--vg-fg); font-weight: 550; }
  .state { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 550; font-size: var(--vg-text-xs); white-space: nowrap; }
  .state[data-s="done"], .state[data-s="ok"] { color: var(--vg-ok); }
  .state[data-s="failed"] { color: var(--vg-fail); }
  .state[data-s="running"] { color: var(--vg-ink); }
  .state[data-s="needs-you"], .state[data-s="waiting"] { color: var(--vg-costly); }
  .state[data-s="warn"] { color: var(--vg-warn); }
  .state[data-s="queued"], .state[data-s="undone"] { color: var(--vg-fg-2); }
  details > summary {
    list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: var(--vg-s-2);
    min-height: 24px; font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); user-select: none;
  }
  details > summary::-webkit-details-marker { display: none; }
  details > summary:hover { color: var(--vg-fg); }
  details > summary > svg:first-child { transition: transform var(--vg-dur-1) var(--vg-ease-out); }
  details[open] > summary > svg:first-child { transform: rotate(90deg); }
  .chip {
    display: inline-flex; align-items: center; gap: var(--vg-s-3); height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4);
    border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line-strong); border-radius: var(--vg-radius); background: var(--vg-surface);
    font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); cursor: pointer; white-space: nowrap;
    transition: background var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out);
  }
  .chip:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
  .chip:focus-visible { border-radius: var(--vg-radius); }
  .chip .n { font-variant-numeric: tabular-nums; color: var(--vg-fg-3); font-weight: 500; }
  .chip[aria-pressed="true"] { background: var(--vg-ink-soft); border-color: var(--vg-ink); color: var(--vg-ink); }
  .chip[aria-pressed="true"] .n { color: inherit; }
  .chip[data-zero] { color: var(--vg-fg-3); }
  /* A duration set in the mono face ("33 s"): a mono space is as wide as a digit, which reads as a hole. */
  .span { word-spacing: -0.3em; white-space: nowrap; }
  @keyframes vg-after-spin { to { transform: rotate(360deg); } }
  .spin { display: inline-flex; animation: vg-after-spin calc(var(--vg-dur-3) * 4) var(--vg-ease-in-out) infinite; }
  @media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
`;

let sheet;
/** Stylesheet shared by the "after" components (panel, chips, state labels, disclosures). */
export function afterStyles() {
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(AFTER_CSS);
  }
  return sheet;
}
