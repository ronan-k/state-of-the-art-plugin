// <vg-agent-fill> — a form the assistant fills in front of the customer. Each field fills in turn under a
// moving highlight with a typing caret; every field stays editable; "Looks right" at the end.
// play() runs the fill; without it (or with reduced motion) the form shows filled and still.
import { VgElement, define, html, css, announce, prefersReducedMotion } from '../core/element.js';
import { icon } from '../core/icons.js';
import { clientStyles } from './_styles.js';
import { fillTimeline, fillAt } from './_logic.js';
import '../presence/presence.js';

export class VgAgentFill extends VgElement {
  static props = {
    /** Heading above the form: "Your replacement" */
    heading: { type: String, default: 'Your assistant is filling this in' },
    /** One line under it */
    lede: { type: String, default: 'Check each line. You can change anything before you send it.' },
    /** [{ name, label, value, source?, type?: 'text'|'textarea' }]: source says where the value came from */
    fields: Array,
    /** Label of the final button */
    confirmLabel: { type: String, default: 'Looks right' },
    /** Milliseconds per typed character while playing (a pace, not an animation duration) */
    speed: { type: Number, default: 34 },
    /** Start filling as soon as the element is on the page */
    autoplay: Boolean,
  };

  static styles = [clientStyles, css`
    .wrap { display: flex; flex-direction: column; gap: var(--vg-s-5); padding: var(--vg-s-3) var(--c-pad) var(--vg-s-9); }
    .head { display: grid; gap: var(--vg-s-4); }
    .head .title { font-size: calc(var(--c-title) * 0.8); }
    .head .lede { font-size: var(--vg-text-md); }
    .form { position: relative; display: grid; gap: var(--vg-s-2); }
    .hl {
      position: absolute; left: 0; right: 0; top: 0; height: 0;
      border-radius: var(--c-radius); background: var(--vg-ink-soft); box-shadow: inset 3px 0 0 var(--vg-ink);
      opacity: 0; pointer-events: none;
      transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-3)) var(--vg-spring-snappy, var(--vg-ease-out)), opacity var(--vg-dur-2) var(--vg-ease-out);
    }
    .hl.on { opacity: 0; }
    .f { position: relative; display: grid; gap: var(--vg-s-1); padding: var(--vg-s-3) 0; }
    .f label { display: flex; align-items: center; justify-content: space-between; gap: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-fg-2); font-weight: 600; }
    .state { display: inline-flex; align-items: center; gap: var(--vg-s-2); font-weight: 500; color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .state.ok { color: var(--vg-ok); }
    .state.now { color: var(--vg-ink); }
    .ctrl { position: relative; }
    .in {
      width: 100%; min-height: 44px; padding: var(--vg-s-3) var(--vg-s-5);
      border: var(--vg-border-w) solid var(--vg-line-strong); border-radius: var(--vg-field-radius, var(--vg-radius));
      background: var(--vg-surface); color: var(--vg-fg); font-size: var(--vg-text-lg); line-height: var(--vg-leading-tight);
      box-shadow: var(--vg-field-shadow, none); resize: none; display: block;
    }
    /* A textarea grows with its text (no scrollbar, no fixed rows); updated() does it where field-sizing is missing. */
    textarea.in { min-height: 68px; field-sizing: content; overflow: hidden; }
    .in:focus-visible { border-color: var(--vg-ink); border-radius: var(--vg-field-radius, var(--vg-radius)); box-shadow: var(--vg-focus); }
    .f.typing .in { color: transparent; border-color: var(--vg-ink); }
    .ghost {
      position: absolute; inset: 0; padding: var(--vg-s-3) var(--vg-s-5); border: var(--vg-border-w) solid transparent;
      font-size: var(--vg-text-lg); line-height: var(--vg-leading-tight); color: var(--vg-fg); pointer-events: none;
      display: flex; align-items: center; white-space: pre-wrap; overflow: hidden;
    }
    textarea + .ghost { align-items: flex-start; }
    .caret { display: inline-block; width: 2px; height: 1.15em; margin-left: 1px; background: var(--vg-ink); vertical-align: text-bottom; animation: c-blink calc(var(--vg-dur-3) * 3) steps(1) infinite; }
    .src { font-size: var(--vg-text-xs); color: var(--vg-fg-3); display: flex; gap: var(--vg-s-2); align-items: center; min-height: 1.4em; }
    .f.empty .src { visibility: hidden; }
    .foot { display: grid; gap: var(--vg-s-3); margin-top: var(--vg-s-2); }
    .foot .muted { font-size: var(--vg-text-sm); text-align: center; }
    .thanks { display: flex; gap: var(--vg-s-4); align-items: center; padding: var(--vg-s-5) var(--vg-s-6); border-radius: var(--c-radius); background: var(--vg-ok-soft); color: var(--vg-ok); font-weight: 600; }
    .thanks span { color: var(--vg-fg); }
  `];

  constructor() {
    super();
    this._pos = null; // null: everything filled and still
    this._values = {};
    this._sent = false;
  }

