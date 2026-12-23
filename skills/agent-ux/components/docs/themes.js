// The nine: one live screen that wears each shipped brand, its tokens, its code.
//   themes.html?brand=bonk&theme=dark
// The screen is the builder's (brand-stage.js). The packs come from themes/scoped.css, already loaded here and in the
// frames, so pressing a brand only changes an attribute: nothing is fetched and nothing shows unstyled.
import { mountShell, pageTheme, reveal, esc, $, $$ } from './lib.js';
import { brands, brandInfo } from '../themes/brand.js';
import { CHOREO_NAMES } from '../kinetic/choreo.js';
import { build, report, shown, lowest, encodeHash, shippedSnippet, curvePath, MODES } from './brand-core.js';
import { loadBases, CHOREO_LINES, PARTS_CSS, parts, stageFrame, sceneFrame, sceneOf, wear, plate } from './brand-stage.js';

const params = new URLSearchParams(location.search);
const known = (id) => brands.some((b) => b.id === id);
const view = { brand: known(params.get('brand')) ? params.get('brand') : 'bonk', theme: MODES.includes(params.get('theme')) ? params.get('theme') : '', scope: 'page' };
const theme = () => view.theme || brandInfo(view.brand).mode || pageTheme(); // a brand known by its dark mode opens in it, until the reader picks
const worn = () => ({ id: view.brand, theme: theme() });
const still = matchMedia('(prefers-reduced-motion: reduce)');

const [bases] = await Promise.all([loadBases(), mountShell('brand')]);
const built = Object.fromEntries(brands.map((b) => [b.id, build({ from: b.id, name: b.name }, bases)]));

/* ---------- the picker: radio buttons, so arrow keys are the browser's own ---------- */

const pick = $('#th-pick');
pick.insertAdjacentHTML('beforeend', brands.map((b) => `<label><input type="radio" name="brand" value="${b.id}"${b.id === view.brand ? ' checked' : ''}><i style="--a:${b.swatches[0]};--b:${b.swatches[1]}"></i><span class="n">${esc(b.name)}</span><small>${esc(CHOREO_NAMES[b.id])}</small></label>`).join(''));
pick.addEventListener('change', (e) => show(e.target.value));

/* ---------- the screen ---------- */

const stage = $('#th-stage');
const lockup = () => { const b = brandInfo(view.brand); return { desk: b.desk, name: b.name, logo: b.logoSvg }; };
let scene;
const screen = stageFrame('The parts of the kit in the brand picked', worn(), PARTS_CSS, parts({ scene: true }), {
  onLoad(f) {
    wear(f, worn());
    f.contentWindow.fill(lockup());
    const slot = f.contentDocument.getElementById('scene');
    // The scene keeps its own frame: it measures the page it is in.
    scene = sceneFrame('Kinetic scene', worn(), { doc: f.contentDocument, onLoad: (s) => wear(s, worn()), onHeight: (h) => { if (h > 200) scene.style.height = `${h}px`; } });
    slot.append(scene);
  },
  onHeight: (h) => stage.style.setProperty('--h', `${h}px`),
});
stage.append(screen);

// Up to 900 px the brands sit under the screen (themes.css): there they come after it in the page too, so Tab follows the eye.
// The picker moves, not the screen: a frame that is moved loads again.
const narrow = matchMedia('(max-width: 900px)');
function place() {
  const held = document.activeElement;
  const now = $('.th-now');
  if (narrow.matches) stage.after(pick, now); else stage.before(pick, now);
  if (held !== document.activeElement) held.focus({ preventScroll: true });
}
place();
narrow.addEventListener('change', place);

