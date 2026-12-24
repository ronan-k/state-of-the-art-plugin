// Shared by every page of the library site: the top bar, the command palette (⌘K), the page theme,
// live preview frames, code blocks with copy. No dependency, no kit import: previews live in frames.

import { addCommand, standalonePage, MANAGERS } from './code.js';
import { PAGES, findAll } from './find.js';

export { searchParts, htmlSnippet } from './code.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** “1 part”, “2 parts”. */
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/** Bring `item` into view inside its own scrolling `box`, without moving the page (scrollIntoView moves both). */
export function reveal(item, box, pad = 12) {
  if (!item || !box) return;
  const a = item.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  if (a.left < b.left + pad) box.scrollLeft -= b.left + pad - a.left;
  else if (a.right > b.right - pad) box.scrollLeft += a.right - (b.right - pad);
  if (box.scrollHeight > box.clientHeight + 1 && getComputedStyle(box).overflowY !== 'visible') {
    if (a.top < b.top + pad) box.scrollTop -= b.top + pad - a.top;
    else if (a.bottom > b.bottom - pad) box.scrollTop += a.bottom - (b.bottom - pad);
  }
}

let indexPromise;
/** docs/data/index.json: the kit, the libraries, every part. */
export function loadIndex() {
  indexPromise ||= fetch(new URL('data/index.json', import.meta.url)).then((r) => r.json());
  return indexPromise;
}
export const loadPart = (tag) => fetch(new URL(`data/parts/${tag}.json`, import.meta.url)).then((r) => (r.ok ? r.json() : null));
export const loadBlock = (id) => fetch(new URL(`data/blocks/${id}.json`, import.meta.url)).then((r) => (r.ok ? r.json() : null));

/* ---------- theme (the page's; previews follow it unless told otherwise) ---------- */

export function pageTheme() {
  return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
function setPageTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('vg-theme', t); } catch {}
  document.dispatchEvent(new CustomEvent('l-theme', { detail: t }));
}

/* ---------- shell ---------- */

const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 8.5 13.2 25 27 5" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON = {
  sun: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.7M8 12.800v1.700M1.500 8h1.700M12.800 8h1.700M3.400 3.400l1.200 1.200M11.400 11.400l1.200 1.200M3.400 12.600l1.200-1.200M11.400 4.600l1.200-1.200"/></svg>',
  moon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.500 9.800A5.800 5.800 0 0 1 6.200 2.500 5.800 5.800 0 1 0 13.500 9.800z"/></svg>',
  search: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.500"/><path d="m10.500 10.500 3.500 3.500"/></svg>',
};

