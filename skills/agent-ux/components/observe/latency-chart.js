// <vg-latency-chart> — how long things take: a histogram of durations with the median and the 95th
// percentile drawn on it and written out, then one small histogram per tool on a shared log scale so a
// 300 ms lookup and a 30 s payment timeout can be compared in one glance.
import { define, html, css, announce, TIERS } from '../core/element.js';
import { tierLabel, tierName } from '../agent/_tiers.js';
import { icon } from '../core/icons.js';
import { VgObserveElement, observeStyles, tipNode } from './_base.js';
import { histogram, logHistogram, summarize, percentile, niceTicks, niceTimeStep, fmtMs, fmtMsAxis, plural, clamp } from './_util.js';
import { NEUTRAL } from './_palette.js';

export class VgLatencyChart extends VgObserveElement {
  static props = {
    /** Durations in ms */
    values: Array,
    /** Small multiples: [{ id, label, tier?, values: [ms] }] */
    groups: Array,
    /** Heading of the panel */
    heading: { type: String, default: 'Run duration' },
    /** What one value is: "run", "step", "call" */
    unit: { type: String, default: 'run' },
    /** A sentence on what was measured, shown under the heading */
    note: String,
    /** Heading of the small multiples */
    groupsHeading: { type: String, default: 'By tool' },
    /** What one value of a group is */
    groupUnit: { type: String, default: 'call' },
    /** Show the tables under the charts */
    table: Boolean,
  };

  static styles = [observeStyles(), css`
    .plot { padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-3); }
    .lead { padding: 0 var(--vg-s-6) var(--vg-s-5); }
    .bar { fill: ${NEUTRAL}; }
    .bar.tail { fill: var(--vg-fg-3); fill-opacity: 0.45; stroke: var(--vg-fg-3); stroke-width: 1; stroke-dasharray: 3 2; }
    .pline { stroke: var(--vg-fg); stroke-width: 1.5; }
    .pline.p50 { stroke-dasharray: none; }
    .pline.p95 { stroke-dasharray: 4 3; }
    svg text.plabel { fill: var(--vg-fg); font-weight: 600; paint-order: stroke; stroke: var(--vg-surface); stroke-width: 4px; stroke-linejoin: round; }
    .multi { border-top: var(--vg-border); padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); }
    .multi > header { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-4); margin-bottom: var(--vg-s-5); }
    .multi > header p { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .cells { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 148px), 1fr)); gap: var(--vg-s-6) 24px; }
    .cell { display: grid; grid-template-rows: auto auto 1fr; align-content: start; }
    .cell .figs > span { display: block; white-space: nowrap; }
    .cell .figs .n { display: flex; align-items: center; gap: var(--vg-s-3); margin-top: var(--vg-s-1); }
    .cell h5 { font-size: var(--vg-text-sm); font-weight: 600; margin: 0; }
    .cell .figs { font-size: var(--vg-text-xs); color: var(--vg-fg-2); font-variant-numeric: tabular-nums; margin: var(--vg-s-1) 0 var(--vg-s-3); }
    .cell .figs b { color: var(--vg-fg); font-weight: 600; }
    .cell svg { width: 100%; }
    .as-table { padding: 0 var(--vg-s-6) var(--vg-s-5); margin-top: 0; display: grid; gap: var(--vg-s-6); }
    @container (max-width: 460px) {
      .head, .plot, .lead, .multi, .as-table { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); }
    }
  `];

