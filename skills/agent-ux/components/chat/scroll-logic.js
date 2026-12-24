// Scroll behaviour of a message thread as a pure state machine. No DOM.
//
// The rules it encodes:
//   1. Follow the bottom only while the reader is at the bottom.
//   2. Any sign the reader wants to stay (scroll up, selection, find, PageUp, scrollbar) stops following at once.
//   3. Following resumes only when the reader comes back down to the bottom, or asks to jump.
//   4. A new user turn is placed near the top of the view, with a glimpse of the previous message,
//      and the view then holds still: the answer grows downwards into reserved space.
//   5. While not following, new messages are counted and offered through "Jump to latest".
//   6. Following never carries the start of the latest turn out of view: a thread that opens with more
//      than fits, or grows past its pane, stops with that turn's first line at the top. Once the reader
//      has gone past it (scrolled or jumped to the end), following is plain again for that turn.
//   7. Whenever something is hidden above the view, the state says so (`above`) and the element shows a cue.
//
//   const { state, effects } = reduce(state, event)
//   effects: { type: 'scroll', top, smooth } | { type: 'spacer', height } | { type: 'announce', message }

/** Distance from the bottom under which the reader counts as "at the bottom". */
export const AT_BOTTOM = 24;
/** How much of the previous message stays visible above a new turn. */
export const GLIMPSE = 56;
/** Where the start of the latest turn is held when following stops for it: just under the "earlier messages" cue. */
export const HOLD_PAD = 36;
/** Scrolled further than this, something is hidden above the view. */
export const ABOVE_MIN = 8;

export const initialState = () => ({
  following: true,   // pin to the bottom as content grows
  unread: 0,         // messages that arrived out of view while not following
  below: false,      // real content exists under the viewport
  turn: false,       // a turn is anchored near the top; space is reserved under it
  spacer: 0,         // reserved height under the content, px
  last: null,        // last metrics seen { scrollTop, scrollHeight, clientHeight }
  responding: false, // a message is streaming
  above: false,      // content is hidden above the viewport
  latest: null,      // key of the latest turn seen (any value the element chooses)
  released: null,    // key of the turn the reader has already gone past: following no longer holds for it
});

const maxTop = (m) => Math.max(0, m.scrollHeight - m.clientHeight);

/** Is the viewport within `slack` px of the end of the scrollable area? */
export const atBottom = (m, slack = AT_BOTTOM) => maxTop(m) - m.scrollTop <= slack;

/** Is there real content (not reserved space) under the viewport? */
export const hasBelow = (m, spacer = 0, slack = AT_BOTTOM) => m.scrollHeight - spacer - (m.scrollTop + m.clientHeight) > slack;

/** Is content hidden above the viewport? */
export const hasAbove = (m, min = ABOVE_MIN) => m.scrollTop > min;

/** Where the view stops so the turn that starts at `turnTop` keeps its first line in view. */
export const holdTop = (turnTop, pad = HOLD_PAD) => Math.max(0, Math.floor(turnTop - pad));

/** "Earlier messages", "1 earlier message", "3 earlier messages" */
export function earlierLabel(n) {
  if (!n) return 'Earlier messages';
  return `${n > 99 ? '99+' : n} earlier ${n === 1 ? 'message' : 'messages'}`;
}

/** How many of these rects (in order) end above `edge`: the messages a reader no longer sees. */
export function countAbove(rects, edge = 0) {
  let n = 0;
  for (const r of rects) { if (r.bottom <= edge + 1) n++; else break; }
  return n;
}

/** Space to reserve so a turn that starts at `turnTop` can sit `glimpse` px under the top of the view. */
export function turnSpacer({ clientHeight, contentHeight, turnTop, glimpse = GLIMPSE }) {
  return Math.max(0, Math.ceil(clientHeight - glimpse - (contentHeight - turnTop)));
}

/** Where to scroll so the turn sits under a glimpse of the previous message. */
export const turnScrollTop = (turnTop, glimpse = GLIMPSE) => Math.max(0, Math.floor(turnTop - glimpse));

/** How far to move the scroll position so an anchor element stays where it was. 0 below half a pixel. */
export function anchorDelta(before, after) {
  const d = after - before;
  return Math.abs(d) < 0.5 ? 0 : d;
}

/** Pick the element to anchor on: the first one whose bottom is under the top edge of the view. */
export function pickAnchor(rects, viewTop = 0) {
  for (let i = 0; i < rects.length; i++) if (rects[i].bottom > viewTop + 1) return i;
  return -1;
}

/** What to tell a screen reader when a message changes status. Tokens are never announced. */
export function announcementFor(prev, next) {
  if (next === 'streaming' && prev !== 'streaming') return 'Agent is responding';
  if (prev !== 'streaming') return '';
  if (next === 'done') return 'Response complete';
  if (next === 'stopped') return 'Response stopped';
  if (next === 'failed') return 'Response failed';
  return '';
}

/** "Jump to latest", "Jump to latest, 1 new message", "… 3 new messages". */
export function jumpLabel(unread) {
  if (!unread) return 'Jump to latest';
  return `Jump to latest, ${unread > 99 ? '99+' : unread} new ${unread === 1 ? 'message' : 'messages'}`;
}

