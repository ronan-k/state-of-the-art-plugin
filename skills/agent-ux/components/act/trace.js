// trace(el, kind): shows on any element that the assistant wrote it, points at it, or brought it in.
// It animates the element itself and leaves nothing behind, so it works on a table row, a field, a list item.
import { play, tokenMs, tokenPx, tokenEasing, tokenValue } from '../motion/_util.js';
import { readManners } from './act-layer.js';

/** The kinds, with their length in the default brand (ms). */
export const KINDS = { written: 1400, pointed: 1200, target: 900, row: 240, reply: 200 };

const mix = (el, name, pct) => `color-mix(in srgb, ${tokenValue(el, name) || 'currentColor'} ${pct}%, transparent)`;

/**
 * @param kind written  a tint that fades away: this was just filled in
 *             pointed  a 10 px halo that tightens: look here
 *             target   an outline that closes in from 14 to 4 px: this is what your voice command acts on
 *             row      a new line, rising into place
 *             reply    a new answer, rising into place
 * @returns the Animation, or null when motion is off and the kind is only movement
 */
export function trace(el, kind = 'written') {
  if (!(el instanceof Element) || !KINDS[kind]) return null;
  el.__vgTrace?.cancel();
  const m = readManners(el);
  const steps = m.stepped ? 'steps(4, end)' : null;
  const ease = steps || tokenEasing(el, '--vg-ease-out');
  // The long ones are a time to notice, not a speed: they keep their length in every brand, and with motion off
  // they are held still, then removed.
  const hold = (frames, opts = {}) => play(el, m.still ? [frames[0], { ...frames[0] }] : frames, { duration: KINDS[kind], easing: ease, fill: 'none', ...opts });
  const own = getComputedStyle(el).boxShadow;
  const withOwn = (s) => (own && own !== 'none' ? `${s}, ${own}` : s);
  let a = null;
  if (kind === 'written') {
    const tint = mix(el, '--vg-ink', 22);
    // Held a moment before it goes: a tint that starts fading at once is missed.
    a = hold([{ backgroundColor: tint }, { backgroundColor: tint, offset: 0.35 }, {}], { easing: steps || 'linear' });
  } else if (kind === 'pointed') {
    a = hold([
      { boxShadow: withOwn(`0 0 0 10px ${mix(el, '--vg-ink', 38)}`) },
      { boxShadow: withOwn(`0 0 0 3px ${mix(el, '--vg-ink', 70)}`), offset: 0.45 },
      { boxShadow: withOwn(`0 0 0 3px ${mix(el, '--vg-ink', 70)}`), offset: 0.75 },
      { boxShadow: withOwn(`0 0 0 0 ${mix(el, '--vg-ink', 0)}`) },
    ]);
  } else if (kind === 'target') {
    const line = `2px solid ${tokenValue(el, '--vg-ink') || 'currentColor'}`;
    a = m.still
      ? hold([{ outline: line, outlineOffset: '4px' }])
      : hold([{ outline: line, outlineOffset: '14px' }, { outline: line, outlineOffset: '4px', offset: 0.5 }, { outline: line, outlineOffset: '4px' }], { easing: steps || m.spring });
  } else {
    const base = tokenMs(el, '--vg-dur-2', 200);
    const far = (kind === 'row' ? 4 : 6) * (tokenPx(el, '--vg-enter-distance', 8) / 8);
    a = play(el, [{ opacity: 0, translate: `0 ${far}px` }, { opacity: 1, translate: '0 0' }], { duration: kind === 'row' ? base * 1.2 : base, easing: tokenEasing(el, '--vg-ease-out'), fill: 'none' });
  }
  if (a) el.__vgTrace = a;
  return a;
}
