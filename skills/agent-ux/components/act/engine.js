// act(source, targets, options): the assistant does something on the page, and you see it done.
//
//   const run = act(word, { target: cell, label: 'Dinner on Friday', apply: () => fill(cell), undo: () => empty(cell) });
//   await run.finished;
//   run.takeBack();
//
// In order: the page scrolls to the target if it is out of view, the source lights up, the target dims, a dot flies
// from one to the other, and your apply() runs at the very moment it lands, so the real change happens under the eye.
// Then the target settles and a ring stays around it for a moment. Nothing here blocks the page or moves the focus.
import { announce } from '../core/element.js';
import { play } from '../motion/_util.js';
import { schedule, poseAt, legs, scrollDelta, spoken, clamp, easeFn, BASE } from './_math.js';
import { isEl, isRange, elementOf, rectsOf, union, scrollers } from './_dom.js';
import { actLayer, readManners } from './act-layer.js';

const active = new Set();
const BACK_RATE = 1.25; // going back is a little faster: you have seen the way already
const LEAVE = 120; // ms for a target to dim before its dot leaves it again

const get = (x) => {
  try { return typeof x === 'function' ? x() : x; } catch { return null; }
};
const node = (x) => (isEl(x) || isRange(x) ? x : null);

class Item {
  constructor(t, source, opts) {
    const o = node(t) || typeof t === 'function' ? { target: t } : t;
    this.source = o.source ?? source;
    this.target = o.target;
    this.apply = o.apply || opts.apply;
    this.undo = o.undo === null ? null : o.undo || opts.undo || null;
    /** read | write | costly. Costly waits for a yes. */
    this.tier = o.tier || opts.tier || 'write';
    this.label = o.label || '';
    this.ask = o.ask || opts.ask || '';
    this.into = !!o.into;
    this.data = o.data;
    /** todo | done | failed | back | skipped */
    this.status = 'todo';
    this.made = null;
  }

  get costly() { return this.tier === 'costly'; }

  /** What to look at now: what apply() made, else the target, else nothing. */
  el() {
    if (this.made?.isConnected) return this.made;
    const t = get(this.target);
    return isEl(t) && !t.isConnected ? null : t;
  }

  /** Where the dot lands. Kept when the target goes away, so a dot in flight has somewhere to finish. */
  aim() {
    const t = this.el();
    const r = rectsOf(t)[0];
    if (!r) return this._aim || null;
    const at = { x: r.left + Math.min(r.width / 2, 72), y: r.top + r.height / 2 };
    const last = this.into && !this.made && isEl(t) ? [...t.children].filter((c) => c.getClientRects().length).at(-1)?.getBoundingClientRect() : null;
    if (last) {
      // The free place in it: after the last thing on a row, under the last thing in a column.
      if (last.right + 48 < r.right) Object.assign(at, { x: last.right + 24, y: last.top + last.height / 2 });
      else at.y = Math.min(r.bottom, last.bottom + 6);
    }
    this._aim = at;
    return at;
  }

  /** Where the dot comes from. A source scrolled away is still somewhere: the dot enters by the edge it left by. */
  from() {
    const r = rectsOf(get(this.source))[0];
    if (r) this._from = { x: clamp(r.left + r.width / 2, 8, innerWidth - 8), y: clamp(r.top + r.height / 2, -8, innerHeight + 8) };
    return this._from || null;
  }
}

export class ActRun {
  constructor(source, targets, opts = {}) {
    this.options = opts;
    this.layer = opts.layer || actLayer();
    const list = Array.isArray(targets) ? targets : targets instanceof NodeList || targets instanceof HTMLCollection ? [...targets] : [targets];
    this.items = list.filter(Boolean).map((t) => new Item(t, source, opts));
    /** playing | waiting | paused | done | stopped | back */
    this.status = 'playing';
    this._dir = 1;
    this._k = 0; // which burst
    this._t = 0; // ms inside it
    this._last = 0;
    this._late = [];
    this.finished = new Promise((r) => { this._rest = r; });
    this._ctx = this.items.map((i) => elementOf(i.el())).find(Boolean) || elementOf(get(source)) || document.documentElement;
    this._onHide = () => { if (document.hidden) this.finish(); };
    this._letGo = () => { this._scroll = null; };
    // Two runs on one target: the first is brought to its end before the second begins.
    const mine = this.items.map((i) => i.el()).filter(Boolean);
    for (const r of [...active]) if (r.items.some((i) => mine.includes(i.el()))) r.finish();
    this._bursts = this._cut();
    this._begin();
    this.layer.started(this);
  }

