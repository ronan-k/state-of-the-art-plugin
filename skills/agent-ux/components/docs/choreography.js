// Motion: the nine brand choreographies and the four moods, played by the real scene in the preview frame.
// Names, mood profiles, sentences and replies are read from the kit's own modules, not typed again here.
import { mountShell, loadPart, codeBlock, esc, $, $$ } from './lib.js';
import { bench } from './bench.js';
import { htmlSnippet, moodScript, wearing } from './code.js';
import { CHOREO_NAMES } from '../kinetic/choreo.js';
import { MOODS, moodWorld, readMood } from '../kinetic/moods.js';
import { worldFor } from '../kinetic/worlds.js';

const index = await mountShell('motion');
const scene = await loadPart('vg-kinetic-scene');
const brandOf = (id) => index.kit.brands.find((b) => b.id === id) || { id, name: id, swatches: [] };

/* What each hook does, in plain words. Order of the hooks: speak, travel, pay, stamp. */
const HOOKS = [
  ['speak', 'How the sentence appears'],
  ['travel', 'How a word gets to where it acts'],
  ['pay', 'How the money moves'],
  ['stamp', 'How “done” lands'],
];
const CHOREO = {
  base: { line: 'A hairline, a dot that runs along it, a ring on the target.', hooks: [
    'Words come up one after another, from faint to full, at an even pace. Nothing moves.',
    'A hairline is drawn from the word to its target, a dot runs along it, and the target gets a ring.',
    'A straight line is drawn from the money to where it goes. The amount ticks up at the far end and the line fades.',
    'The stamp is wiped in from left to right, slightly tilted. No bounce, no sound effect.',
  ] },
  bonk: { line: 'Thrown, squashed, impact stars. The phone jolts.', hooks: [
    'Each word pops up from below, overshoots its size and settles, a beat apart.',
    'The word is thrown: it stretches in flight, squashes when it hits, and stars fly out. The phone jolts.',
    'Nine coins spin out in arcs, one after another. Each landing nudges the phone, then the pile bursts.',
    'The stamp slams down from far too big, squashes on impact, shakes the phone and throws a burst.',
  ] },
  orvelle: { line: 'A needle sews a row of stitches, then the word is written by hand.', hooks: [
    'Each word is written from left to right out of a slight blur. Longer words take longer, like a pen.',
    'A needle sews slowly from the word to its place, leaving a row of stitches. Then the word is written by hand where it acts.',
    'The needle comes back with a coloured thread and sews from the money to its destination. The card glows once, softly, and the stitches fade.',
    'A wax seal comes into focus over more than a second. Nothing hits anything.',
  ] },
  segfault: { line: 'Glitch out, teleport, typed at the target with a cursor.', hooks: [
    'The sentence is typed, one character at a time, in hard steps.',
    'The word glitches out where it stood and reappears at its target, typed character by character behind a block cursor.',
    'A progress bar in square brackets fills in ten steps, then blinks twice.',
    'The stamp flickers on like a status line: on, off, on, one pixel to the right, still. It does not rotate.',
  ] },
  overprint: { line: 'A paper cut-out slid flat, printed off register.', hooks: [
    'Each word lands with a second ink slightly off register, which snaps into place.',
    'The word is a paper cut-out slid flat across the table: a straight line, a small turn, no arc. Then a second plate lands off register and snaps in.',
    'Four tickets slide across one after another and stack a little askew.',
    'A rubber stamp: down fast and tilted, pressed a touch too far with a ring of ink, then released.',
  ] },
  fern: { line: 'The word comes apart into petals that drift and re-form.', hooks: [
    'Words surface slowly out of a blur, rising a little, with long pauses between them.',
    'The word comes apart into a few petals that ride a breeze to where they act, and gather back into the word.',
    'Six seeds drift across on a wavering path, then one ripple spreads where they land.',
    'The seal blooms: it grows from slightly small and soft while a ring opens around it.',
  ] },
  wobble: { line: 'A trampoline, a high arc, a jelly squish.', hooks: [
    'Each word drops in like a gummy: it squashes on the floor, stretches back up and wobbles to rest.',
    'A small trampoline pops up under the word. The word crouches, is thrown on a high arc, lands with a jelly squish and one little hop; candy bits splash out.',
    'A gumball machine pops up and a candy chute curls down to where the money goes. Gumballs roll down faster and faster, bounce at the bottom and pop in.',
    'A big sticker is peeled off its backing, swung over and slapped on. Sprinkles fly and the number wobbles.',
  ] },
  atlas: { line: 'Taxi, take-off behind a tiny plane, a lit runway.', hooks: [
    'A departures board: every word flips through a few flaps before it settles.',
    'The word taxis along a runway line, takes off behind a tiny plane that lays a dotted path, banks into the climb and the descent, and lands on a lit runway.',
    'A boarding pass slides up. Two tugs, then its stub tears along the perforation and flies to where the money goes.',
    'A passport stamp comes down from above, hits and lifts away. The visa is left in ink, dated today.',
  ] },
  lapcount: { line: 'Recorded, cut into clips, slid along a timeline. One speed, hard stops.', hooks: [
    'The sentence is recorded. A playhead crosses the timeline at one speed, the voice is drawn behind it, and each word lights when it is reached.',
    'The word is cut out of the recording as a clip: violet to look up, green to change, amber to wait. It drops onto its own lane, slides along it and stops dead on a tick at its target. The clip that costs money stops at a marker, and the playhead stops with it until you hold to approve.',
    'The playhead leaves the marker and runs to the end. On the phone, a graph fills in steps as the money goes across.',
    'The playhead crosses the result once and leaves it printed. No tilt, no bounce. Undo runs it all backward, counter included.',
  ] },
};
const ORDER = Object.keys(CHOREO_NAMES).filter((id) => CHOREO[id] && index.kit.brands.some((b) => b.id === id));
const params = new URLSearchParams(location.search);
const page = {
  brand: ORDER.includes(params.get('brand')) ? params.get('brand') : 'bonk',
  mood: MOODS[params.get('mood')] ? params.get('mood') : 'hurried',
};
const exOf = (want) => (scene.examples.find((e) => e.id === want) || scene.examples.find((e) => e.card) || scene.examples[0]).id;
const sync = () => {
  const q = new URLSearchParams();
  if (page.brand !== 'bonk') q.set('brand', page.brand);
  if (page.mood !== 'hurried') q.set('mood', page.mood);
  history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash);
};

