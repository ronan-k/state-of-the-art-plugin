// Motion: the same small content each time, moved in truly different ways. The strings and functions below are pasted whole into each variant.
const SPR = 'linear(0, .36 8%, .9 18%, 1.12 27%, 1.1 35%, .98 48%, .97 56%, 1.004 74%, 1)';
const RM = `
@media (prefers-reduced-motion: reduce) { .box, .box *, .box ::before, .box ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; transition-delay: 0ms !important; } }`;
const BASE = `
.box { position: relative; width: 100%; overflow: hidden; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); font-size: 15px; line-height: 1.35; }
.box :is(h4, p, ul) { margin: 0; padding: 0; list-style: none; }`;

/* Pages: [data-va="n"] shows page n, [data-va="+"] the next one. The page that leaves keeps data-part while it goes. */
const pages = (root) => {
  const box = root.querySelector('.box'), pg = [...root.querySelectorAll('.pg')], va = [...root.querySelectorAll('[data-va]')];
  let at = 0, end;
  const go = (n) => {
    if (n === at) return;
    clearTimeout(end);
    pg.forEach((p, i) => { p.toggleAttribute('data-part', i === at); p.toggleAttribute('data-ici', i === n); p.inert = i !== n; });
    at = n;
    va.forEach((b) => { if (b.dataset.va !== '+') b.toggleAttribute('data-actif', +b.dataset.va === n); });
    end = setTimeout(() => pg.forEach((p) => p.removeAttribute('data-part')), +box.dataset.duree || 700);
  };
  pg.forEach((p, i) => { p.inert = i !== 0; });
  va.forEach((b) => b.addEventListener('click', () => go(b.dataset.va === '+' ? (at + 1) % pg.length : +b.dataset.va)));
  if (box.hasAttribute('data-auto')) end = setTimeout(() => go(1), 900);
  return () => clearTimeout(end);
};
const PG = `
.vue { position: relative; height: 232px; overflow: hidden; }
.pg { position: absolute; inset: 0; background: var(--surface); }
.pg:not([data-ici], [data-part]) { display: none; }
.pg[data-ici] { z-index: 1; }
.bas { position: relative; z-index: 3; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; border-top: 1px solid var(--line); background: var(--surface); }
.bas button { min-height: 46px; border: 0; background: none; cursor: pointer; }
.bas [data-actif] { font-weight: 700; box-shadow: inset 0 3px 0 var(--ink); }
.bas :focus-visible { outline-offset: -4px; }`;
const deux = (a, b, va, attr = '') => `<div class="box"${attr}><div class="vue"><section class="pg" data-ici>${a}</section><section class="pg">${b}</section></div><div class="bas">${va}</div></div>`;
const V = (id, name, idea, css) => ({ id, name, idea, css });
const build = (list, html, base, js) => list.map(({ css, ...v }) => ({ ...v, html: v.html || html, css: `${BASE}${base}${css}${RM}`, js: v.js || js }));

/* ---------- Arrivée de page ---------- */
const lignes = (l) => l.map(([a, b]) => `<p class="li"><span>${a}</span><b>${b}</b></p>`).join('');
const P1 = `<h4>Semaine</h4>${lignes([['Lundi', 'Atelier'], ['Mardi', 'Budget'], ['Mercredi', 'Point client']])}`;
const P2 = `<h4>Achats</h4>${lignes([['Ramettes', '2'], ['Colle', '2 tubes'], ['Feutres', '1 lot']])}`;
const NAV2 = '<button data-va="0" data-actif>Semaine</button><button data-va="1">Achats</button>';
const PGC = `${PG}
.pg { padding: 16px; }
.pg h4 { font-size: 28px; line-height: 1.1; margin-bottom: 14px; }
.li { display: flex; justify-content: space-between; align-items: center; height: 46px; border-top: 1px solid var(--line); }`;
const arrivee = {
  id: 'arrivee', montre: ['clic [data-va="1"]'], name: 'Arrivée de page', size: 's',
  spec: 'Le contenu passe de transparent et 12 px plus bas à sa place, en 260 ms.',
  trigger: 'passe de « Semaine » à « Achats »',
  variants: build([
    V('actuel', 'Comme décrit', 'Poli : monte de quelques pixels en apparaissant.', `
.pg[data-part] { display: none; }
.pg[data-ici] { animation: a 260ms cubic-bezier(.23, 1, .32, 1) both; }
@keyframes a { from { opacity: 0; transform: translateY(12px); } }`),
    V('sec', 'Sec', 'Sec : arrive d’un bloc par la droite et s’arrête net, sans fondu. On a l’impression que l’app n’attend jamais.', `
.pg[data-part] { display: none; }
.pg[data-ici] { animation: a 90ms linear both; }
@keyframes a { from { transform: translateX(34%); } }`),
    V('ressort', 'Ressort', 'Joueur : bondit du bas, dépasse sa place, revient et se cale.', `
.pg::after { content: ""; position: absolute; inset: 100% 0 auto; height: 60px; background: inherit; }
.pg[data-ici] { animation: a 780ms ${SPR} both; }
@keyframes a { from { transform: translateY(100%); } }`),
    V('lourd', 'Lourd', 'Lourd : tombe du haut comme une planche, s’écrase un peu, et tout s’immobilise.', `
.pg[data-ici] { transform-origin: 50% 100%; animation: a 560ms both; }
@keyframes a { 0% { transform: translateY(-100%); animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 55% { transform: none; animation-timing-function: ease-out; } 70% { transform: scaleY(.955); animation-timing-function: ease-in-out; } 100% { transform: none; } }`),
    V('papier', 'Page tournée', 'Papier : l’ancienne page se tourne par la gauche, la nouvelle était déjà dessous.', `
.vue { perspective: 900px; }
.pg[data-part] { z-index: 2; transform-origin: 0 50%; backface-visibility: hidden; border-right: 1px solid var(--muted); animation: t 620ms cubic-bezier(.45, 0, .4, 1) both; }
@keyframes t { 40% { background: var(--sunken); } to { transform: rotateY(-100deg) skewY(-3deg); background: var(--sunken); } }`),
    V('dessine', 'Dessiné', 'À la main : les traits se tirent d’abord, puis les mots s’écrivent dessus.', `
.pg[data-part] { display: none; }
.li { border: 0; background: linear-gradient(var(--ink) 0 0) 0 0 / 100% 1.5px no-repeat; animation: tr 420ms cubic-bezier(.6, 0, .2, 1) backwards; }
.li:nth-of-type(2) { animation-delay: 90ms; } .li:nth-of-type(3) { animation-delay: 180ms; }
@keyframes tr { from { background-size: 0 1.5px; } }
.pg h4, .li > * { animation: ec 360ms 320ms cubic-bezier(.4, 0, .3, 1) backwards; }
.li:nth-of-type(2) > * { animation-delay: 420ms; } .li:nth-of-type(3) > * { animation-delay: 520ms; }
@keyframes ec { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% 0 -10% 0); } }`),
    V('crans', 'Par crans', 'Mécanique : sort par à-coups, comme d’une imprimante, une ligne à la fois.', `
.pg[data-ici] { animation: a 520ms steps(5, end) both; }
@keyframes a { from { transform: translateY(-100%); } }`),
    V('calme', 'Calme', 'Calme : rien ne bouge, l’une s’efface, puis l’autre se révèle. Idéal le soir, ou en réunion.', `
.pg[data-part] { animation: b 320ms ease-in both; }
.pg[data-ici] { animation: a 700ms 300ms ease-out both; }
@keyframes a { from { opacity: 0; } }
@keyframes b { to { opacity: 0; } }`),
    V('rail', 'Côte à côte', 'Fluide : les deux pages se suivent comme deux wagons ; on sent où l’on est dans l’app.', `
.pg[data-part] { animation: s 380ms cubic-bezier(.7, 0, .15, 1) both; }
.pg[data-part] ~ .pg[data-ici] { animation: e 380ms cubic-bezier(.7, 0, .15, 1) both; }
.pg[data-ici]:has(~ .pg[data-part]) { animation: g 380ms cubic-bezier(.7, 0, .15, 1) both; }
.pg[data-ici] ~ .pg[data-part] { animation-name: d; }
@keyframes s { to { transform: translateX(-100%); } }
@keyframes d { to { transform: translateX(100%); } }
@keyframes e { from { transform: translateX(100%); } }
@keyframes g { from { transform: translateX(-100%); } }`),
  ], deux(P1, P2, NAV2), PGC, pages),
};

