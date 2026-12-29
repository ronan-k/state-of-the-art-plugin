// The preview bench of the part page, as a function: a toolbar (view, brand, light/dark, replay,
// options for width and reduced motion), a live frame, the code beside or behind it. Used by Blocks, Motion and Start. Styles: c.css + pages.css.
import { liveFrame, openAlone, pageTheme, codeBlock, esc, $, $$ } from './lib.js';

const ICON = {
  desktop: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="8.5" rx="1.2"/><path d="M5.5 13.5h5M8 11v2.5"/></svg>',
  tablet: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><rect x="3" y="1.5" width="10" height="13" rx="1.5"/><path d="M7.2 12.2h1.6"/></svg>',
  phone: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><rect x="4.5" y="1.5" width="7" height="13" rx="1.6"/><path d="M7.3 12.3h1.4"/></svg>',
  replay: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8a5.500 5.500 0 1 0 1.700-4"/><path d="M2.300 2.300v2.900h2.900"/></svg>',
  open: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.500 2.500h4v4M13.500 2.500 7.500 8.500M11.500 9.500v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3"/></svg>',
};
const WIDTHS = { desktop: { w: 0, label: 'Desktop' }, tablet: { w: 768, label: 'Tablet' }, phone: { w: 390, label: 'Phone' } };

/**
 * Build a bench inside `el`.
 *   options: { index, code: true, widths: true, rm: true, split: false, minHeight, onChange(state, item) }
 *   item:    { id, block, ex, title, note, stage, height, brand, theme, parts,
 *             html(state, folder): the HTML to copy, for a kit in `folder`; alone(state, folder): what "Open alone" runs, when it is not that,
 *             react: text, or a function of the state }
 * Returns { show(item, keep), state, replay() }.
 */