  render() {
    const values = (this.values || []).filter((v) => Number.isFinite(v));
    const groups = (this.groups || []).filter((g) => (g.values || []).length);
    const s = summarize(values);
    return html`
      <section class="panel" aria-label="${this.heading}">
        <header class="head">
          <h3 class="title">${this.heading}</h3>
          ${this.note ? html`<p class="sub">${this.note}</p>` : ''}
          <div class="tools end">
            <button class="btn btn-sm" data-click="onLatencyTable" aria-expanded="${this.table ? 'true' : 'false'}">${icon('layers', 14)} Table</button>
          </div>
        </header>
        ${!values.length
          ? html`<p class="empty"><strong>No duration recorded</strong>The distribution appears once a few ${this.unit}s have finished.</p>`
          : html`
            <div class="plot">${this.main(values, s)}</div>
            <p class="lead">
              Half of the <strong>${s.n}</strong> ${this.unit}s took <strong>${fmtMs(s.p50)}</strong> or less; 95% took <strong>${fmtMs(s.p95)}</strong> or less; the slowest took <strong>${fmtMs(s.max)}</strong>.
            </p>`}
        ${groups.length ? this.multiples(groups) : ''}
        ${this.table && values.length ? this.tableView(values, groups) : ''}
      </section>
      ${tipNode()}
    `;
  }

  main(values, s) {
    const W = Math.max(240, this.hostWidth - (this.hostWidth <= 460 ? 24 : 32) - 2);
    const H = this.hostWidth <= 460 ? 170 : 200;
    const m = { l: 34, r: 8, t: 22, b: 24 };
    const pw = W - m.l - m.r;
    const ph = H - m.t - m.b;
    const clipAt = percentile(values, 0.985);
    const hist = histogram(values, { bins: clamp(Math.round(pw / 20), 8, 36), clipAt });
    const tail = hist.bins.find((b) => b.overflow);
    const regular = hist.bins.filter((b) => !b.overflow);
    const tailW = tail ? Math.min(34, pw * 0.08) : 0;
    const gap = tail ? 10 : 0;
    const xw = pw - tailW - gap;
    const x = (v) => m.l + (Math.min(v, hist.max) / hist.max) * xw;
    const xOf = (v) => (v > hist.max && tail ? m.l + xw + gap + tailW / 2 : x(v));
    const yTicks = niceTicks(hist.maxCount, 3).filter((t) => Number.isInteger(t));
    const yMax = Math.max(yTicks[yTicks.length - 1], 1);
    const y = (c) => m.t + ph - (c / yMax) * ph;
    const xStep = niceTimeStep(hist.max / Math.max(2, Math.floor(xw / 70)));
    const xTicks = [];
    for (let t = 0; t <= hist.max + 1e-6; t += xStep) xTicks.push(t);
    // A tick label that would run into the "longer" label is dropped.
    while (tail && xTicks.length > 1 && x(xTicks[xTicks.length - 1]) > m.l + xw + gap - 34) xTicks.pop();
    const bwPx = xw / regular.length;
    const x50 = xOf(s.p50);
    const x95 = xOf(s.p95);
    const l50End = x50 - m.l > 64;
    const l95End = W - m.r - x95 < 70;
    const stack = Math.abs(x95 - x50) < 76 && l50End === l95End;

    return html`<svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Histogram of ${this.unit} durations. Arrow keys move between bars.">
      ${yTicks.map((t) => html`
        <line class="${t === 0 ? 'baseline' : 'gridline'}" x1="${m.l}" x2="${W - m.r}" y1="${Math.round(y(t)) + 0.5}" y2="${Math.round(y(t)) + 0.5}"/>
        <text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`)}
      ${xTicks.map((t) => html`<text x="${x(t).toFixed(1)}" y="${H - 7}" text-anchor="${t === 0 ? 'start' : 'middle'}">${fmtMsAxis(t)}</text>`)}
      <g data-marks>
        ${hist.bins.map((b, i) => {
          const bx = b.overflow ? m.l + xw + gap : x(b.x0);
          const w = b.overflow ? tailW : bwPx;
          const h = b.count ? Math.max(2, y(0) - y(b.count)) : 0;
          const range = b.overflow ? `Over ${fmtMsAxis(b.x0)}, up to ${fmtMs(b.x1)}` : `${fmtMsAxis(b.x0)} to ${fmtMsAxis(b.x1)}`;
          const tip = `${range}\n${plural(b.count, this.unit)}`;
          return html`<g data-mark tabindex="${i === 0 ? '0' : '-1'}" role="img" aria-label="${range}: ${plural(b.count, this.unit)}" data-tip="${tip}">
            <rect class="hit" x="${bx.toFixed(1)}" y="${m.t}" width="${w.toFixed(1)}" height="${ph}"/>
            <rect class="bar ${b.overflow ? 'tail' : ''}" data-tip-anchor x="${(bx + 0.5).toFixed(1)}" y="${(y(0) - h).toFixed(1)}" width="${Math.max(1, w - 1).toFixed(1)}" height="${h.toFixed(1)}"/>
          </g>`;
        })}
      </g>
      ${tail ? html`<text x="${(m.l + xw + gap + tailW / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle">longer</text>` : ''}
      <line class="pline p50" x1="${x50.toFixed(1)}" x2="${x50.toFixed(1)}" y1="${m.t - 8}" y2="${y(0)}"/>
      <text class="plabel" x="${x50.toFixed(1)}" dx="${l50End ? -5 : 5}" y="${m.t - 10 + 9}" text-anchor="${l50End ? 'end' : 'start'}">median ${fmtMs(s.p50)}</text>
      <line class="pline p95" x1="${x95.toFixed(1)}" x2="${x95.toFixed(1)}" y1="${m.t - 8 + (stack ? 14 : 0)}" y2="${y(0)}"/>
      <text class="plabel" x="${x95.toFixed(1)}" dx="${l95End ? -5 : 5}" y="${m.t - 10 + 9 + (stack ? 14 : 0)}" text-anchor="${l95End ? 'end' : 'start'}">p95 ${fmtMs(s.p95)}</text>
    </svg>`;
  }

