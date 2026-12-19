// <vg-eval-scorecard> — the result of an eval suite for one agent version: cases × graders as a matrix of
// pass and fail, the pass count of every grader, and what changed against a baseline version on the same
// cases. Every grade is a binary judgement with a written reason; there is no averaged score to hide behind.
import { define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, tipNode } from './_base.js';
import { scorecard, countOf, changeSummary, plural, pct } from './_util.js';

export class VgEvalScorecard extends VgObserveElement {
  static props = {
    /** { name, graders: [{ id, label, short? }], cases: [{ id, title, input }], results: { [version]: { [caseId]: { output, grades: { [graderId]: { pass, reason } } } } } } */
    suite: Object,
    /** The version being judged */
    version: String,
    /** The version it is compared with, on the same cases */
    baseline: String,
    /** Selected cell as "caseId:graderId" */
    cell: String,
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .sum { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1fr); gap: var(--vg-s-7); padding: var(--vg-s-5) var(--vg-s-6); border-bottom: var(--vg-border); }
    .big { font: 600 var(--vg-text-2xl) / 1.1 var(--vg-font-mono); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
    .big small { font: 500 var(--vg-text-md) / 1 var(--vg-font-sans); color: var(--vg-fg-2); letter-spacing: 0; margin-left: var(--vg-s-2); }
    .sum p { font-size: var(--vg-text-sm); color: var(--vg-fg-2); margin-top: var(--vg-s-2); }
    .sum h4 { display: flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-sm); font-weight: 600; margin-bottom: var(--vg-s-3); }
    .sum h4[data-k="regression"] svg { color: var(--vg-fail); }
    .sum h4[data-k="fix"] svg { color: var(--vg-ok); }
    .chg { display: grid; gap: var(--vg-s-1); }
    .chg button { display: block; width: 100%; text-align: left; padding: var(--vg-s-2) var(--vg-s-3); margin-left: calc(var(--vg-s-3) * -1); border: 0; background: none; border-radius: var(--vg-radius-sm); cursor: pointer; font-size: var(--vg-text-xs); line-height: var(--vg-leading-tight); color: var(--vg-fg); min-height: 24px; }
    .chg button:hover { background: var(--vg-surface-2); }
    .chg button b { font-weight: 600; font-variant-numeric: tabular-nums; }
    .chg button span { color: var(--vg-fg-2); }
    .none { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }

