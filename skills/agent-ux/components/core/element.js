// Core: a ~300-line base for dependency-free Web Components.
// - html`` : escaped string templates
// - morph() : DOM diff so re-rendering keeps focus, selection and scroll
// - VgElement : props <-> attributes, batched updates, delegated events
// - helpers : define, announce, formatters (the ones that must survive a bad currency or locale: format.js), focus trap
import { kitLocale, safeLocale, numberFormat } from './format.js';
export { kitLocale, safeLocale, numberFormat };

/* ---------- templates ---------- */

class SafeHtml {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ESC[c]);

function render(v) {
  if (v == null || v === false || v === true) return '';
  if (v instanceof SafeHtml) return v.s;
  if (Array.isArray(v)) return v.map(render).join('');
  return esc(v);
}

/** Tagged template. Every interpolation is escaped unless it is html`` or raw(). */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += render(values[i]) + strings[i + 1];
  return new SafeHtml(out);
}

/** Mark a string as trusted markup. Only for content this code produced. */
export const raw = (s) => new SafeHtml(String(s));

/** Constructable stylesheet from a template literal. */
export function css(strings, ...values) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(String.raw(strings, ...values));
  return sheet;
}

/* ---------- morph ---------- */

const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-key') || n.id || null : null);
const same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && keyOf(a) === keyOf(b);

/** Make `root`'s children match `markup`, touching only what differs.
 *  data-key="…" matches nodes across reorders; data-keep leaves a subtree alone. */
export function morph(root, markup) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(markup);
  morphChildren(root, tpl.content);
}

function morphChildren(parent, next) {
  const keyed = new Map();
  for (const c of parent.childNodes) {
    const k = keyOf(c);
    if (k) keyed.set(k, c);
  }
  let cur = parent.firstChild;
  const rootNode = parent.getRootNode();
  const focused = rootNode.activeElement;
  const active = focused && parent.contains(focused) && focused !== parent ? focused : null;
  for (const n of [...next.childNodes]) {
    const k = keyOf(n);
    let match = null;
    if (k) {
      const old = keyed.get(k);
      if (old && old.nodeName === n.nodeName) match = old;
    } else if (cur && same(cur, n)) {
      match = cur;
      // Protect the focused subtree. Unkeyed siblings are matched by position, so a row that
      // appears or disappears before a focused field would otherwise be morphed into that field
      // (or the reverse) and the field recreated, losing focus and caret.
      if (active && n.nodeType === 1 && cur.className !== n.className) {
        if (cur.contains(active)) {
          // n is new here if the focused node's counterpart comes later in the new markup.
          let later = n.nextSibling;
          while (later && !(later.nodeType === 1 && !keyOf(later) && later.nodeName === cur.nodeName && later.className === cur.className)) later = later.nextSibling;
          if (later) match = null;
        } else {
          // cur was removed if a later old sibling is n's counterpart and holds the focus.
          let later = cur.nextSibling;
          while (later && !(later.nodeType === 1 && !keyOf(later) && later.nodeName === n.nodeName && later.contains(active))) later = later.nextSibling;
          // ...and only if n can hold that focused node (same tag somewhere inside it).
          if (later && (n.nodeName === active.nodeName || n.querySelector(active.nodeName.toLowerCase()))) {
            while (cur !== later) { const nx = cur.nextSibling; if (!keyOf(cur)) cur.remove(); cur = nx; }
            match = cur;
          }
        }
      }
    }
    if (match) {
      if (match === cur) cur = cur.nextSibling;
      else parent.insertBefore(match, cur);
      morphNode(match, n);
    } else {
      stampAttrs(n);
      parent.insertBefore(n, cur);
    }
  }
  while (cur) {
    const nx = cur.nextSibling;
    cur.remove();
    cur = nx;
  }
}

// Remember which attributes a render set, so the next render removes only those
// and never the ones a child component reflected onto itself.
function stampAttrs(n) {
  if (n.nodeType !== 1) return;
  n.__vgAttrs = new Set(n.getAttributeNames());
  for (const c of n.children) stampAttrs(c);
}

function morphNode(a, b) {
  if (a.nodeType !== 1) {
    if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
    return;
  }
  const prev = a.__vgAttrs || new Set(a.getAttributeNames());
  const names = b.getAttributeNames();
  for (const name of prev) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const name of names) {
    const v = b.getAttribute(name);
    if (a.getAttribute(name) !== v) a.setAttribute(name, v);
  }
  a.__vgAttrs = new Set(names);
  if (a.hasAttribute('data-keep')) return;

  const tag = a.nodeName;
  if (tag === 'INPUT') {
    if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.hasAttribute('checked');
    else if (b.hasAttribute('value') && a.getRootNode().activeElement !== a && a.value !== b.getAttribute('value')) {
      a.value = b.getAttribute('value');
    }
  } else if (tag === 'TEXTAREA') {
    if (a.getRootNode().activeElement !== a && a.value !== b.value) a.value = b.value;
    return;
  } else if (tag === 'SELECT') {
    morphChildren(a, b);
    const sel = [...a.options].find((o) => o.hasAttribute('selected'));
    if (sel && a.getRootNode().activeElement !== a) a.value = sel.value;
    return;
  }
  morphChildren(a, b);
}