  multiples(groups) {
    const all = groups.flatMap((g) => g.values).filter((v) => v > 0);
    const lo = 10 ** Math.floor(Math.log10(Math.max(1, Math.min(...all))));
    const hi = 10 ** Math.ceil(Math.log10(Math.max(...all, lo * 10)));
    const decades = [];
    for (let d = lo; d <= hi * 1.0001; d *= 10) decades.push(d);
    // Draw each panel at its real width so the axis text is not scaled with it.
    const avail = this.hostWidth - (this.hostWidth <= 460 ? 24 : 32) - 2;
    const cols = Math.max(1, Math.floor((avail + 24) / (176 + 24)));
    const W = Math.max(150, Math.floor((avail - (cols - 1) * 24) / cols));
    const H = 74;
    const m = { l: 1, r: 1, t: 4, b: 16 };
    const pw = W - m.l - m.r;
    const ph = H - m.t - m.b;
    const lx = (v) => m.l + ((Math.log10(clamp(v, lo, hi)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo))) * pw;
    return html`<div class="multi">
      <header><h4 class="caps">${this.groupsHeading}</h4><p>Every panel uses the same log scale, ${fmtMsAxis(lo)} to ${fmtMsAxis(hi)}; heights are relative to each ${this.groupUnit === 'call' ? 'tool' : 'group'}'s own busiest bar.</p></header>
      <div class="cells">
        ${groups.map((g) => {
          const s = summarize(g.values);
          const h = logHistogram(g.values, { min: lo, max: hi, perDecade: 6 });
          const bw = pw / h.bins.length;
          return html`<div class="cell" data-key="g-${g.id || g.label}">
            <h5 class="mono truncate" title="${g.label}">${g.label}</h5>
            <p class="figs"><span>median <b>${fmtMs(s.p50)}</b> · p95 <b>${fmtMs(s.p95)}</b></span><span class="n">${g.tier ? html`<span class="tier" data-tier="${tierName(g.tier)}">${tierLabel(g.tier)}</span>` : ''}${plural(s.n, this.groupUnit)}</span></p>
            <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${g.label}: histogram of ${this.groupUnit} durations">
              <line class="baseline" x1="${m.l}" x2="${W - m.r}" y1="${m.t + ph + 0.5}" y2="${m.t + ph + 0.5}"/>
              ${decades.map((d, i) => html`<line class="gridline" x1="${lx(d).toFixed(1)}" x2="${lx(d).toFixed(1)}" y1="${m.t + ph}" y2="${m.t + ph + 3}"/>
                <text x="${lx(d).toFixed(1)}" y="${H - 2}" text-anchor="${i === 0 ? 'start' : i === decades.length - 1 ? 'end' : 'middle'}">${fmtMsAxis(d)}</text>`)}
              <g data-marks>
                ${h.bins.map((b, i) => {
                  const bh = b.count ? Math.max(2, (b.count / h.maxCount) * ph) : 0;
                  const range = `${fmtMs(b.x0)} to ${fmtMs(b.x1)}`;
                  return html`<g data-mark tabindex="${i === 0 ? '0' : '-1'}" role="img" aria-label="${range}: ${plural(b.count, this.groupUnit)}" data-tip="${g.label}\n${range}\n${plural(b.count, this.groupUnit)}">
                    <rect class="hit" x="${(m.l + i * bw).toFixed(1)}" y="${m.t}" width="${bw.toFixed(1)}" height="${ph}"/>
                    <rect class="bar" data-tip-anchor x="${(m.l + i * bw + 0.5).toFixed(1)}" y="${(m.t + ph - bh).toFixed(1)}" width="${Math.max(1, bw - 1).toFixed(1)}" height="${bh.toFixed(1)}"/>
                  </g>`;
                })}
              </g>
              <line class="pline p50" x1="${lx(s.p50).toFixed(1)}" x2="${lx(s.p50).toFixed(1)}" y1="${m.t}" y2="${m.t + ph}"/>
              <line class="pline p95" x1="${lx(s.p95).toFixed(1)}" x2="${lx(s.p95).toFixed(1)}" y1="${m.t}" y2="${m.t + ph}"/>
            </svg>
          </div>`;
        })}
      </div>
    </div>`;
  }

