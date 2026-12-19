// <vg-thread> — the message scroller. The rules live in chat/scroll-logic.js (a pure state machine);
// this element feeds it DOM events and carries out its effects.
//   - follows the bottom only while the reader is at the bottom
//   - stops the moment they scroll up, select text, search the page or use the keyboard to move
//   - a new user turn starts near the top of the view, with a glimpse of the previous message
//   - offers "Jump to latest" with a count of messages that arrived out of view
//   - never carries the start of the latest turn out of view on its own: a thread that opens with more
//     than fits (or grows past a short pane) stops with that turn's first line at the top
//   - says "3 earlier messages" on its top edge whenever something is hidden above
//   - tells a screen reader "Agent is responding" and "Response complete", never each token
import { VgElement, define, html, css, announce, prefersReducedMotion } from '../core/element.js';
import { icon } from '../core/icons.js';
import { composedContains } from './_util.js';
import { initialState, reduce, jumpLabel, earlierLabel, countAbove, isLeaveKey, anchorDelta, pickAnchor } from './scroll-logic.js';

const nativeAnchoring = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('overflow-anchor', 'auto');

export class VgThread extends VgElement {
  static props = {
    /** Accessible name of the log */
    label: { type: String, default: 'Conversation' },
  };

  static styles = css`
    :host { display: block; position: relative; height: 100%; min-height: 0; container-type: inline-size; }
    .scroller {
      height: 100%; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;
      scrollbar-gutter: stable; scrollbar-width: thin; scrollbar-color: var(--vg-line-strong) transparent;
    }
    .scroller:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .content {
      display: flow-root; max-width: var(--vg-thread-measure, 760px); margin: var(--vg-thread-margin, 0 auto);
      padding: var(--vg-thread-pad, var(--vg-s-7) var(--vg-s-7) var(--vg-s-8));
    }
    ::slotted(*) { margin-top: var(--vg-s-7); }
    ::slotted(:first-child) { margin-top: 0; }
    /* Reserved space is never a scroll anchor: it changes height by design. */
    .spacer { overflow-anchor: none; }
    .empty { color: var(--vg-fg-3); font-size: var(--vg-text-sm); }

    /* The top-edge cue: a strip that says how much is hidden above. It covers the first line of the view,
       so a line cut by the edge is never shown without it. */
    .earlier {
      position: absolute; top: 0; left: 0; right: 0; z-index: 1;
      display: flex; align-items: center; justify-content: center; gap: var(--vg-s-3);
      height: 24px; padding: 0 var(--vg-s-5); border: 0; border-bottom: var(--vg-border);
      background: var(--vg-thread-cue-bg, var(--vg-surface)); color: var(--vg-fg-2);
      font-size: var(--vg-text-2xs); font-weight: 550; cursor: pointer;
      transition: opacity var(--vg-dur-1) var(--vg-ease-out), visibility var(--vg-dur-1);
    }
    .earlier:hover { color: var(--vg-fg); background: var(--vg-surface-2); }
    .earlier:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .earlier[data-show="false"] { opacity: 0; visibility: hidden; pointer-events: none; }

    .jump {
      position: absolute; right: var(--vg-s-6); bottom: var(--vg-s-5); box-shadow: var(--vg-shadow-pop);
      transition: opacity var(--vg-dur-2) var(--vg-ease-out), transform var(--vg-dur-2) var(--vg-ease-out), visibility var(--vg-dur-2);
    }
    .jump[data-show="false"] { opacity: 0; transform: translateY(var(--vg-s-3)); visibility: hidden; pointer-events: none; }
    .jump .n {
      min-width: 18px; padding: 0 var(--vg-s-2); height: 16px; display: inline-grid; place-items: center;
      border-radius: var(--vg-radius-sm); background: var(--vg-ink); color: var(--vg-on-ink);
      font-size: var(--vg-text-2xs); font-weight: 650; font-variant-numeric: tabular-nums;
    }
    @container (max-width: 420px) {
      .content { padding: var(--vg-thread-pad, var(--vg-s-6) var(--vg-s-5) var(--vg-s-8)); }
      .jump { right: var(--vg-s-4); }
    }
  `;

  constructor() {
    super();
    this._s = initialState();
    this._seen = new WeakSet();
    this._auto = null;
    this._count = 0;
    this._earlier = 0;
    this._keys = new WeakMap();
    this._key = 0;
  }

  /** Is the view pinned to the latest message? */
  get following() { return this._s.following; }
  /** Messages that arrived out of view since the reader left the bottom. */
  get unread() { return this._s.unread; }
  /** Is something hidden above the view? */
  get hasEarlier() { return this._s.above; }

