// A preview never moves the page that holds it. Calling focus() or scrollIntoView() inside a frame also scrolls the page
// around it and takes its focus, even when the frame is inert: an example that opens "as if the reader had typed" would
// pull the home page to its card. frame.js calls this before any example runs.
//   { preview: true }   a card or a thumbnail: nothing in it may ever take focus
//   otherwise           the main preview: held until the reader presses a pointer or a key inside it, then as usual
// No import and no global: the tests hand it a stand-in window.

/** How far a box showing [A, B] must scroll so that [a, b] sits where `how` says. */
export function shift(a, b, A, B, how) {
  if (how === 'start') return a - A;
  if (how === 'end') return b - B;
  if (how === 'center') return (a + b) / 2 - (A + B) / 2;
  if (a >= A && b <= B) return 0;
  return a < A ? (b > B ? 0 : a - A) : Math.min(b - B, a - A);
}

export function keepStill(win, { preview = false } = {}) {
  let touched = false;
  if (!preview) for (const type of ['pointerdown', 'keydown']) win.addEventListener(type, (e) => { if (e.isTrusted) touched = true; }, true);

  const doc = win.document;
  const up = (n) => n.assignedSlot || n.parentElement || n.getRootNode?.().host || null;
  const SCROLLS = /auto|scroll|hidden/;
  /** scrollIntoView, but only through the scrolling boxes of this frame: a list still follows its selected row. */
  function scrollWithin(el, arg) {
    const { block = 'start', inline = 'nearest' } = arg && typeof arg === 'object' ? arg : { block: arg === false ? 'end' : 'start' };
    for (let box = up(el); box && box !== doc.body && box !== doc.documentElement; box = up(box)) {
      const css = win.getComputedStyle(box);
      const r = el.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      if (SCROLLS.test(css.overflowY) && box.scrollHeight > box.clientHeight) box.scrollTop += shift(r.top, r.bottom, b.top, b.top + box.clientHeight, block);
      if (SCROLLS.test(css.overflowX) && box.scrollWidth > box.clientWidth) box.scrollLeft += shift(r.left, r.right, b.left, b.left + box.clientWidth, inline);
    }
  }

  /** Replace a method while the frame is held; once it is not, the browser's own runs. */
  const hold = (owner, name, instead = () => {}) => {
    const own = owner?.[name];
    if (typeof own !== 'function') return;
    owner[name] = function (...args) { return touched ? own.apply(this, args) : instead.call(this, own, args); };
  };
  hold(win, 'focus');
  hold(win.HTMLElement?.prototype, 'focus');
  hold(win.SVGElement?.prototype, 'focus');
  hold(win.Element?.prototype, 'scrollIntoView', function (_, [arg]) { scrollWithin(this, arg); });
  hold(win.Element?.prototype, 'scrollIntoViewIfNeeded', function () { scrollWithin(this, { block: 'nearest' }); });
  // A modal dialog takes focus by itself when it opens: hand it back at once, and the page's place with it.
  hold(win.HTMLDialogElement?.prototype, 'showModal', function (own) {
    const page = win.parent;
    const had = page.document.activeElement;
    const at = [page.scrollX, page.scrollY];
    own.call(this);
    if (win.frameElement && page.document.activeElement === win.frameElement && had !== win.frameElement) win.frameElement.blur();
    if (page.scrollX !== at[0] || page.scrollY !== at[1]) page.scrollTo(...at);
  });
}
