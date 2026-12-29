// The brand builder page: controls on the left, real parts wearing the brand on the right, the pack below.
// The logic (state, address, contrast, CSS) is in brand-core.js, the live screen in brand-stage.js. The stage frames hold a <style> with the very text
// the reader copies, so what is shown and what is taken away cannot differ, and a change needs no reload.
import { mountShell, copyText, say, pageTheme, esc, $, $$ } from './lib.js';
import { brands, brandInfo } from '../themes/brand.js';
import { CHOREO_NAMES } from '../kinetic/choreo.js';
import { MOODS } from '../kinetic/moods.js';
import { COLOURS, MODES, STACKS, RANGES, TEXT_MIN, sanitize, encodeHash, decodeHash, build, report, fixContrast, randomState, snippets, brandEntry, shown, curvePath } from './brand-core.js';
import { loadBases, CHOREO_LINES, PARTS_CSS, parts, stageFrame, sceneFrame, sceneOf, wear, plate } from './brand-stage.js';

await mountShell('brand');

const bases = await loadBases();

const narrow = matchMedia('(max-width: 900px)');
const view = { view: 'parts', theme: narrow.matches ? pageTheme() : 'both', width: 'phone', scope: 'element', mood: 'relaxed' };
let state = decodeHash(location.hash) || sanitize({ from: 'bonk', name: 'My brand' });
let brand = build(state, bases);

/* ---------- history ---------- */

const past = [];
const future = [];
let lastKey = '';
let lastAt = 0;
/** Change the brand. Moves of one control in quick succession are one step to undo. */
function change(next, key = '') {
  const s = sanitize(next);
  if (encodeHash(s) === encodeHash(state)) return;
  const now = performance.now();
  if (!key || key !== lastKey || now - lastAt > 900) { past.push(state); if (past.length > 200) past.shift(); }
  future.length = 0;
  lastKey = key;
  lastAt = now;
  state = s;
  schedule();
}
function travel(from, to, word) {
  if (!from.length) return;
  to.push(state);
  state = from.pop();
  lastKey = '';
  schedule();
  say(word);
}

/* ---------- controls ---------- */

const opt = (value, label) => `<option value="${esc(value)}">${esc(label)}</option>`;
const slider = (id, label) => { const r = RANGES[id]; return `<div class="bb-f bb-slide"><label for="bb-${id}">${label}</label><output for="bb-${id}" id="bb-${id}-o"></output><input type="range" id="bb-${id}" data-num="${id}" min="${r.min}" max="${r.max}" step="${r.step}"></div>`; };
const seg = (id, label, items) => `<fieldset class="bb-f bb-pick"><legend>${label}</legend><div class="bb-radios">${items.map(([v, l]) => `<label><input type="radio" name="${id}" value="${v}"><span>${l}</span></label>`).join('')}</div></fieldset>`;
const hexField = (c, mode) => `<span class="bb-hex"><input type="color" data-colour="${c.id}" data-mode="${mode}" aria-label="${c.label}, ${mode}"><input type="text" data-hex="${c.id}" data-mode="${mode}" maxlength="7" spellcheck="false" autocapitalize="off" aria-label="${c.label}, ${mode}, hex"></span>`;
const swatch = (b) => `<i style="--a:${b.swatches[0]};--b:${b.swatches[1]}"></i>`;

$('#bb-from').innerHTML = brands.map((b) => `<label title="${esc(b.name)}"><input type="radio" name="from" value="${b.id}" aria-label="${esc(b.name)}">${swatch(b)}</label>`).join('');

