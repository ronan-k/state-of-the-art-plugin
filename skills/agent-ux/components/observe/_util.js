// Pure helpers of the observe library: formatters, scales, statistics, sorting, filtering,
// aggregation and CSV. No DOM anywhere in this file: everything runs under node --test.
import { numberFormat } from '../core/format.js';

/* ---------- formatters (deterministic: no Intl, no locale) ---------- */

const pad2 = (n) => String(n).padStart(2, '0');
const trim0 = (s) => String(s).replace(/\.0+$/, '');
/** "1.2" with the decimal mark of the locale: "1,2" in fr-FR. No locale keeps the point. */
const mark = (s, locale) => (locale ? s.replace('.', numberFormat(locale, { minimumFractionDigits: 1 }).format(1.5).replace(/\d/g, '')) : s);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_MS = 86_400_000;

/** plural(1, 'run') -> "1 run"; plural(3, 'run') -> "3 runs"; plural(2, 'reply', 'replies') */
export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many || one + 's'}`;
}

/** Whole percent of a/b, 0 when b is 0. */
export function pct(a, b) {
  return b > 0 ? Math.round((a / b) * 100) : 0;
}

/** 840 ms, 1.2 s, 12 s, 1 min 20 s, 2 h 05. A dash when there is no value. Components use the wrapper in _base.js, which passes the kit locale. */
export function fmtMs(ms, locale) {
  if (ms == null || !Number.isFinite(Number(ms))) return '–';
  const v = Math.max(0, Number(ms));
  if (v < 1000) return `${Math.round(v)} ms`;
  if (v < 9950) return `${mark(trim0((v / 1000).toFixed(1)), locale)} s`;
  const s = Math.round(v / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${pad2(s % 60)} s`;
  return `${Math.floor(m / 60)} h ${pad2(m % 60)}`;
}

/** Axis form of a duration: 0, 500 ms, 2 s, 1.5 s, 2 min, 1 h. Shorter than fmtMs, for tick labels. */
export function fmtMsAxis(ms, locale) {
  const v = Math.max(0, Number(ms) || 0);
  if (v === 0) return '0';
  if (v < 1000) return `${Math.round(v)} ms`;
  if (v < 60_000) return `${mark(trim0((v / 1000).toFixed(v < 10_000 && v % 1000 ? 1 : 0)), locale)} s`;
  if (v < 3_600_000) return `${mark(trim0((v / 60_000).toFixed(v % 60_000 ? 1 : 0)), locale)} min`;
  return `${mark(trim0((v / 3_600_000).toFixed(v % 3_600_000 ? 1 : 0)), locale)} h`;
}

/**
 * Money in the given locale, by the same rule as core formatMoney (whole amounts from 10 up drop the
 * cents), plus three decimals under ten cents, because a span costs fractions of a cent.
 * fmtCost(0.0124, 'EUR', 'en-US') -> "€0.012"; fmtCost(84, 'EUR', 'fr-FR') -> "84 €".
 * Components use the wrapper in _base.js, which passes the kit locale.
 */
