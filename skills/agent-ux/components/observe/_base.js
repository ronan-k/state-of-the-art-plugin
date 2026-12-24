// Browser-side base of the observe components (the core is read-only, so this lives here):
// - VgObserveElement: measures its own width so SVG charts are drawn 1:1 (crisp text, no stretching),
//   shows one tooltip on hover AND on keyboard focus for anything carrying data-tip, and moves focus
//   between chart marks with the arrow keys (one tab stop per chart, not one per bar).
// - observeStyles(): panel, toolbar, segmented radio group, chips, tables, chart text, tooltip.
// - valueTree(): a JSON value as a nested, collapsible definition list.
import { VgElement, html, formatMoney, formatTime, kitLocale, numberFormat } from '../core/element.js';
import { fmtCost as costIn, fmtMs as msIn, fmtMsAxis as axisIn, fmtTokens as tokensIn } from './_util.js';
import { icon } from '../core/icons.js';
import { plural } from './_util.js';

const CSS = `
  :host { display: block; container-type: inline-size; position: relative; }
  .panel { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-shadow-raised, none); }
  .head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-5); padding: var(--vg-s-5) var(--vg-s-6); border-bottom: var(--vg-border); }
  .panel { --tone: var(--vg-ink); }
  .panel > .head:first-child {
    --vg-fg: var(--vg-head-fg-1); --vg-fg-2: var(--vg-head-fg-2); --vg-fg-3: var(--vg-head-fg-3); --vg-surface: var(--vg-head-surface); --vg-surface-2: var(--vg-head-surface-2); --vg-ink: var(--vg-head-ink);
    color: var(--vg-head-fg-1);
    background: var(--vg-head-image, none), color-mix(in srgb, var(--tone) var(--vg-head-tint, 0%), var(--vg-head-bg, transparent));
    border-bottom: var(--vg-head-rule, var(--vg-border)); border-radius: calc(var(--vg-frame-radius, var(--vg-radius)) - 1px) calc(var(--vg-frame-radius, var(--vg-radius)) - 1px) 0 0;
  }
  .title { font: 600 var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
  .sub { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
  .lead { font-size: var(--vg-text-sm); color: var(--vg-fg-2); max-width: 78ch; }
  .lead strong { color: var(--vg-fg); font-weight: 600; font-variant-numeric: tabular-nums; }
  .tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); }
  .tools.end { margin-left: auto; }
  .body { padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); }
  .empty { color: var(--vg-fg-2); font-size: var(--vg-text-sm); padding: var(--vg-s-6); }
  .empty strong { display: block; color: var(--vg-fg); font-weight: 550; }
  .empty .btn { margin-top: var(--vg-s-4); }

  .state { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 550; font-size: var(--vg-text-xs); white-space: nowrap; }
  .state[data-s="ok"] { color: var(--vg-ok); }
  .state[data-s="failed"] { color: var(--vg-fail); }
  .state[data-s="running"] { color: var(--vg-ink); }
  .state[data-s="warn"] { color: var(--vg-warn); }
  .state[data-s="queued"] { color: var(--vg-fg-2); }

  /* Segmented control: a real radio group, so arrow keys work without any script */
  .seg { display: inline-flex; border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-radius); background: var(--vg-surface); }
  .seg label { position: relative; display: inline-flex; align-items: center; height: calc(var(--vg-control-h-sm) - 2px); padding: 0 var(--vg-s-4); font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); cursor: pointer; white-space: nowrap; user-select: none; }
  .seg label + label { border-left: var(--vg-border-w, 1px) solid var(--vg-line-strong); }
  .seg label:first-child { border-radius: calc(var(--vg-radius) - 1px) 0 0 calc(var(--vg-radius) - 1px); }
  .seg label:last-child { border-radius: 0 calc(var(--vg-radius) - 1px) calc(var(--vg-radius) - 1px) 0; }
  .seg input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .seg label:hover { color: var(--vg-fg); background: var(--vg-surface-2); }
  .seg label:has(input:checked) { background: var(--vg-ink-soft); color: var(--vg-ink); }
  .seg label:has(input:focus-visible) { box-shadow: var(--vg-focus); z-index: 1; }
  .seg-label { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }

  .chip {
    display: inline-flex; align-items: center; gap: var(--vg-s-3); height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4);
    border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-radius); background: var(--vg-surface);
    font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); cursor: pointer; white-space: nowrap;
    transition: background var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out);
  }
  .chip:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
  .chip:focus-visible { border-radius: var(--vg-radius); }
  .chip .n { font-variant-numeric: tabular-nums; color: var(--vg-fg-3); font-weight: 500; }
  .chip[aria-pressed="true"] { background: var(--vg-ink-soft); border-color: var(--vg-ink); color: var(--vg-ink); }
  .chip[aria-pressed="true"] .n { color: inherit; }

  /* Tables: tabular numerals, rules not boxes */
  .tbl { width: 100%; border-collapse: collapse; font-size: var(--vg-text-sm); font-variant-numeric: tabular-nums; }
  .tbl caption { text-align: left; padding: 0 0 var(--vg-s-3); }
  .tbl th { text-align: left; font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3); padding: var(--vg-s-3) var(--vg-s-5) var(--vg-s-3) 0; border-bottom: var(--vg-border-w, 1px) solid var(--vg-line-strong); white-space: nowrap; }
  .tbl td { padding: var(--vg-s-3) var(--vg-s-5) var(--vg-s-3) 0; border-bottom: var(--vg-border); vertical-align: top; }
  .tbl tbody th { text-transform: none; letter-spacing: 0; font-size: inherit; font-weight: 500; color: var(--vg-fg); border-bottom: var(--vg-border); white-space: normal; vertical-align: top; }
  .tbl tbody tr:last-child td, .tbl tbody tr:last-child th { border-bottom: 0; }
  .tbl .r { text-align: right; padding-right: 0; padding-left: var(--vg-s-5); }
  .tbl tfoot td { border-top: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-bottom: 0; font-weight: 600; }
  .as-table { margin-top: var(--vg-s-5); overflow-x: auto; }
  .as-table:focus-visible { box-shadow: var(--vg-focus); border-radius: var(--vg-radius-sm); }

  /* Charts */
  svg.chart { display: block; overflow: visible; }
  svg text { font-family: var(--vg-font-sans); font-size: var(--vg-text-2xs); fill: var(--vg-fg-3); font-variant-numeric: tabular-nums; }
  svg text.strong { fill: var(--vg-fg); font-weight: 600; }
  svg text.mid { fill: var(--vg-fg-2); }
  .gridline { stroke: var(--vg-line); stroke-width: 1; shape-rendering: crispEdges; }
  .baseline { stroke: var(--vg-line-strong); stroke-width: 1; shape-rendering: crispEdges; }
  .hit { fill: transparent; }
  [data-mark] { cursor: default; }
  [data-mark]:hover .hit, [data-mark]:focus-visible .hit { fill: color-mix(in oklab, var(--vg-fg) 7%, transparent); }
  svg [data-mark]:focus-visible { outline: 2px solid var(--vg-ink); outline-offset: 1px; box-shadow: none; }
  .key { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
  .key span { display: inline-flex; align-items: center; gap: var(--vg-s-3); }
  .key i { width: 10px; height: 10px; border-radius: var(--vg-radius-sm); flex: none; }
  .key b { font-weight: 600; color: var(--vg-fg); font-variant-numeric: tabular-nums; }

  .tip {
    position: absolute; z-index: 5; left: 0; top: 0; max-width: min(280px, calc(100% - 8px)); pointer-events: none;
    padding: var(--vg-s-3) var(--vg-s-4); border-radius: var(--vg-radius); background: var(--vg-fg); color: var(--vg-surface);
    font-size: var(--vg-text-xs); line-height: var(--vg-leading-tight); font-variant-numeric: tabular-nums; white-space: pre-line;
    box-shadow: var(--vg-shadow-pop); opacity: 0; visibility: hidden;
    transition: opacity var(--vg-dur-1) var(--vg-ease-out);
  }
  .tip[data-show] { opacity: 1; visibility: visible; }

  /* Value tree */
  .vt { display: grid; gap: var(--vg-s-1); font-size: var(--vg-text-xs); margin: 0; }
  .vt > div { display: grid; grid-template-columns: minmax(64px, max-content) minmax(0, 1fr); gap: var(--vg-s-4); align-items: baseline; }
  .vt dt { font-family: var(--vg-font-mono); color: var(--vg-fg-3); overflow-wrap: anywhere; }
  .vt dd { min-width: 0; overflow-wrap: anywhere; }
  .vt .vt { margin-top: var(--vg-s-1); padding-left: var(--vg-s-4); border-left: var(--vg-border); }
  .vt-num { font-family: var(--vg-font-mono); font-variant-numeric: tabular-nums; }
  .vt-null { color: var(--vg-fg-3); }
  details > summary { list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: 24px; font-size: var(--vg-text-xs); font-weight: 550; color: var(--vg-fg-2); user-select: none; }
  details > summary::-webkit-details-marker { display: none; }
  details > summary:hover { color: var(--vg-fg); }
  details > summary > svg:first-child { transition: transform var(--vg-dur-1) var(--vg-ease-out); }
  details[open] > summary > svg:first-child { transform: rotate(90deg); }
`;

