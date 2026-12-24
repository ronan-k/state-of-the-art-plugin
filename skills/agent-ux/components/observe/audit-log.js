// <vg-audit-log> — the append-only record of consequential actions: who approved what, with which
// arguments before and after an edit, which agent ran it, and the receipt it left. Each entry carries a
// short hash chained from the entry before it, so an entry changed after the fact shows as a broken link.
// The hash is a presentation aid (see hash-chain.js), not cryptographic security. Export is a local
// Blob download: nothing is sent anywhere.
import { define, html, css, announce, TIERS } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, tipNode } from './_base.js';
import { DECISIONS, filterAudit, argChanges, toCsv, AUDIT_CSV_COLUMNS, dateTime, plural } from './_util.js';
import { verifyChain, shortHash } from './hash-chain.js';

const OUTCOME = { failed: { label: 'The call failed', s: 'failed' }, undone: { label: 'Undone later', s: 'warn' }, 'not run': { label: 'Not run', s: 'queued' } };
const LINK = {
  ok: 'Matches the entry before it',
  changed: 'This entry was changed after it was written: its content no longer matches its hash',
  unlinked: 'An entry is missing or out of order before this one',
  after: 'Comes after a broken link, so it cannot be vouched for',
};
const show = (v) => (v === undefined ? 'none' : typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v));

