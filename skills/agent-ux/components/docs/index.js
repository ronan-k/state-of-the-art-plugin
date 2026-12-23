// Home: every part as a live card, grouped by library, with library chips and a text filter.
import { mountShell, searchParts, liveFrame, loadPart, pageTheme, codeBlock, registryLine, registryNote, htmlSnippet, copyText, plural, reveal, esc, $, fitCard } from './lib.js';
import { newParts } from './find.js';

const index = await mountShell('parts');
const total = Object.keys(index.parts).length;
const gallery = $('#gallery');
const state = { lib: new URLSearchParams(location.search).get('lib') || '', q: new URLSearchParams(location.search).get('q') || '' };

$('#h-num').textContent = total;
$('#h-kicker').textContent = `Parts catalogue · ${index.libs.length} libraries · Web Components and React`;
document.title = `${index.kit.name}: ${total} parts for agents that act`;

const live = [];
const fresh = newParts(index);
const flagships = Object.values(index.parts).filter((p) => p.flagship).length;

/* ---------- the hero's running part ---------- */

const ICON = {
  pause: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4" y="3" width="3" height="10" rx="0.800"/><rect x="9" y="3" width="3" height="10" rx="0.800"/></svg>',
  play: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.200v9.600a.6.6 0 0 0 .92.500l7.300-4.800a.6.6 0 0 0 0-1L5.920 2.700A.6.6 0 0 0 5 3.200z"/></svg>',
};

// The signature piece, playing in the first screen. It is a whole scene (sentence left, phone right), drawn at
// HERO_W and scaled to its column, so every flight can be followed at any width.
const HERO_W = 880;
const HERO_BRAND = 'bonk';
const hero = index.parts['vg-kinetic-scene']?.card ? index.parts['vg-kinetic-scene'] : Object.values(index.parts).find((p) => p.flagship && p.card);
if (hero) {
  const well = $('#h-live-well');
  let height = 0;
  let scene = null;
  const frame = liveFrame(hero.tag, { ex: hero.card.ex, fit: 'card', brand: HERO_BRAND, theme: pageTheme() }, {
    title: `${hero.name}, live example`,
    onSize: (h) => { height = h; size(); },
    onReady: () => wire(),
  });
  well.prepend(frame.el);
  const size = () => {
    const scale = well.clientWidth / HERO_W;
    frame.el.style.width = HERO_W + 'px';
    frame.el.style.transform = `scale(${scale})`;
    if (height) { frame.el.style.height = height + 'px'; well.style.height = Math.ceil(height * scale) + 'px'; }
    // The scene has corners of its own (they differ per brand): the well takes the same ones, or its page colour shows outside them.
    const box = scene?.shadowRoot?.querySelector('.stage');
    if (box) well.style.borderRadius = parseFloat(frame.el.contentWindow.getComputedStyle(box).borderTopLeftRadius) * scale + 1 + 'px';
  };
  new ResizeObserver(size).observe(well);
  $('#h-live-code').textContent = `${hero.code} ${hero.name}`;
  $('#h-live-link').href = `c.html?c=${hero.tag}&brand=${HERO_BRAND}`;
  $('#h-live-link').setAttribute('aria-label', `Open the part: ${hero.name}`);
  $('#h-live').hidden = false;
  live.push(frame);

  // The scene is drawn smaller than it is made, and its own Pause with it: too small to press. Its buttons give way to these,
  // at full size in the caption. Under reduced motion the scene stands finished and still: nothing plays, so nothing to pause.
  const controls = $('#h-live-controls');
  const toggle = $('[data-hero="toggle"]', controls);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let watch = null;
  const paint = () => {
    const paused = Boolean(scene?.paused);
    controls.hidden = still.matches || !scene?.onToggle;
    toggle.innerHTML = `${paused ? ICON.play : ICON.pause}${paused ? 'Play' : 'Pause'}`;
    $('#h-live-state').textContent = still.matches ? 'still, motion reduced' : paused ? 'paused' : 'running';
  };
  function wire() {
    watch?.disconnect();
    const win = frame.el.contentWindow;
    scene = frame.el.contentDocument.querySelector(hero.tag);
    if (scene?.onToggle) {
      const sheet = new win.CSSStyleSheet();
      sheet.replaceSync('.controls { display: none !important; }');
      frame.el.tabIndex = -1; // nothing left to press in there: Tab goes to the controls in the caption
      scene.shadowRoot.adoptedStyleSheets = [...scene.shadowRoot.adoptedStyleSheets, sheet];
      watch = new MutationObserver(paint);
      watch.observe(scene, { attributes: true, attributeFilter: ['paused'] });
    }
    size();
    paint();
  }
  controls.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && scene) { if (b === toggle) scene.onToggle(); else scene.onReplay(); }
  });
  still.addEventListener('change', () => { paint(); frame.replay(); });

  // The two ways to have it, one at a time: the folder first, because it works as pasted.
  const folder = index.kit.folder;
  const box = $('#h-install');
  const tabs = document.createElement('div');
  tabs.className = 'h-ways';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Two ways to install');
  box.append(tabs);
  const way = (title, note, node) => {
    const n = tabs.children.length;
    const d = document.createElement('div');
    d.id = `h-way-${n}`;
    d.setAttribute('role', 'tabpanel');
    d.setAttribute('aria-labelledby', `h-tab-${n}`);
    d.hidden = n > 0;
    d.innerHTML = `<p class="h-way">${note}</p>`;
    d.append(node);
    box.append(d);
    tabs.insertAdjacentHTML('beforeend', `<button type="button" role="tab" id="h-tab-${n}" aria-controls="${d.id}" aria-selected="${!n}" tabindex="${n ? -1 : 0}">${title}</button>`);
    return d;
  };
  const pickWay = (b) => { for (const t of tabs.children) { const on = t === b; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; } };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickWay(b); });
  tabs.addEventListener('keydown', (e) => {
    const all = [...tabs.children];
    const to = { ArrowRight: all.indexOf(document.activeElement) + 1, ArrowLeft: all.indexOf(document.activeElement) - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const b = all[(to + all.length) % all.length];
    pickWay(b);
    b.focus();
  });
  const file = `${hero.lib}/index.js`;
  way('Any page', `Copy the kit’s folder next to it as <code>${esc(folder)}/</code> and import one file.`, codeBlock(`<link rel="stylesheet" href="${folder}/tokens/tokens.css">\n<link rel="stylesheet" href="${folder}/themes/scoped.css">\n<script type="module" src="${folder}/${file}"></script>\n<${hero.tag} brand="${HERO_BRAND}"></${hero.tag}>`));
  if (hero.registry && index.kit.registryBase) {
    const d = way('React', 'One line with the shadcn CLI.', registryLine(index, hero.registry));
    const note = registryNote(index);
    if (note) { const p = document.createElement('p'); p.className = 'h-swapnote'; p.innerHTML = note; d.append(p); }
  }
}

