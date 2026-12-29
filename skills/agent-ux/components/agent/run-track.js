// <vg-run-track> — a run drawn as a line with stations, like a railway line diagram.
// Each station is one step: its shape and colour say how risky it is (round reads, square makes a
// reversible change, a diamond needs approval), its fill says how far it got. The travelled part of
// the line is solid. The shapes are drawn as SVG with fixed geometry: no theme token (a brand pack
// with large radii, say) can turn a diamond into a circle and take the non-colour cue away.
import { VgElement, define, html, css, announce, prefersReducedMotion } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, STATUS, statusOf, tierOf, trackSummary, trackDensity, segmentFilled, stationText, stepLine, formatSpan, tierLabel, stepTierLabel, captionSide, TIER_NAMES, WAITING_SHORT } from './_live-util.js';

// One outline per tier on a 24 grid, used for the station, its rings and the key under the line.
const SHAPE = {
  read: html`<circle cx="12" cy="12" r="9"/>`,
  write: html`<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/>`,
  costly: html`<path d="M12 1.5 22.5 12 12 22.5 1.5 12Z"/>`,
};
const shape = (tier, cls = '') => html`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SHAPE[tier] || SHAPE.read}</svg>`;

// px a station needs in each density (see trackDensity): two-line name, one-line name, number and time, number only
const CELL = { full: 104, mid: 72, lean: 52, dense: 36 };
const DENSITIES = Object.keys(CELL);

export class VgRunTrack extends VgElement {
  static props = {
    /** Step[] in run order */
    steps: Array,
    /** id of the selected step (set on click, or by the host) */
    selected: { type: String, reflect: true },
    /** auto | full | mid | lean | dense. Auto gives up the tier, then the names, then the times as the room shrinks. */
    density: { type: String, default: 'auto' },
    /** Name of the run, used as the accessible name of the track: "Refund for order #4821" */
    label: String,
    /** The run is held for the user and no step says so: question | plan | budget | approval, or your own words */
    blocked: String,
    /** Captions in the compact densities: current (only the current station, the default) | all (every station keeps a short name, under its own station) */
    names: { type: String, default: 'current' },
    /** Key of the shapes under the line: auto (only the tiers this run uses) | off */
    legend: { type: String, default: 'auto' },
    /** Approvals already resolved, so an approved step says "Approved by you" until it starts and "With your approval" while it runs: Approval[] or the run store's { byId, order } (matched on approval.stepId). A step may carry it itself as step.approval: 'approved' | 'edited'. */
    approvals: Object,
  };

