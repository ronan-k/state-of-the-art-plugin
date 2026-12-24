// State machine for one async resource. DOM-free.
//
//   idle → loading → ready | empty | error | partial
//   ready/partial → refreshing (the stale data stays visible) → ready | empty | error | partial
//
// Two fields matter to a view:
//   status  what is really happening            ('loading' the instant run() is called)
//   view    what the screen should show now     (flicker rules applied)
//
// Flicker rules: no loading UI before `delay` ms; once shown it stays at least `minVisible` ms.
// Latest wins: a new run() aborts the previous request and its result is ignored.
import { realClock } from './clock.js';

export const defaultIsEmpty = (d) =>
  d == null || (Array.isArray(d) ? d.length === 0 : Array.isArray(d.items) ? d.items.length === 0 : false);

/** Partial: the load returned data plus a non-empty `failed` list. */
export const defaultIsPartial = (d) => !!d && !Array.isArray(d) && Array.isArray(d.failed) && d.failed.length > 0;

/** Number of items in a result, for "Loaded 12 orders". */
export const countOf = (d) => (Array.isArray(d) ? d.length : d && Array.isArray(d.items) ? d.items.length : d == null ? 0 : 1);

/**
 * @param {object} o
 * @param {(ctx: {signal: AbortSignal, attempt: number}) => Promise<any>} o.load
 * @param {(data: any) => boolean} [o.isEmpty]
 * @param {(data: any) => boolean} [o.isPartial]
 * @param {number} [o.delay=150]       ms before any loading UI
 * @param {number} [o.minVisible=400]  ms the loading UI stays once shown
 */
export function createAsync({ load, isEmpty = defaultIsEmpty, isPartial = defaultIsPartial, delay = 150, minVisible = 400, clock = realClock } = {}) {
  let state = { status: 'idle', view: 'idle', data: undefined, error: null, attempt: 0, busy: false, stale: false };
  const subs = new Set();
  let seq = 0;
  let ctrl = null;
  let delayTimer = null;
  let holdTimer = null;
  let shownAt = null; // when the loading UI appeared; null while it is not on screen
  let settled = 'idle'; // last status that was not loading/refreshing
  let waiters = [];

  const set = (patch) => {
    state = { ...state, ...patch };
    for (const fn of [...subs]) fn(state);
  };
  const flush = () => {
    const w = waiters;
    waiters = [];
    for (const r of w) r(state);
  };

  function settle(mine, patch) {
    if (mine !== seq) return;
    clock.clearTimeout(delayTimer);
    delayTimer = null;
    const apply = () => {
      holdTimer = null;
      if (mine !== seq) return;
      shownAt = null;
      settled = patch.status;
      set({ ...patch, view: patch.status, busy: false });
      flush();
    };
    const left = shownAt == null ? 0 : minVisible - (clock.now() - shownAt);
    if (left > 0) holdTimer = clock.setTimeout(apply, left);
    else apply();
  }

  function run() {
    const mine = ++seq;
    ctrl?.abort();
    ctrl = new AbortController();
    clock.clearTimeout(holdTimer);
    holdTimer = null;
    clock.clearTimeout(delayTimer);
    const status = settled === 'ready' || settled === 'partial' ? 'refreshing' : 'loading';
    if (shownAt == null) {
      delayTimer = clock.setTimeout(() => {
        delayTimer = null;
        if (mine !== seq) return;
        shownAt = clock.now();
        set({ view: status });
      }, delay);
    }
    set({ status, busy: true });
    const done = new Promise((r) => waiters.push(r));
    const { signal } = ctrl;
    Promise.resolve()
      .then(() => load({ signal, attempt: state.attempt }))
      .then(
        (data) => {
          const next = isEmpty(data) ? 'empty' : isPartial(data) ? 'partial' : 'ready';
          settle(mine, { status: next, data, error: null, attempt: 0, stale: false });
        },
        (error) => settle(mine, { status: 'error', error, stale: state.data !== undefined })
      );
    return done;
  }

  return {
    get state() { return state; },
    /** Start (or restart) the request. Resolves with the state once this or a later run settles. */
    run,
    /** Run again after an error, counting the attempt. */
    retry() {
      set({ attempt: state.attempt + 1 });
      return run();
    },
    /** Drop the request in flight and go back to what was on screen. */
    cancel() {
      seq++;
      ctrl?.abort();
      clock.clearTimeout(delayTimer);
      clock.clearTimeout(holdTimer);
      delayTimer = holdTimer = null;
      shownAt = null;
      set({ status: settled, view: settled, busy: false });
      flush();
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}