  /** True while something is on its way or waiting for a yes. */
  get moving() { return active.has(this); }
  get canTakeBack() { return this.items.some((i) => i.status === 'done' && i.undo); }

  /* ---------- controls ---------- */

  /** Hold everything where it is. */
  pause() {
    if (this.status === 'playing') this.status = 'paused';
    return this;
  }

  play() {
    if (this.status === 'paused') { this.status = 'playing'; this._last = 0; }
    return this;
  }

  /** Yes to the costly target the run is waiting on. */
  approve() {
    if (this.status !== 'waiting') return false;
    this._leg.ok = true;
    this._waitRing?.remove();
    this._resume();
    return true;
  }

  /** No: the dot goes home, nothing is changed, the run carries on with what comes next. */
  decline() {
    if (this.status !== 'waiting') return false;
    this._retreat();
    if (this._fast) { this._close(); this._k++; }
    this._resume();
    return true;
  }

  /** Do no more. What has landed stays; what is in the air goes home. */
  stop() {
    if (!this.moving || this._dir < 0) return this.finished;
    this._stopping = true;
    if (this._leg && !this._fast) { this._retreat(); this._resume(); } else this._end('stopped');
    return this.finished;
  }

  /** Skip the show: do all that is left at once. A costly target still waits for its yes. */
  finish() {
    if (!this.moving) return this;
    this._scroll = null;
    if (this._dir < 0) {
      for (const it of [...this.items].reverse()) this._revert(it);
      this._end('back');
      return this;
    }
    if (this._stopping) { this._end('stopped'); return this; }
    for (;;) {
      const leg = this._leg || this._open(this._k);
      if (!leg) break;
      if (this._m.still && !leg.scrolled) { leg.scrolled = true; this._jump(leg); }
      const i = leg.items.findIndex((it) => it.costly && it.status === 'todo');
      if (i >= 0 && !leg.ok) {
        this._t = leg.plan.items[i].gate;
        this._ask(leg.items[i]);
        return this;
      }
      for (const it of leg.items) this._land(it);
      this._close();
      this._k++;
    }
    this._end('done');
    return this;
  }

  /**
   * Undo what this run did, by playing it the other way: from wherever it is now, undo() runs as each dot leaves its
   * target, and the dots go back into the words. Resolves when the page is as it was. A target with no undo is left alone.
   */
  takeBack() {
    if (this._dir < 0) return this._backing;
    this._backing = new Promise((r) => { this._restBack = r; });
    const was = this.moving;
    this._dir = -1;
    this._stopping = false;
    this._scroll = null;
    this._waitRing?.remove();
    for (const it of this.items) {
      it.keep = it.status === 'done' && !it.undo;
      it._ring?.remove();
    }
    if (this._leg) this._leg.back = false;
    if (was) this._resume();
    else {
      this._k = this._bursts.length - 1;
      this.status = 'playing';
      this._begin();
    }
    return this._backing;
  }

  /* ---------- the clock ---------- */

  /** No show: motion is off, or nobody is looking. */
  get _fast() { return this._m.still || document.hidden; }

  _begin() {
    this._m = readManners(this._ctx.isConnected ? this._ctx : document.documentElement);
    active.add(this);
    this._last = 0;
    this.layer.raise();
    document.addEventListener('visibilitychange', this._onHide);
    for (const e of ['wheel', 'touchstart']) addEventListener(e, this._letGo, { passive: true, capture: true });
    if (this._fast) queueMicrotask(() => this.finish());
    else this._clock = this.layer.live((_, now) => this._frame(now));
  }

