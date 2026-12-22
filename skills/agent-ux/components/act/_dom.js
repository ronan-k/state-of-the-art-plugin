// Where things are on the page, whatever they are: elements, elements inside shadow roots, a piece of text, a point.

export const isEl = (x) => x instanceof Element;
export const isRange = (x) => typeof Range !== 'undefined' && x instanceof Range;

/** Parent in the tree as drawn: through slots and out of shadow roots. */
export const up = (n) => n.assignedSlot || n.parentElement || (n.getRootNode() instanceof ShadowRoot ? n.getRootNode().host : null);

/** The element to read styles from. */
export function elementOf(x) {
  if (isEl(x)) return x;
  if (!isRange(x)) return null;
  const n = x.startContainer;
  return n.nodeType === 1 ? n : n.parentElement;
}

const box = (r) => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });

/** Every line of a range, or the one box of anything else. Empty when it is not on the page any more. */
export function rectsOf(x) {
  if (!x) return [];
  if (isRange(x)) return x.collapsed || !x.startContainer.isConnected ? [] : linesOf(x);
  if (isEl(x)) {
    if (!x.isConnected) return [];
    if (getComputedStyle(x).display === 'inline') return [...x.getClientRects()].filter((r) => r.width).map(box);
    const own = x.getBoundingClientRect();
    if (own.width || own.height) return [box(own)];
    // display: contents has no box of its own, its content has.
    const r = document.createRange();
    r.selectNodeContents(x);
    const b = r.getBoundingClientRect();
    return b.width || b.height ? [box(b)] : [];
  }
  if (Number.isFinite(x.x) && Number.isFinite(x.y)) return [{ left: x.x, top: x.y, right: x.x, bottom: x.y, width: 0, height: 0 }];
  return [];
}

/** One box per line: a range over several inline elements reports the same line more than once. */
function linesOf(range) {
  const lines = [];
  for (const r of range.getClientRects()) {
    if (r.width < 1) continue;
    const l = lines.find((o) => Math.abs(o.bottom - r.bottom) < r.height * 0.6);
    if (l) Object.assign(l, union([l, r]));
    else lines.push(box(r));
  }
  return lines;
}

export function union(rects) {
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  const right = Math.max(...rects.map((r) => r.right));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

const isPage = (n) => n === document.body || n === document.documentElement;

/** Ancestors that cut what overflows them. The page itself is not one of them. */
export function clippers(x) {
  const out = [];
  const el = elementOf(x);
  for (let n = el && up(el); n && !isPage(n); n = up(n)) {
    const s = getComputedStyle(n);
    if (/auto|scroll|hidden|clip/.test(s.overflowX + s.overflowY)) out.push(n);
  }
  return out;
}

/** What is left of a box once its clippers and the window have cut it; null when nothing is. */
export function seen(r, clips) {
  let { left, top, right, bottom } = r;
  const cut = (b) => {
    left = Math.max(left, b.left);
    top = Math.max(top, b.top);
    right = Math.min(right, b.right);
    bottom = Math.min(bottom, b.bottom);
  };
  for (const c of clips) cut(c.getBoundingClientRect());
  cut({ left: 0, top: 0, right: innerWidth, bottom: innerHeight });
  return right - left > 1 && bottom - top > 1 ? { left, top, right, bottom } : null;
}

/** What scrolls around an element, innermost first, the page last. */
export function scrollers(x) {
  const out = [];
  let fixed = false;
  for (let n = elementOf(x); n && !isPage(n); n = up(n)) {
    const s = getComputedStyle(n);
    if (n !== x && /auto|scroll/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) out.push(n);
    if (s.position === 'fixed') { fixed = true; break; }
  }
  if (!fixed && document.scrollingElement) out.push(document.scrollingElement);
  return out;
}
