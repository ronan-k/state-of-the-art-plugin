// What every control shares in the browser: the base class (press feedback, form value), the shared stylesheet
// and the four movements of the library (bounce, draw, glide, flip). All timing and amplitude come from tokens.
import { VgElement, css } from '../core/element.js';
import { play, tokenMs, tokenPx, tokenEasing, tokenValue, motionOff } from '../motion/_util.js';
import { giveOf, bounceFrames, clipNumbers } from './_logic.js';

export { play, tokenMs, tokenPx, tokenEasing, motionOff };

/** The brand's softness, 0 to 0.3 (see giveOf). */
export const give = (el) => giveOf({
  scale: tokenValue(el, '--vg-press-scale') || 0.97,
  x: tokenPx(el, '--vg-press-x', 0),
  y: tokenPx(el, '--vg-press-y', 0),
});

/** False for a brand in which nothing travels (Orvelle): things fade where the others slide. */
export const travels = (el) => tokenPx(el, '--vg-swap-distance', 6) > 0;

/** Swell and come back. Uses `scale`, not `transform`, so a press during the bounce still shows. */
export function bounce(el, { by = 1, delay = 0 } = {}) {
  if (!el || motionOff(el)) return null;
  const now = getComputedStyle(el).scale;
  const from = !now || now === 'none' ? '1 1' : now.includes(' ') ? now : `${now} ${now}`;
  const g = give(el);
  const frames = bounceFrames(Math.min(0.9, g * by), from);
  if (!frames) return null;
  el._bounce?.cancel();
  // 240 ms in the default brand; jelly keeps moving for longer.
  const duration = g > 0.2 ? tokenMs(el, '--vg-dur-3', 320) : tokenMs(el, '--vg-dur-1', 120) * 2;
  el._bounce = play(el, frames, { duration, delay, easing: g > 0.2 ? 'ease-out' : 'linear', fill: 'none' });
  return el._bounce;
}

/** Draw the strokes of an icon as a pen would. */
export function draw(svg, { delay = 0 } = {}) {
  if (!svg || motionOff(svg)) return;
  const duration = tokenMs(svg, '--vg-dur-2', 200) * 1.2;
  // An easing that overshoots would draw past the end of the line.
  const easing = give(svg) > 0.12 ? 'ease-out' : tokenEasing(svg, '--vg-ease-out');
  for (const s of svg.querySelectorAll('path,circle,rect,ellipse')) {
    if (s.hasAttribute('stroke-dasharray')) continue;
    s.setAttribute('pathLength', '1');
    s._draw?.cancel();
    s._draw = play(s, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration, delay, easing, fill: 'backwards' });
  }
}

/** Slide the window of a clipped layer to `to` (a clip-path). It starts from wherever it is now, so a click during
 *  the slide turns it round. Soft brands squash on the way; brands that do not travel fade out here and in there. */
export function glide(layer, to, { animate = true } = {}) {
  if (layer._clip === to) return;
  const cs = getComputedStyle(layer);
  const from = cs.clipPath;
  const opacity = Number(cs.opacity);
  const first = layer._clip == null;
  layer._clip = to;
  layer._glide?.cancel();
  layer.style.clipPath = to;
  const a = clipNumbers(from);
  const b = clipNumbers(to);
  if (first || !animate || !a || !b || motionOff(layer)) return;
  if (!travels(layer)) {
    layer._glide = play(layer, [
      { clipPath: from, opacity }, { clipPath: from, opacity: 0, offset: 0.4 },
      { clipPath: to, opacity: 0, offset: 0.4 }, { clipPath: to, opacity: 1 },
    ], { duration: tokenMs(layer, '--vg-dur-2', 200), easing: 'linear', fill: 'none' });
    return;
  }
  const frames = [{ clipPath: from }, { clipPath: to }];
  const g = give(layer);
  if (g > 0.05) {
    const squash = (layer.offsetHeight || 0) * g * 0.35;
    const mid = a.map((v, i) => (v + b[i]) / 2 + (i === 0 || i === 2 ? squash : 0));
    frames.splice(1, 0, { clipPath: `inset(${mid.slice(0, 4).map((n) => `${n}px`).join(' ')} round ${mid[4]}px)`, offset: 0.5 });
  }
  layer._glide = play(layer, frames, { duration: tokenMs(layer, '--vg-spring-snappy-dur', 227), easing: tokenEasing(layer, '--vg-spring-snappy', '--vg-ease-out'), fill: 'none' });
}

