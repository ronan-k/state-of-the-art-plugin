// Parts of docs/themes.html: the wall of boards, the motion comparison, the token diff, the live
// contrast report and the "Make your own brand" editor. They are page furniture, not kit
// components (hence the th- prefix), but they are built with the kit so they re-theme with it.
import { VgElement, define, html, css, raw, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { brands, DEFAULT_BRAND } from './brand.js';
import './brand-switcher.js';
import { parseBlocks, parseBrand, colours } from './_parse.js';
import { checkBrand, describeFailures } from './contrast.js';
import { MARK } from './_write.js';
import { makeBrand, DENSITY, FONTS, MOTION_TOKENS } from './make.js';

const url = (path) => new URL(path, import.meta.url).href;
const boardUrl = (brand, extra = {}) => {
  const q = new URLSearchParams({ brand, embed: '1', ...extra });
  return `${url('./board.html')}?${q}`;
};

/* ---------- shared state: are the embedded boards light or dark? ---------- */

const pageTheme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let boardTheme = pageTheme();
const themeListeners = new Set();
function setBoardTheme(t) {
  boardTheme = t === 'dark' ? 'dark' : 'light';
  for (const fn of themeListeners) fn(boardTheme);
}
const post = (frame, message) => frame?.contentWindow?.postMessage(message, '*');

// Boards report their height so each frame is exactly as tall as its content.
addEventListener('message', (e) => {
  const m = e.data;
  if (!m || m.vg !== 'height') return;
  for (const host of document.querySelectorAll('th-wall, th-motion, th-maker')) {
    for (const f of host.shadowRoot.querySelectorAll('iframe')) {
      if (f.contentWindow === e.source) f.parentElement.style.setProperty('--h', `${m.value}px`);
    }
  }
});

/* ---------- token data: fetched once, parsed with the same code as the tests ---------- */

let tokenData;
/** { defaults, base: { light, dark }, packs: { id: { css, head, light, dark, overrides } } } */
export function loadTokens() {
  tokenData ||= (async () => {
    const text = (p) => fetch(url(p)).then((r) => { if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.text(); });
    const [tokens, motion, ...packs] = await Promise.all([
      text('../tokens/tokens.css'), text('../motion/motion.css'),
      ...brands.filter((b) => b.id !== DEFAULT_BRAND).map((b) => text(`./${b.id}.css`)),
    ]);
    const t = parseBlocks(tokens);
    const m = parseBlocks(motion);
    const defaults = { base: { ...t.base, ...m.base }, darkAttr: t.darkAttr };
    const out = { defaults, base: parseBrand('', '', defaults), packs: {} };
    brands.filter((b) => b.id !== DEFAULT_BRAND).forEach((b, i) => {
      out.packs[b.id] = { css: packs[i], head: packs[i].split(MARK)[0], ...parseBrand(packs[i], b.id, defaults) };
    });
    return out;
  })();
  return tokenData;
}

const frameStyles = css`
  .frame { position: relative; overflow: hidden; --h: 1200px; --s: 1; height: calc(var(--h) * var(--s)); background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); }
  .frame iframe { display: block; border: 0; width: var(--w, 100%); height: var(--h); transform: scale(var(--s)); transform-origin: 0 0; }
  .seg { display: inline-flex; gap: var(--vg-s-1); padding: var(--vg-s-1); border: var(--vg-border); border-radius: var(--vg-btn-radius, var(--vg-radius)); background: var(--vg-surface); }
  .seg .btn { border-color: transparent; box-shadow: none; }
  .seg .btn[aria-checked="true"], .seg .btn[aria-pressed="true"] { background: var(--vg-ink); color: var(--vg-on-ink); }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-6); margin-bottom: var(--vg-s-6); }
  .bar .hint { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
  .mark { display: inline-grid; color: var(--vg-ink); }
  .mark svg { width: 20px; height: 20px; display: block; }
  h3 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
`;

/** Scale a fixed-width frame down to the box it sits in. */
function fit(el, width) {
  const ro = new ResizeObserver(() => {
    const s = String(Math.min(1, Math.round((el.clientWidth / width) * 1000) / 1000));
    if (el.clientWidth && el.style.getPropertyValue('--s') !== s) el.style.setProperty('--s', s);
  });
  el.style.setProperty('--w', `${width}px`);
  ro.observe(el);
  return ro;
}

function themeSwitch(owner) {
  return html`
    <div class="seg" role="radiogroup" aria-label="Show the boards in">
      ${['light', 'dark'].map((t) => html`<button class="btn btn-sm" type="button" role="radio" aria-checked="${boardTheme === t ? 'true' : 'false'}"
        tabindex="${boardTheme === t ? '0' : '-1'}" data-theme="${t}" data-click="${owner}" data-keydown="${owner}Key">${t === 'light' ? 'Light' : 'Dark'}</button>`)}
    </div>`;
}
function themeKey(e, host) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  setBoardTheme(boardTheme === 'light' ? 'dark' : 'light');
  queueMicrotask(() => host.$(`.seg [data-theme="${boardTheme}"]`)?.focus());
}

