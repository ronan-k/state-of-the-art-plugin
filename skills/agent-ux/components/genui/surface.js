// <vg-surface> — draws a declarative UI description sent by an agent (see surface-spec.js) with
// this kit's own components. The agent never ships markup: it names catalog components, and a
// spec that fails validation is replaced by a plain-text fallback, never drawn in part.
//
// Nothing is sent until the user confirms: choices and edits stay inside the element, and
// `vg-surface-submit` fires only when an action button is pressed. After that the surface shows,
// read-only, exactly what was sent.
import { VgElement, define, html, css, announce, TIERS } from '../core/element.js';
import { formatClockTime as formatTime } from './_util.js';
import { icon } from '../core/icons.js';
import { validateSurface, resolveSurface, applyDataPatch, BADGE_TIERS } from './surface-spec.js';
import './choice.js';
import './form.js';
import './data-table.js';

const STATUS_ICON = {
  pending: 'circle-dash', running: 'circle-dot', waiting: 'hand', done: 'circle-check',
  failed: 'circle-x', skipped: 'minus', undone: 'undo', info: 'info',
};
const STATUS_LABEL = {
  pending: 'Pending', running: 'Running', waiting: 'Needs approval', done: 'Done',
  failed: 'Failed', skipped: 'Skipped', undone: 'Undone', info: 'Note',
};
const LOCAL_EVENTS = ['vg-choice-change', 'vg-form-submit', 'vg-form-invalid', 'vg-table-select', 'vg-table-sort'];
const show = (v) => (v === null || v === undefined ? '' : typeof v === 'object' ? '' : String(v));

