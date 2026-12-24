// <vg-diff> — two texts, what changed between them, and a decision per change.
// Unified or side by side, by line or by word, monospace for code or proportional for prose.
// Added and removed lines carry a sign and a spoken label, never colour alone.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { diffLines, diffWords, buildBlocks, resolveBlocks, diffStats, summarize, isWord } from './diff.js';
import { cicon, changeStyles, isTyping, plural, marks } from './_util.js';

const SIGN = { ins: '+', del: '−', eq: '' };
const WORD_LABEL = { ins: 'added', del: 'removed', eq: '' };

/** Line up removed and added lines of one change run, and find the words that differ inside a pair. */
function align(rows, words) {
  const out = [];
  for (let i = 0; i < rows.length;) {
    if (rows[i].op === 'eq') { out.push({ left: rows[i], right: rows[i], eq: true }); i++; continue; }
    const dels = [], inss = [];
    while (i < rows.length && rows[i].op === 'del') dels.push(rows[i++]);
    while (i < rows.length && rows[i].op === 'ins') inss.push(rows[i++]);
    for (let j = 0; j < Math.max(dels.length, inss.length); j++) {
      const left = dels[j] || null, right = inss[j] || null;
      let w = null;
      if (words && left && right) {
        const ops = diffWords(left.text, right.text);
        const total = ops.reduce((s, o) => s + (isWord(o.text) ? o.text.length : 0), 0);
        const shared = ops.reduce((s, o) => s + (o.op === 'eq' && isWord(o.text) ? o.text.length * 2 : 0), 0);
        if (total && shared / total >= 0.35) w = ops;
      }
      out.push({ left, right, words: w });
    }
  }
  return out;
}

export class VgDiff extends VgElement {
  static props = {
    /** The text as it was */
    before: String,
    /** The text as proposed or as it is now */
    after: String,
    /** unified | split (side by side). Falls back to unified when the component is narrow. */
    mode: { type: String, default: 'unified', reflect: true },
    /** line: whole lines only. word: also mark the words that changed inside a rewritten line. */
    granularity: { type: String, default: 'word' },
    /** Proportional type and one merged row per rewritten paragraph, for prose. Off: monospace, for code and data. */
    prose: { type: Boolean, default: false, reflect: true },
    /** Unchanged lines shown around each change. Default: 3 for code, 0 for prose (each changed paragraph is its own change). */
    context: { type: Number, default: -1 },
    /** No Accept / Reject: the diff only shows (comparing two saved versions) */
    readonly: { type: Boolean, default: false },
    /** Column names for the two sides */
    beforeLabel: { type: String, default: 'Before' },
    afterLabel: { type: String, default: 'After' },
    /** Rows shown per change before "Show more" */
    maxRows: { type: Number, default: 400 },
  };