/* ---------- (b) the wall: one screen, six brands ---------- */

const BOARD_W = 1100;

class ThWall extends VgElement {
  static styles = [frameStyles, css`
    :host { display: block; container-type: inline-size; }
    .wall { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--vg-s-8) var(--vg-s-7); }
    figure { margin: 0; display: grid; gap: var(--vg-s-5); align-content: start; min-width: 0; }
    .frame { border: var(--vg-border); }
    figcaption { display: grid; gap: var(--vg-s-3); }
    .who { display: flex; align-items: center; gap: var(--vg-s-4); flex-wrap: wrap; }
    .who a { margin-left: auto; font-size: var(--vg-text-xs); display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    .tag { font-size: var(--vg-text-md); max-width: 60ch; }
    .axis { font-size: var(--vg-text-sm); color: var(--vg-fg-2); max-width: 64ch; }
    .axis .caps { margin-right: var(--vg-s-3); }
    @container (max-width: 760px) { .wall { grid-template-columns: minmax(0, 1fr); } }
  `];

  connected() {
    this._onTheme = (t) => { this.requestUpdate(); for (const f of this.$$('iframe')) post(f, { vg: 'theme', value: t }); };
    themeListeners.add(this._onTheme);
  }
  disconnected() { themeListeners.delete(this._onTheme); this._ros?.forEach((r) => r.disconnect()); }

  updated() {
    if (this._ros) return;
    this._ros = this.$$('.frame').map((el) => fit(el, BOARD_W));
  }

  render() {
    // The frames are built once (data-keep) with the theme of that moment; later changes are posted to them.
    this._initial ||= boardTheme;
    return html`
      <div class="bar">
        ${themeSwitch('onWallTheme')}
        <span class="hint">Eight frames, one page: <code class="mono">themes/board.html?brand=…</code>. Nothing in it names a brand.</span>
      </div>
      <div class="wall">
        ${brands.map((b) => html`
          <figure data-key="${b.id}">
            <div class="frame" data-keep>
              <iframe src="${boardUrl(b.id, { theme: this._initial, part: 'screen', autoplay: '0' })}" title="${b.name}: the refund screen" loading="lazy" inert></iframe>
            </div>
            <figcaption>
              <div class="who"><span class="mark">${raw(b.logoSvg)}</span><h3>${b.name}</h3>
                <a href="${boardUrl(b.id, { theme: boardTheme }).replace('embed=1&', '')}" target="_blank" rel="noopener">Open the board ${icon('external', 12)}</a></div>
              <p class="tag">${b.tagline}</p>
              <p class="axis"><span class="caps">Pushes</span>${b.axis}</p>
            </figcaption>
          </figure>`)}
      </div>`;
  }

  onWallTheme(_e, el) { setBoardTheme(el.dataset.theme); }
  onWallThemeKey(e) { themeKey(e, this); }
}
define('th-wall', ThWall);

/* ---------- (c) motion: the same four interactions, once per brand ---------- */

