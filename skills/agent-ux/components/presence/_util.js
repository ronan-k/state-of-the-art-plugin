// Pure helpers for the presence library. No DOM, no imports: tests load this file in node.

export const clamp01 = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** One smoothing step for an audio/activity level. Frame-rate independent: fast attack so speech
 *  onsets show at once, slow release so the mark settles instead of twitching.
 *  smoothLevel(previous, target, elapsedMs) -> next */
export function smoothLevel(prev, target, dtMs, { attack = 40, release = 220 } = {}) {
  const a = clamp01(prev);
  const b = clamp01(target);
  if (!(dtMs > 0)) return a;
  const tau = b > a ? attack : release;
  const k = tau <= 0 ? 1 : 1 - Math.exp(-dtMs / tau);
  const next = a + (b - a) * k;
  return Math.abs(b - next) < 0.001 ? b : next;
}

/** RMS level 0..1 of an AnalyserNode time-domain byte buffer (128 = silence). */
export function rmsLevel(bytes) {
  if (!bytes || !bytes.length) return 0;
  let sum = 0;
  for (let i = 0; i < bytes.length; i++) {
    const v = (bytes[i] - 128) / 128;
    sum += v * v;
  }
  // Speech rarely exceeds ~0.35 RMS; scale so normal talking uses the range.
  return clamp01(Math.sqrt(sum / bytes.length) * 2.8);
}

/** Keep the end of a live transcript: the newest words stay, the start is cut at a word boundary
 *  and marked with an ellipsis. tailTruncate('one two three', 10) -> '…two three' */
export function tailTruncate(text, max = 160) {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (max <= 0) return '';
  if (s.length <= max) return s;
  let tail = s.slice(s.length - (max - 1));
  const cutMidWord = s[s.length - max] !== ' ' && tail[0] !== ' ';
  if (cutMidWord) {
    const sp = tail.indexOf(' ');
    // Drop the broken first word unless that would drop nearly everything.
    if (sp !== -1 && sp < tail.length * 0.6) tail = tail.slice(sp + 1);
  }
  return '…' + tail.trimStart();
}

/** 0:07, 1:24, 1:02:09 */
export function formatClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/* ---------- activity label throttle ---------- */

/** State for a label that must never change faster than `minInterval` ms. */
export function createLabelThrottle(minInterval = 600, maxQueue = 3) {
  return { current: '', shownAt: -Infinity, queue: [], minInterval, maxQueue };
}

/** Offer a label. Shown at once if the current one has had its time; otherwise queued.
 *  Repeats are ignored; when more than `maxQueue` wait, the oldest waiting ones are dropped
 *  so the display never falls far behind what the agent is doing. */
export function pushLabel(s, label, now) {
  const text = String(label ?? '').trim();
  if (!text) return s;
  const last = s.queue.length ? s.queue[s.queue.length - 1] : s.current;
  if (text === last) return s;
  if (!s.queue.length && (!s.current || now - s.shownAt >= s.minInterval)) {
    return { ...s, current: text, shownAt: now };
  }
  const queue = [...s.queue, text];
  while (queue.length > s.maxQueue) queue.shift();
  return { ...s, queue };
}

/** Advance: show the next queued label if the current one has been up for `minInterval`. */
export function tickLabels(s, now) {
  if (!s.queue.length || now - s.shownAt < s.minInterval) return s;
  const [current, ...queue] = s.queue;
  return { ...s, current, queue, shownAt: now };
}

/** When the next queued label may appear (ms), or null. */
export const nextLabelDue = (s) => (s.queue.length ? s.shownAt + s.minInterval : null);

/* ---------- easing from tokens ---------- */

/** cubicBezier(0.2, 0.8, 0.2, 1) -> f(t) in 0..1, same curve as the CSS timing function. */
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const fx = (t) => ((ax * t + bx) * t + cx) * t;
  const fy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = fx(t) - x;
      if (Math.abs(err) < 1e-5) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return fy(Math.min(1, Math.max(0, t)));
  };
}

/** Read "cubic-bezier(a, b, c, d)" from a token; falls back to a plain ease-out. */
export function parseEasing(value) {
  const m = String(value || '').match(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/);
  return m ? cubicBezier(+m[1], +m[2], +m[3], +m[4]) : (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

/** "200ms" / "0.2s" -> 200 */
export function parseMs(value, fallback = 0) {
  const m = String(value || '').trim().match(/^([-\d.]+)(ms|s)$/);
  if (!m) return fallback;
  return m[2] === 's' ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
}