const GROUPS = [
  ['colour', 'Colour', 'light and dark', `
    <div class="bb-colours">
      <p class="bb-cols" aria-hidden="true"><span></span><span>Light</span><span>Dark</span></p>
      ${COLOURS.map((c) => `<div class="bb-colour" role="group" aria-label="${c.label}"><p><b>${c.label}</b><small>${c.hint}</small></p>${MODES.map((m) => hexField(c, m)).join('')}</div>`).join('')}
    </div>
    <p class="bb-small">Second text, wells, rules, tints and hover follow from these.</p>
    <table class="bb-contrast"><caption>Contrast, text on background <small>needs ${TEXT_MIN}:1</small></caption>
      <thead><tr><th scope="col">Pair</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody id="bb-pairs"></tbody></table>`],
  ['type', 'Type', 'system fonts only', `
    <div class="bb-f"><label for="bb-head">Headings</label><select id="bb-head" data-pick="head"></select></div>
    <div class="bb-f"><label for="bb-body">Text</label><select id="bb-body" data-pick="body"></select></div>
    ${slider('weight', 'Heading weight')}${slider('track', 'Heading tracking')}
    ${seg('heads', 'Heading case', [['none', 'As written'], ['uppercase', 'Capitals']])}
    ${seg('labels', 'Label case', [['none', 'As written'], ['uppercase', 'Capitals'], ['lowercase', 'Lower']])}`],
  ['shape', 'Shape', 'corners, lines, depth', `
    ${slider('radius', 'Corner')}${slider('border', 'Line')}
    ${seg('shadow', 'Shadow', [['none', 'None'], ['soft', 'Soft'], ['hard', 'Hard offset']])}`],
  ['motion', 'Motion', 'pace, easing, choreography', `
    ${slider('speed', 'Durations')}
    <fieldset class="bb-f bb-pick"><legend>Easing and press</legend><div class="bb-eases">${brands.map((b) => {
      const t = { ...bases.defaults.base, ...bases.packs[b.id].base };
      return `<label><input type="radio" name="ease" value="${b.id}"><span><svg viewBox="0 0 64 40" aria-hidden="true"><path d="${curvePath(t['--vg-ease-out'])}"/></svg>${esc(b.motion.personality)}</span></label>`;
    }).join('')}</div></fieldset>
    <fieldset class="bb-f bb-pick"><legend>Choreography of the scene</legend><div class="bb-chor">${brands.map((b) => `<label><input type="radio" name="choreo" value="${b.id}"><span>${esc(CHOREO_NAMES[b.id])}</span></label>`).join('')}</div></fieldset>
    ${seg('mood', 'Preview a customer who is <small>not part of the pack</small>', Object.entries(MOODS).map(([id, m]) => [id, esc(m.label)]))}`],
];
$('#bb-groups').innerHTML = GROUPS.map(([id, title, note, body], i) => `<details class="bb-group" id="bb-g-${id}"${!narrow.matches || i === 0 ? ' open' : ''}><summary><span class="dot" aria-hidden="true"></span><h2>${title}</h2><small>${note}</small></summary><div class="bb-in">${body}</div></details>`).join('');

