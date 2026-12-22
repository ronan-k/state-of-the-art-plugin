// <vg-chevron-steps> — where something stands, as a row of chevrons: done, now, to come. Moving on, the colour leaves one
// chevron by its point and enters the next. For what an agent is doing step by step, see vg-steps and vg-run-track.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { stepStates } from './_logic.js';
import { word } from './_words.js';

export class VgChevronSteps extends VgElement {
  static props = {
    /** What moves along: "Recipe card". Empty: "Progress", in the language of the page. */
    label: String,
    /** [{ id, label }] or plain strings */
    steps: Array,
    /** Id or position (from 0) of the step it is at; "done" when all are behind */
    current: { type: String, default: '0' },
    /** Steps already done can be gone back to */
    pickable: Boolean,
    /** { progress?: string, done?: string, current?: string, todo?: string, allDone?: string, at?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    ol { --p: 13px; display: flex; gap: 0; }
    li { flex: 1 1 0; min-width: 0; margin-left: calc(var(--p) * -1 + 4px); }
    li:first-child { margin-left: 0; }
    .s {
      --shape: polygon(0 0, calc(100% - var(--p)) 0, 100% 50%, calc(100% - var(--p)) 100%, 0 100%, var(--p) 50%);
      position: relative; isolation: isolate; display: flex; align-items: center; justify-content: center; gap: var(--vg-s-3); width: 100%; min-height: max(44px, calc(var(--vg-control-h) + 8px)); padding: var(--vg-s-3) calc(var(--p) + 4px) var(--vg-s-3) calc(var(--p) + 8px);
      border: 0; clip-path: var(--shape); background: var(--vg-line-strong); color: var(--vg-fg-2); font-size: var(--vg-text-sm); font-weight: 550; line-height: 1.15; text-align: center;
      transition: color var(--vg-dur-2) var(--vg-ease-out);
    }
    li:first-child .s { --shape: polygon(0 0, calc(100% - var(--p)) 0, 100% 50%, calc(100% - var(--p)) 100%, 0 100%); padding-left: var(--vg-s-5); }
    li:last-child .s { --shape: polygon(0 0, 100% 0, 100% 100%, 0 100%, var(--p) 50%); padding-right: var(--vg-s-5); }
    li:only-child .s { --shape: none; }
    /* The edge is the shape itself, a border's width larger than what fills it */
    .in { position: absolute; z-index: -1; inset: max(1px, var(--vg-border-w, 1px)); clip-path: var(--shape); background: var(--vg-surface); overflow: hidden; }
    .in i { position: absolute; inset: 0; transition: transform var(--vg-dur-3) var(--vg-ease-out); }
    .in .soft { background: var(--vg-ink-soft); transform: translateX(-101%); }
    .in .now { background: var(--vg-ink); transform: translateX(-101%); }
    [data-s="done"] .soft, [data-s="current"] .soft { transform: none; }
    [data-s="current"] .now { transform: none; }
    [data-s="done"] .now { transform: translateX(101%); }
    [data-s="done"] .s { color: var(--vg-fg); }
    [data-s="current"] .s { color: var(--vg-on-ink); font-weight: 700; }
    .s svg { color: var(--vg-ink); }
    .t { min-width: 0; overflow-wrap: anywhere; }
    .no { display: none; font-variant-numeric: tabular-nums; }
    button.s { cursor: pointer; font-family: inherit; }
    button.s:hover .t { text-decoration: underline; text-underline-offset: 3px; }
    button.s:focus-visible { box-shadow: none; }
    button.s:focus-visible .in { inset: 3px; }
    button.s:focus-visible { background: var(--vg-ink); }
    /* Phone: only the step it is at keeps its words */
    @container (max-width: 520px) {
      li { flex: 0 0 48px; }
      li[data-s="current"] { flex: 1 1 0; }
      li:not([data-s="current"]) .t { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      li[data-s="todo"] .no { display: inline; }
      .s, li:first-child .s, li:last-child .s { padding-inline: calc(var(--p) + 2px); }
      li:first-child .s { padding-left: 6px; }
      li:last-child .s { padding-right: 6px; }
    }
    ol[data-many] li { flex-basis: 40px; }
    @container (min-width: 521px) { ol[data-many] li { flex: 1 1 0; } }
  `;

  render() {
    const steps = stepStates(this.steps, this.current);
    return html`<ol aria-label="${this.label || word(this, 'progress')}" ${steps.length > 5 ? 'data-many' : ''}>${steps.map((s, i) => {
      const inner = html`<span class="in" aria-hidden="true"><i class="soft"></i><i class="now"></i></span>${s.state === 'done' ? icon('check', 14) : html`<span class="no" aria-hidden="true">${i + 1}</span>`}<span class="t">${s.label}<span class="sr-only">, ${word(this, s.state)}</span></span>`;
      return html`<li data-key="s-${s.id}" data-s="${s.state}" ${s.state === 'current' ? html`aria-current="step"` : ''}>${this.pickable && s.state === 'done' ? html`<button type="button" class="s" title="${s.label}" data-id="${s.id}" data-click="onPick">${inner}</button>` : html`<span class="s" title="${s.label}">${inner}</span>`}</li>`;
    })}</ol>`;
  }

  changed(name, value, old) {
    if (name !== 'current' || !this._connected || value === old) return;
    const at = stepStates(this.steps, value).find((s) => s.state === 'current');
    const label = this.label || word(this, 'progress');
    announce(at ? word(this, 'at', { label, step: at.label }) : word(this, 'allDone', { label }));
  }

  onPick(e, el) {
    if (this.emit('vg-step-pick', { id: el.dataset.id }, { cancelable: true })) this.current = el.dataset.id;
  }
}

define('vg-chevron-steps', VgChevronSteps);