  connected() { if (this.autoplay) setTimeout(() => this.play(), 60); }
  disconnected() { clearTimeout(this._raf); }

  /** Fill the form in front of the customer, field by field. Returns a promise that settles when done. */
  play() {
    clearTimeout(this._raf);
    const fields = this.fields || [];
    this._values = {};
    this._sent = false;
    if (prefersReducedMotion() || !fields.length) { this._pos = null; this.requestUpdate(); return Promise.resolve(); }
    const timeline = fillTimeline(fields, this.speed, 360);
    const t0 = performance.now();
    this._pos = { index: 0, chars: 0, moving: true };
    this.requestUpdate();
    return new Promise((resolve) => {
      const tick = (now) => {
        const pos = fillAt(timeline, fields, now - t0);
        if (!this._pos || pos.index !== this._pos.index || pos.chars !== this._pos.chars) { this._pos = pos; this.requestUpdate(); }
        if (pos.index >= fields.length) {
          this._pos = null; this.requestUpdate();
          announce('Your assistant has filled in the form. Check it, then confirm.');
          resolve();
          return;
        }
        this._raf = setTimeout(() => tick(performance.now()), 16);
      };
      this._raf = setTimeout(() => tick(performance.now()), 16);
    });
  }

  /** Current values, with the customer's edits. */
  get values() {
    const out = {};
    for (const f of this.fields || []) out[f.name] = this._values[f.name] ?? f.value ?? '';
    return out;
  }

  render() {
    const fields = this.fields || [];
    const pos = this._pos;
    const busy = !!pos;
    return html`
      <section class="wrap" aria-labelledby="h" aria-busy="${busy ? 'true' : 'false'}">
        <div class="head">
          <p class="kicker"><vg-presence size="16" state="${busy ? 'acting' : 'idle'}" decorative></vg-presence> ${busy ? 'Filling in from your account' : 'Filled in by your assistant'}</p>
          <h2 class="title" id="h">${this.heading}</h2>
          <p class="lede">${this.lede}</p>
        </div>
        <div class="form">
          <span class="${'hl' + (busy ? ' on' : '')}" aria-hidden="true"></span>
          ${fields.map((f, i) => {
            const id = 'f-' + i;
            const full = this._values[f.name] ?? f.value ?? '';
            const typing = busy && i === pos.index && !pos.moving;
            const shown = !busy || i < pos.index ? full : typing ? String(f.value ?? '').slice(0, pos.chars) : '';
            const status = !busy || i < pos.index ? 'ok' : i === pos.index ? 'now' : 'wait';
            const area = f.type === 'textarea';
            return html`
              <div class="${'f' + (typing ? ' typing' : '') + (shown ? '' : ' empty')}" data-i="${i}" data-key="${id}">
                <label for="${id}">${f.label}
                  <span class="${'state ' + status}">${status === 'ok' ? html`${icon('check', 12)} Filled` : status === 'now' ? 'Filling' : ''}</span>
                </label>
                <div class="ctrl">
                  ${area
                    ? html`<textarea class="in" id="${id}" name="${f.name}" rows="2" data-input="edit">${shown}</textarea>`
                    : html`<input class="in" id="${id}" name="${f.name}" value="${shown}" data-input="edit" autocomplete="off">`}
                  ${typing ? html`<span class="ghost" aria-hidden="true">${shown}<i class="caret"></i></span>` : ''}
                </div>
                ${f.source ? html`<span class="src">${icon('link', 12)} ${f.source}</span>` : ''}
              </div>`;
          })}
        </div>
        <div class="foot">
          ${this._sent
            ? html`<p class="thanks" role="status">${icon('check', 20)}<span>Sent. Nothing else changes without you.</span></p>`
            : html`<button class="btn btn-primary cbtn" data-click="confirm" aria-disabled="${busy ? 'true' : 'false'}">${busy ? 'Filling in' : this.confirmLabel}</button>
              <p class="muted">Nothing is sent until you press it.</p>`}
        </div>
      </section>`;
  }

  updated() {
    this.shadowRoot.querySelectorAll('textarea.in').forEach((t) => this._fit(t));
    const hl = this.$('.hl');
    if (!hl || !this._pos) return;
    const row = this.$(`.f[data-i="${this._pos.index}"]`);
    if (!row) return;
    hl.style.height = row.offsetHeight + 'px';
    hl.style.transform = `translateY(${row.offsetTop}px)`;
  }

  edit(e, el) {
    this._values[el.name] = el.value;
    if (el.tagName === 'TEXTAREA') this._fit(el);
  }

  /** Fit a textarea to its content when the browser cannot (no CSS field-sizing). */
  _fit(t) {
    if (CSS.supports?.('field-sizing', 'content')) return;
    t.style.height = 'auto';
    t.style.height = t.scrollHeight + 2 + 'px';
  }

  confirm(_e, el) {
    if (this._pos || el.getAttribute('aria-disabled') === 'true') return;
    if (!this.emit('vg-confirm', { values: this.values }, { cancelable: true })) return;
    this._sent = true;
    this.requestUpdate();
    announce('Sent');
  }
}

define('vg-agent-fill', VgAgentFill);
