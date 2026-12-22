// <vg-assistant-panel> — the assistant beside the page, not over it: docked at the bottom or as a column on the right.
// Its mark changes posture with what it does, five bars follow the voice, the last thing said stays in sight, and the
// history opens on demand. Put a <vg-spoken-line> in it, or use the field it comes with.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { bars, barsCss } from './_bars.js';
import '../presence/presence.js';

const SAYS = { idle: 'Ready', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking', acting: 'Working on the page', waiting: 'Waiting for you', error: 'Something went wrong', offline: 'Offline' };
const BARS = { listening: 'level', speaking: 'talk', acting: 'busy', thinking: 'busy' };

export class VgAssistantPanel extends VgElement {
  static props = {
    /** Shown. Use show() and close() to move the focus with it */
    open: { type: Boolean, default: false, reflect: true },
    /** Where it sits: docked (bottom of its container) or column (full height, on the right) */
    layout: { type: String, default: 'docked', reflect: true },
    /** The assistant's name */
    name: { type: String, default: 'Assistant' },
    /** idle, listening, thinking, speaking, acting, waiting, error or offline */
    state: { type: String, default: 'idle', reflect: true },
    /** What it is doing, in plain words. Defaults to the state's name */
    label: String,
    /** Loudness of the voice, 0 to 1 */
    level: { type: Number, default: 0 },
    /** What was said: [{ id, role: 'user' | 'agent', text }], oldest first */
    messages: Array,
    /** Show everything that was said, not only the last answer */
    history: { type: Boolean, default: false, reflect: true },
    /** Show the microphone button */
    voice: { type: Boolean, default: true },
    /** Placeholder of the built-in field */
    placeholder: { type: String, default: 'Ask for something' },
  };

  static styles = [barsCss, css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    :host(:not([open])) { display: none; }
    :host([layout="column"]) { height: 100%; }
    .panel {
      display: grid; grid-template-rows: auto minmax(0, auto) auto; gap: var(--vg-s-4); max-height: 100%; padding: var(--vg-s-5) var(--vg-s-6);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); background-color: var(--vg-surface); border: var(--vg-frame-border, var(--vg-border));
      border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
      animation: up var(--vg-dur-2) var(--vg-ease-out) both;
    }
    :host([layout="column"]) .panel { height: 100%; grid-template-rows: auto minmax(0, 1fr) auto; animation: side calc(var(--vg-dur-2) * 1.2) var(--vg-ease-out) both; }
    @keyframes up { from { opacity: 0; transform: translateY(var(--vg-enter-distance, 8px)); } }
    @keyframes side { from { opacity: 0; transform: translateX(calc(var(--vg-enter-distance, 8px) * 2)); } }

    header { display: flex; align-items: center; gap: var(--vg-s-4); min-width: 0; }
    .face { flex: none; display: grid; transition: transform calc(var(--vg-dur-2) * 1.1) var(--vg-ease-out); }
    :host([state="thinking"]) .face { transform: rotate(-7deg); }
    :host([state="listening"]) .face { transform: scale(1.06); }
    .id { flex: 1; min-width: 0; line-height: 1.3; }
    h3 { font: var(--vg-heading-weight, 600) var(--vg-text-md) / 1.3 var(--vg-font-display); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .now { font-size: var(--vg-text-xs); color: var(--vg-fg-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    :host([state="waiting"]) .now { color: var(--vg-costly); font-weight: 600; }
    :host([state="error"]) .now { color: var(--vg-fail); font-weight: 600; }

    .said { min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
    :host([history]:not([layout="column"])) .said { max-height: 260px; animation: open calc(var(--vg-dur-3) * 0.8) var(--vg-ease-out) both; transform-origin: 50% 100%; }
    @keyframes open { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * 2)); } }
    ul { display: grid; gap: var(--vg-s-4); padding-block: var(--vg-s-2); }
    li { max-width: 92%; font-size: var(--vg-text-md); overflow-wrap: anywhere; animation: said calc(var(--vg-dur-2) * 0.7) var(--vg-ease-out) both; }
    li[data-role="user"] { justify-self: end; padding: var(--vg-s-3) var(--vg-s-5); border-radius: var(--vg-radius); background: var(--vg-surface-2); }
    @keyframes said { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * 0.75)); } }
    .none { font-size: var(--vg-text-sm); color: var(--vg-fg-3); }
    @container (max-width: 360px) { .now { white-space: normal; } header .bars { display: none; } }

    form { display: flex; align-items: center; gap: var(--vg-s-3); }
    .mic { position: relative; }
    .mic::after { content: ""; position: absolute; inset: -9px; border-radius: calc(var(--vg-btn-radius, var(--vg-radius)) + 8px); border: 8px solid color-mix(in srgb, var(--vg-ink) 30%, transparent); opacity: 0; pointer-events: none; }
    :host([state="listening"]) .mic { border-color: var(--vg-ink); color: var(--vg-ink); }
    :host([state="listening"]) .mic::after { animation: halo calc(var(--vg-dur-3) * 5) var(--vg-ease-in-out) infinite; }
    @keyframes halo { 0%, 100% { opacity: 0; transform: scale(0.7); } 50% { opacity: 1; transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) { :host([state="listening"]) .mic::after { animation: none; opacity: 0.6; } }
  `];

  render() {
    const all = this.messages || [];
    const whole = this.history || this.layout === 'column';
    const last = all.findLast((m) => m.role !== 'user') || all.at(-1);
    const shown = whole ? all : last ? [last] : [];
    const mode = BARS[this.state];
    const listening = this.state === 'listening';
    return html`
      <section class="panel" aria-label="${this.name}" data-keydown="onKey">
        <header>
          <span class="face"><vg-presence size="40" state="${this.state}" level="${this.level}" decorative></vg-presence></span>
          <div class="id"><h3>${this.name}</h3><p class="now" role="status">${this.label || SAYS[this.state] || SAYS.idle}</p></div>
          ${mode ? bars(mode, this.level) : ''}
          ${this.layout !== 'column' && all.length > 1 ? html`<button class="btn btn-icon btn-sm btn-ghost" type="button" data-key="h" data-click="toggleHistory" aria-expanded="${this.history ? 'true' : 'false'}" aria-label="What was said" title="What was said">${icon(this.history ? 'chevron-down' : 'chevron-up', 16)}</button>` : ''}
          <button class="btn btn-icon btn-sm btn-ghost" type="button" data-key="x" data-click="close" aria-label="Close ${this.name}" title="Close">${icon('x', 16)}</button>
        </header>
        <div class="said" ${whole && all.length ? html`tabindex="0" role="log" aria-label="What was said"` : ''}>${shown.length
          ? html`<ul>${shown.map((m, i) => html`<li data-key="m-${m.id ?? all.indexOf(m)}" data-role="${m.role}"><span class="sr-only">${m.role === 'user' ? 'You' : this.name}: </span>${m.text}</li>`)}</ul>`
          : html`<p class="none">Nothing said yet</p>`}</div>
        <slot name="line"><form data-submit="send">
          ${this.voice ? html`<button class="btn btn-icon mic" type="button" data-click="mic" aria-pressed="${listening ? 'true' : 'false'}" aria-label="Talk" title="Talk">${icon(listening ? 'stop' : 'mic', 16)}</button>` : ''}
          <input class="field" type="text" aria-label="Message to ${this.name}" placeholder="${this.placeholder}" autocomplete="off" enterkeyhint="send">
          <button class="btn btn-icon btn-primary" type="submit" aria-label="Send" title="Send">${icon('send', 16)}</button>
        </form></slot>
      </section>`;
  }

  changed(name) {
    if (name === 'messages' || name === 'history') this._toEnd = true;
  }

  updated() {
    if (!this._toEnd) return;
    this._toEnd = false;
    const s = this.$('.said');
    if (s) s.scrollTop = s.scrollHeight;
  }

  /** Open it and put the keyboard in its field. */
  show() {
    if (this.open) return;
    this._opener = document.activeElement;
    this.open = true;
    this.update();
    (this.querySelector('[slot="line"]') || this.$('.field'))?.focus?.({ preventScroll: true });
  }

  /** Close it; the keyboard goes back to what opened it. */
  close() {
    if (!this.open || !this.emit('vg-panel-close', {}, { cancelable: true })) return;
    this.open = false;
    if (this._opener?.isConnected) this._opener.focus({ preventScroll: true });
    this._opener = null;
  }

  toggleHistory() {
    this.history = !this.history;
    this.emit('vg-panel-history', { open: this.history });
  }

  mic() { this.emit('vg-panel-mic', { on: this.state !== 'listening' }); }

  send(e) {
    e.preventDefault();
    const field = this.$('.field');
    const text = field.value.trim();
    if (!text || !this.emit('vg-panel-send', { text }, { cancelable: true })) return;
    field.value = '';
    announce('Sent');
  }

  onKey(e) {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    e.preventDefault();
    this.close();
  }
}

define('vg-assistant-panel', VgAssistantPanel);
