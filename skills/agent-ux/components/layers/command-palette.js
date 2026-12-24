// <vg-command-palette> — press "/" anywhere, type two letters, press Enter. Results in groups, the active one
// marked by a bar that slides from row to row; on a phone it takes the whole screen.
import { define, html, css } from '../core/element.js';
import { VgLayer } from './_layer.js';
import { licon } from './_icons.js';
import { surfaceStyles, modalStyles } from './_styles.js';
import { searchCommands, markMatches, moveIndex, safeHref } from './_logic.js';

/** Is the person typing somewhere already? Then "/" is a slash. */
function typing(e) {
  const el = e.composedPath()[0];
  return !!el?.matches?.('input:not([type="checkbox"], [type="radio"], [type="button"], [type="range"]), textarea, select, [contenteditable=""], [contenteditable="true"]');
}

export class VgCommandPalette extends VgLayer {
  static props = {
    /** Shown or not */
    open: { type: Boolean, reflect: true },
    /** What can be found: [{ id, label, hint, group, icon, keywords, href }] */
    items: Array,
    /** Shown before anything is typed (recent things). Empty: every item. */
    recent: Array,
    /** Accessible name, and the words in the empty field */
    label: { type: String, default: 'Search or jump to' },
    /** The key that opens it from anywhere on the page. Empty for none. */
    hotkey: { type: String, default: '/' },
    /** Last line, "See all results for …". Empty for none. */
    moreLabel: String,
    /** Said when nothing matches */
    emptyLabel: { type: String, default: 'Nothing matches' },
    /** What to try then: "Try an order number or a customer." */
    emptyHint: String,
    /** The host filters: set `items` on each vg-query yourself */
    remote: Boolean,
    /** Results are on their way */
    busy: Boolean,
  };