function play() {
  screen.contentWindow?.replay?.();
  sceneOf(scene)?.restart?.();
  // On a phone the screen is a window: bring the scene into it.
  const doc = screen.contentDocument?.scrollingElement;
  if (doc && doc.scrollHeight > doc.clientHeight + 40) doc.scrollTo({ top: scene.getBoundingClientRect().top + doc.scrollTop - 12, behavior: still.matches ? 'auto' : 'smooth' });
  run();
}
/** The ball of the Motion sample crosses on the brand's own easing and longest duration. */
function run() {
  const ball = $('.th-ball', strip);
  if (!ball || still.matches) return;
  const t = built[view.brand].tokens;
  ball.getAnimations().forEach((a) => a.cancel());
  ball.animate([{ left: '0%' }, { left: '100%' }], { duration: parseFloat(t['dur-3']) * 1.6, easing: t['ease-out'], fill: 'forwards' });
}

/* ---------- tokens ---------- */

const CHIPS = [['fg', 'bg', 'Ink, page'], ['fg-3', 'surface-2', 'Small print'], ['on-ink', 'ink', 'Main button'], ['ink', 'surface', 'Signal'],
  ['costly', 'costly-soft', 'Needs approval'], ['write', 'write-soft', 'Reversible'], ['ok', 'ok-soft', 'Done'], ['fail', 'fail-soft', 'Failed']];
const SHADOWS = { none: 'none', soft: 'soft', hard: 'hard offset' };
const strip = $('#tokens');
const ms = (v) => v.replace('ms', ' ms');
const list = (rows) => `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
function paintStrip() {
  const b = built[view.brand];
  const info = brandInfo(view.brand);
  const t = b.tokens;
  const at = shown(b);
  const mode = theme();
  const { rows } = report(b);
  const live = `data-vg-brand="${view.brand}" data-vg-theme="${mode}"`;
  strip.innerHTML = `
    <div class="th-cell"><h3>Colour</h3><ul class="th-chips">${CHIPS.map(([fg, bg, label]) => { const c = rows.find((r) => r.fg === fg && r.bg === bg)[mode]; return `<li><i style="background:${c.bgColor};color:${c.fgColor}" aria-hidden="true">Aa</i><b>${label}</b><span>${c.ratio.toFixed(1)}:1</span></li>`; }).join('')}</ul></div>
    <div class="th-cell"><h3>Type</h3><div class="th-live th-type" ${live}><p class="d">${esc(info.fonts.display)}</p><p class="s">${esc(info.fonts.body)}. ${esc(info.desk.title)}.</p><p class="m">${esc(info.fonts.mono)} 0123456789</p></div>
      ${list([['Heading', `${t['heading-weight']}, ${at.heads === 'uppercase' ? 'capitals' : 'as written'}`], ['Text size', t['text-md']]])}</div>
    <div class="th-cell"><h3>Shape</h3><div class="th-live th-shape" ${live}><div class="card"><span class="btn">Approve</span></div></div>
      ${list([['Corner', t.radius], ['Line', `${t['border-w']} ${t['border-style']}`], ['Shadow', SHADOWS[at.shadow]]])}</div>
    <div class="th-cell"><h3>Motion</h3><div class="th-live th-motion" ${live}><svg viewBox="0 0 160 72" aria-hidden="true"><path d="${curvePath(t['ease-out'], 160, 72)}"/></svg><div class="track"><i class="th-ball"></i></div></div>
      ${list([['Durations', [1, 2, 3].map((i) => parseFloat(t[`dur-${i}`])).join(' / ') + ' ms'], ['Easing', t['ease-out']], ['Overshoot', info.motion.overshoot]])}</div>`;
}

/* ---------- code ---------- */

const code = plate($('#th-plate'), 'the pack');
function paintCode() {
  const { name } = brandInfo(view.brand);
  $('#th-wear').textContent = `Wear ${name}`;
  code(shippedSnippet(view.brand, view.scope));
  $('#th-scope-note').innerHTML = view.scope === 'element'
    ? 'Everything inside the element wears the brand, whatever the page around it does. <code>data-vg-theme="dark"</code> or <code>"light"</code> forces one.'
    : `The whole page wears it. <code>data-theme="dark"</code> or <code>"light"</code> forces one. <code>setBrand('${view.brand}')</code> from <code>themes/brand.js</code> does the same and remembers it.`;
  for (const b of $$('[data-scope]')) b.setAttribute('aria-pressed', String(b.dataset.scope === view.scope));
  $('#th-build').href = `brand.html#${encodeHash({ from: view.brand })}`;
  // c.html reads the default brand as "no brand": an id it does not know clears the one it remembers.
  $('#th-part').href = `c.html?${new URLSearchParams({ c: 'vg-approval', brand: view.brand === 'base' ? 'default' : view.brand, theme: theme() })}`;
}