/* ---------- Cascade des blocs ---------- */
const fiche = (t, a, b, c) => `<div class="b t" style="--i:0"><b>${t}</b></div><div class="b m" style="--i:1"><b>${a}</b><small>préparation</small></div><div class="b n" style="--i:2"><b>${b}</b><small>réunion</small></div><div class="b l" style="--i:3">${c}</div><div class="b k" style="--i:4">Commencer</div>`;
const BL = `${PG}
.vue { height: 268px; }
.pg { display: grid; grid-template: 52px 66px 56px 46px / 1fr 1fr; gap: 8px; padding: 12px; }
.pg:not([data-ici]) { display: none; }
.b { display: grid; align-content: center; padding: 0 12px; border-radius: var(--r); background: var(--sunken); }
.b small { font-size: 14px; color: var(--muted); }
.t { background: none; padding: 0; font-size: 23px; line-height: 1.1; }
.t, .l, .k { grid-column: 1 / -1; }
.k { background: var(--accent); color: var(--accent-ink); font-weight: 700; text-align: center; }`;
const blocs = {
  id: 'cascade-blocs', montre: ['clic [data-va]'], name: 'Cascade des blocs', size: 's',
  spec: 'Même montée, bloc après bloc, 55 ms d’écart, plafonnée au cinquième.',
  trigger: '« Une autre fiche »',
  variants: build([
    V('actuel', 'Comme décrit', 'Poli : chaque bloc monte juste après le précédent.', `
.b { animation: a 260ms cubic-bezier(.23, 1, .32, 1) calc(var(--i) * 55ms) backwards; }
@keyframes a { from { opacity: 0; transform: translateY(12px); } }`),
    V('dominos', 'Dominos', 'Enchaîné : chaque bloc bascule et entraîne le suivant.', `
.pg { perspective: 700px; }
.b { transform-origin: 50% 0; backface-visibility: hidden; animation: a 260ms cubic-bezier(.4, 0, .5, 1.5) calc(var(--i) * 120ms) backwards; }
@keyframes a { from { transform: rotateX(-92deg); visibility: hidden; } }`),
    V('rencontre', 'Rencontre', 'Vif : les blocs arrivent des deux bords et se rejoignent au milieu, d’un coup.', `
.b { animation: g 200ms cubic-bezier(.1, .9, .2, 1) calc(var(--i) * 30ms) backwards; }
.b:nth-child(odd) { animation-name: d; }
@keyframes g { from { transform: translateX(-110%); } }
@keyframes d { from { transform: translateX(220%); } }`),
    V('distribue', 'Distribué', 'Main du croupier : les blocs partent du coin en tournant, et se posent à plat.', `
.b { animation: a 420ms cubic-bezier(.15, .8, .3, 1) calc(var(--i) * 95ms) backwards; }
@keyframes a { from { transform: translate(170px, 300px) rotate(48deg); } }`),
    V('empile', 'Empilé', 'Lourd : le bas tombe en premier, le reste s’empile dessus avec un choc.', `
.b { transform-origin: 50% 100%; animation: a 460ms calc((4 - var(--i)) * 100ms) backwards; }
@keyframes a { 0% { transform: translateY(-300px); animation-timing-function: cubic-bezier(.6, 0, 1, .8); } 62% { transform: none; } 76% { transform: scale(1.02, .86); animation-timing-function: ease-out; } 100% { transform: none; } }`),
    V('accordeon', 'Accordéon', 'Souple : tout est plié en haut, puis se déplie d’un seul geste et rebondit.', `
.b { --y: -60px; z-index: calc(5 - var(--i)); animation: a 620ms linear(0, .5 14%, .97 32%, 1.045 44%, 1.02 57%, .99 72%, 1) backwards; }
.t { --y: 0px; background: var(--surface); }
.l { --y: -134px; } .k { --y: -198px; }
@keyframes a { from { transform: translateY(var(--y)); } }`),
    V('tac', 'Tac tac tac', 'Net : aucun mouvement, les blocs s’allument l’un après l’autre au métronome.', `
.b { animation: a 1ms calc(var(--i) * 110ms + 60ms) backwards; }
@keyframes a { from { visibility: hidden; } }`),
    V('maree', 'Marée', 'Calme : une seule vague lente traverse l’écran de haut en bas.', `
.pg { mask: linear-gradient(black 0 0) no-repeat; animation: a 1300ms cubic-bezier(.35, 0, .3, 1); }
@keyframes a { from { mask: linear-gradient(black 40%, transparent 60%) 0 100% / 100% 250% no-repeat; } to { mask: linear-gradient(black 40%, transparent 60%) 0 0 / 100% 250% no-repeat; } }`),
    V('plan', 'Plan puis murs', 'Architecte : les contours se posent d’abord, puis chaque pièce se remplit par le bas.', `
.b { position: relative; background: none; }
.b > *, .l, .k { position: relative; }
.b::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: var(--sunken); animation: r 340ms cubic-bezier(.5, 0, .2, 1) calc(420ms + var(--i) * 70ms) backwards; }
.t::before { background: none; }
.k::before { background: var(--accent); }
.b::after { content: ""; position: absolute; inset: 0; border: 1.5px solid var(--ink); border-radius: inherit; opacity: 0; animation: c 900ms calc(var(--i) * 70ms) backwards; }
.t::after { border-width: 0 0 1.5px; border-radius: 0; }
.pg { isolation: isolate; }
.b > *, .l, .k { animation: f 260ms calc(560ms + var(--i) * 70ms) backwards; }
@keyframes r { from { clip-path: inset(100% 0 0); } to { clip-path: inset(0); } }
@keyframes c { 0% { opacity: 1; clip-path: inset(0 100% 100% 0); } 45% { opacity: 1; clip-path: inset(0); } 80% { opacity: 1; } 100% { opacity: 0; clip-path: inset(0); } }
@keyframes f { from { color: transparent; } }
.b > * { animation-name: f2; }
@keyframes f2 { from { opacity: 0; } }`),
  ], deux(fiche('Revue du budget', '20 min', '40 min', 'Chiffres, écarts, choix'), fiche('Point client', '10 min', '12 min', 'Suivi, risques, suites'), '<button data-va="+">Une autre fiche</button>'), BL, pages),
};

