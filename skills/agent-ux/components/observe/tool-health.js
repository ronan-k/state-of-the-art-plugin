// <vg-tool-health> — one row per tool: how often it is called, how often it fails, how slow its slowest
// calls are and how that moved, how often it needs a person, and how often that person changed or refused
// what the agent proposed. A tool whose approvals are often edited is a design problem, and the row says so
// in a sentence.
import { define, html, css, TIERS } from '../core/element.js';
import { tierLabel, tierName } from '../agent/_tiers.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, tipNode } from './_base.js';
import { toolHealth, sparkPoints, fmtMs, pct, countOf, plural, dayShort } from './_util.js';
import { NEUTRAL } from './_palette.js';

const HEADS = ['Tool', 'Calls', 'Errors', 'p95 latency', 'Needs approval', 'Approvals changed'];

const SPARK_PERIODS = 12;

export class VgToolHealth extends VgObserveElement {
  static props = {
    /** [{ tool, tier, ms, status: 'ok'|'failed'|'timeout', at, approval?: 'approved'|'edited'|'refused'|'expired', called?: false }] */
    calls: Array,
    /** Share of approvals edited (or refused) from which a tool is flagged, 0 to 1 */
    flagAt: { type: Number, default: 0.25 },
    /** Fewest approvals before a pattern is called */
    minApprovals: { type: Number, default: 8 },
    /** Heading of the panel */
    heading: { type: String, default: 'Tool health' },
  };

  static styles = [observeStyles(), css`
    .panel { overflow: hidden; }
    .t { --cols: minmax(150px, 1.4fr) 56px minmax(104px, 0.9fr) minmax(216px, 1.3fr) minmax(104px, 0.9fr) minmax(130px, 1.1fr); }
    .hr, .tr { display: grid; grid-template-columns: var(--cols); column-gap: var(--vg-s-5); align-items: center; padding: 0 var(--vg-s-6); }
    .hr { border-bottom: var(--vg-border-w, 1px) solid var(--vg-line-strong); min-height: 30px; }
    .hr > div { font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3); }
    .rowgroup + .rowgroup { border-top: var(--vg-border); }
    .tr { padding-top: var(--vg-s-4); padding-bottom: var(--vg-s-4); font-size: var(--vg-text-sm); font-variant-numeric: tabular-nums; }
    .tr > div { min-width: 0; }
    .name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-4); font-weight: 600; }
    .name .mono { overflow-wrap: anywhere; }
    .num { text-align: right; }
    .hr .num { text-align: right; }
    .big { font-weight: 600; }
    small { display: block; font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .ebar { display: block; height: 4px; margin-top: var(--vg-s-2); background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); overflow: hidden; max-width: 120px; }
    .ebar i { display: block; height: 100%; min-width: 2px; background: var(--vg-fail); }
    .lat { display: flex; align-items: center; gap: var(--vg-s-4); }
    .lat .v { min-width: 6ch; }
    .range { order: 2; display: grid; align-content: space-between; height: 24px; font-size: var(--vg-text-2xs); line-height: 1; color: var(--vg-fg-3); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .note { padding: var(--vg-s-4) var(--vg-s-6); border-top: var(--vg-border); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .spark { flex: none; display: block; overflow: visible; border-radius: var(--vg-radius-sm); }
    .spark polyline { fill: none; stroke: ${NEUTRAL}; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
    .spark .last { fill: var(--vg-fg); stroke: var(--vg-surface); stroke-width: 1; }
    .spark .peak { fill: var(--vg-surface); stroke: var(--vg-fg); stroke-width: 1.5; }
    .spark:focus-visible { outline: 2px solid var(--vg-ink); outline-offset: 2px; box-shadow: none; }
    .flag { display: flex; gap: var(--vg-s-4); align-items: flex-start; margin: 0 var(--vg-s-6) var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-5); background: var(--vg-warn-soft); border-left: 3px solid var(--vg-warn); border-radius: var(--vg-radius-sm); font-size: var(--vg-text-sm); }
    .flag svg { color: var(--vg-warn); margin-top: 2px; }
    .flagged .chg { color: var(--vg-warn); font-weight: 600; }
    .lbl { display: none; }
    @container (max-width: 860px) {
      .hr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); min-height: 0; padding: 0; border: 0; }
      .tr { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: var(--vg-s-4); align-items: start; }
      .tr > .c-name { grid-column: 1 / -1; }
      .tr > .c-lat { grid-column: span 2; }
      .num { text-align: left; }
      .lbl { display: block; font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3); margin-bottom: var(--vg-s-1); }
    }
    @container (max-width: 460px) {
      .head, .hr, .tr { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .flag { margin-left: var(--vg-s-5); margin-right: var(--vg-s-5); }
      .tr { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .tr > .c-lat { grid-column: 1 / -1; }
    }
  `];

