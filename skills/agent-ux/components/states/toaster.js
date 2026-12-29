// <vg-toaster> + toast() — feedback that does not block: "Deleted. Undo" instead of "Are you sure?".
// Never takes focus. F6 moves focus to the newest toast and back; Escape dismisses.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { createToastQueue } from './toast-queue.js';
import { undoable as undoableCore } from './undoable.js';
import { deepActive } from './_util.js';

/** The page's toast queue. One per document; every <vg-toaster> renders it. */
export const toasts = createToastQueue();

const TONE = {
  info: { icon: 'info', label: '' },
  success: { icon: 'circle-check', label: 'Done' },
  warning: { icon: 'alert', label: 'Warning' },
  error: { icon: 'circle-x', label: 'Error' },
};

/**
 * Show a toast. Creates the <vg-toaster> if the page has none.
 *   toast({ message: 'Deleted refund request from Camille Durand', action: { label: 'Undo', onAction }, duration: 6000 })
 * tone: info | success | warning | error (errors stay until dismissed).
 * placement: only used when this call creates the <vg-toaster> (bottom-end | bottom-start |
 * bottom-center | top-end | top-start | top-center). A toaster already in the page keeps its own.
 * Returns { id, dismiss() }.
 */
export function toast(opts) {
  const o = typeof opts === 'string' ? { message: opts } : opts || {};
  if (!document.querySelector('vg-toaster')) {
    const host = document.createElement('vg-toaster');
    if (o.placement) host.setAttribute('placement', o.placement);
    document.body.append(host);
  }
  const id = toasts.add(o);
  const tone = TONE[o.tone]?.label;
  announce(`${tone ? tone + ': ' : ''}${o.message}${o.action ? `. ${o.action.label} available: press F6.` : ''}`);
  return { id, dismiss: () => toasts.dismiss(id, 'dismiss') };
}

/** undoable({ do, undo, commit?, message, window }) wired to this page's toaster. See states/undoable.js. */
export const undoable = (opts) => undoableCore({ ...opts, toast });

export class VgToaster extends VgElement {
  static props = {
    /** Where the stack sits: bottom-end (default) | bottom-start | bottom-center | top-end | top-start | top-center */
    placement: { type: String, default: 'bottom-end', reflect: true },
    /** Key that moves focus to the toasts and back */
    shortcut: { type: String, default: 'F6' },
  };

  static styles = css`
    /* Distance from the viewport edges. A host with a sticky bar sets --vg-toaster-offset-block
       (top or bottom edge, by placement) and/or --vg-toaster-offset-inline, on the element or on
       :root, to keep the stack clear of its own controls. --vg-toaster-offset sets both. */
    :host {
      --_ob: var(--vg-toaster-offset-block, var(--vg-toaster-offset, var(--vg-s-6)));
      --_oi: var(--vg-toaster-offset-inline, var(--vg-toaster-offset, var(--vg-s-6)));
      position: fixed; z-index: 1000; inset: auto var(--_oi) var(--_ob) auto;
      width: min(400px, calc(100vw - 2 * var(--_oi))); pointer-events: none;
    }
    :host([placement="bottom-start"]) { inset: auto auto var(--_ob) var(--_oi); }
    :host([placement="bottom-center"]) { inset: auto 0 var(--_ob) 0; margin-inline: auto; }
    :host([placement="top-end"]) { inset: var(--_ob) var(--_oi) auto auto; }
    :host([placement="top-start"]) { inset: var(--_ob) auto auto var(--_oi); }
    :host([placement="top-center"]) { inset: var(--_ob) 0 auto 0; margin-inline: auto; }
    /* At the top, a toast drops in from above. */
    :host([placement^="top"]) .toast { animation-name: in-top; }
    @keyframes in-top { from { opacity: 0; transform: translateY(-8px); } }
    .region:focus-visible { border-radius: var(--vg-radius); }
    ol { display: grid; gap: var(--vg-s-4); }
    .toast {
      pointer-events: auto; position: relative; overflow: hidden; touch-action: pan-y;
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: var(--vg-s-4);
      padding: var(--vg-s-4) var(--vg-s-4) var(--vg-s-4) var(--vg-s-5); min-height: 48px;
      background: var(--vg-surface); border-radius: var(--vg-radius); box-shadow: var(--vg-shadow-pop);
      animation: in var(--vg-dur-2) var(--vg-ease-out);
    }
    @keyframes in { from { opacity: 0; transform: translateY(8px); } }
    .ic { color: var(--vg-fg-3); }
    .toast[data-tone="success"] .ic { color: var(--vg-ok); }
    .toast[data-tone="warning"] .ic { color: var(--vg-warn); }
    .toast[data-tone="error"] .ic { color: var(--vg-fail); }
    .m { font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .d { font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-1); overflow-wrap: anywhere; }
    .left { color: var(--vg-fg-3); font-weight: 400; min-width: 3ch; text-align: right; }
    /* Time left: a hairline that drains. Paused with the timers. */
    .bar {
      position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--vg-line-strong);
      /* linear on purpose: this is a countdown, its length must be proportional to the time left. */
      transform-origin: left; animation: drain linear forwards;
    }
    @keyframes drain { to { transform: scaleX(0); } }
    .region[data-paused] .bar { animation-play-state: paused; }
    @media (prefers-reduced-motion: reduce) { .bar { display: none; } }
    .more { pointer-events: auto; margin-top: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); text-align: right; }
  `;