/* ---------- choreographies ---------- */

const board = $('#m-board');
board.innerHTML = ORDER.map((id, i) => {
  const b = brandOf(id);
  return `<li><button type="button" class="m-row" role="radio" data-brand="${id}"><span class="i">${String(i + 1).padStart(2, '0')}</span><span class="t">${esc(CHOREO_NAMES[id])}</span><span class="w"><i style="--a:${b.swatches[0]};--b:${b.swatches[1]}"></i><span>${esc(b.name)}</span></span><span class="d">${esc(CHOREO[id].line)}</span></button></li>`;
}).join('');

/** The scene as copied: in the brand and theme on show, by the same function as the part pages. */
const sceneHtml = (id, s, folder = index.kit.folder) => htmlSnippet(scene, scene.examples.find((e) => e.id === id), {}, { folder, wear: { brand: s.brand, theme: s.theme, defaultBrand: index.kit.defaultBrand } });
const sceneReact = (s, mood = '') => {
  const w = wearing({ brand: s.brand, theme: s.theme, defaultBrand: index.kit.defaultBrand });
  const tag = `<VgKineticScene brand="${s.brand || index.kit.defaultBrand}"${mood ? ` mood="${mood}"` : ''} className="block w-full" />`;
  const css = w ? `import "@/${scene.install.target.replace(/\/[^/]+$/, '')}/kit/themes/scoped.css"; // the brands: registry item agent-ux-themes\n` : '';
  return `"use client";\nimport { VgKineticScene } from "@/${scene.install.target.replace(/\.tsx$/, '')}";\n${css}\nexport default function Scene() {\n  return ${w?.dark ? `(\n    <div data-vg-brand="${w.brand}" data-vg-theme="dark">\n      ${tag}\n    </div>\n  )` : tag};\n}\n`;
};
const sceneItem = () => ({
  id: 'vg-kinetic-scene', block: false, ex: exOf('refund'), stage: 'flush', brand: page.brand,
  title: `${CHOREO_NAMES[page.brand]}, worn by ${brandOf(page.brand).name}`,
  note: `${CHOREO[page.brand].line} The scene loops by itself; Replay starts it again from the sentence, Reduced motion shows what a customer who asked for less motion gets.`,
  html: (s, folder) => sceneHtml(exOf('refund'), s, folder),
  react: (s) => sceneReact(s),
});

