// <vg-tool-call> — one tool call, named in the user's words. The raw tool name, the arguments
// and the result are one click away, printed as a key/value tree rather than a JSON dump.
import { VgElement, define, html, css, announce, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, STATUS, statusOf, tierOf, stepLine, toMs, formatSpan, stepTierLabel, flattenValue, toClipboardText } from './_live-util.js';

export class VgToolCall extends VgElement {
  static props = {
    /** A Step object. The attributes below override its fields one by one. */
    call: Object,
    /** What the call does, in the user's words: "Search order history" */
    label: String,
    /** Raw tool name: "orders.search" */
    tool: String,
    /** read | write | costly */
    tier: String,
    /** pending | running | done | failed | skipped | waiting */
    status: String,
    /** How long the call took, in ms */
    durationMs: Number,
    /** Arguments sent to the tool (any JSON value) */
    args: { type: Object, default: undefined },
    /** What the tool returned (any JSON value) */
    result: { type: Object, default: undefined },
    /** Error message when the call failed */
    error: String,
    /** Details shown */
    open: { type: Boolean, reflect: true },
    /** Only the details, always open, no header: for use inside another component */
    embedded: { type: Boolean, reflect: true },
  };

  static styles = [liveSheet(css), css`
    .hd { margin: 0; font: inherit; }
    .tgl {
      display: flex; align-items: center; gap: var(--vg-s-4); width: 100%; min-height: 40px; text-align: left; cursor: pointer;
      padding: var(--vg-s-3) var(--vg-s-5); border: 0; background: none; border-radius: var(--vg-radius);
    }
    .tgl:hover { background: var(--vg-surface-2); }
    .chev { color: var(--vg-fg-3); transition: transform var(--vg-dur-2) var(--vg-ease-out); }
    .tgl[aria-expanded="true"] .chev { transform: rotate(90deg); }
    .lab { font-size: var(--vg-text-sm); font-weight: 550; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .dur { font-size: var(--vg-text-xs); color: var(--vg-fg-2); white-space: nowrap; }
    :host([status="failed"]) .card, .card[data-s="failed"] { border-color: var(--vg-fail); }

    .fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--vg-dur-2) var(--vg-ease-out); }
    .fold[data-open] { grid-template-rows: 1fr; }
    .fold > div { overflow: hidden; min-height: 0; }
    .panel { padding: var(--vg-s-2) var(--vg-s-5) var(--vg-s-5); border-top: var(--vg-border); }
    :host([embedded]) .panel { padding: 0; border: 0; }

    .rawname { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-4); padding: var(--vg-s-3) 0 var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .rawname code { color: var(--vg-fg); overflow-wrap: anywhere; }
    .sec { display: flex; align-items: center; justify-content: space-between; gap: var(--vg-s-4); min-height: var(--vg-control-h-sm); margin-top: var(--vg-s-3); padding-top: var(--vg-s-3); border-top: var(--vg-border); }
    .sec + .empty { padding: var(--vg-s-1) 0 var(--vg-s-2); }
    .tree { padding: 0 0 var(--vg-s-2); font-size: var(--vg-text-xs); }
    .tr { display: grid; grid-template-columns: 172px minmax(0, 1fr); gap: var(--vg-s-5); padding: 3px 0; line-height: var(--vg-leading); }
    .tr dt { color: var(--vg-fg-2); overflow-wrap: anywhere; padding-left: calc(var(--d, 0) * 14px); }
    .tr dd { overflow-wrap: anywhere; white-space: pre-wrap; }
    .tr[data-kind="number"] dd, .tr[data-kind="boolean"] dd { font-family: var(--vg-font-mono); font-variant-numeric: tabular-nums; }
    .tr[data-kind="null"] dd, .tr[data-kind="array"] dd { color: var(--vg-fg-3); }
    .tr[data-kind="object"] dt, .tr[data-kind="array"] dt { color: var(--vg-fg); font-weight: 600; }
    .tr .linkish { display: inline-block; min-height: 24px; line-height: 24px; font-size: inherit; padding: 0; margin-left: var(--vg-s-3); }
    .tr dt:empty + dd .linkish { margin-left: 0; }
    .failbox { display: flex; gap: var(--vg-s-4); align-items: flex-start; padding: var(--vg-s-4) var(--vg-s-5); margin-top: var(--vg-s-3); border-radius: var(--vg-radius); background: var(--vg-fail-soft); color: var(--vg-fail); font-size: var(--vg-text-sm); }
    .failbox svg { margin-top: 2px; }
    .failbox p { color: var(--vg-fg); overflow-wrap: anywhere; }
    .failbox b { color: var(--vg-fail); font-weight: 600; }
    @container (max-width: 380px) {
      .tr { grid-template-columns: 40% minmax(0, 1fr); gap: var(--vg-s-4); }
      .tr dt { padding-left: calc(var(--d, 0) * 8px); }
      .tgl .tier { display: none; }
    }
  `];

  connected() {
    this._pid = this._pid || nextId('vg-call');
    this._expanded = this._expanded || new Set();
    this._timer = setInterval(() => this.data.status === 'running' && this.requestUpdate(), 1000);
  }
  disconnected() { clearInterval(this._timer); }

