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
    /* The brand composes this screen with the --vg-voice-* tokens (tokens/tokens.css): where the mark sits, how the words are set. */
    .wrap {
      flex: 1 0 auto; min-height: 100%; display: flex; flex-direction: column; overflow: clip;
      padding: var(--vg-s-3) var(--c-pad) var(--vg-s-8); gap: var(--vg-s-5);
    }
    .top { display: flex; align-items: center; justify-content: space-between; }
    .x { width: 44px; height: 44px; border-radius: 50%; }
    .x:focus-visible { border-radius: 50%; }
    .mark {
      order: var(--vg-voice-mark-order, 1); display: grid; grid-auto-flow: var(--vg-voice-mark-flow, row); align-items: center; justify-items: center;
      justify-content: var(--vg-voice-mark-justify, center); gap: var(--vg-s-4) var(--vg-s-5); margin: var(--vg-voice-mark-margin, var(--vg-s-4) 0 0);
    }
    .disc {
      display: grid; place-items: center; width: var(--vg-voice-disc-w, 120px); height: var(--vg-voice-disc-h, 120px); max-width: 100%;
      background: var(--vg-voice-disc-bg, var(--vg-surface)); border: var(--vg-voice-disc-border, var(--vg-border));
      border-radius: var(--vg-voice-disc-radius, 50%); box-shadow: var(--vg-voice-disc-shadow, var(--vg-shadow-raised));
    }
    .disc vg-presence { color: var(--vg-voice-mark-fg, var(--vg-ink)); scale: var(--vg-voice-mark-scale, 1); margin: -48px; }
    .st { order: var(--vg-voice-state-order, 0); font-size: var(--vg-text-md); color: var(--vg-fg-2); font-weight: 600; }
    .said {
      --k: 1; --out: calc(var(--vg-voice-said-bleed, 0) * var(--c-pad));
      order: 2; margin: var(--vg-voice-said-margin, 0); padding: var(--vg-voice-said-pad, 0);
      margin-inline: calc(-1 * var(--out)); padding-inline: calc(var(--out) + var(--vg-voice-said-pad-x, 0px));
      background: var(--vg-voice-said-bg, transparent); border: var(--vg-voice-said-border, 0 solid transparent);
      border-radius: var(--vg-voice-said-radius, 0); box-shadow: var(--vg-voice-said-shadow, none);
      font-family: var(--vg-font-display); font-size: calc(var(--vg-voice-said-size, var(--vg-text-2xl)) * var(--k)); line-height: 1.3;
      font-weight: var(--vg-voice-said-weight, 500); text-align: var(--vg-voice-said-align, start);
      color: var(--vg-voice-said-fg, var(--vg-fg)); text-wrap: pretty; min-height: 4em; overflow-wrap: anywhere;
    }
    .said.long { --k: 0.78; }
    .said::before { content: var(--vg-voice-said-before, none); }
    .said .w { animation: w-in var(--vg-dur-2) var(--vg-ease-out) both; }
    @keyframes w-in { from { opacity: 0; } }
    /* A key word is drawn on a layer of its own, so the same rule makes a highlight, a half-height marker or a rule under the word */
    .said mark {
      background: linear-gradient(var(--vg-voice-key-bg, var(--vg-ink-soft)) 0 0) 0 100% / 100% var(--vg-voice-key-h, 100%) no-repeat;
      color: var(--vg-voice-key-fg, var(--vg-ink)); border-radius: var(--vg-voice-key-radius, var(--vg-radius-sm));
      padding: 0 0.12em; margin: 0 -0.06em; font-weight: var(--vg-voice-key-weight, 650); font-style: var(--vg-voice-key-style, normal);
      position: relative; box-decoration-break: clone; -webkit-box-decoration-break: clone;
      animation: var(--vg-voice-key-in, k-wipe) var(--vg-dur-3) var(--vg-voice-key-ease, var(--vg-ease-out)) both;
    }
    @keyframes k-wipe { from { background-size: 0 var(--vg-voice-key-h, 100%); } }
    @keyframes k-rise { from { background-size: 100% 0; } }
    @keyframes k-jump { from { top: 0.5em; opacity: 0; } 30% { opacity: 1; } }
    @keyframes k-blink { 0%, 50% { background-size: 0 0; color: inherit; } 25%, 75% { background-size: 100% var(--vg-voice-key-h, 100%); } }
    .q { opacity: 0.7; }
    .found { order: 3; display: grid; gap: var(--vg-s-3); margin-top: auto; }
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
    /* Hanging up stays in reach however much was said */
    .controls {
      position: sticky; bottom: 0; margin: 0 calc(-1 * var(--c-pad)) calc(-1 * var(--vg-s-8)); padding: var(--vg-s-4) var(--c-pad) var(--vg-s-8);
      background: var(--vg-bg); order: 4; display: flex; justify-content: var(--vg-voice-controls-justify, center); gap: var(--vg-voice-controls-gap, var(--vg-s-7));
    }
    .r {
      display: grid; place-items: center; flex: var(--vg-voice-btn-flex, none); width: 60px; height: 60px; border-radius: var(--vg-voice-btn-radius, 50%); padding: 0; cursor: pointer;
      border: var(--vg-border-w) solid var(--vg-line-strong); background: var(--vg-surface); color: var(--vg-fg);
      box-shadow: var(--vg-btn-shadow, none);
    }
    .r:focus-visible { border-radius: var(--vg-voice-btn-radius, 50%); }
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
        <p class="${words.length > ((this.actions || []).length > 2 ? 16 : 24) ? 'said long' : 'said'}" aria-live="off">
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