/* ---------- side by side ---------- */

$('#th-rows').innerHTML = brands.map((b) => {
  const { tokens: t } = built[b.id];
  const low = MODES.map((m) => lowest(built[b.id], m).ratio.toFixed(1));
  return `<tr data-row="${b.id}"><th scope="row"><button type="button" data-show="${b.id}"><i style="--a:${b.swatches[0]};--b:${b.swatches[1]}"></i>${esc(b.name)}</button></th>
    <td><b data-vg-brand="${b.id}">${esc(b.fonts.display)}</b><small>${esc(b.fonts.body)}</small></td><td class="k">${t.radius}</td><td class="k">${t['border-w']} ${t['border-style']}</td><td>${SHADOWS[shown(built[b.id]).shadow]}</td>
    <td class="k">${[1, 2, 3].map((i) => parseFloat(t[`dur-${i}`])).join(' / ')} ms</td><td class="k">${esc(b.motion.overshoot)}</td><td>${esc(b.motion.press)}</td><td>${esc(CHOREO_NAMES[b.id])}</td><td class="k">${low[0]} light<br>${low[1]} dark</td></tr>`;
}).join('');
// On a phone each brand is read as a card, its values under the column's name (themes.css).
const heads = $$('.th-table thead th').map((th) => th.textContent.trim());
for (const tr of $$('#th-rows tr')) [...tr.cells].forEach((c, i) => { if (i > 1) c.dataset.l = heads[i]; });

/* ---------- everything at once ---------- */

const PLAY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 1.200v9.600L10.500 6z" fill="currentColor"/></svg>';
function paint() {
  const b = brandInfo(view.brand);
  stage.dataset.vgBrand = view.brand;
  stage.dataset.vgTheme = theme();
  wear(screen, worn());
  wear(scene, worn());
  $('#th-name').textContent = b.name;
  $('#th-tag').textContent = b.tagline;
  $('.th-play').innerHTML = `${PLAY}Play “${esc(CHOREO_NAMES[b.id])}”`;
  $('#th-choreo').textContent = CHOREO_LINES[b.id] + (still.matches ? ' Your system asks for less motion, so the scene shows how it ends.' : '');
  for (const el of $$('.th-theme [data-theme]')) el.setAttribute('aria-pressed', String(el.dataset.theme === theme()));
  for (const row of $$('[data-row]')) row.toggleAttribute('data-on', row.dataset.row === view.brand);
  paintStrip();
  paintCode();
}
function show(id) {
  if (id === view.brand) return;
  view.brand = id;
  const input = $(`input[value="${id}"]`, pick);
  input.checked = true;
  reveal(input.closest('label'), pick, 24);
  paint();
  screen.contentWindow?.fill?.(lockup());
  keep();
}
function keep() {
  const q = new URLSearchParams({ brand: view.brand, ...(view.theme && { theme: view.theme }) });
  history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'play') play();
  else if (b.dataset.act === 'copy') code.copy(b);
  else if (b.dataset.scope) { view.scope = b.dataset.scope; paintCode(); }
  else if (b.dataset.show) { show(b.dataset.show); $(`input[value="${view.brand}"]`, pick).focus({ preventScroll: true }); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); }
  else if (b.closest('.th-theme')) { view.theme = b.dataset.theme; paint(); keep(); }
});
document.addEventListener('l-theme', () => { view.theme = ''; paint(); keep(); });
still.addEventListener('change', paint);

paint();
reveal($('input:checked', pick).closest('label'), pick, 24);
