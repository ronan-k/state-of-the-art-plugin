// <vg-stream-text> — text that arrives in pieces: a status line, a short plain-text answer.
// Each new word fades in once (opacity only, so nothing shifts); words already shown are never
// touched again. Chunks are batched per animation frame. Plain text only: everything goes in
// through text nodes, so markup in a token is shown, not parsed. Markdown streaming is chat/'s job.
import { VgElement, define, html, css } from '../core/element.js';
import { splitWords, appendDiff } from './_words.js';
import { motionOff, tokenMs } from './_util.js';

export class VgStreamText extends VgElement {
  static props = {
    /** The whole text so far. Setting a longer text that starts with the current one appends the difference; anything else starts over. */
    text: { type: String, default: '' },
    /** The stream has ended: per-word spans are removed and the text becomes one text node. */
    settled: { type: Boolean, default: false, reflect: true },
  };

  static styles = css`
    :host { display: block; font: inherit; color: inherit; }
    .t { white-space: pre-wrap; overflow-wrap: anywhere; }
    .w { animation: vg-word var(--vg-dur-2) var(--vg-ease-out) both; }
    @keyframes vg-word { from { opacity: 0; } }
    .empty { color: var(--vg-fg-3); }
  `;

  constructor() {
    super();
    this._shown = ''; // text already in the DOM
    this._queue = ''; // text waiting for the next frame
  }

  /** Add a chunk (a token, a few words). Batched: many calls in one frame make one DOM write. */
  append(chunk) {
    if (chunk == null || chunk === '') return;
    this._v.text += String(chunk);
    this._enqueue(String(chunk));
  }

  /** Empty the text and start a new stream. */
  reset() {
    this._v.text = '';
    this._clear();
    this.settled = false;
  }

  changed(name, value, old) {
    if (name === 'text') {
      const { reset, delta } = appendDiff(this._shown + this._queue, value ?? '');
      if (reset) this._clear();
      this._enqueue(delta);
    } else if (name === 'settled' && this._connected) {
      if (value) this._settle();
      else this.setAttribute('aria-busy', 'true');
    }
  }

  connected() {
    if (this.settled) this._settle();
    else { this.setAttribute('aria-busy', 'true'); this._flush(true); }
  }

  disconnected() {
    cancelAnimationFrame(this._raf);
    clearTimeout(this._settleTimer);
    this._raf = 0;
  }

  _clear() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._shown = '';
    this._queue = '';
    this.$('.t')?.replaceChildren();
    this._placeholder();
  }

  _enqueue(delta) {
    if (!delta) return;
    this._queue += delta;
    if (!this._connected || this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this._flush(); });
  }

  // `instant`: text that is there when the element connects is not a change, so it does not fade.
  _flush(instant = false) {
    const host = this.$('.t');
    if (!host || !this._queue) { this._placeholder(); return; }
    const chunk = this._queue;
    this._queue = '';
    this._shown += chunk;
    this._compact(host);
    if (instant || this.settled || motionOff(this)) {
      this._appendText(host, chunk);
    } else {
      const frag = document.createDocumentFragment();
      for (const tok of splitWords(chunk)) {
        if (tok.space) { frag.append(tok.text); continue; }
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = tok.text;
        span._until = performance.now() + tokenMs(this, '--vg-dur-2', 200) + 50;
        frag.append(span);
      }
      host.append(frag);
    }
    this._placeholder();
  }

  _appendText(host, text) {
    const last = host.lastChild;
    if (last && last.nodeType === 3) last.appendData(text);
    else host.append(text);
  }

  // Fold the words that have finished fading back into plain text, from the start of the line,
  // so a long stream never holds more spans than the last few frames produced.
  _compact(host, all = false) {
    const now = performance.now();
    let text = '';
    let n = host.firstChild;
    const drop = [];
    while (n && (n.nodeType === 3 || all || n._until <= now)) {
      text += n.textContent;
      drop.push(n);
      n = n.nextSibling;
    }
    if (drop.length < 2) return;
    const node = document.createTextNode(text);
    host.insertBefore(node, drop[0]);
    for (const d of drop) d.remove();
  }

  _settle() {
    this.removeAttribute('aria-busy');
    if (this._queue) { cancelAnimationFrame(this._raf); this._raf = 0; this._flush(); }
    clearTimeout(this._settleTimer);
    // let the last words finish their fade, then leave a single text node behind
    this._settleTimer = setTimeout(() => {
      const host = this.$('.t');
      if (host && this.settled) this._compact(host, true);
    }, motionOff(this) ? 0 : tokenMs(this, '--vg-dur-2', 200) + 60);
    this.emit('vg-settled', { text: this._shown });
  }

  _placeholder() {
    const empty = this.$('.empty');
    if (empty) empty.hidden = this._shown !== '' || this._queue !== '';
  }

  render() {
    return html`<span class="t" data-keep></span><span class="empty"><slot name="empty"></slot></span>`;
  }
}

define('vg-stream-text', VgStreamText);