/** Positions of elements now, mid-flight included: the "first" of a FLIP. */
export const rectsOf = (els) => new Map([...els].map((el) => [el, el.getBoundingClientRect()]));

/** Play elements from their old positions to their new ones. `lead` is the one that was asked to move: it passes over. */
export function flip(before, { lead = null } = {}) {
  for (const [el, a] of before) {
    if (!el.isConnected) continue;
    el._flip?.cancel();
    const b = el.getBoundingClientRect();
    const dx = a.left - b.left;
    const dy = a.top - b.top;
    if ((Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) || motionOff(el)) continue;
    if (!travels(el)) {
      el._flip = play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: tokenMs(el, '--vg-dur-2', 200), easing: tokenEasing(el, '--vg-ease-out'), fill: 'none' });
      continue;
    }
    const s = el === lead ? 1 + give(el) * 0.2 : 1;
    el._flip = play(el, [
      { transform: `translate(${dx}px, ${dy}px)` },
      ...(s > 1 ? [{ transform: `translate(${dx / 2}px, ${dy / 2}px) scale(${s})`, offset: 0.5 }] : []),
      { transform: 'none' },
    ], { duration: tokenMs(el, '--vg-spring-gentle-dur', 308), easing: tokenEasing(el, '--vg-spring-gentle', '--vg-ease-out'), fill: 'none' });
    if (el === lead && el._flip) raise(el, el._flip);
  }
}

// Above its neighbours while it passes them, then back in the ranks. A second move keeps it up.
function raise(el, anim) {
  if (!el._was) el._was = { position: el.style.position, zIndex: el.style.zIndex };
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.zIndex = '1';
  const down = () => {
    if (el._flip !== anim || !el._was) return;
    Object.assign(el.style, el._was);
    el._was = null;
  };
  anim.finished.then(down, down);
}

/** Base class of the controls: a press that stays long enough to be seen, and a value a <form> can read. */
export class VgControl extends VgElement {
  static formAssociated = true;

  constructor() {
    super();
    try { this._internals = this.attachInternals(); } catch { this._internals = null; }
    this.shadowRoot.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const el = e.composedPath().find((n) => n.nodeType === 1 && n.classList.contains('press') && n.getRootNode() === this.shadowRoot);
      if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      clearTimeout(el._up);
      el.setAttribute('data-down', '');
      const t = performance.now();
      const up = () => {
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        // A quick tap lasts 50 ms; the press is held for its own duration so the finger gets its answer.
        const min = Math.max(90, tokenMs(this, '--vg-dur-1', 120));
        el._up = setTimeout(() => el.removeAttribute('data-down'), Math.max(0, min - (performance.now() - t)));
      };
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    });
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this._hasInitial) { this._hasInitial = true; this._initial = this.value; }
  }

  /** What a <form> submits under the element's `name`; null submits nothing. */
  get formValue() { return this.value == null || this.value === '' ? null : String(this.value); }

  update() {
    super.update();
    this._internals?.setFormValue?.(this.disabled ? null : this.formValue);
  }

  formResetCallback() { if ('value' in this.constructor.props) this.value = this._initial; }
}

