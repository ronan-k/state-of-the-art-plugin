// Pure motion math for kinetic intent: the arc a word travels, and how it squashes and stretches on the way.
// DOM-free, so tests/kinetic.test.mjs can check it in node.

/** Point on a quadratic Bézier at t (0..1). */
export function quad(p0, c, p1, t) {
  const u = 1 - t;
  return { x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y };
}

/**
 * Control point of an arc from a to b. The arc bows upward (toward smaller y) by `lift` times the
 * distance, so a long throw rises higher than a short one, like a thrown object.
 */
export function arcControl(a, b, lift = 0.35) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: mx, y: Math.min(a.y, b.y) - d * lift };
}

/**
 * Keyframes for a word flying from a to b along an arc: translate, a tilt that follows the direction of
 * travel, and squash and stretch that peaks mid-flight (the word stretches along its path when fast).
 * `stretch` 0 gives a rigid flight (quiet brands); 0.25 is cartoon-like (Bonk).
 * Returns WAAPI keyframes with explicit offsets.
 */
export function flightFrames(a, b, { lift = 0.35, steps = 24, stretch = 0.18, tilt = 10, scaleTo = 1 } = {}) {
  const c = arcControl(a, b, lift);
  const frames = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = quad(a, c, b, t);
    const q = quad(a, c, b, Math.min(1, t + 1 / steps));
    const prev = quad(a, c, b, Math.max(0, t - 1 / steps));
    const dx = q.x - prev.x;
    const dy = q.y - prev.y;
    const speed = Math.sin(Math.PI * t); // 0 at both ends, 1 mid-flight
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const lean = Math.max(-tilt, Math.min(tilt, (dx >= 0 ? 1 : -1) * tilt * speed * Math.sign(dy || 1) * -1));
    const sx = 1 + stretch * speed;
    const sy = 1 - stretch * 0.6 * speed;
    const s = 1 + (scaleTo - 1) * t;
    frames.push({
      offset: t,
      transform: `translate(${round(p.x - a.x)}px, ${round(p.y - a.y)}px) rotate(${round(lean)}deg) scale(${round(sx * s)}, ${round(sy * s)})`,
      _angle: angle,
    });
  }
  return frames.map(({ _angle, ...f }) => f);
}

/** Landing squash: a quick flatten then a rebound past rest, scaled by `amount` (0 = none). */
export function landingFrames(amount = 0.2) {
  if (amount <= 0) return [{ transform: 'scale(1, 1)' }, { transform: 'scale(1, 1)' }];
  const a = amount;
  return [
    { offset: 0, transform: 'scale(1, 1)' },
    { offset: 0.25, transform: `scale(${round(1 + a)}, ${round(1 - a)})` },
    { offset: 0.6, transform: `scale(${round(1 - a * 0.4)}, ${round(1 + a * 0.4)})` },
    { offset: 1, transform: 'scale(1, 1)' },
  ];
}

/** Anticipation before a throw: a small dip and squash, the way a character crouches before a jump. */
export function anticipationFrames(amount = 0.12) {
  return [
    { offset: 0, transform: 'translateY(0) scale(1, 1)' },
    { offset: 0.6, transform: `translateY(${round(4 * amount / 0.12)}px) scale(${round(1 + amount * 0.5)}, ${round(1 - amount)})` },
    { offset: 1, transform: 'translateY(0) scale(1, 1)' },
  ];
}

/**
 * Motion personality from a brand's tokens (already read as strings). Durations in ms.
 * Overshooting easings mean a cartoon brand: more stretch, more squash, higher arcs.
 */
export function personality({ dur3 = 320, easeOut = '', spring = '' } = {}) {
  const overshoot = overshoots(spring) || overshoots(easeOut);
  const stepped = /steps\(/.test(easeOut);
  return {
    flight: Math.round(Math.max(420, Math.min(1100, dur3 * 1.9))),
    stretch: stepped ? 0 : overshoot ? 0.26 : 0.1,
    squash: stepped ? 0 : overshoot ? 0.24 : 0.08,
    lift: overshoot ? 0.45 : 0.3,
    tilt: overshoot ? 12 : 4,
    stepped,
    overshoot,
  };
}

/** True when an easing goes past its target: a cubic-bezier y above 1, or a linear() value above 1. */
export function overshoots(easing = '') {
  const cb = easing.match(/cubic-bezier\(([^)]+)\)/);
  if (cb) {
    const [, y1, , y2] = cb[1].split(',').map(Number);
    return y1 > 1.01 || y2 > 1.01;
  }
  const lin = easing.match(/linear\(([^)]+)\)/);
  if (lin) return lin[1].split(',').some((part) => parseFloat(part.trim().split(/\s+/)[0]) > 1.01);
  return false;
}

/** A sentence split into tokens; words wrapped in [brackets] are actionable. "Refund [8 €] for…" */
export function tokenize(sentence) {
  const out = [];
  const re = /\[([^\]]+)\]|([^\s[\]]+)/g;
  let m;
  while ((m = re.exec(sentence))) out.push(m[1] ? { text: m[1], key: true } : { text: m[2], key: false });
  return out;
}

const round = (n) => Math.round(n * 100) / 100;
