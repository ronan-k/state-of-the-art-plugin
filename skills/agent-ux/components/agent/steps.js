// <vg-steps> — the run as a vertical list in plan order, cut into honest sections: done, now,
// failed, skipped, next. The step that needs attention is open and says why in plain words, with a
// ticking clock (never a bare spinner); the raw tool call is one click away.
import { VgElement, define, html, css, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, STATUS, statusOf, tierOf, stepTierLabel, WAITING_SHORT, formatTargets, toMs, formatSpan, groupSteps, foldSteps } from './_live-util.js';
import './tool-call.js';

const NOW = ['running', 'waiting', 'failed'];
const KEEP = 3; // finished steps kept in view when the earlier ones fold
const AHEAD = 6; // upcoming steps kept in view when the later ones fold

export class VgSteps extends VgElement {
  static props = {
    /** Step[] in run order */
    steps: Array,
    /** id of a step to open and mark, for example the one picked on <vg-run-track> */
    selected: { type: String, reflect: true },
    /** Approvals already resolved, so an approved step says "Approved by you" until it starts and "With your approval" while it runs: Approval[] or the run store's { byId, order } (matched on approval.stepId). A step may carry it itself as step.approval: 'approved' | 'edited'. */
    approvals: Object,
  };

  static styles = [liveSheet(css), css`
    .grp + .grp { margin-top: var(--vg-s-5); padding-top: var(--vg-s-5); border-top: var(--vg-border); }
    .grp > .caps { display: flex; gap: var(--vg-s-3); margin-bottom: var(--vg-s-3); }
    .s { position: relative; display: grid; grid-template-columns: 22px minmax(0, 1fr); column-gap: var(--vg-s-4); --t: var(--vg-read); }
    .s[data-tier="write"] { --t: var(--vg-write); }
    .s[data-tier="costly"] { --t: var(--vg-costly); }
    /* One unbroken line from the centre of a mark to the centre of the next; the marks sit on it. */
    .s:not(:last-child)::before { content: ""; position: absolute; left: 10px; top: 17px; bottom: -17px; width: 2px; background: var(--vg-line-strong); }
    .s[data-s="done"]:not(:last-child)::before { background: var(--vg-fg-3); }
    .s[data-s="skipped"]:not(:last-child)::before, .s[data-nx="skipped"]:not(:last-child)::before {
      background: repeating-linear-gradient(180deg, var(--vg-line-strong) 0 4px, transparent 4px 8px);
    }
    .mark { position: relative; z-index: 1; display: grid; place-items: center; width: 22px; height: 34px; }
    /* the disc of the icon hides the line behind it, so the line reads as passing through each mark */
    .mark svg { border-radius: 50%; background: radial-gradient(circle, var(--vg-surface) 0 6px, transparent 6.5px); }
    .s[data-s="waiting"] .mark svg { background: var(--vg-surface); }
    .mark .ring { position: absolute; left: 3px; top: 9px; width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--vg-ink); animation: vg-live-pulse calc(var(--vg-dur-3) * 5) var(--vg-ease-out) infinite; }
    @media (prefers-reduced-motion: reduce) { .mark .ring { animation: none; opacity: 0.35; transform: scale(1.4); } }

    .hd { margin: 0; font: inherit; }
    .tgl {
      display: flex; align-items: center; gap: var(--vg-s-4); width: 100%; min-height: 34px; text-align: left; cursor: pointer;
      padding: var(--vg-s-2) var(--vg-s-3) var(--vg-s-2) var(--vg-s-2); margin-left: calc(var(--vg-s-2) * -1);
      border: 0; background: none; border-radius: var(--vg-radius);
    }
    .tgl:hover { background: var(--vg-surface-2); }
    .idx { font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    .lab { font-size: var(--vg-text-md); font-weight: 500; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .lab .tg { font-weight: 400; }
    .lab .tg { color: var(--vg-fg-2); }
    .s[data-now] .lab { font-weight: 600; }
    .s[data-s="pending"] .lab, .s[data-s="skipped"] .lab { color: var(--vg-fg-2); }
    .s[data-s="skipped"] .lab { text-decoration: line-through; }
    .s[data-sel] .tgl { background: var(--vg-ink-soft); }
    .dur { font-size: var(--vg-text-xs); color: var(--vg-fg-2); white-space: nowrap; }
    .s[data-s="running"] .dur { color: var(--vg-ink); font-weight: 600; }
    .s[data-s="waiting"] .dur { color: var(--vg-costly); font-weight: 600; }
    /* A skipped step never ran: its tier is recalled in a neutral tone, not in the colour of a risk. */
    .s[data-s="skipped"] .tier { background: var(--vg-surface-2); color: var(--vg-fg-2); }
    .chev { color: var(--vg-fg-3); transition: transform var(--vg-dur-2) var(--vg-ease-out); }
    .tgl[aria-expanded="true"] .chev { transform: rotate(90deg); }

    .fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--vg-dur-2) var(--vg-ease-out); }
    .fold[data-open] { grid-template-rows: 1fr; }
    .fold > div { overflow: hidden; min-height: 0; }
    .detail { margin: var(--vg-s-2) 0 var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-bg); }
    .why { display: flex; gap: var(--vg-s-3); font-size: var(--vg-text-sm); color: var(--vg-fg-2); padding-bottom: var(--vg-s-2); }
    .why b { font-weight: 600; color: var(--vg-fg); }
    .earlier { margin: 0 0 var(--vg-s-2) 30px; }
    ol + .earlier { margin: var(--vg-s-2) 0 0 30px; }
    .grp[data-k="failed"] > .caps { color: var(--vg-fail); }
    .grp[data-k="now"] > .caps { color: var(--vg-fg); }
    .said { font-size: var(--vg-text-sm); overflow-wrap: anywhere; }
    .said + .said, .why + .said { margin-top: var(--vg-s-2); }
    .said[data-k="failed"] { display: flex; gap: var(--vg-s-3); color: var(--vg-fail); }
    .said[data-k="failed"] span { color: var(--vg-fg); }
    .said[data-k="failed"] svg { margin-top: 2px; }
    .said.muted { color: var(--vg-fg-2); }
    .raw { margin-top: var(--vg-s-2); font-size: var(--vg-text-xs); display: inline-flex; align-items: center; gap: var(--vg-s-2); color: var(--vg-fg-2); text-decoration: none; }
    .raw:hover { color: var(--vg-fg); }
    /* A brand's wide type leaves the label a word or less beside the time and the tier: they go on a line of their own under it. */
    @container (max-width: 540px) {
      .tgl { display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto; row-gap: var(--vg-s-1); }
      .idx { display: none; }
      .lab { grid-column: 1 / 4; }
      .tgl .tier { grid-area: 2 / 1; }
      .dur { grid-area: 2 / 2; }
      .tgl:not(:has(.dur)) .tier { grid-column: 1 / 4; justify-self: start; }
      .chev { grid-area: 1 / 4 / span 2; }
    }
    @container (max-width: 400px) {
      .tgl { grid-template-columns: minmax(0, 1fr) auto auto; }
      .lab { grid-column: 1; }
      .dur { grid-area: 1 / 2; }
      .chev { grid-area: 1 / 3; }
      .tgl .tier { display: none; }
      .detail { padding: var(--vg-s-3) var(--vg-s-4); }
    }
  `];