/* ---------- base stylesheet shared by every component ---------- */

export const baseStyles = css`
  :host {
    box-sizing: border-box;
    font: var(--vg-text-md) / var(--vg-leading) var(--vg-font-sans);
    color: var(--vg-fg);
    -webkit-font-smoothing: antialiased;
  }
  :host([hidden]) { display: none !important; }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  h1, h2, h3, h4, p, ul, ol, dl, dd, figure { margin: 0; padding: 0; }
  ul, ol { list-style: none; }
  button, input, select, textarea { font: inherit; color: inherit; }
  a { color: var(--vg-ink); text-underline-offset: 2px; }
  :focus { outline: none; }
  :focus-visible { box-shadow: var(--vg-focus); border-radius: var(--vg-radius-sm); }
  svg.vg-i { flex: none; display: block; }
  /* Brand knobs (themes/): every var() below falls back to the value the kit had before brands existed. */
  h1, h2, h3, h4 {
    letter-spacing: var(--vg-heading-tracking, inherit); text-transform: var(--vg-heading-transform, inherit);
    text-shadow: var(--vg-heading-shadow, inherit);
  }

  .sr-only {
    position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
  }
  .mono { font-family: var(--vg-font-mono); font-size: 0.92em; font-variant-numeric: tabular-nums; }
  .num { font-variant-numeric: tabular-nums; }
  .caps {
    font-family: var(--vg-caps-font, inherit);
    font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); letter-spacing: var(--vg-tracking-caps);
    text-transform: var(--vg-caps-transform, uppercase); color: var(--vg-fg-3);
  }
  .muted { color: var(--vg-fg-2); }
  .faint { color: var(--vg-fg-3); }
  .row { display: flex; align-items: center; gap: var(--vg-s-4); }
  .grow { flex: 1 1 auto; min-width: 0; }
  .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  /* Buttons: one shape, four weights */
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: var(--vg-s-3);
    height: var(--vg-control-h); padding: 0 var(--vg-s-5);
    border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-btn-radius, var(--vg-radius));
    background: var(--vg-surface); color: var(--vg-fg);
    font-family: var(--vg-btn-font, inherit);
    font-size: var(--vg-text-sm); font-weight: var(--vg-btn-weight, 550); line-height: 1; white-space: nowrap;
    letter-spacing: var(--vg-btn-tracking, normal); text-transform: var(--vg-btn-transform, none);
    box-shadow: var(--vg-btn-shadow, none);
    cursor: pointer; user-select: none;
    transition: background var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out),
      transform var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out)), box-shadow var(--vg-dur-1) var(--vg-press-ease, var(--vg-ease-out));
  }
  .btn:not(.btn-icon)::before { content: var(--vg-btn-before, none); }
  .btn:not(.btn-icon)::after { content: var(--vg-btn-after, none); }
  .btn:hover { background: var(--vg-surface-2); }
  .btn:active {
    transform: translate(var(--vg-press-x, 0px), var(--vg-press-y, 0px)) scale(var(--vg-press-scale, 0.97));
    box-shadow: var(--vg-btn-shadow-active, var(--vg-btn-shadow, none)); filter: var(--vg-press-filter, none);
  }
  .btn:focus-visible { border-radius: var(--vg-btn-radius, var(--vg-radius)); box-shadow: var(--vg-focus); }
  .btn[disabled], .btn[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: var(--vg-btn-shadow, none); }
  .btn-primary { background: var(--vg-ink); border-color: var(--vg-ink); color: var(--vg-on-ink); }
  .btn-primary:hover { background: var(--vg-ink-hover); border-color: var(--vg-ink-hover); }
  .btn-danger { background: var(--vg-costly); border-color: var(--vg-costly); color: var(--vg-surface); }
  .btn-danger:hover { filter: brightness(0.92); background: var(--vg-costly); }
  .btn-ghost, .btn-ghost:active, .btn-ghost[disabled] { box-shadow: none; }
  .btn-ghost { border-color: transparent; background: transparent; color: var(--vg-fg-2); }
  .btn-ghost:focus-visible { box-shadow: var(--vg-focus); }
  .btn-ghost:hover { background: var(--vg-surface-2); color: var(--vg-fg); }
  .btn-sm { height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4); font-size: var(--vg-text-xs); }
  .btn-icon { width: var(--vg-control-h); padding: 0; }
  .btn-icon.btn-sm { width: var(--vg-control-h-sm); }

  .field {
    height: var(--vg-control-h); padding: 0 var(--vg-s-4); width: 100%;
    border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-field-radius, var(--vg-radius));
    background: var(--vg-surface); font-size: var(--vg-text-sm);
    box-shadow: var(--vg-field-shadow, none);
  }
  textarea.field { height: auto; padding: var(--vg-s-4); line-height: var(--vg-leading); resize: vertical; }
  .field:focus-visible { border-color: var(--vg-ink); border-radius: var(--vg-field-radius, var(--vg-radius)); box-shadow: var(--vg-focus); }
  .field[aria-invalid="true"] { border-color: var(--vg-fail); }

  /* Risk tier tag, used across the agent library */
  .tier {
    display: inline-flex; align-items: center; gap: var(--vg-s-2);
    height: 18px; padding: 0 var(--vg-s-3); border-radius: var(--vg-tier-radius, var(--vg-radius-sm));
    border: var(--vg-tier-border-w, 0px) solid currentColor;
    font-family: var(--vg-tier-font, inherit);
    font-size: var(--vg-text-2xs); font-weight: var(--vg-tier-weight, 600); letter-spacing: var(--vg-tier-tracking, 0.02em);
    text-transform: var(--vg-tier-transform, none); white-space: nowrap;
    background: var(--vg-read-soft); color: var(--vg-read);
  }
  .tier[data-tier="write"] { background: var(--vg-write-soft); color: var(--vg-write); }
  .tier[data-tier="costly"] { background: var(--vg-costly-soft); color: var(--vg-costly); }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  }
`;

