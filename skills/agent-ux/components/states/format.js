// Text formatting for states. DOM-free.

/** plural(1, 'refund') → 'refund'; plural(3, 'refund') → 'refunds'; plural(2, 'entry', 'entries') */
export const plural = (n, one, many) => (Number(n) === 1 ? one : many || `${one}s`);

/** 4 s · 1 min 05 s · 2 h 03 min */
export function formatElapsed(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

/** Countdown as minutes:seconds (4:59, 0:09), rounded up so it never reads 0:00 while time is left. */
export function formatCountdown(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Spoken countdown: "5 minutes", "1 minute", "40 seconds". */
export function spokenCountdown(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s >= 60) {
    const m = Math.round(s / 60);
    return `${m} ${plural(m, 'minute')}`;
  }
  return `${s} ${plural(s, 'second')}`;
}

export const percentOf = (value, max) => (max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0);

/**
 * The words for a progress indicator.
 * Returns { numbers, valueText, percent }: `numbers` sits next to the label, `valueText` is aria-valuetext.
 *
 *   bar              7 of 12 refunds          "7 of 12 refunds, 58%"
 *   bar, no unit     58%                      "58%"
 *   indeterminate    12 s elapsed             "Exporting report, 12 s elapsed"
 *   steps            Step 2 of 4              "Step 2 of 4: Checking balances"
 *   done             12 of 12 refunds         "Done: 12 of 12 refunds"
 *   failed           Stopped at 7 of 12       "Stopped at 7 of 12 refunds"
 */
export function progressText({ variant = 'bar', state = 'running', value = 0, max = 100, unit = '', units = '', label = '', elapsedMs = 0, steps = [], step = 0 } = {}) {
  if (variant === 'steps') {
    const n = steps.length || max;
    const i = Math.min(Math.max(step, 0), n);
    const name = steps[i - 1] || '';
    if (state === 'done') return { numbers: `${n} of ${n} steps`, valueText: `Done: all ${n} steps`, percent: 100 };
    const numbers = state === 'failed' ? `Stopped at step ${i} of ${n}` : `Step ${i} of ${n}`;
    return { numbers, valueText: name ? `${numbers}: ${name}` : numbers, percent: percentOf(Math.max(0, i - 1), n) };
  }
  if (variant === 'indeterminate') {
    const t = formatElapsed(elapsedMs);
    if (state === 'done') return { numbers: `Done in ${t}`, valueText: label ? `${label}: done in ${t}` : `Done in ${t}`, percent: 100 };
    if (state === 'failed') return { numbers: `Stopped after ${t}`, valueText: label ? `${label}: stopped after ${t}` : `Stopped after ${t}`, percent: 0 };
    const numbers = `${t} elapsed`;
    return { numbers, valueText: label ? `${label}, ${numbers}` : numbers, percent: 0 };
  }
  const v = Math.min(Math.max(value, 0), max);
  const percent = percentOf(v, max);
  if (!unit) {
    const numbers = `${percent}%`;
    return { numbers, valueText: state === 'done' ? 'Done' : state === 'failed' ? `Stopped at ${percent}%` : numbers, percent };
  }
  const count = `${v} of ${max} ${plural(max, unit, units)}`;
  if (state === 'done') return { numbers: count, valueText: `Done: ${count}`, percent };
  if (state === 'failed') return { numbers: `Stopped at ${v} of ${max}`, valueText: `Stopped at ${count}`, percent };
  return { numbers: count, valueText: `${count}, ${percent}%`, percent };
}

/** "Loaded 12 orders" / "Loaded 1 order" / "No orders" / "Couldn't load orders" */
export function asyncMessage(state, { label = 'items', labelOne = '', count = -1 } = {}) {
  const noun = count === 1 && labelOne ? labelOne : label;
  switch (state) {
    case 'loading': return `Loading ${label}…`;
    case 'refreshing': return `Updating ${label}…`;
    case 'ready': return count >= 0 ? `Loaded ${count} ${noun}` : `Loaded ${label}`;
    case 'partial': return count >= 0 ? `Loaded ${count} ${noun}. Some couldn’t be loaded.` : `Loaded some ${label}. Some couldn’t be loaded.`;
    case 'empty': return `No ${label}`;
    case 'error': return `Couldn’t load ${label}`;
    default: return '';
  }
}

/**
 * What <vg-inline-edit> shows for a state. `draft` is the unsaved text, or null when no edit has started
 * (state set from markup): the saved value stands in for it, so no state ever shows an empty field.
 * → { text: the read view's text ('' means show the placeholder), field: the input's value }
 */
export function inlineEditText(state, value, draft) {
  const saved = value ?? '';
  const typed = draft ?? saved;
  return { text: state === 'saving' ? typed : saved, field: typed };
}
