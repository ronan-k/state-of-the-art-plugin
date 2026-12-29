// <vg-page-title> — the top of a page: a line of small capitals, a very large title with one word that matters, one line under it.
// The accented word rises into place a beat after the rest.
import { VgElement, define, html, css } from '../core/element.js';
import { splitAccent } from './_logic.js';
import { play, motionOff, settle, tokenMs, tokenPx, tokenEasing, arrive } from '../inputs/_util.js';

export class VgPageTitle extends VgElement {
  static props = {
    /** The title: "Tomorrow, the site visit" */
    heading: String,
    /** The words of the title that carry it: "site visit" */
    accent: String,
    /** The line above, in small capitals: "Tuesday 22 December" */
    kicker: String,
    /** One line under the title */
    lede: String,
    /** page | section */
    size: { type: String, default: 'page', reflect: true },
    /** Heading level, 1 to 4 (0: 1 for a page, 2 for a section) */
    level: Number,
    /** Play the arrival when it comes on screen */
    intro: Boolean,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .t { display: grid; gap: var(--vg-s-4); text-align: var(--vg-title-align, start); justify-items: var(--vg-title-align, start); }
    .caps { font-size: var(--vg-text-xs); }
    h1, h2, h3, h4 {
      font-family: var(--vg-font-display); font-weight: var(--vg-heading-weight, 650); font-size: clamp(calc(var(--vg-text-2xl) * 1.05), 11cqi, calc(var(--vg-text-2xl) * 2.1)); line-height: 1.04;
      max-width: 18ch; text-wrap: balance; overflow-wrap: anywhere;
    }
    :is(h1, h2, h3, h4)::before { content: var(--vg-title-before, none); color: var(--vg-ink); }
    :host([size="section"]) :is(h1, h2, h3, h4) { font-size: clamp(var(--vg-text-xl), 6cqi, calc(var(--vg-text-2xl) * 1.05)); line-height: var(--vg-leading-tight); max-width: 34ch; }
    :host([size="section"]) .t { gap: var(--vg-s-2); }
    /* The word keeps the brand's colour and sits on a stroke of its marker */
    .a {
      color: var(--vg-ink); -webkit-box-decoration-break: clone; box-decoration-break: clone;
      background: linear-gradient(var(--vg-ink-soft), var(--vg-ink-soft)) no-repeat 0 86% / var(--sw, 100%) 0.3em;
    }
    .a > span { display: inline-block; }
    .lede { max-width: 52ch; font-size: var(--vg-text-lg); line-height: 1.45; color: var(--vg-fg-2); text-wrap: pretty; }
    :host([size="section"]) .lede { font-size: var(--vg-text-md); }
    .act:not(:has(slot:not([hidden]))) { display: none; }
    ::slotted(*) { margin-top: var(--vg-s-4); }
  `;

  render() {
    const [a, hit, z] = splitAccent(this.heading, this.accent);
    const lv = Math.min(4, Math.max(1, this.level || (this.size === 'section' ? 2 : 1)));
    // Word by word, so a long accent still breaks across lines while each word can rise on its own.
    const inner = html`${a}${hit ? html`<span class="a">${hit.split(/(\s+)/).map((w) => (/\S/.test(w) ? html`<span>${w}</span>` : w))}</span>` : ''}${z}`;
    return html`<div class="t">
      ${this.kicker ? html`<p class="caps">${this.kicker}</p>` : ''}
      ${lv === 1 ? html`<h1>${inner}</h1>` : lv === 2 ? html`<h2>${inner}</h2>` : lv === 3 ? html`<h3>${inner}</h3>` : html`<h4>${inner}</h4>`}
      ${this.lede ? html`<p class="lede">${this.lede}</p>` : ''}
      <slot></slot>
    </div>`;
  }

  connected() { if (this.intro) this.play(); }

  /** Play the arrival again. */
  play() {
    if (motionOff(this)) return;
    const wait = tokenMs(this, '--vg-dur-1', 120);
    arrive(this.$('.caps'), { rise: 8 });
    const words = this.$$('.a > span');
    const d = tokenPx(this, '--vg-enter-distance', 8) * 2.4;
    words.forEach((w, i) => play(w, [{ opacity: 0, translate: `0 ${d}px` }, { opacity: 1, translate: '0 0' }], { ...settle(this, 1.3), delay: wait * (1 + i * 0.5), fill: 'backwards' }));
    play(this.$('.a'), [{ '--sw': '0%', backgroundSize: '0% 0.3em' }, { backgroundSize: '100% 0.3em' }], { duration: tokenMs(this, '--vg-dur-2', 200) * 1.4, easing: tokenEasing(this, '--vg-ease-out'), delay: wait * 2, fill: 'backwards' });
    arrive(this.$('.lede'), { rise: 8, delay: wait * 2 });
  }
}

define('vg-page-title', VgPageTitle);
