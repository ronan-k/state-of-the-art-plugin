// <vg-content-card> — a thing with a picture: 4:3 on top, its name, two or three facts. The whole card is the link, it rises
// under the pointer, and the heart on the picture is a button of its own.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { glyph } from '../inputs/_icons.js';
import { bounce } from '../inputs/_util.js';
import { picture, pictureStyles } from './_picture.js';
import { safeUrl } from './_logic.js';
import { word } from './_words.js';

export class VgContentCard extends VgElement {
  static props = {
    /** Its name */
    heading: String,
    /** Picture address. Without one, the brand's surface with the first letter. */
    image: String,
    /** What the picture shows, for someone who cannot see it. Empty when it adds nothing to the name. */
    alt: String,
    /** Two or three facts: ["25 min", "4 people"] */
    details: Array,
    /** One word on the picture: "Dessert" */
    tag: String,
    /** Where it leads */
    href: String,
    /** Offer the heart */
    likeable: Boolean,
    /** The heart is full */
    liked: { type: Boolean, reflect: true },
    /** { keep?: string, kept?: string, unkept?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [pictureStyles, css`
    :host { display: block; container-type: inline-size; }
    /* Room for the rise and for a hard shadow */
    .c {
      position: relative; display: flex; flex-direction: column; height: 100%; overflow: hidden; background: var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: min(var(--vg-frame-radius, var(--vg-radius)), 26px); box-shadow: var(--vg-frame-shadow, none);
      transition: transform var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out);
    }
    @media (hover: hover) { .c:has(.go):hover { transform: translateY(calc(var(--vg-enter-distance, 8px) * -0.25)); border-color: var(--vg-ink); } .c:has(.go):hover h3 { color: var(--vg-ink); } }
    .c:has(.go):active { transform: translate(var(--vg-press-x, 0), var(--vg-press-y, 0)) scale(var(--vg-press-scale, 0.97)); }
    .c:has(.go:focus-visible) { box-shadow: var(--vg-focus); }
    .ph { aspect-ratio: 4 / 3; border-bottom: var(--vg-head-rule, 0 solid transparent); }
    .b { flex: 1; display: grid; align-content: start; gap: var(--vg-s-2); padding: var(--vg-s-5) var(--vg-s-5) var(--vg-s-6); text-align: var(--vg-title-align, start); }
    h3 { font-family: var(--vg-font-display); font-size: var(--vg-text-lg); font-weight: var(--vg-heading-weight, 650); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; transition: color var(--vg-dur-1) var(--vg-ease-out); }
    .go { color: inherit; text-decoration: none; }
    .go::after { content: ""; position: absolute; inset: 0; }
    .go:focus-visible { box-shadow: none; }
    .d { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .d span + span::before { content: "·"; margin: 0 0.45em; }
    .tg { position: absolute; left: var(--vg-s-4); top: var(--vg-s-4); padding: 3px var(--vg-s-4); border-radius: min(var(--vg-tier-radius, var(--vg-radius-sm)), 999px); background: var(--vg-fg); color: var(--vg-surface); font-family: var(--vg-tier-font, inherit); font-size: var(--vg-text-2xs); font-weight: var(--vg-tier-weight, 600); letter-spacing: 0.04em; text-transform: uppercase; }
    /* The label stops before the heart instead of running under it. */
    .c:has(.hr) .tg { max-width: calc(100% - 40px - 3 * var(--vg-s-4)); line-height: var(--vg-leading-tight); }
    .hr { position: absolute; z-index: 1; right: var(--vg-s-4); top: var(--vg-s-4); display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: max(1px, var(--vg-border-w, 1px)) solid var(--vg-line-strong); border-radius: min(var(--vg-btn-radius, var(--vg-radius)), 999px); background: var(--vg-surface); color: var(--vg-fg); cursor: pointer; }
    .hr:hover { color: var(--vg-ink); border-color: var(--vg-ink); }
    .hr:focus-visible { border-radius: min(var(--vg-btn-radius, var(--vg-radius)), 999px); }
    .hr path { transition: fill var(--vg-dur-1) var(--vg-ease-out); }
    .hr[aria-pressed="true"] { color: var(--vg-ink); }
    .hr[aria-pressed="true"] path { fill: currentColor; }
  `];

  render() {
    const to = safeUrl(this.href);
    const facts = (Array.isArray(this.details) ? this.details : []).filter(Boolean);
    return html`
      <article class="c">
        ${picture(this.image, this.heading, this.alt)}
        ${this.tag ? html`<span class="tg">${this.tag}</span>` : ''}
        <div class="b">
          <h3>${to ? html`<a class="go" href="${to}" data-click="onOpen">${this.heading}</a>` : this.heading}</h3>
          ${facts.length ? html`<p class="d">${facts.map((d) => html`<span>${d}</span>`)}</p>` : ''}
          <slot></slot>
        </div>
        ${this.likeable ? html`<button type="button" class="hr" aria-pressed="${this.liked ? 'true' : 'false'}" aria-label="${word(this, 'keep', { name: this.heading })}" data-click="onLike">${glyph('heart', 20)}</button>` : ''}
      </article>`;
  }

  onOpen(e) { if (!this.emit('vg-card-open', { href: this.href }, { cancelable: true })) e.preventDefault(); }

  onLike(e, el) {
    const liked = !this.liked;
    if (!this.emit('vg-like', { liked }, { cancelable: true })) return;
    this.liked = liked;
    if (liked) bounce(el.querySelector('svg'));
    announce(word(this, liked ? 'kept' : 'unkept', { name: this.heading }));
  }
}

define('vg-content-card', VgContentCard);
