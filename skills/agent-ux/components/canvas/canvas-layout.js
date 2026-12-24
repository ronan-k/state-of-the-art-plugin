// <vg-canvas-layout> — the two-pane shell: the conversation on one side, the artifact on the other.
// A real separator (role="separator": arrow keys, Home/End, Enter or double-click to reset), minimum
// sizes, a remembered split, and below the width where both fit, one pane at a time with a single
// "Show conversation / Show artifact" switch. Focus moves to the artifact when one opens.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { clampSplit, splitBounds, splitKey, isStacked } from './split.js';
import { cicon } from './_util.js';

/** A label inside a sentence. Only the two default words lose their capital: "Contrat Dupont" is a name. */
const inText = (label) => (label === 'Conversation' || label === 'Artifact' ? label.toLowerCase() : label);

export class VgCanvasLayout extends VgElement {
  static props = {
    /** The conversation's share of the width, 0 to 1 */
    split: { type: Number, default: 0.4 },
    /** Narrowest the conversation may get, px */
    minConversation: { type: Number, default: 280 },
    /** Narrowest the artifact may get, px */
    minArtifact: { type: Number, default: 360 },
    /** Is an artifact open? Off: the conversation takes the whole width. */
    open: { type: Boolean, default: true, reflect: true },
    /** Which pane shows when only one fits: conversation | artifact */
    active: { type: String, default: 'conversation', reflect: true },
    /** localStorage key to remember the split under. Empty: not remembered. */
    remember: String,
    /** Names of the two panes, for labels and the switch */
    conversationLabel: { type: String, default: 'Conversation' },
    artifactLabel: { type: String, default: 'Artifact' },
  };

  static styles = css`
    :host { display: block; height: 100%; min-height: 240px; min-width: 0; }
    .shell { display: grid; grid-template-columns: var(--a, 40%) auto minmax(0, 1fr); height: 100%; min-height: inherit; background: var(--vg-bg); }
    .shell:not([data-open]), .shell[data-stacked] { grid-template-columns: minmax(0, 1fr); }
    .shell[data-stacked] { grid-template-rows: auto minmax(0, 1fr); }
    .pane { min-width: 0; min-height: 0; overflow: auto; }
    .pane:focus-visible { box-shadow: inset 0 0 0 2px var(--vg-ink); border-radius: 0; }
    .shell:not([data-open]) .art, .shell:not([data-open]) .sep { display: none; }
    .shell[data-stacked] .sep { display: none; }
    .shell[data-stacked][data-active="artifact"] .conv, .shell[data-stacked][data-active="conversation"] .art { display: none; }
    .sep {
      position: relative; width: 9px; cursor: col-resize; touch-action: none; background: transparent;
      display: grid; place-items: center;
    }
    /* A 1px rule to look at, a 25px strip to grab */
    .sep::before { content: ""; position: absolute; top: 0; bottom: 0; left: 4px; width: 1px; background: var(--vg-line); transition: background var(--vg-dur-1) var(--vg-ease-out); }
    .sep::after { content: ""; position: absolute; top: 0; bottom: 0; left: -8px; right: -8px; }
    .sep .grip { position: relative; z-index: 1; width: 5px; height: 28px; border-radius: var(--vg-radius-pill); background: var(--vg-line-strong); transition: background var(--vg-dur-1) var(--vg-ease-out); }
    .sep:hover::before, .sep[data-drag]::before, .sep:focus-visible::before { background: var(--vg-ink); }
    .sep:hover .grip, .sep[data-drag] .grip, .sep:focus-visible .grip { background: var(--vg-ink); }
    .sep:focus-visible { box-shadow: none; }
    .sep:focus-visible::before { width: 3px; left: 3px; }
    .switch { display: none; align-items: center; gap: var(--vg-s-4); padding: var(--vg-s-3) var(--vg-s-5); border-bottom: var(--vg-border); background: var(--vg-surface); }
    .shell[data-stacked] .switch { display: flex; }
    .shell:not([data-open]) .switch { display: none; }
    .switch .now { font-size: var(--vg-text-sm); font-weight: 600; }
  `;

  constructor() {
    super();
    this._w = 0;
    this._initial = null;
  }

