// Part page: c.html?c=vg-plan[&ex=waiting&brand=bonk&theme=dark&vp=phone&view=html]
// One template for every part, driven by docs/data/parts/<tag>.json.
import { mountShell, loadPart, liveFrame, openAlone, fitCard, pageTheme, codeBlock, copyText, registryLine, registryNote, plural, reveal, esc, $, $$ } from './lib.js';
import { htmlSnippet, readTree, reactFile, reactStart, brief, tableRows, sentence, isRich } from './code.js';
import { playground } from './playground.js';

const params = new URLSearchParams(location.search);
const tag = params.get('c') || '';
const index = await mountShell('parts');
const part = /^vg-[a-z0-9-]+$/.test(tag) ? await loadPart(tag) : null;

const ICON = {
  desktop: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.500" y="2.500" width="13" height="8.500" rx="1.200"/><path d="M5.500 13.500h5M8 11v2.500"/></svg>',
  tablet: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><rect x="3" y="1.500" width="10" height="13" rx="1.500"/><path d="M7.200 12.200h1.600"/></svg>',
  phone: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><rect x="4.500" y="1.500" width="7" height="13" rx="1.600"/><path d="M7.300 12.300h1.400"/></svg>',
  replay: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 8a5.500 5.500 0 1 0 1.700-4"/><path d="M2.300 2.300v2.900h2.900"/></svg>',
  open: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.500 2.500h4v4M13.500 2.500l-6 6M11.500 9.500v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3"/></svg>',
};
const VIEWPORTS = { desktop: { w: 0, label: 'Desktop' }, tablet: { w: 768, label: 'Tablet' }, phone: { w: 390, label: 'Phone' } };


function missing() {
  document.title = 'Part not found';
  $('#main').innerHTML = `<div class="c-missing"><p class="l-label">No such part</p><h1>${tag ? esc(tag) + ' is not in the catalogue.' : 'No part named.'}</h1><p><a href="index.html">See all ${Object.keys(index.parts).length} parts</a>, or press ⌘K to search.</p></div>`;
  $('#rail').remove();
}

function render() {
  const lib = index.libs.find((l) => l.id === part.lib);
  document.title = `${part.name} · <${part.tag}> · ${index.kit.name}`;
  rail(lib);
  head(lib);
  bench();
  states();
  install();
  api();
  used();
  prevNext();
}

/* ---------- rail: the library as a line, this part as the current station ---------- */

/* The rail shows names, so it is in name order (the catalogue numbers follow the tags). */
const byName = (lib) => [...lib.parts].sort((a, b) => index.parts[a].name.localeCompare(index.parts[b].name, 'en', { sensitivity: 'base' }));

function rail(lib) {
  const i = index.libs.indexOf(lib);
  const parts = byName(lib);
  const others = [index.libs[i - 1], index.libs[i + 1]].filter(Boolean);
  $('#rail').innerHTML = `
    <div class="c-rail-top">
      <a class="c-rail-lib" href="index.html#lib-${lib.id}"><span class="c-plate" aria-hidden="true">${lib.code}</span><span><strong>${esc(lib.name)}</strong><small>${plural(lib.parts.length, 'part')}</small></span></a>
      <select class="c-rail-select" aria-label="Go to a part of ${esc(lib.name)}">${parts.map((t) => `<option value="${t}"${t === part.tag ? ' selected' : ''}>${esc(index.parts[t].name)}</option>`).join('')}</select>
    </div>
    <ol>${parts.map((t) => `<li><a href="c.html?c=${t}"${t === part.tag ? ' aria-current="page"' : ''}><span class="dot"></span><span>${esc(index.parts[t].name)}</span></a></li>`).join('')}</ol>
    <div class="c-rail-more">${others.map((l) => `<a href="c.html?c=${byName(l)[0]}"><span>${l.code}</span>${esc(l.name)}</a>`).join('')}<a href="index.html"><span>←</span>All parts</a></div>`;
  $('.c-rail-select').addEventListener('change', (e) => { location.href = `c.html?c=${e.target.value}`; });
  reveal($('#rail [aria-current="page"]'), $('#rail'), 48);
}

