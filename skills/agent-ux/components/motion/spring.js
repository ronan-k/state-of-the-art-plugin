// Motion maths. DOM-free: everything here runs in node and is covered by tests/motion.test.mjs.
// - spring(): closed-form damped spring from 0 to 1
// - springLinear(): the same curve sampled into a CSS linear() easing, with its settling time
// - PRESETS: snappy, gentle, firm (overshoot <= 2%), and playful (the opt-in brand overshoot)
// - createFollower(): critically damped value that chases a moving target, keeps its velocity
// - stagger(), clamp(), lerp(), interpolate(), cubicBezier(), parseEasing()

export const clamp = (v, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
export const lerp = (a, b, t) => a + (b - a) * t;

/** Map `v` from the input range to the output range. Several stops are allowed:
 *  interpolate(0.5, [0, 1], [0, 200]) -> 100; interpolate(v, [0, 0.2, 1], [0, 1, 1]).
 *  Clamped by default; pass { clamp: false } to extrapolate. `ease` reshapes each segment. */
export function interpolate(v, input, output, { clamp: doClamp = true, ease = null } = {}) {
  const n = Math.min(input.length, output.length);
  if (n === 0) return NaN;
  if (n === 1) return output[0];
  let i = 0;
  while (i < n - 2 && v > input[i + 1]) i++;
  const span = input[i + 1] - input[i];
  let t = span === 0 ? 1 : (v - input[i]) / span;
  if (doClamp) t = clamp(t);
  if (ease) t = ease(t);
  return lerp(output[i], output[i + 1], t);
}

/** Delay in ms for item `index` of a staggered group. The total never exceeds `max`:
 *  past max/step items the delay stays at `max`, so a long list never waits on its tail. */
export function stagger(index, { step = 40, max = 200 } = {}) {
  if (!(index > 0) || !(step > 0)) return 0;
  return Math.min(index * step, Math.max(0, max));
}

/* ---------- spring ---------- */

/** Spring presets. Mass is 1. Every preset settles (within 0.1% of the target) inside the
 *  320 ms ceiling of DESIGN.md. Overshoot is at most 2% for the three UI presets, which is
 *  what "no bouncing" means in numbers. `playful` is the one preset that overshoots (about
 *  14%): it is a brand knob, off by default (the --vg-spring-playful token resolves to the
 *  gentle curve until a brand pack opts in, see motion.css), and no component uses it. */
export const PRESETS = {
  snappy: { stiffness: 1500, damping: 66, mass: 1 },
  gentle: { stiffness: 900, damping: 60, mass: 1 },
  firm: { stiffness: 2600, damping: 110, mass: 1 },
  playful: { stiffness: 2000, damping: 48, mass: 1 },
};
export const UI_PRESETS = ['snappy', 'gentle', 'firm'];

function config(opts = {}) {
  const base = typeof opts === 'string' ? PRESETS[opts] : opts.preset ? { ...PRESETS[opts.preset], ...opts } : opts;
  if (!base) throw new Error(`Unknown spring preset: ${opts}`);
  const stiffness = base.stiffness > 0 ? base.stiffness : 900;
  const mass = base.mass > 0 ? base.mass : 1;
  const damping = base.damping >= 0 ? base.damping : 60;
  return { stiffness, damping, mass, velocity: Number(base.velocity) || 0 };
}

/** Damping ratio: < 1 oscillates, 1 is critical, > 1 is overdamped. */
export function dampingRatio(opts) {
  const { stiffness, damping, mass } = config(opts);
  return damping / (2 * Math.sqrt(stiffness * mass));
}

/** A spring from 0 to 1. Returns { position(t), velocity(t) } with t in seconds.
 *  `velocity` is the starting velocity in units per second (1 unit = the whole travel). */
export function spring(opts) {
  const { stiffness, damping, mass, velocity: v0 } = config(opts);
  const w = Math.sqrt(stiffness / mass);
  const z = damping / (2 * Math.sqrt(stiffness * mass));
  const y0 = -1; // displacement from the target
  let y;
  let dy;
  if (z < 1 - 1e-9) {
    const wd = w * Math.sqrt(1 - z * z);
    const b = (v0 + z * w * y0) / wd;
    y = (t) => Math.exp(-z * w * t) * (y0 * Math.cos(wd * t) + b * Math.sin(wd * t));
    dy = (t) => {
      const e = Math.exp(-z * w * t);
      const c = Math.cos(wd * t);
      const s = Math.sin(wd * t);
      return e * (-z * w * (y0 * c + b * s) + wd * (b * c - y0 * s));
    };
  } else if (z <= 1 + 1e-9) {
    const b = v0 + w * y0;
    y = (t) => (y0 + b * t) * Math.exp(-w * t);
    dy = (t) => (b - w * (y0 + b * t)) * Math.exp(-w * t);
  } else {
    const root = w * Math.sqrt(z * z - 1);
    const r1 = -z * w + root;
    const r2 = -z * w - root;
    const a = (v0 - r2 * y0) / (r1 - r2);
    const b = y0 - a;
    y = (t) => a * Math.exp(r1 * t) + b * Math.exp(r2 * t);
    dy = (t) => a * r1 * Math.exp(r1 * t) + b * r2 * Math.exp(r2 * t);
  }
  return {
    position: (t) => (t <= 0 ? 0 : 1 + y(t)),
    velocity: (t) => (t <= 0 ? v0 : dy(t)),
  };
}

const MAX_MS = 5000;

/** When the spring has settled: the last moment it is further than `restDelta` from 1.
 *  Returns { durationMs, overshoot } where overshoot is the largest excursion past 1 (0.02 = 2%). */
export function settle(opts, { restDelta = 0.001 } = {}) {
  const s = spring(opts);
  let last = 0;
  let peak = 1;
  for (let ms = 1; ms <= MAX_MS; ms++) {
    const p = s.position(ms / 1000);
    if (Math.abs(1 - p) > restDelta) last = ms;
    if (p > peak) peak = p;
  }
  return { durationMs: Math.min(MAX_MS, last + 1), overshoot: peak - 1 };
}

// Ramer-Douglas-Peucker on (t, value) points: keep only the samples a straight line would miss.
function simplify(points, tolerance) {
  if (points.length <= 2) return points.slice();
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    let worst = 0;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      // vertical distance: time is the fixed axis of an easing
      const yOnLine = ay + ((by - ay) * (points[i][0] - ax)) / (bx - ax);
      const d = Math.abs(points[i][1] - yOnLine);
      if (d > worst) { worst = d; at = i; }
    }
    if (worst > tolerance && at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

const trim = (n, digits) => String(Number(n.toFixed(digits)));

/** Sample a spring into a CSS `linear()` easing.
 *  springLinear('snappy') or springLinear({ stiffness, damping, mass, velocity })
 *  -> { css: 'linear(0, 0.21 9.1%, …, 1)', durationMs, overshoot, points: [[progress, value], …] }
 *  The curve has no duration of its own: always pair `css` with `durationMs`.
 *  `tolerance` is the largest error allowed against the true curve (default 0.4% of the travel);
 *  the stop count follows from it, usually 10 to 20, capped at `maxPoints`. */
export function springLinear(opts, { restDelta = 0.001, tolerance = 0.004, maxPoints = 32 } = {}) {
  const s = spring(opts);
  const { durationMs, overshoot } = settle(opts, { restDelta });
  const n = Math.max(24, Math.min(400, Math.ceil(durationMs / 2)));
  const dense = [];
  for (let i = 0; i <= n; i++) dense.push([i / n, s.position(((i / n) * durationMs) / 1000)]);
  dense[0][1] = 0;
  dense[n][1] = 1;
  let tol = tolerance;
  let points = simplify(dense, tol);
  while (points.length > maxPoints) {
    tol *= 1.5;
    points = simplify(dense, tol);
  }
  const stops = points.map(([t, v], i) => {
    if (i === 0) return '0';
    if (i === points.length - 1) return '1';
    return `${trim(v, 4)} ${trim(t * 100, 2)}%`;
  });
  return { css: `linear(${stops.join(', ')})`, durationMs, overshoot, points };
}

/* ---------- follower ---------- */

/** A value that chases a target with a critically damped spring. Retargeting keeps the
 *  current velocity, so an interruption never produces a visible kink.
 *
 *    const f = createFollower({ value: 0, stiffness: 300 });
 *    f.set(120);              // new target, any time
 *    f.step(16.7);            // advance by a frame, returns the new value
 *    f.done                   // true once value and velocity are within `precision`
 *
 *  The step is the exact solution over dt, so it is stable for any frame length. */
export function createFollower({ value = 0, target = value, velocity = 0, stiffness = 300, precision = 0.001 } = {}) {
  const w = Math.sqrt(Math.max(1e-6, stiffness));
  const f = {
    value,
    target,
    velocity,
    get done() {
      return Math.abs(f.target - f.value) <= precision && Math.abs(f.velocity) <= precision * w;
    },
    /** Chase a new target. Velocity is preserved. */
    set(next) {
      f.target = next;
      return f;
    },
    /** Teleport: value = target, velocity = 0. Used under reduced motion. */
    jump(next = f.target) {
      f.target = next;
      f.value = next;
      f.velocity = 0;
      return f;
    },
    /** Advance by dtMs and return the value. */
    step(dtMs) {
      const dt = Math.max(0, dtMs) / 1000;
      if (dt === 0) return f.value;
      const y = f.value - f.target;
      const b = f.velocity + w * y;
      const e = Math.exp(-w * dt);
      f.value = f.target + (y + b * dt) * e;
      f.velocity = (b - w * (y + b * dt)) * e;
      if (f.done) {
        f.value = f.target;
        f.velocity = 0;
      }
      return f.value;
    },
  };
  return f;
}

/* ---------- easing strings ---------- */

/** cubicBezier(0.2, 0.8, 0.2, 1) -> (t) => progress. Same maths as the CSS function. */
export function cubicBezier(x1, y1, x2, y2) {
  const bez = (a, b, t) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (bez(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return bez(y1, y2, (lo + hi) / 2);
  };
}

/** Parse a CSS easing value into a function, or null if it is not understood.
 *  Handles cubic-bezier(), linear(), and the keywords linear, ease, ease-in, ease-out, ease-in-out. */
export function parseEasing(value) {
  const v = String(value || '').trim();
  const KEY = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
  if (KEY[v]) return v === 'linear' ? (t) => clamp(t) : cubicBezier(...KEY[v]);
  let m = v.match(/^cubic-bezier\(([^)]+)\)$/);
  if (m) {
    const n = m[1].split(',').map((x) => Number(x.trim()));
    return n.length === 4 && n.every(Number.isFinite) ? cubicBezier(...n) : null;
  }
  m = v.match(/^linear\(([^)]+)\)$/);
  if (!m) return null;
  const stops = parseLinear(m[1]);
  if (!stops) return null;
  return (t) => {
    if (t <= 0) return stops[0][1];
    if (t >= 1) return stops[stops.length - 1][1];
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
    const span = stops[i + 1][0] - stops[i][0];
    return span <= 0 ? stops[i + 1][1] : lerp(stops[i][1], stops[i + 1][1], (t - stops[i][0]) / span);
  };
}

/** "0, 0.5 20%, 1" -> [[0, 0], [0.2, 0.5], [1, 1]]; stops without a position are spread evenly
 *  between their neighbours, as CSS does. Returns null on malformed input. */
export function parseLinear(body) {
  const raw = String(body).split(',').map((p) => p.trim().split(/\s+/));
  if (raw.length < 2) return null;
  const stops = [];
  for (const parts of raw) {
    const value = Number(parts[0]);
    if (!Number.isFinite(value)) return null;
    const pos = parts[1] != null ? Number(parts[1].replace('%', '')) / 100 : null;
    if (pos != null && !Number.isFinite(pos)) return null;
    stops.push([pos, value]);
  }
  if (stops[0][0] == null) stops[0][0] = 0;
  if (stops[stops.length - 1][0] == null) stops[stops.length - 1][0] = 1;
  for (let i = 1; i < stops.length - 1; i++) {
    if (stops[i][0] != null) continue;
    let j = i;
    while (stops[j][0] == null) j++;
    const from = stops[i - 1][0];
    const step = (stops[j][0] - from) / (j - i + 1);
    for (let k = i; k < j; k++) stops[k][0] = from + step * (k - i + 1);
    i = j;
  }
  return stops;
}