export function fmtCost(n, currency = 'EUR', locale = undefined) {
  if (n == null || !Number.isFinite(Number(n))) return '–';
  const v = Number(n);
  const a = Math.abs(v);
  const digits = a > 0 && a < 0.0995 ? 3 : Number.isInteger(v) && a >= 10 ? 0 : 2;
  return numberFormat(locale, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
}

/** 842, 1.2k, 12.4k, 128k, 1.2M */
export function fmtTokens(n, locale) {
  const v = Math.max(0, Math.round(Number(n) || 0));
  if (v < 1000) return String(v);
  if (v < 100_000) return mark(trim0((Math.floor(v / 100) / 10).toFixed(1)), locale) + 'k';
  if (v < 1_000_000) return Math.round(v / 1000) + 'k';
  return mark(trim0((Math.floor(v / 100_000) / 10).toFixed(1)), locale) + 'M';
}

/** 14:02 (local, zero padded) */
export function clock(t) {
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? '' : `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
/** 16 Dec */
export function dayShort(t) {
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? '' : `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
/** Tue 16 Dec */
export function dayLong(t) {
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? '' : `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
/** 16 Dec 14:02 */
export function dateTime(t) {
  return `${dayShort(t)} ${clock(t)}`.trim();
}
/** Local midnight of the day containing t. */
export function startOfDay(t) {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}
/** Local midnight of the Monday of the week containing t. */
export function startOfWeek(t) {
  const d = new Date(startOfDay(t));
  const back = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back).getTime();
}
const addDays = (t, n) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
};

/* ---------- scales and statistics ---------- */

/** A "nice" step (1, 2, 2.5, 5 × 10^k) at least as large as `raw`. */
export function niceStep(raw) {
  if (!(raw > 0)) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  const n = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return n * pow;
}

/** Ticks from an honest zero up to the first nice value at or above max: niceTicks(0.83) -> [0, 0.25, 0.5, 0.75, 1]. */
export function niceTicks(max, target = 4) {
  const m = max > 0 ? max : 1;
  const step = niceStep(m / target);
  const n = Math.ceil(m / step - 1e-9);
  const out = [];
  for (let i = 0; i <= n; i++) out.push(Number((i * step).toPrecision(12)));
  return out;
}

/** Duration steps that read well on a time axis (ms). */
const TIME_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10_000, 15_000, 30_000, 60_000, 120_000, 300_000, 600_000, 900_000, 1_800_000, 3_600_000, 7_200_000, 14_400_000, 43_200_000, 86_400_000];
export function niceTimeStep(raw) {
  for (const s of TIME_STEPS) if (s >= raw) return s;
  return niceStep(raw);
}

/** Percentile by linear interpolation between closest ranks (p in 0..1). NaN for an empty list. */
export function percentile(values, p) {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return NaN;
  const i = (v.length - 1) * Math.min(1, Math.max(0, p));
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return v[lo] + (v[hi] - v[lo]) * (i - lo);
}

/**
 * Histogram from zero. Bin width is a nice step; values above `clipAt` go to one last
 * overflow bin so a long tail does not flatten the rest (the overflow is drawn and named, not dropped).
 * -> { bins: [{ x0, x1, count, overflow? }], step, max, maxCount, total }
 */
export function histogram(values, { bins = 20, clipAt, step: fixedStep, time = true } = {}) {
  const v = values.filter((x) => Number.isFinite(x) && x >= 0);
  const top = v.length ? Math.max(...v) : 0;
  const limit = clipAt != null && clipAt < top ? clipAt : top;
  const step = fixedStep || (time ? niceTimeStep((limit || 1) / bins) : niceStep((limit || 1) / bins));
  const n = Math.max(1, Math.ceil(limit / step - 1e-9));
  const out = Array.from({ length: n }, (_, i) => ({ x0: i * step, x1: (i + 1) * step, count: 0 }));
  let over = 0;
  for (const x of v) {
    const i = Math.floor(x / step);
    if (i >= n) {
      if (x <= n * step) out[n - 1].count++; // the top edge belongs to the last bin
      else over++;
    } else out[i].count++;
  }
  if (over) out.push({ x0: n * step, x1: top, count: over, overflow: true });
  return { bins: out, step, max: n * step, maxCount: Math.max(0, ...out.map((b) => b.count)), total: v.length };
}

/**
 * Histogram on a log scale: the same number of bins in every decade, so 300 ms and 30 s fit on one axis
 * and several series can share it. Values outside [min, max] go to the first or last bin.
 * -> { bins: [{ x0, x1, count }], maxCount, total, min, max }
 */
export function logHistogram(values, { min = 100, max = 60_000, perDecade = 5 } = {}) {
  const v = values.filter((x) => Number.isFinite(x) && x > 0);
  const lo = Math.log10(min);
  const n = Math.max(1, Math.round((Math.log10(max) - lo) * perDecade));
  const bins = Array.from({ length: n }, (_, i) => ({ x0: 10 ** (lo + i / perDecade), x1: 10 ** (lo + (i + 1) / perDecade), count: 0 }));
  for (const x of v) bins[Math.min(n - 1, Math.max(0, Math.floor((Math.log10(x) - lo) * perDecade)))].count++;
  return { bins, maxCount: Math.max(0, ...bins.map((b) => b.count)), total: v.length, min, max };
}

/** { n, p50, p95, max, min } of a list of numbers. */
export function summarize(values) {
  const v = values.filter((x) => Number.isFinite(x));
  return {
    n: v.length,
    p50: percentile(v, 0.5),
    p95: percentile(v, 0.95),
    min: v.length ? Math.min(...v) : NaN,
    max: v.length ? Math.max(...v) : NaN,
  };
}

/* ---------- run table: sort and filter ---------- */

export const RUN_STATUS = {
  done: { label: 'Done', icon: 'circle-check', s: 'ok' },
  failed: { label: 'Failed', icon: 'circle-x', s: 'failed' },
  timeout: { label: 'Timed out', icon: 'clock', s: 'failed' },
  stopped: { label: 'Stopped', icon: 'stop', s: 'queued' },
  running: { label: 'Running', icon: 'circle-dot', s: 'running' },
};

export const RUN_COLUMNS = {
  status: (r) => r.status,
  goal: (r) => (r.goal || '').toLowerCase(),
  startedAt: (r) => r.startedAt,
  durationMs: (r) => r.durationMs,
  steps: (r) => r.steps,
  approvals: (r) => r.approvals?.asked ?? 0,
  undone: (r) => r.undone ?? 0,
  cost: (r) => r.costTotal ?? (r.cost ? (r.cost.model || 0) + (r.cost.tools || 0) : 0),
};

/** Stable sort by a column; missing values go last whatever the direction. Returns a new array. */
export function sortRows(rows, key, dir = 'asc', columns = RUN_COLUMNS) {
  const get = columns[key] || ((r) => r[key]);
  const sign = dir === 'desc' ? -1 : 1;
  return rows
    .map((r, i) => ({ r, i, v: get(r) }))
    .sort((a, b) => {
      const an = a.v == null || (typeof a.v === 'number' && Number.isNaN(a.v));
      const bn = b.v == null || (typeof b.v === 'number' && Number.isNaN(b.v));
      if (an || bn) return an === bn ? a.i - b.i : an ? 1 : -1;
      if (a.v < b.v) return -sign;
      if (a.v > b.v) return sign;
      return a.i - b.i;
    })
    .map((x) => x.r);
}

/** Every word of the query must appear somewhere in the run's goal, id, agent, customer or task type. */
export function matchesRun(run, q) {
  const words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [run.goal, run.id, run.agent, run.customer, run.taskLabel, run.order && '#' + run.order].filter(Boolean).join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
}

/** filterRuns(runs, { status: 'failed', q: 'durand', range: { start, end } }) */
export function filterRuns(runs, { status = 'all', q = '', range = null } = {}) {
  return runs.filter(
    (r) =>
      (status === 'all' || !status || r.status === status) &&
      (!range || (r.startedAt >= range.start && r.startedAt < range.end)) &&
      matchesRun(r, q)
  );
}

/** { all, done, failed, … } after the text and range filters, so the chips show what a click would give. */
export function statusCounts(runs, { q = '', range = null } = {}) {
  const out = { all: 0 };
  for (const r of filterRuns(runs, { q, range })) {
    out.all++;
    out[r.status] = (out[r.status] || 0) + 1;
  }
  return out;
}

export function nextSort(current, key, defaults = {}) {
  if (current.key !== key) return { key, dir: defaults[key] || 'asc' };
  return { key, dir: current.dir === 'asc' ? 'desc' : 'asc' };
}

/* ---------- cost over time ---------- */

/**
 * Spend per day or week, split into series. Periods with no run are present with zeros:
 * a quiet day is a fact, not a gap to hide.
 * runs: [{ startedAt, agent, cost: { model, tools } }]
 * -> { buckets: [{ start, end, label, long, parts: { [series]: n }, total, runs }], series: [{ id, label, total }], total, max }
 */
export function costBuckets(runs, { period = 'day', by = 'category', now, days = 30 } = {}) {
  const end = now ?? Math.max(0, ...runs.map((r) => r.startedAt));
  const first = startOfDay(addDays(startOfDay(end), -(days - 1)));
  const buckets = [];
  if (period === 'week') {
    for (let s = startOfWeek(first); s <= end; s = addDays(s, 7)) {
      buckets.push({ start: s, end: addDays(s, 7), label: dayShort(s), long: `Week of ${dayShort(s)}` });
    }
  } else {
    for (let s = first; s <= end; s = addDays(s, 1)) {
      buckets.push({ start: s, end: addDays(s, 1), label: dayShort(s), long: dayLong(s) });
    }
  }
  const seriesTotals = new Map();
  if (by === 'category') {
    seriesTotals.set('model', 0);
    seriesTotals.set('tools', 0);
  }
  for (const b of buckets) {
    b.parts = {};
    b.total = 0;
    b.runs = 0;
  }
  for (const r of runs) {
    if (r.startedAt < first || r.startedAt > end) continue;
    const b = buckets.find((x) => r.startedAt >= x.start && r.startedAt < x.end);
    if (!b) continue;
    const parts = by === 'agent'
      ? { [r.agent || 'Unknown agent']: (r.cost?.model || 0) + (r.cost?.tools || 0) }
      : { model: r.cost?.model || 0, tools: r.cost?.tools || 0 };
    for (const [k, v] of Object.entries(parts)) {
      b.parts[k] = (b.parts[k] || 0) + v;
      b.total += v;
      seriesTotals.set(k, (seriesTotals.get(k) || 0) + v);
    }
    b.runs++;
  }
  const LABEL = { model: 'Model', tools: 'Tools' };
  let series = [...seriesTotals].map(([id, total]) => ({ id, label: LABEL[id] || id, total }));
  if (by === 'agent') series.sort((a, b) => b.total - a.total);
  // The first period of a week view may start before the range: say so rather than pretend it is whole.
  if (period === 'week' && buckets.length && buckets[0].start < first) buckets[0].partial = true;
  if (period === 'week' && buckets.length && buckets[buckets.length - 1].end > end) buckets[buckets.length - 1].partial = true;
  return {
    buckets,
    series,
    total: series.reduce((s, x) => s + x.total, 0),
    max: Math.max(0, ...buckets.map((b) => b.total)),
  };
}

/* ---------- eval scorecard ---------- */

/**
 * suite: { graders: [{ id, label, short? }], cases: [{ id, title, input }],
 *          results: { [version]: { [caseId]: { output, grades: { [graderId]: { pass, reason } } } } } }
 * A grade is pass or fail, nothing in between; a missing grade is "not run" and is not counted.
 * The baseline is compared on the SAME cases only: a case one version did not run is left out of both counts.
 */
export function scorecard(suite, version, baseline) {
  const res = suite?.results?.[version] || {};
  const base = baseline && baseline !== version ? suite?.results?.[baseline] : null;
  const graders = (suite?.graders || []).map((g) => ({ ...g, pass: 0, total: 0, basePass: 0, baseTotal: 0 }));
  const gById = new Map(graders.map((g) => [g.id, g]));
  const regressions = [];
  const fixes = [];
  let casesPassed = 0;
  let casesRun = 0;
  let basePassed = 0;
  let baseRun = 0;
  const rows = (suite?.cases || []).map((c) => {
    const mine = res[c.id]?.grades || null;
    const theirs = base?.[c.id]?.grades || null;
    let all = mine ? true : null;
    let baseAll = theirs ? true : null;
    const cells = graders.map((g) => {
      const m = mine?.[g.id];
      const t = theirs?.[g.id];
      const pass = m ? !!m.pass : null;
      const basePass = t ? !!t.pass : null;
      if (pass !== null) {
        g.total++;
        if (pass) g.pass++;
        else all = false;
      }
      if (basePass !== null && baseAll !== null && !basePass) baseAll = false;
      let change = 'same';
      if (base && pass !== null && basePass !== null) {
        gById.get(g.id).baseTotal++;
        if (basePass) gById.get(g.id).basePass++;
        if (basePass && !pass) change = 'regression';
        else if (!basePass && pass) change = 'fix';
      } else if (base && pass !== null && basePass === null) change = 'new';
      const cell = { caseId: c.id, graderId: g.id, pass, basePass, change, reason: m?.reason || '', baseReason: t?.reason || '' };
      if (change === 'regression') regressions.push({ caseId: c.id, caseTitle: c.title, graderId: g.id, graderLabel: g.label });
      if (change === 'fix') fixes.push({ caseId: c.id, caseTitle: c.title, graderId: g.id, graderLabel: g.label });
      return cell;
    });
    if (all !== null) {
      casesRun++;
      if (all) casesPassed++;
    }
    if (mine && theirs) {
      baseRun++;
      if (baseAll) basePassed++;
    }
    return { case: c, cells, pass: all, basePass: baseAll };
  });
  return {
    version, baseline: base ? baseline : null,
    graders, rows, regressions, fixes,
    casesPassed, casesRun,
    basePassed: base ? basePassed : null, baseRun: base ? baseRun : null,
  };
}

/** "17 of 20" */
export const countOf = (a, b) => `${a} of ${b}`;

/** "3 regressions, 5 fixes" / "No regression, 1 fix" */
export function changeSummary(card) {
  const r = card.regressions.length;
  const f = card.fixes.length;
  return `${r ? plural(r, 'regression') : 'No regression'}, ${f ? plural(f, 'fix', 'fixes') : 'no fix'}`;
}

/* ---------- tool health ---------- */

/**
 * calls: [{ tool, tier, ms, status: 'ok'|'failed'|'timeout', at, approval?: 'approved'|'edited'|'refused'|'expired' }]
 * -> one row per tool, most called first. `flag` is a plain sentence when the approvals of a tool are
 * edited or refused so often that the agent's proposal, not the human, is the thing to fix.
 */
export function toolHealth(calls, { smellAt = 0.25, minApprovals = 8, buckets = 12 } = {}) {
  const by = new Map();
  let t0 = Infinity;
  let t1 = -Infinity;
  for (const c of calls) {
    if (!by.has(c.tool)) by.set(c.tool, []);
    by.get(c.tool).push(c);
    if (c.at < t0) t0 = c.at;
    if (c.at > t1) t1 = c.at;
  }
  const span = Math.max(1, t1 - t0);
  const rows = [...by].map(([tool, list]) => {  // eslint-disable-line prefer-const
    // An approval that was refused leaves a record with called: false: it counts for approvals, not for calls.
    const all = list;
    list = list.filter((c) => c.called !== false);
    const errors = list.filter((c) => c.status !== 'ok').length;
    const timeouts = list.filter((c) => c.status === 'timeout').length;
    const asked = all.filter((c) => c.approval && c.approval !== 'auto').length;
    const edited = all.filter((c) => c.approval === 'edited').length;
    const refused = all.filter((c) => c.approval === 'refused' || c.approval === 'expired').length;
    const ms = list.map((c) => c.ms);
    const series = Array.from({ length: buckets }, () => []);
    for (const c of list) series[Math.min(buckets - 1, Math.floor(((c.at - t0) / span) * buckets))].push(c.ms);
    const row = {
      tool, tier: all[0].tier || 'read',
      calls: list.length, errors, timeouts,
      errorRate: list.length ? errors / list.length : 0,
      p50: percentile(ms, 0.5), p95: percentile(ms, 0.95),
      p95Series: series.map((b) => (b.length ? percentile(b, 0.95) : null)),
      asked, approvalShare: all.length ? asked / all.length : 0,
      edited, refused,
      editRate: asked ? edited / asked : 0,
      refuseRate: asked ? refused / asked : 0,
      flag: '',
    };
    if (asked >= minApprovals && row.editRate >= smellAt) {
      row.flag = `People change ${pct(edited, asked)}% of ${tool} requests before approving them (${countOf(edited, asked)}). The agent's proposal is the problem here: look at how it fills in the arguments.`;
    } else if (asked >= minApprovals && row.refuseRate >= smellAt) {
      row.flag = `People refuse ${pct(refused, asked)}% of ${tool} requests (${countOf(refused, asked)}). The agent is asking for things it should not attempt.`;
    }
    return row;
  });
  return rows.sort((a, b) => b.calls - a.calls || a.tool.localeCompare(b.tool));
}