  static styles = [changeStyles, css`
    :host { display: block; container-type: inline-size; }
    .diff { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: hidden; }
    .bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-5);
      padding: var(--vg-s-4) var(--vg-s-5); border-bottom: var(--vg-border);
    }
    .sum { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .sum strong { font-weight: 600; color: var(--vg-fg); }
    .legend { display: inline-flex; gap: var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .legend b { font: 600 var(--vg-text-xs) var(--vg-font-mono); margin-right: var(--vg-s-2); }
    .legend .a b { color: var(--vg-ok); } .legend .r b { color: var(--vg-fail); }
    .seg { display: inline-flex; border: var(--vg-border-w) var(--vg-border-style) var(--vg-line-strong); border-radius: var(--vg-radius); overflow: hidden; }
    .seg button {
      display: inline-flex; align-items: center; gap: var(--vg-s-2); height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4);
      border: 0; background: var(--vg-surface); color: var(--vg-fg-2); font-size: var(--vg-text-xs); font-weight: 550; cursor: pointer;
    }
    .seg button + button { border-left: var(--vg-border-w) var(--vg-border-style) var(--vg-line-strong); }
    .seg button[aria-checked="true"] { background: var(--vg-surface-2); color: var(--vg-fg); }
    .seg button:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .bulk { display: flex; gap: var(--vg-s-3); margin-left: auto; }

    .hunk { border-bottom: var(--vg-border); scroll-margin: var(--vg-s-6); }
    .hunk:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .hh {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-4);
      padding: var(--vg-s-2) var(--vg-s-5) var(--vg-s-2) var(--vg-s-3); background: var(--vg-surface-2);
      font-size: var(--vg-text-xs); color: var(--vg-fg-2); min-height: 34px;
    }
    .hh .name { font-weight: 600; color: var(--vg-fg); }
    .hh .count { font-family: var(--vg-font-mono); }
    .hh .count .a { color: var(--vg-ok); } .hh .count .r { color: var(--vg-fail); }
    .hh .act { display: flex; align-items: center; gap: var(--vg-s-3); margin-left: auto; }
    .verdict { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 600; }
    .hunk[data-state="accepted"] .verdict { color: var(--vg-ok); }
    .hunk[data-state="rejected"] .verdict { color: var(--vg-fg-2); }
    .hunk[data-state="rejected"] table { opacity: 1; }
    .hunk[data-state="rejected"] td.t { color: var(--vg-fg-3); }

    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    col.cn { width: 46px; } col.cs { width: 22px; }
    tr.blank td { height: var(--vg-s-3); padding: 0; }
    td { vertical-align: top; padding: 0; }
    td.n {
      padding: 0 var(--vg-s-3); text-align: right; color: var(--vg-fg-3); user-select: none;
      font: var(--vg-text-2xs) / calc(var(--vg-text-sm) * var(--vg-leading) + 2px) var(--vg-font-mono); font-variant-numeric: tabular-nums;
    }
    td.s {
      text-align: center; user-select: none; font: 600 var(--vg-text-sm) / calc(var(--vg-text-sm) * var(--vg-leading) + 2px) var(--vg-font-mono);
    }
    td.t {
      padding: 1px var(--vg-s-5) 1px var(--vg-s-2); white-space: pre-wrap; overflow-wrap: anywhere;
      font: var(--vg-text-sm) / var(--vg-leading) var(--vg-font-mono); tab-size: 2;
    }
    :host([prose]) td.t { font: var(--vg-text-md) / var(--vg-leading) var(--vg-canvas-doc-font, var(--vg-font-sans)); padding-top: var(--vg-s-2); padding-bottom: var(--vg-s-2); }
    :host([prose]) td.n, :host([prose]) td.s { padding-top: var(--vg-s-2); line-height: calc(var(--vg-text-md) * var(--vg-leading)); }
    tr[data-op="ins"] > td, td[data-op="ins"] { background: var(--vg-ok-soft); }
    tr[data-op="del"] > td, td[data-op="del"] { background: var(--vg-fail-soft); }
    tr[data-op="ins"] td.s, td.s[data-op="ins"] { color: var(--vg-ok); }
    tr[data-op="del"] td.s, td.s[data-op="del"] { color: var(--vg-fail); }
    td[data-op="none"] { background: var(--vg-surface-2); }
    td.mid { border-left: var(--vg-border); }
    /* Words changed inside a line: a second, stronger mark on top of the line's tint */
    td.t ins { background: color-mix(in srgb, var(--vg-ok) 26%, transparent); box-shadow: none; font-weight: 550; }
    td.t del { background: color-mix(in srgb, var(--vg-fail) 22%, transparent); color: inherit; }
    tr[data-op="mix"] td.t ins { box-shadow: inset 0 -2px 0 var(--vg-ok); }
    tr[data-op="mix"] td.s { color: var(--vg-warn); }
    .cols td { padding: var(--vg-s-2) var(--vg-s-5); border-bottom: var(--vg-border); }
    .cols td.mid { border-left: var(--vg-border); }

    .gap { display: flex; border-bottom: var(--vg-border); background: var(--vg-surface); }
    .gap button {
      flex: 1; display: flex; align-items: center; gap: var(--vg-s-3); min-height: 28px; padding: 0 var(--vg-s-5);
      border: 0; background: transparent; color: var(--vg-fg-3); font-size: var(--vg-text-xs); cursor: pointer; text-align: left;
    }
    .gap button:hover { color: var(--vg-fg); background: var(--vg-surface-2); }
    .gap button:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .more { padding: var(--vg-s-3) var(--vg-s-5); }
    .none { padding: var(--vg-s-6) var(--vg-s-5); color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .keys {
      display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-3) var(--vg-s-5);
      font-size: var(--vg-text-2xs); color: var(--vg-fg-3);
    }
    .body > :last-child { border-bottom: 0; }
    .body + .keys { border-top: var(--vg-border); }
    @container (max-width: 560px) {
      .seg, .legend { display: none; }
      col.cn { width: 34px; }
      td.n { padding: 0 var(--vg-s-2); }
      td.t { padding-right: var(--vg-s-4); }
      .bulk { margin-left: 0; }
    }
  `];

