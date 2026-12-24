// <vg-spoken-line> — one sentence, typed or spoken. The words it recognises light up as they arrive; when the sentence
// is sent, each of them sends a dot to what it changes on the page. A costly word waits for a yes, right here.
// "Take it back" plays the whole thing the other way.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { motionOff, tokenMs } from '../motion/_util.js';
import { act } from './engine.js';
import { pieces } from './_math.js';
import { bars, barsCss } from './_bars.js';

const count = (n) => `${n} ${n === 1 ? 'thing' : 'things'}`;

export class VgSpokenLine extends VgElement {
  static props = {
    /** The sentence */
    value: String,
    /** What the field is for, read by assistive tech */
    label: { type: String, default: 'Tell the assistant what to do' },
    /** Shown while the sentence is empty */
    placeholder: { type: String, default: 'Say it in one sentence' },
    /** Function (text) => [{ word, target, label, tier, ask, yes, into, apply, undo }]: what each recognised word does. Called as the sentence changes */
    plan: { type: Object, attr: false },
    /** Show the microphone button. The part never opens the microphone: listen to vg-line-mic and call hear() */
    voice: { type: Boolean, default: false },
    /** Loudness of the voice, 0 to 1, while listening */
    level: { type: Number, default: 0 },
    /** idle, hearing, acting, waiting, done or back. Read it; the part sets it */
    state: { type: String, default: 'idle', reflect: true },
  };

