// A picture, or what stands in for one: the brand's own surface with the first letter of the name in its display type.
import { html, css } from '../core/element.js';
import { safeUrl } from './_logic.js';

export const pictureStyles = css`
  .ph { position: relative; display: block; overflow: hidden; background: var(--vg-surface-2); }
  .ph img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .ph .ini {
    position: absolute; inset: 0; display: grid; place-items: center; color: var(--vg-ink); background: var(--vg-head-image, none), var(--vg-ink-soft);
    font-family: var(--vg-font-display); font-weight: var(--vg-heading-weight, 650); font-size: min(96px, 28cqi); line-height: 1;
  }
`;

export const picture = (src, name, alt = '') => {
  const url = safeUrl(src, true);
  return html`<span class="ph">${url ? html`<img src="${url}" alt="${alt}" loading="lazy">` : html`<span class="ini" aria-hidden="true">${[...String(name || '').trim()][0]?.toUpperCase() || ''}</span>`}</span>`;
};