  connected() {
    this._initial = this.split;
    if (this.remember) {
      try {
        const saved = Number(localStorage.getItem(this.remember));
        if (saved > 0 && saved < 1) this._v.split = saved;
      } catch { /* storage unavailable: start from the default */ }
    }
    this._ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (Math.abs(w - this._w) < 0.5) return;
      this._w = w;
      this.update();
    });
    this._ro.observe(this);
    this._w = this.getBoundingClientRect().width;
    this.update();
  }
  disconnected() { this._ro?.disconnect(); }

  get limits() { return { minA: this.minConversation, minB: this.minArtifact }; }
  get stacked() { return isStacked(this._w, this.limits); }

  changed(name, value, old) {
    if (name === 'open' && value && old === false && this._connected) queueMicrotask(() => this.focusArtifact());
  }

  render() {
    const f = clampSplit(this.split, this._w, this.limits);
    const b = splitBounds(this._w, this.limits);
    const stacked = this.stacked;
    const showing = this.active === 'artifact' ? 'artifact' : 'conversation';
    const other = showing === 'artifact' ? this.conversationLabel : this.artifactLabel;
    return html`
      <div class="shell" style="--a: ${(f * 100).toFixed(2)}%" ${stacked ? html`data-stacked` : ''} ${this.open ? html`data-open` : ''} data-active="${showing}">
        <div class="switch">
          <span class="now grow truncate">${showing === 'artifact' ? this.artifactLabel : this.conversationLabel}</span>
          <button class="btn btn-sm" data-click="onLayoutSwitch">${cicon(showing === 'artifact' ? 'chevron-left' : 'chevron-right', 14)} Show ${inText(other)}</button>
        </div>
        <div class="pane conv" id="conv" role="region" aria-label="${this.conversationLabel}" tabindex="-1"><slot name="conversation"></slot></div>
        <div class="sep" role="separator" tabindex="0" aria-orientation="vertical" aria-controls="conv"
          aria-valuenow="${Math.round(f * 100)}" aria-valuemin="${b.min}" aria-valuemax="${b.max}"
          aria-valuetext="${this.conversationLabel} ${Math.round(f * 100)} percent of the width"
          aria-label="Resize ${inText(this.conversationLabel)} and ${inText(this.artifactLabel)}"
          title="Drag to resize. Arrow keys move it, Enter or double-click resets."
          data-keydown="onLayoutSepKey"><span class="grip"></span></div>
        <div class="pane art" id="art" role="region" aria-label="${this.artifactLabel}" tabindex="-1"><slot name="artifact"></slot></div>
      </div>
    `;
  }

  updated() {
    const sep = this.$('.sep');
    if (!sep || sep._vg) return;
    sep._vg = true;
    sep.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      sep.setPointerCapture(e.pointerId);
      sep.setAttribute('data-drag', '');
      const box = this.getBoundingClientRect();
      const rtl = getComputedStyle(this).direction === 'rtl';
      const move = (ev) => {
        const x = rtl ? box.right - ev.clientX : ev.clientX - box.left;
        this.setSplit(x / box.width, false);
      };
      const stop = () => {
        sep.removeEventListener('pointermove', move);
        sep.removeAttribute('data-drag');
        this.setSplit(this.split, true);
      };
      sep.addEventListener('pointermove', move);
      sep.addEventListener('pointerup', stop, { once: true });
      sep.addEventListener('pointercancel', stop, { once: true });
    });
    sep.addEventListener('dblclick', () => this.setSplit(this._initial ?? 0.4, true));
  }

  /** Move the separator. `done` is false while dragging; the split is stored and announced when it settles. */
  setSplit(fraction, done = true) {
    const f = clampSplit(fraction, this._w, this.limits);
    this.split = f;
    if (!done) return;
    if (this.remember) { try { localStorage.setItem(this.remember, String(f)); } catch { /* not remembered */ } }
    this.emit('vg-split-change', { split: f, conversationPx: Math.round(f * this._w), artifactPx: Math.round((1 - f) * this._w) });
  }

  onLayoutSepKey(e) {
    const rtl = getComputedStyle(this).direction === 'rtl';
    const cur = clampSplit(this.split, this._w, this.limits);
    const next = splitKey(cur, e.key, this._w, this.limits, { shift: e.shiftKey, rtl, initial: this._initial ?? 0.4 });
    if (next == null) return;
    e.preventDefault();
    this.setSplit(next, true);
  }

  onLayoutSwitch() { this.show(this.active === 'artifact' ? 'conversation' : 'artifact'); }

  /** Show one pane when only one fits. With both visible it only moves focus there. */
  show(which, { focus = false } = {}) {
    this.active = which === 'artifact' ? 'artifact' : 'conversation';
    this.update();
    this.emit('vg-pane-change', { active: this.active, stacked: this.stacked });
    if (this.stacked) announce(`Showing ${inText(this.active === 'artifact' ? this.artifactLabel : this.conversationLabel)}`);
    if (focus) this.$(this.active === 'artifact' ? '#art' : '#conv')?.focus({ preventScroll: true });
  }

  /** An artifact just opened: bring it into view and put focus on it, so the next Tab lands inside. */
  focusArtifact() {
    if (!this.open) this.open = true;
    this.show('artifact', { focus: true });
    announce(`${this.artifactLabel} opened${this.stacked ? '' : ` beside the ${inText(this.conversationLabel)}`}`);
  }

  /** Close the artifact pane and return focus to the conversation. */
  closeArtifact() {
    this.open = false;
    this.show('conversation', { focus: true });
  }
}

define('vg-canvas-layout', VgCanvasLayout);