  constructor() {
    super();
    this._decisions = new Map();
    this._openGaps = new Set();
    this._closed = new Set();
    this._full = new Set();
    this._active = 0;
    this._narrow = false;
  }

  connected() {
    this._ro = new ResizeObserver(([entry]) => {
      const narrow = entry.contentRect.width < 560;
      if (narrow !== this._narrow) { this._narrow = narrow; this.requestUpdate(); }
    });
    this._ro.observe(this);
  }
  disconnected() { this._ro?.disconnect(); }

  changed(name) {
    if (name === 'before' || name === 'after' || name === 'context' || name === 'prose') {
      this._blocks = null;
      this._decisions = new Map();
      this._openGaps = new Set(); this._closed = new Set(); this._full = new Set();
      this._active = 0;
    }
  }

  get blocks() {
    if (!this._blocks) {
      this._blocks = buildBlocks(diffLines(this.before, this.after), this.ctx);
      this._stats = diffStats(this.before, this.after, { context: this.ctx });
    }
    return this._blocks;
  }
  get ctx() { return this.context >= 0 ? this.context : this.prose ? 0 : 3; }
  get hunks() { return this.blocks.filter((b) => b.type === 'hunk'); }

  /** The text that results from the decisions so far: accepted changes applied, the rest as before. */
  get value() {
    return resolveBlocks(this.blocks, this.hunks.filter((h) => this._decisions.get(h.id) === 'accepted').map((h) => h.id));
  }
  /** { h0: 'accepted' | 'rejected' } */
  get decisions() { return Object.fromEntries(this._decisions); }

  /* ---------- render ---------- */

  render() {
    const blocks = this.blocks, hunks = this.hunks;
    const split = this.mode === 'split' && !this._narrow;
    const pending = hunks.filter((h) => !this._decisions.has(h.id)).length;
    const summary = summarize(this._stats, this.prose || this.granularity === 'word' ? 'word' : 'line');
    const nothing = !this.before && !this.after;
    const [head, tail] = nothing ? ['No texts'] : summary.includes(': ') ? summary.split(': ') : [summary, ''];
    return html`
      <section class="diff" aria-label="Changes. ${summary}">
        <header class="bar">
          <p class="sum"><strong>${head}</strong>${tail ? html`: ${tail}` : ''}</p>
          ${hunks.length ? html`<span class="legend" aria-hidden="true"><span class="a"><b>+</b>added</span><span class="r"><b>−</b>removed</span></span>` : ''}
          ${hunks.length ? html`
            <div class="seg" role="radiogroup" aria-label="Layout" data-keydown="onDiffModeKey">
              <button role="radio" aria-checked="${split ? 'false' : 'true'}" tabindex="${split ? -1 : 0}" data-mode="unified" data-click="onDiffMode">${cicon('unified', 14)} Unified</button>
              <button role="radio" aria-checked="${split ? 'true' : 'false'}" tabindex="${split ? 0 : -1}" data-mode="split" data-click="onDiffMode">${cicon('split', 14)} Side by side</button>
            </div>` : ''}
          ${hunks.length > 1 && !this.readonly && pending ? html`
            <div class="bulk">
              <button class="btn btn-sm" data-click="onDiffRejectAll">Reject ${pending === hunks.length ? 'all' : `remaining ${pending}`}</button>
              <button class="btn btn-sm btn-primary" data-click="onDiffAcceptAll">${cicon('check', 14)} Accept ${pending === hunks.length ? `all ${pending}` : `remaining ${pending}`}</button>
            </div>` : ''}
        </header>
        <div class="body" data-keydown="onDiffKey">
          ${hunks.length ? blocks.map((b) => (b.type === 'gap' ? this.renderGap(b, split) : this.renderHunk(b, split, hunks.length)))
            : html`<p class="none">${nothing ? 'Nothing to compare yet.' : 'The two texts are identical.'}</p>`}
        </div>
        ${hunks.length ? html`
          <p class="keys">
            <span><span class="kbd">n</span> <span class="kbd">p</span> next / previous change</span>
            ${this.readonly ? '' : html`<span><span class="kbd">a</span> accept</span><span><span class="kbd">r</span> reject</span><span><span class="kbd">u</span> undo a decision</span>`}
          </p>` : ''}
      </section>
    `;
  }