const UP_KEYS = new Set(['PageUp', 'ArrowUp', 'Home']);

/** Does this key press mean "I am reading, leave the view alone"? */
export function isLeaveKey(e) {
  if (UP_KEYS.has(e.key)) return true;
  if (e.key === ' ' && e.shiftKey === true) return true;
  return !!(e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F' || e.key === 'g' || e.key === 'G');
}

/**
 * Events:
 *   { type: 'intent', source: 'wheel'|'touch'|'key'|'scrollbar'|'select'|'find', direction?: 'up'|'down' }
 *   { type: 'scroll', metrics, programmatic? }     a scroll event on the scroller
 *   { type: 'resize', metrics, turnTop?, contentHeight?, latestTop?, latestKey? }   content or viewport changed size;
 *                                                  latestTop/latestKey: where the latest turn starts, and a key that names it
 *   { type: 'message', visible }                   a message was added; visible = it starts inside the view
 *   { type: 'turn', metrics, turnTop, contentHeight }   a user turn starts at turnTop
 *   { type: 'jump', metrics }                      "Jump to latest" or scrollToLatest()
 *   { type: 'status', prev, next }                 a message changed status
 */
export function reduce(state, ev) {
  const s = { ...state };
  const effects = [];

  switch (ev.type) {
    case 'intent': {
      if (ev.direction === 'down') break;
      // Nothing to scroll yet means there is no reading position to protect, unless text is being selected or searched.
      const scrollable = !s.last || maxTop(s.last) > 0;
      if (scrollable || ev.source === 'select' || ev.source === 'find') s.following = false;
      break;
    }

    case 'scroll': {
      const m = ev.metrics;
      const last = s.last;
      s.last = m;
      s.below = hasBelow(m, s.spacer);
      if (ev.programmatic) break;
      // Content got shorter and the browser clamped the position: not the reader's doing.
      if (last && m.scrollHeight < last.scrollHeight && m.scrollTop < last.scrollTop) break;
      const down = !last || m.scrollTop > last.scrollTop;
      const up = last && m.scrollTop < last.scrollTop;
      if (up) s.following = false;
      else if (down && atBottom(m)) { s.following = true; s.unread = 0; s.released = s.latest; }
      break;
    }

    case 'resize': {
      let m = ev.metrics;
      if (s.turn && ev.turnTop != null) {
        const spacer = turnSpacer({ clientHeight: m.clientHeight, contentHeight: ev.contentHeight, turnTop: ev.turnTop });
        if (spacer !== s.spacer) {
          m = { ...m, scrollHeight: m.scrollHeight - s.spacer + spacer };
          s.spacer = spacer;
          effects.push({ type: 'spacer', height: spacer });
        }
      }
      s.last = m;
      if (ev.latestKey != null) s.latest = ev.latestKey;
      if (s.following && maxTop(m) - m.scrollTop > 0.5) {
        let top = maxTop(m);
        // Rule 6: stop at the start of the latest turn while it is still on screen or below.
        if (ev.latestTop != null && ev.latestKey !== s.released) {
          const hold = holdTop(ev.latestTop);
          if (hold >= m.scrollTop - 0.5 && hold < top - 0.5) { top = hold; s.following = false; }
        }
        if (Math.abs(top - m.scrollTop) > 0.5) effects.push({ type: 'scroll', top, smooth: false });
        s.last = { ...m, scrollTop: top };
      }
      s.below = hasBelow(s.last, s.spacer);
      break;
    }

    case 'message': {
      if (!s.following && !ev.visible) s.unread += 1;
      break;
    }

    case 'turn': {
      const m = ev.metrics;
      const spacer = turnSpacer({ clientHeight: m.clientHeight, contentHeight: ev.contentHeight, turnTop: ev.turnTop });
      const scrollHeight = m.scrollHeight - s.spacer + spacer;
      const top = Math.min(turnScrollTop(ev.turnTop), Math.max(0, scrollHeight - m.clientHeight));
      s.turn = true;
      if (ev.latestKey != null) s.latest = ev.latestKey;
      s.following = false;
      s.unread = 0;
      s.spacer = spacer;
      s.last = { ...m, scrollHeight, scrollTop: top };
      s.below = hasBelow(s.last, spacer);
      effects.push({ type: 'spacer', height: spacer }, { type: 'scroll', top, smooth: true });
      break;
    }

    case 'jump': {
      const m = ev.metrics;
      s.following = true;
      s.unread = 0;
      s.below = false;
      s.released = s.latest;
      s.last = { ...m, scrollTop: maxTop(m) };
      effects.push({ type: 'scroll', top: maxTop(m), smooth: true });
      break;
    }

    case 'status': {
      const message = announcementFor(ev.prev, ev.next);
      if (ev.next === 'streaming') s.responding = true;
      else if (ev.prev === 'streaming') s.responding = false;
      if (message) effects.push({ type: 'announce', message });
      break;
    }

    default:
      break;
  }
  s.above = s.last ? hasAbove(s.last) : false;
  return { state: s, effects };
}
