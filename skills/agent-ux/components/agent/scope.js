// <vg-scope> — what the agent can reach, what it cannot, and what it remembers.
// Memory is the user's: every item can be corrected or forgotten here.
import { VgElement, define, html, css, announce, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, toMs, formatWhen } from './_live-util.js';

export class VgScope extends VgElement {
  static props = {
    /** { can: [{ label, detail, icon }], cannot: [{ label, detail, icon }], memory: [{ id, text, source, at }] } */
    scope: Object,
  };

  static styles = [liveSheet(css), css`
    .reach { display: grid; grid-template-columns: 1fr 1fr; }
    .col { padding: var(--vg-s-6); min-width: 0; }
    .col + .col { border-left: var(--vg-border); }
    .col h3 { display: flex; align-items: center; gap: var(--vg-s-3); margin-bottom: var(--vg-s-4); }
    .col[data-k="can"] h3 svg { color: var(--vg-ok); }
    .it { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: var(--vg-s-4); padding: var(--vg-s-3) 0; }
    .ic { display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--vg-radius); background: var(--vg-surface-2); color: var(--vg-fg); }
    .col[data-k="cannot"] .ic { background: none; border: 1px dashed var(--vg-line-strong); color: var(--vg-fg-3); }
    .it b { display: block; font-weight: 550; line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .it span { display: block; font-size: var(--vg-text-xs); color: var(--vg-fg-2); overflow-wrap: anywhere; }

    .mem { border-top: var(--vg-border); padding: var(--vg-s-6); }
    .mem > header { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--vg-s-2) var(--vg-s-5); margin-bottom: var(--vg-s-3); }
    .mem h3 { display: flex; align-items: center; gap: var(--vg-s-3); }
    .m { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--vg-s-2) var(--vg-s-5); align-items: start; padding: var(--vg-s-4) 0; border-top: var(--vg-border); }
    .m:first-child { border-top: 0; }
    .m q { quotes: none; font-size: var(--vg-text-md); overflow-wrap: anywhere; }
    .m .src { margin-top: var(--vg-s-1); font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .m .tools { display: flex; gap: var(--vg-s-2); }
    .m form { grid-column: 1 / -1; display: grid; gap: var(--vg-s-3); }
    .ask { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-5); padding: var(--vg-s-4) var(--vg-s-5); border-radius: var(--vg-radius); background: var(--vg-surface-2); font-size: var(--vg-text-sm); }
    .ask p { flex: 1 1 200px; }
    @container (max-width: 520px) {
      .reach { grid-template-columns: 1fr; }
      .col + .col { border-left: 0; border-top: var(--vg-border); }
      .m { grid-template-columns: 1fr; }
      .m .tools { margin-left: calc(var(--vg-s-4) * -1); }
    }
  `];

  connected() { this._uid = this._uid || nextId('vg-scope'); }

  column(kind, title, items, glyph, none) {
    return html`
      <section class="col" data-k="${kind}" aria-labelledby="${this._uid}-${kind}">
        <h3 class="caps" id="${this._uid}-${kind}">${icon(glyph, 14)} ${title}</h3>
        ${items.length ? html`<ul>${items.map((it) => html`
          <li class="it"><span class="ic" aria-hidden="true">${icon(kind === 'cannot' ? 'lock' : it.icon || 'check', 16)}</span>
            <div><b>${it.label}</b>${it.detail ? html`<span>${it.detail}</span>` : ''}</div></li>`)}</ul>`
        : html`<p class="empty">${none}</p>`}
      </section>`;
  }

  render() {
    const s = this.scope || {};
    const can = Array.isArray(s.can) ? s.can : [];
    const cannot = Array.isArray(s.cannot) ? s.cannot : [];
    const memory = Array.isArray(s.memory) ? s.memory : [];
    return html`
      <div class="card">
        <div class="reach">
          ${this.column('can', 'Can reach', can, 'check', 'Nothing. The agent has no access yet.')}
          ${this.column('cannot', 'Cannot reach', cannot, 'lock', 'Nothing is listed as off limits.')}
        </div>
        <section class="mem" aria-labelledby="${this._uid}-mem">
          <header>
            <h3 class="caps" id="${this._uid}-mem" tabindex="-1">${icon('memory', 14)} Remembers <span class="num">${memory.length}</span></h3>
            <p class="note">Correct or forget anything. The agent uses these notes in later runs.</p>
          </header>
          ${memory.length ? html`<ul>${memory.map((m) => this.item(m))}</ul>` : html`<p class="empty">Nothing is remembered. The agent starts each run from what you tell it.</p>`}
        </section>
      </div>
    `;
  }

