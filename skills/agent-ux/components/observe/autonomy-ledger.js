// <vg-autonomy-ledger> — the audit trail of trust: every time someone gave a kind of task more or less
// autonomy, who did it, when, and what the record showed at that moment (runs, undo rate, edited
// approvals). One step line per task type, then the same thing as a table.
import { define, html, css, TIERS } from '../core/element.js';
import { tierLabel, tierName } from '../agent/_tiers.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, tipNode } from './_base.js';
import { ledgerLines, LEVELS, levelIndex, levelLabel, evidenceText, changeDirection, dateTime, dayShort, startOfWeek, DAY_MS, plural } from './_util.js';

const DIR = {
  raised: { label: 'Raised', icon: 'arrow-up' },
  lowered: { label: 'Lowered', icon: 'arrow-down' },
  set: { label: 'Set', icon: 'circle-dot' },
};
const ROW_H = 56;
const LEVEL_Y = [46, 37, 28, 19]; // watch … alone: higher on the page is more autonomy

const LABEL_W = 248; // the task-type column beside the lines, above 620px

export class VgAutonomyLedger extends VgObserveElement {
  static props = {
    /** [{ id, taskType, at, from?, to, by, evidence?: { runs, actions?, undone?, approvals?, edited? }, note? }] — level: watch | propose | approve | alone */
    entries: Array,
    /** [{ id, label, tier? }] in display order */
    taskTypes: Array,
    /** Start of the period shown (ms). Default: the first entry. */
    from: Number,
    /** End of the period shown (ms). Default: the last entry. */
    to: Number,
    /** Id of the highlighted entry */
    selected: String,
    /** Heading of the panel */
    heading: { type: String, default: 'Autonomy ledger' },
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .lines { padding: var(--vg-s-4) var(--vg-s-6) var(--vg-s-3); --label-w: ${LABEL_W}px; }
    .line { display: grid; grid-template-columns: var(--label-w) minmax(0, 1fr); align-items: center; border-bottom: var(--vg-border); }
    .line .ty { padding-right: var(--vg-s-5); min-width: 0; }
    .line .ty b { display: block; font-size: var(--vg-text-sm); font-weight: 600; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .line .ty span { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .axis { display: grid; grid-template-columns: var(--label-w) minmax(0, 1fr); }
    .step { fill: none; stroke: var(--vg-ink); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
    .guide { stroke: var(--vg-line); stroke-width: 1; stroke-dasharray: 1 4; }
    svg text.seg { fill: var(--vg-fg); font-weight: 600; paint-order: stroke; stroke: var(--vg-surface); stroke-width: 4px; stroke-linejoin: round; }
    .mk { fill: var(--vg-fg); stroke: var(--vg-surface); stroke-width: 1.5; paint-order: stroke; }
    [data-mark] { cursor: pointer; }
    [data-mark][aria-pressed="true"] .mk { fill: var(--vg-ink); }
    [data-mark][aria-pressed="true"] .ring { stroke: var(--vg-ink); }
    .ring { fill: none; stroke: transparent; stroke-width: 1.5; }
    .scale { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); padding: var(--vg-s-3) var(--vg-s-6) var(--vg-s-5); font-size: var(--vg-text-xs); color: var(--vg-fg-2); border-bottom: var(--vg-border); }
    .scale span { display: inline-flex; align-items: center; gap: var(--vg-s-3); }

    .t { --cols: 104px minmax(120px, 1fr) minmax(150px, 1.2fr) 110px minmax(180px, 1.7fr); }
    .hr, .tr { display: grid; grid-template-columns: var(--cols); column-gap: var(--vg-s-5); padding: 0 var(--vg-s-6); }
    .hr { align-items: center; min-height: 30px; border-bottom: var(--vg-border-w, 1px) solid var(--vg-line-strong); }
    .hr > div { font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3); }
    .tr { padding-top: var(--vg-s-4); padding-bottom: var(--vg-s-4); font-size: var(--vg-text-sm); align-items: start; }
    .tr + .tr { border-top: var(--vg-border); }
    .tr[data-sel] { background: var(--vg-ink-soft); box-shadow: inset 3px 0 0 var(--vg-ink); }
    .tr > div { min-width: 0; overflow-wrap: anywhere; }
    .when { font-variant-numeric: tabular-nums; color: var(--vg-fg-2); white-space: nowrap; }
    .chg { display: flex; gap: var(--vg-s-3); align-items: flex-start; }
    .chg svg { margin-top: 2px; }
    .chg b { font-weight: 600; }
    .chg small, .ev small { display: block; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .ev { font-variant-numeric: tabular-nums; }
    .lbl { display: none; }
    @container (max-width: 820px) {
      .hr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); min-height: 0; padding: 0; border: 0; }
      .tr { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); row-gap: var(--vg-s-3); }
      .tr > .c-ev { grid-column: 1 / -1; }
      .lbl { display: block; font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3); margin-bottom: var(--vg-s-1); }
    }
    @container (max-width: 620px) {
      .lines { --label-w: 0px; }
      .line { grid-template-columns: minmax(0, 1fr); padding-top: var(--vg-s-3); }
      .line .ty { padding-right: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-4); }
      .line .ty span { margin-top: 0; }
      .axis > :first-child { display: none; }
      .axis { grid-template-columns: minmax(0, 1fr); }
    }
    @container (max-width: 460px) {
      .head, .lines, .scale, .hr, .tr { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
    }
  `];

  get range() {
    const at = (this.entries || []).map((e) => e.at);
    const from = this.from || (at.length ? Math.min(...at) : 0);
    const to = this.to || (at.length ? Math.max(...at) + DAY_MS : from + DAY_MS);
    return { from, to: Math.max(to, from + 1) };
  }

  typeLabel(id) {
    return (this.taskTypes || []).find((t) => t.id === id)?.label || id;
  }

  tip(e) {
    const dir = changeDirection(e);
    const head = dir === 'set' ? `Set to ${levelLabel(e.to)}` : `${DIR[dir].label} from ${levelLabel(e.from)} to ${levelLabel(e.to)}`;
    return [`${dateTime(e.at)} · ${e.by || 'Unknown'}`, head, e.evidence ? `At the time: ${evidenceText(e.evidence)}` : '', e.note || ''].filter(Boolean).join('\n');
  }

  render() {
    const entries = this.entries || [];
    const types = this.taskTypes?.length ? this.taskTypes : [...new Set(entries.map((e) => e.taskType))].map((id) => ({ id, label: id }));
    if (!entries.length) {
      return html`<section class="panel" aria-label="${this.heading}"><header class="head"><h3 class="title">${this.heading}</h3></header>
        <p class="empty"><strong>No change recorded</strong>Each time someone raises or lowers what the agent may do alone, it is written here with the evidence at that moment.</p></section>`;
    }
    const { from, to } = this.range;
    const lines = ledgerLines(entries, types, { from, to });
    const narrow = this.hostWidth <= 620;
    const pad = this.hostWidth <= 460 ? 24 : 32;
    const W = Math.max(180, this.hostWidth - pad - 2 - (narrow ? 0 : LABEL_W));
    const R = 6; // room for the last marker
    const x = (t) => 4 + ((t - from) / (to - from)) * (W - 4 - R);
    const weeks = [];
    for (let t = startOfWeek(from); t <= to; t += 7 * DAY_MS) if (t >= from) weeks.push(t);
    const everyWeek = (W / Math.max(1, weeks.length)) >= 52 ? 1 : 2;
    const changes = entries.filter((e) => changeDirection(e) !== 'set').length;
    const sorted = [...entries].sort((a, b) => b.at - a.at);

    return html`
      <section class="panel" aria-label="${this.heading}">
        <header class="head">
          <h3 class="title">${this.heading}</h3>
          <p class="sub">${dayShort(from)} to ${dayShort(to)} · ${plural(types.length, 'task type')} · ${plural(changes, 'change')} after the first setting</p>
        </header>
        <div class="lines">
          ${lines.map((l) => {
            const cur = l.current;
            return html`<div class="line" data-key="l-${l.taskType.id}">
              <div class="ty"><b>${l.taskType.label}</b><span>${l.taskType.tier ? html`<span class="tier" data-tier="${tierName(l.taskType.tier)}">${tierLabel(l.taskType.tier)}</span>` : ''}${cur ? html`Now: ${levelLabel(cur).toLowerCase()}` : 'No setting yet'}</span></div>
              <svg class="chart" width="${W}" height="${ROW_H}" viewBox="0 0 ${W} ${ROW_H}" role="group" aria-label="${l.taskType.label}: autonomy over time. ${l.segments.map((s) => `${levelLabel(s.level)} from ${dayShort(s.start)}`).join(', ')}.">
                ${weeks.map((t) => html`<line class="gridline" x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="6" y2="${ROW_H}"/>`)}
                ${l.segments.length
                  ? html`<path class="step" d="${l.segments.map((s, i) => {
                      const y = LEVEL_Y[levelIndex(s.level)];
                      return `${i === 0 ? `M${x(s.start).toFixed(1)} ${y}` : `V${y}`}H${x(s.end).toFixed(1)}`;
                    }).join('')}"/>`
                  : ''}
                ${l.segments.map((s) => {
                  const y = LEVEL_Y[levelIndex(s.level)];
                  const room = x(s.end) - x(s.start);
                  // The full name if it clears the next marker, else the short one, else none: never a clipped label.
                  const fits = (t) => room > t.length * 6.4 + 22;
                  const full = levelLabel(s.level);
                  const short = LEVELS[levelIndex(s.level)].short;
                  const name = fits(full) ? full : fits(short) ? short : '';
                  return name ? html`<text class="seg" x="${(x(s.start) + 9).toFixed(1)}" y="${y - 6}">${name}</text>` : '';
                })}
                <g data-marks>
                  ${l.changes.map((e, i) => {
                    const cx = x(e.at);
                    const cy = LEVEL_Y[levelIndex(e.to)];
                    const shape = e.direction === 'raised' ? `M${cx} ${cy - 5.5}l5 8.5h-10z` : e.direction === 'lowered' ? `M${cx} ${cy + 5.5}l5 -8.5h-10z` : '';
                    return html`<g data-mark tabindex="${i === l.changes.length - 1 ? '0' : '-1'}" role="button" aria-pressed="${e.id === this.selected ? 'true' : 'false'}"
                      aria-label="${this.tip(e).replace(/\n/g, '. ')}" data-tip="${this.tip(e)}" data-click="onLedgerMark" data-id="${e.id}">
                      <rect class="hit" x="${(cx - 12).toFixed(1)}" y="${cy - 12}" width="24" height="24" rx="3"/>
                      <circle class="ring" cx="${cx.toFixed(1)}" cy="${cy}" r="9"/>
                      ${shape ? html`<path class="mk" data-tip-anchor d="${shape}"/>` : html`<circle class="mk" data-tip-anchor cx="${cx.toFixed(1)}" cy="${cy}" r="3.5"/>`}
                    </g>`;
                  })}
                </g>
              </svg>
            </div>`;
          })}
          <div class="axis" aria-hidden="true">
            <span></span>
            <svg class="chart" width="${W}" height="18" viewBox="0 0 ${W} 18">
              ${weeks.map((t, i) => (i % everyWeek === 0 ? html`<text x="${x(t).toFixed(1)}" y="13" text-anchor="${x(t) < 16 ? 'start' : 'middle'}">${dayShort(t)}</text>` : ''))}
            </svg>
          </div>
        </div>
        <p class="scale" aria-hidden="true">
          <span>A higher line is more autonomy: ${LEVELS.map((l) => l.label.toLowerCase()).join(' → ')}</span>
          <span><svg width="12" height="12" viewBox="-6 -6 12 12"><path class="mk" d="M0 -5.500l5 8.500h-10z"/></svg>Raised</span>
          <span><svg width="12" height="12" viewBox="-6 -6 12 12"><path class="mk" d="M0 5.500l5 -8.500h-10z"/></svg>Lowered</span>
          <span><svg width="12" height="12" viewBox="-6 -6 12 12"><circle class="mk" r="3.500"/></svg>First setting</span>
        </p>

        <div class="t" role="table" aria-label="Every autonomy change, newest first" aria-rowcount="${sorted.length + 1}">
          <div class="hr" role="row">
            <div role="columnheader">When</div><div role="columnheader">Task type</div><div role="columnheader">Change</div><div role="columnheader">By</div><div role="columnheader">Evidence at the time</div>
          </div>
          ${sorted.map((e) => {
            const dir = changeDirection(e);
            return html`<div class="tr" role="row" data-key="e-${e.id}" data-entry="${e.id}" ${e.id === this.selected ? html`data-sel` : ''}>
              <div class="when" role="cell"><span class="lbl" aria-hidden="true">When</span>${dateTime(e.at)}</div>
              <div role="cell"><span class="lbl" aria-hidden="true">Task type</span>${this.typeLabel(e.taskType)}</div>
              <div role="cell"><span class="lbl" aria-hidden="true">Change</span>
                <div class="chg">${icon(DIR[dir].icon, 14)}<span><b>${DIR[dir].label}${dir === 'set' ? ` to ${levelLabel(e.to).toLowerCase()}` : ''}</b>${dir === 'set' ? '' : html`<small>${levelLabel(e.from)} → ${levelLabel(e.to)}</small>`}</span></div>
              </div>
              <div role="cell"><span class="lbl" aria-hidden="true">By</span>${e.by || 'Unknown'}</div>
              <div class="c-ev ev" role="cell"><span class="lbl" aria-hidden="true">Evidence at the time</span>${e.evidence ? evidenceText(e.evidence) : html`<span class="faint">None: first setting</span>`}${e.note ? html`<small>${e.note}</small>` : ''}</div>
            </div>`;
          })}
        </div>
      </section>
      ${tipNode()}
    `;
  }

  onLedgerMark(e, el) {
    const entry = (this.entries || []).find((x) => x.id === el.dataset.id);
    if (!entry) return;
    this.selected = this.selected === entry.id ? '' : entry.id;
    this.emit('vg-ledger-select', { id: this.selected || null, entry: this.selected ? entry : null });
    if (this.selected) {
      this.update();
      this.$(`.tr[data-entry="${CSS.escape(entry.id)}"]`)?.scrollIntoView({ block: 'nearest' });
    }
  }
}

define('vg-autonomy-ledger', VgAutonomyLedger);