class ThMotion extends VgElement {
  static props = { slow: { type: Boolean, default: false } };
  static styles = [frameStyles, css`
    :host { display: block; container-type: inline-size; }
    .rows { display: grid; gap: var(--vg-s-8); }
    .rowm { display: grid; grid-template-columns: minmax(0, 1fr) minmax(240px, 300px); gap: var(--vg-s-4) var(--vg-s-7); align-items: start; }
    .rowm header { grid-column: 1 / -1; display: flex; align-items: center; gap: var(--vg-s-4); flex-wrap: wrap; }
    .rowm header .caps { margin-left: var(--vg-s-3); }
    .frame { --h: 260px; background: none; }
    dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--vg-s-2) var(--vg-s-5); font-size: var(--vg-text-xs); }
    dt { color: var(--vg-fg-3); }
    dd { overflow-wrap: anywhere; }
    .why { margin-top: var(--vg-s-3); padding-top: var(--vg-s-3); border-top: var(--vg-border); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    @container (max-width: 760px) { .rowm { grid-template-columns: minmax(0, 1fr); } }
  `];

  connected() {
    this._onTheme = (t) => { for (const f of this.$$('iframe')) post(f, { vg: 'theme', value: t }); };
    themeListeners.add(this._onTheme);
  }
  disconnected() { themeListeners.delete(this._onTheme); }

  render() {
    this._initial ||= boardTheme;
    return html`
      <div class="bar">
        <button class="btn btn-primary" type="button" data-click="onPlayAll">${icon('play', 14)} Play all</button>
        <button class="btn" type="button" aria-pressed="${this.slow ? 'true' : 'false'}" data-click="onSlow">${icon('clock', 14)} Slow motion ×0.25</button>
        <span class="hint">${this.slow ? 'Every duration is four times longer, in every frame.' : 'Each strip can also be played and pressed on its own.'}</span>
      </div>
      <div class="rows">
        ${brands.map((b) => {
          const m = b.motion;
          const curve = m.springs
            ? `spring ${m.springs.snappy.stiffness} / ${m.springs.snappy.damping} (stiffness / damping); ${m.easing}`
            : `${m.steps.snappy}; ${m.easing}`;
          return html`
            <section class="rowm" data-key="${b.id}" aria-label="${b.name}">
              <header><span class="mark">${raw(b.logoSvg)}</span><h3>${b.name}</h3><span class="caps">${m.personality}</span></header>
              <div class="frame" data-keep>
                <iframe src="${boardUrl(b.id, { theme: this._initial, part: 'motion', autoplay: '0' })}" title="${b.name}: motion strip" loading="lazy"></iframe>
              </div>
              <div class="spec"><dl>
                <dt>Durations</dt><dd class="mono">${m.durations.join(' / ')} ms</dd>
                <dt>Curve</dt><dd class="mono">${curve}</dd>
                <dt>Overshoot</dt><dd>${m.overshoot}</dd>
                <dt>Press</dt><dd>${m.press}</dd>
                <dt>Stagger</dt><dd>${m.stagger}</dd>
                <dt>Travel</dt><dd>${m.enter}</dd>
              </dl><p class="why">${m.why}</p></div>
            </section>`;
        })}
      </div>`;
  }

  onPlayAll() {
    for (const f of this.$$('iframe')) post(f, { vg: 'play' });
    announce('Playing the motion strip of every brand');
  }

  onSlow() {
    this.slow = !this.slow;
    for (const f of this.$$('iframe')) post(f, { vg: 'speed', value: this.slow ? 0.25 : 1 });
    announce(this.slow ? 'Slow motion on' : 'Slow motion off');
  }
}
define('th-motion', ThMotion);

/* ---------- (d) token diff ---------- */

const GROUPS = [
  ['Type', /^--vg-(font|text|leading|tracking)/],
  ['Space and size', /^--vg-(s-\d|control)/],
  ['Shape and controls', /^--vg-(radius|border|shadow|raise|btn|field|tier|caps|heading|ink-2)/],
  ['Motion', /^--vg-(dur|ease|spring|stagger|enter|exit|swap|press)/],
  ['Colour', /./],
];
const groupOf = (name) => GROUPS.find(([, re]) => re.test(name))[0];
const isHex = (v) => /^#[0-9a-f]{3,8}$/i.test(v || '');
const short = (v) => (v && v.length > 46 ? `${v.slice(0, 44)}…` : v);

