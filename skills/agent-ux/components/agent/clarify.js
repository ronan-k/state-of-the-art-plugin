// <vg-clarify> — the agent is unsure and asks instead of guessing: one question, two or three
// concrete options, room for something else, and a way out to a person.
import { VgElement, define, html, css, announce, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, recommendedOption } from './_live-util.js';

const OTHER = '__other';

export class VgClarify extends VgElement {
  static props = {
    /** { id, prompt, why?, options: [{ id, label, detail?, recommended? }], allowOther?, recommended?: option id } */
    question: Object,
    /** Set once answered: { optionId } or { text }. Makes the card read-only. */
    answer: Object,
    /** Set once handed off to a person. Makes the card read-only. */
    handedOff: { type: Boolean, reflect: true },
    /** Offer "Hand off to a person" */
    handoff: { type: Boolean, default: true },
  };

  static styles = [liveSheet(css), css`
    fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
    legend { padding: 0; }
    .why { margin-top: var(--vg-s-3); font-size: var(--vg-text-sm); color: var(--vg-fg-2); max-width: 64ch; }
    .opts { display: grid; gap: var(--vg-s-3); margin-top: var(--vg-s-5); }
    .opt { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: var(--vg-s-4); padding: var(--vg-s-4) var(--vg-s-5); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line-strong); border-radius: var(--vg-radius); cursor: pointer; }
    .opt:hover { background: var(--vg-surface-2); }
    .opt[data-on] { border-color: var(--vg-ink); background: var(--vg-ink-soft); }
    .opt input { margin: 2px 0 0; width: 16px; height: 16px; accent-color: var(--vg-ink); }
    .opt b { display: block; font-weight: 550; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .opt .d { display: block; margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-2); overflow-wrap: anywhere; }
    .rec { display: inline-block; margin-left: var(--vg-s-3); font-size: var(--vg-text-2xs); font-weight: 600; color: var(--vg-ink); vertical-align: 1px; }
    .hint { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .send { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); }
    .other { margin: var(--vg-s-3) 0 0 32px; }
    .body .err { margin-top: var(--vg-s-4); }
    .foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--vg-s-3) var(--vg-s-6); }
    .chosen { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: var(--vg-s-4); margin-top: var(--vg-s-5); padding-top: var(--vg-s-5); border-top: var(--vg-border); }
    .chosen svg { margin-top: 2px; color: var(--vg-ok); }
    .chosen[data-k="handoff"] svg { color: var(--vg-fg-2); }
    .chosen b { font-weight: 600; }
    .chosen .d { display: block; font-size: var(--vg-text-sm); color: var(--vg-fg-2); overflow-wrap: anywhere; }
    .ask { color: var(--vg-fg-2); margin-top: var(--vg-s-2); border-radius: var(--vg-radius-sm); }
    .q { display: block; margin-top: var(--vg-s-2); }
  `];

  connected() { this._uid = this._uid || nextId('vg-clarify'); }

  changed(name, value, old) {
    // A recommended option starts selected; otherwise nothing is, and Answer waits for a choice.
    if (name === 'question' && value?.id !== old?.id) { this._pick = recommendedOption(value); this._text = ''; this._err = ''; }
  }

