// Shared look of the client library: what an end customer sees on a phone.
// Bigger than the operator kit: body at --vg-text-lg, titles at --vg-text-2xl, the one number at 1.6x that,
// touch targets of at least 52 px. Tokens only; sizes above the scale are multiples of a token.
import { css } from '../core/element.js';

export const clientStyles = css`
  :host {
    display: block; container-type: inline-size;
    font-family: var(--vg-font-sans); font-size: var(--vg-text-lg); line-height: var(--vg-leading);
    --c-pad: var(--vg-s-7);
    --c-radius: calc(var(--vg-radius) * 2);
    --c-radius-lg: calc(var(--vg-radius) * 3);
    --c-hit: 52px;
    --c-title: var(--vg-text-2xl);
    --c-big: calc(var(--vg-text-2xl) * 1.6);
  }
  @container (max-width: 340px) {
    .wrap { --c-pad: var(--vg-s-6); }
  }

  .kicker {
    display: flex; align-items: center; gap: var(--vg-s-4);
    font-family: var(--vg-caps-font, inherit); font-size: var(--vg-text-xs); font-weight: var(--vg-caps-weight, 600);
    letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-2);
  }
  .title {
    font-family: var(--vg-font-display); font-size: var(--c-title); font-weight: var(--vg-heading-weight, 650);
    line-height: var(--vg-leading-tight); color: var(--vg-fg); text-wrap: balance; overflow-wrap: anywhere;
  }
  .lede { font-size: var(--vg-text-lg); color: var(--vg-fg-2); text-wrap: pretty; }
  .big {
    font-family: var(--vg-font-display); font-size: var(--c-big); font-weight: var(--vg-heading-weight, 650);
    line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--vg-fg);
  }

  .card {
    background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface));
    border: var(--vg-frame-border, var(--vg-border)); border-radius: min(calc(var(--vg-frame-radius, var(--vg-radius)) * 2), 24px);
    box-shadow: var(--vg-shadow-raised);
  }

  /* Big buttons: one per line on a phone */
  .cbtn {
    display: flex; align-items: center; justify-content: center; gap: var(--vg-s-4);
    width: 100%; min-height: var(--c-hit); height: auto; padding: var(--vg-s-4) var(--vg-s-6);
    font-size: var(--vg-text-lg); border-radius: var(--vg-btn-radius-xl, calc(var(--vg-btn-radius, var(--vg-radius)) * 1.5));
    white-space: normal; text-align: center; line-height: var(--vg-leading-tight);
  }
  .cbtn:focus-visible { border-radius: calc(var(--vg-btn-radius, var(--vg-radius)) * 1.5); }
  .actions { display: grid; gap: var(--vg-s-4); }

  .tile {
    flex: none; display: grid; place-items: center; width: 40px; height: 40px;
    border-radius: var(--vg-radius); background: var(--vg-ink-soft); color: var(--vg-ink);
  }
  .tile.ok { background: var(--vg-ok-soft); color: var(--vg-ok); }
  .tile.write { background: var(--vg-write-soft); color: var(--vg-write); }
  .tile.costly { background: var(--vg-costly-soft); color: var(--vg-costly); }
  .tile.plain { background: var(--vg-surface-2); color: var(--vg-fg-2); }

  .chip {
    display: inline-flex; align-items: center; gap: var(--vg-s-3); min-height: 40px; padding: var(--vg-s-3) var(--vg-s-5);
    border: var(--vg-border-w) solid var(--vg-line-strong); border-radius: var(--vg-radius-pill);
    background: var(--vg-surface); color: var(--vg-fg); font-size: var(--vg-text-md); line-height: var(--vg-leading-tight);
    cursor: pointer; text-align: left;
    transition: transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out)), background var(--vg-dur-1) var(--vg-ease-out);
  }
  .chip:hover { background: var(--vg-surface-2); }
  .chip:active { transform: translate(var(--vg-press-x, 0px), var(--vg-press-y, 0px)) scale(var(--vg-press-scale, 0.97)); }
  .chip:focus-visible { border-radius: var(--vg-radius-pill); }

  .enter { animation: c-enter var(--vg-dur-3) var(--vg-ease-out) both; animation-delay: calc(var(--i, 0) * var(--vg-dur-2)); }
  @keyframes c-enter { from { opacity: 0; transform: translateY(var(--vg-enter-distance, 8px)); } }
  @keyframes c-pop { from { opacity: 0; transform: scale(0.6); } }
  @keyframes c-pulse { 0% { transform: scale(1); opacity: 0.55; } 100% { transform: scale(2.4); opacity: 0; } }
  @keyframes c-blink { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .enter { animation: none; }
  }
`;