let sheet;
/** Stylesheet shared by the observe components. Built on first use (browser only). */
export function observeStyles() {
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS);
  }
  return sheet;
}

/** The tooltip node every chart template ends with. Its text is set by script, so morph leaves it alone. */
export const tipNode = () => html`<div class="tip" role="tooltip" data-keep></div>`;

export class VgObserveElement extends VgElement {
  constructor() {
    super();
    const r = this.shadowRoot;
    r.addEventListener('pointerover', (e) => this._tipFor(e.target.closest?.('[data-tip]')));
    r.addEventListener('pointerout', (e) => {
      const from = e.target.closest?.('[data-tip]');
      if (from && !from.contains(e.relatedTarget)) this._tipFor(null);
    });
    r.addEventListener('focusin', (e) => {
      // Keyboard focus only: a click also focuses, and the pointer already has its own tooltip.
      if (!e.target.matches?.(':focus-visible')) return;
      this._tipFor(e.target.closest?.('[data-tip]') || (e.target.hasAttribute?.('data-tip-within') ? e.target.querySelector('[data-tip]') : null));
    });
    r.addEventListener('focusout', () => this._tipFor(null));
    r.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this._tipFor(null);
      const mark = e.target.closest?.('[data-mark]');
      if (mark) this._markKey(e, mark);
    });
  }

  connected() {
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(([entry]) => {
        const w = Math.round(entry.contentRect.width);
        if (w && w !== this._w) {
          this._w = w;
          this.requestUpdate();
        }
      });
      this._ro.observe(this);
    }
    const w = Math.round(this.getBoundingClientRect().width);
    if (w && w !== this._w) {
      this._w = w;
      this.requestUpdate();
    }
  }

  disconnected() {
    this._ro?.disconnect();
  }

  /** Width of the host in px (640 until it has been measured). */
  get hostWidth() {
    return this._w || 640;
  }

  _tipFor(el) {
    const tip = this.$('.tip');
    if (!tip) return;
    if (!el || !el.getAttribute('data-tip')) {
      tip.removeAttribute('data-show');
      return;
    }
    tip.textContent = el.getAttribute('data-tip');
    const host = this.getBoundingClientRect();
    const anchor = (el.querySelector('[data-tip-anchor]') || el).getBoundingClientRect();
    tip.setAttribute('data-show', '');
    const t = tip.getBoundingClientRect();
    const x = Math.min(Math.max(4, anchor.left - host.left + anchor.width / 2 - t.width / 2), Math.max(4, host.width - t.width - 4));
    let y = anchor.top - host.top - t.height - 8;
    if (y < 0 && anchor.bottom - host.top + 8 + t.height < host.height + 200) y = anchor.bottom - host.top + 8;
    tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  // Arrow keys move between the marks of one chart; Home and End jump to the ends.
  _markKey(e, mark) {
    const group = mark.closest('[data-marks]');
    if (!group) return;
    const marks = [...group.querySelectorAll('[data-mark]')];
    const i = marks.indexOf(mark);
    const next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? marks.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const to = marks[Math.min(marks.length - 1, Math.max(0, next))];
    if (!to || to === mark) return;
    mark.setAttribute('tabindex', '-1');
    to.setAttribute('tabindex', '0');
    to.focus();
  }
}