  tableView(values, groups) {
    const hist = histogram(values, { bins: 12, clipAt: percentile(values, 0.985) });
    return html`<div class="as-table" tabindex="0" role="region" aria-label="Durations as tables">
      <table class="tbl">
        <thead><tr><th scope="col">Duration</th><th scope="col" class="r">${this.unit}s</th><th scope="col" class="r">Share</th></tr></thead>
        <tbody>${hist.bins.map((b) => html`<tr><th scope="row">${b.overflow ? `Over ${fmtMsAxis(b.x0)}` : `${fmtMsAxis(b.x0)} to ${fmtMsAxis(b.x1)}`}</th><td class="r">${b.count}</td><td class="r">${hist.total ? Math.round((b.count / hist.total) * 100) : 0}%</td></tr>`)}</tbody>
      </table>
      ${groups.length
        ? html`<table class="tbl">
            <thead><tr><th scope="col">${this.groupsHeading.replace(/^By /, '')}</th><th scope="col" class="r">${this.groupUnit}s</th><th scope="col" class="r">Median</th><th scope="col" class="r">p95</th><th scope="col" class="r">Slowest</th></tr></thead>
            <tbody>${groups.map((g) => {
              const s = summarize(g.values);
              return html`<tr><th scope="row" class="mono">${g.label}</th><td class="r">${s.n}</td><td class="r">${fmtMs(s.p50)}</td><td class="r">${fmtMs(s.p95)}</td><td class="r">${fmtMs(s.max)}</td></tr>`;
            })}</tbody>
          </table>`
        : ''}
    </div>`;
  }

  onLatencyTable() {
    this.table = !this.table;
    announce(this.table ? 'Tables shown under the charts' : 'Tables hidden');
  }
}

define('vg-latency-chart', VgLatencyChart);
