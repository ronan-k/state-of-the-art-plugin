// <vg-voice-mode> — full-screen voice: the agent's mark, the live transcript with the words that matter
// marked as they are understood, and action chips that appear when the words behind them are heard.
// Costly actions arrive as chips that say they still need the customer's yes.
import { VgElement, define, html, css, announce, prefersReducedMotion } from '../core/element.js';
import { cicon as icon } from './_icons.js';
import { picon } from '../presence/_icons.js';
import { clientStyles } from './_styles.js';
import { tokenize, chipsAt } from './_logic.js';
import '../presence/presence.js';

const STATE_TEXT = { listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking', idle: 'Paused' };

export class VgVoiceMode extends VgElement {
  static props = {
    /** What the customer said (or is saying) */
    transcript: String,
    /** Phrases to mark as understood: ["two bags", "Chili Puffs", "refund"] */
    keywords: Array,
    /** [{ label, at, icon?, needsYes? }]: a chip appears once `at` words have been heard */
    actions: Array,
    /** listening | thinking | speaking | idle */
    state: { type: String, default: 'listening', reflect: true },
    /** Who is listening: "Bonk assistant" */
    heading: { type: String, default: 'Assistant' },
    /** Milliseconds per word while playing (speech pace) */
    pace: { type: Number, default: 240 },
    /** Start the demo when attached */
    autoplay: Boolean,
  };

  static styles = [clientStyles, css`
    :host { min-height: 100%; display: flex; flex-direction: column; }
    .wrap { flex: 1 0 auto; }
    .wrap { min-height: 100%; display: flex; flex-direction: column; padding: var(--vg-s-3) var(--c-pad) var(--vg-s-8); gap: var(--vg-s-5); }
    .top { display: flex; align-items: center; justify-content: space-between; }
    .x { width: 44px; height: 44px; border-radius: 50%; }
    .x:focus-visible { border-radius: 50%; }
    .mark { display: grid; justify-items: center; gap: var(--vg-s-4); padding-top: var(--vg-s-4); }
    .disc {
      display: grid; place-items: center; width: 120px; height: 120px; border-radius: 50%;
      background: var(--vg-surface); border: var(--vg-border); box-shadow: var(--vg-shadow-raised);
    }
    .st { font-size: var(--vg-text-md); color: var(--vg-fg-2); font-weight: 600; }
    .said {
      font-family: var(--vg-font-display); font-size: var(--vg-text-xl); line-height: 1.3; font-weight: 500;
      color: var(--vg-fg); text-wrap: pretty; min-height: 4em; overflow-wrap: anywhere;
    }
    .said .w { animation: w-in var(--vg-dur-2) var(--vg-ease-out) both; }
    @keyframes w-in { from { opacity: 0; } }
    mark {
      background: var(--vg-ink-soft); color: var(--vg-ink); border-radius: var(--vg-radius-sm);
      padding: 0 0.12em; margin: 0 -0.06em; font-weight: 650; box-decoration-break: clone; -webkit-box-decoration-break: clone;
    }
    .q { color: var(--vg-fg-3); }
    .found { display: grid; gap: var(--vg-s-3); margin-top: auto; }
    .acts { display: grid; gap: var(--vg-s-3); }
    .act {
      display: grid; grid-template-columns: 36px 1fr; align-items: center; gap: var(--vg-s-4);
      padding: var(--vg-s-4) var(--vg-s-5); border-radius: var(--c-radius);
      animation: c-pop var(--vg-dur-3) var(--vg-spring-snappy, var(--vg-ease-out)) both; transform-origin: left center;
    }
    .act .tile { width: 36px; height: 36px; }
    .act b { display: block; font-size: var(--vg-text-md); font-weight: 650; line-height: var(--vg-leading-tight); }
    .act small { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .act.yes small { color: var(--vg-costly); font-weight: 600; }
    .controls { display: flex; justify-content: center; gap: var(--vg-s-7); }
    .r {
      display: grid; place-items: center; width: 60px; height: 60px; border-radius: 50%; padding: 0; cursor: pointer;
      border: var(--vg-border-w) solid var(--vg-line-strong); background: var(--vg-surface); color: var(--vg-fg);
      box-shadow: var(--vg-btn-shadow, none);
    }
    .r:focus-visible { border-radius: 50%; }
    .r[aria-pressed="true"] { background: var(--vg-fg); color: var(--vg-bg); }
    .r.end { background: var(--vg-fail); border-color: var(--vg-fail); color: var(--vg-surface); }
  `];

  constructor() { super(); this._shown = Infinity; }
  connected() { if (this.autoplay) setTimeout(() => this.play(), 60); }
  disconnected() { clearTimeout(this._t); }

  /** Play the transcript word by word, marking key words and raising chips as they are heard. */
  play() {
    clearTimeout(this._t);
    const total = tokenize(this.transcript, this.keywords).length;
    if (prefersReducedMotion()) { this._shown = Infinity; this.state = 'thinking'; this.requestUpdate(); return Promise.resolve(); }
    this._shown = 0;
    this.state = 'listening';
    this.requestUpdate();
    return new Promise((resolve) => {
      const step = () => {
        this._shown++;
        const before = chipsAt(this.actions, this._shown - 1).length;
        const after = chipsAt(this.actions, this._shown);
        if (after.length > before) announce('Understood: ' + after[after.length - 1].label);
        this.requestUpdate();
        if (this._shown >= total) { this._t = setTimeout(() => { this.state = 'thinking'; resolve(); }, this.pace * 2); return; }
        this._t = setTimeout(step, this.pace);
      };
      this._t = setTimeout(step, this.pace * 2);
    });
  }

  render() {
    const words = tokenize(this.transcript, this.keywords);
    const shown = Math.min(this._shown, words.length);
    const chips = chipsAt(this.actions, shown);
    const visible = words.slice(0, shown);
    // Consecutive key words share one <mark>.
    const parts = [];
    for (const w of visible) {
      const last = parts[parts.length - 1];
      if (w.key && last && last.key) last.words.push(w);
      else parts.push({ key: w.key, words: [w] });
    }
    return html`
      <section class="wrap" aria-label="${'Voice mode, ' + this.heading}">
        <div class="top">
          <span class="kicker">${icon('mic', 14)} ${this.heading}</span>
          <button class="btn btn-ghost btn-icon x" data-click="end" aria-label="Close voice mode">${icon('x', 20)}</button>
        </div>
        <div class="mark">
          <span class="disc"><vg-presence size="96" state="${this.state}" level="0.55" label="${STATE_TEXT[this.state] || this.state}"></vg-presence></span>
          <span class="st" aria-hidden="true">${STATE_TEXT[this.state] || ''}</span>
        </div>
        <p class="said" aria-live="off">
          ${shown ? html`<span class="q">“</span>` : ''}${parts.map((p, i) => {
            const text = p.words.map((w) => w.word).join(' ');
            const sep = i ? ' ' : '';
            return p.key ? html`${sep}<mark class="w" data-key="${'k' + p.words[0].index}">${text}</mark>` : html`${sep}${p.words.map((w, j) => html`${j ? ' ' : ''}<span class="w" data-key="${'w' + w.index}">${w.word}</span>`)}`;
          })}${shown && shown >= words.length ? html`<span class="q">”</span>` : ''}
        </p>
        <div class="found">
          ${chips.length ? html`<span class="kicker">Understood so far</span>` : ''}
          <div class="acts" role="list">
            ${chips.map((a, i) => html`<div class="card act ${a.needsYes ? 'yes' : ''}" role="listitem" data-key="${'a' + i}">
              <span class="${'tile ' + (a.needsYes ? 'costly' : 'write')}">${icon(a.icon || (a.needsYes ? 'lock' : 'check'), 18)}</span>
              <span><b>${a.label}</b><small>${a.needsYes ? 'Needs your yes before anything happens' : a.note || 'Noted'}</small></span>
            </div>`)}
          </div>
        </div>
        <div class="controls">
          <button class="r" data-click="mute" aria-pressed="${this._muted ? 'true' : 'false'}" aria-label="Mute microphone">${picon('mic-off', 24)}</button>
          <button class="r" data-click="type" aria-label="Type instead">${picon('keyboard', 24)}</button>
          <button class="r end" data-click="end" aria-label="End voice mode">${picon('hang-up', 26)}</button>
        </div>
      </section>`;
  }

  mute() { this._muted = !this._muted; this.emit('vg-mute', { muted: this._muted }); this.requestUpdate(); }
  type() { this.emit('vg-type'); }
  end() { clearTimeout(this._t); this.emit('vg-end'); }
}

define('vg-voice-mode', VgVoiceMode);