  connected() {
    this._uid = this._uid || nextId('vg-steps');
    this._open = this._open || new Set();
    this._timer = setInterval(() => (this.steps || []).some((s) => s.status === 'running') && this.requestUpdate(), 1000);
  }
  disconnected() { clearInterval(this._timer); }

  changed(name, value) {
    if (name === 'selected' && value) {
      // Picking a step (on the track, say) is asking for it: it opens on its tool call.
      this._raw = (this._raw || new Set()).add(value);
      if (this._touched) this._open.add(value);
    }
  }

  // Until the user opens or closes something, the list follows the run by itself.
  isOpen(s) {
    if (this._touched) return this._open.has(s.id);
    return NOW.includes(s.status) || s.id === this.selected;
  }

  row(s, i, nextStatus = '') {
    const st = statusOf(s);
    const tier = tierOf(s);
    const open = this.isOpen(s);
    const targets = formatTargets(s.targets);
    const started = toMs(s.startedAt);
    const dur = st === 'running' && !Number.isNaN(started) ? formatSpan(Date.now() - started) : st === 'done' && s.durationMs ? formatSpan(s.durationMs) : st === 'waiting' ? WAITING_SHORT : '';
    const pid = `${this._uid}-${i}`;
    const raw = this._raw?.has(s.id);
    const err = s.error && typeof s.error === 'object' ? s.error.message : s.error;
    return html`
      <li class="s" data-key="${s.id}" data-s="${st}" data-nx="${nextStatus}" data-tier="${tier}" ${NOW.includes(st) ? html`data-now` : ''} ${s.id === this.selected ? html`data-sel` : ''}>
        <span class="mark st" data-s="${st}" aria-hidden="true">${st === 'running' ? html`<span class="ring"></span>` : ''}${icon(STATUS[st].icon, 16)}</span>
        <div>
          <h4 class="hd">
            <button class="tgl" type="button" data-click="onStepToggle" data-id="${s.id}" aria-expanded="${open ? 'true' : 'false'}" aria-controls="${pid}">
              <span class="idx mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
              <span class="lab grow"><span class="sr-only">${STATUS[st].label}: </span>${s.label}${targets ? html`<span class="tg">: ${targets}</span>` : ''}</span>
              ${dur ? html`<span class="dur ${st === 'waiting' ? '' : 'mono span'}">${st === 'running' ? html`<span class="sr-only">running for </span>` : ''}${dur}</span>` : ''}
              <span class="tier" data-tier="${tier}">${stepTierLabel(s, this.approvals)}</span>
              <span class="chev">${icon('chevron-right', 14)}</span>
            </button>
          </h4>
          <div class="fold" id="${pid}" ${open ? html`data-open` : html`inert`}>
            <div>
              ${open || this._seen?.has(s.id) ? html`
                <div class="detail">
                  ${s.reason ? html`<p class="why">${icon('info', 14)}<span><b>Why</b> ${s.reason}</span></p>` : ''}
                  ${raw ? html`<slot name="step-${s.id}"><vg-tool-call embedded data-id="${s.id}"></vg-tool-call></slot>` : html`
                    ${st === 'failed' ? html`<p class="said" data-k="failed">${icon('alert', 14)}<span>${err || 'This step failed. The tool gave no reason.'}</span></p>` : ''}
                    ${st === 'waiting' ? html`<p class="said">Nothing is sent until you approve it.</p>` : ''}
                    ${st === 'running' && !s.reason ? html`<p class="said muted">Working on it.</p>` : ''}
                    ${st === 'skipped' && !s.reason ? html`<p class="said muted">Skipped: this step did not run.</p>` : ''}
                    ${!NOW.includes(st) && st !== 'skipped' && !s.reason ? html`<p class="said muted">${STATUS[st].label}.</p>` : ''}
                    <button class="linkish raw" type="button" data-click="onStepRaw" data-id="${s.id}">${icon('terminal', 14)} Technical details<span class="sr-only"> of step ${i + 1}</span></button>`}
                </div>` : ''}
            </div>
          </div>
        </div>
      </li>`;
  }