  static styles = [liveSheet(css), css`
    .head { display: flex; align-items: flex-end; gap: var(--vg-s-6); margin-bottom: var(--vg-s-6); }
    .eyebrow { gap: var(--vg-s-4); flex-wrap: wrap; margin-bottom: var(--vg-s-2); }
    .eyebrow .st { text-transform: none; letter-spacing: 0; font-size: var(--vg-text-xs); font-weight: 600; }
    .now { min-height: 1.25em; }
    .fail { margin-top: var(--vg-s-2); }
    .clock { text-align: right; flex: none; }
    .clock b { display: block; font: 500 var(--vg-text-xl) / 1 var(--vg-font-mono); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
    .clock .caps { display: block; margin-top: var(--vg-s-2); }

    /* The scroller keeps 4px of room so focus rings are not clipped. */
    .scroller { overflow-x: auto; overflow-y: hidden; margin: -4px; padding: 4px; scrollbar-width: thin; }
    .track { display: flex; }
    .stop { min-width: 0; max-width: 100%; }
    .stn { position: relative; flex: 1 1 0; min-width: ${CELL.full}px; --t: var(--vg-read); }
    .stn:last-child { flex: 0 1 ${CELL.full}px; }
    .stn[data-tier="write"] { --t: var(--vg-write); }
    .stn[data-tier="costly"] { --t: var(--vg-costly); }
    .track[data-d="mid"] .stn { min-width: ${CELL.mid}px; }
    .track[data-d="mid"] .stn:last-child { flex: 0 1 ${CELL.mid}px; }
    .track[data-d="lean"] .stn { min-width: ${CELL.lean}px; }
    .track[data-d="lean"] .stn:last-child { flex: 0 0 ${CELL.lean}px; }
    .track[data-d="dense"] .stn { min-width: ${CELL.dense}px; }
    .track[data-d="dense"] .stn:last-child { flex: 0 0 ${CELL.dense}px; }

    /* The line: from this station's centre to the next one's. A travelled segment is drawn whole and
       at once (no growing bar that a paused or hidden page could leave half drawn). */
    .stn:not(:last-child)::before {
      content: ""; position: absolute; left: 11px; width: 100%; top: 32px; height: 2px; background: var(--vg-line-strong);
    }
    .stn[data-next="waiting"]::before, .stn[data-next="skipped"]::before, .stn[data-s="failed"]::before {
      background: repeating-linear-gradient(90deg, var(--vg-line-strong) 0 4px, transparent 4px 8px);
    }
    .stn[data-fill]:not(:last-child)::before { top: 31px; height: 4px; background: var(--vg-fg); }

    .stop {
      position: relative; z-index: 1; display: block; width: 100%; text-align: left; cursor: pointer;
      border: 0; background: none; padding: 0 var(--vg-s-5) var(--vg-s-3) 0; border-radius: var(--vg-radius);
    }
    .top { display: flex; align-items: baseline; gap: var(--vg-s-3); height: 16px; margin-bottom: var(--vg-s-3); font-size: var(--vg-text-2xs); color: var(--vg-fg-3); white-space: nowrap; }
    .top .dur { color: var(--vg-fg-2); }
    .top .live { color: var(--vg-ink); font-weight: 600; }

    /* Station shapes are SVG outlines (see SHAPE): nothing here reads a radius token. */
    .node { position: relative; display: grid; place-items: center; width: 22px; height: 22px; color: var(--vg-surface); }
    .node .shape, .node .ring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .shape { fill: var(--vg-surface); stroke: var(--t); stroke-width: 2.2; stroke-linejoin: round; transition: transform var(--vg-dur-1) var(--vg-ease-out); transform-origin: center; }
    .node .vg-i { position: relative; }
    .stop:hover .node .shape { transform: scale(1.12); }

    .stn[data-s="done"] .shape { fill: var(--t); }
    /* Failed is not a filled station with another glyph: it is hollow, drawn heavier in the failure
       colour, and the line stops at a buffer bar right after it. */
    .stn[data-s="failed"] .node { color: var(--vg-fail); }
    .stn[data-s="failed"] .shape { fill: var(--vg-fail-soft); stroke: var(--vg-fail); stroke-width: 3.2; }
    .stn[data-s="failed"] .node::after { content: ""; position: absolute; left: 28px; top: 1px; width: 3px; height: 20px; background: var(--vg-fail); }
    .stn[data-s="failed"] .top { color: var(--vg-fail); font-weight: 600; }
    .stn[data-s="skipped"] .shape { stroke-dasharray: 3 2.5; stroke: var(--vg-line-strong); }
    .stn[data-s="skipped"] .node { color: var(--vg-fg-3); }
    .stn[data-s="waiting"] .node, .stn[data-held] .node { color: var(--vg-costly); }
    /* Running: the same outline again, small and filled, in the middle of the station. */
    .node .core { position: relative; width: 9px; height: 9px; fill: var(--t); stroke: none; }

    /* Running: one ring leaves the station. Waiting: a second, still outline. */
    .ring { fill: none; stroke: var(--t); stroke-width: 2.2; pointer-events: none; transform-origin: center; }
    .stn[data-s="running"] .ring { animation: vg-live-pulse calc(var(--vg-dur-3) * 5) var(--vg-ease-out) infinite; }
    .stn[data-s="waiting"] .node .ring, .stn[data-held] .node .ring { inset: -5px; width: calc(100% + 10px); height: calc(100% + 10px); stroke-width: 0.9; }
    .stn[data-held] .ring { stroke: var(--vg-costly); }
    @media (prefers-reduced-motion: reduce) {
      .stn[data-s="running"] .ring { animation: none; transform: scale(1.5); opacity: 0.4; }
    }

    .name {
      display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
      margin-top: var(--vg-s-4); font-size: var(--vg-text-xs); line-height: var(--vg-leading-tight); color: var(--vg-fg-2); overflow-wrap: anywhere;
    }
    .stn[data-s="done"] .name, .stn[data-s="failed"] .name { color: var(--vg-fg); }
    .stn[data-now] .name { color: var(--vg-fg); font-weight: 600; }
    /* The state or tier under the name is never cut: it wraps. */
    .kind { display: block; margin-top: var(--vg-s-1); font-size: var(--vg-text-2xs); font-weight: 600; line-height: var(--vg-leading-tight); color: var(--t); }
    .stn[data-s="failed"] .kind { color: var(--vg-fail); }
    .stn[data-s="waiting"] .kind, .stn[data-held] .kind { color: var(--vg-costly); }
    /* Skipped is not a risk: it is said in a neutral tone whatever the tier of the step. */
    .stn[data-s="skipped"] .kind { color: var(--vg-fg-2); }
    .top { overflow: hidden; }
    .stn:last-child .stop { padding-right: 0; }

    /* Compact (mid, lean, dense): a station is its number and its shape, which still tells the tier
       without colour. Only the current station is captioned, with its whole name and its state: the
       caption is wider than its station and opens towards the middle of the line, so it is never cut. */
    .cap { display: flex; flex-direction: column; align-items: flex-start; }
    .track:not([data-d="full"]) .cap { display: none; }
    .track:not([data-d="full"]) .stn[data-now] .cap { display: flex; }
    .track:not([data-d="full"]) .cap > * { display: block; flex: none; width: max-content; max-width: calc(50cqw - var(--vg-s-6)); -webkit-line-clamp: none; overflow: visible; }
    .track:not([data-d="full"]) .cap[data-side="end"] { align-items: flex-end; text-align: right; padding-right: var(--vg-s-2); }
    /* names="all": every station keeps its name, clamped under its own station; the state shows on the current one only. */
    :host([names="all"]) .track:not([data-d="full"]) .cap { display: flex; }
    :host([names="all"]) .track:not([data-d="full"]) .cap > * { width: auto; max-width: none; }
    :host([names="all"]) .track:not([data-d="full"]) .cap[data-side="end"] { align-items: flex-start; text-align: left; padding-right: 0; }
    :host([names="all"]) .track:not([data-d="full"]) .name { display: -webkit-box; -webkit-line-clamp: 3; overflow: hidden; font-size: var(--vg-text-2xs); }
    :host([names="all"]) .track:not([data-d="full"]) .stn:not([data-now]) .kind { display: none; }
    .track[data-d="dense"] .dur { display: none; }
    .track[data-d="mid"] .stop, .track[data-d="lean"] .stop { padding-right: var(--vg-s-3); }
    .track[data-d="dense"] .stop { padding-right: 0; }

    /* Selected: a short bar under the station, in the agent's colour. */
    .stop::after { content: ""; position: absolute; left: 0; bottom: 0; width: 22px; height: 2px; background: var(--vg-ink); transform: scaleX(0); transform-origin: left; transition: transform var(--vg-dur-2) var(--vg-ease-out); }
    .stop[aria-pressed="true"]::after { transform: scaleX(1); }
    .stop[aria-pressed="true"] .name { color: var(--vg-ink); }
    .track[data-d="lean"] .stop, .track[data-d="dense"] .stop { padding-bottom: var(--vg-s-4); }

    .read { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-5); margin-top: var(--vg-s-5); padding-top: var(--vg-s-5); border-top: var(--vg-border); min-height: 43px; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .read[data-key-only] { color: var(--vg-fg-3); font-size: var(--vg-text-2xs); min-height: 0; margin-top: var(--vg-s-4); padding-top: var(--vg-s-4); }
    .key[data-k="failed"] { color: var(--vg-fail); --t: var(--vg-fail); }
    .key[data-k="failed"] svg { fill: var(--vg-fail-soft); stroke-width: 4; }
    .read .what { color: var(--vg-fg); font-weight: 550; overflow-wrap: anywhere; }
    .key { display: inline-flex; align-items: center; gap: var(--vg-s-3); min-height: 24px; min-width: 24px; }
    .key svg { width: 12px; height: 12px; flex: none; fill: none; stroke: var(--t); stroke-width: 3; overflow: visible; }
    .key[data-tier="write"] { --t: var(--vg-write); }
    .key[data-tier="costly"] { --t: var(--vg-costly); }
    .key[data-tier="read"] { --t: var(--vg-read); }

    @container (max-width: 420px) {
      .head { align-items: flex-start; }
      .clock b { font-size: var(--vg-text-lg); }
    }
  `];