function paintChoreo() {
  for (const b of $$('.m-row', board)) { const on = b.dataset.brand === page.brand; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }
  $('#m-hooks-title').textContent = `${CHOREO_NAMES[page.brand][0].toUpperCase()}${CHOREO_NAMES[page.brand].slice(1)}: four hooks`;
  $('#m-hooks').innerHTML = HOOKS.map(([k, h], i) => `<li><span class="k">${String(i + 1).padStart(2, '0')} · ${k}</span><h3>${esc(h)}</h3><p>${esc(CHOREO[page.brand].hooks[i])}</p></li>`).join('');
}

let moodBench = null;
function setBrand(id, from) {
  if (!ORDER.includes(id) || id === page.brand) return;
  page.brand = id;
  paintChoreo();
  paintSays();
  if (from !== stage) { stage.state.brand = id === 'base' ? '' : id; stage.show(sceneItem(), { keep: true }); }
  if (moodBench && from !== moodBench) { moodBench.state.brand = id === 'base' ? '' : id; moodBench.show(moodItem(), { keep: true }); }
  sync();
}
/* The scene is drawn for about 1000 px (sentence left, phone right) and is about 860 px tall at any width.
   In a narrower column it is scaled down whole rather than restacked, so the first screen shows it playing.
   Under 640 px it keeps its own one-column phone layout at full size. The bench sets the frame's height;
   this only adds width, scale and a negative margin, and writes only what changed. */
const BASE = 1000;
function fit(host) {
  const sheet = $('.c-sheet', host);
  if (!sheet) return;
  const apply = () => {
    const f = $('iframe', sheet);
    if (!f) return;
    const w = sheet.clientWidth;
    const s = w >= 640 && w < BASE ? Math.round((w / BASE) * 1000) / 1000 : 1;
    const h = parseFloat(f.style.height) || 0;
    const want = s < 1 ? { width: `${BASE}px`, transform: `scale(${s})`, marginBottom: `${-Math.round(h * (1 - s))}px` } : { width: '', transform: '', marginBottom: '' };
    for (const [k, v] of Object.entries(want)) if (f.style[k] !== v) f.style[k] = v;
  };
  new MutationObserver(apply).observe(sheet, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  new ResizeObserver(apply).observe(sheet);
  apply();
}

const stage = bench($('#m-stage'), { index, widths: false, label: 'Choreography, live', onChange: (s) => setBrand(s.brand || 'base', stage) });
stage.show(sceneItem());
fit($('#m-stage'));
paintChoreo();

function radios(group, pick) {
  group.addEventListener('click', (e) => { const b = e.target.closest('.m-row'); if (b) pick(b); });
  group.addEventListener('keydown', (e) => {
    const items = $$('.m-row', group);
    const at = items.indexOf(document.activeElement);
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d || at < 0) return;
    e.preventDefault();
    const next = items[(at + d + items.length) % items.length];
    next.focus();
    pick(next);
  });
}
radios(board, (b) => setBrand(b.dataset.brand));

$('#m-code').append(codeBlock(`// kinetic/choreo.js: one entry per brand in each of four tables.
import { choreo } from './${index.kit.folder}/kinetic/choreo.js';

const c = choreo('atlas');     // { name: 'flight', speak, travel, pay, stamp }

c.speak(scene, words);          // returns how long the sentence takes, in ms
await c.travel(scene, ctx);     // ctx: the word, where it stands, where it acts, its risk tier
await c.pay(scene, from, to, run, symbol, profile);
c.stamp(scene, stampEl, profile);

// Inside a hook, animate through the recorder so Undo can play it backward:
scene._a(el, keyframes, { duration: 420, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });`));

