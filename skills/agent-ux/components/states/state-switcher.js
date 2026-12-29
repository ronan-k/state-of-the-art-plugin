// <vg-state-switcher> — a development aid. Wrap a <vg-async> and a reviewer can force every
// state from a small toolbar, so no state ships unseen. Not for production screens.
import { VgElement, define, html, css } from '../core/element.js';

const ALL = {
  live: { label: 'Live', hint: 'The real request decides' },
  loading: { label: 'Loading' },
  empty: { label: 'Empty' },
  error: { label: 'Error' },
  partial: { label: 'Partial' },
  ready: { label: 'Ready' },
  long: { label: 'Long content', hint: 'The host swaps in worst-case data' },
  slow: { label: 'Slow network', hint: 'The host delays the request' },
};
// States <vg-async> can be forced into directly. The others are requests to the host.
const FORCED = ['loading', 'empty', 'error', 'partial', 'ready'];

export class VgStateSwitcher extends VgElement {
  static props = {
    /** The selected state: live | loading | empty | error | partial | ready | long | slow */
    value: { type: String, default: 'live', reflect: true },
    /** Which states to offer, in order */
    states: { type: Array, default: () => Object.keys(ALL) },
    /** id of the <vg-async> to drive. Default: the first one inside. */
    for: String,
    /** Toolbar caption */
    label: { type: String, default: 'Preview state' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-5);
      padding: var(--vg-s-3) var(--vg-s-4) var(--vg-s-3) var(--vg-s-5); margin-bottom: var(--vg-s-5);
      border: 1px dashed var(--vg-line-strong); border-radius: var(--vg-radius);
    }
    .caps { flex: none; }
    .opts { display: flex; flex-wrap: wrap; gap: var(--vg-s-1); }
    .opt {
      height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4); border: 1px solid transparent; border-radius: var(--vg-radius-sm);
      background: none; color: var(--vg-fg-2); font: var(--vg-text-xs) var(--vg-font-mono); cursor: pointer; white-space: nowrap;
    }
    .opt:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
    .opt[aria-checked="true"] { background: var(--vg-fg); color: var(--vg-bg); }
    .opt:focus-visible { border-radius: var(--vg-radius-sm); }
  `;

  get _states() {
    const list = (this.states || []).filter((s) => ALL[s]);
    return list.length ? list : Object.keys(ALL);
  }

  /** The <vg-async> being driven. */
  get target() {
    return (this.for && this.getRootNode().getElementById?.(this.for)) || this.querySelector('vg-async');
  }

  connected() {
    if (this.value !== 'live') this._apply(false);
  }

  changed(name) {
    if (name === 'value' && this._connected) this._apply(false);
  }

  render() {
    const cur = this._states.includes(this.value) ? this.value : this._states[0];
    return html`
      <div class="bar">
        <span class="caps" id="c">${this.label}</span>
        <div class="opts" role="radiogroup" aria-labelledby="c" data-keydown="onKey">
          ${this._states.map((s) => html`
            <button type="button" class="opt" role="radio" data-s="${s}" data-click="pick"
              aria-checked="${s === cur ? 'true' : 'false'}" tabindex="${s === cur ? '0' : '-1'}"
              ${ALL[s].hint ? html`title="${ALL[s].hint}"` : ''}>${ALL[s].label}</button>`)}
        </div>
      </div>
      <slot></slot>
    `;
  }

  _apply(user) {
    const t = this.target;
    const state = this.value;
    if (t) t.state = FORCED.includes(state) ? state : '';
    if (user) this.emit('vg-force-state', { state, target: t });
  }

  _select(s, user = true) {
    if (s === this.value) return;
    this._user = user;
    this.value = s; // changed() applies it
    if (user) this.emit('vg-force-state', { state: s, target: this.target });
  }

  pick(_e, node) { this._select(node.dataset.s); }

  // Radio group: arrows move and select, Home/End jump.
  onKey(e) {
    const list = this._states;
    const i = list.indexOf(this.value);
    let j = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % list.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + list.length) % list.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = list.length - 1;
    if (j < 0) return;
    e.preventDefault();
    this._select(list[j]);
    queueMicrotask(() => this.$(`[data-s="${list[j]}"]`)?.focus());
  }
}

define('vg-state-switcher', VgStateSwitcher);
