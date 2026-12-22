// <vg-undo-bar> — it is done, and for ten seconds it can be taken back. A line drains; reading, hovering or
// tabbing to the button stops it, because nobody should lose a choice while reaching for it.
// For short feedback that stacks in a corner use toast(); this is one bar, for one weighty change.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { surfaceStyles } from './_styles.js';
import { createDrain } from './_logic.js';
import { returnFocus } from './_layer.js';

export class VgUndoBar extends VgElement {
  static props = {
    /** Shown or not. Setting it starts the delay. */
    open: { type: Boolean, reflect: true },
    /** What was done: "14 items removed from the list" */
    message: String,
    /** Label of the button */
    undoLabel: { type: String, default: 'Undo' },
    /** What is said once undone */
    undoneLabel: { type: String, default: 'Put back' },
    /** Time to change one's mind, in ms */
    duration: { type: Number, default: 10000 },
    /** inline: where it is written; bottom: floats at the bottom of the window */
    placement: { type: String, default: 'inline', reflect: true },
  };

  static styles = [surfaceStyles, css`
    :host { display: block; container-type: inline-size; }
    :host([placement="bottom"]) { position: fixed; z-index: 60; inset-inline: 0; bottom: calc(var(--vg-undo-offset, var(--vg-s-6)) + env(safe-area-inset-bottom, 0px)); width: min(520px, calc(100vw - 24px)); margin-inline: auto; }
    .bar {
      display: grid; overflow: hidden; border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 24px);
      opacity: 0; visibility: hidden; transform: translateY(calc(var(--vg-enter-distance, 8px) * 1.5));
      transition: opacity var(--vg-dur-2) var(--vg-ease-out), transform var(--vg-dur-2) var(--vg-ease-out), visibility 0s var(--vg-dur-2);
    }
    :host([placement="inline"]) .bar { display: none; }
    .bar.on, :host([placement="inline"]) .bar.on {
      display: grid; opacity: 1; visibility: visible; transform: none;
      transition: opacity var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-spring-gentle-dur, var(--vg-dur-3)) var(--vg-spring-gentle, var(--vg-ease-out)), visibility 0s;
    }
    @starting-style { .bar.on, :host([placement="inline"]) .bar.on { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * 1.5)); } }
    /* The strip of a card, on its own: the brand's band, ruler, lid or inverse line carries the sentence */
    .head { flex-wrap: wrap; padding: var(--vg-s-5) var(--vg-s-5) max(var(--vg-s-5), var(--vg-head-pad, 0px)) var(--vg-s-6); border-bottom: 0; }
    .msg { flex: 1 1 12ch; min-width: 0; font-weight: 600; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .left { flex: none; min-width: 3ch; text-align: end; font-size: var(--vg-text-sm); }
    .btn { flex: none; }
    .drain { position: relative; height: max(3px, calc(var(--vg-border-w, 1px) * 2 + 1px)); overflow: hidden; background: var(--vg-surface-2); }
    .drain::before { content: ""; position: absolute; inset: 0; background: var(--vg-ink); transform: scaleX(var(--left, 1)); transform-origin: 0 50%; transition: transform 250ms linear; }
    .drain:dir(rtl)::before { transform-origin: 100% 50%; }
    /* Bands painted with the accent need a line in another tone */
    .drain { border-top: var(--vg-head-rule, 0 solid transparent); box-sizing: content-box; }
    .held .drain::before { background: var(--vg-fg-3); }
    .undone .drain { visibility: hidden; }
    @media (prefers-reduced-motion: reduce) { .drain::before { transition: none; } }
  `];

  constructor() {
    super();
    this._done = false;
  }

  connected() {
    const bar = this.$('.bar');
    for (const [t, on] of [['pointerenter', true], ['pointerleave', false]]) bar.addEventListener(t, () => { this._over = on; this._hold(); });
    bar.addEventListener('focusin', (e) => { if (!this._in) this._from = e.relatedTarget; this._in = true; this._hold(); });
    bar.addEventListener('focusout', (e) => { if (!bar.contains(e.relatedTarget)) { this._in = false; this._hold(); } });
    this._onVis = () => this._hold();
    document.addEventListener('visibilitychange', this._onVis);
    if (this.open) this._start();
  }

  disconnected() {
    document.removeEventListener('visibilitychange', this._onVis);
    clearInterval(this._tick);
    clearTimeout(this._bye);
  }

  changed(name, value, old) {
    if (name === 'open' && value !== old && this._connected) value ? this._start() : this._stop();
    if (name === 'message' && this.open && this._connected && value !== old) this._start(); // another change: a fresh delay
  }

  /** Show it for a change that was just made. */
  show(message = this.message) {
    if (this.open) this._start();
    this.message = message;
    this.open = true;
  }

  /** Milliseconds left */
  get left() { return this._drain ? this._drain.left() : 0; }

  _start() {
    clearInterval(this._tick);
    clearTimeout(this._bye);
    this._done = false;
    this._drain = createDrain(this.duration || 10000);
    this._hold();
    this._tick = setInterval(() => this._step(), 250);
    queueMicrotask(() => announce(`${this.message}. ${this.undoLabel} available for ${Math.round((this.duration || 10000) / 1000)} seconds.`));
    this.requestUpdate();
  }

  _stop() {
    clearInterval(this._tick);
    this._drain = null;
  }

  _hold() {
    if (!this._drain || this._done) return;
    if (this._over || this._in || document.hidden) this._drain.pause(); else this._drain.resume();
    this.requestUpdate();
  }

  _step() {
    if (!this._drain) return;
    if (this._drain.left() > 0) { this.requestUpdate(); return; }
    this._stop();
    this.open = false;
    this.emit('vg-expire');
  }

  render() {
    const left = this._drain ? this._drain.left() : 0;
    return html`
      <div class="bar float ${this.open ? 'on' : ''} ${this._drain?.held ? 'held' : ''} ${this._done ? 'undone' : ''}" role="group" aria-label="${this.undoLabel}">
        <div class="head">
          <p class="msg" tabindex="-1">${this._done ? this.undoneLabel : this.message}</p>
          ${this._done ? icon('check', 18) : html`<span class="left mono" aria-hidden="true">${Math.ceil(left / 1000)} s</span>
          <button type="button" class="btn solid" data-click="undo">${icon('undo', 14)}${this.undoLabel}</button>`}
        </div>
        <div class="drain" style="--left:${this._drain ? this._drain.ratio().toFixed(3) : 0}" aria-hidden="true"></div>
      </div>`;
  }

  undo() {
    if (!this.open || this._done) return;
    if (!this.emit('vg-undo', { message: this.message, left: this.left }, { cancelable: true })) return;
    const had = this._in;
    this._stop();
    this._done = true;
    this.update();
    if (had) this.$('.msg').focus();
    announce(this.undoneLabel);
    this._bye = setTimeout(() => {
      const back = this._in ? this._from : null;
      this.open = false;
      if (back) returnFocus(back, this);
      this._in = false;
    }, 1400);
  }
}

define('vg-undo-bar', VgUndoBar);
