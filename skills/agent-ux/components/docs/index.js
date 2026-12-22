// Home: every part as a live card, grouped by library, with library chips and a text filter.
import { mountShell, searchParts, liveFrame, loadPart, pageTheme, codeBlock, registryLine, registryNote, htmlSnippet, copyText, plural, reveal, esc, $ } from './lib.js';

const index = await mountShell('parts');
const total = Object.keys(index.parts).length;
const gallery = $('#gallery');
const state = { lib: new URLSearchParams(location.search).get('lib') || '', q: new URLSearchParams(location.search).get('q') || '' };

$('#h-num').textContent = total;
$('#h-kicker').textContent = `Parts catalogue · ${index.libs.length} libraries · Web Components and React`;
document.title = `${index.kit.name}: ${total} parts for agents that act`;

const live = [];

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
  let scene = null;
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
    paint();
  }
  controls.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && scene) { if (b === toggle) scene.onToggle(); else scene.restart(); }
  });
  still.addEventListener('change', () => { paint(); frame.replay(); });

  // The two ways to have it: the folder first, because it works as pasted.
  const folder = index.kit.folder;
  const box = $('#h-install');
  const way = (title, note, node) => {
    const d = document.createElement('div');
    d.innerHTML = `<p class="h-way"><b>${title}</b> ${note}</p>`;
    d.append(node);
    box.append(d);
    return d;
  };
  const file = `${hero.lib}/index.js`;
  way('Any page:', `copy the kit’s folder next to it as <code>${esc(folder)}/</code> and import one file.`, codeBlock(`<link rel="stylesheet" href="${folder}/tokens/tokens.css">\n<link rel="stylesheet" href="${folder}/themes/scoped.css">\n<script type="module" src="${folder}/${file}"></script>\n<${hero.tag} brand="${HERO_BRAND}"></${hero.tag}>`));
  if (hero.registry && index.kit.registryBase) {
    const d = way('React:', 'one line with the shadcn CLI.', registryLine(index, hero.registry));
    const note = registryNote(index);
    if (note) { const p = document.createElement('p'); p.className = 'h-swapnote'; p.innerHTML = note; d.append(p); }
  }
}

/* ---------- cards ---------- */

