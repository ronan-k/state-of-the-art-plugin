// Geometry of the presence mark. Pure numbers, no DOM: tests load this in node.
//
// The mark is one trace on a 24-unit square, drawn with SEGMENTS straight strokes. Every state is
// a different arrangement of the same strokes, so any pose can be interpolated into any other:
//
//   idle       a flat line held between two stops
//   listening  the line opens into an aperture (a rhombus with a pupil) as wide as the input level
//   thinking   a staircase that climbs one step at a time
//   speaking   five bars driven by the recent output level
//   acting     an arrow whose head advances (progress when known)
//   waiting    a raised flag on a baseline, perfectly still
//   error      the line interrupted by a cross
//   offline    three dashes
//
// A pose is a Float64Array of SEGMENTS x [x1, y1, x2, y2, alpha], plus one last number: how solid
// the flag is (the triangle between strokes 3 and 4 is filled only while waiting).

export const SEGMENTS = 7;
export const STRIDE = 5;
export const BOX = 24;
export const POSE_LEN = SEGMENTS * STRIDE + 1;

/** Stroke width in CSS px for each supported size: heavier in proportion when small. */
export const STROKE_PX = { 16: 1.5, 24: 2, 40: 2.5, 96: 4 };
export const SIZES = [16, 24, 40, 96];

/** Snap any requested size to a supported one. */
export function snapSize(size) {
  const n = Number(size) || 24;
  return SIZES.reduce((best, s) => (Math.abs(s - n) < Math.abs(best - n) ? s : best), SIZES[0]);
}

/** Cadence of the two looping poses (ms), built from the three duration tokens and nothing else,
 *  so a brand pack that retimes --vg-dur-1/2/3 retimes the mark with them:
 *    thinking  the step moves for dur-3, then rests for 2 x dur-2
 *    acting    the head travels for 3 x dur-3, rests for 2 x dur-2, fades for dur-1
 *  <vg-presence> reads the tokens and passes the result to poseFor as `timing`. With no argument
 *  this returns the cadence of the tokens.css defaults (120 / 200 / 320), which is also what the
 *  named constants below hold. Loops stop under reduced motion (the tokens are then 0). */
export function loopTiming({ d1 = 120, d2 = 200, d3 = 320 } = {}) {
  const stepMove = d3;
  const stepEvery = d3 + 2 * d2;
  const actTravel = 3 * d3;
  const actHold = 2 * d2;
  const actFade = d1;
  return { stepEvery, stepMove, actTravel, actHold, actFade, actPeriod: actTravel + actHold + actFade };
}
export const TIMING = loopTiming();
export const STEP_EVERY = TIMING.stepEvery; // thinking: one step
export const STEP_MOVE = TIMING.stepMove; //   of which the move itself
export const ACT_TRAVEL = TIMING.actTravel; // acting: head travel
export const ACT_HOLD = TIMING.actHold; //   rest at the end
export const ACT_FADE = TIMING.actFade; //   fade before restarting
export const ACT_PERIOD = TIMING.actPeriod;

const C = 12; // centre line
const L = 3; // left end of the trace
const R = 21; // right end

const easeOut = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp01 = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

function write(out, segs, fill = 0) {
  out[SEGMENTS * STRIDE] = fill;
  for (let i = 0; i < SEGMENTS; i++) {
    const s = segs[i] || segs.hidden || [C, C, C, C, 0];
    const o = i * STRIDE;
    out[o] = s[0]; out[o + 1] = s[1]; out[o + 2] = s[2]; out[o + 3] = s[3];
    out[o + 4] = s.length > 4 ? s[4] : 1;
  }
  return out;
}

// Bars: x positions, resting half-height, full half-height. Slightly uneven on purpose, so it
// reads as speech and not as a symmetric logo.
// Distance between bars in whole px per size, so the five bars stay evenly spaced on the pixel grid.
const BAR_PITCH_PX = { 16: 3, 24: 4, 40: 7, 96: 18 };
const BAR_MIN = [1, 1.6, 2.2, 1.6, 1];
const BAR_MAX = [4.5, 8, 9, 6.5, 3.5];
const BAR_STILL = [0.45, 0.8, 1, 0.62, 0.4];

/**
 * The pose for a state.
 *   level     0..1 smoothed input (listening) or output (speaking) level
 *   history   [now, a moment ago, two moments ago] levels for the speaking bars
 *   t         ms since the state was entered (drives the two loops)
 *   progress  0..1 for acting when known; negative or missing = unknown
 *   still     true = the static pose (reduced motion, galleries)
 *   size      rendered size in px; the two smallest sizes get shorter dashes and stubs so gaps survive
 *   timing    loopTiming(...) of the page's duration tokens; a zero cadence means the static pose
 */
