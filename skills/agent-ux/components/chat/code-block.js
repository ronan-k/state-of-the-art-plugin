// <vg-code-block> — code with a language label, copy, optional line numbers and a wrap toggle.
// The tint comes from chat/highlight.js and uses token colours only.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { cicon } from './_icons.js';
import { copyText } from './_util.js';
import { highlightLines, langLabel } from './highlight.js';

function dedent(s) {
  const lines = s.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const pads = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const pad = pads.length ? Math.min(...pads) : 0;
  return lines.map((l) => l.slice(pad)).join('\n');
}

export class VgCodeBlock extends VgElement {
  static props = {
    /** The source. If empty, the element's own text content is used. */
    code: String,
    /** Language name or alias: js, ts, json, bash, python, sql, html. Anything else is shown untinted. */
    language: String,
    /** Header label instead of the language name, e.g. a file name */
    label: String,
    /** The block is still being written: shows "Writing" and disables nothing */
    streaming: { type: Boolean, reflect: true },
    /** Show line numbers */
    lineNumbers: { type: Boolean, reflect: true },
    /** Wrap long lines instead of scrolling sideways */
    wrap: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .cb { background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: hidden; }
    header {
      display: flex; align-items: center; gap: var(--vg-s-2);
      min-height: var(--vg-control-h); padding: 0 var(--vg-s-2) 0 var(--vg-s-5);
      border-bottom: var(--vg-border); background: var(--vg-surface-2);
    }
    .lang { color: var(--vg-fg-2); }
    .state { display: inline-flex; align-items: center; gap: var(--vg-s-3); margin-left: var(--vg-s-4); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .state i { width: 6px; height: 6px; border-radius: var(--vg-radius-sm); background: var(--vg-ink); animation: pulse calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate; }
    @keyframes pulse { from { opacity: 1; } to { opacity: 0.25; } }
    @media (prefers-reduced-motion: reduce) { .state i { animation: none; } }
    .btn[aria-pressed="true"] { background: var(--vg-surface); color: var(--vg-ink); border-color: var(--vg-line); }
    /* Both labels share one grid cell, so swapping them never changes the button's width. */
    .copy .swap { display: inline-grid; }
    .copy .swap > span { grid-area: 1 / 1; text-align: left; transition: opacity var(--vg-dur-1) var(--vg-ease-out); }
    .copy[data-done="false"] .yes, .copy[data-done="true"] .no { opacity: 0; }
    .copy[data-done="true"] { color: var(--vg-ok); }
    .copy .ico { display: inline-grid; }
    .copy .ico > * { grid-area: 1 / 1; transition: opacity var(--vg-dur-1) var(--vg-ease-out); }

    pre {
      margin: 0; padding: var(--vg-s-5) 0; overflow-x: auto; overscroll-behavior-x: contain;
      font: var(--vg-text-sm) / 1.6 var(--vg-font-mono); font-variant-ligatures: none; tab-size: 2;
      color: var(--vg-fg); counter-reset: line;
    }
    pre:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    code { display: block; min-width: max-content; font: inherit; }
    .line { display: block; padding: 0 var(--vg-s-6); min-height: 1lh; }
    :host([wrap]) code { min-width: 0; }
    :host([wrap]) .line { white-space: pre-wrap; overflow-wrap: anywhere; }
    :host([line-numbers]) .line { position: relative; padding-left: calc(var(--digits, 2) * 1ch + var(--vg-s-6) + var(--vg-s-5)); }
    :host([line-numbers]) .line::before {
      counter-increment: line; content: counter(line);
      position: absolute; left: var(--vg-s-5); width: calc(var(--digits, 2) * 1ch); text-align: right;
      color: var(--vg-fg-3); font-variant-numeric: tabular-nums; user-select: none;
    }
    .empty { padding: 0 var(--vg-s-6); color: var(--vg-fg-3); font-family: var(--vg-font-sans); }

    .t-kw, .t-tag { color: var(--vg-ink); }
    .t-str { color: var(--vg-write); }
    .t-com { color: var(--vg-fg-3); font-style: italic; }
    .t-num, .t-var { color: var(--vg-warn); }
    .t-key, .t-attr { color: var(--vg-fg-2); font-weight: 600; }

    @container (max-width: 360px) {
      .copy .swap { display: none; }
      .copy { width: var(--vg-control-h-sm); padding: 0; }
    }
  `;

  connected() {
    if (!this.code && this.textContent.trim()) this.code = dedent(this.textContent);
  }
  disconnected() {
    clearTimeout(this._copied);
  }

  render() {
    const code = this.code || '';
    const lines = code ? highlightLines(code, this.language) : [];
    const name = this.label || langLabel(this.language);
    const digits = Math.max(2, String(lines.length).length);
    const done = !!this._done;
    return html`
      <figure class="cb" aria-label="${name} code">
        <header>
          <span class="caps lang">${name}</span>
          ${this.streaming ? html`<span class="state"><i></i>Writing</span>` : ''}
          <span class="grow"></span>
          <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="toggleWrap" aria-pressed="${this.wrap ? 'true' : 'false'}" aria-label="Wrap long lines" title="Wrap long lines">${cicon('wrap', 14)}</button>
          <button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="toggleLines" aria-pressed="${this.lineNumbers ? 'true' : 'false'}" aria-label="Line numbers" title="Line numbers">${cicon('lines', 14)}</button>
          <button class="btn btn-ghost btn-sm copy" type="button" data-click="copy" data-done="${done ? 'true' : 'false'}" aria-label="${done ? 'Copied' : 'Copy code'}">
            <span class="ico"><span class="no">${cicon('copy', 14)}</span><span class="yes">${cicon('check', 14)}</span></span>
            <span class="swap" aria-hidden="true"><span class="no">Copy</span><span class="yes">Copied</span></span>
          </button>
        </header>
        <pre tabindex="0" aria-label="${name} code, ${lines.length} ${lines.length === 1 ? 'line' : 'lines'}" style="--digits:${digits}"><code>${
          lines.length
            ? lines.map((line) => html`<span class="line">${line.map((t) => (t.type ? html`<span class="t-${t.type}">${t.text}</span>` : t.text))}${'\n'}</span>`)
            : html`<span class="empty">No code</span>`
        }</code></pre>
      </figure>
    `;
  }

  toggleWrap() { this.wrap = !this.wrap; }
  toggleLines() { this.lineNumbers = !this.lineNumbers; }

  async copy() {
    if (!this.emit('vg-copy', { text: this.code, language: this.language }, { cancelable: true })) return;
    const ok = await copyText(this.code || '');
    announce(ok ? 'Code copied' : 'Copy failed. Select the code and copy it by hand.');
    if (!ok) return;
    this._done = true;
    this.requestUpdate();
    clearTimeout(this._copied);
    this._copied = setTimeout(() => { this._done = false; this.requestUpdate(); }, 1600);
  }
}

define('vg-code-block', VgCodeBlock);