    .matrix { padding: var(--vg-s-4) var(--vg-s-6) var(--vg-s-5); overflow-x: auto; }
    table.mx { border-collapse: collapse; width: 100%; font-size: var(--vg-text-sm); font-variant-numeric: tabular-nums; }
    .mx thead th { font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3); padding: var(--vg-s-2) var(--vg-s-1) var(--vg-s-3); text-align: center; vertical-align: bottom; border-bottom: var(--vg-border-w, 1px) solid var(--vg-line-strong); }
    .mx thead th:first-child { text-align: left; }
    .mx tbody th { text-align: left; font-weight: 400; padding: 0 var(--vg-s-5) 0 0; max-width: 0; width: 46%; border-bottom: var(--vg-border); }
    .mx tbody th .ct { display: flex; gap: var(--vg-s-4); align-items: baseline; }
    .mx tbody th .no { font-family: var(--vg-font-mono); font-size: var(--vg-text-xs); color: var(--vg-fg-3); min-width: 2ch; text-align: right; }
    .mx tbody th .tt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mx tbody tr[data-fail] th .tt { font-weight: 550; }
    .mx td { padding: 2px; text-align: center; border-bottom: var(--vg-border); }
    .mx tbody tr:hover th, .mx tbody tr:hover td { background: var(--vg-surface-2); }
    .cellb { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 1px; width: 100%; min-width: 28px; max-width: 64px; height: 24px; border: 0; border-radius: var(--vg-radius-sm); background: none; cursor: pointer; font: 500 var(--vg-text-xs) / 1 var(--vg-font-mono); color: var(--vg-fg-3); }
    .cellb[data-v="fail"] { background: var(--vg-fail); color: var(--vg-surface); font-weight: 700; }
    .cellb[data-v="pass"] { color: var(--vg-ok); }
    .cellb[data-c="fix"] { background: var(--vg-ok-soft); font-weight: 700; }
    .cellb[data-c="regression"] { box-shadow: 0 0 0 2px var(--vg-surface), 0 0 0 4px var(--vg-fail); z-index: 1; }
    .cellb:hover { filter: brightness(0.94); }
    .cellb[data-v="pass"]:hover, .cellb[data-v="none"]:hover { background: var(--vg-ok-soft); filter: none; }
    .cellb[aria-pressed="true"] { outline: 2px solid var(--vg-fg); outline-offset: 1px; }
    .cellb:focus-visible { box-shadow: var(--vg-focus); z-index: 2; }
    .cellb svg { margin-right: -2px; }
    .mx tfoot td, .mx tfoot th { padding: var(--vg-s-3) var(--vg-s-1) 0; text-align: center; font-size: var(--vg-text-xs); border: 0; line-height: var(--vg-leading-tight); }
    .mx tfoot th { text-align: left; font-weight: 600; color: var(--vg-fg); padding-left: 0; }
    .mx tfoot tr.was td, .mx tfoot tr.was th { color: var(--vg-fg-3); font-weight: 400; padding-top: var(--vg-s-1); }
    .mx tfoot b { font-weight: 600; }
    .rate { display: block; height: 3px; margin: var(--vg-s-2) auto 0; max-width: 56px; background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); overflow: hidden; }
    .rate i { display: block; height: 100%; background: var(--vg-ok); }
    .keyline { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); padding: 0 var(--vg-s-6) var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .keyline span { display: inline-flex; align-items: center; gap: var(--vg-s-4); }
    .keyline .cellb { width: 28px; flex: none; cursor: default; pointer-events: none; }

    .dt { border-top: var(--vg-border); padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); display: grid; gap: var(--vg-s-5); }
    .dt header { display: flex; gap: var(--vg-s-4); align-items: flex-start; }
    .dt h4 { font-size: var(--vg-text-md); font-weight: 600; line-height: var(--vg-leading-tight); }
    .dt .verdicts { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-5); margin-top: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .dt h5 { margin: 0; }
    .dt .same { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .io { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--vg-s-6); }
    .io p, .why p { font-size: var(--vg-text-sm); margin-top: var(--vg-s-2); overflow-wrap: anywhere; }
    .why { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--vg-s-6); }
    .why > div { padding-left: var(--vg-s-5); border-left: 3px solid var(--vg-line-strong); }
    .why > div[data-v="fail"] { border-left-color: var(--vg-fail); }
    .why > div[data-v="pass"] { border-left-color: var(--vg-ok); }
    @container (max-width: 760px) {
      .sum { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .sum > :first-child { grid-column: 1 / -1; }
      .io, .why { grid-template-columns: minmax(0, 1fr); gap: var(--vg-s-5); }
    }
    @container (max-width: 520px) {
      .head, .sum, .dt { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .matrix, .keyline { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .sum { grid-template-columns: minmax(0, 1fr); gap: var(--vg-s-5); }
      .mx thead th:not(:first-child) span { writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; }
      .mx tbody th { width: 34%; padding-right: var(--vg-s-3); }
      .mx tbody th .ct { gap: var(--vg-s-3); }
      .mx tbody th .tt { font-size: var(--vg-text-xs); }
      .cellb svg { display: none; }
    }
  `];

  get card() {
    return scorecard(this.suite || {}, this.version, this.baseline);
  }

  render() {
    const suite = this.suite;
    if (!suite || !(suite.cases || []).length || !suite.results?.[this.version]) {
      return html`<section class="panel" aria-label="Eval scorecard"><header class="head"><h3 class="title">${suite?.name || 'Eval scorecard'}</h3></header>
        <p class="empty"><strong>No result for ${this.version || 'this version'} yet</strong>Run the suite against this version to see which cases pass.</p></section>`;
    }
    const c = this.card;
    const base = c.baseline;
    const [selCase, selGrader] = (this.cell || '').split(':');
    const hasSel = c.rows.some((r) => r.case.id === selCase) && c.graders.some((g) => g.id === selGrader);
    const focusKey = hasSel ? this.cell : `${c.rows[0].case.id}:${c.graders[0].id}`;
    const delta = base ? c.casesPassed - c.basePassed : 0;

    return html`
      <section class="panel" aria-label="Eval scorecard: ${suite.name || ''}">
        <header class="head">
          <h3 class="title">${suite.name || 'Eval suite'}</h3>
          <p class="sub"><span class="mono">${this.version}</span>${base ? html` against <span class="mono">${base}</span> on the same cases` : ''} · ${plural(c.rows.length, 'case')} · ${plural(c.graders.length, 'grader')}, each pass or fail</p>
        </header>

        <div class="sum">
          <div>
            <div class="big">${c.casesPassed}<small>of ${c.casesRun} cases pass every grader</small></div>
            ${base
              ? html`<p>${base} passed ${countOf(c.basePassed, c.baseRun)}: ${delta > 0 ? `${delta} more now` : delta < 0 ? `${-delta} fewer now` : 'the same number'}. <strong style="color:var(--vg-fg);font-weight:600">${changeSummary(c)}.</strong></p>`
              : html`<p>No baseline version to compare with.</p>`}
          </div>
          ${base ? this.changeList('regression', 'Regressions', c.regressions, `passed in ${base}, fails now`) : ''}
          ${base ? this.changeList('fix', 'Fixes', c.fixes, `failed in ${base}, passes now`) : ''}
        </div>

        <div class="matrix">
          <table class="mx" data-keydown="onEvalKeydown">
            <caption class="sr-only">Cases by graders. Arrow keys move between cells; Enter opens a grade.</caption>
            <thead><tr>
              <th scope="col">Case</th>
              ${c.graders.map((g) => html`<th scope="col" title="${g.label}"><span aria-hidden="true">${g.short || g.label}</span><span class="sr-only">${g.label}</span></th>`)}
            </tr></thead>
            <tbody>
              ${c.rows.map((row, ri) => html`<tr data-key="${row.case.id}" ${row.pass === false ? html`data-fail` : ''}>
                <th scope="row"><div class="ct"><span class="no">${ri + 1}</span><span class="tt" title="${row.case.title}">${row.case.title}</span></div></th>
                ${row.cells.map((cell, ci) => {
                  const key = `${cell.caseId}:${cell.graderId}`;
                  const v = cell.pass === null ? 'none' : cell.pass ? 'pass' : 'fail';
                  const g = c.graders[ci];
                  const change = cell.change === 'regression' ? `Regression: passed in ${base}.` : cell.change === 'fix' ? `Fix: failed in ${base}.` : '';
                  return html`<td><button class="cellb" data-v="${v}" data-c="${cell.change}" data-r="${ri}" data-col="${ci}" data-cell="${key}" data-click="onEvalCell" data-tip="${`Case ${ri + 1} · ${g.label}\n${v === 'none' ? 'Not run' : v === 'pass' ? 'Pass' : 'Fail'}${change ? ` · ${change}` : ''}\n${cell.reason}`}"
                    tabindex="${key === focusKey ? '0' : '-1'}" aria-pressed="${key === this.cell ? 'true' : 'false'}"
                    aria-label="Case ${ri + 1}, ${row.case.title}. ${g.label}: ${v === 'none' ? 'not run' : v}. ${change}">${cell.change === 'regression' ? icon('arrow-down', 10) : cell.change === 'fix' ? icon('arrow-up', 10) : ''}${v === 'none' ? '–' : v === 'pass' ? 'P' : 'F'}</button></td>`;
                })}
              </tr>`)}
            </tbody>
            <tfoot>
              <tr><th scope="row">Passed in ${this.version}</th>
                ${c.graders.map((g) => html`<td><b>${countOf(g.pass, g.total)}</b><span class="rate" aria-hidden="true"><i style="width:${pct(g.pass, g.total)}%"></i></span></td>`)}</tr>
              ${base ? html`<tr class="was"><th scope="row">Passed in ${base}</th>${c.graders.map((g) => html`<td>${countOf(g.basePass, g.baseTotal)}</td>`)}</tr>` : ''}
            </tfoot>
          </table>
        </div>
        <p class="keyline" aria-hidden="true">
          <span><span class="cellb" data-v="pass">P</span>Pass</span>
          <span><span class="cellb" data-v="fail">F</span>Fail</span>
          ${base ? html`<span><span class="cellb" data-v="fail" data-c="regression">${icon('arrow-down', 10)}F</span>Regression</span><span><span class="cellb" data-v="pass" data-c="fix">${icon('arrow-up', 10)}P</span>Fix</span>` : ''}
        </p>
        ${hasSel ? this.detail(c, selCase, selGrader) : ''}
      </section>
      ${tipNode()}
    `;
  }

  changeList(kind, title, list, phrase) {
    const numOf = (id) => (this.suite.cases || []).findIndex((x) => x.id === id) + 1;
    return html`<div>
      <h4 data-k="${kind}">${icon(kind === 'regression' ? 'arrow-down' : 'arrow-up', 14)} ${list.length} ${list.length === 1 ? title.replace(/s$/, '').replace(/Fixe$/, 'Fix') : title}</h4>
      ${list.length
        ? html`<div class="chg" role="list" aria-label="${title}: ${phrase}">
            ${list.map((x) => html`<div role="listitem"><button data-click="onEvalCell" data-cell="${x.caseId}:${x.graderId}"><b>Case ${numOf(x.caseId)}</b> · ${x.graderLabel}<br><span>${x.caseTitle}</span></button></div>`)}
          </div>`
        : html`<p class="none">None: nothing that ${phrase.replace(', ', ' and ')}.</p>`}
    </div>`;
  }

  payload(c, caseId, graderId) {
    const row = c.rows.find((r) => r.case.id === caseId);
    const cell = row?.cells.find((x) => x.graderId === graderId);
    if (!row || !cell) return null;
    const grader = c.graders.find((g) => g.id === graderId);
    const out = this.suite.results[this.version]?.[caseId]?.output ?? '';
    const baseOut = c.baseline ? this.suite.results[c.baseline]?.[caseId]?.output ?? '' : null;
    return {
      caseId, graderId, caseTitle: row.case.title, graderLabel: grader.label, input: row.case.input,
      version: this.version, pass: cell.pass, reason: cell.reason, output: out, change: cell.change,
      baseline: c.baseline ? { version: c.baseline, pass: cell.basePass, reason: cell.baseReason, output: baseOut } : null,
    };
  }

  detail(c, caseId, graderId) {
    const p = this.payload(c, caseId, graderId);
    const n = c.rows.findIndex((r) => r.case.id === caseId) + 1;
    const verdict = (pass) => (pass === null ? html`<span class="state" data-s="queued">${icon('minus', 14)} Not run</span>` : pass ? html`<span class="state" data-s="ok">${icon('circle-check', 14)} Pass</span>` : html`<span class="state" data-s="failed">${icon('circle-x', 14)} Fail</span>`);
    const differ = p.baseline && p.baseline.output !== p.output;
    return html`<div class="dt" role="region" aria-label="Grade details" data-key="dt">
      <header>
        <div class="grow">
          <p class="caps">Case ${n} · ${p.graderLabel}</p>
          <h4>${p.caseTitle}</h4>
          <div class="verdicts">
            <span>${this.version} ${verdict(p.pass)}</span>
            ${p.baseline ? html`<span>${p.baseline.version} ${verdict(p.baseline.pass)}</span>` : ''}
            ${p.change === 'regression' ? html`<span class="state" data-s="failed">${icon('arrow-down', 14)} Regression</span>` : p.change === 'fix' ? html`<span class="state" data-s="ok">${icon('arrow-up', 14)} Fix</span>` : ''}
          </div>
        </div>
        <button class="btn btn-ghost btn-sm btn-icon" data-click="onEvalClose" aria-label="Close grade details">${icon('x', 14)}</button>
      </header>
      <div class="io">
        <div><h5 class="caps">Input</h5><p>${p.input}</p></div>
        <div><h5 class="caps">Output of ${this.version}</h5><p>${p.output}</p></div>
      </div>
      <div class="why">
        <div data-v="${p.pass === null ? 'none' : p.pass ? 'pass' : 'fail'}"><h5 class="caps">Grader's reason, ${this.version}</h5><p>${p.reason || 'No reason recorded.'}</p></div>
        ${p.baseline && p.baseline.pass !== null ? html`<div data-v="${p.baseline.pass ? 'pass' : 'fail'}"><h5 class="caps">Grader's reason, ${p.baseline.version}</h5><p>${p.baseline.reason || 'No reason recorded.'}</p></div>` : ''}
      </div>
      ${p.baseline
        ? html`<div class="row"><button class="btn btn-sm" data-click="onEvalCompare" ${differ ? '' : 'disabled'}>${icon('layers', 14)} Compare the two outputs</button>${differ ? '' : html`<span class="same">Both versions gave the same output.</span>`}</div>`
        : ''}
    </div>`;
  }

  openCell(key, focus = false) {
    const [caseId, graderId] = key.split(':');
    const p = this.payload(this.card, caseId, graderId);
    if (!p) return;
    this.cell = key;
    this.emit('vg-eval-cell', p);
    if (focus) {
      this.update();
      this.$(`.cellb[data-r][data-cell="${CSS.escape(key)}"]`)?.focus();
    }
  }

  onEvalCell(e, el) {
    this.openCell(el.dataset.cell, !el.hasAttribute('data-r'));
  }
  onEvalClose() {
    const key = this.cell;
    this.cell = '';
    this.update();
    this.$(`.cellb[data-r][data-cell="${CSS.escape(key)}"]`)?.focus();
  }
  onEvalCompare() {
    const [caseId, graderId] = this.cell.split(':');
    const p = this.payload(this.card, caseId, graderId);
    if (p?.baseline) {
      this.emit('vg-eval-compare', { caseId, caseTitle: p.caseTitle, input: p.input, a: { label: p.baseline.version, text: p.baseline.output }, b: { label: p.version, text: p.output } });
    }
  }
  onEvalKeydown(e) {
    const el = e.target.closest?.('.cellb[data-r]');
    if (!el) return;
    const r = Number(el.dataset.r);
    const col = Number(el.dataset.col);
    const c = this.card;
    const move = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    let to = null;
    if (move) to = [r + move[0], col + move[1]];
    else if (e.key === 'Home') to = [r, 0];
    else if (e.key === 'End') to = [r, c.graders.length - 1];
    if (!to) return;
    e.preventDefault();
    const nr = Math.min(c.rows.length - 1, Math.max(0, to[0]));
    const nc = Math.min(c.graders.length - 1, Math.max(0, to[1]));
    const next = this.$(`.cellb[data-r="${nr}"][data-col="${nc}"]`);
    if (next && next !== el) {
      el.setAttribute('tabindex', '-1');
      next.setAttribute('tabindex', '0');
      next.focus();
    }
  }
}

define('vg-eval-scorecard', VgEvalScorecard);
