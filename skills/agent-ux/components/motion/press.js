// Press and hover feedback for components: the same rules as `.vg-pressable` in motion.css,
// as a constructable stylesheet to add to a component's `static styles`.
//   static styles = [pressStyles, css`…`];   then   <button class="vg-pressable">
import { css } from '../core/element.js';

export const pressStyles = css`
  .vg-pressable {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      transform var(--vg-dur-1) var(--vg-ease-out),
      background-color var(--vg-dur-1) var(--vg-ease-out),
      border-color var(--vg-dur-1) var(--vg-ease-out);
  }
  .vg-pressable:active { transform: scale(var(--vg-press-scale, 0.97)); }
  .vg-pressable:disabled, .vg-pressable[aria-disabled="true"] { cursor: not-allowed; transform: none; }
  @media (hover: hover) and (pointer: fine) {
    .vg-pressable:hover:not(:disabled, [aria-disabled="true"]) { background-color: var(--vg-press-hover, var(--vg-surface-2)); }
  }
`;