/* ---------- cards ---------- */

// The flagships wear the brands, so colour marks them on shelves that otherwise keep the kit's own look. In page order, neighbours
// contrast on the full page and two across on the flagships' own shelf. A flagship without a line here stays in the default brand.
const WORN = {
  'vg-approval': 'wobble', 'vg-plan': 'overprint', 'vg-receipt': 'orvelle', 'vg-steps': 'segfault', 'vg-timeline': 'atlas',
  'vg-agent-fill': 'bonk', 'vg-did-for-you': 'fern', 'vg-permission-ask': 'wobble', 'vg-voice-mode': 'segfault', 'vg-kinetic-scene': 'overprint',
};
// The brands known by their dark side (their swatch in themes/brand.js) show it on a light page too; on a dark page every card is dark.
const NIGHT = new Set(['segfault', 'lapcount']);
const themeOf = (brand) => (NIGHT.has(brand) ? 'dark' : pageTheme());

function card(p) {
  const brand = (p.flagship && WORN[p.tag]) || '';
  const brandName = brand && index.kit.brands.find((b) => b.id === brand)?.name;
  const href = `c.html?c=${p.tag}${brand ? `&brand=${brand}` : ''}${NIGHT.has(brand) ? '&theme=dark' : ''}`;
  // A flagship fills its well; the kinetic scene also needs the width that puts its phone beside the sentence,
  // and voice mode is seen from its orb down to the words heard.
  const fit = p.card && { ...p.card, fill: Boolean(p.flagship), ...(p.tag === 'vg-kinetic-scene' ? { min: HERO_W } : p.tag === 'vg-voice-mode' ? { top: 120 } : {}) };
  // The card is a box, not a link: its name is the link and covers the whole card (::after), and Copy sits above that.
  const a = document.createElement('article');
  a.className = 'h-card' + (p.flagship ? ' h-flag' : '');
  a.dataset.tag = p.tag;
  a.innerHTML = `<div class="h-stage"></div><div class="h-cap"><strong><a href="${href}">${esc(p.name)}</a></strong><span class="c">${fresh.has(p.tag) ? '<b class="new">New</b>' : ''}${p.flagship ? '<b>Flagship</b>' : ''}${esc(p.code)}</span><p>${esc(p.d)}</p><div class="h-foot"><code>&lt;${esc(p.tag)}&gt;</code>${brandName ? `<span class="h-worn">in ${esc(brandName)}</span>` : ''}${p.card ? `<button class="h-copy" type="button" aria-label="Copy HTML: ${esc(p.name)}">Copy HTML</button>` : ''}</div></div>`;
  const stage = $('.h-stage', a);
  if (!p.card) {
    stage.innerHTML = '<span class="soon">example on its way</span>';
    return a;
  }
  // The snippet is the example the card shows; its data is fetched on the way to the button, so the press copies at once.
  const copy = $('.h-copy', a);
  let data = null;
  const warm = () => { data ||= loadPart(p.tag).catch(() => null); return data; };
  copy.addEventListener('pointerenter', warm);
  copy.addEventListener('focus', warm);
  copy.addEventListener('click', async () => {
    const full = await warm();
    if (!full) { data = null; copy.textContent = 'Not copied'; setTimeout(() => { copy.textContent = 'Copy HTML'; }, 1600); return; }
    copyText(htmlSnippet(full, full.examples.find((e) => e.id === p.card.ex) || full.examples[0], undefined, brand ? { wear: { brand, theme: themeOf(brand), defaultBrand: index.kit.defaultBrand } } : undefined), copy);
  });
  // About two rows ahead of the reader (lib.js queues the loads, nearest first, a few at a time).
  let settle = 0;
  const refit = () => { clearTimeout(settle); settle = setTimeout(() => fitCard(stage, frame, fit), 250); };
  const frame = liveFrame(p.tag, { fit: 'card', brand, theme: themeOf(brand), scope: p.card.stage === 'phone' && !brand ? 'phone' : '' }, {
    lazy: true, margin: '1500px 0px', inert: true, title: `${p.name}, live`,
    onReady: () => { wearPage(); fitCard(stage, frame, fit); refit(); },
    onSize: (h) => { if (p.tag === 'vg-kinetic-scene') { sceneH = h; tallAsScene(); } refit(); },
  });
  // The kinetic scene is one composition: its well is as tall as the scene, whatever the width, so nothing of it is cut.
  let sceneH = 0;
  const tallAsScene = () => { if (sceneH) stage.style.height = Math.ceil(sceneH * Math.min(1, stage.clientWidth / HERO_W)) + 'px'; };
  // The well takes the page colour of the brand inside, so the card reads as one object.
  const wearPage = () => {
    if (brand) stage.style.background = frame.el.contentWindow.getComputedStyle(frame.el.contentDocument.body).backgroundColor;
  };
  // Until the frame has drawn: the part's number and the outline of a part, never an empty box.
  const ph = document.createElement('div');
  ph.className = 'h-ph';
  ph.setAttribute('aria-hidden', 'true');
  ph.innerHTML = `<span class="k">${esc(p.code)}</span><i></i><i></i><i></i><span class="t">&lt;${esc(p.tag)}&gt;</span>`;
  stage.append(frame.el, ph);
  live.push(brand ? { set: () => frame.set({ theme: themeOf(brand) }) } : frame);
  new ResizeObserver(() => { tallAsScene(); fitCard(stage, frame, fit); }).observe(stage);
  let last = 0;
  a.addEventListener('mouseenter', () => { if (Date.now() - last > 2500) { last = Date.now(); frame.replay(); } });
  return a;
}