const panel = $('#bb-panel');
panel.addEventListener('submit', (e) => e.preventDefault());
const setColour = (id, mode, hex, key) => change({ ...state, [mode]: { ...state[mode], [id]: hex } }, key);
panel.addEventListener('input', (e) => {
  const t = e.target;
  const d = t.dataset;
  if (t.id === 'bb-name') change({ ...state, name: t.value }, 'name');
  else if (d.colour) setColour(d.colour, d.mode, t.value, `${d.mode}.${d.colour}`);
  else if (d.hex) {
    const v = t.value.trim().replace(/^#?/, '#');
    const ok = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
    t.toggleAttribute('aria-invalid', !ok);
    if (ok) setColour(d.hex, d.mode, v, `${d.mode}.${d.hex}`);
  } else if (d.num) change({ ...state, [d.num]: t.value }, d.num);
  else if (d.pick) change({ ...state, [d.pick]: t.value || undefined }, d.pick);
  else if (t.name === 'from') change({ from: t.value, name: state.name });
  else if (t.name === 'mood') { view.mood = t.value; showScene(); paintScene(); }
  else if (t.type === 'radio') { if (t.name === 'choreo' || t.name === 'ease') showScene(); change({ ...state, [t.name]: t.value }); }
});
// A hex left half-typed goes back to the colour in use.
panel.addEventListener('focusout', (e) => { if (e.target.dataset.hex) { e.target.removeAttribute('aria-invalid'); paintControls(); } if (e.target.id === 'bb-name') paintControls(); });

function paintControls() {
  const at = shown(brand);
  const active = document.activeElement;
  const put = (el, v) => { if (el.value !== v && !(el === active && el.type === 'text')) el.value = v; };
  put($('#bb-name'), state.name);
  $('#bb-id').textContent = brand.id;
  $('#bb-from-name').textContent = brandInfo(state.from).name;
  $('#bb-shipped').href = `themes.html?brand=${state.from}`;
  $('#bb-shipped').textContent = `See ${brandInfo(state.from).name} as it ships`;
  for (const el of $$('[data-colour]', panel)) put(el, brand.colours[el.dataset.mode][el.dataset.colour]);
  for (const el of $$('[data-hex]', panel)) put(el, brand.colours[el.dataset.mode][el.dataset.hex]);
  const unit = { weight: (v) => v, track: (v) => `${v} em`, radius: (v) => `${v} px`, border: (v) => `${v} px`, speed: (v) => `× ${v}` };
  for (const k of Object.keys(RANGES)) {
    const el = $(`#bb-${k}`);
    put(el, String(at[k]));
    el.style.setProperty('--at', (at[k] - RANGES[k].min) / (RANGES[k].max - RANGES[k].min));
    $(`#bb-${k}-o`).textContent = unit[k](at[k]);
  }
  const own = { head: brandInfo(state.from).fonts.display, body: brandInfo(state.from).fonts.body };
  for (const el of $$('[data-pick]', panel)) {
    const first = `As ${brandInfo(state.from).name}: ${own[el.dataset.pick]}`;
    if (el.options[0]?.text !== first) el.innerHTML = opt('', first) + Object.entries(STACKS).map(([k, f]) => opt(k, f.label)).join('');
    el.value = state[el.dataset.pick] || '';
  }
  for (const [name, v] of Object.entries({ from: state.from, heads: at.heads, labels: at.labels, shadow: at.shadow, ease: at.ease, choreo: at.choreo, mood: view.mood })) {
    for (const el of $$(`input[name="${name}"]`, panel)) el.checked = el.value === v;
  }
  $('[data-act="undo"]').disabled = !past.length;
  $('[data-act="redo"]').disabled = !future.length;
}

let warned = '';
function paintContrast() {
  const r = report(brand);
  const cell = (row, m) => { const c = row[m]; return `<td${c.pass ? '' : ' class="bad"'}><i style="background:${c.bgColor};color:${c.fgColor}" aria-hidden="true">Aa</i><span>${c.ratio.toFixed(1)}</span>${c.pass ? '' : `<em>under ${row.min}</em>`}</td>`; };
  $('#bb-pairs').innerHTML = r.rows.map((row) => `<tr><th scope="row">${esc(row.label)}</th>${MODES.map((m) => cell(row, m)).join('')}</tr>`).join('');
  const lines = [...r.failing.map((f) => `${f.text} in ${f.mode}, needs ${f.min}:1`), ...r.close.map((f) => `${f.text} in ${f.mode}`)];
  const key = lines.join('|');
  if (key === warned) return;
  warned = key;
  const n = r.failing.length;
  const head = n ? `${n} ${n === 1 ? 'pair is' : 'pairs are'} hard to read` : 'Two statuses look alike';
  $('#bb-warn').innerHTML = lines.length
    ? `<b>${head}</b><ul>${lines.slice(0, 3).map((l) => `<li>${esc(l)}</li>`).join('')}${lines.length > 3 ? `<li>and ${lines.length - 3} more, in the table under Colour</li>` : ''}</ul>${n ? '<button type="button" data-act="fix">Move them until they read</button>' : ''}`
    : `<p><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.500 3.200 3.300L13 4.500" fill="none" stroke="currentColor" stroke-width="2"/></svg>Every text pair reads, light and dark.</p>`;
  $('#bb-warn').toggleAttribute('data-bad', lines.length > 0);
}

/* ---------- the stage ---------- */

const worn = (theme) => ({ id: brand.id, css: brand.scopedCss, theme });
/** The heading on the screen is the brand's name; the case is the kit's own sample. */
const { desk } = brandInfo('base');
function dress(el, theme) {
  wear(el, worn(theme));
  const h1 = el.contentDocument?.getElementById('title');
  if (h1 && h1.textContent !== brand.name) h1.textContent = brand.name;
}

const sheets = Object.fromEntries(MODES.map((mode) => {
  const box = document.createElement('figure');
  box.className = 'bb-sheet';
  box.dataset.mode = mode;
  box.innerHTML = `<figcaption>${mode}</figcaption>`;
  const el = stageFrame(`Parts in your brand, ${mode}`, worn(mode), PARTS_CSS, parts(), {
    onLoad: (f) => { f.contentWindow.fill({ desk, title: brand.name }); dress(f, mode); },
    onHeight: (h) => { el.style.setProperty('--h', `${h}px`); },
  });
  box.append(el);
  $('#bb-sheets').append(box);
  return [mode, { box, el }];
}));

/* The kinetic scene is drawn for about 1000 px; its frame is scaled whole, as on the Motion page. */
const SCENE_W = 1000;
const well = $('.bb-scene-well');
let sceneH = 860;
const sceneTheme = () => (view.theme === 'both' ? pageTheme() : view.theme);
const sceneEl = sceneFrame('Kinetic scene in your brand', worn(sceneTheme()), {
  brand: brand.choreo, onLoad: (f) => dress(f, sceneTheme()), onHeight: (h) => { if (h > 200) { sceneH = h; fitScene(); } },
});
well.append(sceneEl);
function fitScene() {
  const w = well.clientWidth;
  if (!w) return;
  const small = w < 480;
  const s = small ? 1 : w / SCENE_W;
  Object.assign(sceneEl.style, { width: small ? '100%' : `${SCENE_W}px`, height: `${sceneH}px`, transform: small ? '' : `scale(${s})` });
  well.style.height = small ? '' : `${Math.round(sceneH * s)}px`;
}
new ResizeObserver(fitScene).observe(well);

let moves = '';
let restartIn = 0;
function paintScene() {
  const el = sceneOf(sceneEl);
  const mood = view.mood === 'relaxed' ? '' : view.mood;
  if (el) {
    const theme = sceneTheme();
    const body = sceneEl.contentDocument.body;
    if (body.dataset.vgTheme !== theme) body.dataset.vgTheme = theme;
    // A new choreography or mood restarts the scene by itself; new timing needs asking, once the slider rests.
    if (el.getAttribute('brand') !== brand.choreo) el.setAttribute('brand', brand.choreo);
    if ((el.getAttribute('mood') || '') !== mood) { if (mood) el.setAttribute('mood', mood); else el.removeAttribute('mood'); }
  }
  const t = brand.tokens;
  const now = [t['dur-1'], t['dur-2'], t['dur-3'], t['ease-out'], brand.state.ease].join();
  if (moves && now !== moves) { clearTimeout(restartIn); restartIn = setTimeout(replay, 350); }
  moves = now;
  $('#bb-choreo-name').textContent = CHOREO_NAMES[brand.choreo];
  $('#bb-choreo-line').textContent = CHOREO_LINES[brand.choreo];
  $('#bb-choreo-note').textContent = `The story and the logo in the phone are ${brandInfo(brand.choreo).name}’s; colour, type, shape and timing are yours.`;
  const longest = parseFloat(t['dur-3']) || 1;
  $('#bb-times').innerHTML = [['dur-1', 'press, tick'], ['dur-2', 'open, close'], ['dur-3', 'arrive']].map(([k, l]) => `<div><dt>${l}</dt><dd><i style="width:${Math.max(4, (parseFloat(t[k]) / longest) * 100)}%"></i><span>${t[k].replace('ms', ' ms')}</span></dd></div>`).join('');
}
function replay() {
  for (const { el } of Object.values(sheets)) el.contentWindow?.replay?.();
  sceneOf(sceneEl)?.restart?.();
}
/** On a phone the stage shows one thing at a time: a choice of motion brings the scene. */
function showScene() { if (narrow.matches && view.view !== 'scene') { view.view = 'scene'; paintView(); } }

const stage = $('.bb-stage');
function paintView() {
  stage.dataset.view = view.view;
  stage.dataset.theme = view.theme;
  stage.dataset.width = view.width;
  for (const k of ['view', 'theme', 'width']) for (const b of $$(`button[data-${k}]`, stage)) b.setAttribute('aria-pressed', String(b.dataset[k] === view[k]));
  for (const b of $$('[data-scope]')) b.setAttribute('aria-pressed', String(b.dataset.scope === view.scope));
}
stage.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  const k = b && ['view', 'theme', 'width'].find((x) => b.dataset[x]);
  if (!k) return;
  view[k] = b.dataset[k];
  paintView();
  if (k === 'theme') paintScene();
});
document.addEventListener('l-theme', () => { if (narrow.matches) { view.theme = pageTheme(); paintView(); } paintScene(); });