export class VgSurface extends VgElement {
  static props = {
    /** The surface description: { id, title?, root, components: [...], data? } */
    spec: Object,
    /** Hosts images may load from (https only). Empty: any https host. */
    imageHosts: Array,
    /** Shown instead of the surface when the spec is refused */
    fallbackText: { type: String, default: 'The agent sent a panel this app does not accept, so none of it was drawn.' },
    /** Set once the user has sent an action; the surface is then a read-only summary */
    submitted: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; min-width: 0; }
    .card { display: grid; gap: var(--vg-s-6); padding: var(--vg-s-6); background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); min-width: 0; }
    .card .card { background: var(--vg-bg); padding: var(--vg-s-5); gap: var(--vg-s-5); }
    .card > h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); overflow-wrap: anywhere; }
    .card .card > h3 { font-size: var(--vg-text-md); }
    .lone { display: grid; gap: var(--vg-s-6); }
    h4.h { font: var(--vg-heading-weight, 650) var(--vg-text-md) / var(--vg-leading-tight) var(--vg-font-display); }
    h5.h { font-size: var(--vg-text-sm); font-weight: 600; margin: 0; }
    h6.h { font-size: var(--vg-text-2xs); font-weight: 600; letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; color: var(--vg-fg-3); margin: 0; }
    .t { max-width: 68ch; overflow-wrap: anywhere; }
    .t[data-tone="muted"] { color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    .t[data-tone="strong"] { font-weight: 600; }
    ul.list, ol.list { display: grid; gap: var(--vg-s-2); padding-left: var(--vg-s-6); }
    ul.list { list-style: square; }
    ol.list { list-style: decimal; }
    .list li::marker { color: var(--vg-fg-3); }
    /* Same key/value block as vg-approval's argument list. */
    dl.kv { display: grid; grid-template-columns: minmax(96px, max-content) minmax(0, 1fr); gap: var(--vg-s-3) var(--vg-s-6); margin: 0; font-size: var(--vg-text-sm); }
    dl.kv dt { color: var(--vg-fg-2); }
    dl.kv dd { margin: 0; overflow-wrap: anywhere; max-width: 68ch; font-variant-numeric: tabular-nums; }
    @container (max-width: 420px) { dl.kv { grid-template-columns: 1fr; gap: 0; } dl.kv dd { margin-bottom: var(--vg-s-4); } }
    hr { border: 0; border-top: var(--vg-border); margin: 0; width: 100%; }
    .status { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-sm); font-weight: 550; color: var(--vg-fg-2); justify-self: start; }
    .status[data-s="done"] { color: var(--vg-ok); }
    .status[data-s="failed"] { color: var(--vg-fail); }
    .status[data-s="running"] { color: var(--vg-ink); }
    .status[data-s="waiting"] { color: var(--vg-costly); }
    .tier { justify-self: start; }
    img { display: block; max-width: 100%; height: auto; border-radius: var(--vg-radius); border: var(--vg-border); background: var(--vg-surface-2); }
    .prog { display: grid; gap: var(--vg-s-3); }
    .prog .row { justify-content: space-between; font-size: var(--vg-text-sm); }
    progress { width: 100%; height: 6px; appearance: none; border: 0; border-radius: var(--vg-radius-sm); background: var(--vg-surface-2); overflow: hidden; accent-color: var(--vg-ink); }
    progress::-webkit-progress-bar { background: var(--vg-surface-2); }
    progress::-webkit-progress-value { background: var(--vg-ink); }
    progress::-moz-progress-bar { background: var(--vg-ink); }
    .actions-wrap { display: grid; gap: var(--vg-s-4); }
    .actions { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); }
    .actions .btn { height: 36px; }
    @container (max-width: 380px) { .actions { flex-direction: column; } }
    .blocked { color: var(--vg-fail); font-size: var(--vg-text-sm); font-weight: 550; display: flex; gap: var(--vg-s-3); align-items: center; }

    .sent, .fallback { padding: var(--vg-s-6); background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); display: grid; gap: var(--vg-s-5); }
    .sent:focus-visible, .fallback:focus-visible { border-radius: var(--vg-radius); }
    .sent-h { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); font-weight: 600; }
    .sent-h svg { color: var(--vg-ok); }
    .sent-h time { margin-left: auto; font-weight: 400; color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .sent .of { color: var(--vg-fg-2); font-size: var(--vg-text-sm); margin-top: calc(var(--vg-s-4) * -1); }
    .fallback { border-left: 4px solid var(--vg-warn); }
    .fb-h { display: flex; align-items: center; gap: var(--vg-s-3); font-weight: 600; }
    .fb-h svg { color: var(--vg-warn); }
    .fallback p { color: var(--vg-fg-2); font-size: var(--vg-text-sm); max-width: 68ch; }
    .fallback summary { cursor: pointer; font-size: var(--vg-text-sm); font-weight: 550; min-height: 24px; }
    .fallback ol { margin-top: var(--vg-s-4); padding-left: var(--vg-s-7); list-style: decimal; display: grid; gap: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); overflow-wrap: anywhere; }
  `;

  constructor() {
    super();
    this._check = { ok: false, errors: [], warnings: [] };
    this._data = {};
    this._tree = null;
    this._sent = null;
    this._blocked = '';
    // What the user picks or types is nobody's business until they press an action.
    for (const type of LOCAL_EVENTS) this.shadowRoot.addEventListener(type, (e) => e.stopPropagation());
  }

  changed(name) {
    if (name !== 'spec' && name !== 'imageHosts') return;
    const spec = this.spec;
    this._check = spec ? validateSurface(spec, this.imageHosts?.length ? { imageHosts: this.imageHosts } : {}) : { ok: false, errors: [], warnings: [] };
    this._data = this._check.ok ? spec.data ?? {} : {};
    this._tree = null;
    this._sent = null;
    this._blocked = '';
    if (this.submitted) this.submitted = false;
    if (spec && !this._check.ok) {
      console.warn(`[vg-surface] refused surface "${String(spec?.id).slice(0, 40)}":`, this._check.errors.map((e) => e.message));
      queueMicrotask(() => this.emit('vg-surface-invalid', { surfaceId: typeof spec?.id === 'string' ? spec.id : null, errors: this._check.errors }));
    }
  }

  /** Result of validating the current spec: { ok, errors, warnings }. */
  get validation() { return this._check; }

  /** The data model as it is now (after patches). */
  get data() { return this._data; }

  /** Apply a data patch from the agent (see applyDataPatch). Bound text, lists and rows update; what the user typed is kept. */
  patchData(patch) {
    if (!this._check.ok) return { ok: false, data: this._data, errors: [{ code: 'no-surface', path: '', message: 'There is no valid surface to patch' }] };
    const res = applyDataPatch(this._data, patch);
    if (res.ok) {
      this._data = res.data;
      this._tree = null;
      this.requestUpdate();
    }
    return res;
  }

  /** Forget what was sent and show the surface again, as it was first drawn. */
  reset() {
    this._sent = null;
    this._blocked = '';
    this.submitted = false;
    for (const el of this.$$('vg-form')) el.reset();
    this.requestUpdate();
  }

  render() {
    const spec = this.spec;
    if (!spec) return html`<p class="t" data-tone="muted">No panel to show.</p>`;
    if (!this._check.ok) return this._fallback();
    if (this._sent) return this._summary();
    if (!this._tree) this._tree = resolveSurface(spec, this._data);
    const tree = this._tree;
    return html`<section aria-label="${spec.title || 'Panel from the agent'}">
      ${tree.type === 'card' ? this._node(tree) : html`<div class="lone">${this._node(tree)}</div>`}
    </section>`;
  }

  _fallback() {
    const errors = this._check.errors;
    return html`
      <div class="fallback" role="group" aria-label="Panel not shown">
        <p class="fb-h">${icon('shield', 16)} This panel was not shown</p>
        <p>${this.fallbackText}</p>
        <details>
          <summary>${errors.length === 1 ? '1 reason' : `${errors.length} reasons`}</summary>
          <ol>${errors.map((e) => html`<li>${e.message}</li>`)}</ol>
        </details>
      </div>`;
  }

  _summary() {
    const s = this._sent;
    return html`
      <div class="sent" tabindex="-1" role="group" aria-label="What you sent">
        <p class="sent-h">${icon('circle-check', 16)} Sent: ${s.label} <time>${formatTime(s.at)}</time></p>
        ${this.spec.title ? html`<p class="of">${this.spec.title}</p>` : ''}
        ${s.lines.length
          ? html`<dl class="kv">${s.lines.map((l) => html`<dt>${l.label}</dt><dd>${l.value}</dd>`)}</dl>`
          : html`<p class="t" data-tone="muted">Nothing else was sent with this choice.</p>`}
      </div>`;
  }

  _node(n) {
    switch (n.type) {
      case 'card':
        return html`<div class="card" data-key="n-${n.id}">
          ${show(n.title) ? html`<h3>${show(n.title)}</h3>` : ''}
          ${n.children.length ? n.children.map((c) => this._node(c)) : html`<p class="t" data-tone="muted">Nothing here yet.</p>`}
        </div>`;
      case 'heading': {
        const t = show(n.text);
        return n.level === 4 ? html`<h6 class="h">${t}</h6>` : n.level === 3 ? html`<h5 class="h">${t}</h5>` : html`<h4 class="h">${t}</h4>`;
      }
      case 'text':
        return html`<p class="t" data-tone="${n.tone || 'default'}">${show(n.text)}</p>`;
      case 'list': {
        const items = Array.isArray(n.items) ? n.items : [];
        if (!items.length) return html`<p class="t" data-tone="muted">No items.</p>`;
        const lis = items.map((i) => html`<li>${show(i)}</li>`);
        return n.ordered ? html`<ol class="list">${lis}</ol>` : html`<ul class="list">${lis}</ul>`;
      }
      case 'key-value': {
        const items = Array.isArray(n.items) ? n.items.filter((i) => i && typeof i === 'object') : [];
        if (!items.length) return html`<p class="t" data-tone="muted">No details.</p>`;
        return html`<dl class="kv">${items.map((i) => html`<dt>${show(i.label)}</dt><dd>${show(i.value) || '—'}</dd>`)}</dl>`;
      }
      case 'divider':
        return html`<hr>`;
      case 'badge': {
        const v = show(n.value);
        if (n.kind === 'tier') {
          const tier = BADGE_TIERS.includes(v) ? v : 'read';
          return html`<span class="tier" data-tier="${tier}">${n.label || TIERS[tier].label}</span>`;
        }
        const st = STATUS_ICON[v] ? v : 'info';
        return html`<span class="status" data-s="${st}">${icon(STATUS_ICON[st], 14)} ${n.label || STATUS_LABEL[st]}</span>`;
      }
      case 'image':
        return html`<img src="${n.src}" alt="${n.alt}" ${n.width ? html`width="${n.width}"` : ''} ${n.height ? html`height="${n.height}"` : ''} loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
      case 'progress': {
        const max = typeof n.max === 'number' && n.max > 0 ? n.max : 1;
        const value = Math.min(max, Math.max(0, Number(n.value) || 0));
        return html`<div class="prog">
          <div class="row"><span id="p-${n.id}">${n.label}</span><span class="num muted">${Math.round((value / max) * 100)}%</span></div>
          <progress value="${value}" max="${max}" aria-labelledby="p-${n.id}"></progress>
        </div>`;
      }
      case 'choice':
        return html`<vg-choice data-key="n-${n.id}" data-node="${n.id}"></vg-choice>`;
      case 'form':
        return html`<vg-form data-key="n-${n.id}" data-node="${n.id}" embedded></vg-form>`;
      case 'table':
        return html`<vg-data-table data-key="n-${n.id}" data-node="${n.id}"></vg-data-table>`;
      case 'button-row': {
        const actions = (n.actions || []).slice(0, 2);
        return html`<div class="actions-wrap" data-key="n-${n.id}">
          ${this._blocked ? html`<p class="blocked" role="alert">${icon('alert', 14)} ${this._blocked}</p>` : ''}
          <div class="actions">
            ${actions.map((a) => html`<button class="btn ${a.primary ? 'btn-primary' : ''}" data-click="act" data-action="${a.id}" data-row="${n.id}">${a.label}</button>`)}
          </div>
        </div>`;
      }
      default:
        return '';
    }
  }

  // Object props go to the child components as properties, once per spec (so typing is never reset).
  updated() {
    if (!this._check.ok || this._sent) return;
    const raw = new Map(this.spec.components.map((c) => [c.id, c]));
    const resolved = new Map();
    const walk = (n) => { resolved.set(n.id, n); n.children.forEach(walk); };
    if (this._tree) walk(this._tree);
    for (const el of this.$$('[data-node]')) {
      const c = raw.get(el.dataset.node);
      const n = resolved.get(el.dataset.node);
      if (!c || !n) continue;
      if (c.type === 'table') {
        if (el.__vgRows !== n.rows) {
          el.__vgRows = n.rows;
          el.rows = Array.isArray(n.rows) ? n.rows : [];
        }
      }
      if (el.__vgComp === c) continue;
      el.__vgComp = c;
      if (c.type === 'choice') {
        el.label = c.label;
        el.name = c.name || c.id;
        el.options = c.options;
        el.multiple = !!c.multiple;
        el.required = !!c.required;
        if (c.multiple) el.values = Array.isArray(c.value) ? c.value : c.value ? [c.value] : [];
        else el.value = typeof c.value === 'string' ? c.value : '';
      } else if (c.type === 'form') {
        el.label = c.label || '';
        el.name = c.name || c.id;
        el.fields = c.fields;
      } else if (c.type === 'table') {
        el.columns = c.columns;
        el.caption = c.caption || '';
        el.rowKey = c.rowKey || 'id';
        el.selectable = !!c.selectable;
        el.maxHeight = 280;
      }
    }
  }

  /** What would be sent right now: { data, lines } (lines are label/value pairs for people). */
  collect() {
    const data = {};
    const lines = [];
    const raw = new Map((this.spec?.components || []).map((c) => [c.id, c]));
    for (const el of this.$$('[data-node]')) {
      const c = raw.get(el.dataset.node);
      if (!c) continue;
      const key = c.name || c.id;
      if (c.type === 'choice') {
        data[key] = el.selected;
        lines.push({ label: c.label, value: el.selectedLabels.join(', ') || 'Nothing chosen' });
      } else if (c.type === 'form') {
        data[key] = el.getValues();
        lines.push(...el.describe().map((d) => ({ label: d.label, value: d.value })));
      } else if (c.type === 'table' && c.selectable) {
        data[key] = el.selectedKeys;
        const keys = el.selectedKeys;
        lines.push({ label: c.caption || 'Selected rows', value: keys.length ? `${keys.length} selected: ${keys.slice(0, 8).join(', ')}${keys.length > 8 ? '…' : ''}` : 'None selected' });
      }
    }
    return { data, lines };
  }

  act(e, el) {
    const row = this.spec.components.find((c) => c.id === el.dataset.row);
    const action = row?.actions?.find((a) => a.id === el.dataset.action);
    if (!action) return;
    // The primary action (or a lone action) carries what the user entered, so it must be valid.
    // A secondary action ("Not now", "Cancel") sends its id only: nothing typed leaves with it.
    const carries = action.primary === true || row.actions.length === 1;
    let payload = { data: {}, lines: [] };
    if (carries) {
      let firstBad = null;
      for (const child of this.$$('vg-choice, vg-form')) {
        const fine = child.localName === 'vg-form' ? child.validate({ focus: false }).ok : child.validate();
        if (!fine && !firstBad) firstBad = child;
      }
      if (firstBad) {
        this._blocked = 'Not sent yet. Check the highlighted answers above.';
        this.update();
        if (firstBad.localName === 'vg-form') firstBad.focusError();
        else firstBad.focusFirst();
        return;
      }
      payload = this.collect();
    }
    this._blocked = '';
    const detail = { surfaceId: this.spec.id, actionId: action.id, data: payload.data };
    // The host may refuse (e.g. the request failed): then the surface stays editable.
    if (!this.emit('vg-surface-submit', detail, { cancelable: true })) {
      this._blocked = 'This could not be sent. Nothing has left this panel.';
      this.requestUpdate();
      return;
    }
    this._sent = { actionId: action.id, label: action.label, lines: payload.lines, at: Date.now() };
    this.submitted = true;
    this.update();
    this.$('.sent')?.focus();
    announce(`Sent: ${action.label}`);
  }
}

define('vg-surface', VgSurface);