export function poseFor(state, { level = 0, history = null, t = 0, progress = -1, still = false, size = 24, timing = TIMING } = {}, out = new Float64Array(POSE_LEN)) {
  const { stepEvery: STEP_EVERY, stepMove: STEP_MOVE, actTravel: ACT_TRAVEL, actHold: ACT_HOLD, actFade: ACT_FADE, actPeriod: ACT_PERIOD } = timing;
  if (!(STEP_EVERY > 0 && ACT_TRAVEL > 0 && ACT_FADE > 0)) still = true;
  switch (state) {
    case 'listening': {
      const h = still ? 6.5 : 4 + 5 * clamp01(level);
      return write(out, [
        [L, C, C, C - h], [C, C - h, R, C], [R, C, C, C + h], [C, C + h, L, C],
        [C - 0.01, C, C + 0.01, C],
      ]);
    }
    case 'thinking': {
      // Treads T0..T3 and risers R0..R2 of an endless stair; k slides it one step down-left.
      let k = 0;
      if (!still) {
        const ph = t % STEP_EVERY;
        k = ph < STEP_EVERY - STEP_MOVE ? 0 : easeOut((ph - (STEP_EVERY - STEP_MOVE)) / STEP_MOVE);
      }
      const dx = -6 * k, dy = 6 * k;
      const tread = (j, a) => [L + 6 * j + dx, 18 - 6 * j + dy, L + 6 + 6 * j + dx, 18 - 6 * j + dy, a];
      const riser = (j, a) => [L + 6 + 6 * j + dx, 18 - 6 * j + dy, L + 6 + 6 * j + dx, 12 - 6 * j + dy, a];
      return write(out, [tread(0, 1 - k), riser(0, 1 - k), tread(1, 1), riser(1, 1), tread(2, 1), riser(2, k), tread(3, k)]);
    }
    case 'speaking': {
      const hist = history || [level, level, level];
      const v = still ? BAR_STILL : [hist[2], hist[1], hist[0], hist[1], hist[2]].map(clamp01);
      const pitch = ((BAR_PITCH_PX[size] || 4) * BOX) / (BAR_PITCH_PX[size] ? size : 24);
      const segs = BAR_MIN.map((_, i) => {
        const x = C + (i - 2) * pitch;
        const h = still ? BAR_MAX[2] * v[i] : BAR_MIN[i] + (BAR_MAX[i] - BAR_MIN[i]) * v[i];
        return [x, C - h, x, C + h];
      });
      return write(out, segs);
    }
    case 'acting': {
      let p = 1, a = 1;
      if (!still) {
        if (progress >= 0) p = clamp01(progress);
        else {
          const ph = t % ACT_PERIOD;
          p = easeOut(ph / ACT_TRAVEL);
          if (ph > ACT_TRAVEL + ACT_HOLD) a = 1 - (ph - ACT_TRAVEL - ACT_HOLD) / ACT_FADE;
          else if (t >= ACT_PERIOD && ph < ACT_FADE) a = ph / ACT_FADE;
        }
      }
      const x = 9.5 + (R - 9.5) * p;
      return write(out, [
        [L, C, x, C, a], [x - 5.5, C - 5.5, x, C, a], [x - 5.5, C + 5.5, x, C, a],
        [x, C, R, C, p < 0.995 ? 0.28 : 0],
      ]);
    }
    case 'waiting':
      return write(out, Object.assign([
        [L, 19.5, C, 19.5], [C, 19.5, R, 19.5], [8.5, 19.5, 8.5, 4.5], [8.5, 4.5, 17.5, 8.25], [17.5, 8.25, 8.5, 12],
      ], { hidden: [8.5, 19.5, 8.5, 19.5, 0] }), 1);
    case 'error':
    {
      const stub = size <= 16 ? 1.5 : 3;
      return write(out, [[L, C, L + stub, C], [R - stub, C, R, C], [8, 8, 16, 16], [16, 8, 8, 16]]);
    }
    case 'offline':
    {
      const d = size <= 16 ? 0.75 : 1.2; // half a dash
      return write(out, [[L, C, L + 2 * d, C], [R - 2 * d, C, R, C], [C - d, C, C + d, C], [L, C, L + 2 * d, C]]);
    }
    case 'idle':
    default:
    {
      // A level trace held between two stops. The stops are what make it a mark and not a
      // hyphen at 16 px; they are taller in proportion at the two small sizes.
      const e = size <= 24 ? 4.5 : 3.5;
      return write(out, [[L, C, C, C], [C, C, R, C], [R, C, C, C], [C, C, L, C], [L, C - e, L, C + e], [R, C - e, R, C + e]]);
    }
  }
}

/** out = a + (b - a) * k, for every number of the pose. */
export function lerpPose(a, b, k, out = new Float64Array(a.length)) {
  for (let i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * k;
  return out;
}

/** True while the pose of this state keeps moving on its own clock. */
export const loops = (state, progress = -1) => state === 'thinking' || (state === 'acting' && !(progress >= 0));

/** True when the pose reads the level. */
export const usesLevel = (state) => state === 'listening' || state === 'speaking';

/** Where stroke centres must sit (fraction of a px) so the edges of a stroke of this width land on
 *  the pixel grid: 2 and 4 px strokes on whole pixels, 1.5 and 2.5 px strokes a quarter off. */
export const snapOffset = (strokePx) => (Math.abs((strokePx % 1) - 0.5) < 0.01 ? 0.25 : strokePx % 2 === 0 ? 0 : 0.5);

/** Snap one coordinate (in box units) to the pixel grid of a mark `size` px wide. */
export function snapUnit(u, size, offset) {
  const px = (u * size) / BOX;
  return ((Math.round(px - offset) + offset) * BOX) / size;
}