/** Points of a sparkline in a w×h box; nulls (no call in that period) are skipped. Zero-based so heights compare. */
export function sparkPoints(series, w, h, padY = 3) {
  const vals = series.filter((v) => v != null);
  if (!vals.length) return [];
  const max = Math.max(...vals) || 1;
  const n = series.length;
  const out = [];
  series.forEach((v, i) => {
    if (v == null) return;
    const x = n === 1 ? w / 2 : (i / (n - 1)) * (w - 4) + 2;
    const y = h - padY - (v / max) * (h - padY * 2);
    out.push([Number(x.toFixed(1)), Number(y.toFixed(1)), v, i]);
  });
  return out;
}

/* ---------- autonomy ledger ---------- */

export const LEVELS = [
  { id: 'watch', label: 'Watch only', short: 'Watch' },
  { id: 'propose', label: 'Propose', short: 'Propose' },
  { id: 'approve', label: 'Act after approval', short: 'Approve' },
  { id: 'alone', label: 'Act alone', short: 'Alone' },
];
export const levelIndex = (id) => Math.max(0, LEVELS.findIndex((l) => l.id === id));
export const levelLabel = (id) => LEVELS[levelIndex(id)].label;

/** 'raised' | 'lowered' | 'set' (first entry, or no real change) */
export function changeDirection(entry) {
  if (!entry.from || entry.from === entry.to) return 'set';
  return levelIndex(entry.to) > levelIndex(entry.from) ? 'raised' : 'lowered';
}

