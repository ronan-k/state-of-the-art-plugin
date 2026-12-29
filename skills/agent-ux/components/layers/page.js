// <vg-page> — the way a page arrives and leaves. A band is drawn across the top, the title takes its place, then the
// blocks come up one after the other; from the fifth on they come together, so a long page never keeps anyone
// waiting. All of it is read from the brand: Bonk throws its blocks in, Orvelle lets them appear, Lapcount runs them past.
import { VgElement, define, html, css, raw } from '../core/element.js';
import { play, tokenMs, tokenPx, tokenEasing, motionOff } from '../motion/_util.js';
import { surfaceStyles } from './_styles.js';
import { cascadeDelay } from './_logic.js';

export class VgPage extends VgElement {
  static props = {
    /** Title of the page */
    heading: String,
    /** Words of the title to bring forward: they take the accent and rise a moment later */
    accent: String,
    /** Small line above the title: a date, a section */
    eyebrow: String,
    /** One or two sentences under it */
    lead: String,
    /** Leave out the band across the top */
    noBand: Boolean,
    /** Do not play the arrival when the page is shown; call arrive() yourself */
    still: Boolean,
    /** Heading level of the title */
    level: { type: Number, default: 1 },
  };

  static styles = [surfaceStyles, css`
    :host { display: block; container-type: inline-size; }
    .band {
      height: max(8px, calc(var(--vg-head-pad, 0px) * 1.6)); margin-bottom: var(--vg-s-6); border-block: var(--vg-head-rule, 0 solid transparent); border-top-width: 0;
      background: var(--vg-head-image, none), color-mix(in srgb, var(--vg-ink) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent));
      position: relative;
    }
    /* The brand's tier mark, laid flat: the band of the brands whose header strip is bare */
    .band::after { content: ""; position: absolute; left: 0; bottom: 0; width: 100%; height: var(--vg-mark-w, 4px); max-height: 4px; background: linear-gradient(90deg, var(--vg-ink) 0 72px, var(--vg-line-strong) 72px) 0 100% / 100% 100% no-repeat; clip-path: polygon(0 0, 72px 0, 72px calc(100% - 1px), 100% calc(100% - 1px), 100% 100%, 0 100%); }
    .top { display: grid; justify-items: var(--vg-title-align, start); gap: var(--vg-s-3); text-align: var(--vg-title-align, start); margin-bottom: var(--vg-s-7); }
    .title { font-size: clamp(26px, min(calc(var(--vg-text-2xl) * 1.5), 11.5cqi), 72px); line-height: var(--vg-leading-tight); max-width: 18ch; }
    .title em { display: inline-block; font-style: normal; color: var(--vg-ink); }
    .lead { max-width: 58ch; font-size: var(--vg-text-lg); color: var(--vg-fg-2); text-wrap: pretty; }
    .acts:not([data-has]) { display: none; }
    .acts { display: flex; flex-wrap: wrap; align-items: center; justify-content: var(--vg-actions-justify, flex-start); gap: var(--vg-s-4); margin-top: var(--vg-s-4); }
    .blocks { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--vg-s-7); }
  `];

  constructor() {
    super();
    this._runs = new Map();
  }

  render() {
    const h = this.heading || '';
    const at = this.accent ? h.indexOf(this.accent) : -1;
    const title = at < 0 ? h : html`${h.slice(0, at)}<em>${this.accent}</em>${h.slice(at + this.accent.length)}`;
    const tag = raw(`h${Math.min(6, Math.max(1, Math.round(this.level) || 1))}`);
    return html`
      ${this.noBand ? '' : html`<div class="band" aria-hidden="true"></div>`}
      <slot name="back"></slot>
      ${h || this.eyebrow ? html`<header class="top">
        ${this.eyebrow ? html`<p class="caps">${this.eyebrow}</p>` : ''}
        <${tag} class="title" id="h">${title}</${tag}>
        ${this.lead ? html`<p class="lead">${this.lead}</p>` : ''}
        <div class="acts"><slot name="actions"></slot></div>
      </header>` : ''}
      <div class="blocks"><slot></slot></div>`;
  }

  connected() {
    const acts = this.$('slot[name="actions"]');
    if (acts) {
      const fit = () => this.$('.acts')?.toggleAttribute('data-has', acts.assignedElements().length > 0);
      acts.addEventListener('slotchange', fit);
      fit();
    }
    if (!this.still) this.arrive();
  }

  disconnected() { this._clear(); }

  get _blocks() { return [this.$('.top'), ...(this.$('slot:not([name])')?.assignedElements() || [])].filter(Boolean); }

  _clear() {
    for (const a of this._runs.values()) a.cancel();
    this._runs.clear();
  }

  /** Move `el` to its place (or away), from wherever it is now: an arrival can turn into a departure halfway. */
  _run(el, from, to, opts) {
    const old = this._runs.get(el);
    let start = from;
    if (old && old.playState === 'running') {
      const now = getComputedStyle(el);
      start = Object.fromEntries(Object.keys(to).map((k) => [k, now[k]]));
    }
    old?.cancel();
    const a = play(el, [start, to], opts);
    if (!a) return null;
    this._runs.set(el, a);
    return a.finished.catch(() => {});
  }

  /** Play the arrival. Resolves when everything is in place; the page can be used from the first frame. */
  async arrive() {
    const turn = (this._turn = (this._turn || 0) + 1);
    this._left = false;
    this.style.visibility = '';
    if (motionOff(this)) { this._clear(); this.emit('vg-arrived'); return; }
    const step = tokenMs(this, '--vg-stagger-step', 40);
    const rise = tokenPx(this, '--vg-enter-distance', 8) * 1.5;
    const spring = { duration: tokenMs(this, '--vg-spring-gentle-dur', tokenMs(this, '--vg-dur-3', 320)), easing: tokenEasing(this, '--vg-spring-gentle', '--vg-ease-out') };
    const waits = [];
    const band = this.$('.band');
    if (band) waits.push(this._run(band, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }, { duration: tokenMs(this, '--vg-dur-3', 320), easing: tokenEasing(this, '--vg-ease-in-out', '--vg-ease-out') }));
    this._blocks.forEach((el, i) => {
      waits.push(this._run(el, { opacity: '0', transform: `translateY(${rise}px)` }, { opacity: '1', transform: 'translateY(0px)' }, { ...spring, delay: cascadeDelay(i, step) }));
    });
    const em = this.$('.title em');
    if (em) waits.push(this._run(em, { opacity: '0', transform: `translateY(${rise * 1.5}px)` }, { opacity: '1', transform: 'translateY(0px)' }, { ...spring, delay: tokenMs(this, '--vg-dur-1', 120) + step }));
    await Promise.all(waits);
    if (turn !== this._turn) return;
    this._clear(); // nothing is left on the blocks: a transform would trap fixed elements inside them
    this.emit('vg-arrived');
  }

  /** Play the departure, then resolve: `await page.depart()` before changing the content or the address. */
  async depart() {
    const turn = (this._turn = (this._turn || 0) + 1);
    if (!motionOff(this)) {
      const up = Math.min(4, tokenPx(this, '--vg-enter-distance', 8) / 2);
      const opts = { duration: tokenMs(this, '--vg-dur-1', 120), easing: tokenEasing(this, '--vg-ease-out') };
      await Promise.all(this._blocks.map((el) => this._run(el, { opacity: '1', transform: 'translateY(0px)' }, { opacity: '0', transform: `translateY(${-up}px)` }, opts)));
    }
    if (turn !== this._turn) return;
    this._left = true;
    this.emit('vg-departed');
  }
}

define('vg-page', VgPage);