  connected() {
    this._timer = setInterval(() => {
      if ((this.steps || []).some((s) => s.status === 'running')) this.requestUpdate();
    }, 1000);
    this._ro = new ResizeObserver(() => this._measure());
    this._ro.observe(this);
    if (!this._wired) {
      this._wired = true;
      this.shadowRoot.addEventListener('focusin', (e) => {
        const id = e.target.closest?.('.stop')?.dataset.id;
        if (id && id !== this._focusId) { this._focusId = id; this._tabId = id; this.requestUpdate(); }
      });
      this.shadowRoot.addEventListener('focusout', () => {
        if (this._focusId) { this._focusId = null; this.requestUpdate(); }
      });
    }
  }
  disconnected() {
    clearInterval(this._timer);
    this._ro?.disconnect();
  }

  // Each density needs its own width per station; the track takes the richest one that fits.
  _measure() {
    const sc = this.$('.scroller');
    // the scroller carries 4px of padding on each side for the focus ring: not room for stations
    const room = sc ? sc.clientWidth - 8 : this.clientWidth;
    let fit = trackDensity(room, (this.steps || []).length, CELL);
    // Labels go before the line scrolls: if what is drawn still overflows, step down one level for this width.
    if (this._over?.room !== room) this._over = null;
    if (sc && fit === this._fit && fit !== 'dense' && !this._over && sc.scrollWidth > sc.clientWidth + 1) {
      this._over = { room, fit: DENSITIES[DENSITIES.indexOf(fit) + 1] };
    }
    if (this._over && DENSITIES.indexOf(this._over.fit) > DENSITIES.indexOf(fit)) fit = this._over.fit;
    if (fit !== this._fit) { this._fit = fit; this.requestUpdate(); }
    else this._follow(false);
  }