/** A JSON value (tool arguments, a tool result) as a nested list. Objects and lists collapse. */
export function valueTree(v, depth = 0) {
  if (v === null || v === undefined) return html`<span class="vt-null">none</span>`;
  if (typeof v === 'string') return v === '' ? html`<span class="vt-null">empty text</span>` : html`<span>${v}</span>`;
  if (typeof v !== 'object') return html`<span class="vt-num">${String(v)}</span>`;
  const list = Array.isArray(v);
  const entries = list ? v.map((x, i) => [String(i + 1), x]) : Object.entries(v);
  if (!entries.length) return html`<span class="vt-null">${list ? 'empty list' : 'no fields'}</span>`;
  if (depth >= 5) return html`<span class="vt-num">${JSON.stringify(v).slice(0, 400)}</span>`;
  const MAX = 40;
  return html`<dl class="vt">
    ${entries.slice(0, MAX).map(([k, x]) => {
      const size = x && typeof x === 'object' ? (Array.isArray(x) ? x.length : Object.keys(x).length) : 0;
      return html`<div>
        <dt>${k}</dt>
        <dd>${size
          ? html`<details ${depth < 1 ? 'open' : ''}><summary>${icon('chevron-right', 12)} ${Array.isArray(x) ? plural(size, 'item') : plural(size, 'field')}</summary>${valueTree(x, depth + 1)}</details>`
          : valueTree(x, depth + 1)}</dd>
      </div>`;
    })}
    ${entries.length > MAX ? html`<div><dt></dt><dd class="vt-null">and ${entries.length - MAX} more</dd></div>` : ''}
  </dl>`;
}