  render() {
    const steps = Array.isArray(this.steps) ? this.steps : [];
    if (!steps.length) return html`<div class="card body"><p class="empty">No steps yet. They appear here as soon as the agent starts.</p></div>`;
    this._seen = this._seen || new Set();
    for (const s of steps) if (this.isOpen(s)) this._seen.add(s.id);
    const { sections } = groupSteps(steps);
    const fold = foldSteps(steps, { keep: KEEP, ahead: AHEAD });
    const earlier = this._all ? 0 : fold.earlier;
    const later = this._later ? 0 : fold.later;
    const lastSec = sections.length - 1;
    return html`
      <div class="card body">
        ${sections.map((sec, n) => {
          let items = sec.items;
          if (n === 0 && earlier) items = items.slice(earlier);
          if (n === lastSec && later) items = items.slice(0, items.length - later);
          return html`
            <section class="grp" data-k="${sec.kind}" data-key="sec-${sec.kind}-${sec.items[0].index}" aria-label="${sec.label}">
              <h3 class="caps"><span>${sec.label}</span><span class="num">${sec.items.length}</span></h3>
              ${n === 0 && earlier ? html`<button class="btn btn-ghost btn-sm earlier" type="button" data-click="onStepsEarlier">${icon('chevron-down', 14)} Show ${earlier} earlier steps</button>` : ''}
              <ol>${items.map(({ step, index }, k) => this.row(step, index, items[k + 1] ? statusOf(items[k + 1].step) : ''))}</ol>
              ${n === lastSec && later ? html`<button class="btn btn-ghost btn-sm earlier" type="button" data-click="onStepsLater">${icon('chevron-down', 14)} Show ${later} later steps</button>` : ''}
            </section>`;
        })}
      </div>
    `;
  }

  updated() {
    const byId = new Map((this.steps || []).map((s) => [s.id, s]));
    for (const el of this.$$('vg-tool-call')) {
      const s = byId.get(el.dataset.id);
      if (s && el.call !== s) el.call = s;
    }
  }

  onStepToggle(_e, el) {
    const id = el.dataset.id;
    if (!this._touched) {
      this._open = new Set((this.steps || []).filter((s) => this.isOpen(s)).map((s) => s.id));
      this._touched = true;
    }
    const open = !this._open.has(id);
    // Opening a step by hand is the one click that asks for the raw call.
    if (open) { this._open.add(id); (this._raw = this._raw || new Set()).add(id); } else this._open.delete(id);
    this.requestUpdate();
    this.emit('vg-step-toggle', { stepId: id, open });
  }

  onStepRaw(_e, el) {
    const id = el.dataset.id;
    (this._raw = this._raw || new Set()).add(id);
    this.requestUpdate();
    // The button is replaced by the call: keep the keyboard user on this step.
    queueMicrotask(() => queueMicrotask(() => this.$(`.tgl[data-id="${CSS.escape(id)}"]`)?.focus()));
  }

  onStepsEarlier() {
    this._all = true;
    this.requestUpdate();
    // The button is gone after the render: move focus to the first step it revealed.
    queueMicrotask(() => queueMicrotask(() => this.$('.tgl')?.focus()));
  }

  onStepsLater() {
    const { sections } = groupSteps(this.steps);
    const tail = sections[sections.length - 1]?.items || [];
    const first = tail[tail.length - foldSteps(this.steps, { keep: KEEP, ahead: AHEAD }).later]?.step;
    this._later = true;
    this.requestUpdate();
    queueMicrotask(() => queueMicrotask(() => first && this.$(`.tgl[data-id="${CSS.escape(first.id)}"]`)?.focus()));
  }

  /** Let the list follow the run again after the user opened or closed steps. */
  follow() {
    this._touched = false;
    this._raw = new Set();
    this.requestUpdate();
  }
}

define('vg-steps', VgSteps);