  item(m) {
    const at = toMs(m.at);
    const id = `${this._uid}-${m.id}`;
    const editing = this._edit === m.id;
    const asking = this._ask === m.id;
    return html`
      <li class="m" data-key="${m.id}">
        ${editing ? html`
          <form data-submit="onMemorySave" data-id="${m.id}" data-keydown="onMemoryKey" novalidate>
            <label class="lbl" for="${id}-x">What the agent should remember</label>
            <textarea class="field" id="${id}-x" rows="2" data-input="onMemoryInput" aria-invalid="${this._err ? 'true' : 'false'}" ${this._err ? html`aria-describedby="${id}-e"` : ''}>${this._text}</textarea>
            ${this._err ? html`<p class="err" id="${id}-e">${icon('alert', 14)} ${this._err}</p>` : ''}
            <div class="actions">
              <button class="btn btn-primary btn-sm" type="submit">Save</button>
              <button class="btn btn-sm" type="button" data-click="onMemoryCancel">Cancel</button>
            </div>
          </form>` : html`
          <div>
            <q>${m.text}</q>
            <p class="src">${m.source ? html`From ${m.source}` : 'Source not recorded'}${Number.isNaN(at) ? '' : html` · <time class="num">${formatWhen(at)}</time>`}</p>
          </div>
          ${asking ? '' : html`<div class="tools">
            <button class="btn btn-ghost btn-sm" type="button" data-click="onMemoryEdit" data-id="${m.id}" aria-label="Edit: ${m.text}">${icon('edit', 14)} Edit</button>
            <button class="btn btn-ghost btn-sm" type="button" data-click="onMemoryAsk" data-id="${m.id}" aria-label="Forget: ${m.text}">${icon('trash', 14)} Forget</button>
          </div>`}
          ${asking ? html`
            <div class="ask" role="group" aria-label="Confirm forgetting" data-keydown="onMemoryKey">
              <p>Forget this? The agent stops using it from the next run.</p>
              <div class="actions">
                <button class="btn btn-danger btn-sm" type="button" data-click="onMemoryForget" data-id="${m.id}">Forget</button>
                <button class="btn btn-sm" type="button" data-click="onMemoryKeep" data-id="${m.id}">Keep</button>
              </div>
            </div>` : ''}`}
      </li>`;
  }

  updated() {
    if (!this._focusNext) return;
    const el = this.$(this._focusNext);
    this._focusNext = null;
    el?.focus();
  }

  sel(id, click) { return `.m[data-key="${CSS.escape(id)}"] [data-click="${click}"]`; }

  onMemoryEdit(_e, el) {
    const m = this.scope.memory.find((x) => x.id === el.dataset.id);
    this._edit = m.id; this._ask = null; this._text = m.text; this._err = '';
    this._focusNext = `.m[data-key="${CSS.escape(m.id)}"] textarea`;
    this.requestUpdate();
  }

  onMemoryInput(_e, el) {
    this._text = el.value;
    if (this._err && el.value.trim()) { this._err = ''; this.requestUpdate(); }
  }

  onMemoryCancel() {
    const id = this._edit || this._ask;
    const from = this._edit ? 'onMemoryEdit' : 'onMemoryAsk';
    this._edit = null; this._ask = null;
    if (id) this._focusNext = this.sel(id, from);
    this.requestUpdate();
  }

  onMemoryKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.onMemoryCancel(); }
  }

  onMemorySave(e, form) {
    e.preventDefault();
    const id = form.dataset.id;
    const text = String(this._text || '').trim();
    if (!text) {
      this._err = 'Write what the agent should remember, or cancel and use Forget.';
      this._focusNext = `.m[data-key="${CSS.escape(id)}"] textarea`;
      announce(this._err, 'assertive');
      this.requestUpdate();
      return;
    }
    const prev = this.scope.memory.find((x) => x.id === id);
    if (text !== prev.text) {
      if (!this.emit('vg-memory-edit', { id, text, previous: prev.text }, { cancelable: true })) return;
      this.scope = { ...this.scope, memory: this.scope.memory.map((x) => (x.id === id ? { ...x, text, source: 'your correction', at: Date.now() } : x)) };
      announce('Memory updated.');
    }
    this._edit = null;
    this._focusNext = this.sel(id, 'onMemoryEdit');
    this.requestUpdate();
  }

  onMemoryAsk(_e, el) {
    this._ask = el.dataset.id; this._edit = null;
    this._focusNext = this.sel(el.dataset.id, 'onMemoryKeep');
    this.requestUpdate();
  }

  onMemoryKeep() { this.onMemoryCancel(); }

  onMemoryForget(_e, el) {
    const id = el.dataset.id;
    const list = this.scope.memory;
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return;
    if (!this.emit('vg-memory-forget', { id, item: list[i] }, { cancelable: true })) return;
    const next = list[i + 1] || list[i - 1];
    this.scope = { ...this.scope, memory: list.filter((x) => x.id !== id) };
    this._ask = null;
    this._focusNext = next ? this.sel(next.id, 'onMemoryAsk') : `#${CSS.escape(this._uid + '-mem')}`;
    announce(`Forgotten. ${list.length - 1} note${list.length - 1 === 1 ? '' : 's'} left.`);
  }
}

define('vg-scope', VgScope);