  _resume() {
    this.status = 'playing';
    this._last = 0;
    if (this._fast) this.finish();
    else this._clock ||= this.layer.live((_, now) => this._frame(now));
  }

  /** Targets that fit on one screen share a burst. A costly one is alone, so its wait holds nothing else. */
  _cut() {
    return legs(this.items.map((it) => {
      const t = it.el();
      const r = rectsOf(t)[0] || { top: 0, bottom: 0 };
      return { top: r.top, bottom: r.bottom, group: node(t) ? scrollers(t)[0] || null : null, alone: it.costly };
    }), innerHeight * 0.72);
  }

  _open(k) {
    const idx = this._bursts[k];
    if (!idx) return null;
    const items = idx.map((i) => this.items[i]);
    const leg = { items, ok: false, scrolled: false, back: false };
    leg.skin = this.layer.skin(elementOf(items.map((i) => i.el()).find(Boolean)) || document.documentElement);
    this._leg = leg;
    this._t = 0;
    this._plan(leg);
    leg.parts = items.map((it, i) => ({
      src: this.layer.source(leg.skin, () => get(it.source), it.costly ? 'costly' : ''),
      dot: leg.plan.items[i].dot ? this.layer.dot(leg.skin, this._m, it.costly ? 'costly' : '') : null,
      shade: 1,
    }));
    // The words light up before the page moves when they are in sight: moving it may take them away.
    leg.litFirst = items.some((it) => {
      const r = rectsOf(get(it.source))[0];
      return r && r.top >= 0 && r.bottom <= innerHeight;
    });
    return leg;
  }

  _plan(leg) {
    leg.plan = schedule(leg.items.map((it) => {
      const a = it.from();
      const b = it.aim();
      return { dist: a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0, costly: it.costly };
    }), this._m);
  }

  _close() {
    const leg = this._leg;
    if (!leg) return;
    this._leg = null;
    leg.parts.forEach((p, i) => { p.src.remove(); p.dot?.remove(); this._undim(leg.items[i]); });
    // The last dot is still spreading, its line still fading.
    setTimeout(() => { leg.skin.remove(); this.layer.rest(); }, this._fast ? 0 : Math.max(500, this._m.settle));
  }

  _frame(now) {
    if (!this.moving) return false;
    if (this.status === 'paused') { this._last = 0; this._draw(now, 0); return true; }
    const dt = this._last ? Math.min(50, now - this._last) : 0;
    this._last = now;
    if (!this._leg) {
      if (!this._open(this._k)) { this._end(this._dir < 0 ? 'back' : 'done'); return false; }
      if (this._dir < 0) this._t = this._leg.plan.length + LEAVE;
    }
    const leg = this._leg;
    const back = this._dir < 0 || leg.back;

    // Bring the targets into view, once per burst. Your own scrolling wins over ours.
    if (!leg.scrolled && !leg.back && (this._dir < 0 || !leg.litFirst || this._t >= this._m.glow * 0.8)) {
      leg.scrolled = true;
      this._scroll = this._aimScroll(leg);
    }
    if (this._scroll) {
      const s = this._scroll;
      s.t += dt;
      const p = s.ease(clamp(s.t / s.ms));
      for (const m of s.moves) m.el.scrollTo({ top: m.from + m.by * p, behavior: 'instant' });
      if (s.t >= s.ms) {
        this._scroll = null;
        if (this._t < this._m.glow) this._plan(leg);
      }
      this._draw(now, dt);
      return true;
    }

    if (this.status === 'playing') {
      this._t += back ? -dt * BACK_RATE : dt;
      if (!back && !leg.ok) {
        const w = leg.items.findIndex((it, i) => it.costly && it.status === 'todo' && this._t >= leg.plan.items[i].gate);
        if (w >= 0) { this._t = leg.plan.items[w].gate; this._ask(leg.items[w]); }
      }
      leg.items.forEach((it, i) => {
        const at = leg.plan.items[i].land;
        if (!back && this._t >= at && it.status === 'todo') { leg.parts[i].dot?.burst(); this._land(it); }
        if (this._dir < 0 && this._t < at) this._revert(it);
      });
    }
    this._draw(now, dt);
    if (!back && this._t >= leg.plan.length) { this._close(); this._k++; }
    if (back && this._t <= 0) {
      this._close();
      if (this._stopping) { this._end('stopped'); return false; }
      this._k += this._dir;
    }
    return true;
  }

