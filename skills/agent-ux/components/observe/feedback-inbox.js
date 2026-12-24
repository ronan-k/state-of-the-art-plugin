// <vg-feedback-inbox> — what people said about the agent's work, as a triage list: thumbs down with the
// reason, "why did it do that?" requests, and actions that were undone. Grouped by reason so a pattern
// shows, each item linked to its run, and each one can be turned into an eval case: that step is the
// loop that makes the next version better.
import { define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles } from './_base.js';
import { feedbackGroups, FEEDBACK_KINDS, plural, dateTime, countOf } from './_util.js';

export class VgFeedbackInbox extends VgObserveElement {
  static props = {
    /** [{ id, kind: 'thumbs-down'|'why'|'undo', reason, note, runId, spanId?, at, by, about?, goal?, evalCaseId? }] */
    items: Array,
    /** all | open (not yet an eval case) | done */
    only: { type: String, default: 'all' },
    /** Heading of the panel */
    heading: { type: String, default: 'Feedback to triage' },
    /** Prefix of run links: href = runHref + runId */
    runHref: { type: String, default: '#' },
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .bar { display: flex; flex-wrap: wrap; gap: var(--vg-s-2); padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); }
    details.grp { border-bottom: var(--vg-border); }
    details.grp:last-of-type { border-bottom: 0; }
    details.grp > summary { display: grid; grid-template-columns: auto minmax(0, 1fr) minmax(60px, 180px) auto; align-items: center; gap: var(--vg-s-4); width: 100%; padding: var(--vg-s-4) var(--vg-s-6); min-height: 40px; color: var(--vg-fg); }
    details.grp > summary:hover { background: var(--vg-surface-2); }
    details.grp > summary:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .grp h4 { font-size: var(--vg-text-md); font-weight: 600; }
    .grp h4 small { font-weight: 400; font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-left: var(--vg-s-4); }
    .meter { height: 6px; background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); overflow: hidden; display: flex; }
    .meter i { display: block; height: 100%; background: var(--vg-fg-3); }
    .meter i.in { background: var(--vg-ok); }
    .key { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--vg-s-1) var(--vg-s-5); padding: var(--vg-s-3) var(--vg-s-6); border-bottom: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .key span { display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    .key i { width: 12px; height: 6px; border-radius: var(--vg-radius-sm); background: var(--vg-fg-3); }
    .key i.in { background: var(--vg-ok); }
    .cnt { font: 600 var(--vg-text-md) / 1 var(--vg-font-mono); font-variant-numeric: tabular-nums; min-width: 2ch; text-align: right; }
    ul.items { border-top: var(--vg-border); }
    .it { display: grid; grid-template-columns: 112px minmax(0, 1fr) auto; gap: var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-6) var(--vg-s-4) calc(var(--vg-s-6) + 26px); align-items: start; }
    .it + .it { border-top: var(--vg-border); }
    .kind { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); padding-top: 2px; }
    .note { font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .about { font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-2); display: flex; flex-wrap: wrap; gap: var(--vg-s-1) var(--vg-s-4); align-items: center; }
    .about a { display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: 24px; }
    .act { display: flex; justify-content: flex-end; align-items: center; min-height: var(--vg-control-h-sm); }
    .inev { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-ok); white-space: nowrap; }
    .inev .mono { color: var(--vg-fg-2); font-weight: 400; }
    @container (max-width: 640px) {
      details.grp > summary { grid-template-columns: auto minmax(0, 1fr) auto; }
      .meter, .key { display: none; }
      .grp h4 small { display: block; margin: var(--vg-s-1) 0 0; }
      .it { grid-template-columns: minmax(0, 1fr); gap: var(--vg-s-3); padding-left: var(--vg-s-6); }
      .act { justify-content: flex-start; }
    }
    @container (max-width: 420px) {
      .head, .bar, details.grp > summary, .it { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
    }
  `];

  render() {
    const items = this.items || [];
    const done = items.filter((i) => i.evalCaseId).length;
    const groups = feedbackGroups(items, { only: this.only });
    const max = Math.max(1, ...groups.map((g) => g.items.length));
    const closed = (this._closed ||= new Set());
    const chips = [
      { v: 'all', label: 'All', n: items.length },
      { v: 'open', label: 'To triage', n: items.length - done },
      { v: 'done', label: 'In the eval suite', n: done },
    ];
    return html`
      <section class="panel" aria-label="${this.heading}">
        <header class="head">
          <h3 class="title">${this.heading}</h3>
          <p class="sub" role="status">${items.length ? html`${plural(items.length, 'item')} · ${countOf(done, items.length)} turned into eval cases` : ''}</p>
        </header>
        ${!items.length
          ? html`<p class="empty"><strong>No feedback yet</strong>Thumbs down, “why did it do that?” questions and undone actions arrive here.</p>`
          : html`
            <div class="bar" role="group" aria-label="Show">
              ${chips.map((c) => html`<button class="chip" data-click="onFeedbackOnly" data-only="${c.v}" aria-pressed="${this.only === c.v ? 'true' : 'false'}">${c.label} <span class="n">${c.n}</span></button>`)}
            </div>
            ${groups.length
              ? html`<p class="key" aria-hidden="true"><span>Bar: items per reason, longest is ${plural(max, 'item')}</span><span><i class="in"></i>in the eval suite</span><span><i></i>to triage</span></p>`
              : ''}
            ${!groups.length
              ? html`<p class="empty"><strong>${this.only === 'open' ? 'Nothing left to triage' : 'Nothing in the eval suite yet'}</strong>${this.only === 'open' ? 'Every item has become an eval case.' : 'Turn an item into an eval case and it appears here.'}</p>`
              : groups.map((g) => html`
                <details class="grp" data-key="g-${g.key}" data-group="${g.key}" ${closed.has(g.key) ? '' : 'open'} data-toggle="onFeedbackToggle">
                  <summary>
                    ${icon('chevron-right', 14)}
                    <h4>${g.key}<small>${g.inEvals ? `${countOf(g.inEvals, g.items.length)} in the eval suite` : 'none in the eval suite yet'}</small></h4>
                    <span class="meter" aria-hidden="true"><i class="in" style="width:${((g.inEvals / max) * 100).toFixed(1)}%"></i><i style="width:${(((g.items.length - g.inEvals) / max) * 100).toFixed(1)}%"></i></span>
                    <span class="cnt" aria-label="${plural(g.items.length, 'item')}">${g.items.length}</span>
                  </summary>
                  <ul class="items">
                    ${g.items.map((it) => this.item(it))}
                  </ul>
                </details>`)}`}
      </section>
    `;
  }

  item(it) {
    const k = FEEDBACK_KINDS[it.kind] || FEEDBACK_KINDS['thumbs-down'];
    return html`<li class="it" data-key="${it.id}">
      <span class="kind">${icon(k.icon, 14)} ${k.label}</span>
      <div>
        <p class="note">${it.note}</p>
        <div class="about">
          ${it.about ? html`<span>On: ${it.about}</span>` : ''}
          <span>${it.by ? `${it.by}, ` : ''}${dateTime(it.at)}</span>
          ${it.runId ? html`<a href="${this.runHref}${it.runId}" data-click="onFeedbackOpen" data-id="${it.id}">Open ${it.runId} ${icon('arrow-right', 12)}</a>` : ''}
        </div>
      </div>
      <div class="act">
        ${it.evalCaseId
          ? html`<span class="inev">${icon('circle-check', 14)} In the eval suite${typeof it.evalCaseId === 'string' ? html` <span class="mono">${it.evalCaseId}</span>` : ''}</span>`
          : html`<button class="btn btn-sm" data-click="onFeedbackToEval" data-id="${it.id}" aria-label="Turn into an eval case: ${it.note}">${icon('plus', 14)} Eval case</button>`}
      </div>
    </li>`;
  }

  find(id) {
    return (this.items || []).find((i) => i.id === id);
  }

  onFeedbackOnly(e, el) {
    this.only = el.dataset.only;
  }
  onFeedbackToggle(e, el) {
    const c = (this._closed ||= new Set());
    if (el.open) c.delete(el.dataset.group);
    else c.add(el.dataset.group);
  }
  onFeedbackOpen(e, el) {
    const item = this.find(el.dataset.id);
    if (!this.emit('vg-feedback-open', { item, runId: item?.runId, spanId: item?.spanId }, { cancelable: true })) e.preventDefault();
  }
  onFeedbackToEval(e, el) {
    const item = this.find(el.dataset.id);
    if (!item) return;
    // The host creates the case; preventDefault() leaves the item as it is (the save failed, say).
    // A host that knows the new case id sets item.evalCaseId to it afterwards.
    if (this.emit('vg-feedback-to-eval', { item }, { cancelable: true })) {
      this.items = this.items.map((i) => (i.id === item.id ? { ...i, evalCaseId: i.evalCaseId || true } : i));
      announce('Added to the eval suite');
    }
  }
}

define('vg-feedback-inbox', VgFeedbackInbox);
