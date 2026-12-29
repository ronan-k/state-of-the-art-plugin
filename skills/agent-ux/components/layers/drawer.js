// <vg-drawer> — a panel that slides in from one edge over a veil, and can be thrown back with a finger.
// The slide follows the brand's curve without its bounce; the bounce comes on top, a few pixels wide.
// A brand whose things do not travel (--vg-enter-distance: 0) gets a fade.
import { define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgLayer } from './_layer.js';
import { surfaceStyles, cascadeStyles, modalStyles } from './_styles.js';
import { dragCloses } from './_logic.js';

const OUT = { start: [-1, 0], end: [1, 0], top: [0, -1], bottom: [0, 1] };

export class VgDrawer extends VgLayer {
  static props = {
    /** Shown or not */
    open: { type: Boolean, reflect: true },
    /** The edge it comes from: start | end | top | bottom */
    side: { type: String, default: 'end', reflect: true },
    /** Title of the panel, and its accessible name */
    heading: String,
    /** Width (start, end) or maximum height (top, bottom), any CSS length */
    size: String,
    /** A click on the veil does not close it (unsaved work) */
    sticky: Boolean,
    /** Label of the close button */
    closeLabel: { type: String, default: 'Close' },
  };

  static styles = [surfaceStyles, cascadeStyles, modalStyles, css`
    dialog {
      --far-x: 0; --far-y: 0;
      --go: min(100%, calc(var(--vg-enter-distance, 8px) * 1000)); /* all the way, or not at all */
      --kick: calc(var(--vg-enter-distance, 8px) * 2);
      display: none; flex-direction: column;
      translate: calc(var(--far-x) * var(--go)) calc(var(--far-y) * var(--go));
    }
    dialog[open] { display: flex; translate: 0 0; transform: none; }
    @starting-style {
      dialog[open] {
        translate: calc(var(--far-x) * var(--go)) calc(var(--far-y) * var(--go));
        transform: translate(calc(var(--far-x) * var(--kick)), calc(var(--far-y) * var(--kick)));
      }
    }
    dialog[data-drag] { transition: none; user-select: none; }
    /* Behind the outer edge, so a bounce never shows the page through a gap */
    dialog::after { content: ""; position: absolute; z-index: -1; background: var(--vg-surface); }

    dialog[data-side="start"], dialog[data-side="end"] { width: min(var(--size, 400px), calc(100vw - 40px)); height: 100dvh; margin-block: 0; }
    dialog[data-side="end"] { --far-x: 1; margin-inline: auto 0; border-start-end-radius: 0; border-end-end-radius: 0; }
    dialog[data-side="start"] { --far-x: -1; margin-inline: 0 auto; border-start-start-radius: 0; border-end-start-radius: 0; }
    dialog[data-side="end"]:dir(rtl) { --far-x: -1; }
    dialog[data-side="start"]:dir(rtl) { --far-x: 1; }
    dialog[data-side="end"]::after { inset-block: 0; inset-inline-start: 100%; width: 80px; }
    dialog[data-side="start"]::after { inset-block: 0; inset-inline-end: 100%; width: 80px; }
    dialog[data-side="top"], dialog[data-side="bottom"] { width: min(100vw, 720px); max-height: min(var(--size, 86dvh), calc(100dvh - 40px)); margin-inline: auto; }
    dialog[data-side="bottom"] { --far-y: 1; margin-block: auto 0; border-end-start-radius: 0; border-end-end-radius: 0; }
    dialog[data-side="top"] { --far-y: -1; margin-block: 0 auto; border-start-start-radius: 0; border-start-end-radius: 0; }
    dialog[data-side="bottom"]::after { inset-inline: 0; top: 100%; height: 80px; }
    dialog[data-side="top"]::after { inset-inline: 0; bottom: 100%; height: 80px; }

    .head { flex: none; border-radius: inherit; border-end-start-radius: 0; border-end-end-radius: 0; touch-action: none; cursor: grab; }
    [data-side="start"] .head, [data-side="end"] .head { touch-action: pan-y; }
    [data-drag] :is(.head, .grip) { cursor: grabbing; }
    [data-side="bottom"] .head { padding-top: calc(var(--vg-s-5) + 8px); }
    [data-side="bottom"] .head::before {
      content: ""; position: absolute; top: 8px; left: 50%; width: 40px; height: 4px; margin-left: -20px;
      border-radius: var(--vg-radius-pill); background: currentColor; opacity: 0.45;
    }
    /* From the top, the hand is at the other end: the handle hangs below the content */
    .grip { flex: none; display: grid; place-items: center; height: 26px; cursor: grab; touch-action: none; }
    .grip::before { content: ""; width: 40px; height: 4px; border-radius: var(--vg-radius-pill); background: var(--vg-fg); opacity: 0.45; }
    [data-side="top"] .head { cursor: default; }
    .body { flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: var(--vg-s-6); }
    .foot { flex: none; padding-bottom: max(var(--vg-s-5), env(safe-area-inset-bottom)); border-radius: 0 0 var(--vg-frame-radius, var(--vg-radius)) var(--vg-frame-radius, var(--vg-radius)); }
    [data-side="end"] .foot { border-end-end-radius: 0; }
    [data-side="start"] .foot { border-end-start-radius: 0; }
    [data-side="bottom"] .foot { border-radius: 0; }
    .foot:not([data-has]) { display: none; }
  `];