/* ---------- Cascade des jours ---------- */
const sept = (l) => ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((j, i) => `<li style="--i:${i}"><small>${j}</small><b>${l[i]}</b></li>`).join('');
const JR = `${PG}
.vue { height: 272px; }
.pg:not([data-ici]) { display: none; }
.pg { padding: 10px 14px; }
.pg li { display: flex; align-items: center; gap: 12px; height: 36px; border-bottom: 1px solid var(--line); background: var(--surface); }
.pg li:last-child { border: 0; }
.pg small { width: 34px; font-size: 14px; color: var(--muted); }`;
const jours = {
  id: 'cascade-jours', montre: ['clic [data-va="1"]'], name: 'Cascade des jours', size: 's',
  spec: 'Même montée pour chaque jour du planning, 320 ms, 77 ms d’écart.',
  trigger: '« Suivante » ou « Cette semaine »',
  variants: build([
    V('actuel', 'Comme décrit', 'Poli : les jours montent l’un après l’autre.', `
li { animation: a 320ms cubic-bezier(.23, 1, .32, 1) calc(var(--i) * 77ms) backwards; }
@keyframes a { from { opacity: 0; transform: translateY(12px); } }`),
    V('store', 'Store', 'Déroulé : la semaine descend comme un store, avec sa barre au bout.', `
ul { position: relative; animation: a 720ms cubic-bezier(.45, 0, .2, 1) backwards; }
ul::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 5px; background: var(--ink); opacity: 0; animation: b 720ms cubic-bezier(.45, 0, .2, 1), z 260ms 720ms; }
@keyframes a { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes b { from { transform: translateY(0); opacity: 1; } to { transform: translateY(247px); opacity: 1; } }
@keyframes z { from { transform: translateY(247px); opacity: 1; } to { transform: translateY(247px); opacity: 0; } }`),
    V('du-jour', 'Depuis aujourd’hui', 'Rayonne : jeudi s’ouvre d’abord, puis les autres jours se déplient de part et d’autre, comme une carte routière.', `
li { --d: max(3 - var(--i), var(--i) - 3); transform-origin: 50% 0; animation: a 220ms cubic-bezier(.3, .6, .3, 1) calc(var(--d) * 110ms) backwards; }
li:nth-child(-n+3) { transform-origin: 50% 100%; }
li:nth-child(4) { font-weight: 700; box-shadow: inset 0 -2px 0 var(--ink); }
li:nth-child(4) small { color: var(--ink); }
@keyframes a { from { transform: scaleY(0); } }`),
    V('gare', 'Tableau de gare', 'Mécanique : les palettes claquent plusieurs fois avant de tomber sur le bon titre.', `
.pg { perspective: 500px; }
li { animation: a 130ms steps(4, end) calc(var(--i) * 85ms) 3 backwards; }
@keyframes a { from { transform: rotateX(90deg); background: var(--ink); color: var(--surface); } 60% { background: var(--sunken); } to { transform: none; } }`),
    V('tiroirs', 'Tiroirs', 'Sec : sept tiroirs se ferment à la file, chacun d’un coup franc.', `
li { animation: a 120ms cubic-bezier(.3, 0, 1, .7) calc(var(--i) * 48ms) backwards; }
@keyframes a { from { transform: translateX(105%); } }`),
    V('elastique', 'Élastique', 'Souple : la semaine est tirée vers le bas, puis lâchée ; tout se resserre d’un coup.', `
li { animation: a 900ms ${SPR} backwards; }
@keyframes a { from { transform: translateY(calc((var(--i) + 1) * 40px)); } }`),
    V('pile', 'Pile', 'Lourd : dimanche tombe au fond, les autres jours s’entassent dessus.', `
li { transform-origin: 50% 100%; animation: a 360ms calc((6 - var(--i)) * 72ms) backwards; }
@keyframes a { 0% { transform: translateY(-280px); animation-timing-function: cubic-bezier(.7, 0, 1, .8); } 70% { transform: none; } 82% { transform: scaleY(.7); } 100% { transform: none; } }`),
    V('les-jours-dabord', 'Les jours d’abord', 'Calme : les sept jours sont là tout de suite, les tâches se révèlent doucement à côté.', `
li b { animation: a 520ms ease-in-out calc(80ms + var(--i) * 75ms) backwards; }
@keyframes a { from { opacity: 0; } }`),
    V('cahier', 'Cahier', 'À la main : on trace les lignes, puis chaque tâche s’écrit de gauche à droite.', `
li { border: 0; background: linear-gradient(var(--muted) 0 0) 0 100% / 100% 1px no-repeat; animation: l 300ms ease-out calc(var(--i) * 40ms) backwards; }
li:last-child { background: none; }
li > * { animation: e 260ms linear calc(340ms + var(--i) * 130ms) backwards; }
@keyframes l { from { background-size: 0 1px; } }
@keyframes e { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }`),
  ], deux(`<ul>${sept(['Budget', 'Atelier', 'Point', 'Revue', 'Client', 'Démo', 'Bilan'])}</ul>`, `<ul>${sept(['Tri', 'Accueil', 'Rétro', 'Devis', 'Sondage', 'Audit', 'Wiki'])}</ul>`, '<button data-va="0" data-actif>Cette semaine</button><button data-va="1">Suivante</button>'), JR, pages),
};

/* ---------- Titre d'accueil ---------- */
const SUJETS = ['revue du budget', 'point client', 'bilan du mois'];
const TT = `
.box { min-height: 208px; padding: 18px 16px 70px; }
.pg { font-size: 34px; line-height: 1.12; font-weight: 700; letter-spacing: -.02em; }
.pg:not([data-ici]) { display: none; }
.mot { display: inline-block; color: var(--accent); }
.va { position: absolute; left: 16px; bottom: 14px; min-height: 44px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-size: 15px; font-weight: 600; cursor: pointer; }
.va:hover { background: var(--sunken); }
.vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`;
const titre = (f) => `<div class="box">${SUJETS.map((p, i) => `<p class="pg"${i ? '' : ' data-ici'}><span class="av">Aujourd’hui,</span><br>${f(p, i)}</p>`).join('')}<button class="va" data-va="+">Une autre idée</button></div>`;
const mot = (p) => `<span class="mot">${p}</span>`;
const lettres = (p) => { let i = 0; return `<span class="vh">${p}</span><span class="mots" aria-hidden="true">${p.split(' ').map((w) => `<span class="mot">${[...w].map((c) => `<i style="--i:${i++}">${c}</i>`).join('')}</span>`).join(' ')}</span>`; };
const T = (id, name, idea, css, f = mot) => ({ id, name, idea, css, html: titre(f) });
const accueil = {
  id: 'titre', montre: ['clic [data-va]'], name: 'Titre d’accueil', size: 's',
  spec: 'Le mot mis en avant monte après 120 ms, en 260 ms.',
  trigger: '« Une autre idée »',
  variants: build([
    T('actuel', 'Comme décrit', 'Poli : le sujet monte juste après le début de la phrase.', `
.mot { animation: a 260ms cubic-bezier(.23, 1, .32, 1) 120ms backwards; }
@keyframes a { from { opacity: 0; transform: translateY(12px); } }`),
    T('machine', 'Machine à écrire', 'Mécanique : le sujet se tape lettre à lettre, derrière un curseur.', `
.mot { font-style: normal; }
.mot i { font-style: normal; animation: a 1ms calc(180ms + var(--i) * 52ms) backwards; position: relative; }
.mot i::after { content: ""; position: absolute; left: 100%; bottom: .08em; width: .08em; height: .9em; background: var(--ink); opacity: 0; animation: c 52ms calc(180ms + var(--i) * 52ms); }
@keyframes a { from { visibility: hidden; } }
@keyframes c { from, to { opacity: 1; } }`, lettres),
    T('marqueur', 'Marqueur', 'Appuyé : un coup de feutre passe derrière le mot, en deux gestes.', `
.mot { display: inline; padding: 0 .14em; margin-left: -.14em; color: var(--ink); background: linear-gradient(color-mix(in srgb, var(--accent) 38%, transparent) 0 0) 0 70% / 100% 58% no-repeat; box-decoration-break: clone; -webkit-box-decoration-break: clone; animation: a 520ms 200ms backwards; }
@keyframes a { 0% { background-size: 0 58%; animation-timing-function: cubic-bezier(.3, 0, .2, 1); } 55% { background-size: 62% 58%; animation-timing-function: cubic-bezier(.5, 0, .1, 1); } 100% { background-size: 100% 58%; } }`),
    T('rouleaux', 'Machine à sous', 'Suspense : les sujets défilent, ralentissent et s’arrêtent sur le bon.', `
.fe { display: block; height: 2.3em; overflow: hidden; }
.fe span { display: block; height: 2.3em; }
.fe > span { height: auto; animation: a 1150ms cubic-bezier(.12, .75, .2, 1.02) backwards; }
.fe .mot { color: var(--accent); }
@keyframes a { from { transform: translateY(-9.2em); } }`, (p, i) => `<span class="vh">${p}</span><span class="fe" aria-hidden="true"><span><span class="mot">${p}</span>${[1, 2, 0, 1].map((k) => `<span>${SUJETS[(i + k) % 3]}</span>`).join('')}</span></span>`),
    T('pop', 'Sauterelles', 'Joueur : les lettres sautent une par une et retombent en place.', `
.mot i { display: inline-block; font-style: normal; transform-origin: 50% 100%; animation: a 620ms ${SPR} calc(100ms + var(--i) * 26ms) backwards; }
@keyframes a { from { opacity: 0; transform: translateY(.9em) scale(.3) rotate(24deg); } }`, lettres),
    T('tampon', 'Tampon', 'Lourd : le sujet est frappé comme un tampon, et la phrase tremble sous le coup.', `
.mot { padding: .02em .22em .08em; margin-top: .12em; border: 3px solid var(--accent); border-radius: var(--r); font-size: .86em; transform: rotate(-2.5deg); animation: a 300ms 260ms backwards; }
.av { display: inline-block; animation: s 160ms 470ms; }
@keyframes a { 0% { opacity: 0; transform: scale(2.6) rotate(-9deg); animation-timing-function: cubic-bezier(.7, 0, 1, .6); } 70% { opacity: 1; transform: scale(.94) rotate(-2.5deg); } 100% { transform: rotate(-2.5deg); } }
@keyframes s { 25% { transform: translate(-3px, 2px); } 60% { transform: translate(2px, -1px); } }`),
    T('rempli', 'Se remplit', 'Fluide : le mot est déjà là, très pâle, et la couleur monte dedans comme de l’eau.', `
.mot { color: transparent; background: linear-gradient(var(--accent) 0 0) 0 100% / 100% 100% no-repeat, linear-gradient(color-mix(in srgb, var(--accent) 24%, transparent) 0 0); -webkit-background-clip: text; background-clip: text; animation: a 820ms 40ms cubic-bezier(.35, .1, .3, 1) backwards; }
@keyframes a { from { background-size: 100% 12%, auto; } }`),
    T('deux-moities', 'Deux moitiés', 'Sec : le mot arrive coupé en deux, les moitiés claquent l’une contre l’autre.', `
.co { display: inline-grid; }
.co > * { grid-area: 1 / 1; }
.co > :first-child { clip-path: inset(-20% -10% 50%); animation: g 220ms 80ms cubic-bezier(.35, .2, .9, .8) backwards; }
.co > :last-child { clip-path: inset(50% -10% -20%); animation: d 220ms 80ms cubic-bezier(.35, .2, .9, .8) backwards; }
@keyframes g { from { transform: translateX(-360px); } }
@keyframes d { from { transform: translateX(360px); } }`, (p) => `<span class="co"><span class="mot">${p}</span><span class="mot" aria-hidden="true">${p}</span></span>`),
    T('souffle', 'Souffle', 'Calme : les lettres se rapprochent lentement, comme une respiration qui se pose.', `
.mot { animation: a 1400ms cubic-bezier(.2, .6, .2, 1) backwards; white-space: nowrap; font-size: min(1em, 10.5cqi); }
.box { container-type: inline-size; }
@keyframes a { from { opacity: 0; letter-spacing: .16em; } }`),
  ], '', TT, pages),
};

