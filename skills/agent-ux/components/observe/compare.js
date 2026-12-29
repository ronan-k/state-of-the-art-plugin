// <vg-compare> — two outputs for the same case, side by side, with the words that differ marked on each
// side, and a verdict: A is better, B is better, or about the same. The verdict is a real radio group;
// 1, 2 and 3 choose while focus is inside the component, D switches the marking on and off.
import { define, html, css, nextId, announce } from '../core/element.js';
import { VgObserveElement, observeStyles } from './_base.js';
import { diffWords, diffStats, sides } from './diff.js';
import { plural } from './_util.js';

const VERDICTS = [
  { value: 'a', label: 'A is better', key: '1' },
  { value: 'b', label: 'B is better', key: '2' },
  { value: 'same', label: 'About the same', key: '3' },
];

export class VgCompare extends VgObserveElement {
  static props = {
    /** Id of the case, passed back with the verdict */
    caseId: String,
    /** Title of the case */
    caseTitle: String,
    /** What the agent was given */
    input: String,
    /** { label, text }: the first output (usually the baseline version) */
    a: Object,
    /** { label, text }: the second output */
    b: Object,
    /** a | b | same | '' */
    verdict: String,
    /** Hide the version labels so the judgement is not swayed by knowing which is newer */
    blind: Boolean,
    /** Mark the words that differ */
    highlight: { type: Boolean, default: true },
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .in { padding: var(--vg-s-5) var(--vg-s-6); border-bottom: var(--vg-border); }
    .in p { font-size: var(--vg-text-sm); margin-top: var(--vg-s-2); max-width: 90ch; }
    .cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .side { padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); min-width: 0; }
    .side + .side { border-left: var(--vg-border); }
    .side h4 { display: flex; align-items: center; gap: var(--vg-s-4); margin-bottom: var(--vg-s-4); font-size: var(--vg-text-sm); font-weight: 600; }
    .letter { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-radius-sm); font: 600 var(--vg-text-xs) / 1 var(--vg-font-mono); }
    .side[data-pick] .letter { background: var(--vg-ink); border-color: var(--vg-ink); color: var(--vg-on-ink); }
    .side h4 .v { font-weight: 400; color: var(--vg-fg-2); }
    .text { font-size: var(--vg-text-md); line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; max-width: 68ch; }
    /* A difference is not a verdict: marks are neutral (strike for "only in A", underline and weight for
       "only in B"). Green and red are left to the outcome of a grade. */
    .text del { text-decoration: line-through; text-decoration-thickness: 1.5px; text-decoration-color: var(--vg-fg-2); background: var(--vg-surface-2); color: var(--vg-fg-2); border-radius: var(--vg-radius-sm); padding: 1px 0; }
    .text ins { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; text-decoration-color: var(--vg-fg); background: var(--vg-surface-2); color: var(--vg-fg); border-radius: var(--vg-radius-sm); padding: 1px 0; font-weight: 650; }
    .stats { padding: var(--vg-s-4) var(--vg-s-6); border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-2); display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); align-items: center; }
    .check { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); cursor: pointer; min-height: 24px; }
    .check input { width: 14px; height: 14px; margin: 0; accent-color: var(--vg-ink); }
    fieldset { border: 0; margin: 0; padding: var(--vg-s-5) var(--vg-s-6); border-top: var(--vg-border); display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-5); background: var(--vg-surface-2); }
    legend { float: left; padding: 0; font-size: var(--vg-text-sm); font-weight: 600; margin-right: var(--vg-s-2); }
    .opts { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); }
    .opt { position: relative; display: inline-flex; align-items: center; gap: var(--vg-s-3); height: var(--vg-control-h); padding: 0 var(--vg-s-4) 0 var(--vg-s-5); border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-btn-radius, var(--vg-radius)); background: var(--vg-surface); font-size: var(--vg-text-sm); font-weight: 550; cursor: pointer; user-select: none; }
    .opt input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
    .opt:hover { background: var(--vg-surface-2); }
    .opt:has(input:checked) { background: var(--vg-ink); border-color: var(--vg-ink); color: var(--vg-on-ink); }
    .opt:has(input:focus-visible) { box-shadow: var(--vg-focus); }
    kbd { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 var(--vg-s-2); border: var(--vg-border-w, 1px) solid currentColor; border-radius: var(--vg-radius-sm); font: 600 var(--vg-text-2xs) / 1 var(--vg-font-mono); opacity: 0.75; }
    .keys { font-size: var(--vg-text-xs); color: var(--vg-fg-3); display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3); margin-left: auto; }
    .bounded { color: var(--vg-warn); }
    @container (max-width: 620px) {
      .cols { grid-template-columns: minmax(0, 1fr); }
      .side + .side { border-left: 0; border-top: var(--vg-border); }
      .keys { margin-left: 0; }
    }
    @container (max-width: 460px) {
      .head, .in, .side, .stats, fieldset { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .opts { width: 100%; }
      .opt { flex: 1 1 auto; justify-content: space-between; }
    }
  `];

  constructor() {
    super();
    this._name = nextId('verdict');
  }

  get diff() {
    const a = this.a?.text ?? '';
    const b = this.b?.text ?? '';
    if (!this._memo || this._memo.a !== a || this._memo.b !== b) {
      const d = diffWords(a, b, { maxCells: 600_000 });
      this._memo = { a, b, ...d, stats: diffStats(d.ops), sides: sides(d.ops) };
    }
    return this._memo;
  }

  side(letter, data, segs, tag) {
    const picked = this.verdict === letter.toLowerCase();
    const marked = this.highlight;
    return html`<article class="side" ${picked ? html`data-pick` : ''} aria-label="Output ${letter}${this.blind || !data?.label ? '' : `, ${data.label}`}">
      <h4><span class="letter" aria-hidden="true">${letter}</span>Output ${letter}${this.blind || !data?.label ? '' : html`<span class="v mono">${data.label}</span>`}</h4>
      <div class="text">${segs.map((s) => (!s.changed || !marked ? s.text : tag === 'del'
        ? html`<del><span class="sr-only">only in A: </span>${s.text}</del>`
        : html`<ins><span class="sr-only">only in B: </span>${s.text}</ins>`))}</div>
    </article>`;
  }

  render() {
    const hasA = !!this.a?.text;
    const hasB = !!this.b?.text;
    if (!hasA && !hasB) {
      return html`<section class="panel" aria-label="Compare two outputs"><header class="head"><h3 class="title">Compare two outputs</h3></header>
        <p class="empty"><strong>Nothing to compare yet</strong>Choose a case that two versions have both answered.</p></section>`;
    }
    const d = this.diff;
    const st = d.stats;
    return html`
      <section class="panel" aria-label="Compare two outputs" data-keydown="onCompareKeydown">
        <header class="head">
          <h3 class="title">${this.caseTitle || 'Compare two outputs'}</h3>
          ${this.blind ? html`<p class="sub">Version names are hidden until you have chosen.</p>` : this.a?.label && this.b?.label ? html`<p class="sub"><span class="mono">${this.a.label}</span> against <span class="mono">${this.b.label}</span></p>` : ''}
        </header>
        ${this.input ? html`<div class="in"><h4 class="caps">Input</h4><p>${this.input}</p></div>` : ''}
        <div class="cols">
          ${this.side('A', this.a, d.sides.a, 'del')}
          ${this.side('B', this.b, d.sides.b, 'ins')}
        </div>
        <div class="stats">
          <span role="status">${st.same
            ? 'The two outputs are word for word the same.'
            : html`Going from A to B: ${plural(st.removed, 'word')} removed, ${plural(st.added, 'word')} added.`}
            ${d.bounded ? html` <span class="bounded">These texts are too long and too different to compare word by word; the middle is marked as a whole.</span>` : ''}</span>
          <label class="check"><input type="checkbox" ${this.highlight ? 'checked' : ''} data-change="onCompareHighlight"> Mark the differences <kbd aria-hidden="true">D</kbd></label>
        </div>
        <fieldset>
          <legend>Which output is better?</legend>
          <div class="opts">
            ${VERDICTS.map((v) => html`<label class="opt"><input type="radio" name="${this._name}" value="${v.value}" ${this.verdict === v.value ? 'checked' : ''} data-change="onCompareVerdict"><span>${v.label}</span><kbd aria-hidden="true">${v.key}</kbd></label>`)}
          </div>
          <p class="keys">Keys: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> choose, <kbd>D</kbd> marks the differences</p>
        </fieldset>
      </section>
    `;
  }

  setVerdict(value) {
    if (!VERDICTS.some((v) => v.value === value)) return;
    this.verdict = value;
    const label = VERDICTS.find((v) => v.value === value).label;
    announce(`Verdict: ${label}${this.blind && this.a?.label ? `. A was ${this.a.label}, B was ${this.b?.label}` : ''}`);
    this.emit('vg-compare-verdict', { verdict: value, caseId: this.caseId, a: this.a?.label, b: this.b?.label });
  }

  onCompareVerdict(e, el) {
    if (el.checked) this.setVerdict(el.value);
  }
  onCompareHighlight(e, el) {
    this.highlight = el.checked;
  }
  onCompareKeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t.matches?.('input[type="text"], textarea, select')) return;
    const v = VERDICTS.find((x) => x.key === e.key);
    if (v) {
      e.preventDefault();
      this.setVerdict(v.value);
      this.update();
      this.$(`input[value="${v.value}"]`)?.focus();
    } else if (e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      this.highlight = !this.highlight;
      announce(this.highlight ? 'Differences marked' : 'Differences not marked');
    }
  }
}

define('vg-compare', VgCompare);