/** A segmented radio group. options: [{ value, label }] */
export function segmented({ name, label, value, options, onChange }) {
  return html`<div class="seg" role="radiogroup" aria-label="${label}">
    ${options.map((o) => html`<label><input type="radio" name="${name}" value="${o.value}" ${o.value === value ? 'checked' : ''} data-change="${onChange}"><span>${o.label}</span></label>`)}
  </div>`;
}

/* ---------- money and time, in the kit's locale ---------- */

/** Money as the rest of the kit writes it (core formatMoney); amounts under ten cents keep three decimals. */
export function fmtCost(n, currency = 'EUR') {
  if (n == null || !Number.isFinite(Number(n))) return '–';
  const a = Math.abs(Number(n));
  return a > 0 && a < 0.0995 ? costIn(n, currency, kitLocale()) : formatMoney(Number(n), currency);
}

/** Durations and counts with the same decimal mark as the money beside them: "2,1 s" next to "0,051 €". */
export const fmtMs = (ms) => msIn(ms, kitLocale());
export const fmtMsAxis = (ms) => axisIn(ms, kitLocale());
export const fmtTokens = (n) => tokensIn(n, kitLocale());
/** A whole count, 12,400 or 12 400. */
export const fmtCount = (n) => numberFormat(kitLocale()).format(Number(n) || 0);

/** An amount written with its cents whatever its size: a price or a refund, "84,00 €". */
export function fmtPrice(n, currency = 'EUR') {
  return numberFormat(kitLocale(), { style: 'currency', currency }).format(Number(n));
}

/** 16:18, always on a 24-hour clock (core formatTime). */
export const clock = (t) => (Number.isNaN(new Date(t).getTime()) ? '' : formatTime(t));
