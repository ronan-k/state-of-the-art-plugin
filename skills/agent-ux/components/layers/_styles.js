// The anatomy shared by every surface of this library: frame, header strip, foot, gauge, cascade.
// Two rules. A surface in the page takes the brand's frame border and shadow. A surface that floats takes
// --vg-shadow-pop, which already carries its own outline in every brand, and is always opaque.
import { css } from '../core/element.js';

export const surfaceStyles = css`
  .frame, .float {
    color: var(--vg-fg); accent-color: var(--vg-ink);
    background: var(--vg-frame-image, none), linear-gradient(var(--vg-frame-bg, var(--vg-surface)), var(--vg-frame-bg, var(--vg-surface))), var(--vg-surface);
    border-radius: var(--vg-frame-radius, var(--vg-radius));
  }
  .frame { border: var(--vg-frame-border, var(--vg-border)); box-shadow: var(--vg-frame-shadow, none); }
  .float, .float:focus-visible { border: 0; box-shadow: var(--vg-shadow-pop); border-radius: var(--vg-frame-radius, var(--vg-radius)); }

  /* What the surface looked like before its strip changes the tokens: a field or a menu inside the strip goes back to it */
  .frame, dialog.float, .bar.float, .in {
    --strip: var(--vg-ink); --out-fg: var(--vg-fg); --out-fg-2: var(--vg-fg-2); --out-fg-3: var(--vg-fg-3); --out-surface: var(--vg-surface); --out-surface-2: var(--vg-surface-2); --out-ink: var(--vg-ink);
  }
  .solid {
    --vg-fg: var(--out-fg); --vg-fg-2: var(--out-fg-2); --vg-fg-3: var(--out-fg-3); --vg-surface: var(--out-surface); --vg-surface-2: var(--out-surface-2); --vg-ink: var(--out-ink);
    color: var(--vg-fg);
  }

  /* The top strip: a colour band, a ruler, a candy lid, an inverse line, or nothing but the title */
  .head {
    --vg-fg: var(--vg-head-fg-1); --vg-fg-2: var(--vg-head-fg-2); --vg-fg-3: var(--vg-head-fg-3); --vg-surface: var(--vg-head-surface); --vg-surface-2: var(--vg-head-surface-2); --vg-ink: var(--vg-head-ink);
    position: relative; display: flex; align-items: center; gap: var(--vg-s-4);
    padding: var(--vg-s-5) var(--vg-s-5) max(var(--vg-head-pad, 0px), var(--vg-s-4)) var(--vg-s-6);
    color: var(--vg-fg); border-bottom: var(--vg-head-rule, 0 solid transparent);
    background: var(--vg-head-image, none), color-mix(in srgb, var(--strip) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent));
  }
  .title {
    flex: 1 1 auto; min-width: 0; text-align: var(--vg-title-align, start); text-wrap: balance; overflow-wrap: anywhere;
    font: var(--vg-heading-weight, 650) var(--vg-title-size, var(--vg-text-lg)) / var(--vg-leading-tight) var(--vg-font-display);
  }
  .title::before { content: var(--vg-title-before, none); }
  .head .btn-ghost { flex: none; color: var(--vg-fg); }
  .foot {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: var(--vg-actions-justify, flex-start); gap: var(--vg-s-4);
    padding: var(--vg-s-5) var(--vg-s-6); border-top: var(--vg-foot-rule, var(--vg-border)); background: var(--vg-foot-bg, transparent);
  }

  /* A fine gauge. The fill is one flat tone: a pattern would blur where it ends, and the end is what one reads. */
  .gauge {
    position: relative; overflow: hidden; height: calc(4px + 2 * var(--vg-border-w, 1px));
    border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-radius-pill); background: var(--vg-surface-2);
  }
  .fill { position: absolute; inset: 0; background: var(--gauge, var(--vg-ink)); transform: translateX(calc((var(--at, 0) - 1) * 100%)); }

  @keyframes vg-rise { from { opacity: 0; transform: translate(var(--vg-enter-x, 0px), var(--vg-enter-distance, 8px)); } }
`;

/** What is slotted in a layer comes in one block after the other, in the brand's own way. */
export const cascadeStyles = css`
  @keyframes vg-rise { from { opacity: 0; transform: translate(var(--vg-enter-x, 0px), var(--vg-enter-distance, 8px)); } }
  .cascade ::slotted(*) {
    animation: vg-rise var(--vg-spring-gentle-dur, var(--vg-dur-3)) var(--vg-spring-gentle, var(--vg-ease-out)) backwards;
    animation-delay: calc(var(--i, 0) * var(--vg-stagger-step, 40ms));
  }
  .cascade ::slotted(:nth-child(2)) { --i: 1; }
  .cascade ::slotted(:nth-child(3)) { --i: 2; }
  .cascade ::slotted(:nth-child(4)) { --i: 3; }
  .cascade ::slotted(:nth-child(n + 5)) { --i: 4; }
`;

/** Modal surfaces: a native <dialog> with a veil. The veil is the brand's darkest tone, printed with its page
 *  pattern (dots, scan lines, a time grid). Opening and closing are transitions, so either can interrupt the other. */
export const modalStyles = css`
  :host { display: contents; }
  dialog {
    position: fixed; padding: 0; margin: auto; max-width: none; max-height: none; overflow: visible; overscroll-behavior: contain;
    font: var(--vg-text-md) / var(--vg-leading) var(--vg-font-sans);
    opacity: 0;
    transition: opacity var(--vg-dur-2) var(--slide, ease-out), translate var(--vg-dur-2) var(--slide, ease-out), transform var(--vg-dur-2) var(--slide, ease-out),
      overlay var(--vg-dur-2) allow-discrete, display var(--vg-dur-2) allow-discrete;
  }
  dialog[open] {
    opacity: 1;
    transition: opacity var(--vg-dur-2) var(--slide, ease-out), translate var(--vg-dur-2) var(--slide, ease-out),
      transform var(--vg-spring-gentle-dur, var(--vg-dur-3)) var(--vg-spring-gentle, var(--vg-ease-out)),
      overlay var(--vg-dur-2) allow-discrete, display var(--vg-dur-2) allow-discrete;
  }
  @starting-style { dialog[open] { opacity: 0; } }
  dialog::backdrop {
    opacity: 0;
    background: var(--vg-page-image, none), var(--vg-scrim, light-dark(color-mix(in srgb, var(--vg-fg) 46%, transparent), color-mix(in srgb, var(--vg-bg) 76%, transparent)));
    transition: opacity var(--vg-dur-2) var(--slide, ease-out), overlay var(--vg-dur-2) allow-discrete, display var(--vg-dur-2) allow-discrete;
  }
  dialog[open]::backdrop { opacity: 1; }
  @starting-style { dialog[open]::backdrop { opacity: 0; } }
`;
