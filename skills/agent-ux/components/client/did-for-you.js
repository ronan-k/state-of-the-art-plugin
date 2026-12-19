// <vg-did-for-you> — "What your assistant did", on the customer's account. Grouped by day, one plain
// sentence per action, an Undo while it is still possible, a link to each receipt.
import { VgElement, define, html, css, announce, formatTime, formatMoney } from '../core/element.js';
import { cicon as icon } from './_icons.js';
import { clientStyles } from './_styles.js';
import { groupByDay, undoLeft, formatLeft } from './_logic.js';

export class VgDidForYou extends VgElement {
  static props = {
    /** Heading */
    heading: { type: String, default: 'What your assistant did' },
    /** [{ id, at, text, detail?, amount?, currency?, icon?, href?, undoUntil?, noUndoReason?, status?: 'done'|'undone' }] */
    items: Array,
    /** "Now" in ms, for a fixed demo clock. 0: the real time. */
    now: { type: Number, default: 0 },
  };

  static styles = [clientStyles, css`
    .wrap { display: flex; flex-direction: column; gap: var(--vg-s-6); padding: var(--vg-s-5) var(--c-pad) var(--vg-s-8); }
    .head { display: grid; gap: var(--vg-s-3); }
    .day { display: grid; gap: var(--vg-s-4); }
    .day h3 { font-size: var(--vg-text-sm); font-weight: 650; color: var(--vg-fg-2); font-family: var(--vg-caps-font, inherit); text-transform: var(--vg-caps-transform, uppercase); letter-spacing: var(--vg-tracking-caps); }
    ol { display: grid; }
    li { display: grid; grid-template-columns: 40px 1fr; gap: var(--vg-s-5); padding: var(--vg-s-5) var(--vg-s-6); animation: c-enter var(--vg-dur-3) var(--vg-ease-out) both; animation-delay: calc(var(--i, 0) * var(--vg-dur-1)); }
    li + li { border-top: var(--vg-border); }
    .text { font-size: var(--vg-text-lg); line-height: var(--vg-leading-tight); color: var(--vg-fg); font-weight: 550; text-wrap: pretty; overflow-wrap: anywhere; }
    li.undone .text { text-decoration: line-through; text-decoration-thickness: 1.5px; color: var(--vg-fg-2); }
    .detail { font-size: var(--vg-text-md); color: var(--vg-fg-2); margin-top: var(--vg-s-1); }
    .meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-5); margin-top: var(--vg-s-2); font-size: var(--vg-text-sm); color: var(--vg-fg-3); }
    .meta a { color: var(--vg-ink); font-weight: 600; text-decoration: none; display: inline-flex; align-items: center; gap: var(--vg-s-2); min-height: 32px; }
    .meta a:hover { text-decoration: underline; }
    .undo { height: 36px; font-size: var(--vg-text-sm); }
    .left { color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .urow { display: flex; align-items: center; gap: var(--vg-s-4); margin-top: var(--vg-s-2); }
    .badge { display: inline-flex; align-items: center; gap: var(--vg-s-2); color: var(--vg-fg-2); font-weight: 600; }
    .empty { padding: var(--vg-s-7) var(--vg-s-6); text-align: center; color: var(--vg-fg-2); }
  `];

  render() {
    const now = this.now || Date.now();
    const groups = groupByDay(this.items || [], now);
    let n = 0;
    return html`
      <section class="wrap" aria-labelledby="h">
        <div class="head">
          <h2 class="title" id="h">${this.heading}</h2>
          <p class="lede">Every action leaves a receipt. Undo is here while it still works.</p>
        </div>
        ${groups.length ? groups.map((g) => html`
          <div class="day">
            <h3>${g.label}</h3>
            <ol class="card">
              ${g.items.map((it) => {
                const left = it.status === 'undone' ? 0 : undoLeft(it.undoUntil, now);
                const money = Number.isFinite(it.amount) ? formatMoney(it.amount, it.currency || 'EUR') : '';
                return html`<li class="${it.status === 'undone' ? 'undone' : ''}" data-key="${it.id}" style="${'--i:' + Math.min(n++, 6)}">
                  <span class="${'tile ' + (it.status === 'undone' ? 'plain' : it.tone || '')}">${icon(it.status === 'undone' ? 'undo' : it.icon || 'check', 20)}</span>
                  <div>
                    <p class="text">${it.text}${money ? html` <span class="num">${money}</span>` : ''}</p>
                    ${it.detail ? html`<p class="detail">${it.detail}</p>` : ''}
                    <div class="meta">
                      <span class="num">${formatTime(it.at)}</span>
                      ${it.href ? html`<a href="${it.href}">Receipt ${icon('chevron-right', 12)}</a>` : ''}
                      ${it.status === 'undone' ? html`<span class="badge">${icon('undo', 12)} Undone</span>`
                        : left > 0 ? '' : it.noUndoReason ? html`<span>${it.noUndoReason}</span>` : ''}
                    </div>
                    ${left > 0 ? html`<div class="urow"><button class="btn btn-sm undo" data-click="undo" data-id="${it.id}" aria-label="${'Undo: ' + it.text}">${icon('undo', 14)} Undo</button><span class="left">${formatLeft(left)} left</span></div>` : ''}
                  </div>
                </li>`;
              })}
            </ol>
          </div>`) : html`<p class="card empty">Nothing yet. When your assistant does something for you, it shows up here.</p>`}
      </section>`;
  }

  undo(_e, el) {
    const id = el.dataset.id;
    const item = (this.items || []).find((i) => String(i.id) === id);
    if (!item || !this.emit('vg-undo', { id, item }, { cancelable: true })) return;
    this.items = this.items.map((i) => (String(i.id) === id ? { ...i, status: 'undone' } : i));
    announce('Undone: ' + item.text);
  }
}

define('vg-did-for-you', VgDidForYou);