// The first route for someone new: the flagships alone, as one shelf (index.html drops the library frames around them).
const intro = document.createElement('header');
intro.className = 'h-first';
intro.innerHTML = `<h2>${flagships} to start with</h2><p>The parts the others are built around: what the agent plans, what it asks, what it did, and how to take it back.</p>`;
gallery.append(intro);

const sections = index.libs.map((l, i, all) => {
  const s = document.createElement('section');
  s.className = 'h-lib';
  s.id = `lib-${l.id}`;
  s.innerHTML = `<header class="h-lib-head"><span class="h-plate" aria-hidden="true">${l.code}</span><h2 tabindex="-1">${esc(l.name)}</h2><p>${esc(l.blurb)}</p><span class="l-label" data-n></span></header><div class="h-grid"></div>`;
  const cards = Object.fromEntries(l.parts.map((t) => [t, card(index.parts[t])]));
  // The last row rarely ends on the right edge: the way on to the next library takes the cells that are left.
  const next = all[i + 1];
  const tail = document.createElement('a');
  tail.className = 'h-tail';
  tail.href = next ? `#lib-${next.id}` : 'blocks.html';
  const names = next ? next.parts.map((t) => index.parts[t].name) : index.blocks.map((b) => b.title);
  tail.innerHTML = `<ul aria-hidden="true">${names.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` + (next
    ? `<span class="l-label">Next library</span><strong><span class="c">${next.code}</span>${esc(next.name)}</strong><small>${plural(next.parts.length, 'part')}</small>`
    : `<span class="l-label">Then</span><strong>Blocks</strong><small>whole screens built from these parts</small>`);
  const grid = $('.h-grid', s);
  grid.append(...Object.values(cards), tail);
  gallery.append(s);
  const fit = () => {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    // A flagship that ends a shelf and has no room left on its row would leave a hole there: the card before it goes after it.
    const seen = Object.values(cards).filter((c) => !c.hidden);
    for (const c of Object.values(cards)) c.style.order = '';
    const last = seen.at(-1);
    if (cols === 3 && seen.length > 1 && last.classList.contains('h-flag') && !seen.at(-2).classList.contains('h-flag')
      && seen.slice(0, -1).reduce((n, c) => n + (c.classList.contains('h-flag') ? 2 : 1), 0) % 3 === 2) seen.at(-2).style.order = 1;
    tail.style.order = 2;
    const cells = Object.values(cards).reduce((n, c) => n + (c.hidden ? 0 : c.classList.contains('h-flag') && cols > 1 ? 2 : 1), 0);
    const left = cols > 1 && cells % cols ? cols - (cells % cols) : 0;
    tail.hidden = !left || !cells;
    tail.style.gridColumn = left ? `span ${left}` : '';
  };
  new ResizeObserver(fit).observe(grid);
  return { lib: l, el: s, cards, fit };
});
const none = document.createElement('div');
none.className = 'h-none';
none.hidden = true;
gallery.append(none);

