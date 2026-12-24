// <vg-skeleton> — a placeholder shaped like the content it replaces, so nothing jumps when the
// content arrives. Hidden from assistive tech: the container (<vg-async>) says "Loading…" once.
import { VgElement, define, html, css } from '../core/element.js';

// Ragged right edge for text lines, so a block reads as a paragraph and not a barcode.
const RAG = [100, 94, 98, 88, 96, 91];
// Cell fill inside table columns, varied per row so rows don't look stamped.
const CELL = [72, 54, 86, 62, 78, 48, 90, 66];

export class VgSkeleton extends VgElement {
  static props = {
    /** line | text | row | table | box | circle. Ignored when the `shape` slot is filled. */
    variant: { type: String, default: 'line', reflect: true },
    /** text: number of lines (the last one is short) */
    lines: { type: Number, default: 3 },
    /** row, table: number of rows */
    rows: { type: Number, default: 3 },
    /** table: the grid tracks of the real table, e.g. "2fr 1fr 96px", so columns line up */
    columns: { type: String, default: '2fr 1fr 1fr' },
    /** row, table: height of one row in px, matching the real row */
    rowHeight: { type: Number, default: 48 },
    /** line, box, circle: CSS width (default 100%; circle: diameter) */
    width: String,
    /** box: CSS height */
    height: String,
    /** row: hide the avatar circle */
    noAvatar: Boolean,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    :host([variant="line"]), :host([variant="box"]), :host([variant="circle"]) { container-type: normal; }
    .bone {
      display: block; position: relative; overflow: hidden;
      background: var(--vg-line); border-radius: var(--vg-radius-sm);
    }
    /* One soft band crossing each bone. transform only. */
    .bone::after {
      content: ""; position: absolute; inset: 0; transform: translateX(-100%);
      background: linear-gradient(90deg, transparent, var(--vg-surface-2), transparent);
      animation: sweep calc(var(--vg-dur-3) * 5) var(--vg-ease-in-out) infinite;
    }
    @keyframes sweep { 55%, 100% { transform: translateX(100%); } }
    @media (prefers-reduced-motion: reduce) { .bone::after { display: none; } }

    /* A line of text: the bone is the x-height, the box is the line height. */
    .ln { display: flex; align-items: center; height: calc(1em * var(--vg-leading)); }
    .ln .bone { height: 0.62em; width: 100%; }
    .text { display: grid; }
    .circle { border-radius: var(--vg-radius-pill); flex: none; }

    .rows { display: grid; }
    .r { display: flex; align-items: center; gap: var(--vg-s-5); padding: 0 var(--vg-skeleton-pad, var(--vg-s-5)); border-bottom: var(--vg-border); }
    .r:last-child { border-bottom: 0; }
    .r .stack { flex: 1 1 auto; min-width: 0; display: grid; gap: var(--vg-s-3); }
    .r .stack .bone { height: 9px; }
    .r .tail { width: 56px; height: 9px; flex: none; }

    .t { display: grid; align-items: center; gap: var(--vg-s-5); padding: 0 var(--vg-skeleton-pad, var(--vg-s-5)); border-bottom: var(--vg-border); }
    .t:last-child { border-bottom: 0; }
    .t .bone { height: 9px; }
    @container (max-width: 420px) {
      .t { grid-template-columns: 1fr auto !important; }
      .t .bone:nth-child(n + 3) { display: none; }
      .t .bone:nth-child(2) { width: 56px !important; }
    }
  `;

  connected() {
    this.setAttribute('aria-hidden', 'true');
  }

  render() {
    if (this.querySelector(':scope > [slot="shape"]')) return html`<slot name="shape"></slot>`;
    const n = (v, d) => Math.max(1, Math.min(200, Math.round(v) || d));
    switch (this.variant) {
      case 'text': {
        const count = n(this.lines, 3);
        return html`<div class="text">
          ${Array.from({ length: count }, (_, i) => {
            const w = count > 1 && i === count - 1 ? 58 : RAG[i % RAG.length];
            return html`<span class="ln"><span class="bone" style="width:${w}%"></span></span>`;
          })}
        </div>`;
      }
      case 'row':
        return html`<div class="rows">
          ${Array.from({ length: n(this.rows, 3) }, (_, i) => html`
            <div class="r" style="height:${this.rowHeight}px">
              ${this.noAvatar ? '' : html`<span class="bone circle" style="width:28px;height:28px"></span>`}
              <span class="stack">
                <span class="bone" style="width:${[38, 52, 30, 46][i % 4]}%"></span>
                <span class="bone" style="width:${[64, 48, 72, 56][i % 4]}%"></span>
              </span>
              <span class="bone tail"></span>
            </div>`)}
        </div>`;
      case 'table': {
        const tracks = (this.columns || '1fr').trim();
        const cols = tracks.split(/\s+(?![^(]*\))/).length;
        return html`<div class="rows">
          ${Array.from({ length: n(this.rows, 3) }, (_, r) => html`
            <div class="t" style="grid-template-columns:${tracks};height:${this.rowHeight}px">
              ${Array.from({ length: cols }, (_, c) => html`<span class="bone" style="width:${CELL[(r * 3 + c * 5) % CELL.length]}%"></span>`)}
            </div>`)}
        </div>`;
      }
      case 'box':
        return html`<span class="bone" style="width:${this.width || '100%'};height:${this.height || '64px'}"></span>`;
      case 'circle':
        return html`<span class="bone circle" style="width:${this.width || '32px'};height:${this.width || '32px'}"></span>`;
      default:
        return html`<span class="ln"><span class="bone" style="width:${this.width || '100%'}"></span></span>`;
    }
  }
}

define('vg-skeleton', VgSkeleton);