  renderGap(gap, split) {
    const open = this._openGaps.has(gap.id);
    const real = this.prose ? gap.rows.filter((r) => r.text.trim()).length : gap.rows.length;
    if (!real) return '';   // only the blank lines between paragraphs: nothing to show or to open
    const label = plural(real, this.prose ? 'unchanged paragraph' : 'unchanged line');
    return html`
      <div class="gapwrap" data-key="${gap.id}">
        <div class="gap">
          <button data-click="onDiffGap" data-gap="${gap.id}" aria-expanded="${open ? 'true' : 'false'}">
            ${cicon(open ? 'chevron-down' : 'chevron-right', 12)} ${open ? `Hide ${label}` : `Show ${label}`}
          </button>
        </div>
        ${open ? html`<table>${this.cols(split)}<tbody>${this.renderRows(gap.rows, split)}</tbody></table>` : ''}
      </div>
    `;
  }

  renderHunk(h, split, total) {
    const state = this._decisions.get(h.id) || 'pending';
    const closed = this._closed.has(h.id);
    const active = h.index === this._active;
    const from = h.newLines ? h.newStart : h.oldStart, len = Math.max(h.newLines, h.oldLines, 1);
    const lines = len > 1 ? `lines ${from}–${from + len - 1}` : `line ${from}`;
    const what = [h.added ? `${h.added} added` : '', h.removed ? `${h.removed} removed` : ''].filter(Boolean).join(', ');
    const rows = this._full.has(h.id) ? h.rows : h.rows.slice(0, this.maxRows);
    return html`
      <section class="hunk" data-key="${h.id}" data-hunk="${h.id}" data-state="${state}" tabindex="${active ? 0 : -1}"
        aria-label="Change ${h.index + 1} of ${total}, ${lines}, ${what}${state === 'pending' ? '' : `, ${state}`}">
        <div class="hh">
          <button class="btn btn-ghost btn-sm btn-icon" data-click="onDiffCollapse" data-id="${h.id}" aria-expanded="${closed ? 'false' : 'true'}"
            aria-label="${closed ? 'Show' : 'Hide'} change ${h.index + 1}">${cicon(closed ? 'chevron-right' : 'chevron-down', 14)}</button>
          <span class="name">Change ${h.index + 1} of ${total}</span>
          <span class="mono">${lines}</span>
          <span class="count">${h.added ? html`<span class="a">+${h.added}</span> ` : ''}${h.removed ? html`<span class="r">−${h.removed}</span>` : ''}</span>
          <span class="act">
            ${state !== 'pending' ? html`
              <span class="verdict">${cicon(state === 'accepted' ? 'check' : 'x', 14)} ${state === 'accepted' ? 'Accepted' : 'Rejected'}</span>
              ${this.readonly ? '' : html`<button class="btn btn-ghost btn-sm" data-click="onDiffReopen" data-id="${h.id}" aria-label="Undo decision on change ${h.index + 1}">${cicon('undo', 14)} Undo</button>`}`
            : this.readonly ? '' : html`
              <button class="btn btn-sm" data-click="onDiffReject" data-id="${h.id}" aria-label="Reject change ${h.index + 1}">Reject</button>
              <button class="btn btn-sm" data-click="onDiffAccept" data-id="${h.id}" aria-label="Accept change ${h.index + 1}">${cicon('check', 14)} Accept</button>`}
          </span>
        </div>
        ${closed ? '' : html`
          <table>
            ${this.cols(split)}
            <thead class="sr-only"><tr>${split
              ? html`<th>Line</th><th>Change</th><th>${this.beforeLabel}</th><th>Line</th><th>Change</th><th>${this.afterLabel}</th>`
              : html`${this._narrow ? '' : html`<th>Old line</th>`}<th>New line</th><th>Change</th><th>Text</th>`}</tr></thead>
            <tbody>${this.renderRows(rows, split)}</tbody>
          </table>
          ${rows.length < h.rows.length ? html`<div class="more"><button class="btn btn-sm" data-click="onDiffShowAll" data-id="${h.id}">Show ${plural(h.rows.length - rows.length, 'more line')}</button></div>` : ''}`}
      </section>
    `;
  }