/* ---------- filter ---------- */

const chips = $('#h-chips');
chips.innerHTML = `<button type="button" data-lib="">All<span>${total}</span></button><button type="button" data-lib="flagships">Flagships<span>${flagships}</span></button>` + index.libs.map((l) => `<button type="button" data-lib="${l.id}">${esc(l.name)}<span>${l.parts.length}</span></button>`).join('');
const input = $('#h-q');
const count = $('#h-count');
input.value = state.q;

function apply() {
  const match = new Set(searchParts(index, state.q).map((p) => p.tag));
  let shown = 0;
  for (const s of sections) {
    let n = 0;
    for (const [tag, el] of Object.entries(s.cards)) {
      const on = (!state.lib || state.lib === s.lib.id || (state.lib === 'flagships' && index.parts[tag].flagship)) && match.has(tag);
      el.hidden = !on;
      if (on) n++;
    }
    s.el.hidden = n === 0;
    $('[data-n]', s.el).textContent = n === s.lib.parts.length ? plural(n, 'part') : `${n} of ${s.lib.parts.length}`;
    shown += n;
    s.fit();
  }
  // While a query is typed the chips count matches, and the library headers shrink to a line.
  const filtering = Boolean(state.q.trim());
  gallery.toggleAttribute('data-filtering', filtering);
  gallery.toggleAttribute('data-flagships', state.lib === 'flagships' && shown > 0);
  for (const b of chips.children) {
    const { lib } = b.dataset;
    const own = Object.values(index.parts).filter((p) => !lib || (lib === 'flagships' ? p.flagship : p.lib === lib));
    const k = own.filter((p) => match.has(p.tag)).length;
    b.setAttribute('aria-pressed', String(b.dataset.lib === state.lib));
    $('span', b).textContent = filtering ? k : own.length;
    b.toggleAttribute('data-empty', filtering && !k);
  }
  count.textContent = filtering ? `${shown} of ${total}` : '';
  count.hidden = !filtering;
  chips.toggleAttribute('data-counts', filtering);
  none.hidden = shown > 0;
  if (!shown) {
    none.innerHTML = `<h2>No part matches “${esc(state.q)}”.</h2><p>Try a tag (vg-plan), a word (receipt, voice, undo) or a part number (AG 07).</p><button type="button">Clear the filter</button>`;
    $('button', none).addEventListener('click', () => { state.q = ''; state.lib = ''; input.value = ''; apply(); input.focus(); });
  }
  const q = new URLSearchParams();
  if (state.lib) q.set('lib', state.lib);
  if (state.q) q.set('q', state.q);
  history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash);
}
chips.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.lib = b.dataset.lib;
  apply();
  reveal(b, chips, 40);
  // The answer is under the bar: bring it there, from the top of the page as from the middle of the gallery.
  scrollTo({ top: gallery.getBoundingClientRect().top + scrollY - $('.h-filter').offsetHeight - 56, behavior: scrollY < innerHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
});

