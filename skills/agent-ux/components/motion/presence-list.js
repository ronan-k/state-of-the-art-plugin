// <vg-presence-list> — enter, exit and reorder for any list of elements (receipts, toasts, steps).
// You add, remove and move children with plain DOM calls; a MutationObserver does the rest:
//   added    -> fades in and rises a few pixels (staggered when several arrive, capped)
//   removed  -> put back for the length of its exit, out of flow, inert, then really removed
//   the rest -> FLIP: measured before and after, moved with a transform to the new place
// Only transform and opacity are animated. With motion off nothing is deferred: the DOM is
// exactly what you made it.
import { VgElement, define, html, css } from '../core/element.js';
import { stagger } from './spring.js';
import { flipDelta, flipTransform, relativeRect, offsetRect } from './_flip.js';
import { motionOff, tokenMs, tokenPx, tokenEasing, play } from './_util.js';

export class VgPresenceList extends VgElement {
  static props = {
    /** Also play the enter for the children already there when the list connects. Off by default: what is on screen at load is not a change. */
    initial: { type: Boolean, default: false },
  };

  static styles = css`
    :host { display: grid; font: inherit; color: inherit; gap: var(--vg-presence-gap, var(--vg-s-4)); position: relative; align-content: start; }
    ::slotted([data-vg-exiting]) { pointer-events: none; }
  `;

  constructor() {
    super();
    this._rects = new Map(); // child -> layout rect relative to the host, from the last measure
    this._anims = new Map(); // child -> running FLIP/enter Animation
    this._ghosts = new Map(); // child -> { anim, style } while it plays its exit
  }