/* ---------- Départ de page ---------- */
const DEP = `${PGC}
.pg[data-part] { z-index: 2; }`;
const depart = {
  id: 'depart', montre: [], name: 'Départ de page', size: 's',
  spec: 'La page s’efface en montant de 4 px, en 120 ms.',
  trigger: 'passe d’une page à l’autre',
  variants: build([
    V('actuel', 'Comme décrit', 'Discret : s’efface en montant à peine.', `
.pg[data-part] { animation: a 120ms cubic-bezier(.23, 1, .32, 1) both; }
@keyframes a { to { opacity: 0; transform: translateY(-4px); } }`),
    V('rideau', 'Coup de lame', 'Sec : une lame passe et la page n’est plus là.', `
.pg[data-part] { animation: a 190ms linear both; }
.vue:has([data-part])::after { content: ""; position: absolute; inset: 0; z-index: 3; background: var(--ink); animation: l 190ms linear both; }
@keyframes a { from { clip-path: polygon(0 0, 130% 0, 100% 100%, 0 100%); } to { clip-path: polygon(0 0, -8% 0, -38% 100%, 0 100%); } }
@keyframes l { from { clip-path: polygon(130% 0, 136% 0, 106% 100%, 100% 100%); } to { clip-path: polygon(-8% 0, -2% 0, -32% 100%, -38% 100%); } }`),
    V('avalee', 'Rentre dans l’onglet', 'Logique : la page rétrécit et rentre dans son bouton ; on sait où la retrouver.', `
.pg[data-part] { border: 2px solid var(--ink); border-radius: var(--r); transform-origin: 25% 108%; animation: a 380ms cubic-bezier(.6, 0, .8, .5) both; }
.pg[data-part]:last-child { transform-origin: 75% 108%; }
@keyframes a { 30% { transform: scale(.9, .8); } to { transform: scale(.06, 0); } }`),
    V('decroche', 'Décrochée', 'Lourd : un clou lâche, la page pend de travers, puis tombe.', `
.pg[data-part] { transform-origin: 0 0; border: 1px solid var(--muted); animation: a 760ms both; }
@keyframes a { 0% { animation-timing-function: cubic-bezier(.5, 0, .6, 1); } 36% { transform: rotate(16deg); animation-timing-function: ease-in-out; } 54% { transform: rotate(11deg); animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 100% { transform: translateY(330px) rotate(24deg); } }`),
    V('bloc-notes', 'Bloc-notes', 'Papier : la feuille se relève par le bas et passe derrière le bloc.', `
.vue { perspective: 620px; }
.vue::before { content: ""; position: absolute; inset: 0 0 auto; z-index: 3; height: 5px; background: var(--ink); }
.pg[data-part] { transform-origin: 50% 0; backface-visibility: hidden; border-bottom: 1px solid var(--muted); animation: a 480ms cubic-bezier(.5, 0, .7, .4) both; }
@keyframes a { to { transform: rotateX(96deg); background: var(--sunken); } }`),
    V('lignes', 'Ligne par ligne', 'Mécanique : les lignes s’éteignent une à une depuis le bas.', `
.pg[data-part] { animation: a 400ms step-start both; }
@keyframes a { from { clip-path: inset(0); } 25% { clip-path: inset(0 0 79px); } 50% { clip-path: inset(0 0 125px); } 75% { clip-path: inset(0 0 171px); } to { clip-path: inset(0 0 100%); } }`),
    V('elan', 'Prend son élan', 'Vivant : recule d’un pas, puis file hors de l’écran.', `
.pg[data-part] { border-right: 2px solid var(--ink); animation: a 420ms cubic-bezier(.7, -.55, .9, .5) both; }
@keyframes a { to { transform: translateX(-104%); } }`),
    V('recule', 'Recule', 'Calme : la page s’éloigne et pâlit, la suivante monte lentement devant.', `
.pg[data-part] { z-index: 0; animation: a 700ms cubic-bezier(.3, 0, .2, 1) both; }
.vue:has([data-part]) { background: var(--sunken); }
.vue:has([data-part]) .pg[data-ici] { border-top: 1px solid var(--line); animation: m 700ms cubic-bezier(.3, 0, .2, 1) both; }
@keyframes a { to { transform: scale(.86); opacity: .35; } }
@keyframes m { from { transform: translateY(101%); } }`),
    V('ecran', 'Vieil écran', 'Clin d’œil : l’image s’écrase en une ligne, la ligne en un point, puis plus rien.', `
.pg[data-part] { overflow: hidden; animation: a 420ms both; }
.pg[data-part]::after { content: ""; position: absolute; inset: 0; background: var(--ink); animation: b 420ms both; }
@keyframes a { 0% { animation-timing-function: cubic-bezier(.6, 0, .9, .5); } 50% { transform: scale(1, .014); animation-timing-function: cubic-bezier(.3, 0, .6, 1); } 92% { transform: scale(.012, .014); opacity: 1; } 100% { transform: scale(0); opacity: 0; } }
@keyframes b { 0%, 20% { opacity: 0; } 50%, 100% { opacity: 1; } }`),
  ], deux(P1, P2, NAV2, ' data-auto data-duree="800"'), DEP, pages),
};

