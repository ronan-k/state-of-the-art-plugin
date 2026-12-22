// The tick box used by vg-checkbox and by the rows of vg-check-list. A real checkbox lies over a drawn box:
// the fill is swept in from the start edge and the tick is drawn, both on the brand's own curve; bounce() adds the swell.
//
// Optional tokens (defaults keep the plain kit): --vg-check-size, --vg-check-radius, --vg-check-on (fill), --vg-check-tick (the stroke).
import { html, css, raw } from '../core/element.js';

const MARKS = raw('<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path class="tick" pathLength="1" d="M3.2 8.7l3.1 3.1 6.5-7.3"/><path class="dash" pathLength="1" d="M4 8h8"/></svg>');

export const checkStyles = css`
  .ck { --cs: var(--vg-check-size, clamp(20px, calc(var(--vg-control-h) * 0.68), 28px)); position: relative; flex: none; display: inline-block; width: var(--cs); height: var(--cs); }
  /* The hit area is larger than the box: 44 px under a finger, never less than 28 */
  .ck input { position: absolute; z-index: 1; inset: calc((var(--cs) - max(28px, var(--cs))) / 2); width: max(28px, var(--cs)); height: max(28px, var(--cs)); margin: 0; opacity: 0; cursor: pointer; }
  @media (pointer: coarse) { .ck input { inset: calc((var(--cs) - 44px) / 2); width: 44px; height: 44px; } }
  .bx {
    position: absolute; inset: 0; display: grid; overflow: hidden; border-radius: var(--vg-check-radius, min(var(--vg-radius-sm), 50%)); background: var(--vg-surface);
    border: max(1.5px, var(--vg-border-w, 1px)) solid var(--vg-line-strong); box-shadow: var(--vg-field-shadow, none);
    transition: border-color var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out)), box-shadow var(--vg-dur-1) var(--vg-ease-out);
  }
  .bx::before { content: ""; grid-area: 1 / 1; margin: -1px; background: var(--vg-check-on, var(--vg-ink)); clip-path: inset(0 100% 0 0); transition: clip-path var(--vg-dur-2) var(--vg-ease-out); }
  .bx svg { grid-area: 1 / 1; position: relative; width: 100%; height: 100%; }
  .bx path { stroke: var(--vg-on-ink); stroke-width: var(--vg-check-tick, 2.2); stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 1.2; stroke-dashoffset: 1.1; transition: stroke-dashoffset var(--vg-dur-1) var(--vg-ease-out); }
  .ck input:checked + .bx::before, .ck input:indeterminate + .bx::before { clip-path: inset(0 0 0 0); }
  .ck input:checked:not(:indeterminate) + .bx .tick, .ck input:indeterminate + .bx .dash { stroke-dashoffset: 0; transition: stroke-dashoffset var(--vg-dur-2) var(--vg-ease-out) calc(var(--vg-dur-1) * 0.6); }
  .ck input:checked + .bx, .ck input:indeterminate + .bx { border-color: var(--vg-check-on, var(--vg-ink)); }
  .ck input:hover:not(:disabled) + .bx { border-color: var(--vg-ink); box-shadow: 0 0 0 3px var(--vg-ink-soft); }
  .ck input:active:not(:disabled) + .bx { transform: scale(calc(1 - (1 - var(--vg-press-scale, 0.97)) * 2.5)); }
  .ck input:focus-visible { box-shadow: none; }
  .ck input:focus-visible + .bx { box-shadow: var(--vg-focus); }
  .ck input:disabled { cursor: not-allowed; }
  .ck input:disabled + .bx { opacity: 0.55; }
  .ck[data-bad] .bx { border-color: var(--vg-fail); }
  @media (forced-colors: active) { .ck input { position: static; opacity: 1; } .bx { display: none; } }
`;

/** attrs: an html`` string with the input's id, handlers and aria. */
export const checkBox = (attrs, { checked = false, disabled = false, bad = false } = {}) => html`<span class="ck" ${bad ? 'data-bad' : ''}><input type="checkbox" ${attrs} ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span class="bx">${MARKS}</span></span>`;