export const controlStyles = css`
  :host {
    /* 44 px in the default brand; a compact or a plump brand keeps its own rhythm, a finger always gets 44 */
    --h: calc(var(--vg-control-h, 32px) + 12px);
    --bw: calc(var(--vg-border-w, 1px) + 0.5px);
    /* 2 px in the default brand, 0 where a press does not move */
    --lift: min(5px, calc((1 - var(--vg-press-scale, 0.97)) * 66.7px + max(var(--vg-press-x, 0px), var(--vg-press-y, 0px)) * 0.8));
    -webkit-tap-highlight-color: transparent;
  }
  :host([size="sm"]) { --h: var(--vg-control-h, 32px); }
  :host([size="lg"]) { --h: calc(var(--vg-control-h, 32px) + 22px); }
  @media (pointer: coarse) { :host, :host([size]) { --h: max(44px, calc(var(--vg-control-h, 32px) + 12px)); } }

  .press {
    touch-action: manipulation; user-select: none; cursor: pointer;
    transition: background-color var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out), color var(--vg-dur-1) var(--vg-ease-out),
      transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out)), box-shadow var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out)),
      filter var(--vg-dur-1) var(--vg-ease-out), opacity var(--vg-dur-1) var(--vg-ease-out);
  }
  .press[data-down]:not([aria-disabled="true"]), .press:active:not([aria-disabled="true"]) {
    transform: translate(var(--vg-press-x, 0px), var(--vg-press-y, 0px)) scale(var(--vg-press-scale, 0.97));
    filter: var(--vg-press-filter, none);
    /* The answer to the finger is immediate, the way back takes its time */
    transition-duration: var(--vg-dur-1), var(--vg-dur-1), var(--vg-dur-1), var(--vg-dur-1), var(--vg-dur-1), 0s, 0s;
  }
  .press:focus-visible { outline: calc(var(--vg-border-w, 1px) + 2px) var(--vg-border-style, solid) var(--vg-ink); outline-offset: 2px; box-shadow: none; }
  .press[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; transform: none; filter: none; }

  .btn.ctl {
    position: relative; isolation: isolate; height: auto; min-height: var(--h); max-width: 100%;
    padding: var(--vg-s-3) var(--vg-s-6); gap: var(--vg-s-4);
    border-width: var(--bw); background: var(--vg-frame-bg, var(--vg-surface));
    font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); white-space: normal; text-align: center; text-decoration: none;
  }
  :host([size="sm"]) .btn.ctl { padding: var(--vg-s-1) var(--vg-s-5); font-size: var(--vg-text-sm); }
  :host([size="lg"]) .btn.ctl { padding: var(--vg-s-4) var(--vg-s-7); font-size: var(--vg-text-lg); }
  .btn.ctl:focus-visible { box-shadow: var(--vg-btn-shadow, none); border-radius: var(--vg-btn-radius, var(--vg-radius)); }
  .btn.ctl[data-down]:not([aria-disabled="true"]), .btn.ctl:active:not([aria-disabled="true"]) { box-shadow: var(--vg-btn-shadow-active, var(--vg-btn-shadow, none)); }
  .btn.ctl[aria-disabled="true"] { opacity: 0.55; }
  .btn.ctl[aria-disabled="true"]:hover { background: var(--vg-frame-bg, var(--vg-surface)); }
  @media (hover: hover) { .btn.ctl:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); } }

  /* The "on" layer: swept in from the left where the brand travels, faded in where it does not (enter distance 0) */
  .fill {
    position: absolute; inset: calc(var(--bw) * -0.5); z-index: -1; border-radius: max(0px, calc(var(--fr, var(--vg-btn-radius, var(--vg-radius))) - var(--bw) * 0.5)); background: var(--fill, var(--vg-ink)); pointer-events: none;
    opacity: 0; clip-path: inset(0 min(100%, calc(var(--vg-enter-distance, 8px) * 99)) 0 0);
    transition: opacity var(--vg-dur-1) var(--vg-ease-out), clip-path var(--vg-dur-2) var(--vg-ease-out);
  }
  [data-on] > .fill { opacity: 1; clip-path: inset(0 0 0 0); }
  @media (forced-colors: active) { [data-on] > .fill { background: Highlight; } }
`;
