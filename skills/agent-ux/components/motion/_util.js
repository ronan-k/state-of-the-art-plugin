// DOM helpers shared by the motion components. The core has no equivalent, so they live here.
// The rule they implement: tokens are the single source of timing. A component never asks
// "is reduced motion on?" in two places; it reads the duration token, and 0 means "do not move".

const DURATION_TOKENS = [
  '--vg-dur-1', '--vg-dur-2', '--vg-dur-3',
  '--vg-spring-snappy-dur', '--vg-spring-gentle-dur', '--vg-spring-firm-dur', '--vg-spring-playful-dur', '--vg-brand-overshoot-dur',
  '--vg-stagger-step', '--vg-stagger-max',
];

/** "120ms" | "0.2s" -> 120 | 200. Anything else -> NaN. */
export function parseTime(v) {
  const m = String(v || '').trim().match(/^(-?\d*\.?\d+)(ms|s)$/);
  return m ? Number(m[1]) * (m[2] === 's' ? 1000 : 1) : NaN;
}

/** Computed value of a custom property on `el` (inherits through shadow roots). */
export function tokenValue(el, name) {
  return getComputedStyle(el).getPropertyValue(name).trim();
}

/** Duration token in ms, or `fallback` when the token is not defined on this page. */
export function tokenMs(el, name, fallback = 0) {
  const ms = parseTime(tokenValue(el, name));
  return Number.isFinite(ms) ? ms : fallback;
}

/** Length token in px, or `fallback`. */
export function tokenPx(el, name, fallback = 0) {
  const m = tokenValue(el, name).match(/^(-?\d*\.?\d+)px$/);
  return m ? Number(m[1]) : fallback;
}

/** True when motion is off for this element: the OS preference, or a duration token at 0
 *  (which is how `data-reduce-motion` and tokens.css switch motion off). */
export function motionOff(el = document.documentElement) {
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  return tokenMs(el, '--vg-dur-2', 200) === 0;
}

/** An easing string for the Web Animations API, read from tokens: the first defined of `names`. */
export function tokenEasing(el, ...names) {
  for (const n of names) {
    const v = tokenValue(el, n);
    if (v) return v;
  }
  return 'ease-out';
}

/** element.animate() that cannot throw: an easing the browser does not parse (linear() in an
 *  old engine) is retried with --vg-ease-out. Returns the Animation, or null when motion is off
 *  or the duration is 0. */
export function play(el, keyframes, { duration, easing, delay = 0, fill = 'both' } = {}) {
  if (!el.animate || !(duration > 0)) return null;
  const opts = { duration, delay, fill, easing };
  try {
    return el.animate(keyframes, opts);
  } catch {
    try {
      return el.animate(keyframes, { ...opts, easing: tokenEasing(el, '--vg-ease-out') });
    } catch {
      return null;
    }
  }
}

/** What the platform offers; every use has a fallback (see README, "Platform features"). */
export const supports = {
  get linear() { return typeof CSS !== 'undefined' && CSS.supports('transition-timing-function', 'linear(0, 1)'); },
  get viewTransitions() { return typeof document !== 'undefined' && typeof document.startViewTransition === 'function'; },
  get startingStyle() { return typeof CSSStartingStyleRule !== 'undefined'; },
  get scrollTimeline() { return typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'view()'); },
};

/* ---------- global review switches (used by <vg-motion-lab>) ---------- */

let speed = 1;

/** Current slow-motion factor: 1, 0.25, 0.1 … */
export const motionSpeed = () => speed;

/** Scale every kit motion on the page by overriding the duration tokens on :root.
 *  setMotionSpeed(0.25) makes everything four times slower; setMotionSpeed(1) restores. */
export function setMotionSpeed(factor = 1) {
  const root = document.documentElement;
  speed = factor > 0 ? factor : 1;
  for (const t of DURATION_TOKENS) root.style.removeProperty(t);
  if (speed !== 1) {
    // Read the untouched values with the simulated preference lifted, then put it back.
    const simulated = root.getAttribute('data-reduce-motion');
    if (simulated !== null) root.removeAttribute('data-reduce-motion');
    const base = DURATION_TOKENS.map((t) => [t, parseTime(tokenValue(root, t))]);
    if (simulated !== null) root.setAttribute('data-reduce-motion', simulated);
    for (const [t, ms] of base) if (Number.isFinite(ms)) root.style.setProperty(t, `${Math.round(ms / speed)}ms`);
    root.dataset.motionSpeed = String(speed);
  } else {
    delete root.dataset.motionSpeed;
  }
  root.dispatchEvent(new CustomEvent('vg-motion-settings', { detail: { speed, reduced: reducedMotionSimulated() } }));
  return speed;
}

/** Is the reduced-motion preference being simulated with data-reduce-motion on :root? */
export function reducedMotionSimulated() {
  const v = document.documentElement.getAttribute('data-reduce-motion');
  return v !== null && v !== 'false';
}

/** Simulate `prefers-reduced-motion: reduce` for kit components: sets data-reduce-motion on
 *  :root, which motion.css turns into zero durations and zero distances. */
export function setReducedMotion(on) {
  const root = document.documentElement;
  if (on) root.setAttribute('data-reduce-motion', '');
  else root.removeAttribute('data-reduce-motion');
  root.dispatchEvent(new CustomEvent('vg-motion-settings', { detail: { speed, reduced: !!on } }));
}