function head(lib) {
  $('#head').innerHTML = `
    <p class="l-label">${esc(part.code)} · ${esc(lib.name)}${part.flagship ? ' · Flagship' : ''}</p>
    <h1>${esc(part.name)}</h1>
    <p class="c-lede">${esc(sentence(part.d))}</p>
    <div class="c-tagline">
      <span class="c-tag"><code>&lt;${esc(part.tag)}&gt;</code><button type="button" data-copy="${esc(part.tag)}">Copy</button></span>
      <button class="c-btn c-agent" type="button" data-brief>Copy for your agent</button>
      <span class="c-jump"><a href="#install">Install</a><a href="#api">Reference</a>${part.examples.length > 1 ? '<a href="#states">States</a>' : ''}<a href="../${esc(part.file)}" target="_blank" rel="noopener">Source</a></span>
    </div>`;
  $('[data-copy]', $('#head')).addEventListener('click', (e) => copyText(part.tag, e.currentTarget));
  $('[data-brief]', $('#head')).addEventListener('click', (e) => copyText(brief(index, part), e.currentTarget));
}

const refBlocks = (topic) => part.reference.blocks.filter((b) => b.topic === topic);

/* ---------- bench ---------- */

const state = {
  ex: part?.examples.find((e) => e.id === params.get('ex'))?.id || part?.examples.find((e) => e.card)?.id || part?.examples[0]?.id || '',
  brand: params.get('brand') || safeGet('l-brand') || '',
  theme: params.get('theme') || '',
  vp: VIEWPORTS[params.get('vp')] ? params.get('vp') : 'desktop',
  view: ['html', 'react'].includes(params.get('view')) ? params.get('view') : 'preview',
  rm: false,
};
function safeGet(k) { try { return localStorage.getItem(k); } catch { return ''; } }
let frame;
let selectExample = () => {};