  static styles = [surfaceStyles, modalStyles, css`
    dialog {
      display: none; flex-direction: column; overflow: hidden; width: min(620px, calc(100vw - 24px)); max-height: min(560px, 76dvh);
      margin-block: 11dvh auto; transform: translateY(calc(var(--vg-exit-distance, 4px) * -1));
    }
    dialog[open] { display: flex; transform: none; }
    @starting-style { dialog[open] { transform: translateY(calc(var(--vg-enter-distance, 8px) * -2)); } }
    .head { flex: none; padding-block: var(--vg-s-4) max(var(--vg-head-pad, 0px), var(--vg-s-4)); }
    .box {
      flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: var(--vg-s-4); padding: 0 var(--vg-s-4); color: var(--vg-fg);
      background: var(--vg-surface); border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-field-radius, var(--vg-radius)); box-shadow: var(--vg-field-shadow, none);
    }
    .box:focus-within { border-color: var(--vg-ink); box-shadow: var(--vg-focus); }
    .box svg { color: var(--vg-fg-3); }
    input { flex: 1 1 auto; min-width: 0; height: calc(var(--vg-control-h) + 8px); padding: 0; border: 0; background: none; text-overflow: ellipsis; font-size: max(16px, var(--vg-text-lg)); }
    input:focus-visible { box-shadow: none; }
    input::placeholder { color: var(--vg-fg-3); opacity: 1; }
    input::-webkit-search-cancel-button { display: none; }
    kbd {
      flex: none; min-width: 20px; padding: 1px var(--vg-s-3); text-align: center; font: var(--vg-text-2xs) / 1.5 var(--vg-font-mono); color: var(--vg-fg-2);
      background: var(--vg-surface); border: 1px solid var(--vg-line-strong); border-radius: var(--vg-radius-sm);
    }
    .load { flex: none; position: relative; height: 3px; overflow: hidden; }
    .load::after { content: ""; position: absolute; inset: 0; width: 36%; background: var(--vg-ink); animation: run calc(var(--vg-dur-3) * 3.4) var(--vg-ease-in-out) infinite alternate; }
    @keyframes run { from { transform: translateX(-20%); } to { transform: translateX(198%); } }

    .list { position: relative; flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: var(--vg-s-4) 0; }
    .g + .g { margin-top: var(--vg-s-4); }
    .gt { padding: var(--vg-s-3) var(--vg-s-6) var(--vg-s-2); }
    .opt {
      position: relative; display: flex; align-items: center; gap: var(--vg-s-5); width: 100%; min-height: calc(var(--vg-control-h) + 6px); padding: var(--vg-s-3) var(--vg-s-6);
      color: var(--vg-fg); text-decoration: none; cursor: pointer; scroll-margin-block: 34px;
    }
    .opt svg { color: var(--vg-fg-3); }
    .opt[aria-selected="true"] svg { color: var(--vg-ink); }
    .lb { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; line-height: var(--vg-leading-tight); }
    .hint { flex: 0 1 auto; max-width: 45%; font-size: var(--vg-text-xs); color: var(--vg-fg-2); text-align: end; }
    mark { background: none; color: inherit; font-weight: 700; text-decoration: underline; text-decoration-color: var(--vg-ink); text-decoration-thickness: 2px; text-underline-offset: 3px; }
    /* One cursor for the whole list: it travels, the rows stay still */
    .cur {
      position: absolute; left: 0; right: 0; top: 0; pointer-events: none; background: var(--vg-ink-soft);
      transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out));
    }
    .cur::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: max(4px, calc(var(--vg-border-w, 1px) * 2)); background: var(--vg-ink); }
    .cur.still { transition: none; }
    .fresh .opt, .fresh .gt { animation: vg-rise var(--vg-spring-gentle-dur, var(--vg-dur-3)) var(--vg-spring-gentle, var(--vg-ease-out)) backwards; animation-delay: min(calc(var(--i, 0) * var(--vg-stagger-step, 40ms)), var(--vg-stagger-max, 120ms)); }
    .none { padding: var(--vg-s-7) var(--vg-s-6); text-align: center; }
    .none b { display: block; font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; }
    .none p { margin-top: var(--vg-s-3); color: var(--vg-fg-2); }
    .keys { flex: none; gap: var(--vg-s-3) var(--vg-s-5); padding-block: var(--vg-s-4); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .keys span { display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    .shut { display: none; }
    @media (max-width: 560px) { /* the window is the container of a modal layer */
      dialog { width: 100vw; height: 100dvh; max-height: none; margin: 0; border-radius: 0; }
      dialog.float { border-radius: 0; box-shadow: none; }
      .shut { display: inline-flex; }
      .esc, .keys { display: none; }
      .opt { min-height: 48px; }
    }
    @media (prefers-reduced-motion: reduce) { .load::after { width: 100%; transform: none; animation: none; } }
  `];

  constructor() {
    super();
    this._q = '';
    this._at = 0;
    this._fresh = true;
  }

  connected() {
    this._onHot = (e) => {
      if (!this.hotkey || e.key !== this.hotkey || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || this.open || typing(e) || document.querySelector('dialog:modal')) return;
      e.preventDefault();
      this.show();
    };
    document.addEventListener('keydown', this._onHot);
    super.connected();
  }

  disconnected() {
    document.removeEventListener('keydown', this._onHot);
    super.disconnected();
  }

  /** What is typed */
  get query() { return this._q; }

  opening() {
    this._q = '';
    this._at = 0;
    this._fresh = true;
    this.$('input').value = '';
    this.update();
    if (this.remote) this.emit('vg-query', { query: '' });
  }

  _firstFocus() { return this.$('input'); }

  _groups() {
    const q = this._q.trim();
    if (this.remote) return searchCommands(this.items, '');
    if (!q && this.recent?.length) return searchCommands(this.recent, '');
    return searchCommands(this.items, q);
  }