/** Build the top bar and the palette. `active` is a page id from PAGES (find.js). */
export async function mountShell(active) {
  const index = await loadIndex();
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  const top = document.createElement('header');
  top.className = 'l-top';
  top.innerHTML = `
    <a class="l-skip" href="#main">Skip to content</a>
    <div class="l-wrap l-top-in">
      <a class="l-mark" href="index.html" aria-label="${esc(index.kit.name)}, all parts">${MARK}<span>${esc(index.kit.name.toLowerCase())}</span><small>parts</small></a>
      <nav class="l-nav" aria-label="Sections">
        ${PAGES.filter((p) => p.nav && index.pages.includes(p.page)).map((p) => `<a href="${p.page}.html"${p.id === active ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}
      </nav>
      <button class="l-find" type="button" aria-label="Search parts, blocks and pages" aria-keyshortcuts="${isMac ? 'Meta+K' : 'Control+K'}">${ICON.search}<span>Search ${Object.keys(index.parts).length} parts</span><kbd>${isMac ? '⌘K' : 'Ctrl K'}</kbd></button>
      <button class="l-icon-btn" type="button" data-theme-toggle></button>
    </div>`;
  document.body.prepend(top);
  reveal($('[aria-current]', top), $('.l-nav', top), 0);

  const toggle = $('[data-theme-toggle]', top);
  const paint = () => {
    const dark = pageTheme() === 'dark';
    toggle.innerHTML = dark ? ICON.sun : ICON.moon;
    toggle.setAttribute('aria-label', dark ? 'Switch the page to light' : 'Switch the page to dark');
  };
  toggle.addEventListener('click', () => { setPageTheme(pageTheme() === 'dark' ? 'light' : 'dark'); paint(); });
  paint();

  const pal = buildPalette(index);
  $('.l-find', top).addEventListener('click', () => pal.open());
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open(); }
    else if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') && !document.activeElement?.isContentEditable) { e.preventDefault(); pal.open(); }
  });

  if (!$('.l-foot')) {
    const foot = document.createElement('footer');
    foot.className = 'l-foot';
    const count = (n, one, many, href) => (n ? `<li>${href ? `<a href="${href}">` : ''}<b>${n}</b> ${n === 1 ? one : many}${href ? '</a>' : ''}</li>` : '');
    const has = (page) => index.pages.includes(page);
    foot.innerHTML = `<div class="l-wrap l-foot-in">
      <p class="l-foot-name"><strong>${esc(index.kit.name)}</strong>${index.kit.version ? ` <span>${esc(index.kit.version)}</span>` : ''}<small>Web Components, no dependencies</small></p>
      <ul class="l-foot-n">${count(Object.keys(index.parts).length, 'part', 'parts', 'index.html')}${count(index.blocks.length, 'block', 'blocks', has('blocks') && 'blocks.html')}${count(index.kit.brands.length, 'brand', 'brands', has('themes') && 'themes.html')}${count(index.kit.registryItems, 'registry item', 'registry items', has('start') && 'start.html#react')}</ul>
      <p class="l-foot-links">${has('changelog') ? '<a href="changelog.html">What changed</a>' : ''}${has('start') ? '<a href="start.html#agents">For coding agents</a><a href="llms.txt">llms.txt</a>' : ''}</p>
    </div>`;
    document.body.append(foot);
  }
  return index;
}

/* ---------- search palette ---------- */

function buildPalette(index) {
  const dlg = document.createElement('dialog');
  dlg.className = 'l-pal';
  dlg.setAttribute('aria-label', 'Search parts, blocks and pages');
  dlg.innerHTML = `
    <input type="text" role="combobox" aria-expanded="true" aria-controls="l-pal-list" aria-autocomplete="list" aria-label="Search parts, blocks and pages" placeholder="Search: approve, voice, install…" autocomplete="off" spellcheck="false">
    <div id="l-pal-list" class="l-pal-list" role="listbox" tabindex="-1" aria-label="Results"></div>
    <footer><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></footer>`;
  document.body.append(dlg);
  const input = $('input', dlg);
  const list = $('.l-pal-list', dlg);
  let rows = [];
  let at = 0;
  const mark = (i, follow = true) => {
    at = Math.max(0, Math.min(rows.length - 1, i));
    for (const li of $$('[role="option"]', list)) li.setAttribute('aria-selected', String(Number(li.dataset.i) === at));
    input.setAttribute('aria-activedescendant', rows.length ? `l-pal-${at}` : '');
    if (follow) { if (at === 0) list.scrollTop = 0; else $(`#l-pal-${at}`, list)?.scrollIntoView({ block: 'nearest' }); }
  };
  const paint = () => {
    const groups = findAll(index, input.value);
    rows = groups.flatMap((g) => g.rows);
    let i = -1;
    const row = (r) => { i++; return `<li role="option" id="l-pal-${i}" data-i="${i}" aria-selected="false"><span class="c">${esc(r.code)}</span><span class="n">${esc(r.name)}<small>${esc(r.d)}</small></span><span class="t">${r.tag ? '&lt;' + esc(r.tag) + '&gt;' : ''}</span></li>`; };
    list.innerHTML = groups.map((g) => `<ul role="group" aria-label="${g.label}"><li class="h" role="presentation">${g.label}<span>${g.rows.length}</span></li>${g.rows.map(row).join('')}</ul>`).join('')
      || `<p class="none">Nothing matches “${esc(input.value)}”.</p>`;
    mark(0);
  };
  const go = (i) => {
    if (!rows[i]) return;
    const to = new URL(rows[i].href, location.href);
    const here = to.pathname === location.pathname && to.search === location.search;
    dlg.close();
    location.href = to.href;
    // Another block of the page one is on: Blocks reads its address only as it opens. (Start listens for the change itself.)
    if (here && to.hash && /blocks\.html$/.test(to.pathname)) location.reload();
  };
  input.addEventListener('input', paint);
  input.addEventListener('keydown', (e) => {
    const to = { ArrowDown: at + 1, ArrowUp: at - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); mark(to); }
    else if (e.key === 'Enter') { e.preventDefault(); go(at); }
  });
  list.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) go(Number(li.dataset.i)); });
  list.addEventListener('mousemove', (e) => { const li = e.target.closest('li[data-i]'); if (li && Number(li.dataset.i) !== at) mark(Number(li.dataset.i), false); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  return { open() { if (dlg.open) return; input.value = ''; dlg.showModal(); paint(); input.focus(); } };
}

/* ---------- live preview frames ---------- */

let frameSeq = 0;
const frames = new Map();
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.data?.source !== 'vg-frame') return;
  const f = frames.get(e.data.fid);
  if (!f || e.source !== f.el.contentWindow) return;
  if (e.data.type === 'ready' || e.data.type === 'failed') { f.el.setAttribute('data-ready', ''); f.settled?.(); if (e.data.type === 'ready') f.onReady?.(); }
  if (e.data.type === 'size') f.onSize?.(e.data.height);
  if (e.data.type === 'props') f.onProps?.(e.data);
  if (e.data.type === 'error') { f.el.setAttribute('data-ready', ''); f.settled?.(); f.onError?.(e.data.text); }
});

