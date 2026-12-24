// Toast queue. DOM-free: who is visible, who waits, whose timer runs.
import { realClock } from './clock.js';

/**
 * Rules:
 *  - at most `max` toasts visible; the rest wait and their timers have not started
 *  - tone 'error' never auto-dismisses
 *  - pause(reason)/resume(reason) freeze every running timer (hover, focus, hidden tab);
 *    timers restart only when no reason is left, with the time they had remaining
 */
export function createToastQueue({ max = 3, duration = 5000, actionDuration = 8000, clock = realClock } = {}) {
  let visible = [];
  let queued = [];
  let uid = 0;
  const pauses = new Set();
  const subs = new Set();

  const notify = () => {
    const s = api.state;
    for (const fn of [...subs]) fn(s);
  };

  function start(t) {
    if (!t.timed || pauses.size || t.timer != null) return;
    t.startedAt = clock.now();
    t.timer = clock.setTimeout(() => {
      t.timer = null;
      t.remaining = 0;
      api.dismiss(t.id, 'timeout');
    }, t.remaining);
  }
  function halt(t) {
    if (t.timer == null) return;
    clock.clearTimeout(t.timer);
    t.timer = null;
    t.remaining = Math.max(0, t.remaining - (clock.now() - t.startedAt));
  }
  function promote() {
    while (visible.length < max && queued.length) {
      const t = queued.shift();
      visible.push(t);
      start(t);
    }
  }
  const find = (id) => visible.find((t) => t.id === id) || queued.find((t) => t.id === id);

  const api = {
    get state() { return { visible: [...visible], queued: [...queued], paused: pauses.size > 0 }; },
    /** Add a toast. Returns its id. Reusing an id updates that toast instead of stacking a copy. */
    add({ id, message, detail = '', tone = 'info', action = null, duration: d, countdown = false, onDismiss = null } = {}) {
      const existing = id != null && find(id);
      if (existing) {
        Object.assign(existing, { message, detail, tone, action, countdown, onDismiss });
        notify();
        return existing.id;
      }
      const ms = tone === 'error' ? 0 : d ?? (action ? actionDuration : duration);
      const timed = Number.isFinite(ms) && ms > 0;
      const t = {
        id: id ?? `t${++uid}`, message, detail, tone, action, countdown, onDismiss,
        timed, duration: timed ? ms : 0, remaining: timed ? ms : 0, startedAt: 0, timer: null,
      };
      if (visible.length < max) { visible.push(t); start(t); } else queued.push(t);
      notify();
      return t.id;
    },
    /** Remove a toast. reason: 'timeout' | 'action' | 'dismiss'. */
    dismiss(id, reason = 'dismiss') {
      const t = find(id);
      if (!t) return false;
      halt(t);
      visible = visible.filter((x) => x !== t);
      queued = queued.filter((x) => x !== t);
      promote();
      notify();
      t.onDismiss?.(reason);
      return true;
    },
    /** Run a toast's action (Undo), then remove it. */
    act(id) {
      const t = find(id);
      if (!t) return false;
      const fn = t.action?.onAction;
      api.dismiss(id, 'action');
      fn?.();
      return true;
    },
    pause(reason = 'user') {
      const was = pauses.size;
      pauses.add(reason);
      if (!was) { visible.forEach(halt); notify(); }
    },
    resume(reason = 'user') {
      if (!pauses.delete(reason) || pauses.size) return;
      visible.forEach(start);
      notify();
    },
    /** ms left before a toast leaves on its own; 0 for persistent ones. */
    remaining(id) {
      const t = find(id);
      if (!t || !t.timed) return 0;
      return t.timer == null ? t.remaining : Math.max(0, t.remaining - (clock.now() - t.startedAt));
    },
    clear() {
      for (const t of [...visible, ...queued]) api.dismiss(t.id, 'dismiss');
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
  return api;
}