export class VgAuditLog extends VgObserveElement {
  static props = {
    /** Oldest first: [{ id, seq, at, decision: 'approved'|'edited'|'refused'|'expired'|'auto', by, agent, tool, action, target, argsBefore, argsAfter?, runId, receiptId?, outcome?, prev, hash }] */
    entries: Array,
    /** Decision filter: all | approved | edited | refused | expired | auto */
    decision: { type: String, default: 'all' },
    /** Tool filter: all, or a raw tool name */
    tool: { type: String, default: 'all' },
    /** Free-text filter */
    query: String,
    /** Entries shown before "Show more" */
    pageSize: { type: Number, default: 30 },
    /** Heading of the panel */
    heading: { type: String, default: 'Audit log' },
    /** File name of exports, without extension */
    fileName: { type: String, default: 'audit-log' },
    /** Prefix of run links: href = runHref + runId */
    runHref: { type: String, default: '#' },
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .chain { display: flex; gap: var(--vg-s-4); align-items: flex-start; padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); font-size: var(--vg-text-sm); }
    .chain[data-ok="true"] svg { color: var(--vg-ok); }
    .chain[data-ok="false"] { background: var(--vg-fail-soft); }
    .chain[data-ok="false"] svg { color: var(--vg-fail); }
    .chain svg { margin-top: 2px; }
    .chain small { display: block; font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); }
    .chips { display: flex; flex-wrap: wrap; gap: var(--vg-s-2); }
    .bar select.field { width: auto; height: var(--vg-control-h-sm); font-size: var(--vg-text-xs); padding-right: var(--vg-s-6); }
    .search { flex: 1 1 180px; max-width: 280px; margin-left: auto; }
    .search .field { height: var(--vg-control-h-sm); font-size: var(--vg-text-xs); }
    ol { counter-reset: none; }
    .e { display: grid; grid-template-columns: 22px 116px minmax(0, 0.8fr) minmax(0, 1.5fr) 148px; padding: 0 var(--vg-s-6) 0 var(--vg-s-5); font-size: var(--vg-text-sm); }
    .e > div { padding: var(--vg-s-4) 0 var(--vg-s-4) var(--vg-s-5); min-width: 0; }
    .e + .e > div:not(.rail) { border-top: var(--vg-border); }
    /* The chain is drawn: a rail through every entry, a node per entry. Always round: a mark's shape is not a brand's to change. */
    .e > .rail { position: relative; padding: 0; }
    .rail::before { content: ""; position: absolute; left: 10px; top: 0; bottom: 0; width: 2px; background: var(--vg-line-strong); }
    .e:first-child .rail::before { top: 18px; }
    .e:last-child .rail::before { bottom: calc(100% - 18px); }
    .node { position: absolute; left: 5px; top: 13px; width: 12px; height: 12px; border-radius: 50%; background: var(--vg-surface); border: 2px solid var(--vg-fg-2); display: flex; align-items: center; justify-content: center; }
    .e[data-link="changed"] .node, .e[data-link="unlinked"] .node { left: 2px; top: 10px; width: 18px; height: 18px; border-color: var(--vg-fail); background: var(--vg-fail); color: var(--vg-surface); }
    .e[data-link="after"] .node { border-style: dashed; border-color: var(--vg-fg-3); }
    .e[data-link="after"] .rail::before, .e[data-link="changed"] .rail::before, .e[data-link="unlinked"] .rail::before { background: repeating-linear-gradient(var(--vg-fg-3) 0 3px, transparent 3px 7px); }
    .e[data-link="changed"], .e[data-link="unlinked"] { background: var(--vg-fail-soft); }
    .when { font-variant-numeric: tabular-nums; color: var(--vg-fg-2); font-size: var(--vg-text-xs); padding-top: calc(var(--vg-s-4) + 2px) !important; }
    .who b { display: block; font-weight: 600; }
    .dec { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .dec[data-d="edited"] { color: var(--vg-warn); font-weight: 550; }
    .dec[data-d="refused"], .dec[data-d="expired"] { color: var(--vg-fail); font-weight: 550; }
    .what b { font-weight: 600; overflow-wrap: anywhere; }
    .what .meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-1) var(--vg-s-4); font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .what .meta a { min-height: 24px; display: inline-flex; align-items: center; }
    .what details { margin-top: var(--vg-s-2); }
    .args { margin-top: var(--vg-s-2); display: grid; gap: var(--vg-s-1); font-size: var(--vg-text-xs); }
    .args > div { display: grid; grid-template-columns: minmax(56px, max-content) minmax(0, 1fr); gap: var(--vg-s-4); }
    .args dt, .args .k { font-family: var(--vg-font-mono); color: var(--vg-fg-3); }
    .args .v { overflow-wrap: anywhere; }
    .args .v svg { display: inline-block; vertical-align: -2px; color: var(--vg-fg-3); }
    .args del { color: var(--vg-fg-2); }
    .args ins { text-decoration: none; font-weight: 600; background: var(--vg-warn-soft); border-radius: var(--vg-radius-sm); padding: 0 2px; }
    .hash { font-size: var(--vg-text-xs); color: var(--vg-fg-2); text-align: right; line-height: var(--vg-leading-tight); }
    .hash .h { font-family: var(--vg-font-mono); color: var(--vg-fg); font-weight: 600; display: inline-block; min-height: 20px; border-radius: var(--vg-radius-sm); }
    .hash small { display: block; font-family: var(--vg-font-mono); color: var(--vg-fg-3); font-size: var(--vg-text-2xs); }
    .hash .bad { display: block; color: var(--vg-fail); font-weight: 600; font-family: var(--vg-font-sans); margin-top: var(--vg-s-1); }
    .foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-6); border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    @container (max-width: 820px) {
      .e { grid-template-columns: 22px minmax(0, 0.8fr) minmax(0, 1.4fr); }
      .e > .when { grid-column: 2 / -1; padding-bottom: 0; }
      .e > .who { grid-column: 2; border-top: 0 !important; padding-top: var(--vg-s-2); }
      .e > .what { grid-column: 3; border-top: 0 !important; padding-top: var(--vg-s-2); }
      .e > .hash { grid-column: 2 / -1; text-align: left; border-top: 0 !important; padding-top: 0; display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-4); align-items: baseline; }
      .e > .rail { grid-row: 1 / span 3; }
      .hash small, .hash .bad { display: inline; margin: 0; }
    }
    @container (max-width: 520px) {
      .head, .chain, .bar, .foot { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .e { grid-template-columns: 22px minmax(0, 1fr); padding: 0 var(--vg-s-5) 0 var(--vg-s-3); }
      .e > .who, .e > .what, .e > .when, .e > .hash { grid-column: 2; }
      .e > .rail { grid-row: 1 / span 4; }
      .search { max-width: none; margin-left: 0; }
    }
  `];

  changed(name) {
    if (['entries', 'decision', 'tool', 'query'].includes(name)) this._limit = 0;
  }

  get filtered() {
    return filterAudit(this.entries || [], { decision: this.decision, tool: this.tool, q: this.query });
  }

  render() {
    const all = this.entries || [];
    if (!all.length) {
      return html`<section class="panel" aria-label="${this.heading}"><header class="head"><h3 class="title">${this.heading}</h3></header>
        <p class="empty"><strong>Nothing recorded yet</strong>An entry is written each time the agent changes something or a person decides on a request.</p></section>`;
    }
    const check = verifyChain(all);
    const stateOf = new Map(all.map((e, i) => [e.id ?? i, check.states[i]]));
    const rows = this.filtered;
    const limit = this._limit || this.pageSize;
    const shown = rows.slice(-limit).reverse(); // newest first
    const counts = { all: all.length };
    for (const e of all) counts[e.decision] = (counts[e.decision] || 0) + 1;
    const tools = [...new Set(all.map((e) => e.tool))].sort();
    const broken = check.ok ? null : all[check.brokenAt];
    const after = check.ok ? 0 : all.length - check.brokenAt - 1;

    return html`
      <section class="panel" aria-label="${this.heading}">
        <header class="head">
          <h3 class="title">${this.heading}</h3>
          <p class="sub">${plural(all.length, 'entry', 'entries')} · append-only</p>
          <div class="tools end">
            <button class="btn btn-sm" data-click="onAuditExport" data-format="csv">${icon('file', 14)} Export CSV</button>
            <button class="btn btn-sm" data-click="onAuditExport" data-format="json">${icon('file', 14)} Export JSON</button>
          </div>
        </header>
        <div class="chain" role="status" data-ok="${check.ok ? 'true' : 'false'}">
          ${icon(check.ok ? 'circle-check' : 'alert', 16)}
          <div>${check.ok
            ? html`<strong>Chain intact.</strong> All ${all.length} hashes follow from the entry before them. Latest: <span class="mono">${shortHash(check.head)}</span>`
            : html`<strong>Chain broken at entry ${broken.seq ?? check.brokenAt + 1}.</strong> ${LINK[check.states[check.brokenAt]]}. ${after ? `The ${plural(after, 'entry', 'entries')} after it cannot be vouched for.` : ''}`}
            <small>The hashes make a later change visible. They are a reading aid, not a cryptographic seal.</small>
          </div>
        </div>
        <div class="bar">
          <div class="chips" role="group" aria-label="Filter by decision">
            ${['all', ...Object.keys(DECISIONS).filter((d) => counts[d])].map((d) => html`<button class="chip" data-click="onAuditDecision" data-decision="${d}" aria-pressed="${this.decision === d ? 'true' : 'false'}">${d === 'all' ? 'All' : DECISIONS[d].label} <span class="n">${counts[d] || 0}</span></button>`)}
          </div>
          <label><span class="sr-only">Filter by tool</span>
            <select class="field" data-change="onAuditTool">
              <option value="all" ${this.tool === 'all' ? 'selected' : ''}>Every tool</option>
              ${tools.map((t) => html`<option value="${t}" ${this.tool === t ? 'selected' : ''}>${t}</option>`)}
            </select>
          </label>
          <label class="search"><span class="sr-only">Search the log</span>
            <input class="field" type="search" placeholder="Search person, target, receipt, hash" value="${this.query}" data-input="onAuditQuery">
          </label>
        </div>
        ${!rows.length
          ? html`<div class="empty"><strong>No entry matches</strong>Nothing for these filters among ${plural(all.length, 'entry', 'entries')}.<div><button class="btn btn-sm" data-click="onAuditClear">Clear filters</button></div></div>`
          : html`<ol reversed aria-label="Entries, newest first">
              ${shown.map((e, i) => this.entry(e, stateOf.get(e.id ?? all.indexOf(e)) || 'ok'))}
            </ol>
            <footer class="foot">
              <span role="status">Showing the ${shown.length} newest of ${rows.length}${rows.length !== all.length ? ` matching (${all.length} in the log)` : ''}</span>
              ${shown.length < rows.length ? html`<button class="btn btn-sm" data-click="onAuditMore">Show ${Math.min(this.pageSize, rows.length - shown.length)} more</button>` : ''}
            </footer>`}
      </section>
      ${tipNode()}
    `;
  }

  entry(e, link) {
    const d = DECISIONS[e.decision] || DECISIONS.approved;
    const changes = argChanges(e.argsBefore, e.argsAfter);
    const out = OUTCOME[e.outcome];
    const who = e.decision === 'auto' ? e.agent || 'The agent' : e.by || 'Nobody';
    const bad = link === 'changed' || link === 'unlinked';
    return html`<li class="e" data-key="${e.id}" data-link="${link}">
      <div class="rail" aria-hidden="true"><span class="node">${bad ? icon('x', 12) : ''}</span></div>
      <div class="when">${dateTime(e.at)}</div>
      <div class="who">
        <b>${who}</b>
        <span class="dec" data-d="${e.decision}">${icon(d.icon, 12)} ${e.decision === 'auto' ? 'Acted alone' : e.decision === 'expired' ? 'Did not answer in time' : d.label}</span>
      </div>
      <div class="what">
        <b>${e.action}</b>
        <div class="meta">
          ${e.target ? html`<span>${e.target}</span>` : ''}
          <span class="mono">${e.tool}</span>
          ${out ? html`<span class="state" data-s="${out.s}">${out.label}</span>` : ''}
        </div>
        <div class="meta">
          ${e.decision !== 'auto' && e.agent ? html`<span>Run by ${e.agent}</span>` : ''}
          ${e.receiptId ? html`<span>Receipt <span class="mono">${e.receiptId}</span></span>` : html`<span class="faint">No receipt</span>`}
          ${e.runId ? html`<a href="${this.runHref}${e.runId}" data-click="onAuditOpen" data-id="${e.id}">${e.runId}</a>` : ''}
        </div>
        ${changes.length
          ? html`<div class="args" aria-label="Arguments changed before approval">
              ${changes.map((c) => html`<div><span class="k">${c.key}</span><span class="v"><del>${show(c.before)}</del> ${icon('arrow-right', 12, 'changed to')} <ins>${show(c.after)}</ins></span></div>`)}
            </div>`
          : ''}
        ${e.argsBefore
          ? html`<details><summary>${icon('chevron-right', 12)} ${changes.length ? 'Arguments as proposed' : 'Arguments'}</summary>
              <dl class="args">${Object.entries(e.argsBefore).map(([k, v]) => html`<div><dt>${k}</dt><dd class="v">${show(v)}</dd></div>`)}</dl></details>`
          : ''}
      </div>
      <div class="hash">
        <span class="h" tabindex="0" data-tip="${`Entry ${e.seq}\nHash ${e.hash}\nBuilt from ${e.prev}\n${LINK[link]}`}" aria-label="Entry ${e.seq}, hash ${shortHash(e.hash)}, built from ${shortHash(e.prev)}. ${LINK[link]}.">#${e.seq} ${shortHash(e.hash)}</span>
        <small aria-hidden="true">from ${shortHash(e.prev)}</small>
        ${bad ? html`<span class="bad">${link === 'changed' ? 'Changed after it was written' : 'Link missing'}</span>` : link === 'after' ? html`<small>after a broken link</small>` : ''}
      </div>
    </li>`;
  }

  notify() {
    this.emit('vg-audit-filter', { decision: this.decision, tool: this.tool, query: this.query, count: this.filtered.length });
  }
  onAuditDecision(e, el) {
    this.decision = el.dataset.decision;
    announce(`${plural(this.filtered.length, 'entry', 'entries')} shown`);
    this.notify();
  }
  onAuditTool(e, el) {
    this.tool = el.value;
    this.notify();
  }
  onAuditQuery(e, el) {
    this.query = el.value;
    this.notify();
  }
  onAuditClear() {
    this.decision = 'all';
    this.tool = 'all';
    this.query = '';
    announce('Filters cleared');
    this.notify();
  }
  onAuditMore() {
    this._limit = (this._limit || this.pageSize) + this.pageSize;
    this.requestUpdate();
  }
  onAuditOpen(e, el) {
    const entry = (this.entries || []).find((x) => String(x.id) === el.dataset.id);
    if (!this.emit('vg-audit-open', { entry, runId: entry?.runId, spanId: entry?.spanId }, { cancelable: true })) e.preventDefault();
  }

  /** The export as text: what is filtered, oldest first, every field. */
  exportText(format) {
    const rows = this.filtered;
    return format === 'json' ? JSON.stringify(rows, null, 2) + '\n' : toCsv(rows, AUDIT_CSV_COLUMNS);
  }

  onAuditExport(e, el) {
    const format = el.dataset.format === 'json' ? 'json' : 'csv';
    const text = this.exportText(format);
    const filename = `${this.fileName}.${format}`;
    const count = this.filtered.length;
    // A host that wants to handle the file itself calls preventDefault().
    if (!this.emit('vg-audit-export', { format, filename, count, text }, { cancelable: true })) return;
    const blob = new Blob([format === 'csv' ? '﻿' + text : text], { type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce(`Exported ${plural(count, 'entry', 'entries')} as ${format.toUpperCase()}`);
  }
}

define('vg-audit-log', VgAuditLog);