/* ---------- output ---------- */

const plates = { css: plate($('#bb-css'), 'the brand pack'), register: plate($('#bb-register'), 'register'), select: plate($('#bb-select'), 'select'), entry: plate($('#bb-entry'), 'the entry for themes/brand.js'), moves: plate($('#bb-moves'), 'the scene') };
function paintOutput() {
  const page = view.scope === 'page';
  const s = snippets(brand, view.scope);
  plates.css(page ? brand.css : brand.scopedCss);
  plates.register(s.register);
  plates.select(s.select);
  plates.entry(brandEntry(brand));
  plates.moves(`<vg-kinetic-scene brand="${brand.choreo}"></vg-kinetic-scene>`);
  $('#bb-file').textContent = `themes/${brand.id}.css`;
  $('#bb-scope-note').innerHTML = page
    ? 'The shape of the shipped packs. With step 3, the brand switcher and <code>setBrand()</code> offer it too.'
    : 'Everything inside the element wears the brand. Add <code>data-vg-theme="dark"</code> or <code>"light"</code> to force one. The pack goes after <code>scoped.css</code>.';
}
$('#output').addEventListener('click', (e) => { const b = e.target.closest('[data-scope]'); if (b) { view.scope = b.dataset.scope; paintView(); paintOutput(); } });