function bench() {
  const el = $('#bench');
  if (!part.examples.length) {
    el.innerHTML = `<p class="c-note"><b>No live example yet.</b>This part is in the kit and documented below; its examples are being written.</p>`;
    return;
  }
  const brands = index.kit.brands;
  if (!brands.some((b) => b.id === state.brand)) state.brand = '';
  el.innerHTML = `
    <div class="c-states-wrap"><div class="c-states" role="tablist" aria-label="Examples">${part.examples.map((e) => `<button type="button" role="tab" id="tab-${e.id}" data-ex="${e.id}">${esc(e.title)}</button>`).join('')}</div><button class="c-states-more" type="button" tabindex="-1" aria-hidden="true" data-more-tabs>${part.examples.length} states<span>→</span></button></div>
    <div class="c-bar">
      <div class="c-seg" role="group" aria-label="View">
        <button type="button" data-view="preview">Preview</button><button type="button" data-view="html">HTML</button><button type="button" data-view="react">React</button>
      </div>
      <div class="c-pv">
        <i class="c-sep" aria-hidden="true"></i>
        <div class="c-brandset">
          <div class="c-brands" role="radiogroup" aria-label="Brand worn by the preview and the code">
            ${brands.map((b) => `<button type="button" role="radio" data-brand="${b.id === index.kit.defaultBrand ? '' : b.id}" data-name="${esc(b.name)}" aria-label="${esc(b.name)}" style="--a:${b.swatches[0] || '#fff'};--b:${b.swatches[1] || '#000'}"><i></i></button>`).join('')}
          </div>
          <span class="c-brand-name" aria-hidden="true"></span>
        </div>
        <i class="c-sep" aria-hidden="true"></i>
        <div class="c-seg" role="group" aria-label="Preview theme"><button type="button" data-theme="light">Light</button><button type="button" data-theme="dark">Dark</button></div>
        <i class="c-sep" aria-hidden="true"></i>
        <button class="c-btn" type="button" data-replay data-preview-only aria-label="Replay" title="Replay">${ICON.replay}<span>Replay</span></button>
        <button class="c-btn" type="button" data-alone title="The HTML you would copy, running on a page of its own (new tab)">Open alone${ICON.open}</button>
      </div>
      <div class="c-optwrap" data-preview-only>
        <button class="c-btn c-opt" type="button" data-options aria-expanded="false" aria-controls="c-more">Options</button>
        <div class="c-more" id="c-more" role="group" aria-label="Preview options">
          <div class="c-more-row" data-width-row><span class="c-more-h" aria-hidden="true">Width</span><div class="c-seg" role="group" aria-label="Preview width">${Object.entries(VIEWPORTS).map(([k, v]) => `<button type="button" data-vp="${k}" aria-label="${v.label}${v.w ? `, ${v.w} px` : ''}" title="${v.label}">${ICON[k]}</button>`).join('')}</div></div>
          <button class="c-btn" type="button" data-rm aria-pressed="false">Reduced motion</button>
        </div>
      </div>
    </div>
    <div class="c-work">
      <div class="c-view">
        <div class="c-stage" role="tabpanel"><div class="c-sheet"></div><span class="c-vp" aria-hidden="true"></span></div>
        <div class="c-codepane" hidden></div>
      </div>
      ${part.props.length ? `<section class="c-play" aria-label="Props">
        <div class="c-play-head"><button class="c-play-toggle" type="button" data-play aria-expanded="false" aria-controls="c-play-body">Props<span>${part.props.length}</span></button><button class="c-btn" type="button" data-play-reset aria-disabled="true">Reset</button></div>
        <div class="c-play-body" id="c-play-body" hidden></div>
      </section>` : ''}
    </div>
    <p class="c-err" hidden role="status"></p>
    <p class="c-note"></p>`;

  const sheet = $('.c-sheet', el);
  const stage = $('.c-stage', el);
  const pane = $('.c-codepane', el);
  const err = $('.c-err', el);
  const example = () => part.examples.find((e) => e.id === state.ex);
  const theme = () => state.theme || pageTheme();
  const opts = () => {
    const ex = example();
    return { ex: ex.id, brand: state.brand, theme: theme(), rm: state.rm, scope: ex.stage === 'phone' ? 'phone' : '' };
  };

  frame = liveFrame(part.tag, opts(), {
    title: `${part.name}, live preview`,
    onSize: (h) => { drawn = h; fitFrame(); },
    onReady: () => {
      fitFrame();
      frame.el.contentDocument?.addEventListener('click', () => setTimeout(makeRoom, 60));
      setTimeout(makeRoom, 400); // an example that opens its popup by itself
      if (ranFor !== state.ex) readExample(state.ex);
      if (!play) return;
      // First run of this example: ask what its props hold. After a reload (brand, theme, replay): put the reader's changes back.
      if (loadedFor !== state.ex) frame.send({ type: 'vg-props-read', n: state.ex });
      else if (Object.keys(play.edits).length) frame.send({ type: 'vg-props-set', props: Object.entries(play.edits) });
    },
    onProps: ({ values, count, n }) => {
      if (n !== state.ex || loadedFor === n) return;
      loadedFor = n;
      play.load(values, count);
      paintReset();
      fitFrame();
    },
    onError: (text) => { err.hidden = false; err.textContent = text; },
  });
  sheet.append(frame.el);

  /* Props: what the reader changes goes to the running part and into the code, so what is copied is what is seen. */
  let drawn = 0; // the example's own height
  let loadedFor = ''; // the example whose props the panel shows
  let ranFor = ''; // the example whose running elements are read, for the React file
  let ran = null; // { tree, now, partOf }
  const work = $('.c-work', el);
  const panel = $('.c-play', el);
  const resetBtn = $('[data-play-reset]', el);
  const play = panel && playground($('.c-play-body', el), {
    props: part.props,
    onEdit: (name, value) => { err.hidden = true; frame.send({ type: 'vg-props-set', props: [[name, value]] }); paintReset(); if (state.view !== 'preview') code(); },
    onReset: () => { paintReset(); err.hidden = true; frame.replay(); if (state.view !== 'preview') code(); },
  });
  /** What the example holds once it has run: its elements and their data, before the reader touches anything. */
  async function readExample(id) {
    ranFor = id;
    ran = null;
    const kit = (n) => index.parts[n.localName];
    // The example's scripts run right after the frame says it is ready, and some parts appear a moment later.
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, i ? 80 : 150));
      if (frame.el.contentDocument?.querySelector(`${part.tag}:defined`)) break;
    }
    const doc = frame.el.contentDocument;
    const root = doc?.querySelector('.fr-screen') || doc?.getElementById('stage');
    if (!root || ranFor !== id) return;
    const now = Date.now();
    const data = { [part.tag]: part };
    const tags = [...new Set([...root.querySelectorAll('*')].filter(kit).map((n) => n.localName))].filter((t) => t !== part.tag);
    (await Promise.all(tags.map((t) => loadPart(t)))).forEach((p, i) => { if (p) data[tags[i]] = p; });
    if (ranFor !== id) return;
    const partOf = (t) => (Object.hasOwn(data, t) ? data[t] : null);
    ran = { tree: readTree(root.childNodes, partOf), now, partOf };
    if (state.view === 'react') code();
  }
  const paintReset = () => resetBtn.setAttribute('aria-disabled', String(!Object.keys(play.edits).length));
  // Wide, the panel stands beside the preview and is open; narrower, or at tablet width, it is a row under it that opens.
  const wide = matchMedia('(min-width: 1180px)');
  let open = wide.matches && safeGet('l-props') !== 'closed';
  function placePanel() {
    if (!panel) return;
    work.toggleAttribute('data-side', open && wide.matches && !(state.view === 'preview' && state.vp === 'tablet'));
    $('[data-play]', el).setAttribute('aria-expanded', String(open));
    $('.c-play-body', el).hidden = !open;
    fitFrame();
  }
  wide.addEventListener('change', () => { open = wide.matches && safeGet('l-props') !== 'closed'; placePanel(); });
  /** The frame is as tall as its example; beside the panel, at least as tall as a readable part of the panel. An example shorter than that stands in the middle. */
  function fitFrame() {
    const side = work.hasAttribute('data-side');
    const room = side ? Math.min(440, Math.max(200, $('.c-play-list', el).offsetHeight + 90)) : 0;
    work.style.minHeight = room ? `${room}px` : '';
    if (!drawn) return;
    const floor = Math.max(side && state.vp === 'desktop' ? room : 120, example().height || 0); // height: an example that opens a window needs a page to open it over
    const height = Math.max(floor, Math.min(drawn, 1100));
    frame.el.style.height = height + 'px';
    const stand = frame.el.contentDocument?.getElementById('stage');
    // A margin, so the frame's own measure of the example does not change. Examples that fill their page (flush, center) place themselves.
    if (stand) stand.style.marginTop = height - drawn > 16 && !example().height && !/flush|center/.test(stand.dataset.stage || '') ? `${Math.floor((height - drawn) / 2)}px` : '';
    makeRoom();
  }
  /** A popup that opens under a short example (details, a menu) needs the space below it: move the example up by what would be cut. */
  function makeRoom() {
    const doc = frame.el.contentDocument;
    const stand = doc?.getElementById('stage');
    const up = parseFloat(stand?.style.marginTop) || 0;
    const cut = up ? doc.documentElement.scrollHeight - doc.documentElement.clientHeight : 0;
    if (cut > 0) stand.style.marginTop = `${Math.max(0, up - cut - 12)}px`;
  }

  /** The HTML of the example as the reader would paste it: the brand and theme on show, the changed props. */
  const html = (folder = index.kit.folder) => htmlSnippet(part, example(), play && loadedFor === state.ex ? play.edits : {}, { folder, wear: wear(), now: ran?.now });
  const wear = () => ({ brand: state.brand, theme: theme(), defaultBrand: index.kit.defaultBrand });

  /** The code of the example, with the changed props written in. */
  function code() {
    const ex = example();
    const edits = play && loadedFor === state.ex ? play.edits : {};
    const changed = Object.keys(edits).length;
    const before = $('pre', pane);
    const at = before && pane.dataset.of === `${state.view} ${state.ex}` ? [before.scrollLeft, before.scrollTop] : null;
    pane.dataset.of = `${state.view} ${state.ex}`;
    const notes = [];
    let text;
    if (state.view === 'html') {
      text = html();
      notes.push(`Paste it in a page that has the kit beside it, in <code>${esc(index.kit.folder)}/</code>.`);
      if (ex.stage === 'phone' && part.tag !== 'vg-phone') notes.push('The preview draws a phone around it; this is the screen.');
      if (state.brand && part.tag !== 'vg-phone') notes.push(`To dress the whole page instead, put <code>data-brand="${esc(state.brand)}"</code> on <code>&lt;html&gt;</code> and load its pack: <a href="start.html#brands">Start, Brands</a>.`);
      notes.push('Amounts and dates follow the page’s language (here <code>data-vg-locale="fr-FR"</code> on <code>&lt;html&gt;</code>).');
    } else if (ran && ranFor === state.ex) {
      text = reactFile(part, ex, ran.tree, { partOf: ran.partOf, edits, wear: wear(), now: ran.now });
      notes.push('A complete file: the data is what this example holds, the handlers are yours to fill in.');
    } else {
      pane.replaceChildren(Object.assign(document.createElement('p'), { textContent: 'Reading the data of the running example…' }));
      return;
    }
    if (changed) notes.push(`${plural(changed, 'prop')} changed in the panel, written in below.`);
    pane.replaceChildren();
    if (notes.length) { const p = document.createElement('p'); p.innerHTML = notes.join(' '); pane.append(p); }
    const block = codeBlock(text);
    pane.append(block);
    edgeFade(block, state.view === 'html' ? 'HTML code' : 'React code');
    if (at) { const pre = $('pre', block); [pre.scrollLeft, pre.scrollTop] = at; }
  }

  function paint({ reload = false } = {}) {
    const ex = example();
    for (const b of $$('[data-ex]', el)) { b.setAttribute('aria-selected', String(b.dataset.ex === state.ex)); b.tabIndex = b.dataset.ex === state.ex ? 0 : -1; }
    for (const b of $$('[data-view]', el)) b.setAttribute('aria-pressed', String(b.dataset.view === state.view));
    for (const b of $$('[data-brand]', el)) { const on = b.dataset.brand === state.brand; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; if (on) $('.c-brand-name', el).textContent = b.dataset.name; }
    // Width, motion and replay only act on the preview: out of the way while code is shown. Brand and theme are in the code too.
    for (const g of $$('[data-preview-only]', el)) g.hidden = state.view !== 'preview';
    if (state.view !== 'preview') setMenu(false);
    stage.dataset.vp = state.vp;
    for (const b of $$('[data-theme]', el)) b.setAttribute('aria-pressed', String(b.dataset.theme === theme()));
    for (const b of $$('[data-vp]', el)) b.setAttribute('aria-pressed', String(b.dataset.vp === state.vp));
    $('[data-rm]', el).setAttribute('aria-pressed', String(state.rm));
    stage.setAttribute('aria-labelledby', `tab-${state.ex}`);
    reveal($('[data-ex][aria-selected="true"]', el), tabs, 40);
    cue();
    const w = VIEWPORTS[state.vp].w;
    sheet.style.width = w ? w + 'px' : '';
    sheet.dataset.theme = theme();
    $('.c-vp', el).textContent = w ? `${w} px` : '';
    $('.c-note', el).innerHTML = `<b>${esc(ex.title)}</b>${esc(ex.note)}`;
    stage.hidden = state.view !== 'preview';
    pane.hidden = state.view === 'preview';
    if (state.view !== 'preview') code();
    placePanel();
    if (reload) { err.hidden = true; frame.set(opts()); }
    const q = new URLSearchParams({ c: part.tag });
    if (state.ex !== (part.examples.find((e) => e.card) || part.examples[0]).id) q.set('ex', state.ex);
    if (state.brand) q.set('brand', state.brand);
    if (state.theme) q.set('theme', state.theme);
    if (state.vp !== 'desktop') q.set('vp', state.vp);
    if (state.view !== 'preview') q.set('view', state.view);
    history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`);
    document.dispatchEvent(new CustomEvent('c-example', { detail: state.ex }));
  }

  // The tab strip scrolls sideways when the states do not fit: say so on the edge that has more.
  const tabs = $('.c-states', el);
  const cue = () => {
    const wrap = tabs.parentElement;
    wrap.toggleAttribute('data-more', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
    wrap.toggleAttribute('data-before', tabs.scrollLeft > 4);
  };
  tabs.addEventListener('scroll', cue, { passive: true });
  new ResizeObserver(cue).observe(tabs);

  // Options: a disclosure button. Above phone width it opens a small panel over the stage, which
  // closes on Escape (focus back on the button), on a click elsewhere or when focus leaves it.
  // On a phone it opens a row under the bar that also holds brand, theme and replay.
  const optBtn = $('[data-options]', el);
  const optWrap = $('.c-optwrap', el);
  const bar = $('.c-bar', el);
  const phone = matchMedia('(max-width: 600px)');
  function setMenu(open, { focus = false } = {}) {
    optBtn.setAttribute('aria-expanded', String(open));
    bar.toggleAttribute('data-open', open);
    if (focus) optBtn.focus();
  }
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bar.hasAttribute('data-open')) { e.preventDefault(); setMenu(false, { focus: bar.contains(document.activeElement) || document.activeElement === document.body }); }
  });
  document.addEventListener('pointerdown', (e) => { if (!phone.matches && bar.hasAttribute('data-open') && !optWrap.contains(e.target)) setMenu(false); });
  optWrap.addEventListener('focusout', (e) => { if (!phone.matches && e.relatedTarget && !optWrap.contains(e.relatedTarget)) setMenu(false); });

  selectExample = (id) => { state.ex = id; paint({ reload: true }); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('moreTabs' in b.dataset) tabs.scrollBy({ left: tabs.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    else if ('options' in b.dataset) setMenu(b.getAttribute('aria-expanded') !== 'true');
    else if (b.dataset.ex) selectExample(b.dataset.ex);
    else if (b.dataset.view) { state.view = b.dataset.view; paint(); }
    else if ('brand' in b.dataset) { state.brand = b.dataset.brand; try { localStorage.setItem('l-brand', state.brand); } catch {} paint({ reload: true }); }
    else if (b.dataset.theme) { state.theme = b.dataset.theme; paint({ reload: true }); }
    else if (b.dataset.vp) { state.vp = b.dataset.vp; paint(); }
    else if ('rm' in b.dataset) { state.rm = !state.rm; paint({ reload: true }); }
    else if ('replay' in b.dataset) { err.hidden = true; frame.replay(); }
    else if ('alone' in b.dataset) openAlone(html, { title: `${part.name}: ${example().title}`, flush: example().stage === 'flush', wear: wear() });
    else if ('play' in b.dataset) { open = !open; if (wide.matches) { try { localStorage.setItem('l-props', open ? 'open' : 'closed'); } catch {} } placePanel(); }
    else if ('playReset' in b.dataset) { if (b.getAttribute('aria-disabled') !== 'true') play.reset(); }
  });
  // Tabs and the brand radio group move with the arrow keys.
  for (const group of [$('.c-states', el), $('.c-brands', el)]) {
    group.addEventListener('keydown', (e) => {
      const items = $$('button', group);
      const at = items.indexOf(document.activeElement);
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d || at < 0) return;
      e.preventDefault();
      const next = items[(at + d + items.length) % items.length];
      next.focus();
      next.click();
    });
  }
  document.addEventListener('l-theme', () => { if (!state.theme) paint({ reload: true }); });
  paint();
}

/* ---------- code ---------- */

/** A long line runs past the right edge: fade that edge while there is more to the right. The block scrolls with the keyboard (its pre is focusable) and is named. */
function edgeFade(block, name) {
  const pre = $('pre', block);
  pre.setAttribute('aria-label', name);
  pre.tabIndex = 0;
  const check = () => block.toggleAttribute('data-more-right', pre.scrollLeft + pre.clientWidth < pre.scrollWidth - 2);
  pre.addEventListener('scroll', check, { passive: true });
  new ResizeObserver(check).observe(pre);
  check();
}

/* ---------- states, side by side ---------- */

function states() {
  if (part.examples.length < 2) return;
  const sec = $('#states');
  sec.hidden = false;
  sec.innerHTML = `<h2>Every state, side by side</h2><p>${part.examples.length} examples of the same part. Choose one to load it in the preview above.</p><div class="c-thumbs"></div>`;
  const grid = $('.c-thumbs', sec);
  const thumbs = part.examples.map((ex) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'c-thumb';
    b.innerHTML = `<span class="st"></span><span class="cap"><strong>${esc(ex.title)}<em class="c-showing" aria-hidden="true">Showing</em></strong><span>${esc(ex.note)}</span></span>`;
    const st = $('.st', b);
    const f = liveFrame(part.tag, { ex: ex.id, fit: 'card', theme: pageTheme(), scope: ex.stage === 'phone' ? 'phone' : '' }, {
      lazy: true, inert: true, title: `${ex.title}, live`,
      onReady: () => { fit(); refit(); },
      onSize: () => refit(),
    });
    st.dataset.theme = pageTheme();
    st.append(f.el);
    // At a readable size, as the cards of the home page: the states of a part share its place on a phone screen.
    const { top, min, whole } = index.parts[part.tag].card || {};
    const card = { stage: ex.stage, top, min: whole?.[ex.id] || min, whole: whole === true || Boolean(whole?.[ex.id]) };
    st.toggleAttribute('data-phone', ex.stage === 'phone');
    const fit = () => fitCard(st, f, card);
    let settle = 0;
    const refit = () => { clearTimeout(settle); settle = setTimeout(fit, 250); };
    new ResizeObserver(fit).observe(st);
    b.addEventListener('click', () => { selectExample(ex.id); $('#bench').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    document.addEventListener('l-theme', (e) => { st.dataset.theme = e.detail; f.set({ theme: e.detail }); });
    grid.append(b);
    return [ex.id, b];
  });
  // Four read better two by two than three and one. Phone screens keep their narrow tiles.
  grid.toggleAttribute('data-pairs', thumbs.length === 4 && !part.examples.some((e) => e.stage === 'phone'));
  const mark = () => thumbs.forEach(([id, b]) => b.setAttribute('aria-pressed', String(id === state.ex)));
  document.addEventListener('c-example', mark);
  mark();
}

/* ---------- install ---------- */

function install() {
  const sec = $('#install');
  const i = part.install;
  sec.innerHTML = '<h2>Install</h2><p>One line with the shadcn CLI for a React project, or the files themselves for anything else.</p><div class="c-two"><div data-a></div><div data-b></div></div>';
  const a = $('[data-a]', sec);
  const b = $('[data-b]', sec);
  a.innerHTML = '<h3>React, with the shadcn CLI</h3>';
  a.append(registryLine(index, i.item));
  const p = document.createElement('p');
  p.className = 'c-small';
  p.innerHTML = `Adds <code>${esc(i.target)}</code> and the kit files it needs. The React tab of the preview has a full file with data. ${registryNote(index)}`;
  a.append(p, codeBlock(reactStart(part)));
  b.innerHTML = `<h3>Plain files <small>${plural(part.files.length + 1, 'file')}</small></h3>`;
  b.append(codeBlock(`<link rel="stylesheet" href="${index.kit.folder}/tokens/tokens.css">\n<script type="module" src="${index.kit.folder}/${part.file}"></script>\n\n<${part.tag}></${part.tag}>`));
  const ul = document.createElement('ul');
  ul.className = 'c-files';
  ul.innerHTML = [...part.files, 'tokens/tokens.css'].map((f) => `<li><a href="../${esc(f)}" target="_blank" rel="noopener">${esc(`${index.kit.folder}/${f}`)}</a></li>`).join('');
  b.append(ul);
}

/* ---------- reference ---------- */

function api() {
  const sec = $('#api');
  const blocks = part.reference.blocks;
  const of = refBlocks;
  const out = ['<h2>Reference</h2>'];

  out.push(`<h3>Props <small>${part.props.length || tableRows(part, 'props').length}</small></h3>`);
  if (part.props.length) {
    out.push(`<div class="c-table-wrap"><table class="c-table c-props"><thead><tr><th scope="col">Property</th><th scope="col">Attribute</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">What it is</th></tr></thead><tbody>${part.props.map((p) => `
      <tr><td><code>${esc(p.name)}</code></td><td>${!p.attr ? '<span class="dim">property only</span>' : isRich(p) ? `<code>${esc(p.attr)}</code> <span class="dim">as JSON</span>` : `<code>${esc(p.attr)}</code>`}</td><td data-l="Type">${esc(p.type)}</td><td data-l="Default">${p.default ? `<code>${esc(p.default)}</code>` : '<span class="dim">none</span>'}</td><td>${esc(p.doc).replace(/`([^`]+)`/g, '<code>$1</code>')}</td></tr>`).join('')}</tbody></table></div>`);
  } else if (of('props').length) out.push(`<div class="c-prose">${of('props').map((b) => b.html).join('')}</div>`);
  else out.push('<p class="c-small">This part takes no props.</p>');

  // The count is of the rows shown: the documented table also lists events that bubble up from parts inside this one.
  const eventRows = tableRows(part, 'events').length || part.events.length;
  out.push(`<h3>Events <small>${eventRows}</small></h3>`);
  if (of('events').length) out.push(`<div class="c-prose">${of('events').map((b) => b.html).join('')}</div>`);
  else if (part.events.length) out.push(`<div class="c-table-wrap"><table class="c-table"><thead><tr><th scope="col">Event</th><th scope="col">Cancelable</th></tr></thead><tbody>${part.events.map((e) => `<tr><td><code>${esc(e.name)}</code></td><td>${e.cancelable ? 'Yes: call <code>preventDefault()</code> and the part stays as it was' : 'No'}</td></tr>`).join('')}</tbody></table></div>`);
  else out.push('<p class="c-small">This part fires no events.</p>');
  const silent = part.events.filter((e) => e.bubbles === false).map((e) => `<code>${esc(e.name)}</code>`);
  if (eventRows) out.push(`<p class="c-small">${silent.length ? `${silent.join(', ')} does not bubble: listen on the element itself. The payload is` : 'Every event bubbles and crosses shadow roots; the payload is'} in <code>event.detail</code>.</p>`);

  const slots = part.slots;
  if (slots.length || of('slots').length) {
    out.push(`<h3>Slots <small>${tableRows(part, 'slots').length || slots.length}</small></h3>`);
    out.push(of('slots').length ? `<div class="c-prose">${of('slots').map((b) => b.html).join('')}</div>`
      : `<div class="c-table-wrap"><table class="c-table"><thead><tr><th scope="col">Slot</th><th scope="col">How to fill it</th></tr></thead><tbody>${slots.map((s) => `<tr><td><code>${s.name || 'default'}</code></td><td>${s.name ? `<code>&lt;div slot="${esc(s.name)}"&gt;</code>` : 'Children of the element'}</td></tr>`).join('')}</tbody></table></div>`);
  }

  out.push('<h3>Keyboard and accessibility</h3>');
  out.push(`<div class="c-prose">${of('keyboard').map((b) => b.html).join('') || ''}<p>Like every part of the kit: real buttons, links and labelled fields, a visible focus ring, status changes announced politely, colour never the only signal, targets of at least 24 px, and motion that stops under reduced motion.</p></div>`);

  const rest = blocks.filter((b) => !['props', 'events', 'slots', 'keyboard'].includes(b.topic) || (b.topic === 'props' && false));
  if (rest.length) out.push(`<h3>Notes</h3><div class="c-prose">${rest.map((b) => b.html).join('')}</div>`);
  if (part.reference.from) out.push(`<p class="c-from">From ${esc(part.reference.from)} and ${esc(part.file)}</p>`);
  sec.innerHTML = out.join('');
  // On a phone a table of three columns or more is read row by row, each cell under its column's name (c.css).
  for (const table of $$('.c-prose table', sec)) {
    const heads = $$('thead th', table).map((th) => th.textContent.trim());
    if (heads.length < 3) continue;
    table.dataset.stack = '';
    for (const tr of $$('tbody tr', table)) [...tr.cells].forEach((td, i) => { if (i && heads[i]) td.dataset.l = heads[i]; });
  }
}

function used() {
  const by = part.usedBy.map((t) => index.parts[t]).filter(Boolean);
  // A demo that has no page here is only named when no block or part of the same name can be opened instead.
  const linked = new Set([...part.usedIn.filter((u) => u.block).map((u) => u.label), ...by.map((p) => p.name), part.name]);
  const usedIn = part.usedIn.filter((u) => u.block || !linked.has(u.label));
  if (!by.length && !usedIn.length) return;
  const sec = $('#used');
  sec.hidden = false;
  sec.innerHTML = `<h2>Used in</h2><p>Where this part already works with others.</p><ul class="c-links">
    ${usedIn.map((u) => (u.block ? `<li><a href="blocks.html#${esc(u.block)}"><span>BLOCK</span>${esc(u.label)}</a></li>` : `<li class="plain">${esc(u.label)}</li>`)).join('')}
    ${by.map((p) => `<li><a href="c.html?c=${p.tag}"><span>${esc(p.code)}</span>${esc(p.name)}</a></li>`).join('')}</ul>`;
}

function prevNext() {
  const link = (t, label) => (t && index.parts[t] ? `<a href="c.html?c=${t}"><span>${label} · ${esc(index.parts[t].code)}</span><strong>${esc(index.parts[t].name)}</strong></a>` : '<span></span>');
  // Same order as the rail: by name inside the library, then on to the neighbouring library.
  const order = index.libs.flatMap(byName);
  const at = order.indexOf(part.tag);
  $('#pn').innerHTML = link(order[at - 1], 'Previous') + link(order[at + 1], 'Next');
}

if (!part) missing(); else render();