/* ---------- moods ---------- */

const PROFILE = [['tempo', 'Durations'], ['flight', 'Flight time'], ['squash', 'Squash'], ['stretch', 'Stretch'], ['tilt', 'Tilt'], ['lift', 'Arc height']];
const moodsEl = $('#m-moods');
moodsEl.innerHTML = Object.entries(MOODS).map(([id, m], i) => `<li><button type="button" class="m-row" role="radio" data-mood="${id}"><span class="i">${String(i + 1).padStart(2, '0')}</span><span class="t">${esc(m.label)}</span><span class="f">${esc(m.feel)}</span>
  <span class="m-profile" role="img" aria-label="${esc(PROFILE.map(([k, l]) => `${l} times ${m.motion[k]}`).join(', '))}">${PROFILE.map(([k, l]) => `<span>${l}</span><span class="bar"><i style="width:${Math.min(100, (m.motion[k] / 1.6) * 100)}%"></i></span><span>×${m.motion[k]}</span>`).join('')}</span></button></li>`).join('');

const marked = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function paintSays() {
  const w = worldFor(page.brand);
  $('#m-says-title').textContent = `What is said at ${brandOf(page.brand).name}`;
  $('#m-says').innerHTML = Object.entries(MOODS).map(([id, m]) => {
    const mw = moodWorld(w, id);
    return `<tr${id === page.mood ? ' aria-current="true"' : ''}><td>${esc(m.label)}</td><td>${marked(mw.sentence)}</td><td>${esc(mw.doneMsg || '')}</td></tr>`;
  }).join('');
}
const moodItem = () => ({
  id: 'vg-kinetic-scene', block: false, ex: exOf(page.mood === 'relaxed' ? 'refund' : page.mood), stage: 'flush', brand: page.brand,
  title: `${MOODS[page.mood].label}: ${MOODS[page.mood].feel}`,
  note: page.mood === 'relaxed' ? 'The brand’s own sentence and its own tempo, unchanged.' : 'Same brand, same story. Compare the sentence, how long a word stays in the air, and how hard it lands.',
  html: (s, folder) => `${sceneHtml(exOf(page.mood === 'relaxed' ? 'refund' : page.mood), s, folder)}\n\n${moodScript(folder || index.kit.folder)}`,
  react: (s) => sceneReact(s, page.mood === 'relaxed' ? '' : page.mood),
});
function paintMoods() {
  for (const b of $$('.m-row', moodsEl)) { const on = b.dataset.mood === page.mood; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }
  paintSays();
}
function setMood(id) {
  if (!MOODS[id]) return;
  page.mood = id;
  paintMoods();
  moodBench?.show(moodItem(), { keep: true });
  sync();
}
radios(moodsEl, (b) => setMood(b.dataset.mood));
paintMoods();

// The second scene starts when its section is near: two scenes playing at once is enough.
const moodHost = $('#m-mood-stage');
const startMoods = () => {
  moodBench = bench(moodHost, { index, widths: false, label: 'Mood, live', onChange: (s) => setBrand(s.brand || 'base', moodBench) });
  moodBench.show(moodItem());
  fit(moodHost);
};
if ('IntersectionObserver' in window) {
  moodHost.style.minHeight = '480px';
  const io = new IntersectionObserver((entries) => { if (entries.some((x) => x.isIntersecting)) { io.disconnect(); moodHost.style.minHeight = ''; startMoods(); } }, { rootMargin: '600px 0px' });
  io.observe(moodHost);
} else startMoods();

$('#m-read').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = e.currentTarget.say.value.trim() || e.currentTarget.say.placeholder;
  const r = readMood(text);
  $('output', e.currentTarget).innerHTML = `Read as <b>${esc(MOODS[r.id].label.toLowerCase())}</b>, so the reply moves ${esc(MOODS[r.id].feel)}${r.cues.length ? `: the message ${esc(r.cues.join(', '))}.` : '.'}`;
  setMood(r.id);
});
