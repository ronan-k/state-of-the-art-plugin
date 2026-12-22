// <vg-verdict> — one big figure and what to think of it: 62 €, within the budget.
// With a scale, the figure also shows where it falls between two bounds and against a limit.
// It plays once, in reading order: the figure lands, the line runs up to it, then the verdict is given.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { surfaceStyles } from './_styles.js';
import { onScale } from './_logic.js';

const TONE = { good: 'circle-check', watch: 'alert', bad: 'circle-x', neutral: 'info' };

export class VgVerdict extends VgElement {
  static props = {
    /** What is measured: "This week's groceries" */
    label: String,
    /** The figure, already formatted: "62 €", "4 min 12" */
    figure: String,
    /** The judgement, in words: "Within your budget" */
    verdict: String,
    /** good | watch | bad | neutral */
    tone: { type: String, default: 'neutral', reflect: true },
    /** What it is compared with: "8 € less than last week" */
    note: String,
    /** Scale: { value, min, max, limit, low, high, minLabel, maxLabel, limitLabel, rangeLabel }. low and high draw a likely range. */
    scale: Object,
    /** Heading level of the label */
    level: { type: Number, default: 3 },
  };

  static styles = [surfaceStyles, css`
    :host { display: block; container-type: inline-size; --tone: var(--vg-fg-2); --soft: var(--vg-surface-2); }
    :host([tone="good"]) { --tone: var(--vg-ok); --soft: var(--vg-ok-soft); }
    :host([tone="watch"]) { --tone: var(--vg-warn); --soft: var(--vg-warn-soft); }
    :host([tone="bad"]) { --tone: var(--vg-fail); --soft: var(--vg-fail-soft); }
    .frame { overflow: hidden; }
    .head .label { flex: 1; text-align: var(--vg-title-align, start); font-size: var(--vg-text-sm); font-weight: 600; font-family: inherit; }
    .in { display: grid; justify-items: var(--vg-title-align, start); gap: var(--vg-s-4); padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); }
    .fig {
      font: var(--vg-heading-weight, 650) min(calc(var(--vg-text-2xl) * 1.7), 17cqi) / 1 var(--vg-font-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; overflow-wrap: anywhere;
      transform-origin: var(--org, 0) 60%; animation: land var(--vg-spring-gentle-dur, var(--vg-dur-3)) var(--vg-spring-gentle, var(--vg-ease-out)) backwards;
    }
    @keyframes land { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * -1)); } }
    .v {
      display: inline-flex; align-items: center; gap: var(--vg-s-3); padding: var(--vg-s-2) var(--vg-s-4); color: var(--tone); background: var(--soft);
      border: var(--vg-tier-border-w, 0px) solid currentColor; border-radius: var(--vg-tier-radius, var(--vg-radius-sm)); font-weight: 650; line-height: var(--vg-leading-tight);
      animation: vg-rise var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)) calc(var(--vg-dur-3) + var(--vg-stagger-step, 40ms)) backwards;
    }
    .note { color: var(--vg-fg-2); font-size: var(--vg-text-sm); text-align: var(--vg-title-align, start); }
    .scale { width: 100%; padding: var(--vg-s-3) 0 0; }
    .line { position: relative; height: calc(8px + 2 * var(--vg-border-w, 1px)); }
    .gauge { height: 100%; }
    .fill { --gauge: var(--tone); animation: run var(--vg-dur-3) var(--vg-ease-in-out) backwards; }
    @keyframes run { from { transform: translateX(-100%); } }
    .range { position: absolute; top: calc(100% + 3px); height: 5px; border: 1.5px solid var(--vg-fg-2); border-top: 0; }
    .limit { position: absolute; top: -5px; bottom: -5px; width: 3px; margin-left: -1.5px; background: var(--vg-fg); outline: 1px solid var(--vg-surface); }
    .ends { display: flex; justify-content: space-between; gap: var(--vg-s-4); margin-top: calc(var(--vg-s-3) + 4px); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .ll { position: relative; height: calc(var(--vg-text-xs) * 1.6 + 4px); font-size: var(--vg-text-xs); font-weight: 600; }
    .ll span { position: absolute; white-space: nowrap; transform: translateX(calc(var(--p) * -1%)); left: calc(var(--p) * 1%); }
    ::slotted(*) { justify-self: stretch; }
  `];

  render() {
    const s = this.scale;
    const pos = (v) => onScale(v, s.min ?? 0, s.max);
    const level = Math.min(6, Math.max(1, this.level || 3));
    return html`
      <section class="frame">
        <div class="head"><div class="label" role="heading" aria-level="${level}">${this.label}</div></div>
        <div class="in">
          <p class="fig">${this.figure}</p>
          ${s ? html`<div class="scale" aria-hidden="true">
            ${s.limit != null && s.limitLabel ? html`<div class="ll" style="--p:${pos(s.limit)}"><span>${s.limitLabel}</span></div>` : ''}
            <div class="line">
              <div class="gauge"><div class="fill" style="--at:${pos(s.value) / 100}"></div></div>
              ${s.low != null && s.high != null ? html`<div class="range" style="left:${pos(s.low)}%;right:${100 - pos(s.high)}%"></div>` : ''}
              ${s.limit != null ? html`<div class="limit" style="left:${pos(s.limit)}%"></div>` : ''}
            </div>
            <div class="ends num"><span>${s.minLabel ?? ''}</span>${s.rangeLabel ? html`<span class="rl">${s.rangeLabel}</span>` : ''}<span>${s.maxLabel ?? ''}</span></div>
          </div>` : ''}
          ${this.verdict ? html`<p class="v">${icon(TONE[this.tone] || TONE.neutral, 16)}${this.verdict}</p>` : ''}
          ${this.note ? html`<p class="note">${this.note}</p>` : ''}
          ${s && (s.limitLabel || s.rangeLabel) ? html`<p class="sr-only">${[s.limitLabel, s.rangeLabel].filter(Boolean).join('. ')}</p>` : ''}
          <slot></slot>
        </div>
      </section>`;
  }
}

define('vg-verdict', VgVerdict);
