// <vg-context-meter> — how full the context window is and with what. One segmented meter,
// the breakdown one click away, and "Compact conversation" once usage passes the threshold.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, contextBreakdown, formatTokens } from './_after-util.js';

export class VgContextMeter extends VgElement {
  static props = {
    /** { total, categories: { system, tools, conversation, files } } in tokens */
    usage: Object,
    /** Share of the window (0 to 1) above which compacting is offered */
    threshold: { type: Number, default: 0.8 },
    /** Compaction in progress: set by the component when the host accepts, reset by the host */
    compacting: { type: Boolean, reflect: true },
  };

  static styles = [afterStyles(), css`
    .meter { padding: var(--vg-s-5) var(--vg-s-6); display: grid; gap: var(--vg-s-4); }
    .top { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-5); }
    .fig { font: 600 var(--vg-text-xl) / 1 var(--vg-font-mono); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
    .fig small { font-family: var(--vg-font-sans); font-size: var(--vg-text-sm); font-weight: 400; color: var(--vg-fg-2); letter-spacing: 0; }
    .left { margin-left: auto; font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    [data-level="high"] .left { color: var(--vg-warn); font-weight: 550; }
    [data-level="full"] .left { color: var(--vg-fail); font-weight: 550; }
    .track { position: relative; display: flex; gap: 2px; height: 12px; background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); box-shadow: inset 0 0 0 1px var(--vg-line); }
    .seg { min-width: 2px; height: 100%; }
    .seg:first-child { border-radius: var(--vg-radius-sm) 0 0 var(--vg-radius-sm); }
    .seg[data-k="system"], .sw[data-k="system"] { background: var(--vg-fg); }
    .seg[data-k="tools"], .sw[data-k="tools"] { background: var(--vg-fg-3); }
    .seg[data-k="conversation"], .sw[data-k="conversation"] { background: var(--vg-ink); }
    .seg[data-k="files"], .sw[data-k="files"] { background: color-mix(in srgb, var(--vg-ink) 45%, var(--vg-surface)); }
    .mark { position: absolute; top: -3px; bottom: -3px; width: 2px; background: var(--vg-fg); box-shadow: 0 0 0 1px var(--vg-surface); }
    .scale { display: flex; justify-content: space-between; font-size: var(--vg-text-2xs); color: var(--vg-fg-3); position: relative; height: 14px; }
    .scale .th { position: absolute; transform: translateX(-50%); white-space: nowrap; }
    table { width: 100%; border-collapse: collapse; margin-top: var(--vg-s-3); font-size: var(--vg-text-sm); }
    th, td { text-align: left; font-weight: 400; padding: var(--vg-s-3) 0; border-top: var(--vg-border); }
    td { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; padding-left: var(--vg-s-5); width: 1%; }
    td.p { color: var(--vg-fg-2); }
    th span { display: inline-flex; align-items: center; gap: var(--vg-s-4); }
    .sw { width: 10px; height: 10px; border-radius: var(--vg-radius-sm); flex: none; }
    .sw[data-k="free"] { background: var(--vg-surface-2); box-shadow: inset 0 0 0 1px var(--vg-line-strong); }
    tfoot th, tfoot td { font-weight: 600; }
    .warn { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border-radius: var(--vg-radius); background: var(--vg-warn-soft); font-size: var(--vg-text-sm); }
    [data-level="full"] .warn { background: var(--vg-fail-soft); }
    .warn p { flex: 1 1 36ch; display: flex; gap: var(--vg-s-4); align-items: flex-start; }
    .warn p svg { margin-top: 2px; color: var(--vg-warn); }
    [data-level="full"] .warn p svg { color: var(--vg-fail); }
    @container (max-width: 380px) { .meter { padding: var(--vg-s-5); } .left { margin-left: 0; width: 100%; } }
  `];

  render() {
    const th = Math.max(0, Math.min(1, this.threshold || 0.8));
    const b = contextBreakdown(this.usage, th);
    if (!b.total) return html`<div class="panel meter"><p class="caps">Context window</p><p class="empty">Size not reported by the model. Usage cannot be measured.</p></div>`;
    const thPct = Math.round(th * 100);
    const fit = b.used > b.total ? b.total / b.used : 1; // over-full: segments still fit the track
    return html`
      <section class="panel meter" data-level="${b.level}" aria-label="Context window">
        <p class="caps">Context window</p>
        <div class="top">
          <p class="fig">${formatTokens(b.used)} <small>of ${formatTokens(b.total)} tokens</small></p>
          <p class="left num">${b.pct}% used · ${formatTokens(b.free)} left</p>
        </div>
        <div>
          <div class="track" role="meter" aria-label="Context window used" aria-valuemin="0" aria-valuemax="${b.total}" aria-valuenow="${b.used}" aria-valuetext="${b.text}">
            ${b.segments.filter((s) => s.tokens > 0).map((s) => html`<span class="seg" data-k="${s.key}" style="width:${(s.pct * fit).toFixed(2)}%" title="${s.label}: ${formatTokens(s.tokens)}"></span>`)}
            <span class="mark" style="left:${thPct}%" aria-hidden="true"></span>
          </div>
          <div class="scale num" aria-hidden="true"><span>0</span><span class="th" style="left:${thPct}%">${thPct}%</span><span>${formatTokens(b.total)}</span></div>
        </div>

        ${b.level !== 'ok'
          ? html`<div class="warn">
              <p>${icon('alert', 16)} <span>${b.level === 'full'
                ? 'The window is full. The next long reply will drop the oldest turns.'
                : `Above ${thPct}%. Older turns will be dropped first when the window fills.`} Compacting replaces them with a summary and keeps files and tools.</span></p>
              <button class="btn btn-sm" data-click="compact" aria-disabled="${this.compacting ? 'true' : 'false'}">
                ${this.compacting ? html`<span class="spin">${icon('refresh', 14)}</span> Compacting` : html`${icon('layers', 14)} Compact conversation`}
              </button>
            </div>`
          : ''}

        <details>
          <summary>${icon('chevron-right', 12)} What is using it</summary>
          <table>
            <tbody>
              ${b.segments.map((s) => html`<tr><th scope="row"><span><i class="sw" data-k="${s.key}"></i>${s.label}</span></th><td>${formatTokens(s.tokens)}</td><td class="p">${Math.round(s.pct)}%</td></tr>`)}
              <tr><th scope="row"><span><i class="sw" data-k="free"></i>Free</span></th><td>${formatTokens(b.free)}</td><td class="p">${Math.max(0, 100 - b.segments.reduce((a, s) => a + Math.round(s.pct), 0))}%</td></tr>
            </tbody>
            <tfoot><tr><th scope="row">Window</th><td>${formatTokens(b.total)}</td><td class="p">100%</td></tr></tfoot>
          </table>
        </details>
      </section>
    `;
  }

  compact() {
    if (this.compacting) return;
    const b = contextBreakdown(this.usage, this.threshold);
    if (this.emit('vg-context-compact', { used: b.used, total: b.total, conversation: b.segments.find((s) => s.key === 'conversation').tokens }, { cancelable: true })) {
      this.compacting = true;
      announce('Compacting the conversation');
    }
  }
}

define('vg-context-meter', VgContextMeter);
