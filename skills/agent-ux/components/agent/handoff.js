// <vg-handoff> — passing a task to a person: who gets it, why, exactly what they will receive
// (the user can untick items), then where the request stands until someone picks it up.
import { VgElement, define, html, css, announce, formatTime } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, toMs, plural } from './_after-util.js';

const STEPS = ['Requested', 'Picked up'];

export class VgHandoff extends VgElement {
  static props = {
    /**
     * { to: { name, role? }, reason, context: [{ id, label, detail?, included?, required? }],
     *   status: 'draft'|'requested'|'picked-up'|'cancelled', requestedAt?, pickedUpBy?, pickedUpAt? }
     */
    handoff: Object,
  };

  static styles = [afterStyles(), css`
    .ho { overflow: hidden; }
    .top { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--vg-s-1) var(--vg-s-5); align-items: center; padding: var(--vg-s-5) var(--vg-s-6); border-bottom: var(--vg-border); }
    .av { grid-row: span 2; display: grid; place-items: center; width: 36px; height: 36px; border-radius: var(--vg-radius); background: var(--vg-surface-2); color: var(--vg-fg-2); }
    .top h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; }
    .top p { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .body { padding: var(--vg-s-5) var(--vg-s-6) var(--vg-s-6); display: grid; gap: var(--vg-s-6); }
    .why { max-width: 72ch; overflow-wrap: anywhere; }
    h4 { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-4); margin-bottom: var(--vg-s-2); }
    h4 .n { font-size: var(--vg-text-xs); color: var(--vg-fg-3); font-weight: 400; letter-spacing: 0; text-transform: none; }
    .ctx li { border-top: var(--vg-border); }
    .ctx li:last-child { border-bottom: var(--vg-border); }
    .ctx label, .ctx .ro { display: grid; grid-template-columns: 16px minmax(0, 1fr); gap: var(--vg-s-4); align-items: start; padding: var(--vg-s-4) 0; min-height: 36px; }
    .ctx label { cursor: pointer; }
    .ctx input { width: 16px; height: 16px; margin: 2px 0 0; accent-color: var(--vg-ink); }
    .ctx .l { font-size: var(--vg-text-sm); font-weight: 550; overflow-wrap: anywhere; }
    .ctx .d { display: block; font-weight: 400; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .ctx .off .l { color: var(--vg-fg-2); font-weight: 400; text-decoration: line-through; }
    .ctx .ro svg { margin-top: 2px; color: var(--vg-ok); }
    .ctx .off svg { color: var(--vg-fg-3); }
    .track { display: flex; flex-wrap: wrap; gap: var(--vg-s-3) var(--vg-s-4); align-items: center; font-size: var(--vg-text-sm); }
    .track li { display: inline-flex; align-items: center; gap: var(--vg-s-3); color: var(--vg-fg-3); }
    .track li[data-on] { color: var(--vg-fg); font-weight: 550; }
    .track li[data-on] svg { color: var(--vg-ok); }
    .track li[aria-current] svg { color: var(--vg-ink); }
    .track .sepr { color: var(--vg-line-strong); }
    .track time { font-weight: 400; color: var(--vg-fg-2); }
    .foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-5); }
    .foot .hint { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .cancelled { color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    @container (max-width: 420px) { .top, .body { padding-left: var(--vg-s-5); padding-right: var(--vg-s-5); } }
  `];

