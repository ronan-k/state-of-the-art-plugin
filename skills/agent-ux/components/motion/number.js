// <vg-number> — a number that changes in front of the user: a budget spent, a counter.
// The final value is plain text for assistive tech the moment it changes; the rolling digits
// are a decoration (aria-hidden) laid over it and finish within 320 ms.
import { VgElement, define, html, css, kitLocale } from '../core/element.js';
import { spring, settle, PRESETS, stagger, lerp } from './spring.js';
import { formatNumber, direction, rollPlan } from './_number.js';
import { motionOff, tokenMs, tokenEasing, play } from './_util.js';

const ease = spring(PRESETS.gentle);
const GENTLE_S = settle(PRESETS.gentle).durationMs / 1000; // its settling time, to map progress onto the curve

export class VgNumber extends VgElement {
  static props = {
    /** The number to show. Percent takes a ratio: 0.42 shows 42 %. */
    value: { type: Number, default: 0 },
    /** decimal | currency | percent | compact */
    format: { type: String, default: 'decimal' },
    /** ISO currency code when format is currency */
    currency: { type: String, default: 'EUR' },
    /** Compact notation (1.2K) combined with any format */
    compact: { type: Boolean, default: false },
    /** BCP 47 locale; empty follows the kit locale: <html data-vg-locale>, else <html lang> */
    locale: String,
    /** Maximum fraction digits; empty uses the format's default */
    digits: { type: String, default: '' },
    /** Minimum fraction digits; empty uses the format's default */
    minDigits: { type: String, default: '' },
    /** roll (default): changed digits roll, up when the number grows. count: the number runs through intermediate values. */
    mode: { type: String, default: 'roll' },
  };

  static styles = css`
    :host { display: inline-block; font: inherit; color: inherit; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .viz { display: inline-flex; }
    .c { display: inline-block; white-space: pre; }
    .col { position: relative; display: inline-block; overflow: clip; overflow: hidden; vertical-align: bottom; }
    .col .in, .col .out { display: block; will-change: transform; }
    .col .out { position: absolute; inset: 0; text-align: center; }
  `;

  get _opts() {
    return { format: this.format, currency: this.currency, compact: this.compact, locale: this.locale || kitLocale(), digits: this.digits, minDigits: this.minDigits };
  }

  /** The formatted text assistive tech reads. */
  get text() {
    return formatNumber(this.value, this._opts);
  }

  changed(name, value, old) {
    if (name === 'value') this._from = Number.isFinite(this._shown) ? this._shown : old;
  }

  render() {
    return html`<span class="sr-only">${this.text}</span><span class="viz" aria-hidden="true" data-keep></span>`;
  }

  updated() {
    const viz = this.$('.viz');
    if (!viz) return;
    const text = this.text;
    const first = this._text == null;
    const prevText = this._text;
    this._text = text;
    if (text === prevText) return;
    const dir = first ? 0 : direction(this._from, this.value);
    this._stop();
    if (first || dir === 0 || motionOff(this)) {
      this._shown = this.value;
      this._paint(viz, rollPlan('', text, 0));
      return;
    }
    if (this.mode === 'count') this._count(viz, this._from, this.value);
    else this._roll(viz, prevText, text, dir);
  }

  disconnected() {
    this._stop();
  }

  _stop() {
    cancelAnimationFrame(this._raf);
    for (const a of this._anims || []) a.cancel();
    this._anims = [];
  }

  // Build the visible characters. Text only: every character goes in through textContent.
  _paint(viz, plan) {
    const frag = document.createDocumentFragment();
    const cols = [];
    for (const p of plan) {
      const span = document.createElement('span');
      if (p.roll) {
        span.className = 'c col';
        const incoming = document.createElement('span');
        incoming.className = 'in';
        incoming.textContent = p.ch;
        const outgoing = document.createElement('span');
        outgoing.className = 'out';
        outgoing.textContent = p.from;
        span.append(incoming, outgoing);
        cols.push({ p, incoming, outgoing });
      } else {
        span.className = 'c';
        span.textContent = p.ch;
      }
      frag.append(span);
    }
    viz.replaceChildren(frag);
    return cols;
  }

  _roll(viz, prevText, text, dir) {
    const cols = this._paint(viz, rollPlan(prevText, text, dir));
    this._shown = this.value;
    // Budget: the last digit ends within --vg-dur-3 (320 ms). Rolling starts at the units.
    const total = tokenMs(this, '--vg-dur-3', 320);
    const duration = Math.min(tokenMs(this, '--vg-spring-snappy-dur', tokenMs(this, '--vg-dur-2', 200)), total);
    const room = Math.max(0, total - duration);
    const easing = tokenEasing(this, '--vg-spring-snappy', '--vg-ease-out');
    const fade = tokenEasing(this, '--vg-ease-out');
    for (const { p, incoming, outgoing } of cols) {
      const delay = stagger(p.order, { step: room / 4, max: room });
      const a = play(incoming, [{ transform: `translateY(${p.roll * 100}%)` }, { transform: 'translateY(0)' }], { duration, delay, easing });
      const b = play(outgoing, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${p.roll * -100}%)`, opacity: 0 }], { duration, delay, easing: fade });
      if (a) this._anims.push(a);
      if (b) {
        this._anims.push(b);
        b.finished.then(() => outgoing.remove(), () => {});
      } else {
        outgoing.remove();
      }
    }
  }

  _count(viz, from, to) {
    const total = tokenMs(this, '--vg-dur-3', 320);
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - start) / total);
      // the gentle spring, read over its own settling time: fast start, no overshoot
      const k = t >= 1 ? 1 : Math.min(1, ease.position(t * GENTLE_S));
      this._shown = t >= 1 ? to : lerp(from, to, k);
      this._paint(viz, rollPlan('', formatNumber(this._shown, this._opts), 0));
      if (t < 1) this._raf = requestAnimationFrame(frame);
    };
    this._raf = requestAnimationFrame(frame);
  }
}

define('vg-number', VgNumber);
