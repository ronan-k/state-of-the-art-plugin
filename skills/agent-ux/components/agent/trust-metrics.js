// <vg-trust-metrics> — is the agent earning its autonomy? Five measures as one instrument panel:
// a figure, its trend, which way is good, and the same thing as a plain sentence.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, trustRows, sparkPoints, undoReading, undoFlag, pct, plural } from './_after-util.js';

const DIR = { improving: { label: 'Improving', s: 'ok' }, worsening: { label: 'Getting worse', s: 'warn' }, steady: { label: 'Steady', s: 'queued' } };

export class VgTrustMetrics extends VgElement {
  static props = {
    /**
     * { period, runs,
     *   plans: { proposed, acceptedUnchanged, trend? },
     *   undo: [{ type, actions, undone }], undoTrend?,
     *   escalations: { total, succeeded, trend? },
     *   stops: { runs, stopped, trend? },
     *   why: { runs, requests, trend? } }   trend: numbers, oldest first
     */
    metrics: Object,
    /** Undo share (0 to 1) from which a task type is flagged */
    flagAt: { type: Number, default: 0.15 },
  };

  static styles = [afterStyles(), css`
    .inst { overflow: hidden; }
    .top { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-5) var(--vg-s-6); border-bottom: var(--vg-border); }
    .top h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    .top p { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .m { display: grid; grid-template-columns: 5.5ch minmax(0, 1fr) 84px 132px; gap: var(--vg-s-6); align-items: center; padding: var(--vg-s-4) var(--vg-s-6); border-bottom: var(--vg-border); }
    .val { font: 600 var(--vg-text-xl) / 1 var(--vg-font-mono); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
    .val small { font: 500 var(--vg-text-md) / 1 var(--vg-font-sans); color: var(--vg-fg-2); margin-left: 2px; letter-spacing: 0; }
    .name { font-weight: 550; font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); }
    .read { font-size: var(--vg-text-sm); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .flag { display: inline-flex; align-items: center; gap: var(--vg-s-2); color: var(--vg-warn); font-weight: 550; font-size: var(--vg-text-xs); }
    .read .flag { margin-left: var(--vg-s-4); }
    .spark { color: var(--vg-fg-2); display: block; }
    .spark .dot { fill: var(--vg-fg); stroke: var(--vg-surface); }
    .dirc { font-size: var(--vg-text-xs); color: var(--vg-fg-3); display: grid; gap: var(--vg-s-1); justify-items: start; }
    .want { display: inline-flex; align-items: center; gap: var(--vg-s-2); }

    .types { padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); }
    .types h4 { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-4); margin-bottom: var(--vg-s-3); }
    .types h4 .n { font-size: var(--vg-text-xs); color: var(--vg-fg-3); font-weight: 400; letter-spacing: 0; text-transform: none; }
    .t { display: grid; grid-template-columns: minmax(120px, 240px) minmax(60px, 1fr) 5ch 72px; gap: var(--vg-s-5); align-items: center; padding: var(--vg-s-3) 0; border-top: var(--vg-border); font-size: var(--vg-text-sm); min-height: 40px; }
    .t .ty { font-weight: 550; overflow-wrap: anywhere; }
    .t .ty small { display: block; font-weight: 400; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .bar { position: relative; height: 8px; background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); box-shadow: inset 0 0 0 1px var(--vg-line); }
    .bar i { position: absolute; left: 0; top: 0; bottom: 0; min-width: 2px; background: var(--vg-fg-3); border-radius: var(--vg-radius-sm) 0 0 var(--vg-radius-sm); }
    .t[data-flag] .bar i { background: var(--vg-warn); }
    .bar b { position: absolute; top: -3px; bottom: -3px; width: 2px; background: var(--vg-fg); }
    .t .pc { text-align: right; font-family: var(--vg-font-mono); font-size: var(--vg-text-sm); }
    .t .act { display: flex; justify-content: flex-end; }
    .t .ty .flag { display: flex; margin-top: var(--vg-s-1); }
    .legend { font-size: var(--vg-text-xs); color: var(--vg-fg-3); margin-top: var(--vg-s-4); display: flex; align-items: center; gap: var(--vg-s-3); }
    .legend b { width: 2px; height: 12px; background: var(--vg-fg); }
    .none { padding: var(--vg-s-5) var(--vg-s-6); }
    @container (max-width: 640px) {
      .m { grid-template-columns: 5.5ch minmax(0, 1fr) 84px; gap: var(--vg-s-5); }
      .dirc { grid-column: 2 / -1; display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-5); }
      .t { grid-template-columns: minmax(0, 1fr) 64px 5ch; grid-template-areas: "ty bar pc" "act act act"; row-gap: var(--vg-s-3); }
      .t .ty { grid-area: ty; } .t .bar { grid-area: bar; } .t .pc { grid-area: pc; }
      .t .act { grid-area: act; justify-content: flex-start; }
      .t:not([data-flag]) .act { display: none; }
    }
    @container (max-width: 400px) {
      .top, .m, .types { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
      .m { grid-template-columns: 5.5ch minmax(0, 1fr); }
      .spark { display: none; }
    }
  `];