  render() {
    const s = this._s;
    const show = !s.following && (s.below || s.unread > 0);
    return html`
      <div class="scroller" role="log" aria-label="${this.label}" aria-live="${s.responding ? 'off' : 'polite'}" aria-busy="${s.responding ? 'true' : 'false'}"
        tabindex="0" data-keydown="onKey">
        <div class="content">
          <slot></slot>
          ${this._count ? '' : html`<p class="empty">No messages yet.</p>`}
        </div>
        <div class="spacer" aria-hidden="true"></div>
      </div>
      <button class="earlier" type="button" data-click="onEarlier" data-show="${s.above ? 'true' : 'false'}" aria-label="${earlierLabel(this._earlier)}. Scroll up.">
        ${icon('arrow-up', 12)} <span>${earlierLabel(this._earlier)}</span>
      </button>
      <button class="jump btn btn-sm" type="button" data-click="onJump" data-show="${show ? 'true' : 'false'}" aria-label="${jumpLabel(s.unread)}">
        ${icon('arrow-down', 14)} <span>Jump to latest</span>${s.unread ? html`<span class="n" aria-hidden="true">${s.unread > 99 ? '99+' : s.unread}</span>` : ''}
      </button>
    `;
  }

  connected() {
    const sc = (this._scroller = this.$('.scroller'));
    this._content = this.$('.content');
    this._spacer = this.$('.spacer');
    const ac = (this._abort = new AbortController());
    const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { signal: ac.signal, ...opts });

    on(sc, 'scroll', () => this._onScroll(), { passive: true });
    on(sc, 'wheel', (e) => { if (e.deltaY < 0) this._intent('wheel', 'up'); }, { passive: true });
    on(sc, 'touchstart', (e) => { this._touchY = e.touches[0]?.clientY; }, { passive: true });
    on(sc, 'touchmove', (e) => {
      const y = e.touches[0]?.clientY;
      if (y != null && this._touchY != null && y - this._touchY > 4) this._intent('touch', 'up');
    }, { passive: true });
    // A press on the scroller itself (not on a message) is a press on the scrollbar.
    on(sc, 'pointerdown', (e) => { if (e.composedPath()[0] === sc) this._intent('scrollbar'); });
    on(this, 'selectstart', () => this._intent('select'));
    on(document, 'selectionchange', () => {
      const sel = document.getSelection();
      if (sel && !sel.isCollapsed && composedContains(this, sel.anchorNode)) this._intent('select');
    });
    // Find in page moves the view on its own; get out of its way before it does.
    on(window, 'keydown', (e) => { if ((e.ctrlKey || e.metaKey) && isLeaveKey(e)) this._intent('find'); });

    this._ro = new ResizeObserver(() => this._onResize());
    this._ro.observe(this._content);
    this._ro.observe(sc);

