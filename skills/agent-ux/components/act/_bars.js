// Five bars that show a voice or work in progress. Shared by the spoken line and the assistant panel.
import { html, css } from '../core/element.js';

const SHAPE = [0.5, 0.85, 1, 0.7, 0.45]; // the middle of a voice is louder than its edges

/** mode: level (follows `level`, 0 to 1), busy (slow wave), talk (fast wave) or rest */
export const bars = (mode, level = 0) => html`<span class="bars" data-mode="${mode}" aria-hidden="true">${SHAPE.map((s, i) => html`<i style="--i:${i};--l:${(0.18 + 0.82 * Math.min(1, Math.max(0, level)) * s).toFixed(2)}"></i>`)}</span>`;

export const barsCss = css`
  .bars { display: inline-flex; align-items: center; gap: 2px; height: 18px; flex: none; color: var(--vg-ink); }
  .bars i { width: 3px; height: 100%; border-radius: var(--vg-radius-pill, 9px); background: currentColor; transform: scaleY(0.18); }
  .bars[data-mode="level"] i { transform: scaleY(var(--l)); transition: transform calc(var(--vg-dur-1) * 0.75) linear; }
  .bars[data-mode="busy"] i { animation: wave calc(var(--vg-dur-3) * 5) var(--vg-ease-in-out) infinite; animation-delay: calc(var(--i) * var(--vg-dur-2) - 2s); }
  .bars[data-mode="talk"] i { animation: wave calc(var(--vg-dur-3) * 2.2) var(--vg-ease-in-out) infinite; animation-delay: calc(var(--i) * var(--vg-dur-2) - 2s); }
  @keyframes wave { 0%, 100% { transform: scaleY(0.22); } 50% { transform: scaleY(0.9); } }
  @media (prefers-reduced-motion: reduce) { .bars[data-mode="busy"] i, .bars[data-mode="talk"] i { animation: none; transform: scaleY(0.5); } }
`;