/* ---------- Survol d'une carte ---------- */
const VUE = '<svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="s0" d="M0 0h200v110H0z"/><rect class="s1" x="40" y="10" width="120" height="112" rx="6"/><text class="st" x="52" y="30">Budget</text><path class="s3" d="M52 40h76"/><path class="s2" d="M54 74h16v24H54zM78 62h16v36H78zM102 70h16v28h-16z"/><path class="s4" d="M126 50h16v48h-16z"/><path class="s5" d="M50 98.5h100"/></svg>';
const CA = `
.zone { display: grid; justify-items: center; padding: 10px 0; }
.c { position: relative; display: block; width: 206px; padding: 0; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); color: var(--ink); text-align: left; cursor: pointer; }
.im { display: block; height: 116px; overflow: hidden; border-radius: calc(var(--r) - 1px) calc(var(--r) - 1px) 0 0; }
.im svg { display: block; width: 100%; height: 100%; }
.s0 { fill: color-mix(in srgb, var(--accent) 20%, var(--surface)); } .s1 { fill: var(--surface); } .s2 { fill: color-mix(in srgb, var(--accent) 45%, var(--surface)); } .s3 { fill: none; stroke: var(--line); stroke-width: 4; stroke-linecap: round; } .s4 { fill: var(--accent); } .s5 { fill: none; stroke: var(--ink); stroke-width: 1.5; } .st { fill: var(--ink); font: 700 14px system-ui, sans-serif; }
.tx { display: block; padding: 10px 12px 12px; }
.tx b, .tx small { display: block; }
.tx small { font-size: 14px; color: var(--muted); }`;
const CRM = `
@media (prefers-reduced-motion: reduce) { .zone *, .zone ::before, .zone ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; transition-delay: 0ms !important; } }`;
const carteH = (plus = '', avant = '') => `<div class="zone">${avant}<button class="c">${plus}<span class="im">${VUE}</span><span class="tx"><b>Revue du budget</b><small>1 h, 4 personnes</small></span></button></div>`;
const C = (id, name, idea, css, html = carteH(), js) => ({ id, name, idea, html, css: `${CA}${css}${CRM}`, ...(js && { js }) });
const survol = {
  id: 'survol-carte', montre: ['survol .c'], name: 'Survol d’une carte', size: 's',
  spec: 'La carte monte de 2 px et son contour s’accentue, en 140 ms.',
  trigger: 'passe la souris, ou Tab',
  variants: [
    C('actuel', 'Comme décrit', 'Poli : se soulève à peine, le contour fonce.', `
.c { transition: transform 140ms cubic-bezier(.23, 1, .32, 1), border-color 140ms; }
.c:is(:hover, :focus-visible) { transform: translateY(-2px); border-color: var(--ink); }`),
    C('penche', 'Suit la souris', 'Vivant : la carte s’incline vers le doigt, comme si on appuyait sur un coin.', `
.zone { perspective: 600px; }
.c { --x: 0; --y: 0; transition: transform 260ms ease-out; transform: rotateY(calc(var(--x) * 22deg)) rotateX(calc(var(--y) * -22deg)); }
.c:focus-visible { --x: .5; --y: -.3; }`, undefined, (root) => {
      const c = root.querySelector('.c'), z = root.querySelector('.zone');
      const set = (x, y) => { c.style.setProperty('--x', x); c.style.setProperty('--y', y); };
      z.addEventListener('pointermove', (e) => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = z.getBoundingClientRect(), k = (v) => Math.max(-0.5, Math.min(0.5, v));
        set(k((e.clientX - r.left - r.width / 2) / c.offsetWidth), k((e.clientY - r.top) / r.height - 0.5));
      });
      z.addEventListener('pointerleave', () => { c.style.removeProperty('--x'); c.style.removeProperty('--y'); });
    }),
    C('fiche-derriere', 'Fiche derrière', 'Papier : une fiche glisse de sous la carte avec les pièces jointes, sans rien ouvrir.', `
.zone { grid-template: 1fr / 1fr; padding-bottom: 46px; }
.c, .fi { grid-area: 1 / 1; }
.c { z-index: 1; }
.fi { align-self: end; width: 190px; height: 90px; padding: 0 12px 11px; display: grid; align-content: end; border: 1px solid var(--muted); border-radius: var(--r); background: var(--sunken); font-size: 14px; transition: transform 380ms cubic-bezier(.3, 0, .2, 1); }
.zone:has(.c:is(:hover, :focus-visible)) .fi { transform: translateY(42px) rotate(-1.6deg); }`, carteH('', '<span class="fi">Tableau, devis, notes</span>')),
    C('contour', 'Contour tracé', 'Dessiné : un trait fait le tour de la carte et se referme sur lui-même.', `
.tr { position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px); overflow: visible; pointer-events: none; }
.tr rect { width: 100%; height: 100%; rx: calc(var(--r) + 5px); fill: none; stroke: var(--ink); stroke-width: 2.5; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset 300ms ease-in, opacity 1ms 300ms; }
.c:is(:hover, :focus-visible) .tr rect { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 400ms cubic-bezier(.3, .2, .2, 1), opacity 1ms; }
.c:focus-visible { outline-offset: 9px; }`, carteH('<svg class="tr" aria-hidden="true"><rect pathLength="1"/></svg>')),
    C('enfonce', 'S’enfonce', 'Lourd : au lieu de se lever, la carte descend dans son socle, lentement.', `
.c { border: 2px solid var(--ink); box-shadow: 0 9px 0 var(--ink); transition: transform 300ms cubic-bezier(.5, 0, .3, 1), box-shadow 300ms cubic-bezier(.5, 0, .3, 1); }
.c:is(:hover, :focus-visible) { transform: translateY(6px); box-shadow: 0 3px 0 var(--ink); }
.c:active { transform: translateY(9px); box-shadow: 0 0 0 var(--ink); transition-duration: 60ms; }`),
    C('zoom', 'On se penche', 'Calme : la carte ne bouge pas, l’image s’approche très lentement.', `
.im svg { transition: transform 2400ms cubic-bezier(.2, .6, .3, 1); }
.c:is(:hover, :focus-visible) .im svg { transform: scale(1.34); }`),
    C('gigote', 'Gigote', 'Joueur : la carte sursaute, se dandine et se calme.', `
.c:is(:hover, :focus-visible) { animation: a 620ms ease-out; border-color: var(--ink); }
@keyframes a { 0% { transform: none; } 18% { transform: scale(1.07) rotate(-3.5deg); } 38% { transform: scale(1.03) rotate(2.6deg); } 58% { transform: scale(1.02) rotate(-1.6deg); } 78% { transform: rotate(.8deg); } 100% { transform: none; } }`),
    C('volet', 'Volet', 'Sec : l’image laisse place d’un coup aux trois chiffres qui font décider.', `
.im { position: relative; }
.vo { position: absolute; inset: 0; display: grid; align-content: center; gap: 2px; padding: 0 14px; background: var(--ink); color: var(--surface); font-weight: 600; transform: translateY(-101%); transition: transform 80ms linear; }
.c:is(:hover, :focus-visible) .vo { transform: none; }`, carteH().replace('</svg></span>', '</svg><span class="vo"><span>20 min de préparation</span><span>6 pages en tout</span><span>Tu as déjà le tableau</span></span></span>')),
    C('viseur', 'Viseur', 'Par crans : quatre coins se resserrent autour de la carte, comme une mise au point.', `
.vi { position: absolute; inset: -16px; pointer-events: none; opacity: 0; --l: 20px; --e: 3px; background: linear-gradient(var(--ink) 0 0) 0 0 / var(--l) var(--e), linear-gradient(var(--ink) 0 0) 0 0 / var(--e) var(--l), linear-gradient(var(--ink) 0 0) 100% 0 / var(--l) var(--e), linear-gradient(var(--ink) 0 0) 100% 0 / var(--e) var(--l), linear-gradient(var(--ink) 0 0) 0 100% / var(--l) var(--e), linear-gradient(var(--ink) 0 0) 0 100% / var(--e) var(--l), linear-gradient(var(--ink) 0 0) 100% 100% / var(--l) var(--e), linear-gradient(var(--ink) 0 0) 100% 100% / var(--e) var(--l); background-repeat: no-repeat; }
.c:is(:hover, :focus-visible) .vi { inset: -7px; opacity: 1; animation: a 300ms steps(3, end); }
.c:focus-visible { outline-offset: 10px; }
@keyframes a { from { inset: -26px; } }`, carteH('<span class="vi"></span>')),
  ],
};