/* ---------- base element ---------- */

const EVENTS = ['click', 'input', 'change', 'keydown', 'submit', 'focusout', 'toggle'];
const attrName = (prop) => prop.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

function fromAttr(type, v) {
  if (type === Boolean) return v !== null && v !== 'false';
  if (v === null) return undefined;
  if (type === Number) return v === '' ? undefined : Number(v);
  if (type === Object || type === Array) {
    try { return JSON.parse(v); } catch { return undefined; }
  }
  return v;
}

/**
 * Base class.
 *
 *   class VgThing extends VgElement {
 *     static props = { label: String, count: { type: Number, default: 0, reflect: true }, items: Array };
 *     static styles = css`:host { display: block }`;
 *     render() { return html`<button class="btn" data-click="bump">${this.label} ${this.count}</button>`; }
 *     bump() { this.count++; this.emit('vg-bump', { count: this.count }); }
 *   }
 *   define('vg-thing', VgThing);
 *
 * Props: String/Number/Boolean read from attributes (kebab-case); Object/Array accept a JSON
 * attribute or a JS property. Events inside the template: data-click="method" (also data-input,
 * data-change, data-keydown, data-submit, data-focusout, data-toggle) call this.method(event, element).
 */
export class VgElement extends HTMLElement {
  static props = {};
  static styles = null;

  static get _defs() {
    if (!Object.prototype.hasOwnProperty.call(this, '__defs')) {
      const defs = {};
      for (const [name, d] of Object.entries(this.props || {})) {
        const def = typeof d === 'function' ? { type: d } : { ...d };
        def.attr = def.attr === false ? null : def.attr || attrName(name);
        defs[name] = def;
      }
      this.__defs = defs;
      for (const name of Object.keys(defs)) {
        if (Object.prototype.hasOwnProperty.call(this.prototype, name)) continue;
        Object.defineProperty(this.prototype, name, {
          configurable: true,
          get() { return this._v[name]; },
          set(v) { this._set(name, v, true); },
        });
      }
    }
    return this.__defs;
  }

  static get observedAttributes() {
    return Object.values(this._defs).map((d) => d.attr).filter(Boolean);
  }

  constructor() {
    super();
    const defs = this.constructor._defs;
    this._v = {};
    this._pending = false;
    this._connected = false;
    for (const [name, d] of Object.entries(defs)) {
      const dv = typeof d.default === 'function' ? d.default() : d.default;
      this._v[name] = dv !== undefined ? dv : d.type === Boolean ? false : d.type === Array ? [] : d.type === Object ? null : d.type === Number ? 0 : '';
    }
    this.attachShadow({ mode: 'open', delegatesFocus: this.constructor.delegatesFocus === true });
    const styles = this.constructor.styles;
    this.shadowRoot.adoptedStyleSheets = [baseStyles, ...(Array.isArray(styles) ? styles : styles ? [styles] : [])];
    for (const type of EVENTS) {
      this.shadowRoot.addEventListener(type, (e) => this.__vgDispatch(type, e), type === 'focusout' || type === 'toggle');
    }
  }