/* ---------- everything at once ---------- */

let queued = 0;
let saveIn = 0;
function schedule() { queued ||= requestAnimationFrame(() => { queued = 0; paint(); }); }
function paint() {
  brand = build(state, bases);
  for (const [mode, { el }] of Object.entries(sheets)) dress(el, mode);
  dress(sceneEl, sceneTheme());
  paintControls();
  paintContrast();
  paintScene();
  paintOutput();
  clearTimeout(saveIn);
  saveIn = setTimeout(save, 250); // browsers refuse a new address on every pixel of a drag
}
const save = () => { clearTimeout(saveIn); history.replaceState(null, '', `#${encodeHash(state)}`); };
addEventListener('hashchange', () => { const s = decodeHash(location.hash); if (s) change(s); });

const ACTS = {
  random: () => { change(randomState(bases, { name: state.name })); say('A new brand, every text pair readable'); },
  undo: () => travel(past, future, 'Undone'),
  redo: () => travel(future, past, 'Redone'),
  reset: () => { change({ from: state.from, name: state.name }); say(`Back to ${brandInfo(state.from).name}`); },
  fix: () => { change(fixContrast(state, bases)); say('Colours moved until every pair reads'); $('[data-act="undo"]').focus(); },
  replay,
  share: (b) => { save(); copyText(location.href, b); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) ACTS[b.dataset.act](b); });
addEventListener('keydown', (e) => {
  if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || e.target.matches?.('input[type="text"], textarea')) return;
  e.preventDefault();
  if (e.shiftKey) ACTS.redo(); else ACTS.undo();
});

paintView();
paint();
clearTimeout(saveIn); // an untouched page keeps its plain address