  render() {
    const q = this.question;
    if (!q) return html`<div class="card body"><p class="empty">The agent has no question for you.</p></div>`;
    const options = Array.isArray(q.options) ? q.options : [];
    const done = this.handedOff || !!this.answer;
    if (done) return this.closed(q, options);
    const name = `${this._uid}-r`;
    const rec = recommendedOption(q);
    const ready = !!this._pick;
    return html`
      <form class="card" data-submit="onClarifySubmit" novalidate>
        <div class="body">
          <fieldset ${this._err ? html`aria-describedby="${this._uid}-e"` : ''}>
            <legend>
              <span class="eyebrow caps">${icon('info', 14)} The agent needs your call</span>
              <span class="title q">${q.prompt}</span>
            </legend>
            ${q.why ? html`<p class="why">${q.why}</p>` : ''}
            <div class="opts">
              ${options.map((o) => html`
                <label class="opt" ${this._pick === o.id ? html`data-on` : ''}>
                  <input type="radio" name="${name}" value="${o.id}" data-change="onClarifyPick" ${this._pick === o.id ? html`checked` : ''}>
                  <span><b>${o.label}${o.id === rec ? html`<span class="rec">Recommended</span>` : ''}</b>${o.detail ? html`<span class="d">${o.detail}</span>` : ''}</span>
                </label>`)}
              ${q.allowOther ? html`
                <label class="opt" ${this._pick === OTHER ? html`data-on` : ''}>
                  <input type="radio" name="${name}" value="${OTHER}" data-change="onClarifyPick" ${this._pick === OTHER ? html`checked` : ''}>
                  <span><b>Something else</b><span class="d">Tell the agent what to do instead.</span></span>
                </label>` : ''}
            </div>
            ${this._pick === OTHER ? html`
              <div class="other">
                <label class="lbl" for="${this._uid}-o">What should the agent do?</label>
                <textarea class="field" id="${this._uid}-o" rows="2" data-input="onClarifyText" aria-invalid="${this._err ? 'true' : 'false'}">${this._text}</textarea>
              </div>` : ''}
          </fieldset>
          ${this._err ? html`<p class="err" id="${this._uid}-e">${icon('alert', 14)} ${this._err}</p>` : ''}
        </div>
        <div class="foot">
          <div class="send">
            <button class="btn btn-primary" type="submit" ${ready ? '' : html`disabled aria-describedby="${this._uid}-h"`}>Answer</button>
            ${ready ? '' : html`<span class="hint" id="${this._uid}-h">Choose an option first</span>`}
          </div>
          ${this.handoff ? html`<button class="linkish" type="button" data-click="onClarifyHandoff">Hand off to a person</button>` : ''}
        </div>
      </form>
    `;
  }

  closed(q, options) {
    const a = this.answer || {};
    const opt = options.find((o) => o.id === a.optionId);
    return html`
      <section class="card body" aria-labelledby="${this._uid}-q">
        <p class="eyebrow caps">${this.handedOff ? 'Handed off' : 'Answered'}</p>
        <p class="title ask" id="${this._uid}-q" tabindex="-1">${q.prompt}</p>
        ${this.handedOff ? html`
          <p class="chosen" data-k="handoff">${icon('user', 16)}<span><b>A person takes it from here.</b><span class="d">The agent will not decide this and waits for their answer.</span></span></p>`
        : html`
          <p class="chosen">${icon('check', 16)}<span><b><span class="sr-only">You chose: </span>${opt ? opt.label : a.text || 'No answer recorded'}</b>${opt?.detail ? html`<span class="d">${opt.detail}</span>` : !opt && a.text ? html`<span class="d">Your own instruction</span>` : ''}</span></p>`}
      </section>`;
  }

  updated() {
    if (!this._focusNext) return;
    const el = this.$(this._focusNext);
    this._focusNext = null;
    el?.focus();
  }

  onClarifyPick(_e, el) {
    this._pick = el.value;
    this._err = '';
    this.requestUpdate();
  }

  onClarifyText(_e, el) {
    this._text = el.value;
    if (this._err && el.value.trim()) { this._err = ''; this.requestUpdate(); }
  }

  onClarifySubmit(e) {
    e.preventDefault();
    const q = this.question;
    const text = String(this._text || '').trim();
    if (!this._pick) {
      this._err = 'Choose one of the options, or hand off to a person.';
      this._focusNext = '.opt input';
    } else if (this._pick === OTHER && !text) {
      this._err = 'Say what the agent should do instead.';
      this._focusNext = 'textarea';
    }
    if (this._err) {
      announce(this._err, 'assertive');
      this.requestUpdate();
      return;
    }
    const detail = this._pick === OTHER ? { id: q.id, text } : { id: q.id, optionId: this._pick };
    if (!this.emit('vg-clarify-answer', detail, { cancelable: true })) return;
    this.answer = this._pick === OTHER ? { text } : { optionId: this._pick };
    this._focusNext = `#${CSS.escape(this._uid + '-q')}`;
    const opt = (q.options || []).find((o) => o.id === this._pick);
    announce(`Answer sent: ${opt ? opt.label : text}`);
  }

  onClarifyHandoff() {
    const q = this.question;
    if (!this.emit('vg-handoff', { id: q.id, prompt: q.prompt }, { cancelable: true })) return;
    this.handedOff = true;
    this._focusNext = `#${CSS.escape(this._uid + '-q')}`;
    announce('Handed off to a person. The agent waits for their answer.');
  }
}

define('vg-clarify', VgClarify);