  connectedCallback() {
    // Properties assigned before the element was defined become real props.
    for (const name of Object.keys(this.constructor._defs)) {
      if (Object.prototype.hasOwnProperty.call(this, name)) {
        const v = this[name];
        delete this[name];
        this[name] = v;
      }
    }
    this._connected = true;
    this.update();
    this.connected?.();
  }

  disconnectedCallback() {
    this._connected = false;
    this.disconnected?.();
  }

  attributeChangedCallback(attr, _old, value) {
    if (this._reflecting) return;
    const defs = this.constructor._defs;
    for (const [name, d] of Object.entries(defs)) {
      if (d.attr !== attr) continue;
      const v = fromAttr(d.type, value);
      this._set(name, v === undefined ? (typeof d.default === 'function' ? d.default() : d.default ?? this._v[name]) : v, false);
    }
  }

  _set(name, value, reflect) {
    const d = this.constructor._defs[name];
    const old = this._v[name];
    if (old === value && typeof value !== 'object') return;
    this._v[name] = value;
    if (reflect && d.reflect && d.attr) {
      this._reflecting = true;
      if (d.type === Boolean) this.toggleAttribute(d.attr, !!value);
      else if (value == null || value === '') this.removeAttribute(d.attr);
      else this.setAttribute(d.attr, String(value));
      this._reflecting = false;
    }
    this.changed?.(name, value, old);
    this.requestUpdate();
  }

  /** Schedule a render. Many calls in one task produce one render. */
  requestUpdate() {
    if (this._pending || !this._connected) return;
    this._pending = true;
    queueMicrotask(() => {
      this._pending = false;
      if (this._connected) this.update();
    });
  }

  update() {
    const out = this.render?.();
    if (out != null) morph(this.shadowRoot, out);
    this.updated?.();
  }

  __vgDispatch(type, e) {
    const key = 'data-' + type;
    for (const node of e.composedPath()) {
      if (node === this.shadowRoot) break;
      // Only elements of this component's own template: not a nested component's
      // internals, not slotted light DOM (their handlers belong to their own owner).
      if (node.nodeType !== 1 || node.getRootNode() !== this.shadowRoot || !node.hasAttribute(key)) continue;
      const fn = this[node.getAttribute(key)];
      if (typeof fn === 'function') fn.call(this, e, node);
      return;
    }
  }

  /** Fire a bubbling, composed CustomEvent. Returns false if a listener called preventDefault. */
  emit(name, detail = {}, { cancelable = false } = {}) {
    return this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable }));
  }

  $(sel) { return this.shadowRoot.querySelector(sel); }
  $$(sel) { return [...this.shadowRoot.querySelectorAll(sel)]; }
}

/** Register a custom element once. */
export function define(tag, cls) {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  return cls;
}

/* ---------- helpers ---------- */

let liveRegions;
/** Speak a status message to assistive tech without moving focus. */
export function announce(message, politeness = 'polite') {
  if (!liveRegions) {
    liveRegions = {};
    for (const p of ['polite', 'assertive']) {
      const el = document.createElement('div');
      el.setAttribute('aria-live', p);
      el.setAttribute('role', p === 'assertive' ? 'alert' : 'status');
      el.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
      document.body.append(el);
      liveRegions[p] = el;
    }
  }
  const el = liveRegions[politeness] || liveRegions.polite;
  el.textContent = '';
  setTimeout(() => { el.textContent = message; }, 30);
}

let uid = 0;
export const nextId = (prefix = 'vg') => `${prefix}-${++uid}`;

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 4 s, 1 min 20 s, 2 h 05 */
export function formatDuration(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

/** 14:02, always on a 24-hour clock */
export function formatTime(t, locale = kitLocale()) {
  return new Date(t).toLocaleTimeString(safeLocale(locale), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
}

/** "just now", "3 min ago", else the clock time */
export function formatAgo(t, now = Date.now()) {
  const s = Math.round((now - new Date(t).getTime()) / 1000);
  if (s < 10) return 'just now';
  if (s < 60) return `${s} s ago`;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return formatTime(t);
}

/** Whole amounts from 10 up drop the cents; everything else keeps two decimals. */
export function formatMoney(amount, currency = 'EUR', locale = kitLocale()) {
  const whole = Number.isInteger(amount) && Math.abs(amount) >= 10;
  return numberFormat(locale, { style: 'currency', currency, minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(amount);
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Keep Tab inside `container` (a shadow root or element). Returns a release function that restores focus. */
export function trapFocus(container) {
  const root = container.getRootNode();
  const previous = document.activeElement;
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = root.activeElement;
    if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  };
  container.addEventListener('keydown', onKey);
  return () => {
    container.removeEventListener('keydown', onKey);
    previous?.focus?.();
  };
}

/** Risk tiers used across the agent library. */
export const TIERS = {
  read: { label: 'Read only', short: 'Read' },
  write: { label: 'Reversible', short: 'Reversible' },
  costly: { label: 'Needs approval', short: 'Approval' },
};