/** Address of the preview frame for one example. Options: block, ex, brand, theme, rm, fit, scope. */
export function frameUrl(id, o = {}) {
  const q = new URLSearchParams();
  q.set(o.block ? 'block' : 'c', id);
  for (const k of ['ex', 'brand', 'theme', 'fit', 'scope', 'fid']) if (o[k]) q.set(k, o[k]);
  if (o.rm) q.set('rm', '1');
  return new URL(`frame.html?${q}`, import.meta.url).href;
}

/** Where this site serves the kit: the page of "Open alone" has no folder beside it, so it loads the kit from here. */
const SERVED = new URL('..', import.meta.url).href.replace(/\/$/, '');
/** Open the HTML one would copy, running on a page of its own, in a new tab. `html(folder)` writes it; options as standalonePage. */
export function openAlone(html, options) {
  const url = URL.createObjectURL(new Blob([standalonePage(html(SERVED), options)], { type: 'text/html' }));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/* Lazy frames start through one queue: a few at a time (the local server drops connections under a burst),
   the one nearest the viewport first, and a frame that leaves the zone before its turn is dropped, so a fast
   scroll does not leave a backlog of cards nobody is looking at. */
const MAX_LOADING = 4;
const waiting = new Set();
let loading = 0;
function distance(el) {
  if (!el.isConnected || !el.getClientRects().length) return Infinity;
  const r = el.getBoundingClientRect();
  return r.bottom < 0 ? -r.bottom : r.top > innerHeight ? r.top - innerHeight : 0;
}
function pump() {
  while (loading < MAX_LOADING && waiting.size) {
    let best = null;
    let near = Infinity;
    for (const w of waiting) { const d = distance(w.el); if (d < near || !best) { near = d; best = w; } }
    waiting.delete(best);
    best.start();
  }
}

/** An <iframe> for one example. `lazy` waits until it is near the viewport (`margin` says how near). Returns { el, set(options), replay(), send(message) }. */
export function liveFrame(id, options = {}, { lazy = false, margin = '1500px 0px', inert = false, title = 'Live preview', onSize, onError, onReady, onProps } = {}) {
  const fid = 'f' + ++frameSeq;
  const el = document.createElement('iframe');
  el.className = 'l-frame';
  el.title = title;
  if (inert) { el.inert = true; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); }
  let opts = { ...options };
  let loaded = false;
  // A loading frame holds one of the queue's places until it reports, or for a few seconds at most.
  let holding = false;
  let hold = 0;
  const release = () => { clearTimeout(hold); if (holding) { holding = false; loading--; pump(); } };
  // The frame page itself can fail to arrive (its script, its stylesheet). If it says nothing for a while, load it again, twice at most.
  let watch = 0;
  let tries = 0;
  const load = () => {
    loaded = true; el.removeAttribute('data-ready'); el.src = frameUrl(id, { ...opts, fid });
    if (!holding) { holding = true; loading++; }
    clearTimeout(hold);
    hold = setTimeout(release, 4000);
    clearTimeout(watch);
    watch = setTimeout(() => { if (!el.hasAttribute('data-ready') && el.isConnected && tries++ < 2) load(); }, 7000);
  };
  const api = {
    el, onSize, onError, onReady, onProps,
    settled() { clearTimeout(watch); tries = 0; release(); },
    set(next) { opts = { ...opts, ...next }; if (loaded) load(); },
    send(message) { if (loaded) el.contentWindow?.postMessage(message, location.origin); },
    replay() { if (!loaded) return; el.removeAttribute('data-ready'); el.contentWindow?.postMessage({ type: 'vg-replay' }, location.origin); },
  };
  frames.set(fid, api);
  if (lazy && 'IntersectionObserver' in window) {
    const ticket = { el, start: () => { io.disconnect(); load(); } };
    const io = new IntersectionObserver((entries) => {
      const near = entries[entries.length - 1].isIntersecting;
      if (near) waiting.add(ticket); else waiting.delete(ticket);
      pump();
    }, { rootMargin: margin });
    queueMicrotask(() => io.observe(el));
  } else queueMicrotask(load);
  return api;
}