// The gallery is long: a menu of its libraries, always in the bar. It moves the page and leaves nothing selected.
const jump = $('#h-jump');
jump.innerHTML = `<option value="" selected disabled hidden>Jump to a library</option>${index.libs.map((l) => `<option value="${l.id}">${esc(l.name)} (${plural(l.parts.length, 'part')})</option>`).join('')}<option value="top">Top of the page</option>`;
jump.addEventListener('change', () => {
  const to = jump.value;
  jump.value = '';
  if (to === 'top') { scrollTo({ top: 0 }); return; }
  // The library asked for has to be on the page, whole.
  if (state.lib || state.q) { state.lib = ''; state.q = ''; input.value = ''; apply(); }
  history.replaceState(null, '', `${location.pathname}#lib-${to}`);
  const head = $(`#lib-${to} .h-lib-head`);
  head.scrollIntoView({ block: 'start' });
  $('h2', head).focus({ preventScroll: true });
});

input.addEventListener('input', () => { state.q = input.value; apply(); });

// Phone: the text filter is a button until asked for. Open, it has the bar; empty and left, it folds back.
const bar = $('.h-filter');
const qbtn = $('#h-qbtn');
const folds = matchMedia('(max-width: 700px)');
const openQuery = (on, focus = on) => {
  bar.toggleAttribute('data-q-open', on);
  qbtn.setAttribute('aria-expanded', String(on));
  qbtn.setAttribute('aria-label', on ? 'Close the filter' : 'Filter parts by name');
  qbtn.toggleAttribute('data-on', on);
  if (focus) input.focus();
  if (!on) moreCue();
};
qbtn.addEventListener('click', () => {
  const on = !bar.hasAttribute('data-q-open');
  if (!on && input.value) { input.value = ''; state.q = ''; apply(); }
  openQuery(on);
  if (!on) qbtn.focus();
});
input.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && folds.matches) { e.preventDefault(); input.value = ''; state.q = ''; apply(); openQuery(false); qbtn.focus(); }
});
let pressing = false;
qbtn.addEventListener('pointerdown', () => { pressing = true; setTimeout(() => { pressing = false; }, 400); });
input.addEventListener('blur', () => { if (folds.matches && !input.value && !pressing) setTimeout(() => { if (document.activeElement !== qbtn && document.activeElement !== input) openQuery(false, false); }, 0); });
if (state.q) openQuery(true, false);

// Chips that run past the bar fade at the edge they continue past.
const moreCue = () => {
  const { scrollLeft: l, scrollWidth: sw, clientWidth: cw } = chips;
  const start = l > 2;
  const end = l + cw < sw - 2;
  if (start && end) chips.dataset.more = 'both';
  else if (start) chips.dataset.more = 'start';
  else if (end) chips.dataset.more = 'end';
  else delete chips.dataset.more;
};
chips.addEventListener('scroll', moreCue, { passive: true });
new ResizeObserver(moreCue).observe(chips);
// Keyboard: a chip reached by Tab is brought into view inside the bar.
chips.addEventListener('focusin', (e) => reveal(e.target, chips, 40));
apply();

document.addEventListener('l-theme', (e) => live.forEach((f) => f.set({ theme: e.detail })));

// Arrive on a library: index.html#lib-chat. Its section did not exist yet when the browser looked for it.
if (/^#lib-[a-z]+$/.test(location.hash)) $(`${location.hash} .h-lib-head`)?.scrollIntoView({ block: 'start' });
