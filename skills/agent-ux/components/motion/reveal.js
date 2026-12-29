// <vg-reveal> — a one-time enter for content that scrolls into view.
// Progressive enhancement only: the content is visible by default. It is hidden-then-revealed
// only if (1) IntersectionObserver exists and has already reported, (2) the element is not on
// screen at that moment (below the fold, or further down a scrolling box), and (3) motion is on. If the script never runs, nothing is hidden.
// It does not touch scrolling.
import { VgElement, define, html, css } from '../core/element.js';
import { stagger } from './spring.js';
import { motionOff, tokenMs } from './_util.js';

let observer;
const getObserver = () => {
  if (observer !== undefined) return observer;
  if (typeof IntersectionObserver !== 'function') return (observer = null);
  observer = new IntersectionObserver((entries) => {
    let i = 0;
    for (const e of entries) {
      const el = e.target;
      if (e.isIntersecting) {
        if (el._armed) el._reveal(i++);
        else el._done();
      } else if (!el._seen) {
        // first report: arm what is not on screen yet, never what the reader has already passed
        el._seen = true;
        const r = e.boundingClientRect;
        const passed = !e.rootBounds || (r.height > 0 && r.bottom <= e.rootBounds.top);
        if (passed || motionOff(el)) el._done();
        else el._arm();
      }
    }
  }, { threshold: 0 });
  return observer;
};

export class VgReveal extends VgElement {
  static props = {
    /** Set by the component once the content has been shown. */
    revealed: { type: Boolean, default: false, reflect: true },
  };

  static styles = css`
    :host { display: block; font: inherit; color: inherit; }
    :host([data-armed]) { opacity: 0; transform: translateY(var(--vg-enter-distance, 8px)); }
    :host([data-playing]) {
      transition:
        opacity var(--vg-dur-3) var(--vg-ease-out) var(--vg-reveal-delay, 0ms),
        transform var(--vg-dur-3) var(--vg-ease-out) var(--vg-reveal-delay, 0ms);
    }
    @media print { :host([data-armed]) { opacity: 1; transform: none; } }
  `;

  connected() {
    if (this.revealed) return;
    getObserver()?.observe(this);
  }

  disconnected() {
    observer?.unobserve(this);
    clearTimeout(this._timer);
    this._clear();
  }

  _arm() {
    this._armed = true;
    this.setAttribute('data-armed', '');
  }

  _clear() {
    this._armed = false;
    this.removeAttribute('data-armed');
    this.removeAttribute('data-playing');
    this.style.removeProperty('--vg-reveal-delay');
  }

  _done() {
    observer?.unobserve(this);
    this.revealed = true;
  }

  // `index` is the position among the elements revealed in the same observer report.
  _reveal(index) {
    const delay = stagger(index, { step: tokenMs(this, '--vg-stagger-step', 40), max: tokenMs(this, '--vg-stagger-max', 120) });
    this.style.setProperty('--vg-reveal-delay', `${delay}ms`);
    this.setAttribute('data-playing', '');
    this._armed = false;
    this.removeAttribute('data-armed');
    this._done();
    this.emit('vg-reveal', {});
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._clear(), delay + tokenMs(this, '--vg-dur-3', 320) + 80);
  }

  render() {
    return html`<slot></slot>`;
  }
}

define('vg-reveal', VgReveal);
