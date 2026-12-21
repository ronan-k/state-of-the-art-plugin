// Home: every part as a live card, grouped by library, with library chips and a text filter.
import { mountShell, searchParts, liveFrame, pageTheme, commandLine, esc, $ } from './lib.js';

const index = await mountShell('parts');
const total = Object.keys(index.parts).length;
const gallery = $('#gallery');
const state = { lib: new URLSearchParams(location.search).get('lib') || '', q: new URLSearchParams(location.search).get('q') || '' };

$('#h-num').textContent = total;
$('#h-kicker').textContent = `Parts catalogue · ${index.libs.length} libraries · Web Components and React`;
document.title = `${index.kit.name}: ${total} parts for agents that act`;

const first = Object.values(index.parts).find((p) => p.registry && p.flagship) || Object.values(index.parts).find((p) => p.registry);
if (first && index.kit.registryBase) $('#h-install').append(commandLine(`npx shadcn@latest add ${index.kit.registryBase}/${first.registry}.json`));
else $('#h-install').remove();

$('#h-lines').innerHTML = index.libs.map((l) => `<li><a href="#lib-${l.id}" data-lib="${l.id}"><span class="dot"></span><span class="c">${l.code}</span><span class="n">${esc(l.name)}</span><span class="k">${l.parts.length}</span></a></li>`).join('');

/* ---------- cards ---------- */

const live = [];
function card(p) {
  const a = document.createElement('a');
  a.className = 'h-card' + (p.flagship ? ' h-flag' : '');
  a.href = `c.html?c=${p.tag}`;
  a.dataset.tag = p.tag;
  a.innerHTML = `<div class="h-stage"></div><div class="h-cap"><strong>${esc(p.name)}</strong><span class="c">${p.flagship ? '<b>Flagship</b>' : ''}${esc(p.code)}</span><p>${esc(p.d)}</p><code>&lt;${esc(p.tag)}&gt;</code></div>`;
  const stage = $('.h-stage', a);
  if (!p.card) {
    stage.innerHTML = '<span class="soon">example on its way</span>';
    return a;
  }
  // Two screens ahead of the reader, so a stage is rarely seen before its part has drawn.
  const frame = liveFrame(p.tag, { fit: 'card', theme: pageTheme(), scope: p.card.stage === 'phone' ? 'phone' : '' }, { lazy: true, margin: '1800px 0px', inert: true, title: `${p.name}, live` });
  // Until the frame has drawn: the part's number and the outline of a part, never an empty box.
  const ph = document.createElement('div');
  ph.className = 'h-ph';
  ph.setAttribute('aria-hidden', 'true');
  ph.innerHTML = `<span class="k">${esc(p.code)}</span><i></i><i></i><i></i><span class="t">&lt;${esc(p.tag)}&gt;</span>`;
  stage.append(frame.el, ph);
  live.push(frame);
  const size = () => {
    const scale = stage.clientHeight / 390;
    frame.el.style.width = Math.ceil(stage.clientWidth / scale) + 'px';
    frame.el.style.transform = `scale(${scale})`;
  };
  new ResizeObserver(size).observe(stage);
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
    ? `<span class="l-label">Next library</span><strong><span class="c">${next.code}</span>${esc(next.name)}</strong><small>${next.parts.length} parts</small>`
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
    $('[data-n]', s.el).textContent = n === s.lib.parts.length ? `${n} parts` : `${n} of ${s.lib.parts.length}`;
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
apply();

document.addEventListener('l-theme', (e) => live.forEach((f) => f.set({ theme: e.detail })));