  render() {
    const h = this.handoff;
    if (!h) return html`<div class="panel ho"><p class="empty" style="padding: var(--vg-s-5) var(--vg-s-6)"><strong>No hand-off in progress</strong>The agent is keeping this task.</p></div>`;
    const st = h.status || 'draft';
    const to = h.to || {};
    const ctx = h.context || [];
    const on = ctx.filter((c) => c.included !== false);
    const draft = st === 'draft' || st === 'cancelled';
    const who = st === 'picked-up' && h.pickedUpBy ? h.pickedUpBy : to.name || 'a person';
    const tReq = toMs(h.requestedAt);
    const tUp = toMs(h.pickedUpAt);
    const title = st === 'picked-up' ? `Picked up by ${who}` : st === 'requested' ? `Waiting for ${who}` : `Hand off to ${who}`;

    return html`
      <section class="panel ho" aria-labelledby="t">
        <header class="top">
          <span class="av">${icon('user', 18)}</span>
          <h3 id="t">${title}</h3>
          <p>${[to.role, st === 'picked-up' && h.pickedUpBy && h.pickedUpBy !== to.name ? `requested from ${to.name}` : ''].filter(Boolean).join(' · ') || 'Person'}</p>
        </header>
        <div class="body">
          ${st === 'requested' || st === 'picked-up'
            ? html`<ol class="track" aria-label="Hand-off status">
                <li data-on>${icon('circle-check', 14)} ${STEPS[0]} ${Number.isNaN(tReq) ? '' : html`<time class="num">${formatTime(tReq)}</time>`}</li>
                <li class="sepr" aria-hidden="true">${icon('arrow-right', 12)}</li>
                ${st === 'picked-up'
                  ? html`<li data-on aria-current="step">${icon('circle-check', 14)} Picked up by ${who} ${Number.isNaN(tUp) ? '' : html`<time class="num">${formatTime(tUp)}</time>`}</li>`
                  : html`<li data-on aria-current="step">${icon('circle-dot', 14)} Waiting for ${who}</li>
                      <li class="sepr" aria-hidden="true">${icon('arrow-right', 12)}</li>
                      <li>${icon('circle-dash', 14)} ${STEPS[1]}</li>`}
              </ol>`
            : ''}

          <div>
            <h4><span class="caps">Why</span></h4>
            <p class="why">${h.reason || 'No reason given.'}</p>
          </div>

          <div>
            <h4><span class="caps">${draft ? 'What they will receive' : 'What was passed'}</span><span class="n">${on.length} of ${plural(ctx.length, 'item')}</span></h4>
            ${ctx.length
              ? html`<ul class="ctx">
                  ${ctx.map((c) => {
                    const inc = c.included !== false;
                    return draft
                      ? html`<li data-key="c-${c.id}" class="${inc ? '' : 'off'}"><label>
                          <input type="checkbox" data-change="tick" data-id="${c.id}" ${inc ? html`checked` : ''} ${c.required ? html`disabled` : ''}>
                          <span class="l">${c.label}${c.required ? html` <span class="faint" style="font-weight:400">(always sent)</span>` : ''}${c.detail ? html`<span class="d">${c.detail}</span>` : ''}</span>
                        </label></li>`
                      : html`<li data-key="c-${c.id}" class="${inc ? '' : 'off'}"><div class="ro">
                          ${icon(inc ? 'check' : 'minus', 14, inc ? 'Passed' : 'Not passed')}
                          <span class="l">${c.label}${c.detail && inc ? html`<span class="d">${c.detail}</span>` : ''}</span>
                        </div></li>`;
                  })}
                </ul>`
              : html`<p class="empty">No context attached. ${who} starts from the task title only.</p>`}
          </div>

          <div class="foot">
            ${st === 'draft'
              ? html`<button class="btn btn-primary" data-click="request" id="req">${icon('arrow-right', 14)} Hand off to ${to.name || 'a person'}</button>
                  <span class="hint">The agent stops working on this until ${to.name || 'they'} answer${to.name ? 's' : ''}.</span>`
              : st === 'requested'
                ? html`<button class="btn" data-click="cancel" id="cancel">${icon('x', 14)} Cancel hand-off</button>
                    <span class="hint">Cancelling gives the task back to the agent.</span>`
                : st === 'cancelled'
                  ? html`<p class="cancelled" role="status">Hand-off cancelled. The agent keeps the task.</p>
                      <button class="btn" data-click="request" id="req">Hand off again</button>`
                  : html`<span class="hint">${who} has the task. The agent will not act on it.</span>`}
          </div>
        </div>
      </section>
    `;
  }

  updated() {
    if (this._focus) {
      const el = this.$(this._focus);
      this._focus = null;
      el?.focus();
    }
  }

  patch(p) {
    this.handoff = { ...this.handoff, ...p };
  }

  tick(e, el) {
    const id = el.dataset.id;
    const context = this.handoff.context.map((c) => (String(c.id) === id ? { ...c, included: el.checked } : c));
    this.patch({ context });
    this.emit('vg-handoff-context', { included: context.filter((c) => c.included !== false).map((c) => c.id) });
  }

  request() {
    const h = this.handoff;
    const included = (h.context || []).filter((c) => c.included !== false).map((c) => c.id);
    if (this.emit('vg-handoff-request', { to: h.to, reason: h.reason, included }, { cancelable: true })) {
      this.patch({ status: 'requested', requestedAt: Date.now() });
      this._focus = '#cancel';
      announce(`Hand-off requested. Waiting for ${h.to?.name || 'a person'}.`);
    }
  }

  cancel() {
    if (this.emit('vg-handoff-cancel', { to: this.handoff.to }, { cancelable: true })) {
      this.patch({ status: 'cancelled' });
      this._focus = '#req';
      announce('Hand-off cancelled. The agent keeps the task.');
    }
  }
}

define('vg-handoff', VgHandoff);