  _aimScroll(leg) {
    const u = union(leg.items.flatMap((it) => rectsOf(it.el()).slice(0, 1)));
    const first = leg.items.map((it) => it.el()).find((t) => elementOf(t));
    if (!u || !first) return null;
    const moves = [];
    let shift = 0;
    for (const el of scrollers(first)) {
      const page = el === document.scrollingElement;
      const top = page ? 0 : el.getBoundingClientRect().top + el.clientTop;
      const height = page ? innerHeight : el.clientHeight;
      const cs = getComputedStyle(el);
      const pad = (v) => Math.max(24, parseFloat(v) || 0);
      const by = scrollDelta(u.top - shift - top, u.bottom - shift - top, height, { before: pad(cs.scrollPaddingTop), after: pad(cs.scrollPaddingBottom) });
      const real = clamp(el.scrollTop + by, 0, el.scrollHeight - el.clientHeight) - el.scrollTop;
      if (Math.abs(real) < 2) continue;
      moves.push({ el, from: el.scrollTop, by: real });
      shift += real;
    }
    if (!moves.length) return null;
    const far = Math.max(...moves.map((m) => Math.abs(m.by)));
    return { t: 0, ms: clamp(far / 4, BASE.scroll, 360), moves, ease: easeFn(this._m.stepped ? 'steps(6, end)' : 'cubic-bezier(0.4, 0, 0.1, 1)') };
  }

  _jump(leg) {
    for (const m of this._aimScroll(leg)?.moves || []) m.el.scrollTo({ top: m.from + m.by, behavior: 'instant' });
  }

  _draw(now, dt) {
    const leg = this._leg;
    if (!leg) return;
    // Several targets asked for by one word light it once, as much as the one that needs it most.
    const lit = new Map();
    const glow = (it, part, g) => { const k = typeof it.source === 'function' ? it : it.source; const o = lit.get(k); if (!o) lit.set(k, { part, g }); else { o.g = Math.max(o.g, g); if (o.part !== part) part.src.set(0); } };
    leg.items.forEach((it, i) => {
      const part = leg.parts[i];
      const s = leg.plan.items[i];
      // Left as it is: already done while the others go home, or nothing to take back.
      if (it.keep || it.status === 'failed' || (leg.back && it.status === 'done')) {
        glow(it, part, 0);
        part.dot?.set();
        this._undim(it);
        return;
      }
      const pose = poseAt(s, this._t, this._m);
      if (pose.fly && this.status === 'waiting') pose.fly.wait = true;
      glow(it, part, this._m.stepped ? Math.round(pose.glow) : pose.glow);
      const b = it.aim();
      part.dot?.set(it.from() || b, b, pose.fly, now);
      const leaving = this._dir < 0 && it.status === 'done';
      let goal = 1 - 0.75 * pose.dim;
      if (leaving) goal = this._t < s.land + LEAVE ? 0.25 : 1;
      // A place to add to is not dimmed: nothing already in it is about to change.
      else if (it.status === 'done' || it.into) goal = 1;
      part.shade = this._m.stepped ? (goal < 0.6 ? 0.25 : 1) : part.shade + (goal - part.shade) * (1 - Math.exp(-dt / 45));
      if (part.shade > 0.995) this._undim(it);
      else this._dim(it, part.shade);
    });
    for (const { part, g } of lit.values()) part.src.set(g);
  }

