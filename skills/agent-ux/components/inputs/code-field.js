// <vg-code-field> — the one-time code from an email or a text message. The cells are drawn; under them is one real
// input, so pasting a whole sentence, the phone's "From Messages" suggestion and Backspace all work as they should.
import { define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { VgField, fieldStyles } from './_field.js';
import { codeFrom, clock } from './_logic.js';
import { play, motionOff, snappy, settle, staggerMs, bounce, tokenPx } from './_util.js';
import { word } from './_words.js';

export class VgCodeField extends VgField {
  static props = {
    /** What to type: "Code sent to camille@example.com". Empty: "One-time code", in the language of the page. */
    label: String,
    /** Key in events and in a surrounding form */
    name: { type: String, reflect: true },
    /** The digits so far */
    value: String,
    /** How many digits the code has (3 to 8) */
    length: { type: Number, default: 6 },
    /** One line of help above the cells */
    hint: String,
    /** What is wrong: "This code has expired". Clears the cells' colour on the next digit. */
    error: String,
    /** idle | checking | ok */
    status: { type: String, default: 'idle', reflect: true },
    /** Seconds before a new code can be asked for (0: no such button) */
    resendIn: Number,
    /** The button that asks for a new code. Empty: "New code", in the language of the page. */
    resendLabel: String,
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** { code?: string, newCode?: string, newCodeIn?: string, checking?: string, accepted?: string, canAsk?: string, sent?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, css`
    .cells { position: relative; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: var(--vg-s-4); max-width: calc(var(--n) * 60px); }
    .c {
      position: relative; display: grid; place-items: center; aspect-ratio: 5 / 6; min-width: 0; overflow: hidden;
      border: solid var(--vg-line-strong); border-width: var(--vg-field-border-w, var(--vg-border-w, 1px)); border-radius: min(var(--vg-field-radius, var(--vg-radius)), 14px);
      background: var(--vg-field-bg, var(--vg-surface)); box-shadow: var(--vg-field-shadow, none);
      font-family: var(--vg-font-display); font-size: clamp(var(--vg-text-lg), 9cqi, 28px); font-weight: var(--vg-heading-weight, 650); font-variant-numeric: tabular-nums; line-height: 1;
      transition: border-color var(--vg-dur-1) var(--vg-ease-out), background-color var(--vg-dur-2) var(--vg-ease-out), color var(--vg-dur-1) var(--vg-ease-out);
    }
    .c[data-on] { border-color: var(--vg-fg-2); }
    .cells:focus-within .c[data-at] { border-color: var(--vg-ink); box-shadow: var(--vg-focus); overflow: visible; }
    .caret { width: 2px; height: 45%; background: var(--vg-ink); visibility: hidden; }
    .cells:focus-within .c[data-at] .caret { visibility: visible; animation: blink calc(var(--vg-dur-3) * 3.4) steps(2, jump-none) infinite; }
    @keyframes blink { from { opacity: 1; } to { opacity: 0; } }
    .cells[data-bad] .c { border-color: var(--vg-fail); color: var(--vg-fail); }
    :host([status="ok"]) .c { border-color: var(--vg-ok); background: var(--vg-ok-soft); color: var(--vg-ok); transition-delay: calc(var(--i) * var(--vg-stagger-step, 40ms)); }
    :host([status="checking"]) .c { color: var(--vg-fg-2); }
    /* The real input lies over the cells: a tap anywhere lands in it */
    .real { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: none; color: transparent; caret-color: transparent; font-size: 16px; opacity: 0; cursor: text; }
    .real::selection { background: transparent; }
    .foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-5); min-height: var(--vg-control-h); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .ok { display: inline-flex; align-items: center; gap: var(--vg-s-3); color: var(--vg-ok); font-weight: 600; }
    .foot .btn { margin-left: calc(var(--vg-s-4) * -1); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; }
    .busy { display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    .busy::before { content: ""; width: 14px; height: 14px; border: 2px solid var(--vg-line-strong); border-top-color: var(--vg-ink); border-radius: 50%; animation: turn calc(var(--vg-dur-3) * 2.5) linear infinite; }
    @keyframes turn { to { rotate: 1turn; } }
  `];

  get _n() { return Math.min(8, Math.max(3, Math.round(this.length) || 6)); }

  connected() {
    // `paste` is not one of the base class's delegated events, and the raw text is needed before the input cuts it.
    this._onPaste = (e) => {
      if (this.disabled) return;
      e.preventDefault();
      this._write(codeFrom(e.clipboardData?.getData('text') || '', this._n));
    };
    this._onSelect = () => this.shadowRoot.activeElement && this._mark();
    this.shadowRoot.addEventListener('paste', this._onPaste);
    document.addEventListener('selectionchange', this._onSelect);
    this._startWait();
  }

  disconnected() {
    this.shadowRoot.removeEventListener('paste', this._onPaste);
    document.removeEventListener('selectionchange', this._onSelect);
    clearInterval(this._timer);
  }

  changed(name, value, old) {
    if (name === 'value') { this._form(this.value); this._echo(this.value); }
    if (name === 'resendIn' && this._connected) this._startWait();
    if (name === 'error' && value && value !== old && this._connected) this._shake = true;
    if (name === 'status' && value === 'ok' && old !== 'ok' && this._connected) { this._won = true; announce(word(this, 'accepted')); }
  }

  _startWait() {
    clearInterval(this._timer);
    this._until = this.resendIn > 0 ? Date.now() + this.resendIn * 1000 : 0;
    if (!this._until) return;
    this._timer = setInterval(() => {
      if (Date.now() >= this._until) { clearInterval(this._timer); announce(word(this, 'canAsk')); }
      this.requestUpdate();
    }, 500);
  }

  render() {
    const n = this._n;
    const v = codeFrom(this.value, n);
    const left = this._until ? (this._until - Date.now()) / 1000 : 0;
    const again = this.resendLabel || word(this, 'newCode');
    const [before, after = ''] = word(this, 'newCodeIn', { label: again, time: '\n' }).split('\n');
    return html`
      <div class="f">
        ${this._label(true, word(this, 'code'))}
        ${this._hint()}
        <div class="cells" style="--n: ${n}" ${this._bad ? 'data-bad' : ''}>
          ${Array.from({ length: n }, (_, i) => html`<span class="c" aria-hidden="true" style="--i: ${i}" data-i="${i}" ${v[i] ? 'data-on' : ''}>${v[i] ? html`<span class="d">${v[i]}</span>` : html`<span class="caret"></span>`}</span>`)}
          <input class="real" id="${this._uid}-in" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" ${this._aria} ${this.status === 'checking' ? 'readonly' : ''}
            value="${v}" data-input="onInput" data-keydown="onKey" data-click="onTap">
        </div>
        ${this._notes()}
        ${this.status === 'ok' || this.status === 'checking' || this.resendIn > 0
          ? html`<div class="foot">
              ${this.status === 'ok' ? html`<span class="ok">${icon('check')} ${word(this, 'accepted')}</span>`
                : this.status === 'checking' ? html`<span class="busy">${word(this, 'checking')}</span>`
                : left > 0 ? html`<span>${before}<span class="num">${clock(left)}</span>${after}</span>`
                : html`<button type="button" class="btn btn-ghost" data-click="resend">${again}</button>`}
            </div>`
          : ''}
      </div>`;
  }

  updated() {
    this._mark();
    const cells = this.$$('.c');
    // Digits that just landed drop into their cell, one after the other after a paste.
    const v = codeFrom(this.value, this._n);
    const was = this._shown || '';
    if (this._shown !== undefined && !motionOff(this)) {
      let k = 0;
      [...v].forEach((d, i) => {
        if (was[i] === d) return;
        const rise = tokenPx(this, '--vg-enter-distance', 8);
        play(cells[i]?.querySelector('.d'), [{ opacity: 0, translate: `0 ${rise}px` }, { opacity: 1, translate: '0 0' }], { ...snappy(this), delay: staggerMs(this, k++), fill: 'backwards' });
      });
    }
    this._shown = v;
    if (this._shake) {
      this._shake = false;
      const d = tokenPx(this, '--vg-enter-distance', 8) * 0.75;
      if (d && !motionOff(this)) play(this.$('.cells'), [0, -d, d, -d * 0.6, d * 0.4, 0].map((x) => ({ translate: `${x}px 0` })), { ...settle(this, 1.6), fill: 'none' });
    }
    if (this._won) {
      this._won = false;
      cells.forEach((c, i) => bounce(c, { delay: staggerMs(this, i) }));
    }
  }

  /** The cell the next digit goes to. */
  _mark() {
    const el = this.$('.real');
    if (!el) return;
    const at = Math.min(el.selectionStart ?? el.value.length, this._n - 1);
    this.$$('.c').forEach((c, i) => c.toggleAttribute('data-at', i === at));
  }

  onTap(e, el) {
    // A tap goes to the first empty cell, not to wherever the hidden text happens to be.
    el.setSelectionRange(el.value.length, el.value.length);
    this._mark();
  }

  onKey(e, el) {
    // With every cell full, a digit typed on a cell replaces it.
    const at = el.selectionStart;
    if (/^\d$/.test(e.key) && !e.metaKey && !e.ctrlKey && at === el.selectionEnd && at < el.value.length) el.setSelectionRange(at, at + 1);
  }

  onInput(e, el) {
    const at = el.selectionStart;
    this._write(codeFrom(el.value, this._n), at);
  }

  _write(code, at = code.length) {
    const el = this.$('.real');
    el.value = code;
    el.setSelectionRange(Math.min(at, code.length), Math.min(at, code.length));
    this._touched();
    if (this.status !== 'idle') this.status = 'idle';
    if (code === this.value) return;
    this.value = code;
    this.emit('vg-field-input', { name: this.name, value: code });
    if (code.length === this._n) this.emit('vg-code-complete', { name: this.name, value: code });
  }

  resend() {
    if (!this.emit('vg-code-resend', { name: this.name }, { cancelable: true })) return;
    this._write('');
    this._startWait();
    this.$('.real')?.focus();
    announce(word(this, 'sent'));
  }

  /** Empty the cells and put the caret in the first one. */
  clear() {
    this._write('');
    this.$('.real')?.focus();
  }
}

define('vg-code-field', VgCodeField);
