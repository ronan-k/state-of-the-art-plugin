// The framed surface of the data parts, built from the brand's anatomy tokens: a frame, a strip across its top, a title,
// rows, a foot. The defaults draw the plain default card; a brand turns it into a comic panel, a letter, a terminal, a wrapper.
import { html, css } from '../core/element.js';

export const frameStyles = css`
  .frame {
    --pad: var(--vg-s-6);
    position: relative; overflow: hidden; background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border));
    border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
  }
  .strip {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: var(--vg-head-justify, space-between); gap: var(--vg-s-2) var(--vg-s-5);
    padding: var(--vg-s-5) var(--pad) var(--vg-head-pad, 0px); color: var(--vg-head-fg-2, var(--vg-fg-2)); border-bottom: var(--vg-head-rule, 0 solid transparent);
    background: var(--vg-head-image, none), color-mix(in srgb, var(--vg-ink) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent));
  }
  .strip .caps { color: inherit; font-size: var(--vg-text-xs); }
  .strip .aside { font-size: var(--vg-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
  .ttl {
    padding: var(--vg-s-4) var(--pad) var(--vg-s-5); font-family: var(--vg-font-display); font-size: var(--vg-title-size, var(--vg-text-lg)); font-weight: var(--vg-heading-weight, 650);
    line-height: var(--vg-leading-tight); text-align: var(--vg-title-align, start); overflow-wrap: anywhere; text-wrap: balance;
  }
  .strip:not(:has(+ .ttl)) { padding-bottom: max(var(--vg-head-pad, 0px), var(--vg-s-4)); }
  .ttl::before { content: var(--vg-title-before, none); color: var(--vg-ink); }
  .none { padding: var(--vg-s-5) var(--pad) var(--vg-s-6); color: var(--vg-fg-2); font-size: var(--vg-text-sm); text-align: var(--vg-title-align, start); }
  .ft {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: var(--vg-actions-justify, flex-start); gap: var(--vg-s-4) var(--vg-s-5); padding: var(--vg-s-5) var(--pad);
    background: var(--vg-foot-bg, transparent); border-top: var(--vg-foot-rule, var(--vg-border));
  }
  @container (max-width: 380px) { .frame { --pad: var(--vg-s-5); } }
`;

/** The strip (small capitals, and a count at its end) and the title. Nothing given, nothing drawn. */
export const frameTop = ({ kicker = '', aside = '', title = '', id = '' }) => html`
  ${kicker || aside ? html`<div class="strip" data-key="strip"><span class="caps">${kicker}</span>${aside ? html`<span class="aside">${aside}</span>` : ''}</div>` : ''}
  ${title ? html`<h3 class="ttl" data-key="ttl" ${id ? html`id="${id}"` : ''}>${title}</h3>` : ''}`;