/**
 * One step line per task type over [from, to].
 * entries: [{ id, taskType, at, from?, to, by, evidence?, note? }]
 * -> [{ taskType, current, segments: [{ start, end, level }], changes: [entry + direction] }]
 * Before its first entry a type has no known level: no line is drawn there.
 */
export function ledgerLines(entries, taskTypes, { from, to }) {
  return taskTypes.map((tt) => {
    const mine = entries.filter((e) => e.taskType === tt.id).sort((a, b) => a.at - b.at);
    const segments = [];
    let level = null;
    let cursor = from;
    for (const e of mine) {
      if (e.at <= from) {
        level = e.to;
        continue;
      }
      if (e.at > to) break;
      if (level === null && e.from) level = e.from;
      if (level !== null && e.at > cursor) segments.push({ start: cursor, end: e.at, level });
      level = e.to;
      cursor = e.at;
    }
    if (level !== null && cursor < to) segments.push({ start: cursor, end: to, level });
    return {
      taskType: tt,
      current: level,
      segments,
      changes: mine.filter((e) => e.at > from && e.at <= to).map((e) => ({ ...e, direction: changeDirection(e) })),
    };
  });
}

/** "8 of 38 actions undone (21%) over 38 runs" from { runs, actions, undone, approvals?, edited? } */
export function evidenceText(ev) {
  if (!ev) return 'No evidence recorded';
  const parts = [];
  if (ev.actions != null) parts.push(`${countOf(ev.undone || 0, ev.actions)} actions undone (${pct(ev.undone || 0, ev.actions)}%)`);
  if (ev.approvals) parts.push(`${countOf(ev.edited || 0, ev.approvals)} approvals edited (${pct(ev.edited || 0, ev.approvals)}%)`);
  const head = parts.join(', ') || 'No action yet';
  return ev.runs != null ? `${head} over ${plural(ev.runs, 'run')}` : head;
}