  words(ops, side) { return marks(ops, side); }

  cols(split) {
    return split
      ? html`<colgroup><col class="cn"><col class="cs"><col><col class="cn"><col class="cs"><col></colgroup>`
      : html`<colgroup>${this._narrow ? '' : html`<col class="cn">`}<col class="cn"><col class="cs"><col></colgroup>`;
  }

  sign(op) {
    return html`<td class="s" data-op="${op}">${SIGN[op]}${op === 'eq' ? '' : html`<span class="sr-only">${WORD_LABEL[op]}</span>`}</td>`;
  }

  renderRows(rows, split) {
    const aligned = align(rows, this.granularity !== 'line');
    if (split) {
      return aligned.map(({ left, right, words, eq }) => html`
        <tr>
          <td class="n" data-op="${left ? (eq ? 'eq' : 'del') : 'none'}">${left?.oldNo ?? ''}</td>
          ${left ? this.sign(eq ? 'eq' : 'del') : html`<td class="s" data-op="none"></td>`}
          <td class="t" data-op="${left ? (eq ? 'eq' : 'del') : 'none'}">${left ? (words ? this.words(words, 'del') : left.text) : ''}</td>
          <td class="n mid" data-op="${right ? (eq ? 'eq' : 'ins') : 'none'}">${right?.newNo ?? ''}</td>
          ${right ? this.sign(eq ? 'eq' : 'ins') : html`<td class="s" data-op="none"></td>`}
          <td class="t" data-op="${right ? (eq ? 'eq' : 'ins') : 'none'}">${right ? (words ? this.words(words, 'ins') : right.text) : ''}</td>
        </tr>`);
    }
    const one = this._narrow;   // narrow: one number column (the new line, or the old one for a removed line)
    const line = (row, op, content) => (this.prose && op === 'eq' && !row.text.trim()
      ? html`<tr class="blank"><td colspan="${one ? 3 : 4}"></td></tr>`
      : html`
      <tr data-op="${op}">
        ${one ? html`<td class="n">${row.newNo ?? row.oldNo ?? ''}</td>` : html`<td class="n old">${row.oldNo ?? ''}</td><td class="n">${row.newNo ?? ''}</td>`}${this.sign(op)}
        <td class="t">${content ?? row.text}</td>
      </tr>`);
    const out = [];
    // Removed lines of a run first, then the added ones, as in any unified diff.
    let dels = [], inss = [];
    const flush = () => { out.push(...dels, ...inss); dels = []; inss = []; };
    for (const { left, right, words, eq } of aligned) {
      if (eq) { flush(); out.push(line(left, 'eq')); continue; }
      if (words && this.prose) {
        // Prose: one row per rewritten paragraph, the changed words marked in place.
        flush();
        out.push(html`
          <tr data-op="mix">
            ${one ? '' : html`<td class="n old">${left.oldNo}</td>`}<td class="n">${right.newNo}</td>
            <td class="s">±<span class="sr-only">rewritten</span></td>
            <td class="t">${marks(words)}</td>
          </tr>`);
        continue;
      }
      if (left) dels.push(line(left, 'del', words ? this.words(words, 'del') : null));
      if (right) inss.push(line(right, 'ins', words ? this.words(words, 'ins') : null));
    }
    flush();
    return out;
  }

  /* ---------- behaviour ---------- */

