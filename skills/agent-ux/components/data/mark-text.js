// <vg-mark-text> — a sentence with some of its words marked: run over with a marker, struck out, or ringed by a halo.
// The marker and the strike are drawn along the line, and go on to the next line where the words do.
import { VgElement, define, html, css } from '../core/element.js';
import { splitMarks } from './_logic.js';
import { play, motionOff, settle, staggerMs, tokenMs, tokenPx, tokenEasing } from '../inputs/_util.js';

const SAID = { highlight: 'highlighted', struck: 'struck out', halo: 'pointed at' };

export class VgMarkText extends VgElement {
  static props = {
    /** The whole sentence */
    text: String,
    /** The words to mark: "by Friday", or [{ text, kind?: 'highlight'|'struck'|'halo' }] */
    marks: Array,
    /** Draw the marks when they come on screen; otherwise they are simply there */
    intro: Boolean,
    /** Milliseconds to wait before the first mark is drawn */
    delay: Number,
  };

  static styles = css`
    :host { display: inline; }
    .m { color: inherit; background: none; border-radius: 2px; }
    .highlight {
      -webkit-box-decoration-break: slice; box-decoration-break: slice; color: var(--vg-fg); padding: 0.06em 0.14em; margin: 0 -0.14em;
      background: linear-gradient(var(--hl), var(--hl)) no-repeat 0 70% / 100% 84%; --hl: color-mix(in srgb, var(--vg-ink) 24%, var(--vg-surface));
    }
    .struck { color: var(--vg-fg-3); text-decoration: none; background: linear-gradient(currentColor, currentColor) no-repeat 0 56% / 100% max(1.5px, var(--vg-border-w, 1px)); }
    .halo { outline: max(2px, var(--vg-border-w, 1px)) solid var(--vg-ink); outline-offset: 2px; padding: 0 2px; margin: 0 6px; border-radius: min(var(--vg-radius), 8px); box-shadow: 0 0 0 5px var(--vg-ink-soft); background: var(--vg-ink-soft); }
    @media (forced-colors: active) { .highlight { background: Mark; color: MarkText; } .struck { text-decoration: line-through; } }
  `;

  render() {
    const parts = splitMarks(this.text, this.marks);
    return html`${parts.map((p) => {
      if (!p.mark) return p.text;
      const kind = SAID[p.mark.kind] ? p.mark.kind : 'highlight';
      return kind === 'struck' ? html`<s class="m struck">${p.text}</s>` : html`<mark class="m ${kind}">${p.text}</mark>`;
    })}`;
  }

  connected() {
    if (!this.intro) return;
    // Wait until it can be seen: a mark drawn off screen is a mark nobody saw drawn.
    this._io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { this._io.disconnect(); this.play(); } });
    const first = this.$('.m') || this;
    this._io.observe(first);
  }
  disconnected() { this._io?.disconnect(); }

  /** Draw the marks again, one after the other. */
  play() {
    for (const a of this._anims || []) a?.cancel();
    this._anims = [];
    if (motionOff(this)) return;
    const wait = Math.max(0, this.delay || 0);
    this.$$('.m').forEach((m, i) => {
      const delay = wait + i * tokenMs(this, '--vg-dur-2', 200) * 1.4;
      if (m.classList.contains('halo')) {
        const d = tokenPx(this, '--vg-enter-distance', 8) * 1.25;
        this._anims.push(play(m, [{ outlineOffset: `${2 + d}px`, outlineColor: 'transparent', boxShadow: '0 0 0 0 transparent', backgroundColor: 'transparent' }, {}], { ...settle(this, 1.2), delay: delay + staggerMs(this, 0), fill: 'backwards' }));
        return;
      }
      const h = getComputedStyle(m).backgroundSize.split(' ').pop();
      const frames = [{ backgroundSize: `0% ${h}` }, { backgroundSize: `100% ${h}` }];
      if (m.classList.contains('struck')) frames[0].color = getComputedStyle(this).color;
      this._anims.push(play(m, frames, { duration: tokenMs(this, '--vg-dur-2', 200) * 1.4, easing: tokenEasing(this, '--vg-ease-out'), delay, fill: 'backwards' }));
    });
  }
}

define('vg-mark-text', VgMarkText);