const tableStyles = css`
  table { border-collapse: collapse; width: 100%; font-size: var(--vg-text-xs); }
  th, td { text-align: left; padding: var(--vg-s-2) var(--vg-s-5) var(--vg-s-2) 0; border-bottom: var(--vg-border); vertical-align: top; }
  thead th { font-size: var(--vg-text-2xs); color: var(--vg-fg-3); font-weight: 600; }
  tbody th { font-weight: 400; white-space: nowrap; }
  tr.group th { padding-top: var(--vg-s-5); border-bottom-color: var(--vg-line-strong); }
  .sw { display: inline-block; width: 12px; height: 12px; margin-right: var(--vg-s-3); vertical-align: -2px; border-radius: var(--vg-radius-sm); box-shadow: 0 0 0 1px var(--vg-line-strong); }
  .old { color: var(--vg-fg-3); }
  details { border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-surface); }
  details + details { margin-top: var(--vg-s-4); }
  summary { display: flex; align-items: center; gap: var(--vg-s-4); flex-wrap: wrap; padding: var(--vg-s-4) var(--vg-s-5); cursor: pointer; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  summary .n { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
  summary .chev { margin-left: auto; color: var(--vg-fg-3); transition: transform var(--vg-dur-1) var(--vg-ease-out); }
  details[open] summary .chev { transform: rotate(180deg); }
  .inner { padding: 0 var(--vg-s-5) var(--vg-s-5); overflow-x: auto; }
  .state { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
`;

class ThDiff extends VgElement {
  static styles = [frameStyles, tableStyles, css`:host { display: block; }`];

  connected() {
    loadTokens().then((d) => { this._data = d; this.requestUpdate(); }, (e) => { this._error = e; this.requestUpdate(); });
  }

  _cell(v) {
    if (v == null) return html`<span class="old">not set</span>`;
    return html`${isHex(v) ? html`<i class="sw" style="background:${v}"></i>` : ''}<span title="${v}">${short(v)}</span>`;
  }

  render() {
    if (this._error) return html`<p class="state" role="alert">The token files could not be read: ${this._error.message}. Open this page through a web server.</p>`;
    if (!this._data) return html`<p class="state">Reading the token files…</p>`;
    const d = this._data;
    return html`${brands.filter((b) => b.id !== DEFAULT_BRAND).map((b, i) => {
      const p = d.packs[b.id];
      const names = Object.keys(p.overrides.light);
      const count = (g) => names.filter((n) => groupOf(n) === g).length;
      return html`
        <details data-key="${b.id}" ${i === 0 ? 'open' : ''}>
          <summary><span class="mark">${raw(b.logoSvg)}</span><h3>${b.name}</h3>
            <span class="n">sets ${names.length} tokens: ${GROUPS.map(([g]) => `${count(g)} ${g.toLowerCase()}`).join(', ')}</span>
            <span class="chev">${icon('chevron-down', 14)}</span></summary>
          <div class="inner">
            <table>
              <thead><tr><th scope="col">Token</th><th scope="col">Default</th><th scope="col">${b.name}</th><th scope="col">${b.name}, dark</th></tr></thead>
              <tbody>
                ${GROUPS.map(([g]) => {
                  const rows = names.filter((n) => groupOf(n) === g);
                  if (!rows.length) return '';
                  return html`<tr class="group"><th colspan="4" scope="colgroup" class="caps">${g}</th></tr>
                    ${rows.map((n) => {
                      const def = d.defaults.base[n];
                      const lightV = p.overrides.light[n];
                      const darkV = p.blocks.darkAttr[n];
                      return html`<tr><th scope="row" class="mono">${n.replace('--vg-', '')}</th>
                        <td class="old">${this._cell(def)}</td><td>${this._cell(lightV)}</td>
                        <td>${darkV != null ? this._cell(darkV) : html`<span class="old">same</span>`}</td></tr>`;
                    })}`;
                })}
              </tbody>
            </table>
          </div>
        </details>`;
    })}`;
  }
}
define('th-diff', ThDiff);