  connected() {
    this._mo = new MutationObserver((records) => this._onMutations(records));
    this._mo.observe(this, { childList: true });
    this._ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this._scheduleMeasure()) : null;
    this._ro?.observe(this);
    for (const c of this.children) this._ro?.observe(c);
    if (this.initial && !motionOff(this)) this._enter([...this.children]);
    this._measure();
  }

  disconnected() {
    this._mo?.disconnect();
    this._ro?.disconnect();
    cancelAnimationFrame(this._measureRaf);
    for (const [el] of this._ghosts) this._finishExit(el, true);
    for (const a of this._anims.values()) a.cancel();
    this._anims.clear();
    this._rects.clear();
  }

  /** Children that are really in the list (not the ones playing their exit). */
  get items() {
    return [...this.children].filter((c) => !this._ghosts.has(c));
  }

  _scheduleMeasure() {
    cancelAnimationFrame(this._measureRaf);
    this._measureRaf = requestAnimationFrame(() => this._measure());
  }

  // Remember where everything is laid out now (transforms excluded) for the next FLIP.
  _measure() {
    const origin = this.getBoundingClientRect();
    const next = new Map();
    for (const c of this.items) {
      const r = relativeRect(c.getBoundingClientRect(), origin);
      const a = this._anims.get(c);
      // An element in flight is displaced by its transform; keep its last known layout rect.
      next.set(c, a && a.playState === 'running' && this._rects.has(c) ? this._rects.get(c) : r);
    }
    this._rects = next;
  }

  // Run a DOM change of our own without seeing it come back as a mutation.
  _silently(fn) {
    const pending = this._mo.takeRecords(); // the host's own changes, if any are still queued
    fn();
    this._mo.takeRecords();
    if (pending.length) this._onMutations(pending);
  }

  _onMutations(records) {
    const added = new Set();
    const removed = new Map(); // el -> the sibling it stood before
    for (const r of records) {
      for (const n of r.removedNodes) {
        if (n.nodeType !== 1) continue;
        if (added.has(n)) added.delete(n); // added then removed in the same task: never seen
        else if (!removed.has(n)) removed.set(n, r.nextSibling);
      }
      for (const n of r.addedNodes) {
        if (n.nodeType === 1) added.add(n);
      }
    }

    const off = motionOff(this);
    const entering = [];
    for (const el of added) {
      if (el.parentNode !== this) continue;
      this._ro?.observe(el);
      if (this._ghosts.has(el)) { this._revive(el); continue; } // came back during its exit
      if (removed.has(el) || this._rects.has(el)) continue; // moved, not new
      entering.push(el);
    }
    const leaving = [];
    for (const [el, before] of removed) {
      if (el.parentNode === this) continue; // moved within the list
      this._ro?.unobserve(el);
      const ghost = this._ghosts.get(el);
      if (ghost) { // the host removed a node that was already leaving: let it go now
        this._ghosts.delete(el);
        this._restore(el, ghost);
        continue;
      }
      this._anims.get(el)?.cancel();
      this._anims.delete(el);
      // Only a node that is now nowhere gets an exit; one moved to another parent is left alone.
      if (!off && !el.parentNode && this._rects.has(el)) leaving.push([el, before]);
      else this._rects.delete(el);
    }

    if (off) {
      for (const a of this._anims.values()) a.cancel();
      this._anims.clear();
      this._measure();
      return;
    }

    // First: where each remaining child is on screen right now (old layout + transform in flight).
    const origin = this.getBoundingClientRect();
    const first = new Map();
    for (const c of this.items) {
      const cached = this._rects.get(c);
      if (!cached) continue;
      const a = this._anims.get(c);
      if (a && a.playState === 'running') {
        const visual = c.getBoundingClientRect();
        a.cancel();
        const layout = c.getBoundingClientRect();
        first.set(c, offsetRect(cached, visual.left - layout.left, visual.top - layout.top));
      } else {
        first.set(c, cached);
      }
      this._anims.delete(c);
    }

    for (const [el, before] of leaving) this._exit(el, before);

    // Last + Invert + Play
    const moveMs = tokenMs(this, '--vg-spring-gentle-dur', tokenMs(this, '--vg-dur-3', 320));
    const moveEase = tokenEasing(this, '--vg-spring-gentle', '--vg-ease-in-out');
    const last = new Map();
    for (const c of this.items) last.set(c, relativeRect(c.getBoundingClientRect(), origin));
    for (const [c, from] of first) {
      const to = last.get(c);
      if (!to) continue;
      const d = flipDelta(from, to);
      if (!d.moved) continue;
      const a = play(c, [{ transform: flipTransform(d) }, { transform: 'none' }], { duration: moveMs, easing: moveEase, fill: 'none' });
      if (a) this._track(c, a);
    }
    this._rects = last;
    this._enter(entering);
  }

  _track(el, anim) {
    this._anims.set(el, anim);
    const done = () => { if (this._anims.get(el) === anim) this._anims.delete(el); };
    anim.finished.then(done, done);
  }

  _enter(els) {
    if (!els.length) return;
    const duration = tokenMs(this, '--vg-dur-2', 200);
    const easing = tokenEasing(this, '--vg-ease-out');
    const dy = tokenPx(this, '--vg-enter-distance', 8);
    const step = tokenMs(this, '--vg-stagger-step', 40);
    const max = tokenMs(this, '--vg-stagger-max', 120);
    els.forEach((el, i) => {
      const a = play(el, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], {
        duration, easing, delay: stagger(i, { step, max }), fill: 'backwards',
      });
      if (a) this._track(el, a);
    });
  }

  // Put a removed child back, out of flow at the place it was, and let it fade out.
  _exit(el, before) {
    const rect = this._rects.get(el);
    this._rects.delete(el);
    const style = el.getAttribute('style'); // null when the element had none
    this._silently(() => {
      el.setAttribute('data-vg-exiting', '');
      el.inert = true;
      el.setAttribute('aria-hidden', 'true');
      Object.assign(el.style, {
        position: 'absolute', left: `${rect.left - this.clientLeft}px`, top: `${rect.top - this.clientTop}px`,
        width: `${rect.width}px`, height: `${rect.height}px`, margin: '0', boxSizing: 'border-box',
      });
      this.insertBefore(el, before && before.parentNode === this ? before : null);
    });
    const dy = tokenPx(this, '--vg-exit-distance', 4);
    // exits are the fastest thing in the system: --vg-dur-1
    const anim = play(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-dy}px) scale(0.98)` }], {
      duration: tokenMs(this, '--vg-dur-1', 120), easing: tokenEasing(this, '--vg-ease-out'), fill: 'forwards',
    });
    this._ghosts.set(el, { anim, style });
    if (!anim) { this._finishExit(el); return; }
    anim.finished.then(() => this._finishExit(el), () => {});
  }

  _restore(el, ghost) {
    ghost.anim?.cancel();
    if (ghost.style == null) el.removeAttribute('style');
    else el.setAttribute('style', ghost.style);
    el.inert = false;
    el.removeAttribute('aria-hidden');
    el.removeAttribute('data-vg-exiting');
  }

  _finishExit(el, quiet = false) {
    const ghost = this._ghosts.get(el);
    if (!ghost) return;
    this._ghosts.delete(el);
    const remove = () => { if (el.parentNode === this) el.remove(); };
    if (this._mo && !quiet) this._silently(remove); else remove();
    this._restore(el, ghost);
    if (!quiet) this.emit('vg-exited', { element: el });
  }

  // The host re-inserted a node while it was leaving: it is simply a member again.
  _revive(el) {
    const ghost = this._ghosts.get(el);
    this._ghosts.delete(el);
    this._restore(el, ghost);
  }

  render() {
    return html`<slot></slot>`;
  }
}

define('vg-presence-list', VgPresenceList);
