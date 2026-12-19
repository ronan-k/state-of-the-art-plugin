// <vg-cost-chart> — spend over time as stacked bars (model and tools, or one series per agent) against a
// budget line. The y axis starts at zero, quiet days are drawn as zero rather than skipped, the totals are
// written out, and each bar opens the runs behind it.
import { define, html, css, nextId, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, tipNode, segmented, fmtCost } from './_base.js';
import { costBuckets, niceTicks, plural, clamp } from './_util.js';
import { seriesColor, selectedColor } from './_palette.js';

export class VgCostChart extends VgObserveElement {
  static props = {
    /** [{ startedAt, agent, cost: { model, tools } }] */
    runs: Array,
    /** Budget for one day, in the same currency. 0: no budget line. */
    budget: Number,
    /** day | week */
    period: { type: String, default: 'day' },
    /** category (model, tools) | agent */
    by: { type: String, default: 'category' },
    /** How many days back from `now` */
    days: { type: Number, default: 30 },
    /** End of the range in ms. Default: the latest run. */
    now: Number,
    /** Currency of the amounts */
    currency: { type: String, default: 'EUR' },
    /** Heading of the panel */
    heading: { type: String, default: 'Spend' },
    /** Start (ms) of the selected bar: it is the only one drawn in ink */
    selected: Number,
    /** Show the table under the chart */
    table: Boolean,
  };

  static styles = [observeStyles(), css`
    .plot { padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-4); }
    .key { margin-bottom: var(--vg-s-4); }
    .seg-wrap { display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    .budget { stroke: var(--vg-fg); stroke-width: 1.5; stroke-dasharray: 5 4; }
    svg text.budget-l { fill: var(--vg-fg); font-weight: 600; paint-order: stroke; stroke: var(--vg-surface); stroke-width: 4px; stroke-linejoin: round; }
    .over { fill: var(--vg-warn); }
    [data-mark] { cursor: pointer; }
    .lead { padding: 0 var(--vg-s-6) var(--vg-s-5); }
    .as-table { padding: 0 var(--vg-s-6) var(--vg-s-5); margin-top: 0; max-height: 320px; overflow: auto; }
    .ov { color: var(--vg-warn); font-weight: 600; }
    @container (max-width: 460px) {
      .head, .plot, .lead, .as-table { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
    }
  `];

  constructor() {
    super();
    this._uid = nextId('cost');
  }

  get data() {
    return costBuckets(this.runs || [], { period: this.period, by: this.by, now: this.now || undefined, days: this.days });
  }

  budgetOf(bucket) {
    return this.budget ? this.budget * (this.period === 'week' ? 7 : 1) : 0;
  }