/* ---------- audit log ---------- */

export const DECISIONS = {
  approved: { label: 'Approved', icon: 'check' },
  edited: { label: 'Edited, then approved', icon: 'edit' },
  refused: { label: 'Refused', icon: 'x' },
  expired: { label: 'Request expired', icon: 'clock' },
  auto: { label: 'Acted alone', icon: 'agent' },
};

/** Keys whose value differs between two argument objects: [{ key, before, after }] */
export function argChanges(before, after) {
  if (!after) return [];
  const keys = [...new Set([...Object.keys(before || {}), ...Object.keys(after)])];
  return keys
    .filter((k) => JSON.stringify(before?.[k]) !== JSON.stringify(after[k]))
    .map((k) => ({ key: k, before: before?.[k], after: after[k] }));
}

export function filterAudit(entries, { decision = 'all', tool = 'all', q = '' } = {}) {
  const words = String(q).toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((e) => {
    if (decision !== 'all' && e.decision !== decision) return false;
    if (tool !== 'all' && e.tool !== tool) return false;
    if (!words.length) return true;
    const hay = [e.action, e.target, e.by, e.agent, e.tool, e.receiptId, e.runId, e.hash, JSON.stringify(e.argsBefore || {})].filter(Boolean).join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/* ---------- CSV ---------- */

/**
 * One CSV cell. Quotes when the value holds a comma, a quote, a line break or outer spaces; doubles quotes;
 * objects become JSON. A text cell that starts with = + - @ (or a tab) gets a leading apostrophe so a
 * spreadsheet shows it instead of running it as a formula.
 */
export function csvEscape(v) {
  if (v == null) return '';
  let s;
  if (typeof v === 'object') s = v instanceof Date ? v.toISOString() : JSON.stringify(v);
  else s = String(v);
  if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]|^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** toCsv(rows, [{ key, label, get? }]) with a header line and CRLF line ends (RFC 4180). */
export function toCsv(rows, columns) {
  const head = columns.map((c) => csvEscape(c.label ?? c.key)).join(',');
  const body = rows.map((r) => columns.map((c) => csvEscape(c.get ? c.get(r) : r[c.key])).join(','));
  return [head, ...body].join('\r\n') + '\r\n';
}

export const AUDIT_CSV_COLUMNS = [
  { key: 'seq', label: 'seq' },
  { key: 'at', label: 'at', get: (e) => new Date(e.at).toISOString() },
  { key: 'decision', label: 'decision' },
  { key: 'by', label: 'decided_by' },
  { key: 'agent', label: 'agent' },
  { key: 'tool', label: 'tool' },
  { key: 'action', label: 'action' },
  { key: 'target', label: 'target' },
  { key: 'argsBefore', label: 'args_proposed' },
  { key: 'argsAfter', label: 'args_after_edit' },
  { key: 'runId', label: 'run_id' },
  { key: 'receiptId', label: 'receipt_id' },
  { key: 'prev', label: 'prev_hash' },
  { key: 'hash', label: 'hash' },
];

/* ---------- small things shared by components ---------- */

/** Clamp a number. */
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Group a list: groupBy(items, (i) => i.reason) -> [{ key, items }] in first-seen order. */
export function groupBy(list, keyOf) {
  const m = new Map();
  for (const it of list) {
    const k = keyOf(it);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(it);
  }
  return [...m].map(([key, items]) => ({ key, items }));
}

export const FEEDBACK_KINDS = {
  'thumbs-down': { label: 'Thumbs down', icon: 'thumbdown' },
  why: { label: 'Asked why', icon: 'info' },
  undo: { label: 'Undone', icon: 'undo' },
};

/** Feedback grouped by reason, biggest group first; ties keep first-seen order. */
export function feedbackGroups(items, { only = 'all' } = {}) {
  const list = only === 'open' ? items.filter((i) => !i.evalCaseId) : only === 'done' ? items.filter((i) => i.evalCaseId) : items;
  return groupBy(list, (i) => i.reason || 'No reason given')
    .map((g, i) => ({ ...g, i, inEvals: g.items.filter((x) => x.evalCaseId).length }))
    .sort((a, b) => b.items.length - a.items.length || a.i - b.i);
}