/* ---------- a preview in a card ---------- */

// A card's part is drawn at READ_SCALE or larger (14 px text reads at 11 px): small parts grow to fill the well, large ones shrink to fit it,
// and either way they sit in its middle. Only a part taller than the well keeps its top edge.
// Phone screens are never shrunk to fit: the well is a window onto the device at reading size, placed where the part is (crop.top).
const READ_SCALE = 0.8;
const MAX_SCALE = 1.1;
const PHONE = { w: 410, h: 864, bezel: 10 };
const THUMB = 200; // a well narrower than this is a phone row's thumbnail
/** Place a frame (fit: "card") in its well. `card`: { stage, top, width, zoom, min, whole }, as in docs/data/index.json; `fill`: draw the part as wide as the well. */
export function fitCard(stage, frame, card) {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  if (!W || !H) return;
  const el = frame.el;
  const thumb = W < THUMB;
  const put = (x, y, s) => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${s})`; };
  if (card.stage === 'phone') {
    const fh = PHONE.h + 24;
    const top = 12 + (card.top || 0);
    // A thumbnail looks at the left of the screen, inside the bezel; a wide well shows the device's width with its edges.
    // A well tall enough for the whole device, still legible, shows all of it.
    const s = thumb ? 0.62 : card.fill && H > 560 ? Math.min((H - 20) / PHONE.h, (W - 24) / PHONE.w) : Math.min(1.15, (W - 24) / PHONE.w);
    // Tall enough for the device at full size (frame.js keeps 12 px around it), wide enough that its shadow is not cut.
    const fw = Math.max(PHONE.w + 24, thumb ? 0 : Math.ceil(W / s));
    el.style.width = fw + 'px';
    el.style.height = fh + 'px';
    const y = Math.max(-top * s, H - (fh - 12) * s - 10);
    put(thumb ? -(12 + PHONE.bezel + 4) * s : (W - fw * s) / 2, y, s);
    // Where the well ends, in the frame's own pixels: a page can fade the screen out there (--l-cut). No cut when the device's foot is in view.
    if (y + (fh - 12) * s > H) el.style.setProperty('--l-cut', `${Math.round((H - y) / s)}px`); else el.style.removeProperty('--l-cut');
    stage.setAttribute('data-crop', '');
    return;
  }
  // A thumbnail is a crop too: the part laid out as on a phone, its top left corner at a readable size.
  // A part that changes shape below some width (two panes) asks for that much room (crop.min), at a smaller scale.
  // A part that fills a wide well is drawn at its own size.
  const fill = card.fill && !thumb;
  const base = thumb ? 0.7 : Math.min(fill && W > 600 ? 1 : READ_SCALE, card.min ? W / card.min : 1);
  // A wide well does not stretch the part: past 640 px it keeps its width and is centred. crop.width narrows it, to enlarge a small part.
  const narrow = card.width && card.zoom;
  const lw = narrow ? card.width : thumb ? 340 : Math.min(Math.ceil(W / base), fill ? Infinity : 640);
  const lh = Math.ceil(H / base);
  el.style.width = lw + 'px';
  el.style.height = lh + 'px';
  // Toasts and popups are outside the example's box: the well shows the page as it is, from its top left corner (crop.whole:
  // true for every example of the part, or { id: width } for some, drawn that wide).
  try { const d = el.contentDocument; d.documentElement.scrollTop = 0; d.body.scrollTop = 0; } catch {} // an example that opens with focus inside scrolls its page
  if (card.whole === true) { put(0, 0, base); return; }
  // A window over the page (drawer, dialog, palette) is the page: show all of it, edge to edge.
  try {
    if ([...el.contentDocument.getElementById('stage').children].some((n) => n.shadowRoot?.querySelector('dialog:modal'))) {
      el.style.width = Math.ceil(W / base) + 'px';
      stage.removeAttribute('data-tall');
      put(0, 0, base);
      return;
    }
  } catch {}
  let box = null;
  try {
    const doc = el.contentDocument;
    const root = doc?.getElementById('stage');
    if (root && el.hasAttribute('data-ready')) {
      // An open menu or popover hangs outside its part's box: it counts too.
      for (const n of [...root.children].flatMap((c) => [c, ...(c.shadowRoot?.querySelectorAll(':popover-open') || [])])) {
        const r = n.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        box = box ? { l: Math.min(box.l, r.left), t: Math.min(box.t, r.top), r: Math.max(box.r, r.right), b: Math.max(box.b, r.bottom) } : { l: r.left, t: r.top, r: r.right, b: r.bottom };
      }
    }
  } catch { box = null; }
  if (!box) { el.style.transform = `scale(${base})`; stage.removeAttribute('data-tall'); return; }
  const bw = box.r - box.l;
  const bh = box.b - box.t;
  const tall = bh * base > H + (card.min && fill ? 2 : -8); // a scene that has the well to itself touches its edges
  stage.toggleAttribute('data-tall', tall);
  stage.toggleAttribute('data-wide', thumb && bw * base > W - 10);
  if (thumb) {
    put(8 - box.l * base, tall ? 8 - box.t * base : (H - bh * base) / 2 - box.t * base, base);
    return;
  }
  if (tall) {
    // Keep the top, centre across.
    const s = Math.min(base, (W - 16) / bw);
    put((W - bw * s) / 2 - box.l * s, Math.min(12, 12 - box.t * s), s);
    return;
  }
  const pad = 22;
  const s = Math.max(Math.min(narrow ? card.zoom : MAX_SCALE, (W - 2 * pad) / bw, (H - 2 * pad) / bh), Math.min(base, (W - 8) / bw));
  put((W - bw * s) / 2 - box.l * s, (H - bh * s) / 2 - box.t * s, s);
}

/* ---------- code ---------- */

/** Small highlighter for HTML and TSX: tags, attributes, strings, comments. Output is escaped. */
export function highlight(code) {
  const out = [];
  const re = /(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?<![:"'\w])\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?)([A-Za-z][\w.-]*)|(\s)([a-zA-Z_:@][\w:.-]*)(=)(?=["'{])/g;
  let last = 0;
  for (let m; (m = re.exec(code)); ) {
    out.push(esc(code.slice(last, m.index)));
    if (m[1]) out.push(`<span class="cm">${esc(m[1])}</span>`);
    else if (m[2]) out.push(`<span class="st">${esc(m[2])}</span>`);
    else if (m[3]) out.push(`${esc(m[3])}<span class="tg">${esc(m[4])}</span>`);
    else out.push(`${m[5]}<span class="at">${esc(m[6])}</span>${m[7]}`);
    last = re.lastIndex;
  }
  out.push(esc(code.slice(last)));
  return out.join('');
}

let sayBox;
/** Say something to a screen reader without moving anything on screen. */
export function say(text) {
  if (!sayBox) { sayBox = document.createElement('p'); sayBox.className = 'l-sr'; sayBox.setAttribute('role', 'status'); document.body.append(sayBox); }
  sayBox.textContent = '';
  setTimeout(() => { sayBox.textContent = text; }, 30);
}

export async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
  // The button says so, on screen and by name; a second press while it does only copies again.
  if (!btn || btn.hasAttribute('data-done')) return;
  const was = btn.textContent;
  const name = btn.getAttribute('aria-label');
  btn.textContent = 'Copied'; btn.setAttribute('data-done', ''); btn.removeAttribute('aria-label');
  say('Copied');
  setTimeout(() => { btn.textContent = was; btn.removeAttribute('data-done'); if (name) btn.setAttribute('aria-label', name); }, 1400);
}

/** A code block with a copy button. `fold: n` shows the first n lines of a longer block, with a control to open the rest (copy always takes all of it). */
export function codeBlock(code, label = 'Copy', { fold = 0 } = {}) {
  const box = document.createElement('div');
  box.className = 'l-code';
  box.innerHTML = `<pre tabindex="0" role="group" aria-label="Code"><code>${highlight(code)}</code></pre><button class="l-copy" type="button">${esc(label)}</button>`;
  $('button', box).addEventListener('click', (e) => copyText(code, e.currentTarget));
  const lines = code.split('\n').length;
  if (fold && lines > fold + 3) {
    box.style.setProperty('--l-fold', fold);
    box.setAttribute('data-folded', '');
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'l-fold';
    more.setAttribute('aria-expanded', 'false');
    more.textContent = `Show all ${lines} lines`;
    more.addEventListener('click', () => {
      const open = box.toggleAttribute('data-folded') === false;
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Show less' : `Show all ${lines} lines`;
      if (!open && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'center' });
    });
    box.append(more);
  }
  return box;
}

/** One shell line with a copy button. `mark` is a piece of it to underline (a placeholder to replace). */
export function commandLine(cmd, { mark = '' } = {}) {
  const box = document.createElement('div');
  box.className = 'l-line';
  box.innerHTML = `<span class="p" aria-hidden="true">$</span><code tabindex="0" role="group" aria-label="Command">${mark ? esc(cmd).replace(esc(mark), `<mark>${esc(mark)}</mark>`) : esc(cmd)}</code><button class="l-copy" type="button">Copy</button>`;
  $('button', box).addEventListener('click', (e) => copyText(cmd, e.currentTarget));
  return box;
}

/* ---------- the registry: one address, from docs/data (docs/site.config.json or registry/build.mjs) ---------- */

/** The host in the registry's address, when that address is only a placeholder; '' once it is real. */
export const placeholderHost = (index) => (index.kit.registryIsPlaceholder && index.kit.registryBase ? new URL(index.kit.registryBase).host : '');

let manager = 'npm';
try { const m = localStorage.getItem('l-pm'); if (MANAGERS.includes(m)) manager = m; } catch {}
let lineSeq = 0;

/** The shadcn line for one registry item (or several), under a tab per package manager. The choice holds for every such block and is remembered. */
export function registryLine(index, items) {
  const id = `l-pm-${++lineSeq}`;
  const box = document.createElement('div');
  box.className = 'l-pm';
  box.innerHTML = `<div class="l-pm-tabs" role="tablist" aria-label="Package manager">${MANAGERS.map((m) => `<button type="button" role="tab" id="${id}-${m}" data-pm="${m}" aria-controls="${id}">${m}</button>`).join('')}</div><div class="l-pm-lines" role="tabpanel" id="${id}"></div>`;
  const tabs = $$('[data-pm]', box);
  const paint = () => {
    for (const t of tabs) { const on = t.dataset.pm === manager; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }
    const panel = $('.l-pm-lines', box);
    panel.setAttribute('aria-labelledby', `${id}-${manager}`);
    panel.replaceChildren(...[items].flat().map((item) => commandLine(addCommand(manager, `${index.kit.registryBase}/${item}.json`), { mark: placeholderHost(index) })));
  };
  const choose = (m) => {
    manager = m;
    try { localStorage.setItem('l-pm', m); } catch {}
    document.dispatchEvent(new CustomEvent('l-pm'));
  };
  box.addEventListener('click', (e) => { const t = e.target.closest('[data-pm]'); if (t) choose(t.dataset.pm); });
  $('.l-pm-tabs', box).addEventListener('keydown', (e) => {
    const at = tabs.indexOf(document.activeElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined || at < 0) return;
    e.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length];
    choose(next.dataset.pm);
    next.focus();
  });
  document.addEventListener('l-pm', paint);
  paint();
  return box;
}

/** What to say under such a line (HTML), or '' once the address is real. */
export function registryNote(index) {
  const host = placeholderHost(index);
  return host ? `<b class="l-swap">${esc(host)} is a placeholder.</b> Replace it with the address where you serve <code>registry/</code>: <a href="start.html#react">how to serve it</a>.` : '';
}