  get _side() { return OUT[this.side] ? this.side : 'end'; }

  render() {
    return html`
      <dialog class="float" tabindex="-1" data-side="${this._side}" aria-labelledby="h" data-keydown="onKey">
        <header class="head">
          <h2 class="title" id="h">${this.heading}</h2>
          <button class="btn btn-ghost btn-icon" data-click="dismiss" aria-label="${this.closeLabel}">${icon('x', 18)}</button>
        </header>
        <div class="body cascade"><slot></slot></div>
        <footer class="foot"><slot name="footer"></slot></footer>
        ${this._side === 'top' ? html`<div class="grip" aria-hidden="true"></div>` : ''}
      </dialog>`;
  }

  connected() {
    const foot = this.$('slot[name="footer"]');
    const fit = () => this.$('.foot').toggleAttribute('data-has', foot.assignedElements().length > 0);
    foot.addEventListener('slotchange', fit);
    fit();
    if (!this._drags) {
      this._drags = true;
      const d = this.$('dialog');
      d.addEventListener('pointerdown', (e) => this._grab(e));
      d.addEventListener('pointermove', (e) => this._pull(e));
      for (const t of ['pointerup', 'pointercancel']) d.addEventListener(t, (e) => this._drop(e));
    }
    super.connected();
  }

  opening() {
    // The size is read by the dialog, but set here: a style attribute in the template would be rewritten by each render.
    const d = this.$('dialog');
    if (this.size) d.style.setProperty('--size', this.size); else d.style.removeProperty('--size');
    d.style.translate = '';
  }

  /* Drag: the panel follows the finger 1:1 towards its edge, and resists the other way. */
  _grab(e) {
    const path = e.composedPath();
    const handle = path.find((n) => n.parentNode === this.$('dialog') && n.matches?.(this._side === 'top' ? '.grip' : '.head'));
    if (e.button || !handle || path.some((n) => n.localName === 'button')) return;
    const r = this.$('dialog').getBoundingClientRect();
    const [x, y] = OUT[this._side];
    const flip = x && getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    this._d = { id: e.pointerId, x: e.clientX, y: e.clientY, dir: [x * flip, y], size: x ? r.width : r.height, delta: 0, at: e.timeStamp, speed: 0 };
    handle.setPointerCapture(e.pointerId);
  }

  _pull(e) {
    const g = this._d;
    if (!g || e.pointerId !== g.id) return;
    const raw = (e.clientX - g.x) * g.dir[0] + (e.clientY - g.y) * g.dir[1];
    if (!g.moving && Math.abs(raw) < 4) return;
    g.moving = true;
    const delta = raw > 0 ? raw : raw / 6;
    const dt = Math.max(1, e.timeStamp - g.at);
    g.speed = g.speed * 0.5 + ((delta - g.delta) / dt) * 0.5;
    g.delta = delta;
    g.at = e.timeStamp;
    const d = this.$('dialog');
    d.toggleAttribute('data-drag', true);
    d.style.translate = `${delta * g.dir[0]}px ${delta * g.dir[1]}px`;
  }

  _drop(e) {
    const g = this._d;
    if (!g || e.pointerId !== g.id) return;
    this._d = null;
    if (!g.moving) return;
    if (e.timeStamp - g.at > 90) g.speed = 0; // held still before letting go
    const d = this.$('dialog');
    d.removeAttribute('data-drag');
    d.getBoundingClientRect(); // the transition starts from where the finger left it
    if (e.type === 'pointerup' && dragCloses(g)) this.requestClose('drag');
    d.style.translate = '';
  }
}

define('vg-drawer', VgDrawer);