  spark(series) {
    const W = 84, H = 24;
    const pts = sparkPoints(series, W, H);
    if (pts.length < 2) return html`<svg class="spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M1 ${H / 2}H${W - 1}" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3" fill="none"/></svg>`;
    const [lx, ly] = pts[pts.length - 1];
    return html`<svg class="spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
      <circle class="dot" cx="${lx}" cy="${ly}" r="2.5" stroke-width="1"/>
    </svg>`;
  }

  render() {
    const m = this.metrics;
    const rows = trustRows(m || {}, this.flagAt);
    if (!m || !rows.length) {
      return html`<section class="panel inst" aria-label="Trust measures"><header class="top"><h3>Trust measures</h3></header>
        <p class="empty none"><strong>Not enough runs yet</strong>These measures appear after the agent has proposed a plan and acted at least once.</p></section>`;
    }
    const types = m.undo || [];
    const scale = Math.max(this.flagAt * 2, ...types.map((r) => (r.actions ? r.undone / r.actions : 0)), 0.01);
    return html`
      <section class="panel inst" aria-label="Trust measures">
        <header class="top">
          <h3>Trust measures</h3>
          <p>${[m.period, Number.isFinite(m.runs) ? plural(m.runs, 'run') : ''].filter(Boolean).join(' · ')}</p>
        </header>
        <div role="list">
          ${rows.map((r) => {
            const d = DIR[r.direction];
            return html`
              <div class="m" role="listitem" data-key="m-${r.key}">
                <div class="val" aria-hidden="true">${r.value}${r.unit ? html`<small>${r.unit}</small>` : ''}</div>
                <div>
                  <div class="name">${r.label}</div>
                  <div class="read">${r.reading}${r.flag ? html`<span class="flag">${icon('alert', 12)} ${r.flag}</span>` : ''}</div>
                </div>
                ${this.spark(r.trend)}
                <div class="dirc">
                  <span class="want">${icon(r.better === 'up' ? 'arrow-up' : 'arrow-down', 12)} ${r.better === 'up' ? 'Higher is better' : 'Lower is better'}</span>
                  ${d ? html`<span class="state" data-s="${d.s}">${d.label}</span>` : html`<span>No trend yet</span>`}
                </div>
              </div>`;
          })}
        </div>

        ${types.length
          ? html`<div class="types">
              <h4><span class="caps">Undone, by task type</span><span class="n">A type undone often is doing things people do not want: give it less autonomy.</span></h4>
              <div role="list">
                ${types.map((r) => {
                  const share = r.actions ? r.undone / r.actions : 0;
                  const flagged = undoFlag(r, this.flagAt);
                  return html`
                    <div class="t" role="listitem" data-key="t-${r.type}" ${flagged ? html`data-flag` : ''}>
                      <div class="ty">${r.type}<small>${undoReading(r)}</small>${flagged ? html`<span class="flag">${icon('alert', 12)} Consider lowering autonomy</span>` : ''}</div>
                      <div class="bar" aria-hidden="true"><i style="width:${Math.min(100, (share / scale) * 100).toFixed(1)}%"></i><b style="left:${((this.flagAt / scale) * 100).toFixed(1)}%"></b></div>
                      <div class="pc num">${pct(r.undone, r.actions)}%</div>
                      <div class="act">${flagged
                        ? html`<button class="btn btn-sm" data-click="lower" data-type="${r.type}" aria-label="Review autonomy for ${r.type}">Review</button>`
                        : ''}</div>
                    </div>`;
                })}
              </div>
              <p class="legend"><b aria-hidden="true"></b> Flag line: ${Math.round(this.flagAt * 100)}% of a type's actions undone</p>
            </div>`
          : ''}
      </section>
    `;
  }

  lower(e, el) {
    const row = (this.metrics.undo || []).find((r) => r.type === el.dataset.type);
    this.emit('vg-autonomy-review', { type: row.type, actions: row.actions, undone: row.undone });
  }
}

define('vg-trust-metrics', VgTrustMetrics);