/* ---------- (e) contrast report ---------- */

class ThContrast extends VgElement {
  static styles = [frameStyles, tableStyles, css`
    :host { display: block; }
    td .ok { color: var(--vg-ok); font-weight: 600; display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    td .bad { color: var(--vg-fail); font-weight: 600; display: inline-flex; align-items: center; gap: var(--vg-s-2); }
    td ul { margin-top: var(--vg-s-2); color: var(--vg-fg-2); display: grid; gap: var(--vg-s-1); }
    .who { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-weight: 600; }
    .chips { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--vg-s-3); }
    .chip { display: grid; gap: 2px; padding: var(--vg-s-3) var(--vg-s-4); border-radius: var(--vg-radius-sm); font-size: var(--vg-text-2xs); line-height: 1.3; box-shadow: 0 0 0 1px var(--vg-line); }
    .chip b { font-size: var(--vg-text-md); }
    .chip[data-fail] { outline: 2px solid var(--vg-fail); outline-offset: 1px; }
    .modes { display: grid; gap: var(--vg-s-5); }
    table { margin-bottom: var(--vg-s-6); }
  `];

  connected() {
    loadTokens().then((d) => { this._data = d; this.requestUpdate(); }, (e) => { this._error = e; this.requestUpdate(); });
  }

  render() {
    if (this._error) return html`<p class="state" role="alert">The token files could not be read: ${this._error.message}.</p>`;
    if (!this._data) return html`<p class="state">Computing…</p>`;
    const d = this._data;
    const rows = brands.map((b) => {
      const maps = b.id === DEFAULT_BRAND ? d.base : d.packs[b.id];
      return { b, light: checkBrand(colours(maps.light)), dark: checkBrand(colours(maps.dark)) };
    });
    const cell = (r) => {
      const text = r.results.filter((x) => x.kind === 'text');
      const lowest = Math.min(...text.map((x) => x.ratio));
      const edge = r.results.find((x) => x.kind === 'boundary');
      return html`
        <span class="${r.ok ? 'ok' : 'bad'}">${icon(r.ok ? 'circle-check' : 'circle-x', 14)} ${r.ok ? 'Passes' : `${r.failures.length} below target`}</span>
        <div class="mono">text ≥ ${lowest.toFixed(2)}:1 · edge ${edge.ratio.toFixed(2)}:1</div>
        ${r.ok ? '' : html`<ul>${describeFailures(r).map((l) => html`<li>${l.replaceAll('--vg-', '')}</li>`)}</ul>`}`;
    };
    return html`
      <table>
        <thead><tr><th scope="col">Brand</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead>
        <tbody>${rows.map(({ b, light, dark }) => html`
          <tr><th scope="row"><span class="who"><span class="mark">${raw(b.logoSvg)}</span>${b.name}</span></th><td>${cell(light)}</td><td>${cell(dark)}</td></tr>`)}
        </tbody>
      </table>
      ${rows.map(({ b, light, dark }) => html`
        <details data-key="${b.id}">
          <summary><span class="mark">${raw(b.logoSvg)}</span><h3>${b.name}</h3><span class="n">every pair, as rendered</span><span class="chev">${icon('chevron-down', 14)}</span></summary>
          <div class="inner modes">
            ${[['Light', light], ['Dark', dark]].map(([label, r]) => html`
              <div><p class="caps">${label}</p>
                <div class="chips">${r.results.filter((x) => x.kind !== 'distinct').map((x) => html`
                  <span class="chip" style="background:${x.bgColor};color:${x.fgColor}" ${x.pass ? '' : 'data-fail'}>
                    <b>${x.kind === 'boundary' ? '▭' : 'Aa'} ${x.ratio.toFixed(2)}</b><span>${x.fg} on ${x.bg}</span></span>`)}
                </div></div>`)}
          </div>
        </details>`)}`;
  }
}
define('th-contrast', ThContrast);

/* ---------- (f) make your own brand ---------- */

