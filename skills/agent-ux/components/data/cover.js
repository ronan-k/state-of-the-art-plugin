// <vg-cover> — the cover of a collection: a pile with its name and how many are in it. Under the pointer the sheets behind
// slide out a little, so it reads as several things and not one.
import { VgElement, define, html, css } from '../core/element.js';
import { picture, pictureStyles } from './_picture.js';
import { safeUrl } from './_logic.js';
import { word } from './_words.js';

export class VgCover extends VgElement {
  static props = {
    /** Name of the collection */
    heading: String,
    /** How many are in it */
    count: Number,
    /** What they are: "recipe" gives "1 recipe", "12 recipes". Empty: "item", in the language of the page. */
    unit: String,
    /** The plural, when it is not the word with an s */
    units: String,
    /** Up to four picture addresses */
    images: Array,
    /** Where it leads. Without it the cover is a button. */
    href: String,
    /** Id sent with the event */
    key: { type: String, attr: 'cover-key' },
    /** { count?: string, items?: string, noItems?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [pictureStyles, css`
    :host { display: block; container-type: inline-size; }
    .p { position: relative; display: block; width: 100%; padding: 16px 0 0; border: 0; background: none; color: inherit; text-align: left; text-decoration: none; cursor: pointer; }
    .p:focus-visible { box-shadow: none; }
    .p:focus-visible .top { box-shadow: var(--vg-focus); }
    .s, .top { border: var(--vg-frame-border, var(--vg-border)); border-width: max(1px, var(--vg-border-w, 1px)); border-style: solid; border-color: var(--vg-line-strong); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 22px); }
    /* The sheets behind: two edges showing above the cover */
    .s { position: absolute; top: 16px; height: 60%; background: var(--vg-surface-2); transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)); }
    .s1 { left: 5%; right: 5%; transform: translateY(-6px); }
    .s2 { left: 11%; right: 11%; transform: translateY(-12px); }
    @media (hover: hover) {
      .p:hover .s1 { transform: translateY(calc(-6px - var(--vg-enter-distance, 8px) * 0.25)); }
      .p:hover .s2 { transform: translateY(calc(-12px - min(var(--vg-enter-distance, 8px) * 0.5, 9px))); }
      .p:hover .top { border-color: var(--vg-ink); }
      .p:hover .n { color: var(--vg-ink); }
    }
    .p:active .top { transform: scale(var(--vg-press-scale, 0.97)); }
    .top { position: relative; display: block; overflow: hidden; background: var(--vg-surface); transition: border-color var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out)); }
    .m { display: grid; gap: max(1px, var(--vg-border-w, 1px)); aspect-ratio: 4 / 3; background: var(--vg-line-strong); }
    .m[data-n="2"] { grid-template-columns: 1fr 1fr; }
    .m[data-n="3"] { grid-template: 1fr 1fr / 2fr 1fr; }
    .m[data-n="3"] > :first-child { grid-row: span 2; }
    .m[data-n="4"] { grid-template: 1fr 1fr / 1fr 1fr; }
    .w { display: grid; text-align: var(--vg-title-align, start); padding: var(--vg-s-4) var(--vg-s-5); border-top: max(1px, var(--vg-border-w, 1px)) solid var(--vg-line-strong); }
    .n { min-width: 0; font-family: var(--vg-font-display); font-size: var(--vg-text-lg); font-weight: var(--vg-heading-weight, 650); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; transition: color var(--vg-dur-1) var(--vg-ease-out); }
    .c { font-size: var(--vg-text-sm); color: var(--vg-fg-2); font-variant-numeric: tabular-nums; white-space: nowrap; }
  `];

  render() {
    const pics = (Array.isArray(this.images) ? this.images : []).filter((u) => safeUrl(u, true)).slice(0, 4);
    const n = Math.max(0, this.count || 0);
    const many = !this.unit ? word(this, 'items', { n }) : n === 1 ? this.unit : this.units || `${this.unit}s`;
    const inner = html`
      ${n > 2 ? html`<span class="s s2"></span>` : ''}${n > 1 ? html`<span class="s s1"></span>` : ''}
      <span class="top">
        <span class="m" data-n="${pics.length || 1}">${pics.length ? pics.map((u) => picture(u, '')) : picture('', this.heading)}</span>
        <span class="w"><span class="n">${this.heading}</span><span class="c">${word(this, n ? 'count' : 'noItems', { n, what: many })}</span></span>
      </span>`;
    const to = safeUrl(this.href);
    return to ? html`<a class="p" href="${to}" data-click="onOpen">${inner}</a>` : html`<button type="button" class="p" data-click="onOpen">${inner}</button>`;
  }

  onOpen(e) { if (!this.emit('vg-cover-open', { key: this.key, heading: this.heading }, { cancelable: true })) e.preventDefault(); }
}

define('vg-cover', VgCover);
