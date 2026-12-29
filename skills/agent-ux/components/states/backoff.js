// Retry timing. DOM-free.
import { realClock } from './clock.js';

/** Wait before retry number `attempt` (1-based): base, base×factor, … capped at max. */
export function backoffDelay(attempt, { base = 1000, factor = 2, max = 30000 } = {}) {
  return Math.min(max, Math.round(base * factor ** Math.max(0, attempt - 1)));
}

/**
 * Counts failed attempts and schedules the next try with a visible countdown.
 *   const r = createRetry({ run: () => save(), maxAttempts: 5 });
 *   r.fail();   // attempt 1 failed: waits 1 s, then calls run(); a rejected run() counts as the next failure
 *   r.now();    // the user pressed "Try again": skip the wait
 * state: { attempt, waiting, remainingMs, running, exhausted }
 */
export function createRetry({ run, base = 1000, factor = 2, max = 30000, maxAttempts = 5, tick = 1000, clock = realClock } = {}) {
  let state = { attempt: 0, waiting: false, remainingMs: 0, running: false, exhausted: false };
  const subs = new Set();
  let timer = null;
  let dueAt = 0;
  let gen = 0;

  const set = (patch) => {
    state = { ...state, ...patch };
    for (const fn of [...subs]) fn(state);
  };
  const stop = () => {
    clock.clearTimeout(timer);
    timer = null;
  };

  function step() {
    const left = dueAt - clock.now();
    if (left <= 0) return fire(false);
    set({ remainingMs: left });
    timer = clock.setTimeout(step, Math.min(tick, left));
  }

  function fire(manual) {
    stop();
    const mine = ++gen;
    set({ waiting: false, remainingMs: 0, running: true });
    let out;
    try { out = run?.({ attempt: state.attempt, manual }); } catch (e) { out = Promise.reject(e); }
    if (out && typeof out.then === 'function') {
      out.then(
        () => { if (mine === gen) api.reset(); },
        () => { if (mine === gen) api.fail(); }
      );
    }
  }

  const api = {
    get state() { return state; },
    /** Show the countdown for a given number of failures so far. 0 clears it. */
    schedule(attempt) {
      stop();
      gen++;
      if (attempt <= 0) return set({ attempt: 0, waiting: false, remainingMs: 0, running: false, exhausted: false });
      if (maxAttempts > 0 && attempt >= maxAttempts) {
        return set({ attempt, waiting: false, remainingMs: 0, running: false, exhausted: true });
      }
      dueAt = clock.now() + backoffDelay(attempt, { base, factor, max });
      set({ attempt, waiting: true, running: false, exhausted: false, remainingMs: dueAt - clock.now() });
      timer = clock.setTimeout(step, Math.min(tick, dueAt - clock.now()));
    },
    /** The last try failed. */
    fail() { api.schedule(state.attempt + 1); },
    /** Try immediately. */
    now() { fire(true); },
    /** Stop counting down; nothing runs until now() or schedule(). */
    cancel() {
      stop();
      gen++;
      set({ waiting: false, remainingMs: 0, running: false });
    },
    /** It worked. */
    reset() { api.schedule(0); },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
  return api;
}