class ThMaker extends VgElement {
  static styles = [frameStyles, css`
    :host { display: block; container-type: inline-size; }
    .make { display: grid; grid-template-columns: minmax(220px, 280px) minmax(0, 1fr); gap: var(--vg-s-7); align-items: start; }
    form { display: grid; gap: var(--vg-s-5); }
    label, .ctl { display: grid; gap: var(--vg-s-2); }
    .ctl .line { display: flex; align-items: center; gap: var(--vg-s-4); }
    .ctl output { font-size: var(--vg-text-xs); color: var(--vg-fg-2); min-width: 5ch; text-align: right; }
    input[type="range"] { flex: 1 1 auto; min-width: 0; accent-color: var(--vg-ink); height: 24px; }
    input[type="color"] { width: 48px; height: var(--vg-control-h); padding: 2px; border: var(--vg-border-w, 1px) solid var(--vg-line-strong); border-radius: var(--vg-field-radius, var(--vg-radius)); background: var(--vg-surface); cursor: pointer; }
    .used { font-size: var(--vg-text-xs); color: var(--vg-fg-2); display: flex; align-items: center; gap: var(--vg-s-3); flex-wrap: wrap; }
    .sw { display: inline-block; width: 14px; height: 14px; border-radius: var(--vg-radius-sm); box-shadow: 0 0 0 1px var(--vg-line-strong); }
    .frame { border: var(--vg-border); }
    .right { display: grid; gap: var(--vg-s-4); min-width: 0; }
    .out { position: relative; margin-top: var(--vg-s-7); }
    .out header { display: flex; align-items: center; gap: var(--vg-s-5); flex-wrap: wrap; margin-bottom: var(--vg-s-3); }
    .out header .btn { margin-left: auto; }
    pre {
      margin: 0; padding: var(--vg-s-5); max-height: 340px; overflow: auto; tab-size: 2;
      border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-surface);
      font: var(--vg-text-xs) / 1.6 var(--vg-font-mono); color: var(--vg-fg-2);
    }
    @container (max-width: 760px) { .make { grid-template-columns: minmax(0, 1fr); } }
  `];

  constructor() {
    super();
    this._o = { name: 'My brand', accent: '#e4572e', radius: 10, borderWidth: 1, density: 'regular', font: 'humanist', motion: 'calm' };
    this._presets = {};
  }

  connected() {
    this._onTheme = () => this._push();
    themeListeners.add(this._onTheme);
    loadTokens().then((d) => {
      // A motion preset is the motion of a shipped brand: its hand-written tokens plus its springs.
      for (const b of brands) {
        const head = b.id === DEFAULT_BRAND ? {} : parseBlocks(d.packs[b.id].head, b.id).base;
        const tokens = Object.fromEntries(MOTION_TOKENS.filter((n) => head[n] != null).map((n) => [n, head[n]]));
        this._presets[b.motion.personality.toLowerCase()] = { name: b.motion.personality, from: b.name, tokens, springs: b.id === DEFAULT_BRAND ? {} : b.motion.springs || {} };
      }
      this.requestUpdate();
    }, () => {});
  }
  disconnected() { themeListeners.delete(this._onTheme); this._ro?.disconnect(); }

  get made() {
    const o = this._o;
    const preset = this._presets[o.motion];
    return makeBrand({ id: o.name, accent: o.accent, radius: o.radius, borderWidth: o.borderWidth, density: o.density, font: o.font, motion: preset && Object.keys(preset.tokens).length ? preset : null });
  }

  updated() {
    const frame = this.$('.frame');
    if (frame && !this._ro) {
      this._ro = fit(frame, BOARD_W);
      this.$('iframe').addEventListener('load', () => { post(this.$('iframe'), { vg: 'theme', value: boardTheme }); this._push(); });
    }
    this._push();
  }

  _push() {
    const f = this.$('iframe');
    if (!f) return;
    post(f, { vg: 'theme', value: boardTheme });
    post(f, { vg: 'vars', vars: this.made.vars[boardTheme] });
  }