export function bench(el, { index, code = true, widths = true, rm = true, split = false, label = 'Live preview', onChange } = {}) {
  const brands = index.kit.brands;
  const state = { view: 'preview', kind: 'html', brand: '', theme: '', vp: 'desktop', rm: false };
  let item = null;
  let frame = null;

  el.classList.add('c-bench', 'b-bench');
  if (split) el.dataset.split = '';
  el.innerHTML = `
    <div class="c-bar">
      ${code ? `<div class="c-seg" role="group" aria-label="View"><button type="button" data-view="preview">Preview</button><button type="button" data-view="html">HTML</button><button type="button" data-view="react">React</button></div>` : ''}
      <div class="c-brands push" role="radiogroup" aria-label="Brand worn by the preview">
        ${brands.map((b) => `<button type="button" role="radio" data-brand="${b.id === index.kit.defaultBrand ? '' : b.id}" title="${esc(b.name)}" aria-label="${esc(b.name)}" style="--a:${b.swatches[0] || '#fff'};--b:${b.swatches[1] || '#000'}"><i></i></button>`).join('')}
      </div>
      <div class="c-seg" role="group" aria-label="Preview theme"><button type="button" data-theme="light">Light</button><button type="button" data-theme="dark">Dark</button></div>
      <button class="c-btn" type="button" data-replay aria-label="Replay">${ICON.replay}<span>Replay</span></button>
      <div class="c-optwrap">
        <button class="c-btn c-opt" type="button" data-options aria-expanded="false" aria-controls="${el.id}-more">Options</button>
        <div class="c-more" id="${el.id}-more" role="group" aria-label="Preview options">
          ${widths ? `<div class="c-more-row b-widths" data-width-row><span class="c-more-h" aria-hidden="true">Width</span><div class="c-seg" role="group" aria-label="Preview width">${Object.entries(WIDTHS).map(([k, v]) => `<button type="button" data-vp="${k}" aria-label="${v.label}${v.w ? `, ${v.w} px` : ''}" title="${v.label}">${ICON[k]}</button>`).join('')}</div></div>` : ''}
          ${rm ? '<button class="c-btn" type="button" data-rm aria-pressed="false">Reduced motion</button>' : ''}
          <button class="c-btn" type="button" data-alone title="The HTML you would copy, running on a page of its own (new tab)">Open alone${ICON.open}</button>
        </div>
      </div>
    </div>
    <div class="b-body">
      <div class="c-stage" role="group" aria-label="${esc(label)}"><div class="c-sheet"></div><span class="c-vp" aria-hidden="true"></span></div>
      <div class="c-codepane"></div>
    </div>
    <p class="c-err" hidden role="status"></p>
    <div class="c-note b-note"></div>`;

  const sheet = $('.c-sheet', el);
  const pane = $('.c-codepane', el);
  const err = $('.c-err', el);
  const theme = () => state.theme || pageTheme();
  const isWide = () => split && el.clientWidth >= 940;
  const opts = () => ({ block: item.block, ex: item.ex, brand: state.brand, theme: theme(), rm: state.rm, scope: item.stage === 'phone' ? 'phone' : '' });

  function mount() {
    err.hidden = true;
    frame = liveFrame(item.id, opts(), {
      title: `${item.title}, live preview`,
      onSize: (h) => { if (!item.height) frame.el.style.height = Math.max(160, Math.min(h, 1100)) + 'px'; },
      onError: (text) => { err.hidden = false; err.textContent = text; },
      onReady: () => roundSheet(),
    });
    frame.el.style.height = (item.height || 420) + 'px';
    sheet.replaceChildren(frame.el);
  }

  /** An example that fills the frame and has round corners of its own (the kinetic scene): the sheet takes the same corners, or the page behind shows at the four of them. */
  let corner = 0;
  function roundSheet() {
    cancelAnimationFrame(corner);
    corner = requestAnimationFrame(() => {
      const first = item?.stage === 'flush' && frame?.el.contentDocument?.querySelector('#stage > *');
      const box = first && (first.shadowRoot?.querySelector('[part="stage"]') || first);
      const r = box ? parseFloat(frame.el.contentWindow.getComputedStyle(box).borderTopLeftRadius) || 0 : 0;
      const scale = frame ? frame.el.getBoundingClientRect().width / (frame.el.offsetWidth || 1) : 1;
      sheet.style.borderRadius = r ? `${(r * scale).toFixed(1)}px` : '';
    });
  }
  new ResizeObserver(roundSheet).observe(sheet);

  function paint({ reload = false } = {}) {
    if (!item) return;
    const wide = isWide();
    el.toggleAttribute('data-wide', wide);
    const showCode = code && (wide || state.view === 'code');
    const kind = state.kind === 'react' && item.react ? 'react' : 'html';
    for (const b of $$('[data-view]', el)) {
      const v = b.dataset.view;
      b.hidden = (v === 'preview' && wide) || (v === 'react' && !item.react);
      b.setAttribute('aria-pressed', String(v === 'preview' ? !showCode : showCode && v === kind));
    }
    for (const b of $$('[data-brand]', el)) b.setAttribute('aria-checked', String(b.dataset.brand === state.brand));
    for (const b of $$('[data-theme]', el)) b.setAttribute('aria-pressed', String(b.dataset.theme === theme()));
    for (const b of $$('[data-vp]', el)) b.setAttribute('aria-pressed', String(b.dataset.vp === state.vp));
    const w = $('.b-widths', el);
    if (w) w.hidden = item.stage === 'phone';
    $('[data-rm]', el)?.setAttribute('aria-pressed', String(state.rm));
    const px = item.stage === 'phone' ? 0 : WIDTHS[state.vp].w;
    sheet.style.width = px ? px + 'px' : '';
    sheet.dataset.theme = theme();
    $('.c-vp', el).textContent = px ? `${px} px` : '';
    $('.c-stage', el).hidden = !wide && showCode;
    pane.hidden = !showCode;
    if (showCode) pane.replaceChildren(codeBlock(kind === 'react' ? (typeof item.react === 'function' ? item.react(state) : item.react) : item.html({ ...state, theme: theme() })));
    $('.b-note', el).innerHTML = `<p><b>${esc(item.title)}</b>${esc(item.note || '')}</p>${item.parts?.length ? `<p class="b-parts"><span class="l-label">Built from</span>${item.parts.map((t) => `<a href="c.html?c=${t}">${esc(index.parts[t]?.name || t)}</a>`).join('')}</p>` : ''}`;
    if (reload) { err.hidden = true; frame.set(opts()); }
    onChange?.(state, item);
  }

  // Options, as on the part pages: closes on Escape (focus back on its button), on a click elsewhere, or when focus leaves.
  const bar = $('.c-bar', el);
  const optWrap = $('.c-optwrap', el);
  const optBtn = $('[data-options]', el);
  const phone = matchMedia('(max-width: 600px)');
  const setMenu = (open, focus = false) => {
    optBtn.setAttribute('aria-expanded', String(open));
    bar.toggleAttribute('data-open', open);
    if (focus) optBtn.focus();
  };
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.hasAttribute('data-open')) { e.preventDefault(); setMenu(false, true); } });
  document.addEventListener('pointerdown', (e) => { if (!phone.matches && bar.hasAttribute('data-open') && !optWrap.contains(e.target)) setMenu(false); });
  optWrap.addEventListener('focusout', (e) => { if (!phone.matches && e.relatedTarget && !optWrap.contains(e.relatedTarget)) setMenu(false); });

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !item) return;
    if ('options' in b.dataset) { setMenu(b.getAttribute('aria-expanded') !== 'true'); return; }
    if (b.dataset.view) { state.view = b.dataset.view === 'preview' ? 'preview' : 'code'; if (b.dataset.view !== 'preview') state.kind = b.dataset.view; paint(); }
    else if ('brand' in b.dataset) { state.brand = b.dataset.brand; paint({ reload: true }); }
    else if (b.dataset.theme) { state.theme = b.dataset.theme; paint({ reload: true }); }
    else if (b.dataset.vp) { state.vp = b.dataset.vp; paint(); }
    else if ('rm' in b.dataset) { state.rm = !state.rm; paint({ reload: true }); }
    else if ('alone' in b.dataset) openAlone((folder) => (item.alone || item.html)({ ...state, theme: theme() }, folder), {
      title: item.title, flush: item.block || item.stage === 'flush',
      // A whole screen puts its brand on its own page (setBrand) and theme on <html>: the page colour follows by itself.
      wear: item.block && item.stage !== 'phone' ? null : { brand: state.brand, theme: theme(), defaultBrand: index.kit.defaultBrand },
    });
    else if ('replay' in b.dataset) { err.hidden = true; frame.replay(); }
  });
  $('.c-brands', el).addEventListener('keydown', (e) => {
    const items = $$('button', e.currentTarget);
    const at = items.indexOf(document.activeElement);
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d || at < 0) return;
    e.preventDefault();
    const next = items[(at + d + items.length) % items.length];
    next.focus();
    next.click();
  });
  document.addEventListener('l-theme', () => { if (item && !state.theme) paint({ reload: true }); });
  if (split) new ResizeObserver(() => { if (item && isWide() !== el.hasAttribute('data-wide')) paint(); }).observe(el);

  return {
    state,
    /** Show an item. Its own brand and theme become the bench's, unless `keep` says to hold the current ones. */
    show(next, { keep = false } = {}) {
      item = next;
      if (!keep) { state.brand = next.brand && next.brand !== index.kit.defaultBrand ? next.brand : ''; state.theme = next.theme || ''; }
      mount();
      paint();
    },
    set(patch) { Object.assign(state, patch); paint({ reload: true }); },
    replay() { frame?.replay(); },
  };
}