  onDiffMode(_e, el) { this.mode = el.dataset.mode; }
  onDiffModeKey(e) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    this.mode = this.mode === 'split' ? 'unified' : 'split';
    queueMicrotask(() => this.$('.seg [aria-checked="true"]')?.focus());
  }

  onDiffGap(_e, el) {
    const id = el.dataset.gap;
    this._openGaps.has(id) ? this._openGaps.delete(id) : this._openGaps.add(id);
    this.requestUpdate();
  }
  onDiffCollapse(_e, el) {
    const id = el.dataset.id;
    this._closed.has(id) ? this._closed.delete(id) : this._closed.add(id);
    this.requestUpdate();
  }
  onDiffShowAll(_e, el) { this._full.add(el.dataset.id); this.requestUpdate(); }

  onDiffAccept(_e, el) { this.decide([el.dataset.id], 'accepted'); }
  onDiffReject(_e, el) { this.decide([el.dataset.id], 'rejected'); }
  onDiffReopen(_e, el) { this.decide([el.dataset.id], 'pending'); }
  onDiffAcceptAll() { this.decide(this.hunks.filter((h) => !this._decisions.has(h.id)).map((h) => h.id), 'accepted', true); }
  onDiffRejectAll() { this.decide(this.hunks.filter((h) => !this._decisions.has(h.id)).map((h) => h.id), 'rejected', true); }

  /** Accept, reject or reopen changes by id. The host may refuse by cancelling vg-diff-accept / vg-diff-reject. */
  decide(ids, state, all = false) {
    if (this.readonly || !ids.length) return false;
    const hunks = this.hunks.filter((h) => ids.includes(h.id));
    const detail = {
      hunks: hunks.map((h) => h.id), all,
      changes: hunks.map((h) => ({
        id: h.id, index: h.index, oldStart: h.oldStart, newStart: h.newStart,
        before: h.rows.filter((r) => r.op !== 'ins').map((r) => r.text).join('\n'),
        after: h.rows.filter((r) => r.op !== 'del').map((r) => r.text).join('\n'),
      })),
    };
    if (state !== 'pending' && !this.emit(state === 'accepted' ? 'vg-diff-accept' : 'vg-diff-reject', detail, { cancelable: true })) return false;
    for (const id of detail.hunks) state === 'pending' ? this._decisions.delete(id) : this._decisions.set(id, state);
    const left = this.hunks.filter((h) => !this._decisions.has(h.id));
    this.emit('vg-diff-change', { text: this.value, decisions: this.decisions, pending: left.length });
    const n = detail.hunks.length;
    announce(state === 'pending' ? 'Decision undone' : `${state === 'accepted' ? 'Accepted' : 'Rejected'} ${n === 1 ? `change ${hunks[0].index + 1}` : plural(n, 'change')}. ${left.length ? `${left.length} left` : 'All changes decided'}`);
    // Keyboard flow: after a single decision, go on to the next undecided change.
    if (n === 1 && state !== 'pending' && left.length) {
      const next = left.find((h) => h.index > hunks[0].index) || left[0];
      const inside = this.shadowRoot.activeElement;
      this._active = next.index;
      this.requestUpdate();
      if (inside) queueMicrotask(() => this.focusHunk(next.index));
    } else {
      const keep = this.shadowRoot.activeElement ? hunks[0].index : null;
      this.requestUpdate();
      if (keep != null) queueMicrotask(() => { if (!this.shadowRoot.activeElement) this.focusHunk(keep); });
    }
    return true;
  }

  focusHunk(i) {
    const hunks = this.hunks;
    if (!hunks.length) return;
    this._active = Math.min(hunks.length - 1, Math.max(0, i));
    this.update();
    const el = this.$(`.hunk[data-hunk="${hunks[this._active].id}"]`);
    el?.focus();
    el?.scrollIntoView?.({ block: 'nearest' });
  }

  onDiffKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e)) return;
    const onHunk = e.target.classList?.contains('hunk');
    const here = e.target.closest?.('.hunk');
    const index = here ? this.hunks.findIndex((h) => h.id === here.dataset.hunk) : this._active;
    const k = e.key;
    if (k === 'n' || k === 'j' || (k === 'ArrowDown' && onHunk)) { e.preventDefault(); this.focusHunk(here ? index + 1 : index); }
    else if (k === 'p' || k === 'k' || (k === 'ArrowUp' && onHunk)) { e.preventDefault(); this.focusHunk(index - 1); }
    else if (here && !this.readonly && (k === 'a' || k === 'r' || k === 'u')) {
      const id = here.dataset.hunk, decided = this._decisions.has(id);
      if (k === 'u' ? decided : !decided) {
        e.preventDefault();
        this.decide([id], k === 'a' ? 'accepted' : k === 'r' ? 'rejected' : 'pending');
      }
    }
  }
}

define('vg-diff', VgDiff);
