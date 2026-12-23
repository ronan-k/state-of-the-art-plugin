// The chooser: every element of the inventory with live variations, one pick and one note each, and an export to apply elsewhere.
// Picks stay in this browser (localStorage). Data contract: README.md.
import { scoped, COMMON, folder, zip } from './export.js';
import CONSEILS from './conseils.js';

import { ENSEMBLES, VITRINE, ESSENTIEL } from './ensembles.js';

const FILES = ['dispositions', 'ecrans', 'maison', 'compte', 'assistant', 'gestes', 'boutons', 'points', 'saisie', 'textes', 'listes', 'retours', 'couches', 'attente'];
const loaded = await Promise.all(FILES.map((f) => import(`./data/${f}.js`).then((m) => m.default, (e) => { console.warn(f, e.message); return null; })));
const SECTIONS = loaded.filter(Boolean);
// French keeps its signs and units on the line of the word they follow.
const colle = (t) => t?.replace(/ ([:;!?»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (px|ms|s|min|h|g|kg|cl|ml|cm)\b/g, '$1\u00a0$2');
const LIST = SECTIONS.flatMap((s) => s.items.map((it) => ({ ...it, spec: colle(it.spec), trigger: colle(it.trigger), variants: it.variants.map((v) => ({ ...v, idea: colle(v.idea) })), key: `${s.id}/${it.id}`, section: s })));
const BY = new Map(LIST.map((x) => [x.key, x]));

const KEY = 'choisir-v1';
const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const db = { choix: {}, notes: {}, accent: '#1f6f5c', r: 6, nuit: false, ...stored() };
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const picked = (it) => it.variants.find((v) => v.id === db.choix[it.key]);
const here = () => decodeURIComponent(location.hash.slice(1));

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const light = (c) => { const [r, g, b] = c.map((x) => { const v = x / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// On the dark surface a deep accent would vanish: it is lightened just enough to stand out (4:1).
function accentNow() {
  let c = rgb(db.accent);
  if (db.nuit) while ((light(c) + 0.05) / (light(rgb('#1b1e1d')) + 0.05) < 4) c = c.map((x) => Math.round(x + (255 - x) * 0.08));
  return c;
}
function theme() {
  const s = document.documentElement.style;
  const c = accentNow();
  s.setProperty('--accent', `rgb(${c})`);
  s.setProperty('--accent-ink', light(c) > 0.179 ? '#000' : '#fff');
  s.setProperty('--r', `${db.r}px`);
  document.documentElement.toggleAttribute('data-nuit', db.nuit);
  $('#nuit').setAttribute('aria-pressed', db.nuit);
}

const source = (it, v) => {
  if (v.url) return new URL(v.url, location.href).href;
  const x = scoped(it.key, v);
  return [`<!-- HTML -->\n${x.html}`, `/* CSS */\n${x.css}`, x.js && `// JS\n${x.js}`].filter(Boolean).join('\n\n');
};
const BASE = '*,::before,::after{box-sizing:border-box}.scene-in{display:grid;justify-items:center;width:100%;color:var(--ink);font-size:16px}button,input,select,textarea{font:inherit;color:inherit}:focus-visible{outline:3px solid var(--accent);outline-offset:2px}';

function mount(box, v) {
  box.textContent = '';
  if (v.url) {
    const f = el('iframe', { src: v.url, title: v.name, tabIndex: -1 });
    box.append(f);
    const ro = new ResizeObserver(() => { const k = box.clientWidth / 1280; f.style.transform = `scale(${k})`; box.style.height = `${900 * k}px`; });
    ro.observe(box);
    return () => ro.disconnect();
  }
  const host = el('div');
  box.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${BASE}</style><style>${v.css.replaceAll(':hover', ':is(:hover, [data-survol])')}</style><div class="scene-in">${v.html}</div>`;
  try { return v.js?.(root) || (() => {}); } catch (e) { console.error(v.name, e); return () => {}; }
}

let stops = [];
let cards = [];
function card(it, v) {
  const box = el('div', { className: `scene${v.url ? ' page' : ''}` });
  if (v.url) box.style.aspectRatio = '1280 / 900';
  let stop = () => {};
  const play = () => { stop(); stop = mount(box, v); };
  // A card starts when it is first seen, so an arrival is not played off screen.
  const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); play(); } });
  io.observe(box);
  stops.push(() => { io.disconnect(); stop(); });
  const src = el('pre', { className: 'code', hidden: true, tabIndex: 0 });
  const take = el('button', { className: 'prendre' });
  const show = v.url
    ? [el('a', { href: v.url, target: '_blank', rel: 'noopener', textContent: 'Ouvrir' })]
    : [el('button', { textContent: 'Rejouer', onclick: play }), el('button', { textContent: 'Code', onclick: (e) => { src.textContent = source(it, v); src.hidden = !src.hidden; e.target.setAttribute('aria-pressed', !src.hidden); } })];
  const [best, why] = CONSEILS[it.key] || [];
  const advice = best === v.id ? el('p', { className: 'conseil' }, el('b', { textContent: 'Conseillée. ' }), colle(why)) : '';
  const c = el('article', { className: 'carte' }, box, el('div', { className: 'pied' }, el('h3', { textContent: v.name }), el('p', { textContent: v.idea, hidden: !v.idea }), advice, el('div', {}, take, ...show)), src);
  c.mark = () => {
    const on = db.choix[it.key] === v.id;
    c.toggleAttribute('data-choix', on);
    take.textContent = on ? '✓ Choisie' : 'Choisir';
    take.setAttribute('aria-label', `${take.textContent} : ${v.name}`);
    take.setAttribute('aria-pressed', on);
  };
  take.onclick = () => {
    if (db.choix[it.key] === v.id) delete db.choix[it.key]; else db.choix[it.key] = v.id;
    save();
    cards.forEach((x) => x.mark());
    nav();
    c.after?.();
  };
  c.take = take;
  c.mark();
  c.jouer = () => { io.disconnect(); play(); return box.firstElementChild.shadowRoot; };
  return c;
}

// Plays the motion of each card in turn, the others dimmed: nine movements at once cannot be compared.
// `it.montre` lists what the hand would do, e.g. ['survol .c'] or ['clic input'].
const attend = (ms) => new Promise((ok) => setTimeout(ok, ms));
function parade(it, grid, button) {
  let on = false;
  const stop = () => { on = false; grid.removeAttribute('data-parade'); cards.forEach((c) => c.removeAttribute('data-joue')); button.textContent = 'Une par une'; };
  stops.push(stop);
  button.onclick = async () => {
    if (on) { stop(); return; }
    on = true;
    button.textContent = 'Arrêter';
    grid.setAttribute('data-parade', '');
    for (const c of cards) {
      c.setAttribute('data-joue', '');
      c.scrollIntoView({ block: 'nearest' });
      const root = c.jouer();
      await attend(500);
      for (const step of it.montre) {
        if (!on) return;
        const [, how, sel] = step.match(/^(\S+) (.+)$/);
        const n = root.querySelector(sel);
        if (how === 'clic') { n?.click(); await attend(1000); }
        if (how === 'survol' && n) {
          const b = n.getBoundingClientRect();
          const send = (type) => n.dispatchEvent(new PointerEvent(type, { bubbles: !/enter|leave/.test(type), pointerType: 'mouse', clientX: b.left + b.width * 0.8, clientY: b.top + b.height * 0.25 }));
          n.setAttribute('data-survol', '');
          send('pointerenter'); send('pointermove');
          await attend(1100);
          n.removeAttribute('data-survol');
          send('pointerleave');
          await attend(400);
        }
      }
      if (!it.montre.length) await attend(1900);
      if (!on) return;
      c.removeAttribute('data-joue');
    }
    stop();
  };
}

function clear() {
  stops.forEach((f) => f());
  stops = [];
  cards = [];
  $('#main').textContent = '';
  $('#main').scrollTop = 0;
}

// `quick` is the place in « En vingt choix »: a pick then leads to the next question by itself.
function show(it, quick) {
  clear();
  const i = LIST.indexOf(it);
  const go = (d) => { location.hash = LIST[(i + d + LIST.length) % LIST.length].key; };
  cards = it.variants.map((v) => card(it, v));
  cards.forEach((c, n) => c.querySelector('h3').prepend(el('kbd', { textContent: n + 1, ariaHidden: 'true' })));
  if (quick) {
    // Taking the pick back, or changing it, within that moment cancels the move.
    let t;
    stops.push(() => clearTimeout(t));
    cards.forEach((c) => { c.after = () => { clearTimeout(t); if (picked(it)) t = setTimeout(quick.next, 650); }; });
  }
  const grid = el('div', { className: 'grille' }, ...cards);
  grid.style.setProperty('--col', { s: '250px', m: '340px', l: '480px' }[it.size] || '250px');
  const une = el('button', { textContent: 'Une par une', hidden: !it.montre });
  if (it.montre) parade(it, grid, une);
  const note = el('textarea', { value: db.notes[it.key] || '', placeholder: 'Mélanger deux variations, changer un détail…', oninput: (e) => { db.notes[it.key] = e.target.value; save(); } });
  $('#main').append(
    el('div', { className: 'tete' },
      el('div', {}, quick ? el('p', { className: 'rang', textContent: `Choix ${quick.n} sur ${ESSENTIEL.length}` }) : '', el('h1', { textContent: it.name }), el('p', { textContent: it.spec }), it.trigger ? el('p', { textContent: `Pour voir le mouvement : ${it.trigger}.` }) : ''),
      el('div', { className: 'aller' }, une, el('button', { textContent: 'Tout rejouer', hidden: !!it.page, onclick: () => show(it, quick) }), ...(quick
        ? [el('button', { textContent: '← Précédent', disabled: quick.n === 1, onclick: quick.back }), el('button', { textContent: picked(it) ? 'Garder et continuer →' : 'Passer →', className: 'plein', onclick: quick.next })]
        : [el('button', { textContent: '← Précédent', onclick: () => go(-1) }), el('button', { textContent: 'Suivant →', className: 'plein', onclick: () => go(1) })]))),
    grid,
    el('label', { className: 'note' }, 'Ta remarque', note),
  );
}

// « En vingt choix »: the elements that give the app its character, one question at a time; the advice fills the rest.
function vite(n) {
  if (n <= ESSENTIEL.length) {
    show(BY.get(ESSENTIEL[n - 1]), { n, next: () => { location.hash = `vite/${n + 1}`; }, back: () => { location.hash = `vite/${n - 1}`; } });
    return;
  }
  clear();
  const done = ESSENTIEL.filter((k) => picked(BY.get(k))).length;
  const rest = missing().length;
  $('#main').append(
    el('div', { className: 'tete' }, el('div', {}, el('h1', { textContent: done === ESSENTIEL.length ? 'L’app a son caractère' : `${done} choix sur ${ESSENTIEL.length}` }),
      el('p', { textContent: rest ? `Il reste ${rest} éléments plus discrets. Les variations conseillées peuvent les remplir ; tu changeras ceux que tu veux.` : 'Tous les éléments ont leur variation.' }))),
    el('div', { className: 'actions' },
      el('button', { className: 'plein', textContent: rest ? 'Remplir le reste et voir' : 'Voir mes choix', onclick: () => { const go = () => { location.hash = 'mes-choix'; }; if (rest) complete(go); else go(); } }),
      el('button', { textContent: 'Voir mes choix sans remplir', hidden: !rest, onclick: () => { location.hash = 'mes-choix'; } }),
      el('button', { textContent: 'Reprendre au début', onclick: () => { location.hash = 'vite/1'; } })),
    showcase(db.choix),
  );
}

// A few elements side by side, drawn with one group of picks: the way to see whether they belong together.
function showcase(choix) {
  const shown = VITRINE.map((k) => [BY.get(k), BY.get(k)?.variants.find((v) => v.id === choix[k])]).filter(([, v]) => v);
  const figure = ([it, v]) => {
    const box = el('div', { className: 'scene' });
    const io = new IntersectionObserver((x) => { if (x.some((y) => y.isIntersecting)) { io.disconnect(); const stop = mount(box, v); stops.push(stop); } });
    io.observe(box);
    stops.push(() => io.disconnect());
    return el('figure', {}, box, el('figcaption', {}, el('a', { href: `#${it.key}`, textContent: it.name }), ` ${v.name}`));
  };
  // A page layout is tall: it stands in its own column, the small elements pack beside it.
  const tall = ([it]) => ['dispositions', 'ecrans', 'maison', 'compte'].includes(it.section.id);
  return el('div', { className: 'vitrine' }, ...shown.filter(tall).map(figure), el('div', { className: 'petits' }, ...shown.filter((x) => !tall(x)).map(figure)));
}

// True while the picks are exactly one of the sets: trying another one must not overwrite what the owner chose by hand.
const untouched = () => ENSEMBLES.some((e) => Object.entries(e.choix).every(([k, v]) => db.choix[k] === v));
const depart = () => {
  const done = ESSENTIEL.filter((k) => picked(BY.get(k))).length;
  const first = ESSENTIEL.findIndex((k) => !picked(BY.get(k))) + 1 || 1;
  return el('div', { className: 'depart' }, el('div', {}, el('h2', { textContent: 'Décider toi-même, en vingt choix' }), el('p', { textContent: 'Les vingt éléments qui donnent son caractère à l’app, un par un. Les autres se remplissent avec les variations conseillées.' })),
    el('button', { className: 'plein', textContent: done && done < ESSENTIEL.length ? `Reprendre au choix ${first}` : 'Commencer', onclick: () => { location.hash = `vite/${done < ESSENTIEL.length ? first : 1}`; } }));
};
// A set fills every element at once in one spirit; the picks it replaces can be taken back.
function sets() {
  clear();
  const said = el('p', { role: 'status' });
  const back = el('button', { textContent: 'Revenir à mes choix d’avant', hidden: !db.avant, onclick: () => { db.choix = db.avant; delete db.avant; save(); nav(); sets(); } });
  const list = ENSEMBLES.map((e) => {
    const keys = Object.keys(e.choix);
    const same = keys.filter((k) => db.choix[k] === e.choix[k]).length;
    return el('section', { className: 'ensemble' },
      el('div', { className: 'tete' }, el('div', {}, el('h2', { textContent: e.name }), el('p', { textContent: e.idea })),
        el('button', { className: 'plein', textContent: same === keys.length ? '✓ Déjà appliqué' : 'Partir de cet ensemble', disabled: same === keys.length, onclick: () => { if (!untouched()) db.avant = { ...db.choix }; db.choix = { ...db.choix, ...e.choix }; save(); nav(); sets(); $('#main p[role=status]').textContent = `${keys.length} éléments choisis d’un coup. Ouvre un élément dans la liste pour en changer un.`; } })),
      showcase(e.choix));
  });
  $('#main').append(el('div', { className: 'tete' }, el('div', {}, el('h1', { textContent: 'Partir d’un ensemble' }), el('p', { textContent: 'Chaque ensemble choisit une variation pour tous les éléments, dans un même esprit. Pars de celui qui te ressemble, puis change ce que tu veux.' }), said), back), depart(), ...list);
}

// Fills only the elements without a pick; the picks made by hand stay. Can be taken back like a set.
const missing = () => LIST.filter((it) => CONSEILS[it.key] && !picked(it));
function complete(then) {
  db.avant = { ...db.choix };
  for (const it of missing()) db.choix[it.key] = CONSEILS[it.key][0];
  save();
  nav();
  then();
}

const chosen = () => LIST.filter((it) => picked(it) || db.notes[it.key]?.trim());
function markdown() {
  const out = ['# Variations choisies', '', `Accent ${db.accent}, angles ${db.r} px. Rôles de couleur à relier à ceux de l'app : --accent, --accent-ink, --ink, --muted, --line, --surface, --sunken, --alert, --alert-ink, --ok, --warn. Forme et mouvement : --r, --ease (${getComputedStyle(document.documentElement).getPropertyValue('--ease').trim()}).`, '', 'À mettre une fois, avant le reste :', '', '```css', COMMON, '```'];
  for (const it of chosen()) {
    const v = picked(it);
    out.push('', `## ${it.section.label} : ${it.name}`, '', v ? `**${v.name}.** ${v.idea}` : 'Pas encore de choix.');
    if (db.notes[it.key]?.trim()) out.push('', `Remarque : ${db.notes[it.key].trim()}`);
    if (v?.url) out.push('', source(it, v));
    else if (v) {
      const x = scoped(it.key, v);
      out.push('', '```html', x.html, '```', '', '```css', x.css, '```');
      if (x.js) out.push('', '```js', x.js, '```');
    }
  }
  return `${out.join('\n')}\n`;
}
// The colours of this page, light and dark, with the owner's accent.
function roles() {
  const was = db.nuit;
  const read = (nuit) => { db.nuit = nuit; theme(); const c = getComputedStyle(document.documentElement); return Object.fromEntries(['accent', 'accent-ink', 'ink', 'muted', 'line', 'surface', 'sunken', 'alert', 'alert-ink', 'ok', 'warn', 'r', 'ease'].map((k) => [`--${k}`, c.getPropertyValue(`--${k}`).trim()])); };
  const out = { light: read(false), dark: read(true) };
  db.nuit = was;
  theme();
  return out;
}
const dossier = () => zip(Object.fromEntries(Object.entries(folder(chosen().map((it) => ({ key: it.key, section: it.section.label, name: it.name, note: db.notes[it.key]?.trim(), v: picked(it) })), roles())).map(([k, v]) => [`variations-choisies/${k}`, v])));
function download(name, text, type) {
  const a = el('a', { download: name, href: URL.createObjectURL(new Blob([text], { type })) });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function mine() {
  clear();
  const list = chosen();
  const said = el('span', { role: 'status' });
  const file = el('input', { type: 'file', accept: '.json', hidden: true });
  file.onchange = async () => {
    try {
      const d = JSON.parse(await file.files[0].text());
      if (!d.choix) throw new Error('no picks');
      Object.assign(db.choix, d.choix);
      Object.assign(db.notes, d.notes);
      save();
      nav();
      mine();
    } catch { said.textContent = 'Ce fichier ne contient pas de choix.'; }
  };
  const grid = el('div', { className: 'grille' });
  grid.style.setProperty('--col', '320px');
  for (const it of list) {
    const v = picked(it);
    const note = db.notes[it.key]?.trim();
    if (v) {
      const c = card(it, v);
      c.querySelector('h3').textContent = `${it.name} : ${v.name}`;
      if (note) c.querySelector('.pied p').after(el('p', { textContent: `Remarque : ${note}` }));
      cards.push(c);
      grid.append(c);
    } else grid.append(el('article', { className: 'carte' }, el('div', { className: 'pied' }, el('h3', { textContent: `${it.name} : pas encore de choix` }), el('p', { textContent: `Remarque : ${note}` }))));
  }
  $('#main').append(
    el('div', { className: 'tete' }, el('div', {}, el('h1', { textContent: 'Mes choix' }), el('p', { textContent: list.length ? 'Tu reçois un dossier : un aperçu à ouvrir, une page d’explications et le code de chaque élément. Donne-le à la session qui travaille sur ton app.' : 'Rien pour l’instant. Ouvre un élément dans la liste et choisis une variation.' }))),
    el('div', { className: 'actions' },
      el('button', { className: 'plein', textContent: 'Télécharger pour mon app', disabled: !list.length, onclick: () => download('variations-choisies.zip', dossier(), 'application/zip') }),
      el('button', { textContent: `Compléter avec les conseillées (${missing().length})`, hidden: !missing().length, onclick: () => complete(mine) }),
      el('button', { textContent: 'Revenir à mes choix d’avant', hidden: !db.avant, onclick: () => { db.choix = db.avant; delete db.avant; save(); nav(); mine(); } }),
      el('button', { textContent: 'Copier', disabled: !list.length, onclick: async () => { try { await navigator.clipboard.writeText(markdown()); said.textContent = 'Copié.'; } catch { said.textContent = 'Copie refusée ici : télécharge le fichier.'; } } }),
      el('button', { textContent: 'Sauvegarder', onclick: () => download('choix.json', JSON.stringify({ choix: db.choix, notes: db.notes }, null, 2), 'application/json') }),
      el('button', { textContent: 'Reprendre une sauvegarde', onclick: () => file.click() }), file, said),
    ...(VITRINE.filter((k) => picked(BY.get(k))).length > 3 ? [el('h2', { className: 'sous', textContent: 'Ensemble, ça donne ça' }), showcase(db.choix), el('h2', { className: 'sous', textContent: 'Un par un' })] : []),
    grid,
  );
}

function nav() {
  const first = el('button', { onclick: () => { location.hash = 'ensembles'; } }, 'Partir d’un ensemble', el('i', { textContent: ENSEMBLES.length }));
  if (here() === 'ensembles' || !here()) first.setAttribute('aria-current', 'page');
  const vingt = el('button', { onclick: () => { location.hash = 'vite/1'; } }, 'En vingt choix', el('i', { textContent: `${ESSENTIEL.filter((k) => picked(BY.get(k))).length}/${ESSENTIEL.length}` }));
  if (here().startsWith('vite/')) vingt.setAttribute('aria-current', 'page');
  $('#nav').replaceChildren(first, vingt, ...SECTIONS.flatMap((s) => [el('h2', { textContent: s.label }), ...s.items.map((x) => {
    const it = BY.get(`${s.id}/${x.id}`);
    const v = picked(it);
    const b = el('button', { onclick: () => { location.hash = it.key; } }, it.name, el('i', { textContent: v ? '✓' : it.variants.length, ariaLabel: v ? 'choisi' : `${it.variants.length} variations` }));
    if (it.key === (here() || (ENSEMBLES.length ? '' : LIST[0].key))) b.setAttribute('aria-current', 'page');
    return b;
  })]));
  const own = LIST.filter((x) => !x.page);
  const sum = (l) => l.filter(picked).length;
  $('#tot').textContent = `${sum(own)} choix sur ${own.length} éléments, ${own.reduce((n, x) => n + x.variants.length, 0)} variations.`;
}
function route() {
  const top = $('#nav').scrollTop;
  nav();
  $('#nav').scrollTop = top;
  document.body.removeAttribute('data-menu');
  $('#menu').setAttribute('aria-expanded', 'false');
  const step = here().match(/^vite\/(\d+)$/);
  if (step) vite(Math.max(1, +step[1]));
  else if (here() === 'mes-choix') mine(); else if (ENSEMBLES.length && (!here() || here() === 'ensembles')) sets(); else show(BY.get(here()) || LIST[0]);
  $('#nav [aria-current]')?.scrollIntoView({ block: 'nearest' });
}

$('#accent').value = db.accent;
$('#r').value = db.r;
$('#accent').oninput = (e) => { db.accent = e.target.value; theme(); save(); };
$('#r').oninput = (e) => { db.r = +e.target.value; theme(); save(); };
$('#nuit').onclick = () => { db.nuit = !db.nuit; theme(); save(); };
$('#mes').onclick = () => { location.hash = 'mes-choix'; };
$('#menu').onclick = () => { const on = document.body.toggleAttribute('data-menu'); $('#menu').setAttribute('aria-expanded', on); };
// 1 to 9 pick a card, unless a field is being typed in.
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || !/^[1-9]$/.test(e.key) || e.composedPath()[0].matches?.('input, textarea, select, [contenteditable], [tabindex], [role]') || here() === 'mes-choix') return;
  cards[e.key - 1]?.take?.click();
});
addEventListener('hashchange', route);
theme();
route();