  render() {
    const groups = this._groups();
    const q = this._q.trim();
    this._flat = groups.flatMap((g) => g.items);
    const more = this.moreLabel && q ? { id: '', more: true, label: `${this.moreLabel} “${q}”` } : null;
    if (more) this._flat.push(more);
    if (this._at >= this._flat.length) this._at = this._flat.length - 1;
    if (this._at < 0 && this._flat.length) this._at = 0;
    let n = -1;
    let row = -1;
    const option = (it) => {
      n++; row++;
      return html`<div class="opt" role="option" id="o${n}" data-n="${n}" data-click="pick" aria-selected="${String(n === this._at)}" style="--i:${row}">
        ${licon(it.icon || (it.more ? 'search' : 'arrow-right'))}
        <span class="lb">${it.more ? it.label : markMatches(it.label, q).map((p) => (p.hit ? html`<mark>${p.text}</mark>` : p.text))}</span>
        ${it.hint ? html`<span class="hint">${it.hint}</span>` : ''}
      </div>`;
    };
    const found = this._flat.length - (more ? 1 : 0);
    return html`
      <dialog class="float" tabindex="-1" aria-label="${this.label}" data-keydown="onKey">
        <div class="head">
          <div class="box solid">
            ${licon('search', 18)}
            <input type="search" role="combobox" aria-expanded="${String(this._flat.length > 0)}" aria-controls="list" aria-autocomplete="list" aria-label="${this.label}"
              ${this._flat.length ? html`aria-activedescendant="o${this._at}"` : ''} placeholder="${this.label}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" data-input="onType">
            <kbd class="esc" aria-hidden="true">Esc</kbd>
          </div>
          <button class="btn btn-ghost btn-icon shut" data-click="dismiss" aria-label="Close">${licon('x', 18)}</button>
        </div>
        ${this.busy ? html`<div class="load"></div>` : ''}
        <div class="list ${this._fresh ? 'fresh' : ''}" id="list" role="listbox" aria-label="Results" aria-busy="${String(this.busy)}">
          ${this._flat.length ? html`<div class="cur" role="presentation"></div>` : ''}
          ${found || this.busy ? '' : html`<div class="none" role="presentation"><b>${this.emptyLabel}${q ? ` “${q}”` : ''}</b>${this.emptyHint ? html`<p>${this.emptyHint}</p>` : ''}</div>`}
          ${groups.map((g, i) => html`<div class="g" role="group" ${g.group ? html`aria-labelledby="g${i}"` : ''}>
            ${g.group ? html`<div class="gt caps" id="g${i}" style="--i:${++row}">${g.group}</div>` : ''}
            ${g.items.map(option)}
          </div>`)}
          ${more ? html`<div class="g" role="group" aria-label="More">${option(more)}</div>` : ''}
        </div>
        <div class="foot keys" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>${licon('enter', 12)}</kbd> open</span>
        </div>
        <div class="sr-only" role="status">${this.busy ? 'Searching' : q ? (found ? `${found} ${found > 1 ? 'results' : 'result'}` : this.emptyLabel) : ''}</div>
      </dialog>`;
  }

  updated() {
    super.updated();
    this._cursor();
  }

  /** Put the cursor behind the active row. It jumps on the first draw and after typing, and glides on arrows. */
  _cursor() {
    const cur = this.$('.cur');
    const row = this.$(`#o${this._at}`);
    if (!cur || !row) return;
    cur.classList.toggle('still', !this._glide);
    cur.style.height = `${row.offsetHeight}px`;
    cur.style.transform = `translateY(${row.offsetTop}px)`;
  }

  onType(e) {
    this._q = e.target.value;
    this._at = 0;
    this._fresh = false;
    this._glide = false;
    this.$('.list').scrollTop = 0;
    this.emit('vg-query', { query: this._q });
    this.requestUpdate();
  }

  onKey(e) {
    if (e.isComposing) return;
    const inField = e.composedPath()[0] === this.$('input');
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.altKey) {
      e.preventDefault();
      this._at = moveIndex(this._at, e.key, this._flat.length);
      this._glide = true;
      this._fresh = false;
      this.update();
      this.$(`#o${this._at}`)?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Enter' && inField) {
      e.preventDefault();
      this._choose(this._flat[this._at]);
      return;
    }
    super.onKey(e);
  }

  pick(e, el) {
    this._at = Number(el.dataset.n);
    this._choose(this._flat[this._at]);
  }

  _choose(item) {
    if (!item) return;
    const kept = item.more
      ? this.emit('vg-more', { query: this._q.trim() }, { cancelable: true })
      : this.emit('vg-select', { id: item.id, item, query: this._q.trim() }, { cancelable: true });
    if (!kept) return;
    this.open = false;
    const to = safeHref(item.href);
    if (to) location.assign(to);
  }
}

define('vg-command-palette', VgCommandPalette);
