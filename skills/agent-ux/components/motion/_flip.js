// FLIP maths (First, Last, Invert, Play). DOM-free and tested.
// A rect is { left, top, width, height } in any consistent coordinate space.

/** Rect relative to an origin rect, so cached positions survive page scroll. */
export function relativeRect(rect, origin = { left: 0, top: 0 }) {
  return { left: rect.left - origin.left, top: rect.top - origin.top, width: rect.width, height: rect.height };
}

/** Add a visual offset (an in-flight transform) to a layout rect. */
export function offsetRect(rect, dx = 0, dy = 0) {
  return { left: rect.left + dx, top: rect.top + dy, width: rect.width, height: rect.height };
}

/** The transform that makes an element laid out at `last` look as if it were still at `first`.
 *  -> { dx, dy, sx, sy, moved, resized }. Sub-pixel differences (< threshold) count as no change. */
export function flipDelta(first, last, { threshold = 0.5 } = {}) {
  const dx = first.left - last.left;
  const dy = first.top - last.top;
  const sx = last.width > 0 ? first.width / last.width : 1;
  const sy = last.height > 0 ? first.height / last.height : 1;
  const moved = Math.abs(dx) >= threshold || Math.abs(dy) >= threshold;
  const resized = Math.abs(first.width - last.width) >= threshold || Math.abs(first.height - last.height) >= threshold;
  return { dx: moved ? dx : 0, dy: moved ? dy : 0, sx: resized ? sx : 1, sy: resized ? sy : 1, moved, resized };
}

const px = (n) => `${Math.round(n * 100) / 100}px`;

/** CSS transform for the inverted state. Scale is opt-in (it distorts text) and assumes
 *  `transform-origin: 0 0`. Returns 'none' when nothing changed. */
export function flipTransform(delta, { scale = false } = {}) {
  const parts = [];
  if (delta.moved) parts.push(`translate(${px(delta.dx)}, ${px(delta.dy)})`);
  if (scale && delta.resized) parts.push(`scale(${Number(delta.sx.toFixed(4))}, ${Number(delta.sy.toFixed(4))})`);
  return parts.length ? parts.join(' ') : 'none';
}