  /** The density in force: the `density` attribute when it names one, else what fits. */
  get shownDensity() {
    return DENSITIES.includes(this.density) ? this.density : this._fit || 'full';
  }
  get isDense() { return this.shownDensity === 'dense'; }

  render() {
    const steps = Array.isArray(this.steps) ? this.steps : [];
    const sum = trackSummary(steps, Date.now(), { blocked: this.blocked });
    const n = steps.length;
    if (!n) {
      return html`<div class="card body"><p class="caps">Run</p><p class="empty">No steps yet. The line is drawn when the agent proposes a plan.</p></div>`;
    }
    const cur = sum.step;
    const curId = sum.state === 'finished' ? null : cur?.id;
    const tabId = steps.some((s) => s.id === this._tabId) ? this._tabId : steps.some((s) => s.id === this.selected) ? this.selected : (cur || steps[0]).id;
    const shownId = this._focusId || this.selected;
    const shown = steps.find((s) => s.id === shownId);
    const headState = { running: 'running', waiting: 'waiting', blocked: 'blocked', failed: 'failed', finished: sum.skipped ? 'pending' : 'done' }[sum.state] || 'pending';
    const headIcon = { running: 'circle-dot', waiting: 'hand', blocked: 'hand', failed: 'circle-x', finished: sum.skipped ? 'circle-dash' : 'circle-check' }[sum.state] || 'circle';
    const clock = sum.state === 'running' && sum.elapsedMs != null
      ? { value: formatSpan(sum.elapsedMs), label: 'Elapsed' }
      : sum.state === 'finished' && sum.totalMs ? { value: formatSpan(sum.totalMs), label: 'Total' } : null;
    const heldId = sum.state === 'blocked' ? cur?.id : null;
    const d = this.shownDensity;
    const used = TIER_NAMES.filter((t) => steps.some((s) => tierOf(s) === t));
    const anyFailed = steps.some((s) => s.status === 'failed');

    return html`
      <div class="card body">
        <div class="head">
          <div class="grow">
            <p class="eyebrow caps">${sum.state === 'finished' ? '' : html`<span>${sum.position}</span>`}<span class="st" data-s="${headState}">${icon(headIcon, 14)} ${sum.word}</span></p>
            <p class="title now">${sum.state === 'finished' ? sum.closing : stepLine(cur)}</p>
            ${sum.state === 'failed' && cur.error ? html`<p class="err fail">${cur.error}</p>` : ''}
          </div>
          ${clock ? html`<p class="clock"><b class="span"><span class="sr-only">${clock.label} </span>${clock.value}</b><span class="caps" aria-hidden="true">${clock.label}</span></p>` : ''}
        </div>
        <div class="scroller">
          <ol class="track" role="list" data-d="${d}" aria-label="${this.label ? `Steps of ${this.label}` : 'Steps of this run'}" data-keydown="onTrackKey">
            ${steps.map((s, i) => {
              const st = statusOf(s);
              const tier = tierOf(s);
              const line = stepLine(s);
              return html`
                <li class="stn" data-key="${s.id}" data-tier="${tier}" data-s="${st}" ${s.id === curId ? html`data-now` : ''} ${s.id === heldId ? html`data-held` : ''}
                    ${segmentFilled(steps, i) ? html`data-fill` : ''} data-next="${steps[i + 1] ? statusOf(steps[i + 1]) : ''}">
                  <button class="stop" type="button" data-id="${s.id}" data-click="onStation" title="${line}"
                      tabindex="${s.id === tabId ? '0' : '-1'}" aria-pressed="${s.id === this.selected ? 'true' : 'false'}"
                      ${s.id === curId ? html`aria-current="step"` : ''}
                      aria-label="${stationText(s, i, n, stepTierLabel(s, this.approvals))}${s.id === heldId ? ` ${sum.word}.` : ''}">
                    <span class="top mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}${st === 'done' && s.durationMs ? html`<span class="dur span">${formatSpan(s.durationMs)}</span>` : st === 'running' && s.id === curId && sum.elapsedMs != null ? html`<span class="dur live span">${formatSpan(sum.elapsedMs)}</span>` : ''}</span>
                    <span class="node" aria-hidden="true">
                      ${shape(tier, 'shape')}
                      ${st === 'running' || st === 'waiting' || s.id === heldId ? shape(tier, 'ring') : ''}
                      ${st === 'done' ? icon('check', 12) : st === 'failed' ? icon('x', 12) : st === 'skipped' ? icon('minus', 10) : st === 'waiting' ? icon('pause', 10) : st === 'running' ? shape(tier, 'core') : ''}
                    </span>
                    <span class="cap" data-side="${captionSide(i, n)}" aria-hidden="true">
                      <span class="name">${s.label}</span>
                      <span class="kind">${st === 'waiting' || s.id === heldId ? WAITING_SHORT : st === 'failed' ? 'Failed' : st === 'skipped' ? 'Skipped' : stepTierLabel(s, this.approvals)}</span>
                    </span>
                  </button>
                </li>`;
            })}
          </ol>
        </div>
        ${shown ? html`
          <div class="read">
            <span class="mono faint">${String(steps.indexOf(shown) + 1).padStart(2, '0')}</span>
            <span class="what">${stepLine(shown, 6)}</span>
            <span class="tier" data-tier="${tierOf(shown)}">${stepTierLabel(shown, this.approvals)}</span>
            <span class="st" data-s="${statusOf(shown)}">${icon(STATUS[statusOf(shown)].icon, 14)}<span class="num">${STATUS[statusOf(shown)].label}${shown.durationMs ? `, ${formatSpan(shown.durationMs)}` : ''}</span></span>
          </div>`
        : this.legend === 'off' ? '' : html`
          <div class="read" data-key-only aria-label="Key">
            ${used.map((t) => html`<span class="key" data-tier="${t}">${shape(t)}${tierLabel(t)}</span>`)}
            ${anyFailed ? html`<span class="key" data-k="failed">${shape('read')}Failed</span>` : ''}
          </div>`}
      </div>
    `;
  }