  connected() {
    this._unsub = toasts.subscribe(() => this._changed());
    this._onKey = (e) => this._globalKey(e);
    this._onVis = () => (document.hidden ? toasts.pause('hidden') : toasts.resume('hidden'));
    document.addEventListener('keydown', this._onKey);
    document.addEventListener('visibilitychange', this._onVis);
    this.addEventListener('mouseenter', () => toasts.pause('hover'));
    this.addEventListener('mouseleave', () => toasts.resume('hover'));
    this.addEventListener('focusin', () => toasts.pause('focus'));
    this.addEventListener('focusout', () => {
      // Next task, not next frame: focus may be moving between two buttons of the region, and a
      // hidden page runs no frames, so a rAF here could leave the timers paused for good.
      setTimeout(() => this._syncFocusPause(), 0);
    });
    this.shadowRoot.addEventListener('pointerdown', (e) => this._swipeStart(e));
    this._tick = setInterval(() => {
      if (toasts.state.visible.some((t) => t.countdown)) this.requestUpdate();
    }, 250);
  }

  disconnected() {
    this._unsub?.();
    clearInterval(this._tick);
    document.removeEventListener('keydown', this._onKey);
    document.removeEventListener('visibilitychange', this._onVis);
  }

  _changed() {
    this._hadFocus = this.matches(':focus-within');
    this.requestUpdate();
  }

  render() {
    const { visible, queued, paused } = toasts.state;
    return html`
      <section class="region" role="region" aria-label="Notifications" aria-keyshortcuts="${this.shortcut}" tabindex="-1" data-keydown="onKey" ${paused ? html`data-paused` : ''}>
        <ol>
          ${visible.map((t) => {
            const tone = TONE[t.tone] ? t.tone : 'info';
            const secs = Math.ceil(toasts.remaining(t.id) / 1000);
            return html`
              <li class="toast" data-key="${t.id}" data-id="${t.id}" data-tone="${tone}">
                <span class="ic">${icon(TONE[tone].icon, 16, TONE[tone].label)}</span>
                <div>
                  <p class="m">${t.message}</p>
                  ${t.detail ? html`<p class="d">${t.detail}</p>` : ''}
                </div>
                ${t.action
                  ? html`<button type="button" class="btn btn-sm" data-click="act" data-id="${t.id}">
                      ${t.action.label === 'Undo' ? icon('undo', 14) : ''} ${t.action.label}
                      ${t.countdown && t.timed ? html`<span class="left num" aria-hidden="true">${secs} s</span>` : ''}
                    </button>`
                  : html`<span></span>`}
                <button type="button" class="btn btn-ghost btn-sm btn-icon" data-click="close" data-id="${t.id}" aria-label="Dismiss: ${t.message}">${icon('x', 14)}</button>
                ${t.timed ? html`<span class="bar" style="animation-duration:${t.duration}ms"></span>` : ''}
              </li>`;
          })}
        </ol>
        ${queued.length ? html`<p class="more num">${queued.length} more waiting</p>` : ''}
      </section>
    `;
  }

  updated() {
    // A toast that held focus was removed: go to the next one, else back where the user was.
    if (this._hadFocus && !this.matches(':focus-within')) {
      const next = this.$$('.toast button').pop();
      if (next) { next.focus(); this._syncFocusPause(); }
      else this._giveBack();
    }
    this._hadFocus = false;
  }

  _giveBack() {
    const el = this._return;
    this._return = null;
    if (el && el.isConnected) el.focus();
    this._syncFocusPause();
  }

  /** Timers stay paused exactly while focus is inside the toaster. Called after every focus move
   *  the toaster makes itself: a page without system focus (background window, headless browser)
   *  moves focus without firing focusin/focusout, so the listeners alone cannot be trusted. */
  _syncFocusPause() {
    if (this.matches(':focus-within')) toasts.pause('focus');
    else toasts.resume('focus');
  }

  _globalKey(e) {
    if (e.key !== this.shortcut || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!toasts.state.visible.length) return;
    e.preventDefault();
    if (this.matches(':focus-within')) return this._giveBack();
    this._return = deepActive();
    (this.$('.toast:last-child button') || this.$('.region')).focus();
    this._syncFocusPause();
  }

  onKey(e) {
    if (e.key !== 'Escape') return;
    const li = e.target.closest?.('.toast') || this.$('.toast:last-child');
    if (!li) return;
    e.stopPropagation();
    this._hadFocus = true;
    toasts.dismiss(li.dataset.id, 'dismiss');
  }

  act(_e, node) { toasts.act(node.dataset.id); }
  close(_e, node) { toasts.dismiss(node.dataset.id, 'dismiss'); }

  // Swipe sideways to dismiss. Buttons do the same thing, so the gesture is optional.
  _swipeStart(e) {
    const li = e.target.closest?.('.toast');
    if (!li || e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const x0 = e.clientX;
    let dx = 0;
    const move = (ev) => {
      dx = ev.clientX - x0;
      li.style.transform = `translateX(${dx}px)`;
      li.style.opacity = String(Math.max(0.3, 1 - Math.abs(dx) / 240));
    };
    const end = () => {
      li.removeEventListener('pointermove', move);
      li.removeEventListener('pointerup', end);
      li.removeEventListener('pointercancel', end);
      if (Math.abs(dx) > 96) toasts.dismiss(li.dataset.id, 'dismiss');
      else { li.style.transform = ''; li.style.opacity = ''; }
    };
    li.setPointerCapture?.(e.pointerId);
    li.addEventListener('pointermove', move);
    li.addEventListener('pointerup', end);
    li.addEventListener('pointercancel', end);
  }
}

define('vg-toaster', VgToaster);
