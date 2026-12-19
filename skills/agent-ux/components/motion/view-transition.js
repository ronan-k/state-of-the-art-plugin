// View transitions: one state of the page morphing into another (a receipt row opening into
// its detail panel). A thin wrapper over document.startViewTransition that
//   - falls back to a plain call where the API is missing,
//   - does a plain call when motion is off (OS preference, or data-reduce-motion),
//   - never leaves a view-transition-name behind.
// Timing lives in motion.css (::view-transition-group uses --vg-dur-3 and --vg-ease-in-out).
import { motionOff, supports } from './_util.js';

let seq = 0;

/** Run `update` (sync or async; it changes the DOM) inside a view transition when possible.
 *    await transition(() => { panel.hidden = false; }, { name: 'open-detail', types: ['forward'] }).finished;
 *  name:  set as data-vg-transition on :root while the transition runs, for CSS that targets one transition.
 *  types: view-transition types (:active-view-transition-type()); ignored where unsupported.
 *  Returns { finished, ready, animated, skip() }. `finished` always resolves, also when the
 *  transition is skipped or `update` is called plainly; a throwing `update` rejects it. */
export function transition(update, { name = '', types = [] } = {}) {
  const run = () => update?.();
  if (!supports.viewTransitions || motionOff()) {
    const done = Promise.resolve().then(run);
    return { finished: done.then(() => {}), ready: done.then(() => {}), animated: false, skip() {} };
  }
  const root = document.documentElement;
  let vt;
  try {
    // The object form (with types) throws a TypeError in engines that only take a callback.
    vt = types.length ? document.startViewTransition({ update: run, types }) : document.startViewTransition(run);
  } catch {
    vt = document.startViewTransition(run);
  }
  if (name) root.dataset.vgTransition = name;
  const cleanup = () => { if (name && root.dataset.vgTransition === name) delete root.dataset.vgTransition; };
  const finished = vt.finished.then(cleanup, (err) => { cleanup(); throw err; });
  const ready = vt.ready.catch(() => {}); // rejects when skipped: not an error for the caller
  return { finished, ready, animated: true, skip: () => vt.skipTransition() };
}

/** Give `el` a view-transition-name (and optionally a class for ::view-transition-group(.class)).
 *  Returns a function that removes exactly what was set. Names must be unique among rendered elements. */
export function nameForTransition(el, name = `vg-vt-${++seq}`, { className = 'vg-morph' } = {}) {
  if (!el) return () => {};
  const before = { name: el.style.viewTransitionName, cls: el.style.getPropertyValue('view-transition-class') };
  el.style.viewTransitionName = name;
  if (className) el.style.setProperty('view-transition-class', className);
  return () => {
    el.style.viewTransitionName = before.name || '';
    if (before.cls) el.style.setProperty('view-transition-class', before.cls);
    else el.style.removeProperty('view-transition-class');
    if (!el.getAttribute('style')) el.removeAttribute('style');
  };
}

/** Morph one element into another: `from` (on screen now) and `to` (on screen after `update`)
 *  share a name for the length of one transition, so the browser animates position and size
 *  between them. `to` may be a function, evaluated after `update`, for elements that do not exist yet.
 *    await morph(row, () => panel, () => showPanel(order)).finished; */
export function morph(from, to, update, opts = {}) {
  const name = opts.morphName || `vg-vt-${++seq}`;
  let clearFrom = nameForTransition(from, name);
  let clearTo = () => {};
  const t = transition(async () => {
    clearFrom();
    clearFrom = () => {};
    await update?.();
    const target = typeof to === 'function' ? to() : to;
    clearTo = nameForTransition(target, name);
  }, opts);
  const cleanup = () => { clearFrom(); clearTo(); };
  return { ...t, finished: t.finished.then(cleanup, (err) => { cleanup(); throw err; }) };
}