  updated() {
    const steps = this.steps || [];
    const sum = trackSummary(steps, Date.now(), { blocked: this.blocked });
    const key = `${sum.index}:${sum.state}`;
    if (this._lastKey !== undefined && key !== this._lastKey && sum.state !== 'empty') {
 announce(sum.state === 'finished' ? `Run finished. ${sum.closing}.` : `${sum.position}, ${sum.word.toLowerCase()}: ${stepLine(sum.step)}`);
    }
    const moved = key !== this._lastKey || steps.length !== this._lastN;
    this._lastKey = key;
    this._lastN = steps.length;
    if (moved) { this._measure(); this._follow(this._seen); }
    this._seen = true;
  }

  // Keep the current station in view when the line is wider than its box.
  _follow(smooth) {
    const scroller = this.$('.scroller');
    const now = this.$('.stn[data-now]') || (trackSummary(this.steps).state === 'finished' ? this.$('.stn:last-child') : null);
    if (!scroller || !now || scroller.scrollWidth <= scroller.clientWidth) return;
    // Its caption can start well before the station: bring the whole of it in, not only the mark.
    const from = scroller.getBoundingClientRect().left - scroller.scrollLeft;
    const capLeft = Math.min(...[...now.querySelectorAll('.cap > *')].map((c) => c.getBoundingClientRect()).filter((r) => r.width).map((r) => r.left - from));
    const left = Math.max(0, Math.min(now.offsetLeft - scroller.clientWidth / 3, capLeft - 4));
    scroller.scrollTo({ left, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
  }

  onStation(_e, el) {
    const stepId = el.dataset.id;
    this._tabId = stepId;
    this.selected = this.selected === stepId ? '' : stepId;
    this.emit('vg-step-select', { stepId: this.selected || null });
  }

  onTrackKey(e) {
    const stops = this.$$('.stop');
    const i = stops.indexOf(this.shadowRoot.activeElement);
    if (i < 0) return;
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: stops.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const target = stops[Math.max(0, Math.min(stops.length - 1, to))];
    target.focus();
    target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
}

define('vg-run-track', VgRunTrack);