  spark(row) {
    const W = 84;
    const H = 24;
    const pts = sparkPoints(row.p95Series, W, H);
    const known = row.p95Series.filter((v) => v != null);
    if (pts.length < 2) return '';
    const peak = pts.reduce((a, b) => (b[2] > a[2] ? b : a));
    const last = pts[pts.length - 1];
    const lo = Math.min(...known);
    const hi = Math.max(...known);
    const steady = hi < lo * 1.6;
    const text = `p95 of ${row.tool} over ${row.p95Series.length} periods, oldest first: between ${fmtMs(lo)} and ${fmtMs(hi)}; ${fmtMs(last[2])} in the latest.${steady ? '' : ` It peaked in period ${peak[3] + 1}.`}`;
    return html`<span class="range" aria-hidden="true"><span>${fmtMs(hi)}</span><span>${fmtMs(lo)}</span></span><svg class="spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="${text}"
      data-tip="${`p95 over time, oldest first\nLowest ${fmtMs(lo)} · highest ${fmtMs(hi)}\nLatest ${fmtMs(last[2])}`}">
      <line class="baseline" x1="0" x2="${W}" y1="${H - 2.5}" y2="${H - 2.5}"/>
      <polyline points="${pts.map((p) => `${p[0]},${p[1]}`).join(' ')}"/>
      ${!steady && peak !== last ? html`<circle class="peak" cx="${peak[0]}" cy="${peak[1]}" r="2.5"/>` : ''}
      <circle class="last" cx="${last[0]}" cy="${last[1]}" r="2.5"/>
    </svg>`;
  }

  render() {
    const rows = toolHealth(this.calls || [], { smellAt: this.flagAt, minApprovals: this.minApprovals, buckets: SPARK_PERIODS });
    const times = (this.calls || []).map((c) => c.at).filter(Number.isFinite);
    const t0 = Math.min(...times);
    const t1 = Math.max(...times);
    if (!rows.length) {
      return html`<section class="panel" aria-label="${this.heading}"><header class="head"><h3 class="title">${this.heading}</h3></header>
        <p class="empty"><strong>No tool call recorded</strong>Tools appear here after the agent has called them at least once.</p></section>`;
    }
    const scale = Math.max(0.1, ...rows.map((r) => r.errorRate));
    const flagged = rows.filter((r) => r.flag).length;
    const total = rows.reduce((s, r) => s + r.calls, 0);
    return html`
      <section class="panel" aria-label="${this.heading}">
        <header class="head">
          <h3 class="title">${this.heading}</h3>
          <p class="sub">${plural(rows.length, 'tool')} · ${total.toLocaleString('en')} calls${flagged ? html` · <span class="state" data-s="warn">${icon('alert', 12)} ${plural(flagged, 'tool')} to look at</span>` : ''}</p>
        </header>
        <div class="t" role="table" aria-label="Health of each tool" aria-rowcount="${rows.length + 1}">
          <div class="hr" role="row">
            ${HEADS.map((h, i) => html`<div role="columnheader" class="${i === 1 ? 'num' : ''}">${h}</div>`)}
          </div>
          ${rows.map((r) => html`
            <div class="rowgroup ${r.flag ? 'flagged' : ''}" data-key="${r.tool}">
              <div class="tr" role="row">
                <div class="c-name" role="cell"><div class="name"><span class="mono">${r.tool}</span>${r.tier ? html`<span class="tier" data-tier="${tierName(r.tier)}">${tierLabel(r.tier)}</span>` : ''}</div></div>
                <div class="num" role="cell"><span class="lbl" aria-hidden="true">Calls</span><span class="big">${r.calls.toLocaleString('en')}</span></div>
                <div role="cell"><span class="lbl" aria-hidden="true">Errors</span>
                  <span class="big">${(r.errorRate * 100).toFixed(r.errorRate < 0.1 ? 1 : 0)}%</span>
                  <span class="ebar" aria-hidden="true"><i style="width:${r.errors ? ((r.errorRate / scale) * 100).toFixed(1) : 0}%;${r.errors ? '' : 'display:none'}"></i></span>
                  <small>${r.errors ? `${countOf(r.errors, r.calls)}${r.timeouts ? `, ${r.timeouts} timed out` : ''}` : 'no failed call'}</small>
                </div>
                <div class="c-lat" role="cell"><span class="lbl" aria-hidden="true">p95 latency</span>
                  <div class="lat"><span class="v"><span class="big">${fmtMs(r.p95)}</span><small>median ${fmtMs(r.p50)}</small></span>${this.spark(r)}</div>
                </div>
                <div role="cell"><span class="lbl" aria-hidden="true">Needs approval</span>
                  ${r.asked ? html`<span class="big">${pct(r.asked, r.calls + r.refused)}%</span><small>${countOf(r.asked, r.calls + r.refused)} requests</small>` : html`<span class="faint">Never asks</span>`}
                </div>
                <div role="cell"><span class="lbl" aria-hidden="true">Approvals changed</span>
                  ${r.asked
                    ? html`<span class="big chg">${pct(r.edited, r.asked)}% edited</span><small>${countOf(r.edited, r.asked)} edited, ${r.refused} refused</small>`
                    : html`<span class="faint" aria-label="not applicable">–</span>`}
                </div>
              </div>
              ${r.flag ? html`<p class="flag" role="note">${icon('alert', 14)}<span>${r.flag}</span></p>` : ''}
            </div>`)}
        </div>
        <p class="note">Trend lines: p95 latency in ${SPARK_PERIODS} equal periods from ${dayShort(t0)} to ${dayShort(t1)}, oldest on the left. Each line is scaled to its own tool; its highest and lowest values are written beside it. An open dot marks a peak, the filled dot the latest period.</p>
      </section>
      ${tipNode()}
    `;
  }
}

define('vg-tool-health', VgToolHealth);
