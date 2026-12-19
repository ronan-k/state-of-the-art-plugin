// <vg-assistant-sheet> — the in-app assistant as a bottom sheet: a short conversation, suggestion chips,
// a text field and a mic. It sits on top of the app; the app stays visible above it.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { clientStyles } from './_styles.js';
import '../presence/presence.js';

export class VgAssistantSheet extends VgElement {
  static props = {
    /** Name shown on the sheet: "Bonk assistant" */
    heading: { type: String, default: 'Assistant' },
    /** [{ role: 'user'|'agent', text }] oldest first */
    messages: Array,
    /** Short replies the customer can tap: ["Refund me", "Send new ones"] */
    suggestions: Array,
    /** Placeholder of the text field */
    placeholder: { type: String, default: 'Message' },
    /** idle | listening | thinking: what the assistant is doing now */
    state: { type: String, default: 'idle', reflect: true },
  };

  static styles = [clientStyles, css`
    :host { display: flex; flex-direction: column; justify-content: flex-end; }
    .sheet {
      display: flex; flex-direction: column; gap: var(--vg-s-6);
      padding: var(--vg-s-4) var(--c-pad) calc(var(--vg-s-7) + 10px);
      background: var(--vg-surface); color: var(--vg-fg);
      border: var(--vg-border); border-bottom: 0;
      border-radius: var(--c-radius-lg) var(--c-radius-lg) 0 0;
      box-shadow: 0 -18px 40px -24px rgb(0 0 0 / 0.35), var(--vg-shadow-raised);
      animation: c-enter var(--vg-dur-3) var(--vg-ease-out) both;
    }
    .grab { align-self: center; width: 40px; height: 5px; border-radius: 99px; background: var(--vg-line-strong); opacity: 0.5; }
    header { display: flex; align-items: center; gap: var(--vg-s-4); }
    header h2 { font-family: var(--vg-font-display); font-size: var(--vg-text-lg); font-weight: var(--vg-heading-weight); flex: 1; }
    .state { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .log { display: flex; flex-direction: column; gap: var(--vg-s-4); }
    .msg {
      max-width: 86%; padding: var(--vg-s-4) var(--vg-s-5); border-radius: var(--c-radius);
      font-size: var(--vg-text-lg); line-height: var(--vg-leading-tight); text-wrap: pretty;
      animation: c-enter var(--vg-dur-3) var(--vg-ease-out) both; animation-delay: calc(var(--i, 0) * var(--vg-dur-1));
    }
    .msg.agent { align-self: flex-start; background: var(--vg-surface-2); border-bottom-left-radius: var(--vg-radius-sm); }
    .msg.user {
      align-self: flex-end; background: var(--vg-ink); color: var(--vg-on-ink);
      border-bottom-right-radius: var(--vg-radius-sm);
    }
    .chips { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); }
    .chips .chip { animation: c-enter var(--vg-dur-3) var(--vg-ease-out) both; animation-delay: calc(var(--i, 0) * var(--vg-dur-1)); }
    form { display: flex; align-items: center; gap: var(--vg-s-3); }
    .input {
      flex: 1; min-width: 0; height: var(--c-hit); padding: 0 var(--vg-s-6);
      border: var(--vg-border-w) solid var(--vg-line-strong); border-radius: var(--vg-radius-pill);
      background: var(--vg-bg); font-size: var(--vg-text-lg); color: var(--vg-fg);
    }
    .input::placeholder { color: var(--vg-fg-3); }
    .input:focus-visible { border-color: var(--vg-ink); border-radius: var(--vg-radius-pill); }
    .round {
      flex: none; display: grid; place-items: center; width: var(--c-hit); height: var(--c-hit); padding: 0;
      border-radius: 50%; border: var(--vg-border-w) solid var(--vg-ink); background: var(--vg-ink); color: var(--vg-on-ink);
      cursor: pointer; box-shadow: var(--vg-btn-shadow, none);
      transition: transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out));
    }
    .round:active { transform: translate(var(--vg-press-x, 0px), var(--vg-press-y, 0px)) scale(var(--vg-press-scale, 0.95)); }
    .round:focus-visible { border-radius: 50%; }
    .round.alt { background: var(--vg-surface); color: var(--vg-fg); border-color: var(--vg-line-strong); }
    :host([state="listening"]) .round.mic { background: var(--vg-fail); border-color: var(--vg-fail); color: var(--vg-surface); }
    .typing { display: inline-flex; gap: 4px; padding: var(--vg-s-5) var(--vg-s-5); }
    .typing i { width: 7px; height: 7px; border-radius: 50%; background: var(--vg-fg-3); animation: c-blink calc(var(--vg-dur-3) * 4) infinite; }
    .typing i:nth-child(2) { animation-delay: var(--vg-dur-2); } .typing i:nth-child(3) { animation-delay: calc(var(--vg-dur-2) * 2); }
  `];

  render() {
    const msgs = this.messages || [];
    const stateText = { listening: 'Listening', thinking: 'Thinking' }[this.state] || 'Here to help';
    return html`
      <section class="sheet" role="dialog" aria-label="${this.heading}">
        <span class="grab" aria-hidden="true"></span>
        <header>
          <vg-presence size="24" state="${this.state === 'idle' ? 'idle' : this.state}" decorative></vg-presence>
          <h2>${this.heading}</h2>
          <span class="state">${stateText}</span>
        </header>
        <div class="log" role="log" aria-label="Conversation">
          ${msgs.map((m, i) => html`<p class="msg ${m.role === 'user' ? 'user' : 'agent'}" data-key="${'m' + i}" style="${`--i:${Math.min(i, 4)}`}">
            <span class="sr-only">${m.role === 'user' ? 'You: ' : 'Assistant: '}</span>${m.text}</p>`)}
          ${this.state === 'thinking' ? html`<p class="msg agent typing" aria-label="Assistant is writing"><i></i><i></i><i></i></p>` : ''}
        </div>
        ${(this.suggestions || []).length ? html`<div class="chips" role="group" aria-label="Suggestions">
          ${this.suggestions.map((s, i) => html`<button type="button" class="chip" data-click="pick" data-text="${s}" style="${`--i:${i + 2}`}">${s}</button>`)}
        </div>` : ''}
        <form data-submit="send">
          <label class="sr-only" for="q">Message</label>
          <input id="q" class="input" name="q" autocomplete="off" placeholder="${this.placeholder}">
          <button type="button" class="round mic alt" data-click="mic" aria-pressed="${this.state === 'listening' ? 'true' : 'false'}" aria-label="${this.state === 'listening' ? 'Stop listening' : 'Speak instead'}">${icon('mic', 20)}</button>
          <button type="submit" class="round" aria-label="Send">${icon('arrow-up', 20)}</button>
        </form>
      </section>`;
  }

  /** Add a message (as the customer or the assistant). */
  say(role, text) {
    this.messages = [...(this.messages || []), { role, text }];
  }

  pick(_e, el) { this._send(el.dataset.text, 'suggestion'); }

  send(e) {
    e.preventDefault();
    const input = this.$('#q');
    const text = input.value.trim();
    if (!text) return;
    if (this._send(text, 'typed')) input.value = '';
  }

  _send(text, source) {
    if (!this.emit('vg-send', { text, source }, { cancelable: true })) return false;
    this.say('user', text);
    this.suggestions = [];
    announce('Sent');
    return true;
  }

  mic() {
    const next = this.state === 'listening' ? 'idle' : 'listening';
    if (!this.emit('vg-mic', { listening: next === 'listening' }, { cancelable: true })) return;
    this.state = next;
  }
}

define('vg-assistant-sheet', VgAssistantSheet);