// A card's part is drawn at READ_SCALE or larger (14 px text reads at 11 px): small parts grow to fill the well, large ones shrink to fit it,
// and either way they sit in its middle. Only a part taller than the well keeps its top edge.
// Phone screens are never shrunk to fit: the well is a window onto the device at reading size, placed where the part is (crop.top).
const READ_SCALE = 0.8;
const MAX_SCALE = 1.1;
const PHONE = { w: 410, h: 864, bezel: 10 };
const THUMB = 200; // a well narrower than this is a phone row's thumbnail
function fitCard(stage, frame, p) {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  if (!W || !H) return;
  const el = frame.el;
  const thumb = W < THUMB;
  const put = (x, y, s) => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${s})`; };
  if (p.card.stage === 'phone') {
    const fh = PHONE.h + 24;
    const top = 12 + (p.card.top || 0);
    // A thumbnail looks at the left of the screen, inside the bezel; a wide well shows the device's width with its edges.
    const s = thumb ? 0.62 : Math.min(1.15, (W - 24) / PHONE.w);
    // Tall enough for the device at full size (frame.js keeps 12 px around it), wide enough that its shadow is not cut.
    const fw = Math.max(PHONE.w + 24, thumb ? 0 : Math.ceil(W / s));
    el.style.width = fw + 'px';
    el.style.height = fh + 'px';
    const y = Math.max(-top * s, H - (fh - 12) * s - 10);
    put(thumb ? -(12 + PHONE.bezel + 4) * s : (W - fw * s) / 2, y, s);
    stage.setAttribute('data-crop', '');
    return;
  }
  // A thumbnail is a crop too: the part laid out as on a phone, its top left corner at a readable size.
  const base = thumb ? 0.7 : READ_SCALE;
  // A wide well does not stretch the part: past 640 px it keeps its width and is centred. crop.width narrows it, to enlarge a small part.
  const narrow = p.card.width && p.card.zoom;
  const lw = narrow ? p.card.width : thumb ? 340 : Math.min(Math.ceil(W / base), 640);
  const lh = Math.ceil(H / base);
  el.style.width = lw + 'px';
  el.style.height = lh + 'px';
  let box = null;
  try {
    const doc = el.contentDocument;
    const root = doc?.getElementById('stage');
    if (root && el.hasAttribute('data-ready')) {
      for (const n of root.children) {
        const r = n.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        box = box ? { l: Math.min(box.l, r.left), t: Math.min(box.t, r.top), r: Math.max(box.r, r.right), b: Math.max(box.b, r.bottom) } : { l: r.left, t: r.top, r: r.right, b: r.bottom };
      }
    }
  } catch { box = null; }
  if (!box) { el.style.transform = `scale(${base})`; stage.removeAttribute('data-tall'); return; }
  const bw = box.r - box.l;
  const bh = box.b - box.t;
  const tall = bh * base > H - 8;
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
  const s = Math.max(Math.min(narrow ? p.card.zoom : MAX_SCALE, (W - 2 * pad) / bw, (H - 2 * pad) / bh), Math.min(base, (W - 8) / bw));
  put((W - bw * s) / 2 - box.l * s, (H - bh * s) / 2 - box.t * s, s);
}

function card(p) {
  // The card is a box, not a link: its name is the link and covers the whole card (::after), and Copy sits above that.
  const a = document.createElement('article');
  a.className = 'h-card' + (p.flagship ? ' h-flag' : '');
  a.dataset.tag = p.tag;
  a.innerHTML = `<div class="h-stage"></div><div class="h-cap"><strong><a href="c.html?c=${p.tag}">${esc(p.name)}</a></strong><span class="c">${p.flagship ? '<b>Flagship</b>' : ''}${esc(p.code)}</span><p>${esc(p.d)}</p><div class="h-foot"><code>&lt;${esc(p.tag)}&gt;</code>${p.card ? `<button class="h-copy" type="button" aria-label="Copy HTML: ${esc(p.name)}">Copy HTML</button>` : ''}</div></div>`;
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
    copyText(htmlSnippet(full, full.examples.find((e) => e.id === p.card.ex) || full.examples[0]), copy);
  });
  // About two rows ahead of the reader (lib.js queues the loads, nearest first, a few at a time).
  let settle = 0;
  const refit = () => { clearTimeout(settle); settle = setTimeout(() => fitCard(stage, frame, p), 250); };
  const frame = liveFrame(p.tag, { fit: 'card', theme: pageTheme(), scope: p.card.stage === 'phone' ? 'phone' : '' }, {
    lazy: true, margin: '1500px 0px', inert: true, title: `${p.name}, live`,
    onReady: () => { fitCard(stage, frame, p); refit(); },
    onSize: refit,
  });
  // Until the frame has drawn: the part's number and the outline of a part, never an empty box.
  const ph = document.createElement('div');
  ph.className = 'h-ph';
  ph.setAttribute('aria-hidden', 'true');
  ph.innerHTML = `<span class="k">${esc(p.code)}</span><i></i><i></i><i></i><span class="t">&lt;${esc(p.tag)}&gt;</span>`;
  stage.append(frame.el, ph);
  live.push(frame);
  new ResizeObserver(() => fitCard(stage, frame, p)).observe(stage);
  let last = 0;
  a.addEventListener('mouseenter', () => { if (Date.now() - last > 2500) { last = Date.now(); frame.replay(); } });
  return a;
}

const sections = index.libs.map((l, i, all) => {
  const s = document.createElement('section');
  s.className = 'h-lib';
  s.id = `lib-${l.id}`;
  s.innerHTML = `<header class="h-lib-head"><span class="h-plate" aria-hidden="true">${l.code}</span><h2>${esc(l.name)}</h2><p>${esc(l.blurb)}</p><span class="l-label" data-n></span></header><div class="h-grid"></div>`;
  const cards = Object.fromEntries(l.parts.map((t) => [t, card(index.parts[t])]));
  // The last row rarely ends on the right edge: the way on to the next library takes the cells that are left.
  const next = all[i + 1];
  const tail = document.createElement('a');
  tail.className = 'h-tail';
  tail.href = next ? `#lib-${next.id}` : 'blocks.html';
  tail.innerHTML = next
    ? `<span class="l-label">Next library</span><strong><span class="c">${next.code}</span>${esc(next.name)}</strong><small>${plural(next.parts.length, 'part')}</small>`
    : `<span class="l-label">Then</span><strong>Blocks</strong><small>whole screens built from these parts</small>`;
  const grid = $('.h-grid', s);
  grid.append(...Object.values(cards), tail);
  gallery.append(s);
  const fit = () => {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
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
chips.innerHTML = `<button type="button" data-lib="">All<span>${total}</span></button>` + index.libs.map((l) => `<button type="button" data-lib="${l.id}">${esc(l.name)}<span>${l.parts.length}</span></button>`).join('');
const input = $('#h-q');
const count = $('#h-count');
input.value = state.q;

function apply() {
  const match = new Set(searchParts(index, state.q).map((p) => p.tag));
  let shown = 0;
  for (const s of sections) {
    let n = 0;
    for (const [tag, el] of Object.entries(s.cards)) {
      const on = (!state.lib || state.lib === s.lib.id) && match.has(tag);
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
  const inQuery = sections.reduce((n, s) => n + Object.keys(s.cards).filter((t) => match.has(t)).length, 0);
  gallery.toggleAttribute('data-filtering', filtering);
  for (const b of chips.children) {
    const s = sections.find((x) => x.lib.id === b.dataset.lib);
    const k = s ? Object.keys(s.cards).filter((t) => match.has(t)).length : inQuery;
    const of = s ? s.lib.parts.length : total;
    b.setAttribute('aria-pressed', String(b.dataset.lib === state.lib));
    $('span', b).textContent = filtering ? k : of;
    b.toggleAttribute('data-empty', filtering && !k);
  }
  count.textContent = filtering ? `${shown} of ${total}` : '';
  count.hidden = !filtering;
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
  if (document.documentElement.scrollTop > $('.h-filter').offsetTop) scrollTo({ top: $('.h-filter').offsetTop - 56 });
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