  /** The call as shown: `call` with the single attributes laid over it. */
  get data() {
    const c = { ...(this.call || {}) };
    for (const k of ['label', 'tool', 'tier', 'status', 'error']) if (this[k]) c[k] = this[k];
    if (this.durationMs) c.durationMs = this.durationMs;
    if (this.args !== undefined && this.args !== null) c.args = this.args;
    if (this.result !== undefined && this.result !== null) c.result = this.result;
    return c;
  }

  tree(value, base) {
    const expanded = new Set([...this._expanded].filter((p) => p.startsWith(base + ':')).map((p) => p.slice(base.length + 1)));
    const rows = flattenValue(value, { expanded });
    return html`<dl class="tree">${rows.map((r) => r.kind === 'more'
      ? html`<div class="tr" style="--d:${r.depth}"><dt></dt><dd><button class="linkish" type="button" data-click="onCallMore" data-path="${base}:${r.path}">${r.text}</button></dd></div>`
      : html`<div class="tr" data-kind="${r.kind}" style="--d:${r.depth}">
          <dt class="mono">${r.key}</dt>
          <dd>${r.text}${r.long ? html`<button class="linkish" type="button" data-click="onCallMore" data-path="${base}:${r.path}" aria-expanded="${expanded.has(r.path) ? 'true' : 'false'}">${expanded.has(r.path) ? 'Show less' : 'Show all'}</button>` : ''}</dd>
        </div>`)}</dl>`;
  }

  section(name, key, value) {
    const copied = this._copied === key;
    return html`
      <div class="sec">
        <h5 class="caps">${name}</h5>
        <button class="btn btn-ghost btn-sm" type="button" data-click="onCallCopy" data-what="${key}">${icon(copied ? 'check' : 'copy', 14)} ${copied ? 'Copied' : html`Copy<span class="sr-only"> ${name.toLowerCase()}</span>`}</button>
      </div>
      ${this.tree(value, key)}`;
  }

  render() {
    const c = this.data;
    const st = statusOf(c);
    const tier = tierOf(c);
    const open = this.embedded || this.open;
    if (open) this._everOpen = true;
    const started = toMs(c.startedAt);
    const dur = st === 'running' && !Number.isNaN(started) ? formatSpan(Date.now() - started) : c.durationMs ? formatSpan(c.durationMs) : '';
    const hasArgs = c.args !== undefined && c.args !== null;
    const hasResult = c.result !== undefined && c.result !== null;
    const err = c.error && typeof c.error === 'object' ? c.error.message || toClipboardText(c.error) : c.error;
    const panel = !this._everOpen ? '' : html`
      <div class="panel">
        <p class="rawname"><span>Tool called</span><code class="mono">${c.tool || 'not named'}</code></p>
        ${err ? html`<div class="failbox">${icon('alert', 16)}<p><b>The call failed.</b> ${err}</p></div>` : ''}
        ${hasArgs ? this.section('Arguments', 'args', c.args) : html`<div class="sec"><h5 class="caps">Arguments</h5></div><p class="empty">No arguments were sent.</p>`}
        ${hasResult ? this.section('Result', 'result', c.result) : err ? '' : html`<div class="sec"><h5 class="caps">Result</h5></div><p class="empty">${st === 'running' ? 'Waiting for the tool to answer.' : st === 'done' ? 'The tool returned nothing.' : 'Not run yet.'}</p>`}
      </div>`;
    if (this.embedded) return html`<div class="fold" data-open><div>${panel}</div></div>`;
    return html`
      <div class="card" data-s="${st}">
        <h4 class="hd">
          <button class="tgl" type="button" data-click="onCallToggle" aria-expanded="${open ? 'true' : 'false'}" aria-controls="${this._pid}">
            <span class="chev">${icon('chevron-right', 14)}</span>
            <span class="st" data-s="${st}">${icon(STATUS[st].icon, 16)}<span class="sr-only">${STATUS[st].label}:</span></span>
            <span class="lab grow">${stepLine(c) || c.tool || 'Tool call'}</span>
            ${dur ? html`<span class="dur mono span">${dur}</span>` : ''}
            <span class="tier" data-tier="${tier}">${stepTierLabel(c)}</span>
          </button>
        </h4>
        <div class="fold" id="${this._pid}" ${open ? html`data-open` : html`inert`}><div>${panel}</div></div>
      </div>
    `;
  }

  onCallToggle() {
    this.open = !this.open;
    this.emit('vg-tool-call-toggle', { open: this.open, tool: this.data.tool });
  }

  onCallMore(_e, el) {
    const p = el.dataset.path;
    if (this._expanded.has(p)) this._expanded.delete(p); else this._expanded.add(p);
    this.requestUpdate();
  }

  async onCallCopy(_e, el) {
    const what = el.dataset.what;
    const text = toClipboardText(this.data[what]);
    try {
      await navigator.clipboard.writeText(text);
      this._copied = what;
      announce(what === 'args' ? 'Arguments copied' : 'Result copied');
      this.emit('vg-copy', { what, text });
    } catch {
      this._copied = null;
      announce('Copy failed. Select the text and copy it by hand.');
    }
    this.requestUpdate();
    clearTimeout(this._copyTimer);
    this._copyTimer = setTimeout(() => { this._copied = null; this.requestUpdate(); }, 2000);
  }
}

define('vg-tool-call', VgToolCall);