/* ---------- Coche et favori ---------- */
const COEUR = 'M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.8.7-.8a5 5 0 0 1 7.1 7.1z';
const COCHE = 'M5.5 12.5l4.2 4.3 8.8-9.3';
const CO = `
.duo { display: flex; justify-content: center; gap: 34px; }
.duo label { display: grid; justify-items: center; gap: 8px; min-width: 76px; font-size: 15px; cursor: pointer; }
.m { position: relative; display: grid; width: 56px; height: 56px; }
.m > * { grid-area: 1 / 1; }
.m input { width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; z-index: 2; }
.m i, .m svg { width: 100%; height: 100%; pointer-events: none; }
.m:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 4px; border-radius: var(--r); }
.m svg { fill: none; stroke: var(--ink); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
.q { opacity: 0; stroke-width: 2.8; }
.d, .h { fill: var(--surface); }
:checked ~ svg .d, :checked ~ svg .h { fill: var(--accent); stroke: var(--accent); }
:checked ~ svg .q { opacity: 1; stroke: var(--accent-ink); }`;
const signe = (k) => (k ? `<path class="h" pathLength="1" d="${COEUR}"/>` : `<rect class="d" pathLength="1" x="3" y="3" width="18" height="18" rx="3"/><path class="q" pathLength="1" d="${COCHE}"/>`);
const duo = (plus = '', f = signe) => `<div class="zone duo">${['Fait', 'Favori'].map((n, k) => `<label><span class="m"><input type="checkbox">${plus}<svg viewBox="0 0 24 24" aria-hidden="true">${f(k)}</svg></span>${n}</label>`).join('')}</div>`;
const joueUne = (root) => { const i = root.querySelectorAll('input'); const t = [setTimeout(() => { i[0].checked = true; }, 700), setTimeout(() => { i[1].checked = true; }, 1300)]; root.querySelector('.zone').addEventListener('pointerdown', () => t.forEach(clearTimeout)); return () => t.forEach(clearTimeout); };
const K = (id, name, idea, css, html = duo()) => ({ id, name, idea, html, css: `${CO}${css}${CRM}`, js: joueUne });
const coche = {
  id: 'coche', montre: ['clic input', 'clic input'], name: 'Coche et favori', size: 's',
  spec: 'Rebond à 112 % quand on coche ou qu’on aime, en 240 ms.',
  trigger: 'coche, décoche, recommence',
  variants: [
    K('actuel', 'Comme décrit', 'Poli : un petit rebond confirme.', `
:checked ~ svg { animation: a 240ms cubic-bezier(.23, 1, .32, 1); }
@keyframes a { 50% { transform: scale(1.12); } }`),
    K('tracee', 'Tracée', 'Dessiné : la marque se trace au stylo, sans fond plein.', `
.h, .d { transition: none; }
:checked ~ svg .d, :checked ~ svg .h { fill: var(--surface); stroke: var(--ink); }
.q { stroke-width: 3.6; }
:checked ~ svg .q { stroke: var(--accent); animation: t 340ms cubic-bezier(.5, 0, .2, 1); stroke-dasharray: 1; }
:checked ~ svg .h { stroke: var(--accent); stroke-width: 3.4; stroke-dasharray: 1; animation: t 620ms cubic-bezier(.5, 0, .2, 1); }
@keyframes t { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }`),
    K('remplie', 'Se remplit', 'Fluide : la couleur monte du fond comme dans un tube, puis se stabilise.', `
.p { fill: var(--accent); clip-path: inset(100% 0 0); transition: clip-path 260ms ease-in; }
:checked ~ svg .p { clip-path: inset(0); transition: clip-path 420ms cubic-bezier(.3, 1.25, .5, 1); }
:checked ~ svg .d, :checked ~ svg .h { fill: var(--surface); }
.q { transition: opacity 200ms; }
:checked ~ svg .q { transition-delay: 160ms; }`, duo('', (k) => (k ? `<path class="h" d="${COEUR}"/><path class="p" d="${COEUR}"/>` : `<rect class="d" x="3" y="3" width="18" height="18" rx="3"/><rect class="p" x="3" y="3" width="18" height="18" rx="3"/><path class="q" d="${COCHE}"/>`))),
    K('tampon', 'Tampon', 'Lourd : la marque tombe de haut et fait trembler son étiquette.', `
.g { transform-origin: 12px 12px; }
:checked ~ svg .g { animation: a 260ms; }
label:has(:checked) { animation: s 180ms 170ms; }
@keyframes a { 0% { transform: scale(2.7) rotate(-14deg); opacity: 0; animation-timing-function: cubic-bezier(.7, 0, 1, .6); } 65% { transform: scale(.9); opacity: 1; } 100% { transform: none; } }
@keyframes s { 30% { transform: translateY(4px); } 65% { transform: translateY(-2px); } }`, duo('', (k) => `${k ? `<path d="${COEUR}"/>` : '<rect x="3" y="3" width="18" height="18" rx="3"/>'}<g class="g">${signe(k)}</g>`)),
    K('piece', 'Pièce', 'Retournée : il y a un autre côté, et on le voit passer.', `
.m { perspective: 260px; }
.m svg { transform: rotateY(0deg); transition: transform 460ms cubic-bezier(.4, 0, .2, 1); }
.m svg * { transition: fill 1ms 190ms, stroke 1ms 190ms, opacity 1ms 190ms; }
:checked ~ svg { transform: rotateY(360deg); }
@keyframes z { to { opacity: 1; } }`),
    K('eclats', 'Éclats', 'Vif : six traits partent d’un coup, la récompense tient en un quart de seconde.', `
.m i { --n: 6; z-index: 1; border-radius: 50%; background: repeating-conic-gradient(from -4deg, var(--accent) 0 8deg, transparent 0 60deg); mask: radial-gradient(circle, transparent 58%, black 59% 70%, transparent 71%); transform: scale(.6); opacity: 0; }
:checked ~ i { animation: e 380ms cubic-bezier(.1, .8, .3, 1); }
:checked ~ svg { animation: p 180ms cubic-bezier(.2, .8, .3, 1); }
@keyframes e { 0% { transform: scale(.7); opacity: 1; } 60% { opacity: 1; } 100% { transform: scale(2.1); opacity: 0; } }
@keyframes p { from { transform: scale(.5); } }`, duo('<i></i>')),
    K('cran', 'Interrupteur', 'Sec : descend d’un cran et y reste. On sent le déclic, et l’état se lit de loin.', `
.m::before { content: ""; position: absolute; left: 4px; right: 4px; bottom: -8px; height: 3px; background: var(--ink); }
.m svg { transform: translateY(-6px); transition: transform 60ms steps(2, end); }
:checked ~ svg { transform: translateY(4px); }`),
    K('rebond', 'Tremblote', 'Élastique : s’écrase, s’étire, tremblote et reprend sa forme.', `
.m svg { transform-origin: 50% 90%; }
:checked ~ svg { animation: g 760ms ease-out; }
@keyframes g { 0% { transform: scale(1.35, .55); } 22% { transform: scale(.78, 1.28); } 42% { transform: scale(1.14, .86); } 62% { transform: scale(.94, 1.07); } 82% { transform: scale(1.03, .97); } 100% { transform: none; } }`),
    K('onde', 'Rond dans l’eau', 'Calme : la couleur s’étend du centre et une onde s’éloigne doucement.', `
.m i { border: 2px solid var(--accent); border-radius: 50%; opacity: 0; }
:checked ~ i { animation: o 900ms ease-out; }
@keyframes o { 0% { transform: scale(.8); opacity: .9; } 100% { transform: scale(1.75); opacity: 0; } }
.p { fill: var(--accent); clip-path: circle(0 at 50% 50%); transition: clip-path 400ms ease-out; }
:checked ~ svg .p { clip-path: circle(75% at 50% 50%); }
:checked ~ svg .d, :checked ~ svg .h { fill: var(--surface); stroke: var(--ink); transition: stroke 400ms; }
.q { transition: opacity 200ms 160ms; }`, duo('<i></i>', (k) => (k ? `<path class="h" d="${COEUR}"/><path class="p" d="${COEUR}"/>` : `<rect class="d" x="3" y="3" width="18" height="18" rx="3"/><rect class="p" x="3" y="3" width="18" height="18" rx="3"/><path class="q" d="${COCHE}"/>`))),
  ],
};

