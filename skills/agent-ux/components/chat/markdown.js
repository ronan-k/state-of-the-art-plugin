// <vg-markdown> — Markdown that can be read while it is still being written.
// The parser (chat/markdown-parse.js) never shows half-arrived syntax; this element adds the DOM side:
// finished blocks are rendered once and never touched again, only the last, open block is patched,
// and updates are batched to one per animation frame.
import { VgElement, define, css, morph } from '../core/element.js';
import { frameBatcher } from './stream.js';
import { createIncremental, renderBlock, parseMarkdown, renderBlocks } from './markdown-parse.js';
import './code-block.js';

export { parseMarkdown, renderBlocks };

function dedent(s) {
  const lines = s.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const pads = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const pad = pads.length ? Math.min(...pads) : 0;
  return lines.map((l) => l.slice(pad)).join('\n');
}

export class VgMarkdown extends VgElement {
  static props = {
    /** Markdown source. If empty, the element's own text content is used. */
    text: String,
    /** The text is still arriving: open syntax at the tail is completed instead of shown raw */
    streaming: { type: Boolean, reflect: true },
    /** Source[] for [^1] markers. Without it the markers stay as written. */
    citations: Array,
    /** Heading level given to "# ": 3 renders "#" as h3, so a message never adds an h1 to the page */
    headingBase: { type: Number, default: 3 },
    /** Show a caret at the end of the text while streaming */
    caret: { type: Boolean, default: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .md {
      max-width: var(--vg-md-measure, 68ch);
      font-size: var(--vg-md-size, var(--vg-text-md)); line-height: calc(var(--vg-leading) + 0.1);
      overflow-wrap: break-word; text-wrap: pretty;
    }
    .md > * + * { margin-top: var(--vg-s-5); }

    h1, h2, h3, h4, h5, h6 { margin: 0; font-weight: 650; line-height: var(--vg-leading-tight); text-wrap: balance; letter-spacing: -0.005em; }
    [data-level="1"] { font: var(--vg-heading-weight, 650) var(--vg-text-xl) / var(--vg-leading-tight) var(--vg-font-display); letter-spacing: -0.012em; }
    [data-level="2"] { font-size: var(--vg-text-lg); }
    [data-level="3"] { font-size: var(--vg-text-md); }
    [data-level="4"], [data-level="5"], [data-level="6"] { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .md > * + :is(h1, h2, h3, h4, h5, h6) { margin-top: var(--vg-s-7); }
    .md > :is(h1, h2, h3, h4, h5, h6) + * { margin-top: var(--vg-s-3); }
    .md > [data-level="1"] + * { margin-top: var(--vg-s-4); }

    strong { font-weight: 650; }
    del { color: var(--vg-fg-3); }
    a { text-decoration-thickness: 1px; }
    a:hover { color: var(--vg-ink-hover); text-decoration-thickness: 2px; }
    a.pending { text-decoration: underline; text-decoration-thickness: 1px; }
    :not(pre) > code {
      font: 0.9em var(--vg-font-mono); font-variant-ligatures: none;
      padding: 1px var(--vg-s-2); border-radius: var(--vg-radius-sm);
      background: var(--vg-surface-2); border: 1px solid var(--vg-line);
    }
    .cite {
      display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 var(--vg-s-2);
      margin: 0 1px; position: relative; top: -1px;
      border: 1px solid var(--vg-line-strong); border-radius: var(--vg-radius-sm); background: var(--vg-surface);
      font: 600 var(--vg-text-2xs) / 1 var(--vg-font-mono); color: var(--vg-fg-2); cursor: pointer;
    }
    /* 18px box, 24px target */
    .cite::after { content: ""; position: absolute; inset: -3px; }
    .cite:hover { border-color: var(--vg-ink); color: var(--vg-ink); }

    ul, ol { padding-left: 1.5em; }
    ul { list-style: disc; }
    ol { list-style: decimal; }
    ul ul { list-style: circle; }
    li::marker { color: var(--vg-fg-3); font-variant-numeric: tabular-nums; }
    ol > li::marker { font-size: var(--vg-text-sm); font-weight: 550; }
    li + li { margin-top: var(--vg-s-2); }
    li.spaced { margin-top: var(--vg-s-5); }
    li > * + * { margin-top: var(--vg-s-2); }
    li.spaced > * + * { margin-top: var(--vg-s-4); }
    li > :is(ul, ol) { margin-top: var(--vg-s-2); }
    ul.tasks { padding-left: 1.5em; }
    li.task { list-style: none; position: relative; }
    .box {
      position: absolute; left: -1.5em; top: 0.22em; width: 14px; height: 14px;
      border: 1.5px solid var(--vg-line-strong); border-radius: var(--vg-radius-sm); background: var(--vg-surface);
    }
    .box[data-checked="true"] { background: var(--vg-ink); border-color: var(--vg-ink); }
    .box[data-checked="true"]::after {
      content: ""; position: absolute; left: 3.5px; top: 0.5px; width: 4px; height: 8px;
      border: solid var(--vg-on-ink); border-width: 0 1.5px 1.5px 0; transform: rotate(45deg);
    }
    li.task:has(.box[data-checked="true"]) > p { color: var(--vg-fg-2); }

    blockquote { margin: 0; padding: var(--vg-s-1) 0 var(--vg-s-1) var(--vg-s-6); border-left: 2px solid var(--vg-line-strong); color: var(--vg-fg-2); }
    blockquote > * + * { margin-top: var(--vg-s-4); }
    hr { height: 0; margin: var(--vg-s-7) 0; border: 0; border-top: var(--vg-border); }
    .md > hr + * { margin-top: 0; }

    .table { overflow-x: auto; max-width: 100%; }
    .table:focus-visible { border-radius: var(--vg-radius); }
    table { border-collapse: collapse; min-width: 100%; font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); font-variant-numeric: tabular-nums; }
    th, td { padding: var(--vg-s-4) var(--vg-s-6) var(--vg-s-4) 0; text-align: left; vertical-align: top; }
    th:last-child, td:last-child { padding-right: 0; }
    th {
      font-size: var(--vg-text-2xs); font-weight: 600; letter-spacing: var(--vg-tracking-caps); text-transform: uppercase;
      color: var(--vg-fg-3); white-space: nowrap; border-bottom: 1px solid var(--vg-line-strong); vertical-align: bottom;
    }
    td { border-bottom: var(--vg-border); }
    tbody tr:last-child td { border-bottom: 0; }
    /* Figures and headers stay on one line; the table scrolls sideways before a number breaks in two. */
    th, [data-align="right"], [data-align="center"] { white-space: nowrap; }
    [data-align="right"] { text-align: right; }
    [data-align="center"] { text-align: center; }

    pre { margin: 0; padding: var(--vg-s-5) var(--vg-s-6); overflow-x: auto; background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); font: var(--vg-text-sm) / 1.6 var(--vg-font-mono); }

    /* The caret sits at the end of the last line of text. It is a state mark, not decoration. */
    .md[data-caret] > :is(p, h1, h2, h3, h4, h5, h6):last-child::after,
    .md[data-caret] > blockquote:last-child > p:last-child::after,
    .md[data-caret] > :is(ul, ol):last-child > li:last-child > p:last-child::after,
    .md[data-caret] > :is(ul, ol):last-child > li:last-child > :is(ul, ol):last-child > li:last-child > p:last-child::after,
    .md[data-caret]:empty::after {
      content: ""; display: inline-block; width: 3px; height: 1.05em; margin-left: 3px; vertical-align: -0.18em;
      border-radius: 1px; background: var(--vg-ink);
      animation: caret calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate;
    }
    @keyframes caret { from { opacity: 1; } to { opacity: 0.2; } }
    @media (prefers-reduced-motion: reduce) { .md[data-caret] *::after, .md[data-caret]::after { animation: none; } }
  `;

  constructor() {
    super();
    this._inc = createIncremental();
    this._html = [];
    this._final = 0;
    this._tpl = document.createElement('template');
    this._batch = frameBatcher(() => this._sync());
  }

  connected() {
    if (!this._md) {
      this._md = document.createElement('div');
      this._md.className = 'md';
      this._md.setAttribute('data-click', 'onClick');
      this.shadowRoot.append(this._md);
    }
    if (!this.text && this.textContent.trim()) this._v.text = dedent(this.textContent);
    this._sync();
  }

  disconnected() {
    this._batch.cancel();
  }

  changed(name) {
    if (name === 'citations' || name === 'headingBase') this._dirty = true;
  }

  // The base class calls this after every prop change. There is no render(): the block list is patched by hand.
  updated() {
    if (this._md) this._batch(1);
  }

  /** Add text to the end. Many calls in one frame cost one render. */
  append(delta) {
    if (delta == null || delta === '') return;
    this._v.text += String(delta);
    if (this._md) this._batch(1);
  }

  /** Render now instead of on the next frame. */
  flush() {
    this._batch.cancel();
    if (this._md) this._sync();
  }

  _sync() {
    const md = this._md;
    const opts = {
      codeBlock: 'element',
      headingBase: this.headingBase,
      citations: this.citations && this.citations.length ? this.citations : undefined,
    };
    const { blocks, stable, restarted } = this._inc.update(this.text, { streaming: this.streaming });
    let from = this._final;
    if (restarted || this._dirty) { from = 0; this._dirty = false; }
    for (let i = from; i < blocks.length; i++) {
      const markup = renderBlock(blocks[i], opts);
      if (this._html[i] === markup) continue;
      this._html[i] = markup;
      this._tpl.innerHTML = markup;
      const next = this._tpl.content.firstElementChild;
      const el = md.children[i];
      if (!el) md.append(next);
      else if (el.nodeName !== next.nodeName) el.replaceWith(next);
      else if (el.localName === 'vg-code-block') {
        // Only what the parser owns: the reader may have switched wrap or line numbers on.
        for (const name of ['language', 'code']) {
          if (el.getAttribute(name) !== next.getAttribute(name)) el.setAttribute(name, next.getAttribute(name) || '');
        }
        el.toggleAttribute('streaming', next.hasAttribute('streaming'));
      } else {
        for (const name of el.getAttributeNames()) if (!next.hasAttribute(name)) el.removeAttribute(name);
        for (const name of next.getAttributeNames()) {
          const v = next.getAttribute(name);
          if (el.getAttribute(name) !== v) el.setAttribute(name, v);
        }
        morph(el, next.innerHTML);
      }
    }
    while (md.children.length > blocks.length) md.lastElementChild.remove();
    this._html.length = blocks.length;
    this._final = stable;
    md.toggleAttribute('data-caret', this.streaming && this.caret);
  }

  onClick(e) {
    const b = e.target.closest ? e.target.closest('.cite') : null;
    if (!b) return;
    const index = b.getAttribute('data-index');
    const list = this.citations || [];
    const source = /^\d+$/.test(index) ? list[Number(index) - 1] : list.find((c) => c && String(c.id) === index);
    this.emit('vg-cite-open', { index, source: source || null });
  }
}

define('vg-markdown', VgMarkdown);
