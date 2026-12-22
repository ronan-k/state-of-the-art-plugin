// Blocks: whole screens composed from parts. Each block is a file in docs/blocks/ (same format as an example),
// built into docs/data/blocks/<id>.json and run by the preview frame: frame.html?block=<id>.
import { mountShell, loadBlock, liveFrame, reveal, esc, $ } from './lib.js';
import { bench } from './bench.js';
import { blockSnippet } from './code.js';

const index = await mountShell('blocks');

/* The phone screens in the order a customer lives them, each in the brand and theme it was written for. */
const PHONES = [
  ['assistant', 'bonk', 'light'], ['voice', 'bonk', 'dark'], ['not-sure', 'fern', 'dark'], ['permission', 'bonk', 'light'],
  ['agent-fill', 'fern', 'light'], ['credit-wait', 'segfault', 'dark'], ['receipt', 'bonk', 'light'], ['account-feed', 'overprint', 'light'],
  ['repair-tracker', 'orvelle', 'light'], ['delivery-tracker', 'base', 'light'], ['handoff', 'orvelle', 'light'],
].filter(([id]) => index.blocks.some((b) => b.id === id));
const brandOf = (id) => index.kit.brands.find((b) => b.id === id);
const brandName = (id) => brandOf(id)?.name || id;

$('#b-num').textContent = index.blocks.length;
$('#b-kicker').textContent = `Blocks · ${index.blocks.length} screens · ${index.kit.brands.length} brands · light and dark`;
$('#b-phones-n').textContent = `${PHONES.length} screens`;
$('#b-lines').innerHTML = [
  ['customer', 'CL', 'Customer’s phone', PHONES.length],
  ['operator', 'AG', 'Operator’s desk', 4],
  ['kinetic', 'KI', 'Words become action', 2],
].map(([id, c, n, k]) => `<li><a href="#${id}"><span class="dot"></span><span class="c">${c}</span><span class="n">${n}</span><span class="k">${k}</span></a></li>`).join('');
document.title = `Blocks: ${index.blocks.length} screens built from the parts · ${index.kit.name}`;

/** A bench item from a block's data. */
async function itemOf(id, { brand = '', theme = '' } = {}) {
  const data = await loadBlock(id);
  const ex = data.examples[0];
  const phone = ex.stage === 'phone';
  return {
    id, block: true, ex: ex.id, title: ex.title, note: ex.note, stage: ex.stage, height: ex.height, brand, theme, parts: data.parts, react: ex.react && ((s) => ex.react.replace(/ brand="[a-z]+"/, ` brand="${s.brand || index.kit.defaultBrand}"`)),
    html: (s, folder = index.kit.folder) => blockSnippet(ex, {
      folder, defaultBrand: index.kit.defaultBrand, brand: s.brand, theme: s.theme,
      label: phone ? `${brandName(s.brand || index.kit.defaultBrand)} app: ${ex.title.toLowerCase()}` : '',
    }),
  };
}

/* ---------- the customer's phone: a strip of live screens, one bench ---------- */

const strip = $('#b-strip');
const phoneBench = bench($('#phone-bench'), { index, split: true, widths: false, label: 'Phone screen, live' });
const tiles = new Map();
PHONES.forEach(([id, brand, theme], i) => {
  const b = index.blocks.find((x) => x.id === id);
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'b-tile';
  tile.dataset.id = id;
  const n = `${String(i + 1).padStart(2, '0')} · ${esc(brandName(brand))}`;
  tile.innerHTML = `<span class="win" data-theme="${theme}"></span><span class="cap"><span class="n" title="${n}">${n}</span><strong>${esc(b.title)}</strong></span>`;
  const win = $('.win', tile);
  // The poster shown until the frame has painted: the brand's page colour (light screens) and its accent.
  const [pg, ac] = brandOf(brand)?.swatches || [];
  if (pg && theme !== 'dark') win.style.setProperty('--pg', pg);
  if (ac) win.style.setProperty('--ac', ac);
  const frame = liveFrame(id, { block: true, fit: 'card', brand, theme, scope: 'phone' }, { lazy: true, inert: true, title: `${b.title}, live` });
  win.append(frame.el);
  new ResizeObserver(() => { frame.el.style.transform = `scale(${win.clientWidth / 300})`; }).observe(win);
  strip.append(tile);
  tiles.set(id, tile);
});

// The strip fades at its right edge while more tiles wait off screen.
const more = () => strip.toggleAttribute('data-more', strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 4);
strip.addEventListener('scroll', more, { passive: true });
new ResizeObserver(more).observe(strip);

async function showPhone(id, { scroll = false } = {}) {
  const row = PHONES.find((p) => p[0] === id) || PHONES[0];
  for (const [k, t] of tiles) t.setAttribute('aria-pressed', String(k === row[0]));
  phoneBench.show(await itemOf(row[0], { brand: row[1], theme: row[2] }));
  reveal(tiles.get(row[0]), strip);
  if (scroll) $('#customer').scrollIntoView({ block: 'start' });
}
strip.addEventListener('click', (e) => {
  const t = e.target.closest('.b-tile');
  if (!t) return;
  history.replaceState(null, '', `#${t.dataset.id}`);
  showPhone(t.dataset.id);
});

/* ---------- the desk and the two scenes: one bench each ---------- */

const rest = [
  ['refund-desk', {}, { widths: true, rm: false, label: 'Refund desk, live' }],
  ['run-review', {}, { widths: true, label: 'Run review, live' }],
  ['overnight-queue', {}, { widths: true, label: 'Overnight queue, live' }],
  ['document-workspace', {}, { widths: true, label: 'Document workspace, live' }],
  ['kinetic-scene', { brand: 'bonk' }, { widths: true, label: 'Kinetic scene, live' }],
  ['kinetic-voice', { brand: 'atlas' }, { widths: true, label: 'Voice mode, live' }],
];
for (const [id, own, opt] of rest) {
  const el = document.getElementById(id);
  if (!index.blocks.some((b) => b.id === id)) { el.remove(); continue; }
  // The frame starts when the bench is near the viewport: these are the heaviest things on the page.
  const start = async () => bench(el, { index, ...opt }).show(await itemOf(id, own));
  if ('IntersectionObserver' in window) {
    el.style.minHeight = '480px';
    const io = new IntersectionObserver((entries) => { if (entries.some((x) => x.isIntersecting)) { io.disconnect(); el.style.minHeight = ''; start(); } }, { rootMargin: '700px 0px' });
    io.observe(el);
  } else start();
}

/* ---------- arrive on a block: blocks.html#permission (the part pages link here) ---------- */

const want = location.hash.slice(1);
await showPhone(PHONES.some((p) => p[0] === want) ? want : PHONES[0][0], { scroll: PHONES.some((p) => p[0] === want) });
if (want && document.getElementById(want) && !PHONES.some((p) => p[0] === want)) document.getElementById(want).scrollIntoView({ block: 'start' });