/* ---------- Ligne cochée ---------- */
const ART = [['Ramettes', '2'], ['Colle', '2 tubes'], ['Feutres', '1 lot'], ['Agrafes', '1 boîte']];
const LC = `
.zone { width: 100%; }
.lc { width: 100%; margin: 0; padding: 0; list-style: none; }
.lc li { border-bottom: 1px solid var(--line); background: var(--surface); }
.lc label { position: relative; display: flex; align-items: center; gap: 12px; min-height: 50px; cursor: pointer; }
.lc input { flex: none; width: 22px; height: 22px; margin: 0 0 0 2px; accent-color: var(--ink); cursor: pointer; }
.lc span { position: relative; }
.lc b { margin-left: auto; font-weight: 600; font-variant-numeric: tabular-nums; }`;
const LB = (sup = '') => `<div class="zone"><ul class="lc">${ART.map(([n, q], i) => `<li style="--i:${i}"><label><input type="checkbox"><span>${n}${sup}</span><b>${q}</b></label></li>`).join('')}</ul></div>`;
const coche1 = (root) => { const t = setTimeout(() => root.querySelectorAll('input')[1].click(), 800); root.querySelector('.zone').addEventListener('pointerdown', () => clearTimeout(t)); return () => clearTimeout(t); };
const L = (id, name, idea, css, html = LB(), js = coche1) => ({ id, name, idea, html, css: `${LC}${css}${CRM}`, js });
const ligne = {
  id: 'ligne-cochee', montre: ['clic li:nth-child(1) input', 'clic li:nth-child(2) input'], name: 'Ligne cochée', size: 's',
  spec: 'La couleur du texte s’éteint en 260 ms, le texte est barré.',
  trigger: 'coche plusieurs lignes, puis décoche',
  variants: [
    L('actuel', 'Comme décrit', 'Poli : le texte s’éteint et se barre.', `
.lc label { transition: color 260ms; }
.lc label:has(:checked) { color: var(--muted); }
.lc label:has(:checked) span { text-decoration: line-through; }`),
    L('rature', 'Rature', 'À la main : un coup de crayon tremblé raye toute la ligne.', `
.lc svg { position: absolute; left: 36px; right: 0; top: 50%; width: calc(100% - 36px); height: 14px; margin-top: -7px; fill: none; stroke: var(--ink); stroke-width: 2.4; stroke-linecap: round; pointer-events: none; }
.lc path { stroke-dasharray: 1 3; stroke-dashoffset: 1.05; transition: stroke-dashoffset 160ms; }
.lc label:has(:checked) path { stroke-dashoffset: 0; transition: stroke-dashoffset 480ms cubic-bezier(.5, 0, .3, 1); }`, LB().replaceAll('</label>', '<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 8C30 3 52 11 84 7s46-4 70 0 32 1 44-2"/></svg></label>')),
    L('descend', 'Passe en bas', 'Utile : la ligne saute à la fin de la liste, il ne reste en haut que ce qui manque.', `
.lc li { position: relative; }
.lc li:has(:checked) { z-index: 1; }
.lc label { transition: color 300ms; }
.lc label:has(:checked) { color: var(--muted); }`, undefined, (root) => {
      const ul = root.querySelector('ul'), li = [...ul.children], calm = matchMedia('(prefers-reduced-motion: reduce)');
      ul.addEventListener('change', (e) => {
        const from = new Map(li.map((x) => [x, x.offsetTop])), done = (x) => +x.querySelector('input').checked, f = e.target;
        [...li].sort((a, b) => done(a) - done(b) || li.indexOf(a) - li.indexOf(b)).forEach((x) => ul.append(x));
        f.focus({ preventScroll: true });
        if (calm.matches) return;
        li.forEach((x) => { const d = from.get(x) - x.offsetTop; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: x.contains(f) ? 520 : 340, easing: x.contains(f) ? 'cubic-bezier(.4, 1.35, .5, 1)' : 'cubic-bezier(.3, 0, .2, 1)' }); });
      });
      const t = setTimeout(() => li[1].querySelector('input').click(), 800);
      root.querySelector('.zone').addEventListener('pointerdown', () => clearTimeout(t));
      return () => clearTimeout(t);
    }),
    L('surligne', 'Surlignée', 'Net : un aplat traverse la ligne d’un bord à l’autre ; ce qui est fait se voit de loin.', `
.lc label { padding: 0 8px; background: linear-gradient(var(--ink) 0 0) 0 0 / 0 100% no-repeat; transition: background-size 240ms cubic-bezier(.6, 0, .2, 1); }
.lc span { transition: color 1ms 150ms; } .lc b { transition: color 1ms 70ms; }
.lc label:has(:checked) { background-size: 100% 100%; }
.lc label:has(:checked) :is(span, b) { color: var(--surface); }
.lc label:has(:checked) span { transition-delay: 80ms; } .lc label:has(:checked) b { transition-delay: 150ms; }
.lc label:has(:checked) input { accent-color: var(--surface); }`),
    L('decale', 'Mise de côté', 'Sec : la ligne se pousse d’un coup vers la droite. L’alignement suffit à lire l’état.', `
.lc label { transition: transform 90ms cubic-bezier(.2, 0, 1, .8); }
.lc span { font-weight: 600; }
.lc label:has(:checked) { transform: translateX(44px); margin-right: 44px; }
.lc label:has(:checked) span { font-weight: 400; }`),
    L('tasse', 'Se tasse', 'Lourd : la ligne faite s’écrase et perd un tiers de sa hauteur, les autres se resserrent dessus.', `
.lc label { min-height: 66px; padding: 0 10px; font-size: 18px; transition: min-height 420ms cubic-bezier(.6, 0, .3, 1.3); }
.lc :is(span, b) { transform-origin: 0 50%; transition: transform 420ms cubic-bezier(.6, 0, .3, 1.3), color 260ms; }
.lc b { transform-origin: 100% 50%; }
.lc li:has(:checked) { background: var(--sunken); }
.lc li:has(:checked) label { min-height: 44px; }
.lc label:has(:checked) :is(span, b) { transform: scale(.78); color: var(--muted); }`),
    L('morse', 'Barrée par à-coups', 'Mécanique : le trait avance en quatre coups, comme une machine qui poinçonne.', `
.lc span::after { content: ""; position: absolute; inset: calc(50% - 2px) -4px auto; height: 4px; background: var(--ink); clip-path: inset(0 100% 0 0); }
.lc label:has(:checked) span::after { clip-path: inset(0); animation: m 360ms steps(4, end); }
@keyframes m { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }`),
    L('boite', 'Tombe dans la boîte', 'Joueur : une bille quitte la case, saute dans la boîte, et le compte monte. On sait toujours combien on en a.', `
.lc label { transition: color 300ms; }
.lc label:has(:checked) { color: var(--muted); }
.pan { position: relative; display: flex; align-items: center; justify-content: space-between; margin: 12px 0 0; padding: 8px 16px; border: 2px solid var(--ink); border-top-width: 0; border-radius: 0 0 18px 18px; font-weight: 600; }
.pan b { display: inline-block; font-size: 24px; line-height: 1.2; font-variant-numeric: tabular-nums; }
.zone { position: relative; }
.bille { position: absolute; z-index: 2; left: -8px; top: -8px; width: 16px; height: 16px; border-radius: 50%; background: var(--accent); pointer-events: none; }`,
      LB().replace('</ul></div>', '</ul><p class="pan" role="status"><span>Dans la boîte</span> <b>0</b></p></div>'), (root) => {
        const z = root.querySelector('.zone'), p = root.querySelector('.pan'), b = p.querySelector('b'), li = [...root.querySelectorAll('input')], calm = matchMedia('(prefers-reduced-motion: reduce)');
        const dit = () => { b.textContent = li.filter((x) => x.checked).length; if (!calm.matches) b.animate([{ transform: 'translateY(-7px) scale(1.25)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3, 1.8, .5, 1)' }); };
        z.addEventListener('change', (e) => {
          if (calm.matches || !e.target.checked) { dit(); return; }
          const o = z.getBoundingClientRect(), c = e.target.getBoundingClientRect(), f = p.getBoundingClientRect(), d = document.createElement('i');
          const x = c.x - o.x + 11, y = c.y - o.y + 11, x2 = f.right - o.x - 60, y2 = f.y - o.y + 20;
          d.className = 'bille';
          z.append(d);
          const pas = [...Array(13)].map((_, i) => { const t = i / 12; return { transform: `translate(${x + (x2 - x) * t}px, ${y + (y2 - y) * t * t - 90 * t * (1 - t)}px)` }; });
          d.animate(pas, { duration: 480, easing: 'linear' }).onfinish = () => { d.remove(); dit(); };
        });
        const t = setTimeout(() => li[1].click(), 800);
        z.addEventListener('pointerdown', () => clearTimeout(t));
        return () => clearTimeout(t);
      }),
    L('fond', 'Se dissout', 'Calme : la quantité s’en va, le mot pâlit lentement ; la liste se vide sans bruit.', `
.lc :is(span, b) { transition: color 1100ms ease, opacity 700ms ease; }
.lc b { transition: opacity 700ms ease; }
.lc input { transition: opacity 1100ms ease; }
.lc label:has(:checked) span { color: var(--muted); }
.lc label:has(:checked) b { opacity: 0; }
.lc label:has(:checked) input { opacity: .6; }`),
  ],
};

