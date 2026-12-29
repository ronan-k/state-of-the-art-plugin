// Motion helpers shared by inputs/ and data/. Timing always comes from tokens; 0 means "do not move".
import { motionOff, tokenMs, tokenPx, tokenEasing, tokenValue, play } from '../motion/_util.js';

export { motionOff, tokenMs, tokenPx, tokenEasing, play };

/** The brand's quick spring, for things that land. */
export const snappy = (el) => ({
  duration: tokenMs(el, '--vg-spring-snappy-dur', tokenMs(el, '--vg-dur-2', 200)),
  easing: tokenEasing(el, '--vg-spring-snappy', '--vg-ease-out'),
});

/** The brand's plain arrival curve; `factor` stretches the middle duration. */
export const settle = (el, factor = 1) => ({ duration: tokenMs(el, '--vg-dur-2', 200) * factor, easing: tokenEasing(el, '--vg-ease-out') });

/** Delay of item i: the brand's stagger, capped so a long row never waits on its tail. */
export function staggerMs(el, i, factor = 1) {
  const step = tokenMs(el, '--vg-stagger-step', 40) * factor;
  return Math.min(i, 7) * step;
}

/** How far a tick or a favourite swells. 1.12 for the plain kit. A brand whose buttons are rigid (they do not scale or
 *  sink under a press) does not swell its ticks either; one that travels further swells more. `--vg-pop-scale` overrides. */
export function popFrom({ own = 0, scale = 1, x = 0, y = 0, enter = 8 } = {}) {
  if (own > 0) return own;
  if (scale === 1 && !x && !y) return 1;
  return 1 + 0.12 * Math.min(1.8, Math.max(1, enter / 8));
}
export const popScale = (el) => popFrom({
  own: Number(tokenValue(el, '--vg-pop-scale')) || 0,
  scale: Number(tokenValue(el, '--vg-press-scale') || 0.97),
  x: tokenPx(el, '--vg-press-x'),
  y: tokenPx(el, '--vg-press-y'),
  enter: tokenPx(el, '--vg-enter-distance', 8),
});

const running = new WeakMap();
/** One animation per node: starting again takes over from where the node is. */
function solo(node, frames, opts) {
  running.get(node)?.cancel();
  const a = play(node, frames, { fill: 'none', ...opts });
  if (a) running.set(node, a);
  return a;
}

/** The satisfying part of a tick: dip, swell, settle. Starts from the current size, so a second click never jumps. */
export function bounce(node, { delay = 0 } = {}) {
  if (!node || motionOff(node)) return null;
  const top = popScale(node);
  if (top === 1) return null;
  const now = getComputedStyle(node).scale;
  return solo(node, [{ scale: now === 'none' ? '1' : now }, { scale: String(2 - top), offset: 0.22 }, { scale: String(top), offset: 0.58 }, { scale: '1' }], { ...settle(node, 1.2), delay });
}

/** Arrive: fade in and rise. The brand's own distance scales the rise (a brand that travels 0 only fades). */
export function arrive(node, { rise = 4, delay = 0, factor = 1.2 } = {}) {
  if (!node || motionOff(node)) return null;
  const d = (tokenPx(node, '--vg-enter-distance', 8) / 8) * rise;
  return play(node, [{ opacity: 0, translate: `0 ${d}px` }, { opacity: 1, translate: '0 0' }], { ...settle(node, factor), delay, fill: 'backwards' });
}

/** Leave: shrink to 85 % and fade, one after another. Resolves when the last has gone (at once with motion off). */
export async function leave(nodes, host) {
  const list = [...nodes];
  if (!list.length || motionOff(host)) return;
  const duration = tokenMs(host, '--vg-dur-2', 200) * 0.8;
  const still = tokenPx(host, '--vg-enter-distance', 8) === 0;
  await Promise.all(list.map((n, i) => {
    n.style.pointerEvents = 'none';
    const a = play(n, [{ opacity: 1, scale: '1' }, { opacity: 0, scale: still ? '1' : '0.85' }], { duration, easing: tokenEasing(host, '--vg-ease-out'), delay: staggerMs(host, i), fill: 'both' });
    return a ? a.finished.catch(() => {}) : null;
  }));
}

/** Run `mutate` (it must render synchronously) and glide what stayed from where it was to where it is. */
export function glide(root, selector, mutate, host) {
  const before = new Map([...root.querySelectorAll(selector)].map((n) => [n, n.getBoundingClientRect()]));
  mutate();
  if (motionOff(host)) return;
  for (const n of root.querySelectorAll(selector)) {
    const b = before.get(n);
    if (!b) continue;
    running.get(n)?.cancel();
    const a = n.getBoundingClientRect();
    const dx = b.left - a.left;
    const dy = b.top - a.top;
    if (Math.abs(dx) + Math.abs(dy) < 1) continue;
    solo(n, [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], snappy(host));
  }
}

/** A tint that says "this was just written", then goes: about 1.4 s in the plain kit. */
export function wash(node) {
  if (!node || motionOff(node)) return null;
  return solo(node, [{ opacity: 0.9 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], { duration: tokenMs(node, '--vg-dur-2', 200) * 7, easing: tokenEasing(node, '--vg-ease-out') });
}