  render() {
    const o = this._o;
    const made = this.made;
    const ink = Object.fromEntries(boardTheme === 'dark' ? made.dark : made.light)['--vg-ink'];
    const presets = Object.entries(this._presets);
    return html`
      <div class="make">
        <form data-input="onMakerInput" data-submit="onMakerSubmit" novalidate>
          <label><span class="caps">Name</span><input class="field" name="name" value="${o.name}" autocomplete="off" maxlength="32"></label>
          <div class="ctl"><label class="caps" for="mk-accent">Accent colour</label>
            <div class="line"><input type="color" id="mk-accent" name="accent" value="${o.accent}">
              <span class="used">${ink.toLowerCase() === o.accent.toLowerCase()
                ? html`used as picked`
                : html`<i class="sw" style="background:${ink}"></i> adjusted to <span class="mono">${ink}</span> so it reads at 4.5:1`}</span></div></div>
          <div class="ctl"><label class="caps" for="mk-radius">Corner radius</label>
            <div class="line"><input type="range" id="mk-radius" name="radius" min="0" max="24" step="1" value="${o.radius}"><output for="mk-radius" class="mono">${o.radius} px</output></div></div>
          <div class="ctl"><label class="caps" for="mk-border">Border width</label>
            <div class="line"><input type="range" id="mk-border" name="borderWidth" min="1" max="4" step="0.5" value="${o.borderWidth}"><output for="mk-border" class="mono">${o.borderWidth} px</output></div></div>
          <label><span class="caps">Density</span>
            <select class="field" name="density">${Object.entries(DENSITY).map(([k, v]) => html`<option value="${k}" ${k === o.density ? 'selected' : ''}>${v.label}</option>`)}</select></label>
          <label><span class="caps">Type</span>
            <select class="field" name="font">${Object.entries(FONTS).map(([k, v]) => html`<option value="${k}" ${k === o.font ? 'selected' : ''}>${v.label}</option>`)}</select></label>
          <label><span class="caps">Motion</span>
            <select class="field" name="motion">${presets.length
              ? presets.map(([k, v]) => html`<option value="${k}" ${k === o.motion ? 'selected' : ''}>${v.name} (as ${v.from})</option>`)
              : html`<option>Loading…</option>`}</select></label>
          <button class="btn" type="button" data-click="onMakerPlay">${icon('play', 14)} Play motion in the preview</button>
        </form>
        <div class="right">
          <div class="frame" data-keep>
            <iframe src="${boardUrl(DEFAULT_BRAND, { theme: boardTheme, autoplay: '0' })}" title="Preview of your brand" loading="lazy"></iframe>
          </div>
        </div>
      </div>
      <div class="out">
        <header><h3>themes/${made.id}.css</h3><span class="bar hint" style="margin:0">Save it next to the others, add an entry to <code class="mono">brands</code> in brand.js, run <code class="mono">node themes/_sync.mjs</code>.</span>
          <button class="btn btn-sm" type="button" data-click="onMakerCopy">${icon('copy', 14)} Copy</button></header>
        <pre tabindex="0" aria-label="Generated stylesheet"><code>${made.css}</code></pre>
      </div>`;
  }

  onMakerInput(e) {
    const el = e.target;
    if (!el.name) return;
    this._o = { ...this._o, [el.name]: el.type === 'range' ? Number(el.value) : el.value };
    this.requestUpdate();
  }
  onMakerSubmit(e) { e.preventDefault(); }
  onMakerPlay() { post(this.$('iframe'), { vg: 'play' }); }

  async onMakerCopy() {
    const text = this.made.css;
    try {
      await navigator.clipboard.writeText(text);
      announce('Stylesheet copied');
    } catch {
      // No clipboard permission: select the text so Ctrl or Cmd C works.
      const range = document.createRange();
      range.selectNodeContents(this.$('pre'));
      const sel = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      announce('Copy is blocked here. The stylesheet is selected: press Ctrl or Cmd C.');
    }
  }
}
define('th-maker', ThMaker);

// The docs theme button changes the page; boards follow it until the reader picks a mode here.
new MutationObserver(() => setBoardTheme(pageTheme())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