/* ---------- Onglet actif ---------- */
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.map((x) => `<path pathLength="1" d="${x}"/>`).join('')}</svg>`;
const ONG = [['Aujourd’hui', ['M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0', 'M12 3v2M12 19v2M3 12h2M19 12h2']], ['Semaine', ['M4 6h16v14H4z', 'M4 11h16M9 3v5M15 3v5']], ['Fiches', ['M5 4h4v16H5zM9 4h4v16H9z', 'M14.5 5l3.8-1 3.2 15-3.8 1z']], ['Achats', ['M4 9h16v11H4z', 'M3 5h18v4H3zM10 13h4']]];
const OC = `
.ap { position: relative; width: 100%; height: 170px; overflow: hidden; border: 1px solid var(--line); border-radius: var(--r); background: var(--sunken); }
.ap h4 { margin: 0; padding: 18px 16px; font-size: 24px; }
.on { --n: 0; position: absolute; inset: auto 0 0; display: grid; grid-template-columns: repeat(4, 1fr); height: 66px; background: var(--surface); border-top: 1px solid var(--line); }
.on button { position: relative; display: grid; justify-items: center; align-content: center; gap: 2px; min-width: 0; padding: 0; border: 0; background: none; font-size: 13px; cursor: pointer; }
.on svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.on [aria-current] { font-weight: 700; }
.on :focus-visible { outline-offset: -4px; }`;
const barre = (plus = '') => `<div class="zone ap"><h4 role="status">Aujourd’hui</h4><nav class="on" aria-label="Onglets">${plus}${ONG.map(([n, d], i) => `<button data-n="${i}"${i ? '' : ' aria-current="page"'}>${ic(d)}<span>${n}</span></button>`).join('')}</nav></div>`;
const onglets = (root) => {
  const nav = root.querySelector('.on'), b = [...nav.querySelectorAll('button')], h = root.querySelector('h4');
  const go = (n) => {
    b.forEach((x, i) => (i === n ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
    nav.style.setProperty('--n', n);
    h.textContent = b[n].textContent;
  };
  const t = setTimeout(() => go(1), 800);
  b.forEach((x, i) => x.addEventListener('click', () => { clearTimeout(t); go(i); }));
  return () => clearTimeout(t);
};
const O = (id, name, idea, css, html = barre()) => ({ id, name, idea, html, css: `${OC}${css}${CRM}`, js: onglets });
const onglet = {
  id: 'onglet', montre: ['clic [data-n="1"]', 'clic [data-n="3"]'], name: 'Onglet actif', size: 'm',
  spec: 'En 200 ms, l’icône de l’onglet choisi grandit (de 92 à 100 %) et s’affirme (opacité de 40 à 100 %).',
  trigger: 'touche les quatre onglets',
  variants: [
    O('actuel', 'Comme décrit', 'Poli : l’icône pâle s’affirme et grandit un peu.', `
.on svg { transform: scale(.92); opacity: .4; transition: transform 200ms cubic-bezier(.23, 1, .32, 1), opacity 200ms; }
.on [aria-current] svg { transform: none; opacity: 1; }`),
    O('chenille', 'Chenille', 'Élastique : le trait s’étire jusqu’au nouvel onglet, puis sa queue le rattrape.', `
.tr { position: absolute; top: -2px; left: calc(var(--n) * 25% + 5%); right: calc((3 - var(--n)) * 25% + 5%); height: 5px; border-radius: 3px; background: var(--accent); transition: left 460ms cubic-bezier(.5, 0, .1, 1.2), right 460ms cubic-bezier(.1, .9, .2, 1); }`, barre('<i class="tr"></i>')),
    O('bascule', 'Bascule', 'Mécanique : la case tourne sur elle-même et montre sa face pleine ; l’ancienne se retourne en même temps.', `
.on { perspective: 500px; }
.on button { background: var(--surface); transform: rotateX(0deg); transition: transform 260ms linear(0, .25 50%, .75 50%, 1), color 1ms 130ms, background-color 1ms 130ms; }
.on [aria-current] { background: var(--ink); color: var(--surface); transform: rotateX(360deg); }
.on [aria-current]:focus-visible { outline-color: var(--surface); }`),
    O('plongeoir', 'Plongeoir', 'Joueur : l’icône saute hors de la barre et reste perchée dans son rond.', `
.on button { align-content: end; padding-bottom: 9px; }
.on button::before { content: ""; position: absolute; top: -20px; left: calc(50% - 27px); width: 54px; height: 54px; border: 5px solid var(--sunken); border-radius: 50%; background: var(--accent); transform: translateY(23px) scale(0); transition: transform 140ms ease-in; }
.on svg, .on span { position: relative; }
.on svg { transition: transform 180ms ease-in; }
.on [aria-current]::before { transform: none; transition: transform 460ms ${SPR}; }
.on [aria-current] svg { color: var(--accent-ink); transform: translateY(-23px); transition: transform 460ms ${SPR}; }`),
    O('redessine', 'Redessinée', 'À la main : l’icône choisie se retrace trait par trait, plus épaisse.', `
.on [aria-current] svg { stroke-width: 2.6; }
.on [aria-current] path { stroke-dasharray: 1; animation: r 420ms cubic-bezier(.5, 0, .3, 1) backwards; }
.on [aria-current] path + path { animation-delay: 240ms; }
@keyframes r { from { stroke-dashoffset: 1; stroke-dasharray: 1; } to { stroke-dashoffset: 0; } }`),
    O('niveau', 'Niveau', 'Calme : la couleur monte sans hâte dans l’onglet choisi pendant qu’elle quitte l’ancien.', `
.on button::before { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 26%, transparent); transform: scaleY(0); transform-origin: 50% 100%; transition: transform 420ms ease-in-out; }
.on [aria-current]::before { transform: none; }
.on button > * { position: relative; }`),
    O('repere', 'Repère à crans', 'Sec : une encoche se déplace case par case, sans jamais glisser.', `
.on::before { content: ""; position: absolute; top: -1px; left: calc(var(--n) * 25% + 12.5% - 11px); width: 22px; height: 12px; background: var(--ink); clip-path: polygon(0 0, 100% 0, 50% 100%); transition: left 160ms steps(4, end); }
.on { border-top: 2px solid var(--ink); }
.on button { padding-top: 8px; }`),
    O('etiquette', 'Seul l’actif parle', 'Souple : l’onglet choisi s’élargit et dit son nom, les autres se serrent.', `
.on { display: flex; gap: 4px; padding: 8px; }
.on button { flex: 1 1 0; display: flex; align-items: center; justify-content: center; border-radius: 25px; font-size: 15px; overflow: hidden; transition: flex-grow 560ms ${SPR}, background-color 160ms; }
.on svg { flex: none; }
.on span { max-width: 0; opacity: 0; transition: max-width 300ms, opacity 100ms; }
.on [aria-current] { flex-grow: 2.4; background: var(--accent); color: var(--accent-ink); }
.on [aria-current] span { max-width: 80px; margin-left: 6px; opacity: 1; transition: max-width 300ms, opacity 200ms 120ms; }`),
    O('cloche', 'Cloche', 'Lourd : l’icône reçoit un coup et se balance de moins en moins, comme une cloche.', `
.on [aria-current] { background: var(--sunken); }
.on [aria-current] svg { transform-origin: 50% -30%; animation: c 1100ms ease-in-out; stroke-width: 2.4; }
@keyframes c { 0% { transform: none; animation-timing-function: ease-out; } 14% { transform: rotate(30deg); } 34% { transform: rotate(-22deg); } 54% { transform: rotate(13deg); } 74% { transform: rotate(-6deg); } 90% { transform: rotate(2deg); } 100% { transform: none; } }`),
  ],
};

export default { id: 'gestes', label: 'Mouvements', items: [arrivee, blocs, jours, accueil, depart, survol, coche, ligne, onglet] };