  static styles = [barsCss, css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .line {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: var(--vg-s-4); padding: var(--vg-s-5) var(--vg-s-5) var(--vg-s-5) var(--vg-s-6);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border));
      border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
    }
    .line:focus-within { outline: 2px solid var(--vg-ink); outline-offset: 2px; }
    /* The field and its lit copy share one cell and one set of metrics, so every word sits exactly under its light. */
    .text { display: grid; min-width: 0; }
    .copy, textarea {
      grid-area: 1 / 1; margin: 0; padding: var(--vg-s-2) 0; border: 0; min-width: 0; width: 100%;
      font: var(--vg-heading-weight, 600) var(--vg-text-xl) / 1.5 var(--vg-font-display); letter-spacing: normal; text-transform: none;
      white-space: pre-wrap; overflow-wrap: break-word; text-align: start;
    }
    .copy { pointer-events: none; min-height: calc(1.5em + var(--vg-s-2) * 2); }
    textarea { position: relative; height: 100%; resize: none; overflow: hidden; background: none; color: transparent; caret-color: var(--vg-fg); }
    textarea::placeholder { color: var(--vg-fg-3); font-weight: 400; }
    textarea::selection { background: color-mix(in srgb, var(--vg-ink) 26%, transparent); color: transparent; }
    textarea:focus-visible { box-shadow: none; }
    @media (forced-colors: active) { .copy { visibility: hidden; } textarea { color: CanvasText; } }

    .w {
      --tone: var(--vg-ink); color: var(--tone); border-radius: var(--vg-radius-sm);
      background: linear-gradient(var(--tone), var(--tone)) 0 100% / 100% 2px no-repeat; -webkit-box-decoration-break: clone; box-decoration-break: clone;
      animation: draw var(--vg-dur-3) var(--vg-ease-out) both;
    }
    .w[data-tier="costly"] { --tone: var(--vg-costly); }
    .w[data-s="done"] { background-color: color-mix(in srgb, var(--tone) 12%, transparent); transition: background-color var(--vg-dur-2) var(--vg-ease-out); }
    @keyframes draw { from { background-size: 0% 2px; } }

    .tools { display: flex; align-items: center; gap: var(--vg-s-3); min-height: calc(var(--vg-text-xl) * 1.5 + var(--vg-s-2) * 2); }
    .foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); min-height: calc(var(--vg-control-h) + var(--vg-s-4) * 2); padding: var(--vg-s-4) 0; font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .foot p { flex: 1 1 14ch; min-width: 0; overflow-wrap: anywhere; }
    .foot .ear { display: flex; align-items: center; gap: var(--vg-s-4); }
    .foot b { color: var(--vg-fg); font-weight: 600; }
    .foot[data-s="waiting"] p { color: var(--vg-fg); }
    .foot[data-s="waiting"] svg { color: var(--vg-costly); vertical-align: -3px; display: inline; }
    .acts { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); }
    .foot > * { animation: up var(--vg-dur-2) var(--vg-ease-out) both; }
    @keyframes up { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) / 2)); } }
    @container (max-width: 380px) { .copy, textarea { font-size: var(--vg-text-lg); } .foot { align-content: start; min-height: calc(var(--vg-text-sm) * 1.5 + var(--vg-control-h-sm) + var(--vg-s-4) * 3); } .foot p { flex-basis: 100%; } }
  `];

  constructor() {
    super();
    this._plan = [];
  }

  disconnected() {
    clearTimeout(this._saying);
    this._talk = null;
  }

  changed(name) {
    if (name === 'value' || name === 'plan') this._read();
  }

  /** The run started by the last sentence, or null */
  get run() { return this._run || null; }
  get _busy() { return this.state === 'acting' || this.state === 'waiting'; }

  _read() {
    let found = [];
    try { found = this.plan?.(this.value || '') || []; } catch (e) { console.error('vg-spoken-line: plan() failed', e); }
    this._plan = found;
  }

  render() {
    const text = this.value || '';
    const parts = pieces(text, this._plan.map((p) => p.word));
    const lit = parts.filter((p) => p.i >= 0).length;
    const done = (i) => this._run?.items.find((it) => it.data === this._plan[i])?.status === 'done';
    const wait = this.state === 'waiting' ? this._wait : null;
    const hearing = this.state === 'hearing';
    return html`
      <form class="line" data-submit="submit">
        <div class="text">
          <div class="copy" aria-hidden="true">${parts.map((p) => (p.i < 0 ? html`<span>${p.text}</span>` : html`<span class="w" data-key="w${p.i}" data-i="${p.i}" data-tier="${this._plan[p.i].tier || 'write'}" data-s="${done(p.i) ? 'done' : ''}">${p.text}</span>`))}&#8203;</div>
          <textarea rows="1" aria-label="${this.label}" placeholder="${this.placeholder}" autocomplete="off" spellcheck="false" enterkeyhint="send" data-input="onInput" data-keydown="onKey" ${this._busy || hearing ? html`readonly` : ''}>${text}</textarea>
        </div>
        <div class="tools">
          ${this.voice ? html`<button class="btn btn-icon" type="button" data-key="mic" data-click="mic" aria-pressed="${hearing ? 'true' : 'false'}" aria-label="Talk" title="Talk" ${this._busy ? html`disabled` : ''}>${icon(hearing ? 'stop' : 'mic', 16)}</button>` : ''}
          <button class="btn btn-icon btn-primary" type="submit" data-key="go" aria-label="Do it" title="Do it" ${this._busy || !lit ? html`disabled` : ''}>${icon('send', 16)}</button>
        </div>
      </form>
      <div class="foot" data-s="${this.state}">${this._foot(text, lit, wait)}</div>
    `;
  }

  _foot(text, lit, wait) {
    if (wait) return html`
      <p data-key="ask">${icon('hand', 16)} <b>${wait.data.ask || `${wait.label}?`}</b></p>
      <span class="acts" data-key="yn">
        <button class="btn btn-sm btn-primary" type="button" data-click="yes">${wait.data.yes || 'Yes, do it'}</button>
        <button class="btn btn-sm" type="button" data-click="no">Not now</button>
      </span>`;
    if (this.state === 'acting') return html`<p data-key="on">Doing it</p><button class="btn btn-sm" type="button" data-key="stop" data-click="stop">${icon('stop', 12)} Stop</button>`;
    if (this.state === 'done') {
      const by = (s) => this._run.items.filter((i) => i.status === s).length;
      const say = [by('done') ? `${count(by('done'))} done` : 'Nothing changed', by('skipped') ? `${by('skipped')} left out` : '', by('failed') ? `${by('failed')} could not be done` : ''].filter(Boolean).join(', ');
      return html`<p data-key="done">${say}</p>${this._run.canTakeBack ? html`<button class="btn btn-sm" type="button" data-key="back" data-click="takeBack">${icon('undo', 14)} Take it back</button>` : ''}`;
    }
    if (this.state === 'back') return html`<p data-key="undone">Taken back. Nothing is left of it.</p>`;
    if (this.state === 'hearing') return html`<p class="ear" data-key="ear">${bars('level', this.level)} Listening</p>`;
    return html`<p data-key="idle">${lit ? `${count(lit)} understood` : text.trim() ? 'Nothing to do in this sentence yet' : ''}</p>`;
  }

  updated() {
    // The template cannot set a textarea that has the focus, and a voice may be writing in it.
    const t = this.$('textarea');
    if (t && t.value !== (this.value || '') && (this.state !== 'idle' || this.shadowRoot.activeElement !== t)) t.value = this.value || '';
  }

  onInput(e) {
    if (this.state === 'done' || this.state === 'back') { this.state = 'idle'; this._run = null; }
    this.value = e.target.value;
    this.emit('vg-line-change', { text: this.value, found: this._plan.length });
  }

  onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this.submit(); }
    if (e.key === 'Escape' && this.state === 'acting') { e.preventDefault(); this.stop(); }
  }

  submit(e) {
    e?.preventDefault?.();
    if (!this._busy) this.go();
  }

  mic() {
    const on = this.state !== 'hearing';
    if (!this.emit('vg-line-mic', { on }, { cancelable: true })) return;
    if (on) { this._run = null; this.value = ''; this.state = 'hearing'; } else if (this.state === 'hearing') this.go();
  }

  /** What has been heard so far, from your speech recogniser. { final: true } sends it. */
  hear(text, { final = false } = {}) {
    if (this._busy) return null;
    if (this.state !== 'hearing') { this._run = null; this.state = 'hearing'; }
    this.value = text;
    return final ? this.go() : null;
  }

  /** Play a sentence as if it were being said, word after word, then do it. For demos and guided tours. Resolves with the run, or null if it was cut short. */
  say(text) {
    clearTimeout(this._saying);
    this._talk?.(null);
    const words = text.match(/\S+\s*/g) || [];
    const beat = motionOff(this) ? 0 : Math.max(70, Math.min(170, tokenMs(this, '--vg-dur-3', 320) * 0.36));
    return new Promise((done) => {
      this._talk = done;
      let n = 0;
      const next = () => {
        n = beat ? n + 1 : words.length;
        const now = words.slice(0, n).join('').trimEnd();
        if (this._busy) { done(null); return; }
        this.level = 0.35 + (((words[n - 1] || '').length * 37) % 60) / 100;
        this.hear(now);
        if (n < words.length) this._saying = setTimeout(next, beat + (/[,.;:]\s*$/.test(words[n - 1]) ? beat * 1.4 : 0));
        else this._saying = setTimeout(() => { this._talk = null; done(this.go()); }, beat * 3);
      };
      next();
    });
  }

  /** Do what the sentence says. Returns the run, or null when there is nothing to do or the host refused. */
  go() {
    if (this._busy) return null;
    this.level = 0;
    const text = this.value || '';
    const items = pieces(text, this._plan.map((p) => p.word)).filter((p) => p.i >= 0).map((p) => ({ ...this._plan[p.i], source: () => this.$(`.w[data-i="${p.i}"]`), data: this._plan[p.i] }));
    if (!items.length || !this.emit('vg-line-run', { text, items }, { cancelable: true })) {
      if (this.state === 'hearing') this.state = 'idle';
      return null;
    }
    this.state = 'acting';
    const layer = this._layer();
    const run = act(this, items, { layer });
    this._run = run;
    const mine = (fn) => (e) => { if (e.detail.run === run) fn(e.detail); };
    const on = {
      'vg-act-land': mine(() => this.requestUpdate()),
      'vg-act-wait': mine(({ item }) => { this._wait = item; this.state = 'waiting'; }),
    };
    for (const [n, f] of Object.entries(on)) run.layer.addEventListener(n, f);
    run.finished.then(() => {
      for (const [n, f] of Object.entries(on)) run.layer.removeEventListener(n, f);
      if (this._run !== run || run.status === 'back') return;
      this.state = 'done';
      this.requestUpdate();
      this.emit('vg-line-done', { text, run });
    });
    return run;
  }

  _layer() { return this.closest('[data-act-root]')?.querySelector('vg-act-layer') || undefined; }

  _answer(yes) {
    const item = this._wait;
    if (!item || !this._run) return;
    this._wait = null;
    this.state = 'acting';
    if (yes) this._run.approve(); else { this._run.decline(); announce(`Left out: ${item.label || item.data.word}`); }
    // The buttons that were pressed are gone: the field keeps the keyboard.
    this.$('textarea').focus({ preventScroll: true });
  }
  yes() { this._answer(true); }
  no() { this._answer(false); }

  /** Do no more. What has landed stays. */
  stop() { this._run?.stop(); }

  /** Undo the last sentence, played backward. Resolves when the page is as it was. */
  async takeBack() {
    const run = this._run;
    if (!run) return;
    this._wait = null;
    this.state = 'acting';
    this.requestUpdate();
    this.$('textarea').focus({ preventScroll: true });
    await run.takeBack();
    if (this._run !== run) return;
    this.state = run.items.some((i) => i.status === 'done') ? 'done' : 'back';
    this.requestUpdate();
    this.emit('vg-line-back', { text: this.value, run });
  }
}

define('vg-spoken-line', VgSpokenLine);