  render() {
    const cur = this.currency;
    const d = this.data;
    const has = d.total > 0;
    const perBucket = this.budgetOf();
    const over = perBucket ? d.buckets.filter((b) => b.total > perBucket) : [];
    const top = d.buckets.reduce((m, b) => (b.total > (m?.total ?? -1) ? b : m), null);
    const unit = this.period === 'week' ? 'week' : 'day';

    const W = Math.max(240, this.hostWidth - (this.hostWidth <= 460 ? 24 : 32) - 2);
    const H = this.hostWidth <= 460 ? 180 : 220;
    const m = { l: 44, r: 6, t: 18, b: 22 };
    const pw = W - m.l - m.r;
    const ph = H - m.t - m.b;
    const ticks = niceTicks(Math.max(d.max, perBucket * 1.05), 4);
    const yMax = ticks[ticks.length - 1];
    const y = (v) => m.t + ph - (v / yMax) * ph;
    const n = d.buckets.length || 1;
    const band = pw / n;
    const bw = clamp(band * 0.68, 2, 30);
    // The budget label sits on the line, at whichever end no bar reaches up into it.
    const budgetText = perBucket ? `Budget ${fmtCost(perBucket, cur)} a ${unit}` : '';
    const under = Math.ceil((budgetText.length * 6.6 + 8) / band);
    const hits = (list) => list.some((b) => y(b.total) < y(perBucket) + 6);
    const budgetLeft = perBucket && hits(d.buckets.slice(-under)) && !hits(d.buckets.slice(0, under));
    // No free end: lift the label clear of the bars beneath it (and of their over-budget markers).
    const covered = budgetLeft ? [] : d.buckets.slice(-under);
    const budgetY = Math.max(9, Math.min(y(perBucket), ...covered.map((b) => y(b.total) - (b.total > perBucket ? 9 : 0))) - 6);
    const every = this.period === 'week' ? 1 : band * 7 >= 46 ? 1 : 2;
    let mondays = 0;

    return html`
      <section class="panel" aria-label="${this.heading}">
        <header class="head">
          <h3 class="title">${this.heading}</h3>
          <p class="sub">Last ${this.days} days</p>
          <div class="tools end">
            ${segmented({ name: `${this._uid}-p`, label: 'Period', value: this.period, onChange: 'onCostPeriod', options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }] })}
            ${segmented({ name: `${this._uid}-b`, label: 'Split by', value: this.by, onChange: 'onCostBy', options: [{ value: 'category', label: 'Model and tools' }, { value: 'agent', label: 'Agent' }] })}
            <button class="btn btn-sm" data-click="onCostTable" aria-expanded="${this.table ? 'true' : 'false'}">${icon('layers', 14)} Table</button>
          </div>
        </header>
        ${!has
          ? html`<p class="empty"><strong>No spend recorded</strong>Costs appear once a run in this period reports what its model and tool calls cost.</p>`
          : html`
        <div class="plot">
          <div class="key" aria-hidden="true">
            ${d.series.map((s, i) => html`<span><i style="background:${seriesColor(i)}"></i>${s.label} <b>${fmtCost(s.total, cur)}</b></span>`)}
          </div>
          <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Spend per ${unit}, stacked by ${this.by === 'agent' ? 'agent' : 'model and tools'}. Arrow keys move between ${unit}s, Enter shows the runs.">
            ${ticks.map((t) => html`
              <line class="${t === 0 ? 'baseline' : 'gridline'}" x1="${m.l}" x2="${W - m.r}" y1="${Math.round(y(t)) + 0.5}" y2="${Math.round(y(t)) + 0.5}"/>
              <text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">${fmtCost(t, cur)}</text>`)}
            <g data-marks data-keydown="onCostMarkKey">
              ${d.buckets.map((b, i) => {
                const cx = m.l + band * i + band / 2;
                let acc = 0;
                const isOver = perBucket && b.total > perBucket;
                const dayOfWeek = new Date(b.start).getDay();
                let label = '';
                if (this.period === 'week') label = b.label;
                else if (dayOfWeek === 1) label = mondays++ % every === 0 ? b.label : '';
                const tip = [
                  b.long + (b.partial ? ' (part of the week)' : ''),
                  ...d.series.filter((s) => b.parts[s.id]).map((s) => `${s.label} ${fmtCost(b.parts[s.id], cur)}`),
                  b.runs ? `Total ${fmtCost(b.total, cur)} · ${plural(b.runs, 'run')}` : 'No run',
                  perBucket && !b.partial ? (isOver ? `Over budget by ${fmtCost(b.total - perBucket, cur)}` : b.runs ? `Under budget by ${fmtCost(perBucket - b.total, cur)}` : '') : '',
                ].filter(Boolean).join('\n');
                return html`<g data-mark data-i="${i}" tabindex="${i === n - 1 ? '0' : '-1'}" role="button" aria-pressed="${b.start === this.selected ? 'true' : 'false'}" aria-label="${tip.replace(/\n/g, '. ')}. Show these runs." data-tip="${tip}" data-click="onCostBucket">
                  <rect class="hit" x="${(m.l + band * i).toFixed(1)}" y="${m.t}" width="${band.toFixed(1)}" height="${ph}"/>
                  <g data-tip-anchor>
                    ${d.series.map((s, si) => {
                      const v = b.parts[s.id] || 0;
                      if (!v) return '';
                      const y1 = y(acc + v);
                      const h = Math.max(1, y(acc) - y1 - (acc > 0 ? 1 : 0));
                      acc += v;
                      return html`<rect x="${(cx - bw / 2).toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" style="fill:${b.start === this.selected ? selectedColor(si) : seriesColor(si)}"/>`;
                    })}
                    ${!b.total ? html`<rect x="${(cx - bw / 2).toFixed(1)}" y="${y(0) - 1}" width="${bw.toFixed(1)}" height="1" style="fill:transparent"/>` : ''}
                  </g>
                  ${isOver ? html`<path class="over" d="M${(cx - 3.5).toFixed(1)} ${(y(b.total) - 4).toFixed(1)}h7l-3.5 -5z"/>` : ''}
                  ${label ? html`<text x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle">${label}</text>` : ''}
                </g>`;
              })}
            </g>
            ${perBucket
              ? html`<line class="budget" x1="${m.l}" x2="${W - m.r}" y1="${y(perBucket).toFixed(1)}" y2="${y(perBucket).toFixed(1)}"/>
                  <text class="budget-l" x="${budgetLeft ? m.l + 4 : W - m.r}" y="${budgetY.toFixed(1)}" text-anchor="${budgetLeft ? 'start' : 'end'}">${budgetText}</text>`
              : ''}
          </svg>
        </div>
        <p class="lead">
          <strong>${fmtCost(d.total, cur)}</strong> over ${this.days} days, <strong>${fmtCost(d.total / this.days, cur)}</strong> a day on average.
          ${perBucket
            ? over.length
              ? html`<strong>${plural(over.length, unit)}</strong> went over the ${fmtCost(perBucket, cur)} budget${over.length ? html` <span aria-hidden="true">(marked ▲)</span>` : ''}; the highest was ${top.long.toLowerCase().startsWith('week') ? top.long.toLowerCase() : top.long} at <strong>${fmtCost(top.total, cur)}</strong>.`
              : html`No ${unit} went over the ${fmtCost(perBucket, cur)} budget.`
            : ''}
        </p>
        ${this.table ? this.tableView(d, perBucket) : ''}`}
      </section>
      ${tipNode()}
    `;
  }

  tableView(d, perBucket) {
    const cur = this.currency;
    return html`<div class="as-table" tabindex="0" role="region" aria-label="Spend as a table">
      <table class="tbl">
        <thead><tr><th scope="col">${this.period === 'week' ? 'Week of' : 'Day'}</th>${d.series.map((s) => html`<th scope="col" class="r">${s.label}</th>`)}<th scope="col" class="r">Total</th><th scope="col" class="r">Runs</th>${perBucket ? html`<th scope="col" class="r">Against budget</th>` : ''}</tr></thead>
        <tbody>
          ${d.buckets.map((b) => html`<tr>
            <th scope="row">${this.period === 'week' ? b.label : b.long}${b.partial ? ' (part)' : ''}</th>
            ${d.series.map((s) => html`<td class="r">${b.parts[s.id] ? fmtCost(b.parts[s.id], cur) : '–'}</td>`)}
            <td class="r">${b.total ? fmtCost(b.total, cur) : '–'}</td>
            <td class="r">${b.runs}</td>
            ${perBucket ? html`<td class="r">${b.partial || !b.runs ? '–' : b.total > perBucket ? html`<span class="ov">Over by ${fmtCost(b.total - perBucket, cur)}</span>` : `Under by ${fmtCost(perBucket - b.total, cur)}`}</td>` : ''}
          </tr>`)}
        </tbody>
        <tfoot><tr><td>Total</td>${d.series.map((s) => html`<td class="r">${fmtCost(s.total, cur)}</td>`)}<td class="r">${fmtCost(d.total, cur)}</td><td class="r">${d.buckets.reduce((s, b) => s + b.runs, 0)}</td>${perBucket ? html`<td></td>` : ''}</tr></tfoot>
      </table>
    </div>`;
  }

  onCostPeriod(e, el) {
    this.period = el.value;
    this.emit('vg-cost-view', { period: this.period, by: this.by });
  }
  onCostBy(e, el) {
    this.by = el.value;
    this.emit('vg-cost-view', { period: this.period, by: this.by });
  }
  onCostTable() {
    this.table = !this.table;
    announce(this.table ? 'Table shown under the chart' : 'Table hidden');
  }
  onCostBucket(e, el) {
    const b = this.data.buckets[Number(el.dataset.i)];
    if (!b) return;
    this.selected = b.start;
    this.emit('vg-cost-bucket', { start: b.start, end: b.end, label: b.long, total: b.total, runs: b.runs });
  }
  onCostMarkKey(e) {
    const mark = e.target.closest?.('[data-mark]');
    if (mark && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.onCostBucket(e, mark);
    }
  }
}

define('vg-cost-chart', VgCostChart);