    this._mo = new MutationObserver((records) => this._onMutations(records));
    this._mo.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['status'], attributeOldValue: true });

    for (const el of this.children) {
      this._seen.add(el);
      if (el.getAttribute('status') === 'streaming') this._step({ type: 'status', prev: null, next: 'streaming' }, true);
    }
    this._count = this.children.length;
    this.requestUpdate();
    this._onResize();
  }

  disconnected() {
    this._abort?.abort();
    this._ro?.disconnect();
    this._mo?.disconnect();
  }

  /** Scroll to the newest message and follow it again. */
  scrollToLatest() {
    this._step({ type: 'jump', metrics: this._metrics() });
  }

  /**
   * Start a turn at a message (normally the user's new message, already appended):
   * it is placed near the top of the view and the view stops following, so the answer can be read
   * from its first line while it grows into the space reserved below.
   */
  startTurn(messageEl) {
    if (!messageEl || messageEl.parentNode !== this) return;
    this._seen.add(messageEl);
    this._turnEl = messageEl;
    this._count = this.children.length;
    this._step({ type: 'turn', metrics: this._metrics(), ...this._turnMetrics(), ...this._latestMetrics() });
  }

  /** Go one view up (the top-edge cue). Counts as the reader choosing where to read. */
  scrollToEarlier() {
    const sc = this._scroller;
    this._intent('key', 'up');
    const top = Math.max(0, sc.scrollTop - Math.max(48, sc.clientHeight - 48));
    sc.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  onEarlier() {
    this.scrollToEarlier();
    this._scroller.focus({ preventScroll: true });
  }

  onJump() {
    this.scrollToLatest();
    // The button is about to hide: keep focus somewhere real.
    this._scroller.focus({ preventScroll: true });
  }

  onKey(e) {
    if (isLeaveKey(e)) this._intent('key', 'up');
  }

  _metrics() {
    const sc = this._scroller;
    return { scrollTop: sc.scrollTop, scrollHeight: sc.scrollHeight, clientHeight: sc.clientHeight };
  }

  _turnMetrics() {
    const el = this._turnEl;
    if (!el || !el.isConnected || el.parentNode !== this) return {};
    const c = this._content.getBoundingClientRect();
    const sc = this._scroller;
    // Positions are measured in the scroller's own coordinates, so they do not depend on the scroll position.
    const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
    const contentBottom = c.bottom - sc.getBoundingClientRect().top + sc.scrollTop;
    return { turnTop: top, contentHeight: contentBottom };
  }

  /* The start of the latest turn: the last user message, else the last message. The key names the element,
     so the logic can tell a turn the reader has already gone past from a new one. */
  _latestMetrics() {
    let el = null;
    for (let n = this.lastElementChild; n; n = n.previousElementSibling) {
      if (n.getAttribute('role') === 'user') { el = n; break; }
    }
    el = el || this.lastElementChild;
    if (!el) return {};
    if (!this._keys.has(el)) this._keys.set(el, ++this._key);
    const sc = this._scroller;
    return { latestTop: el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop, latestKey: this._keys.get(el) };
  }

  /* How many messages end above the cue: the number it shows. */
  _countEarlier() {
    let n = 0;
    if (this._s.above) {
      const edge = this._scroller.getBoundingClientRect().top + 24;
      n = countAbove([...this.children].map((k) => k.getBoundingClientRect()), edge);
    }
    if (n !== this._earlier) { this._earlier = n; this.requestUpdate(); }
  }

  _intent(source, direction) {
    this._auto = null;
    this._step({ type: 'intent', source, direction });
  }

  _step(ev, quiet) {
    const before = this._s;
    const { state, effects } = reduce(before, ev);
    this._s = state;
    for (const fx of effects) {
      if (fx.type === 'spacer') this._spacer.style.height = fx.height + 'px';
      else if (fx.type === 'scroll') this._scrollTo(fx.top, fx.smooth);
      else if (fx.type === 'announce' && !quiet) announce(fx.message);
    }
    if (state.following !== before.following) this.emit('vg-follow-change', { following: state.following });
    if (state.above !== before.above) this.emit('vg-earlier-change', { earlier: state.above });
    if (state.following !== before.following || state.unread !== before.unread || state.below !== before.below || state.responding !== before.responding || state.above !== before.above) {
      this.requestUpdate();
    }
  }

  _scrollTo(top, smooth) {
    const sc = this._scroller;
    const glide = smooth && !prefersReducedMotion();
    this._auto = { top, until: performance.now() + (glide ? 1000 : 150) };
    sc.scrollTo({ top, behavior: glide ? 'smooth' : 'auto' });
  }

  _onScroll() {
    const m = this._metrics();
    let programmatic = false;
    const a = this._auto;
    if (a) {
      const now = performance.now();
      programmatic = now <= a.until;
      if (!programmatic || Math.abs(m.scrollTop - a.top) <= 1) this._auto = null;
    }
    this._step({ type: 'scroll', metrics: m, programmatic });
    this._countEarlier();
    this._markAnchor();
  }

  _onResize() {
    if (!this._scroller) return;
    this._holdAnchor();
    this._step({ type: 'resize', metrics: this._metrics(), ...this._turnMetrics(), ...this._latestMetrics() });
    this._countEarlier();
    this._markAnchor();
  }

  _onMutations(records) {
    let count = false;
    for (const r of records) {
      if (r.type === 'attributes') {
        if (r.target.parentNode === this) this._step({ type: 'status', prev: r.oldValue, next: r.target.getAttribute('status') });
        continue;
      }
      if (r.target !== this) continue;
      count = true;
      const view = this._scroller.getBoundingClientRect();
      for (const node of r.addedNodes) {
        if (node.nodeType !== 1 || this._seen.has(node)) continue;
        this._seen.add(node);
        this._step({ type: 'message', visible: node.getBoundingClientRect().top < view.bottom });
        if (node.getAttribute('status') === 'streaming') this._step({ type: 'status', prev: null, next: 'streaming' });
      }
    }
    if (count && this._count !== this.children.length) {
      this._count = this.children.length;
      this.requestUpdate();
    }
  }

  /* Scroll anchoring for browsers without overflow-anchor: when something above the reading
     position changes height, move the scroll position by the same amount. */
  _markAnchor() {
    if (nativeAnchoring) return;
    const view = this._scroller.getBoundingClientRect();
    const kids = [...this.children];
    const i = pickAnchor(kids.map((k) => k.getBoundingClientRect()), view.top);
    this._anchor = i < 0 ? null : { el: kids[i], top: kids[i].getBoundingClientRect().top - view.top };
  }

  _holdAnchor() {
    const a = this._anchor;
    if (nativeAnchoring || !a || this._s.following || !a.el.isConnected) return;
    const view = this._scroller.getBoundingClientRect();
    const d = anchorDelta(a.top, a.el.getBoundingClientRect().top - view.top);
    if (!d) return;
    const top = this._scroller.scrollTop + d;
    this._auto = { top, until: performance.now() + 150 };
    this._scroller.scrollTop = top;
  }
}

define('vg-thread', VgThread);
