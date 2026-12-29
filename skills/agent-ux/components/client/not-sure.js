// <vg-not-sure> — the assistant is not sure what the customer wants. It says what it understood,
// offers two or three readings as big cards, and a way to a person. It never picks for them.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { cicon as icon } from './_icons.js';
import { clientStyles } from './_styles.js';
import '../presence/presence.js';

export class VgNotSure extends VgElement {
  static props = {
    /** The question: "Which would you like?" */
    heading: { type: String, default: 'I want to get this right' },
    /** What the customer said, quoted */
    heard: String,
    /** What the assistant understood, in one sentence */
    understood: String,
    /** [{ id, title, detail?, icon? }] two or three readings */
    options: Array,
    /** Id of the chosen option, once chosen */
    chosen: { type: String, reflect: true },
  };

  static styles = [clientStyles, css`
    .wrap { display: flex; flex-direction: column; gap: var(--vg-s-6); padding: var(--vg-s-5) var(--c-pad) var(--vg-s-8); }
    .head { display: grid; gap: var(--vg-s-4); }
    .heard { font-family: var(--vg-font-display); font-size: var(--vg-text-lg); color: var(--vg-fg-2); font-style: italic; border-left: 3px solid var(--vg-line); padding-left: var(--vg-s-5); }
    .und { font-size: var(--vg-text-lg); color: var(--vg-fg); }
    .opts { display: grid; gap: var(--vg-s-4); }
    .opt {
      display: grid; grid-template-columns: 40px 1fr 20px; align-items: center; gap: var(--vg-s-5);
      width: 100%; min-height: 76px; padding: var(--vg-s-5) var(--vg-s-6); text-align: left; cursor: pointer;
      font: inherit; color: var(--vg-fg);
      transition: transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out)), border-color var(--vg-dur-1) var(--vg-ease-out);
      animation: c-enter var(--vg-dur-3) var(--vg-ease-out) both; animation-delay: calc(var(--i, 0) * var(--vg-dur-1));
    }
    .opt:hover { border-color: var(--vg-ink); }
    .opt:active { transform: translate(var(--vg-press-x, 0px), var(--vg-press-y, 0px)) scale(var(--vg-press-scale, 0.98)); }
    .opt:focus-visible { border-radius: var(--c-radius); }
    .opt b { display: block; font-size: var(--vg-text-lg); font-weight: 650; line-height: var(--vg-leading-tight); }
    .opt small { display: block; font-size: var(--vg-text-md); color: var(--vg-fg-2); margin-top: var(--vg-s-1); line-height: var(--vg-leading-tight); }
    .opt .chev { color: var(--vg-fg-3); }
    .opt[aria-pressed="true"] { border-color: var(--vg-ink); background: var(--vg-ink-soft); box-shadow: inset 0 0 0 1px var(--vg-ink), var(--vg-shadow-raised); }
    .opt[aria-pressed="true"] .chev { color: var(--vg-ink); }
    .person { display: flex; align-items: center; justify-content: center; gap: var(--vg-s-4); }
    .or { display: flex; align-items: center; gap: var(--vg-s-5); color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
    .or::before, .or::after { content: ""; flex: 1; height: 1px; background: var(--vg-line); }
  `];

  render() {
    const opts = this.options || [];
    return html`
      <section class="wrap" aria-labelledby="h">
        <div class="head enter">
          <p class="kicker"><vg-presence size="16" state="waiting" decorative></vg-presence> Your assistant is not sure</p>
          <h2 class="title" id="h">${this.heading}</h2>
          ${this.heard ? html`<p class="heard">“${this.heard}”</p>` : ''}
          ${this.understood ? html`<p class="und">${this.understood}</p>` : ''}
        </div>
        <div class="opts" role="group" aria-label="Choose one">
          ${opts.map((o, i) => html`<button class="card opt" data-click="choose" data-id="${o.id}" aria-pressed="${this.chosen === o.id ? 'true' : 'false'}" style="${'--i:' + (i + 1)}">
            <span class="tile">${icon(o.icon || 'check', 20)}</span>
            <span><b>${o.title}</b>${o.detail ? html`<small>${o.detail}</small>` : ''}</span>
            <span class="chev">${icon(this.chosen === o.id ? 'circle-check' : 'chevron-right', 20)}</span>
          </button>`)}
        </div>
        <p class="or">or</p>
        <button class="btn btn-ghost cbtn person" data-click="person">${icon('user', 20)} Talk to a person</button>
      </section>`;
  }

  choose(_e, el) {
    const id = el.dataset.id;
    const option = (this.options || []).find((o) => o.id === id);
    if (!this.emit('vg-choose', { id, option }, { cancelable: true })) return;
    this.chosen = id;
    announce('Chosen: ' + (option?.title || id));
  }

  person() { this.emit('vg-person'); }
}

define('vg-not-sure', VgNotSure);