  _dim(it, v) {
    const el = it.el();
    if (!isEl(el)) return;
    if (it._shade?.effect.target !== el) {
      it._shade?.cancel();
      it._shade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, fill: 'both' });
      it._shade.pause();
    }
    it._shade.currentTime = (1 - v) * 1000;
  }

  _undim(it) {
    it._shade?.cancel();
    it._shade = null;
  }

  /* ---------- the changes themselves ---------- */

  _land(it) {
    if (it.status !== 'todo') return;
    it.status = 'done';
    try {
      const r = it.apply?.(node(it.el()), it);
      if (isEl(r)) it.made = r;
      else if (typeof r?.then === 'function') this._late.push(Promise.resolve(r).then((v) => { if (isEl(v)) it.made = v; }, (e) => this._fail(it, e)));
    } catch (e) {
      this._fail(it, e);
      return;
    }
    this._undim(it);
    const el = it.el();
    if (isEl(el) && !this._fast) {
      // Light comes back quickly; only the rise follows the brand's spring.
      play(el, [{ opacity: it.into ? 0 : 0.25 }, { opacity: 1 }], { duration: Math.min(260, this._m.settle), easing: this._m.easeOut, fill: 'none' });
      if (this._m.rise) play(el, [{ translate: `0 ${this._m.rise}px` }, { translate: '0 0' }], { duration: this._m.settle, easing: this._m.spring, fill: 'none' });
    }
    it._ring = this.layer.ring(() => it.el(), this._m);
    this.layer.landed(this, it);
  }

  _fail(it, error) {
    it.status = 'failed';
    it.error = error;
    this._undim(it);
    it._ring?.remove();
    it._ring = this.layer.ring(() => it.el(), this._m, { tone: 'fail' });
  }

  _revert(it) {
    if (it.status !== 'done' || !it.undo) return;
    it.aim(); // remember where it stood: undo() may remove it
    const el = node(it.el());
    it.status = 'back';
    this._undim(it);
    try {
      const r = it.undo(el, it);
      if (typeof r?.then === 'function') this._late.push(Promise.resolve(r).catch((e) => this._fail(it, e)));
    } catch (e) {
      this._fail(it, e);
    }
    it.made = null;
  }

  _ask(it) {
    if (this.status === 'waiting') return;
    this.status = 'waiting';
    announce(it.ask || (it.label ? `${it.label}: waiting for your yes.` : 'Waiting for your yes.'));
    this._waitRing = this.layer.ring(() => it.el(), this._m, { tone: 'costly', stay: true });
    this.layer.waits(this, it);
    const ask = this.options.confirm;
    if (ask) Promise.resolve().then(() => ask(it, this)).then((yes) => (yes ? this.approve() : this.decline()), () => this.decline());
  }

  /** The dots still in the air go home. What has landed is left alone. */
  _retreat() {
    this._waitRing?.remove();
    this._scroll = null;
    this._leg.back = true;
    for (const it of this._leg.items) if (it.status === 'todo') it.status = 'skipped';
  }

  async _end(status) {
    if (!active.delete(this)) return;
    this._waitRing?.remove();
    this._clock?.stop();
    this._clock = null;
    this._close();
    document.removeEventListener('visibilitychange', this._onHide);
    for (const e of ['wheel', 'touchstart']) removeEventListener(e, this._letGo, { capture: true });
    for (const it of this.items) if (it.status === 'todo') it.status = 'skipped';
    this.status = status;
    await Promise.all(this._late.splice(0));
    if (this.status !== status || this.moving) return; // taken back in the meantime
    const own = status === 'back' ? this.options.unsay : this.options.say;
    const plain = status !== 'stopped' && !this.items.some((i) => i.status === 'failed' || i.keep);
    if (own !== false) announce(typeof own === 'function' ? own(this) : own && plain ? own : spoken(this.items, status === 'back'));
    this.layer.ended(this);
    this._rest(this);
    if (status === 'back') this._restBack(this);
  }
}

/**
 * Do something on the page in front of the person.
 * @param source  the words that asked for it: an element, a Range, a point { x, y }, or a function that returns one
 * @param targets one or several of: an element, a Range, a function that returns one, or
 *                { target, source, label, tier, ask, into, apply(el, item), undo(el, item) }
 * @param options { apply, undo, tier, confirm(item, run), say, unsay, layer }
 * @returns ActRun { status, items, finished, takeBack(), stop(), finish(), pause(), play(), approve(), decline() }
 */
export function act(source, targets, options = {}) { return new ActRun(source, targets, options); }

/** The runs moving right now. */
export const runs = () => [...active];
