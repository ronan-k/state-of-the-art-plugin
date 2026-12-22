// <vg-proposals> — a few numbered proposals from the assistant. You pick one by clicking, by its number on the
// keyboard, or by saying it (the host sets `reading` and calls choose()). The others leave, the chosen one rises to
// the top and stays; you can always bring the others back.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { pieces } from './_math.js';

export class VgProposals extends VgElement {
  static props = {
    /** The question they answer: "Dinner for six on Friday" */
    heading: String,
    /** The proposals: [{ id, title, lines: ['…'], mark, price }]. `mark` is the phrase to highlight in the title or a line */
    items: Array,
    /** Id of the proposal being read aloud: it lifts */
    reading: String,
    /** Id of the chosen proposal. Empty: none yet */
    chosen: { type: String, reflect: true },
    /** Label of the button on each proposal */
    action: { type: String, default: 'Choose' },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--vg-s-3) var(--vg-s-5); min-height: var(--vg-control-h-sm); margin-bottom: var(--vg-s-4); }
    h3 { font: var(--vg-heading-weight, 600) var(--vg-text-lg) / 1.3 var(--vg-font-display); }
    .cell {
      display: grid; grid-template-rows: 1fr;
      transition: grid-template-rows calc(var(--vg-dur-3) * 0.75) var(--vg-ease-out) var(--vg-dur-1);
    }
    .cell > div { min-height: 0; min-width: 0; padding-bottom: var(--vg-s-6); transition: opacity calc(var(--vg-dur-2) * 0.9) var(--vg-ease-out), transform calc(var(--vg-dur-2) * 0.9) var(--vg-ease-out), visibility 0s; }
    /* The others go down and out, then their room closes, which is what carries the chosen one up. */
    .cell[data-gone] { grid-template-rows: 0fr; }
    .cell[data-gone] > div { overflow: hidden; padding-bottom: 0; opacity: 0; transform: translateY(var(--vg-enter-distance, 8px)); visibility: hidden; transition-delay: 0s, 0s, var(--vg-dur-2); }

    .lift { position: relative; isolation: isolate; animation: enter var(--vg-dur-3) var(--vg-ease-out) both; animation-delay: calc(var(--n) * var(--vg-stagger-step, 40ms) * 1.5); transform-origin: 50% 0; }
    .lift::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: var(--vg-frame-radius, var(--vg-radius)); background: var(--vg-ink); opacity: 0; transition: opacity var(--vg-dur-2) var(--vg-ease-out), transform var(--vg-dur-2) var(--vg-ease-out); }
    .card {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: var(--vg-s-2) var(--vg-s-5); align-items: start; padding: var(--vg-s-5) var(--vg-s-6);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); background-color: var(--vg-surface); border: var(--vg-frame-border, var(--vg-border));
      border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);
      transition: transform var(--vg-dur-2) var(--vg-ease-out);
    }
    .lift:is(:hover, [data-up]) .card { transform: translateY(-2px); }
    .lift[data-up]::before, .lift:hover::before { opacity: 1; transform: translate(3px, 3px); }
    .no { min-width: 1.2em; font: var(--vg-heading-weight, 600) var(--vg-text-2xl) / 1 var(--vg-font-display); color: var(--vg-ink); font-variant-numeric: tabular-nums; transform-origin: 0 50%; animation: number var(--vg-dur-3) var(--vg-ease-out) both; animation-delay: calc(var(--n) * var(--vg-stagger-step, 40ms) * 1.5); }
    h4 { font: var(--vg-heading-weight, 600) var(--vg-text-lg) / 1.3 var(--vg-font-display); overflow-wrap: anywhere; }
    .body { min-width: 0; }
    .body > ul { display: grid; gap: var(--vg-s-1); margin-top: var(--vg-s-3); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .row { display: block; animation: row var(--vg-dur-2) var(--vg-ease-out) both; animation-delay: calc(var(--n) * var(--vg-stagger-step, 40ms) * 1.5 + var(--vg-stagger-step, 40ms) * (1 + var(--i) * 0.75)); }
    mark {
      color: var(--vg-fg); background: linear-gradient(var(--vg-ink-soft), var(--vg-ink-soft)) 0 60% / 100% 88% no-repeat; padding: 0 0.15em; margin: 0 -0.15em; -webkit-box-decoration-break: clone; box-decoration-break: clone;
      animation: sweep var(--vg-dur-3) var(--vg-ease-in-out) both; animation-delay: calc((var(--n) + 4) * var(--vg-stagger-step, 40ms) * 1.5);
    }
    .side { display: grid; justify-items: end; gap: var(--vg-s-4); }
    .price { font: 600 var(--vg-text-md) / 1.4 var(--vg-font-mono); font-variant-numeric: tabular-nums; white-space: nowrap; }
    /* One real button; its reach is the whole card. */
    .pick .reach { position: absolute; inset: 0; border-radius: var(--vg-frame-radius, var(--vg-radius)); }
    .ok { display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: var(--vg-control-h-sm); color: var(--vg-ok); font-size: var(--vg-text-sm); font-weight: 600; }
    @keyframes enter { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * 1.75)) scaleY(0.94); } }
    @keyframes number { from { opacity: 0; transform: scale(1.6); } }
    @keyframes row { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * 0.75)); } }
    @keyframes sweep { from { background-size: 0% 88%; } }
    @container (max-width: 430px) {
      .card { grid-template-columns: auto minmax(0, 1fr); padding: var(--vg-s-5); }
      .side { grid-column: 2; display: flex; align-items: center; justify-content: space-between; margin-top: var(--vg-s-3); }
    }
  `;

  render() {
    const items = this.items || [];
    if (!items.length) return html`<p class="muted">No proposal yet</p>`;
    const picked = items.find((i) => i.id === this.chosen);
    return html`
      <div class="top">${this.heading ? html`<h3>${this.heading}</h3>` : html`<span></span>`}
        ${picked && items.length > 1 ? html`<button class="btn btn-sm btn-ghost" type="button" data-key="again" data-click="reopen">${icon('undo', 14)} See the others again</button>` : ''}</div>
      <ol data-keydown="onKey">${items.map((p, n) => {
        const mine = p === picked;
        const lit = (t) => pieces(String(t), [p.mark]).map((x) => (x.i < 0 ? x.text : html`<mark>${x.text}</mark>`));
        return html`
        <li class="cell" data-key="p-${p.id}" style="--n:${n}" ${picked && !mine ? html`data-gone aria-hidden="true"` : ''}><div>
          <div class="lift" ${mine || p.id === this.reading ? html`data-up` : ''}>
            <article class="card" aria-label="Proposal ${n + 1}: ${p.title}">
              <span class="no" aria-hidden="true">${n + 1}</span>
              <div class="body"><h4>${lit(p.title)}</h4>
                <ul>${(p.lines || []).map((l, i) => html`<li class="row" style="--i:${i}">${lit(l)}</li>`)}</ul></div>
              <div class="side">${p.price ? html`<span class="price">${p.price}</span>` : ''}
                ${mine ? html`<span class="ok" data-key="ok">${icon('check', 16)} Chosen</span>`
                  : html`<button class="btn btn-sm pick" type="button" data-key="pick" data-id="${p.id}" data-click="pick" aria-label="${this.action} ${n + 1}: ${p.title}"><span class="reach"></span>${this.action}</button>`}</div>
            </article>
          </div></div></li>`;
      })}</ol>`;
  }

  pick(e, btn) { this.choose(btn.dataset.id); }

  /** Choose a proposal by its id or its number (1, 2, 3). Returns false when the host refused or it does not exist. */
  choose(which) {
    const items = this.items || [];
    const item = items.find((i) => i.id === String(which)) || items[Number(which) - 1];
    if (!item || item.id === this.chosen) return false;
    if (!this.emit('vg-proposal-choose', { item, number: items.indexOf(item) + 1 }, { cancelable: true })) return false;
    const had = !!this.shadowRoot.activeElement;
    this.chosen = item.id;
    announce(`Chosen: ${item.title}`);
    if (had) { this.update(); this.$('[data-click="reopen"]')?.focus({ preventScroll: true }); }
    return true;
  }

  /** Bring all the proposals back. */
  reopen() {
    const id = this.chosen;
    if (!id || !this.emit('vg-proposal-reopen', { id }, { cancelable: true })) return;
    const had = !!this.shadowRoot.activeElement;
    this.chosen = '';
    this.update();
    if (had) this.$$('.pick').find((b) => b.dataset.id === id)?.focus({ preventScroll: true });
    announce('All proposals are shown again');
  }

  onKey(e) {
    if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !this.chosen) this.choose(Number(e.key));
  }
}

define('vg-proposals', VgProposals);
