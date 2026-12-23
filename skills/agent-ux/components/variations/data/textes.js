// Accent as text: mixed with the ink, so it stays readable in light and dark whatever the accent.
const A = 'color-mix(in srgb, var(--accent) 60%, var(--ink))';
// Reduced motion, limited to the variation's own block: everything lands at once.
const calme = (s) => `
@media (prefers-reduced-motion: reduce) { ${s}, ${s}::before, ${s}::after, ${s} *, ${s} *::before, ${s} *::after { animation-duration: 1ms !important; animation-delay: 0s !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
const m = (c, n) => `color-mix(in srgb, var(--${c}) ${n}%, var(--surface))`;

const TARTE = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" style="fill:${m('warn', 60)}"/><circle cx="50" cy="50" r="40" style="fill:${m('warn', 26)}"/>${[[50, 26], [71, 38], [71, 62], [50, 74], [29, 62], [29, 38], [50, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" style="fill:${m('alert', 78)}"/><circle cx="${x}" cy="${y}" r="5" style="fill:${m('alert', 45)}"/>`).join('')}<path d="M36 46q8-10 16-2-8 9-16 2zM58 66q3-11 13-9-2 11-13 9zM56 28q9-7 14 1-8 6-14-1z" style="fill:var(--ok)"/></svg>`;

const COURSES = ['250 g de farine', '3 œufs', 'Crème fraîche'];
const mots = (dans = (t) => t) => `<ul class="l">${COURSES.map((t, i) => `<li><label><input type="checkbox"${i ? '' : ' checked'}><span data-t="${t}">${dans(t)}</span></label></li>`).join('')}</ul>`;
const MOTS = `
.l { margin: 0; padding: 0; list-style: none; font-size: 18px; }
.l label { position: relative; display: flex; align-items: center; min-height: 44px; }
.l input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.l span { position: relative; white-space: nowrap; }
.l input:focus-visible + span { outline: 3px solid var(--accent); outline-offset: 4px; }`;

const SIX = [['cat', 'Plat'], ['info', 'Pour 4'], ['av', 'Contient des noix'], ['inc', 'Peut-être du lait'], ['st', 'Brouillon'], ['src', 'Carnet de Mamie']];
const six = (dans = (t) => t) => `<ul class="e">${SIX.map(([c, t], i) => `<li class="${c}" style="--i:${i}">${dans(t, c, i)}</li>`).join('')}</ul>`;
const E = `
.e { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin: 0; padding: 0; list-style: none; font-size: 14px; }`;

const EVITE = ['Noix', 'Gluten', 'Coriandre', 'Porc'];
const puces = (dans, d) => `<div class="p"><ul data-liste data-d="${d}" tabindex="-1" aria-label="Ce que j’évite">${EVITE.map((n) => `<li data-nom="${n}">${dans(n)}</li>`).join('')}</ul><p role="status"></p></div>`;
const croix = (n) => `<button data-x aria-label="Retirer ${n}">×</button>`;
const P = `
.p { width: 100%; min-height: 150px; }
.p ul { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 0; padding: 0; list-style: none; outline: 0; }
.p p { margin: 12px 0 0; min-height: 21px; text-align: center; font-size: 14px; color: var(--muted); }
.p button { border: 0; background: none; cursor: pointer; }`;
// Removes the item whose [data-x] is pressed: marks it data-part, lets the CSS play for data-d ms, then takes it out. Focus goes to a neighbour.
function retire(root) {
  const l = root.querySelector('[data-liste]'), s = root.querySelector('[role=status]'), timers = [];
  l.addEventListener('click', (e) => {
    const b = e.target.closest('[data-x]'), p = b?.closest('li');
    if (!p || p.hasAttribute('data-part')) return;
    p.style.setProperty('--w', `${p.offsetWidth}px`);
    p.setAttribute('data-part', '');
    const rest = [...l.querySelectorAll('li:not([data-part]) [data-x]')];
    s.textContent = rest.length ? `Retiré : ${p.dataset.nom}` : 'La liste est vide';
    (rest.find((x) => b.compareDocumentPosition(x) & 4) || rest.at(-1) || l).focus({ preventScroll: true });
    timers.push(setTimeout(() => p.remove(), +l.dataset.d));
  });
  return () => timers.forEach(clearTimeout);
}
// A button that opens or closes what follows it.
function ouvre(root) {
  const b = root.querySelector('[aria-expanded]');
  b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'));
}

export default {
  id: 'textes', label: 'Textes et marques',
  items: [
    {
      id: 'titre-page', name: 'Titre de page', size: 'm',
      spec: 'Très grand, le plat du soir à l’accent. Le contenu monte de 12 px en 260 ms ; le mot mis en avant monte 120 ms plus tard.',
      trigger: 'Rejouer',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Tout monte un peu, le nom du plat arrive en dernier.',
          html: `<div class="t"><p>Jeudi 3 décembre</p><h1>Ce soir, <em>gratin de courge</em></h1></div>`,
          css: `
.t { width: 100%; animation: monte 260ms var(--ease) both; }
.t p { margin: 0 0 6px; color: var(--muted); }
.t h1 { margin: 0; font-size: 42px; line-height: 1.05; letter-spacing: -.02em; }
.t em { display: inline-block; font-style: normal; color: ${A}; animation: monte 260ms 120ms var(--ease) both; }
@keyframes monte { from { opacity: 0; transform: translateY(12px); } }${calme('.t')}`,
        },
        {
          id: 'rideau', name: 'Lignes levées', idea: 'Chaque ligne sort de derrière un bord net : rien ne flotte, la lecture commence tout de suite.',
          html: `<h1 class="t"><span><b>Gratin</b></span> <span><b>de courge</b></span> <span class="m"><b>jeudi, 20 h</b></span></h1>`,
          css: `
.t { width: 100%; margin: 0; font-size: 54px; line-height: 1; letter-spacing: -.03em; }
.t span { display: block; overflow: hidden; padding-bottom: .14em; margin-bottom: -.06em; }
.t b { display: block; font-weight: 750; animation: leve 520ms cubic-bezier(.16, 1, .3, 1) both; }
.t span:nth-child(2) b { animation-delay: 90ms; }
.t .m { margin-top: 10px; padding-top: 10px; border-top: 2px solid var(--ink); font-size: 18px; line-height: 1.3; letter-spacing: 0; }
.t .m b { font-weight: 500; animation-delay: 240ms; }
@keyframes leve { from { transform: translateY(115%); } }${calme('.t')}`,
        },
        {
          id: 'largeur', name: 'Pleine largeur', idea: 'Le nom du plat remplit toujours la largeur, court ou long : aucun titre ne paraît perdu.',
          html: `<div class="t"><p><span>Ce soir</span><span>35 min</span></p><h1><span>Gratin de courge</span></h1></div>`,
          css: `
.t { width: 100%; contain: inline-size; }
.t p { display: flex; justify-content: space-between; margin: 0 0 4px; font-weight: 600; }
.t h1 { margin: 0; line-height: 1.1; letter-spacing: -.04em; font-weight: 800; white-space: nowrap; }
.t h1, .t h1 span { transition-property: none; }
.t h1 span { display: inline-block; transform-origin: 0 100%; animation: etire 480ms cubic-bezier(.3, 1.3, .5, 1) both; }
@keyframes etire { from { transform: scaleX(.3); } }${calme('.t')}`,
          js(root) {
            const h = root.querySelector('h1'), s = h.querySelector('span');
            const fit = () => { h.style.fontSize = '100px'; h.style.fontSize = `${Math.min(140, 98 * h.clientWidth / s.offsetWidth)}px`; };
            const ro = new ResizeObserver(fit);
            ro.observe(h.parentElement);
            return () => ro.disconnect();
          },
        },
        {
          id: 'ephemeride', name: 'Éphéméride', idea: 'La date devient un objet qu’on repère de loin ; la page de la veille se détache.',
          html: `<div class="t"><div class="j"><small>jeudi</small><b>3</b><i aria-hidden="true"><small>mercredi</small><b>2</b></i></div><h1>Gratin de courge</h1></div>`,
          css: `
.t { display: grid; grid-template-columns: 104px 1fr; gap: 20px; align-items: center; width: 100%; }
.t h1 { margin: 0; font-size: 32px; line-height: 1.08; letter-spacing: -.02em; }
.j { position: relative; height: 116px; border: 1.5px solid var(--ink); border-radius: var(--r); perspective: 500px; }
.j, .j i { display: grid; grid-template-rows: 32px 1fr; justify-items: center; font-style: normal; }
.j small { width: 100%; padding-top: 5px; text-align: center; font-size: 14px; font-weight: 600; border-bottom: 1.5px solid currentColor; }
.j b { align-self: center; font-size: 58px; line-height: 1; font-variant-numeric: tabular-nums; }
.j i { position: absolute; inset: 0; border-radius: inherit; background: var(--accent); color: var(--accent-ink); transform-origin: 50% 0; backface-visibility: hidden; animation: page 520ms 220ms cubic-bezier(.5, 0, .8, .5) both; }
@keyframes page { to { transform: rotateX(96deg); visibility: hidden; } }${calme('.t')}`,
        },
        {
          id: 'affiche', name: 'Affiche', idea: 'Un aplat de couleur se déroule, puis le titre s’y pose : la page a tout de suite un visage.',
          html: `<div class="t"><h1>Gratin<br>de courge</h1><p><span>Ce soir</span><span>4 personnes</span><span>35 min</span></p></div>`,
          css: `
.t { display: grid; align-content: space-between; gap: 40px; width: 100%; padding: 18px; background: var(--accent); color: var(--accent-ink); animation: deroule 520ms cubic-bezier(.7, 0, .2, 1) both; }
.t h1 { margin: 0; font-size: 46px; line-height: .98; letter-spacing: -.03em; animation: fondu 200ms 460ms both; }
.t p { display: flex; justify-content: space-between; gap: 12px; margin: 0; padding-top: 10px; border-top: 1.5px solid currentColor; font-size: 15px; font-weight: 600; animation: fondu 200ms 560ms both; }
@keyframes deroule { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes fondu { from { opacity: 0; } }${calme('.t')}`,
        },
        {
          id: 'assiette', name: 'Assiette qui roule', idea: 'Le plat arrive en roulant et s’arrête contre son nom : on voit ce qu’on mange avant de lire.',
          html: `<div class="t"><h1>Tarte aux tomates</h1><p>Ce soir, prête en 50 min</p>${TARTE}</div>`,
          css: `
.t { position: relative; width: 100%; min-height: 168px; padding: 26px calc(min(38%, 168px) + 14px) 0 0; overflow: hidden; }
.t h1 { margin: 0 0 8px; font-size: 34px; line-height: 1.02; letter-spacing: -.02em; }
.t p { margin: 0; color: var(--muted); }
.t svg { position: absolute; right: 0; top: 0; width: min(38%, 168px); animation: roule 900ms cubic-bezier(.2, .9, .3, 1.06) both; }
@keyframes roule { from { transform: translateX(200px) rotate(300deg); } }${calme('.t')}`,
        },
        {
          id: 'marches', name: 'Mot à mot', idea: 'Les mots tombent en place d’un coup sec, en escalier, comme si on les disait.',
          html: `<h1 class="t"><span>Jeudi,</span> <span>gratin</span> <span>de courge.</span></h1>`,
          css: `
.t { width: 100%; margin: 0; font-size: 40px; line-height: 1.12; font-weight: 500; letter-spacing: -.02em; }
.t span { display: block; animation: pose 1ms calc(var(--n) * 190ms) both; }
.t span:nth-child(1) { --n: 0; color: var(--muted); }
.t span:nth-child(2) { --n: 1; margin-left: 1.1em; }
.t span:nth-child(3) { --n: 2; margin-left: 2.2em; font-weight: 800; }
@keyframes pose { from { visibility: hidden; } to { visibility: visible; } }${calme('.t')}`,
        },
        {
          id: 'repli', name: 'Qui se range', idea: 'Très grand en haut de page, il se range en une ligne quand on défile : on sait toujours où on est.',
          html: `<div class="t"><header><h1>Gratin de courge</h1><span>35 min</span></header><div class="d" tabindex="0" role="region" aria-label="Recette, à faire défiler"><p>Coupe la courge en tranches fines.</p><p>Fais fondre les poireaux dix minutes.</p><p>Alterne les couches dans le plat.</p><p>Verse la crème, sale, poivre.</p><p>Enfourne à 190 degrés.</p><p>Laisse reposer avant de servir.</p></div></div>`,
          css: `
.t { --p: 0; position: relative; width: 100%; height: 250px; border: 1.5px solid var(--line); border-radius: var(--r); overflow: hidden; }
.t header { position: absolute; z-index: 1; inset: 0 0 auto; display: flex; align-items: end; justify-content: space-between; gap: 12px; height: calc(128px - 76px * var(--p)); padding: 12px 16px; background: var(--surface); border-bottom: calc(1px + 2px * var(--p)) solid var(--ink); }
.t h1 { margin: 0; font-size: calc(40px - 21px * var(--p)); line-height: 1.02; letter-spacing: -.02em; }
.t header span { flex: none; color: var(--muted); font-size: 15px; }
.d { height: 100%; overflow: auto; padding: 140px 16px 60px; }
.d:focus-visible { outline-offset: -3px; }
.d p { margin: 0; padding: 12px 0; border-bottom: 1px solid var(--line); }`,
          js(root) {
            const t = root.querySelector('.t'), d = root.querySelector('.d');
            d.addEventListener('scroll', () => t.style.setProperty('--p', Math.min(1, d.scrollTop / 76)), { passive: true });
          },
        },
        {
          id: 'soirs', name: 'D’un soir à l’autre', idea: 'Le titre sert aussi à changer de jour : il arrive du côté où l’on va.',
          html: `<div class="t"><div class="n"><button data-s="-1" aria-label="Soir précédent">←</button><span>Jeudi</span><button data-s="1" aria-label="Soir suivant">→</button></div><div class="f" aria-live="polite"><h1>Gratin de courge</h1></div></div>`,
          css: `
.t { width: 100%; }
.n { display: flex; align-items: center; gap: 4px; margin-left: -12px; font-weight: 600; }
.n span { min-width: 84px; text-align: center; }
.n button { width: 44px; height: 44px; border: 0; border-radius: 50%; background: none; font-size: 20px; cursor: pointer; }
.n button:hover { background: var(--sunken); }
.f { overflow: hidden; min-height: 96px; }
.f h1 { margin: 0; font-size: 42px; line-height: 1.1; letter-spacing: -.02em; }`,
          js(root) {
            const s = [['Lundi', 'Soupe de lentilles'], ['Mardi', 'Pâtes au citron'], ['Mercredi', 'Curry de pois chiches'], ['Jeudi', 'Gratin de courge'], ['Vendredi', 'Cabillaud au four'], ['Samedi', 'Tarte aux tomates'], ['Dimanche', 'Poulet rôti']];
            const j = root.querySelector('.n span'), h = root.querySelector('h1');
            const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let i = 3;
            root.querySelector('.n').addEventListener('click', (e) => {
              const d = +e.target.closest('button')?.dataset.s;
              if (!d) return;
              i = (i + d + s.length) % s.length;
              [j.textContent, h.textContent] = s[i];
              if (!calm) h.animate([{ transform: `translateX(${d * 100}%)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2, 1, .3, 1)' });
            });
          },
        },
      ],
    },
    {
      id: 'titre-section', name: 'Titre de section', size: 'm',
      spec: 'Un surtitre en petites capitales, puis le titre. Le bloc monte de 12 px en 260 ms.',
      trigger: 'Rejouer',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Surtitre discret, titre dessous, une montée courte.',
          html: `<div class="s"><p>Avant ce soir</p><h2>Il manque trois choses</h2></div>`,
          css: `
.s { width: 100%; animation: monte 260ms var(--ease) both; }
.s p { margin: 0 0 2px; font-size: 18px; font-variant-caps: all-small-caps; letter-spacing: .03em; color: var(--muted); }
.s h2 { margin: 0; font-size: 26px; line-height: 1.15; }
@keyframes monte { from { opacity: 0; transform: translateY(12px); } }${calme('.s')}`,
        },
        {
          id: 'compte', name: 'Avec son compte', idea: 'Le nombre est aussi grand que le titre : on sait combien avant de lire la liste.',
          html: `<div class="s"><h2>À acheter<small>avant ce soir</small></h2><b>9</b></div>`,
          css: `
.s { display: flex; align-items: end; justify-content: space-between; gap: 16px; width: 100%; padding-top: 12px; border-top: 4px solid var(--ink); }
.s h2 { margin: 0; font-size: 24px; line-height: 1.15; }
.s small { display: block; font-size: 15px; font-weight: 400; color: var(--muted); }
.s b { font-size: 60px; line-height: .8; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }`,
          js(root) {
            const b = root.querySelector('b');
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
            const fin = +b.textContent;
            let n = 0;
            b.textContent = 0;
            const t = setInterval(() => { b.textContent = ++n; if (n >= fin) clearInterval(t); }, 55);
            return () => clearInterval(t);
          },
        },
        {
          id: 'intercalaire', name: 'Intercalaire', idea: 'Le surtitre est l’onglet d’un classeur : la section a un bord, on voit où elle commence.',
          html: `<div class="s"><p><span>Avant ce soir</span></p><h2>Il manque trois choses</h2></div>`,
          css: `
.s { width: 100%; }
.s p { margin: 0 0 0 16px; overflow: hidden; line-height: 0; }
.s span { display: inline-block; padding: 7px 16px; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: var(--r) var(--r) 0 0; font-size: 14px; line-height: 1.45; font-weight: 600; animation: sort 340ms 80ms cubic-bezier(.3, 1.4, .5, 1) both; }
.s h2 { margin: 0; padding: 16px; border-top: 1.5px solid var(--ink); background: var(--sunken); font-size: 24px; line-height: 1.15; }
@keyframes sort { from { transform: translateY(100%); } }${calme('.s')}`,
        },
        {
          id: 'marge', name: 'Dans la marge', idea: 'Le surtitre passe à gauche dans sa propre colonne : les titres s’alignent tous sur le même axe.',
          html: `<div class="s"><p>Avant<br>ce soir</p><h2>Il manque trois choses</h2></div>`,
          css: `
.s { position: relative; display: grid; grid-template-columns: 76px 1fr; gap: 28px; width: 100%; padding: 4px 0; }
.s::before { content: ""; position: absolute; left: 90px; top: 0; bottom: 0; width: 1.5px; background: var(--ink); transform-origin: 0 0; animation: descend 420ms var(--ease) both; }
.s p { margin: 4px 0 0; font-size: 14px; line-height: 1.3; text-align: right; color: var(--muted); animation: gauche 300ms 200ms var(--ease) both; }
.s h2 { margin: 0; font-size: 26px; line-height: 1.15; animation: droite 300ms 200ms var(--ease) both; }
@keyframes descend { from { transform: scaleY(0); } }
@keyframes gauche { from { transform: translateX(14px); opacity: 0; } }
@keyframes droite { from { transform: translateX(-14px); opacity: 0; } }${calme('.s')}`,
        },
        {
          id: 'phrase', name: 'Une seule phrase', idea: 'Plus de petit texte au-dessus du grand : les deux se lisent d’une traite.',
          html: `<h2 class="s"><span>Avant ce soir,</span> il manque trois choses.</h2>`,
          css: `
.s { width: 100%; margin: 0; font-size: 28px; line-height: 1.18; font-weight: 650; letter-spacing: -.015em; text-wrap: balance; }
.s span { color: var(--muted); animation: eteint 900ms 300ms ease-in-out both; }
@keyframes eteint { from { color: var(--ink); } }${calme('.s')}`,
        },
        {
          id: 'trait', name: 'Trait qui pousse', idea: 'Le trait s’allonge et pousse le surtitre jusqu’au bord : la section occupe sa largeur.',
          html: `<div class="s"><p><i></i>avant ce soir</p><h2>Il manque trois choses</h2></div>`,
          css: `
.s { width: 100%; }
.s p { display: flex; align-items: center; gap: 12px; margin: 0 0 10px; font-size: 14px; font-weight: 600; white-space: nowrap; }
.s i { flex: 0 1 100%; height: 6px; background: var(--accent); animation: pousse 700ms cubic-bezier(.6, 0, .1, 1) both; }
.s h2 { margin: 0; font-size: 24px; line-height: 1.15; }
@keyframes pousse { from { flex-basis: 6px; } }${calme('.s')}`,
        },
        {
          id: 'colle', name: 'Étiquette collée', idea: 'Le surtitre est plaqué de travers sur le titre : une rubrique qui a du caractère.',
          html: `<div class="s"><h2>Il manque trois choses</h2><p>avant ce soir</p></div>`,
          css: `
.s { position: relative; width: 100%; padding-top: 24px; }
.s h2 { margin: 0; font-size: 38px; line-height: 1; letter-spacing: -.03em; }
.s p { position: absolute; top: -4px; left: 0; margin: 0; padding: 4px 10px; background: var(--ink); color: var(--surface); font-size: 14px; font-weight: 600; rotate: -4deg; animation: plaque 180ms 260ms cubic-bezier(.5, 0, 1, .6) both; }
@keyframes plaque { from { transform: scale(2.2); opacity: 0; } }${calme('.s')}`,
        },
        {
          id: 'ouvre', name: 'Titre qui range', idea: 'Tout le titre est un bouton : on range la section et il garde l’essentiel à droite.',
          html: `<div class="s"><h2><button aria-expanded="true"><span>Avant ce soir</span><small>3 à acheter</small></button></h2><div class="c"><ul><li>Poireaux</li><li>Crème fraîche</li><li>Gruyère râpé</li></ul></div></div>`,
          css: `
.s { width: 100%; }
.s h2 { margin: 0; overflow: hidden; border-bottom: 1.5px solid var(--ink); }
.s button { display: flex; align-items: baseline; justify-content: space-between; width: 100%; min-height: 48px; padding: 0; border: 0; background: none; font-size: 22px; font-weight: 650; text-align: left; cursor: pointer; }
.s button:focus-visible { outline-offset: -3px; }
.s small { font-size: 15px; font-weight: 500; color: var(--muted); transition: transform 260ms var(--ease), opacity 200ms; }
.s [aria-expanded=true] small { transform: translateY(24px); opacity: 0; }
.c { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 300ms var(--ease), visibility 300ms; }
.s h2:has([aria-expanded=true]) + .c { grid-template-rows: 1fr; visibility: visible; }
.c ul { min-height: 0; overflow: hidden; margin: 0; padding: 0; list-style: none; }
.c li { padding: 9px 0; border-bottom: 1px solid var(--line); }${calme('.s')}`,
          js: ouvre,
        },
      ],
    },
    {
      id: 'filets', name: 'Filets', size: 's',
      spec: 'Filet plein entre les lignes, pointillé pour ce qui est à part, épais au-dessus d’un total. Aucun mouvement.',
      trigger: 'Rejouer',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Trois traits, trois rôles : plein, pointillé, épais.',
          html: `<dl class="f"><div><dt>Poireaux</dt><dd>2,10 €</dd></div><div><dt>Gruyère</dt><dd>3,40 €</dd></div><div class="p"><dt>Sel, déjà là</dt><dd>0 €</dd></div><div class="t"><dt>Total</dt><dd>5,50 €</dd></div></dl>`,
          css: `
.f { width: 100%; margin: 0; font-variant-numeric: tabular-nums; }
.f div { display: flex; justify-content: space-between; padding: 9px 0; border-top: 1px solid var(--line); }
.f div:first-child { border: 0; }
.f dd { margin: 0; }
.f .p { border-top: 1.5px dotted var(--muted); color: var(--muted); }
.f .t { border-top: 3px solid var(--ink); font-weight: 700; }`,
        },
        {
          id: 'crayon', name: 'Au crayon', idea: 'Des traits tirés à la main, un peu tremblés : la liste ressemble à un carnet de cuisine.',
          html: `<dl class="f"><div><dt>Poireaux</dt><dd>2,10 €</dd></div><div><svg viewBox="0 0 300 6" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 3q40-3 90 0t110-.5 96 1"/></svg><dt>Gruyère</dt><dd>3,40 €</dd></div><div class="p"><svg viewBox="0 0 300 6" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 4q60-4 120-1t172-1"/></svg><dt>Sel, déjà là</dt><dd>0 €</dd></div><div class="t"><svg viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 3q90-3 294 0Q160 3 8 8q140-3 270-1"/></svg><dt>Total</dt><dd>5,50 €</dd></div></dl>`,
          css: `
.f { width: 100%; margin: 0; font-variant-numeric: tabular-nums; }
.f div { position: relative; display: flex; justify-content: space-between; padding: 10px 0; }
.f dd { margin: 0; }
.f svg { position: absolute; top: -3px; left: 0; width: 100%; height: 6px; overflow: visible; }
.f path { fill: none; stroke: var(--muted); stroke-width: 1.5; stroke-linecap: round; stroke-dasharray: 1; animation: tire 420ms ease-in-out both; }
.f .p { color: var(--muted); }
.f .p path { animation-delay: 260ms; }
.f .t { font-weight: 700; }
.f .t svg { height: 10px; }
.f .t path { stroke: var(--ink); stroke-width: 2.5; animation: tire 800ms 560ms ease-in-out both; }
@keyframes tire { from { stroke-dashoffset: 1; } }${calme('.f')}`,
        },
        {
          id: 'ticket', name: 'Ticket de caisse', idea: 'Le pointillé se détache vraiment : deux encoches, un bord déchiré. Le ticket sort par à-coups.',
          html: `<div class="k"><dl class="f"><div><dt>Poireaux</dt><dd>2,10 €</dd></div><div><dt>Gruyère</dt><dd>3,40 €</dd></div><div class="t"><dt>Total</dt><dd>5,50 €</dd></div></dl></div>`,
          css: `
.k { width: min(100%, 240px); overflow: hidden; border-top: 4px solid var(--ink); }
.f { margin: 0; padding: 10px 0 18px; background: var(--sunken); font-variant-numeric: tabular-nums; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 7px), 95% 100%, 90% calc(100% - 7px), 85% 100%, 80% calc(100% - 7px), 75% 100%, 70% calc(100% - 7px), 65% 100%, 60% calc(100% - 7px), 55% 100%, 50% calc(100% - 7px), 45% 100%, 40% calc(100% - 7px), 35% 100%, 30% calc(100% - 7px), 25% 100%, 20% calc(100% - 7px), 15% 100%, 10% calc(100% - 7px), 5% 100%, 0 calc(100% - 7px)); animation: imprime 700ms steps(7) both; }
.f div { display: flex; justify-content: space-between; padding: 7px 18px; }
.f dd { margin: 0; }
.f .t { position: relative; margin-top: 10px; padding-top: 16px; border-top: 2px dashed var(--muted); font-size: 19px; font-weight: 700; }
.f .t::before, .f .t::after { content: ""; position: absolute; top: -9px; width: 16px; height: 16px; border-radius: 50%; background: var(--surface); }
.f .t::before { left: -8px; }
.f .t::after { right: -8px; }
@keyframes imprime { from { transform: translateY(-100%); } }${calme('.k')}`,
        },
        {
          id: 'conduite', name: 'Points de conduite', idea: 'Le prix part du nom et déroule des points derrière lui, au lieu d’un trait entre les lignes : l’œil ne se trompe plus de ligne.',
          html: `<dl class="f"><div><dt>Poireaux</dt><dd>2,10 €</dd></div><div><dt>Gruyère</dt><dd>3,40 €</dd></div><div><dt>Sel, déjà là</dt><dd>0 €</dd></div><div class="t"><dt>Total</dt><dd>5,50 €</dd></div></dl>`,
          css: `
.f { width: 100%; margin: 0; font-variant-numeric: tabular-nums; }
.f div { display: flex; align-items: baseline; padding: 6px 0; }
.f dt { display: flex; flex: 1 1 auto; align-items: baseline; gap: 8px; margin-right: 8px; animation: court 480ms cubic-bezier(.4, 0, .2, 1) both; }
.f dd { margin: 0; }
.f dt::after { content: ""; flex: 1; height: 3px; background: radial-gradient(circle, var(--muted) 1.2px, transparent 1.6px) 0 0 / 8px 3px; }
.f div:nth-child(2) dt { animation-delay: 70ms; }
.f div:nth-child(3) dt { animation-delay: 140ms; }
.f .t { padding-top: 12px; font-size: 20px; font-weight: 700; }
.f .t dt { animation-delay: 210ms; }
.f .t dt::after { background: var(--ink); }
@keyframes court { from { flex-grow: 0; } }${calme('.f')}`,
        },
        {
          id: 'double', name: 'Double trait', idea: 'Le total est pris entre deux traits venus des deux côtés : la somme est fermée, comme dans un livre de comptes.',
          html: `<dl class="f"><div><dt>Poireaux</dt><dd>2,10 €</dd></div><div><dt>Gruyère</dt><dd>3,40 €</dd></div><div class="t"><dt>Total</dt><dd>5,50 €</dd></div></dl>`,
          css: `
.f { width: 100%; margin: 0; font-variant-numeric: tabular-nums; }
.f div { display: grid; grid-template-columns: 1fr 84px; padding: 7px 0; }
.f dd { margin: 0; text-align: right; }
.f .t { position: relative; margin-top: 8px; padding: 12px 0 14px; font-weight: 700; }
.f .t::before, .f .t::after { content: ""; position: absolute; right: 0; width: 84px; height: 2px; background: var(--ink); }
.f .t::before { top: 0; transform-origin: 0 0; animation: ferme 360ms 200ms var(--ease) both; }
.f .t::after { bottom: 0; height: 7px; background: none; border: solid var(--ink); border-width: 2px 0; transform-origin: 100% 0; animation: ferme 360ms 420ms var(--ease) both; }
@keyframes ferme { from { transform: scaleX(0); } }${calme('.f')}`,
        },
        {
          id: 'couture', name: 'Couture', idea: 'De vrais points de fil, posés un à un : un séparateur chaleureux qui reste discret.',
          html: `<dl class="f"><div><dt>Poireaux</dt><dd>2,10 €</dd></div><div><dt>Gruyère</dt><dd>3,40 €</dd></div><div class="t"><dt>Total</dt><dd>5,50 €</dd></div></dl>`,
          css: `
.f { width: 100%; margin: 0; font-variant-numeric: tabular-nums; }
.f div { position: relative; display: flex; justify-content: space-between; padding: 14px 0; }
.f dd { margin: 0; }
.f div + div::before { content: ""; position: absolute; inset: -1.5px 0 auto; height: 3px; background: repeating-linear-gradient(90deg, var(--accent) 0 12px, transparent 12px 20px); animation: coud 900ms steps(14) both; }
.f .t { font-weight: 700; }
.f div + .t::before { top: -5px; height: 9px; background: repeating-linear-gradient(115deg, var(--accent) 0 4px, transparent 4px 11px); animation-delay: 500ms; }
@keyframes coud { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }${calme('.f')}`,
        },
        {
          id: 'mesure', name: 'Trait qui mesure', idea: 'La longueur du trait dit la part de chaque article dans le total.',
          html: `<dl class="f"><div style="--v:38%"><dt>Poireaux</dt><dd>2,10 €</dd></div><div style="--v:62%"><dt>Gruyère</dt><dd>3,40 €</dd></div><div style="--v:0%"><dt>Sel, déjà là</dt><dd>0 €</dd></div><div class="t" style="--v:100%"><dt>Total</dt><dd>5,50 €</dd></div></dl>`,
          css: `
.f { width: 100%; margin: 0; font-variant-numeric: tabular-nums; }
.f div { position: relative; display: flex; justify-content: space-between; padding: 8px 0 11px; border-bottom: 1px solid var(--line); }
.f dd { margin: 0; }
.f div::after { content: ""; position: absolute; left: 0; bottom: -2px; width: var(--v); height: 4px; background: var(--accent); animation: mesure 700ms cubic-bezier(.2, 1.3, .4, 1) both; }
.f .t { font-weight: 700; }
.f .t::after { background: var(--ink); animation-delay: 300ms; }
@keyframes mesure { from { width: 0; } }${calme('.f')}`,
        },
        {
          id: 'ecarts', name: 'Sans trait', idea: 'Aucun filet : les lignes s’écartent en blocs et le total est le seul plein. Très calme.',
          html: `<dl class="f"><div><dt>Poireaux</dt><dd>2,10 €</dd></div><div><dt>Gruyère</dt><dd>3,40 €</dd></div><div class="p"><dt>Sel, déjà là</dt><dd>0 €</dd></div><div class="t"><dt>Total</dt><dd>5,50 €</dd></div></dl>`,
          css: `
.f { display: grid; gap: 5px; width: 100%; margin: 0; font-variant-numeric: tabular-nums; animation: ecarte 420ms var(--ease) both; }
.f div { display: flex; justify-content: space-between; padding: 9px 12px; background: var(--sunken); }
.f div:first-child { border-radius: var(--r) var(--r) 0 0; }
.f dd { margin: 0; }
.f .p { background: none; color: var(--muted); }
.f .t { border-radius: 0 0 var(--r) var(--r); background: var(--ink); color: var(--surface); font-weight: 700; }
@keyframes ecarte { from { gap: 0; } }${calme('.f')}`,
        },
      ],
    },
    {
      id: 'barre', name: 'Texte barré', size: 's',
      spec: 'Un mot coché : sa couleur s’éteint en 260 ms et il est barré.',
      trigger: 'le premier mot est déjà coché ; clique sur les autres, ou Tab puis Espace',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'La couleur s’éteint, un trait fin barre le texte.',
          html: mots(),
          css: `${MOTS}
.l span { transition: color 260ms; }
.l :checked + span { color: var(--muted); text-decoration: line-through; }${calme('.l')}`,
        },
        {
          id: 'plume', name: 'Trait de plume', idea: 'Un trait de stylo part de la gauche et dépasse un peu : on a le plaisir de rayer.',
          html: mots((t) => `${t}<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1 12q18-7 34-2t30-2 34 1"/></svg>`),
          css: `${MOTS}
.l svg { position: absolute; left: -6px; top: 0; width: calc(100% + 16px); height: 100%; overflow: visible; }
.l path { fill: none; stroke: var(--accent); stroke-width: 2.4; stroke-dasharray: 1.1; stroke-dashoffset: 1.1; transition: stroke-dashoffset 340ms cubic-bezier(.6, 0, .2, 1); }
.l span { transition: color 200ms 200ms; }
.l :checked + span { color: var(--muted); }
.l :checked + span path { stroke-dashoffset: 0; }${calme('.l')}`,
        },
        {
          id: 'rature', name: 'Raturé', idea: 'Un gribouillis recouvre le mot : de loin, on ne voit plus que ce qui reste à prendre.',
          html: mots((t) => `${t}<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 16L8 6l5 13 7-14 6 14 7-13 6 14 7-15 6 14 7-13 6 13 7-14 6 14 7-13 6 12 7-12"/></svg>`),
          css: `${MOTS}
.l svg { position: absolute; left: -4px; top: 0; width: calc(100% + 8px); height: 100%; overflow: visible; }
.l path { fill: none; stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; stroke-dasharray: 1.02; stroke-dashoffset: 1.02; transition: stroke-dashoffset 520ms linear; }
.l :checked + span { color: var(--muted); }
.l :checked + span path { stroke-dashoffset: 0; }${calme('.l')}`,
        },
        {
          id: 'tasse', name: 'Tassé', idea: 'Le mot rétrécit derrière sa coche : la liste s’allège au fur et à mesure, sans rien rayer.',
          html: mots(),
          css: `${MOTS}
.l span { transform-origin: 0 50%; transition: transform 300ms cubic-bezier(.3, 1.5, .5, 1), color 200ms; }
.l span::before { content: "✓"; position: absolute; right: calc(100% + 8px); color: var(--ok); font-weight: 700; transform: scale(0); transition: transform 240ms cubic-bezier(.3, 1.8, .5, 1); }
.l :checked + span { color: var(--muted); transform: translateX(26px) scale(.78); }
.l :checked + span::before { transform: scale(1.2); }${calme('.l')}`,
        },
        {
          id: 'gomme', name: 'Gommé', idea: 'Une gomme passe et laisse une trace en pointillé : on sait encore ce qu’il y avait.',
          html: mots((t) => `${t}<i></i>`),
          css: `${MOTS}
.l i { position: absolute; left: -14px; top: 0; width: 22px; height: 26px; border-radius: 4px; background: var(--accent); rotate: 14deg; opacity: 0; }
.l :checked + span { color: var(--muted); font-size: 15px; border-bottom: 2px dotted var(--muted); animation: efface 460ms ease-in-out both; }
.l :checked + span i { animation: passe 460ms ease-in-out both; }
@keyframes efface { from { color: var(--ink); } 60% { color: transparent; } }
@keyframes passe { 0% { left: -14px; opacity: 1; } 25% { translate: 0 5px; } 50% { translate: 0 -5px; } 75% { translate: 0 5px; } 90% { opacity: 1; } 100% { left: calc(100% - 6px); opacity: 0; } }${calme('.l')}`,
        },
        {
          id: 'tranche', name: 'Tranché', idea: 'Un coup de couteau : le mot se coupe en deux et les moitiés se décalent. Très sec.',
          html: mots((t) => `<b>${t}</b>`),
          css: `${MOTS}
.l b { display: inline-block; font-weight: 600; clip-path: inset(-4px -9px 48% -9px); }
.l span::after { content: attr(data-t) / ""; position: absolute; inset: 0; font-weight: 600; clip-path: inset(52% -9px -4px -9px); }
.l b, .l span::after { transition: transform 110ms cubic-bezier(.2, 0, 0, 1), color 200ms 80ms; }
.l :checked + span { color: var(--muted); }
.l :checked + span b { transform: translateX(-3px); }
.l :checked + span::after { transform: translate(3px, 1px); }${calme('.l')}`,
        },
        {
          id: 'pris', name: 'Tamponné', idea: 'Le texte reste entier et lisible ; un tampon « pris » s’abat à côté.',
          html: mots((t) => `${t}<em aria-hidden="true">pris</em>`),
          css: `${MOTS}
.l li { padding-right: 62px; }
.l em { position: absolute; left: calc(100% + 12px); top: 50%; padding: 1px 8px; border: 2px solid var(--ok); border-radius: 4px; color: var(--ok); font-size: 14px; font-style: normal; font-weight: 700; transform: translateY(-50%) rotate(-7deg) scale(1.9); opacity: 0; }
.l :checked + span em { transform: translateY(-50%) rotate(-7deg); opacity: 1; transition: transform 140ms cubic-bezier(.6, 0, 1, .5), opacity 60ms; }
.l :checked + span { animation: choc 160ms 130ms; }
@keyframes choc { 40% { transform: translateY(2px); } }${calme('.l')}`,
        },
        {
          id: 'bande', name: 'Bande qui s’affine', idea: 'Une bande de couleur couvre le mot puis se réduit à un large trait de feutre : le geste est net, le reste discret.',
          html: mots(),
          css: `${MOTS}
.l span::after { content: ""; position: absolute; left: -4px; right: -4px; top: 50%; height: 7px; background: var(--accent); transform: translateY(-50%) scaleX(0); transform-origin: 0 50%; opacity: .55; }
.l :checked + span { color: var(--muted); }
.l :checked + span::after { transform: translateY(-50%); animation: bande 460ms var(--ease) both; }
@keyframes bande { 0% { height: 30px; transform: translateY(-50%) scaleX(0); } 45% { height: 30px; transform: translateY(-50%); } 100% { height: 7px; transform: translateY(-50%); } }${calme('.l')}`,
        },
      ],
    },
    {
      id: 'surligne', name: 'Texte surligné', size: 's',
      spec: 'Une bande marqueur se trace de gauche à droite en 280 ms. Un mot repéré est entouré d’un halo en 240 ms.',
      trigger: 'Rejouer ; touche le mot dans « Mot qui explique »',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un coup de marqueur sur le premier mot, un halo autour du second.',
          html: `<p class="h">Le <mark>basilic</mark> est à finir avant <b>vendredi</b> : pense aux pâtes.</p>`,
          css: `
.h { margin: 0; font-size: 18px; line-height: 1.7; }
.h mark { padding: 0 3px; color: inherit; background: linear-gradient(${m('warn', 34)}, ${m('warn', 34)}) no-repeat 0 60% / 100% 70%; animation: trace 280ms 200ms var(--ease) both; }
.h b { font-weight: inherit; border-radius: 4px; box-shadow: 0 0 0 4px ${m('accent', 30)}; animation: halo 240ms 560ms var(--ease) both; }
@keyframes trace { from { background-size: 0 70%; } }
@keyframes halo { from { box-shadow: 0 0 0 10px transparent; } }${calme('.h')}`,
        },
        {
          id: 'vague', name: 'Vague', idea: 'Un trait s’ouvre sous le mot, puis se met à onduler : visible sans toucher à la lecture.',
          html: `<p class="h">Le <mark>basilic<svg viewBox="0 0 96 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 4q6-5 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0"/></svg></mark> est à finir avant <mark>vendredi<svg viewBox="0 0 96 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 4q6-5 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0"/></svg></mark> : pense aux pâtes.</p>`,
          css: `
.h { margin: 0; font-size: 18px; line-height: 1.8; }
.h mark { position: relative; display: inline-block; background: none; color: inherit; font-weight: 600; }
.h svg { position: absolute; left: 0; bottom: -2px; width: 100%; height: 7px; overflow: visible; }
.h path { fill: none; stroke: var(--accent); stroke-width: 2.2; vector-effect: non-scaling-stroke; transform-origin: 50% 50%; animation: ondule 760ms 150ms ease-in-out both; }
.h mark + mark path { animation-delay: 450ms; }
@keyframes ondule { 0% { transform: scale(0, 0); } 22% { transform: scale(1, 0); } 40% { transform: scaleY(1.7); } 60% { transform: scaleY(-1.2); } 80% { transform: scaleY(1.25); } 100% { transform: none; } }${calme('.h')}`,
        },
        {
          id: 'entoure', name: 'Entouré', idea: 'Le mot est entouré au stylo, comme sur une liste collée au frigo.',
          html: `<p class="h">Le <mark>basilic<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M62 4C30-1 3 8 3 21s26 17 50 16 45-8 44-19S70 2 38 5"/></svg></mark> est à finir avant vendredi : pense aux pâtes.</p>`,
          css: `
.h { margin: 0; font-size: 18px; line-height: 1.9; }
.h mark { position: relative; display: inline-block; margin: 0 6px; background: none; color: inherit; font-weight: 600; }
.h svg { position: absolute; left: -11px; top: -3px; width: calc(100% + 22px); height: calc(100% + 6px); overflow: visible; }
.h path { fill: none; stroke: var(--alert); stroke-width: 2.4; stroke-dasharray: 1.02; animation: cercle 620ms 200ms cubic-bezier(.5, 0, .3, 1) both; }
@keyframes cercle { from { stroke-dashoffset: 1.02; } }${calme('.h')}`,
        },
        {
          id: 'crochets', name: 'Crochets', idea: 'Deux crochets se referment sur le mot : précis, sans couleur de fond.',
          html: `<p class="h">Le basilic est à finir avant <mark>vendredi</mark> : pense aux pâtes.</p>`,
          css: `
.h { margin: 0; font-size: 18px; line-height: 1.8; }
.h mark { position: relative; display: inline-block; padding: 0 9px; background: none; color: inherit; font-weight: 700; line-height: 1.4; }
.h mark::before, .h mark::after { content: ""; position: absolute; top: 0; bottom: 0; width: 6px; border: 2.5px solid var(--accent); animation: serre 260ms 250ms cubic-bezier(.2, 0, 0, 1.4) both; }
.h mark::before { --d: -26px; left: 0; border-right: 0; }
.h mark::after { --d: 26px; right: 0; border-left: 0; }
@keyframes serre { from { transform: translateX(var(--d)); opacity: 0; } }${calme('.h')}`,
        },
        {
          id: 'recule', name: 'Le reste recule', idea: 'Rien n’est ajouté au mot : c’est la phrase autour qui s’éteint.',
          html: `<p class="h">Le <mark>basilic</mark> est à finir avant <mark>vendredi</mark> : pense aux pâtes.</p>`,
          css: `
.h { margin: 0; font-size: 21px; line-height: 1.5; font-weight: 600; letter-spacing: -.01em; color: var(--muted); animation: recule 800ms 350ms ease-in-out both; }
.h mark { background: none; color: var(--ink); font-weight: 750; }
@keyframes recule { from { color: var(--ink); } }${calme('.h')}`,
        },
        {
          id: 'renverse', name: 'Renversé', idea: 'Le mot passe en négatif, d’un volet qui monte : c’est la marque la plus forte.',
          html: `<p class="h">Le <mark data-t="basilic">basilic</mark> est à finir avant <mark data-t="vendredi">vendredi</mark> : pense aux pâtes.</p>`,
          css: `
.h { margin: 0; font-size: 18px; line-height: 1.8; }
.h mark { position: relative; display: inline-block; padding: 0 7px; background: none; color: inherit; line-height: 1.45; }
.h mark::after { content: attr(data-t) / ""; position: absolute; inset: 0; padding: inherit; background: var(--ink); color: var(--surface); animation: volet 200ms 250ms cubic-bezier(.7, 0, .3, 1) both; }
.h mark + mark::after { animation-delay: 450ms; }
@keyframes volet { from { clip-path: inset(100% 0 0); } to { clip-path: inset(0); } }${calme('.h')}`,
        },
        {
          id: 'marge', name: 'Note en marge', idea: 'Une accolade et une note à côté : la phrase dit quoi, la marge dit pourquoi.',
          html: `<div class="h"><p>Le basilic est à finir avant vendredi.</p><svg viewBox="0 0 14 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 2q6 0 6 8v12q0 8 5 8-5 0-5 8v12q0 8-6 8"/></svg><small>noté lundi, 2 bottes</small></div>`,
          css: `
.h { display: grid; grid-template-columns: 1fr 14px 78px; gap: 10px; align-items: center; width: 100%; }
.h p { margin: 0; font-size: 18px; line-height: 1.5; }
.h svg { height: 100%; width: 14px; }
.h path { fill: none; stroke: var(--accent); stroke-width: 2; stroke-dasharray: 1; animation: accole 480ms 150ms ease-out both; }
.h small { font-size: 14px; line-height: 1.35; color: ${A}; animation: note 260ms 560ms var(--ease) both; }
@keyframes accole { from { stroke-dashoffset: 1; } }
@keyframes note { from { opacity: 0; transform: translateX(-8px); } }${calme('.h')}`,
        },
        {
          id: 'explique', name: 'Mot qui explique', idea: 'On touche le mot et la réponse s’ouvre juste dessous, sans fenêtre ni changement de page.',
          html: `<div class="h"><p>Le <button aria-expanded="false">basilic</button> est à finir avant vendredi.</p><div class="q"><p>Deux bottes, dans le bac du bas. Encore bon trois jours.</p></div></div>`,
          css: `
.h { width: 100%; font-size: 18px; line-height: 1.7; }
.h p { margin: 0; }
.h button { min-height: 44px; margin: -8px 0; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline 3px var(--accent); text-underline-offset: 5px; cursor: pointer; }
.h [aria-expanded=true] { text-decoration-thickness: 9px; text-underline-offset: -3px; text-decoration-color: ${m('accent', 35)}; text-decoration-skip-ink: none; }
.q { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 280ms var(--ease), visibility 280ms; }
.q p { min-height: 0; overflow: hidden; font-size: 15px; line-height: 1.5; }
.q p::before { content: ""; display: block; height: 8px; margin-bottom: 8px; border-bottom: 1.5px solid var(--ink); }
.h:has([aria-expanded=true]) .q { grid-template-rows: 1fr; visibility: visible; }${calme('.h')}`,
          js: ouvre,
        },
      ],
    },
    {
      id: 'etiquettes', name: 'Étiquettes', size: 'm',
      spec: 'Six rôles : catégorie (pleine, capitales), information, avertissement, incertain (pointillée, italique), statut, source. Aucun mouvement.',
      trigger: 'survole, touche, ou Rejouer',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Une forme de boîte par rôle.',
          html: six(),
          css: `${E}
.e li { padding: 3px 9px; border: 1.5px solid var(--line); border-radius: 4px; }
.e .cat { border-color: var(--accent); background: var(--accent); color: var(--accent-ink); font-size: 13px; font-weight: 600; text-transform: uppercase; }
.e .av { border-color: var(--warn); color: var(--warn); font-weight: 600; }
.e .inc { border: 1.5px dashed var(--muted); font-style: italic; color: var(--muted); }
.e .st { border-color: transparent; background: ${m('accent', 16)}; }
.e .src { border-color: transparent; color: var(--muted); text-decoration: underline; text-underline-offset: 3px; }`,
        },
        {
          id: 'signes', name: 'Un signe chacune', idea: 'Plus de boîtes : un petit signe dit le rôle, le texte respire et la fiche se calme.',
          html: six((t, c) => `<svg viewBox="0 0 16 16" aria-hidden="true">${{ cat: '<rect x="2" y="2" width="12" height="12" class="p"/>', info: '<circle cx="8" cy="5" r="3" class="p"/><path d="M2 15q6-9 12 0z" class="p"/>', av: '<path d="M8 1l7 13H1z" class="p"/>', inc: '<circle cx="8" cy="8" r="6" stroke-dasharray="3 2.3"/>', st: '<circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" class="p"/>', src: '<path d="M3 2h10v12l-5-3.5L3 14z"/>' }[c]}</svg>${t}`),
          css: `${E}
.e { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px 20px; width: min(100%, 320px); font-size: 15px; }
.e li { display: flex; align-items: center; gap: 9px; min-width: 0; overflow-wrap: anywhere; }
.e svg { flex: none; width: 16px; height: 16px; fill: none; stroke: ${A}; stroke-width: 1.6; animation: tourne 420ms calc(var(--i) * 50ms) cubic-bezier(.3, 1.4, .5, 1) both; }
.e .p { fill: ${A}; }
.e .av { font-weight: 600; }
.e .av svg { stroke: var(--warn); }
.e .av .p { fill: var(--warn); }
.e .inc { color: var(--muted); }
.e .inc svg { stroke: var(--muted); }
@keyframes tourne { from { transform: rotate(-180deg) scale(0); } }${calme('.e')}`,
        },
        {
          id: 'bocal', name: 'Étiquettes de bocal', idea: 'Découpées et percées comme au marché ; elles se balancent sur leur œillet quand on passe.',
          html: six(),
          css: `${E}
.e { gap: 14px 12px; }
.e li { position: relative; padding: 7px 12px 7px 26px; background: var(--sunken); clip-path: polygon(10px 0, 100% 0, 100% 100%, 10px 100%, 0 calc(100% - 9px), 0 9px); transform-origin: 13px 50%; font-weight: 550; animation: balance 900ms calc(var(--i) * 60ms) ease-out both; }
.e li::before { content: ""; position: absolute; left: 9px; top: calc(50% - 4px); width: 8px; height: 8px; border-radius: 50%; background: var(--surface); }
.e .cat { background: var(--accent); color: var(--accent-ink); }
.e .av { background: var(--warn); color: var(--surface); }
.e .inc { background: ${m('muted', 22)}; font-style: italic; }
.e .st { background: var(--ink); color: var(--surface); }
.e li:hover { animation: balance2 900ms ease-out; }
@keyframes balance { 0% { transform: rotate(16deg); } 30% { transform: rotate(-9deg); } 55% { transform: rotate(5deg); } 78% { transform: rotate(-2deg); } }
@keyframes balance2 { 0%, 100% { transform: none; } 20% { transform: rotate(9deg); } 45% { transform: rotate(-6deg); } 72% { transform: rotate(3deg); } }${calme('.e')}`,
        },
        {
          id: 'casier', name: 'Deux cases', idea: 'L’étiquette dit d’abord ce qu’elle est, puis sa valeur : plus besoin d’apprendre un code couleur.',
          html: `<dl class="e">${[['Type', 'plat'], ['Pour', '4 personnes'], ['Attention', 'noix', 'av'], ['À vérifier', 'lait ?', 'inc'], ['État', 'brouillon'], ['Source', 'carnet de Mamie']].map(([k, v, c = 'n'], i) => `<div class="${c}" style="--i:${i}"><dt>${k}</dt><dd><span>${v}</span></dd></div>`).join('')}</dl>`,
          css: `
.e { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 0; font-size: 14px; }
.e div { display: flex; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.e dt { position: relative; z-index: 1; padding: 4px 9px; background: var(--ink); color: var(--surface); font-weight: 600; }
.e dd { margin: 0; overflow: hidden; background: var(--surface); }
.e dd span { display: block; padding: 4px 10px; animation: ressort 340ms calc(120ms + var(--i) * 70ms) var(--ease) both; }
.e .av { border-color: var(--warn); }
.e .av dt { background: var(--warn); }
.e .inc { border: 1.5px dashed var(--muted); }
.e .inc dt { background: var(--surface); color: var(--muted); border-right: 1.5px dashed var(--muted); }
@keyframes ressort { from { transform: translateX(-100%); } }${calme('.e')}`,
        },
        {
          id: 'soulignes', name: 'Soulignées', idea: 'Six façons de souligner, aucune boîte : tient dans une phrase ou un tableau sans l’alourdir.',
          html: six((t) => `<span>${t}</span>`),
          css: `${E}
.e { gap: 14px 22px; font-size: 15px; }
.e span { display: block; padding-bottom: 5px; border-bottom: 3px solid var(--accent); animation: glisse 380ms calc(var(--i) * 45ms) var(--ease) both; }
.e .cat span { border-bottom-width: 6px; font-weight: 700; }
.e .info span { border-bottom: 1.5px solid var(--ink); }
.e .av span { border-color: var(--warn); color: var(--warn); font-weight: 700; }
.e .inc span { border-bottom: 2px dotted var(--muted); font-style: italic; }
.e .st span { border-bottom: 5px double var(--ink); }
.e .src span { border-bottom: 2px dashed var(--muted); color: var(--muted); }
@keyframes glisse { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }${calme('.e')}`,
        },
        {
          id: 'pastilles', name: 'Repliées', idea: 'Une rangée de petits ronds ; on touche celui qu’on veut lire. Six informations dans la place de deux.',
          html: `<div class="e">${[['P', 'Plat', 'cat'], ['4', 'personnes', 'n'], ['!', 'Contient des noix', 'av'], ['?', 'Peut-être du lait', 'inc'], ['½', 'Brouillon', 'n'], ['M', 'Carnet de Mamie', 'n']].map(([s, t, c], i) => `<button class="${c}" aria-label="${s === '4' ? '4 personnes' : t}" aria-expanded="${i === 2}"><b>${s}</b><span><i>${t}</i></span></button>`).join('')}</div>`,
          css: `
.e { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; font-size: 14px; }
.e button { display: flex; align-items: center; height: 44px; min-width: 44px; padding: 4px; border: 0; background: none; cursor: pointer; }
.e b { display: grid; place-items: center; width: 36px; height: 36px; border: 1.5px solid var(--ink); border-radius: 18px; }
.e span { display: grid; grid-template-columns: 0fr; height: 36px; transition: grid-template-columns 300ms var(--ease); }
.e i { min-width: 0; overflow: hidden; visibility: hidden; font-style: normal; line-height: 36px; white-space: nowrap; transition: visibility 300ms; }
.e i::before { content: ""; display: inline-block; width: 8px; }
.e [aria-expanded=true] span { grid-template-columns: 1fr; }
.e [aria-expanded=true] i { visibility: visible; }
.e button:hover b { outline: 1.5px solid currentColor; }
.e .cat b { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.e .av b { background: var(--warn); border-color: var(--warn); color: var(--surface); }
.e .inc b { border-style: dashed; }${calme('.e')}`,
          js(root) {
            const all = [...root.querySelectorAll('button')];
            all.forEach((b) => b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') !== 'true'; all.forEach((x) => x.setAttribute('aria-expanded', x === b && on)); }));
          },
        },
        {
          id: 'tampons', name: 'Tampons', idea: 'Frappés à l’encre, chacun un peu de travers : la fiche garde la trace de qui l’a relue.',
          html: six(),
          css: `${E}
.e { gap: 16px 14px; font-size: 15px; font-weight: 700; }
.e li { padding: 4px 10px; border: 2.5px solid currentColor; outline: 1px solid currentColor; outline-offset: 2px; border-radius: 3px; color: ${A}; rotate: -3deg; animation: frappe 150ms calc(var(--i) * 130ms) cubic-bezier(.6, 0, 1, .6) both; }
.e li:nth-child(even) { rotate: 2deg; }
.e li:nth-child(3) { rotate: -1.5deg; }
.e .av { color: var(--alert); }
.e .inc { color: var(--muted); border-style: dashed; outline: 0; }
.e .st { border-radius: 99px; color: var(--ink); }
.e .src { border-width: 2.5px 0; outline: 0; color: var(--ink); }
@keyframes frappe { from { transform: scale(1.8); opacity: 0; } }${calme('.e')}`,
        },
        {
          id: 'phrase', name: 'En toutes lettres', idea: 'Une phrase remplace six étiquettes ; seul ce qui compte pour ta santé est marqué.',
          html: `<p class="e"><span>Un plat pour quatre,</span> <span>du carnet de Mamie,</span> <span>encore en brouillon.</span> <span class="av">Contient des noix,</span> <span class="inc">peut-être du lait.</span></p>`,
          css: `
.e { max-width: 340px; margin: 0; font-size: 19px; line-height: 1.5; }
.e span { animation: dit 500ms both; }
.e span:nth-child(2) { animation-delay: 220ms; }
.e span:nth-child(3) { animation-delay: 440ms; }
.e .av { padding: 0 4px; -webkit-box-decoration-break: clone; box-decoration-break: clone; background: var(--warn); color: var(--surface); font-weight: 650; animation-delay: 760ms; }
.e .inc { border-bottom: 2px dotted var(--warn); animation-delay: 980ms; }
@keyframes dit { from { opacity: 0; } }${calme('.e')}`,
        },
      ],
    },
    {
      id: 'pastille', name: 'Pastille retirable', size: 's',
      spec: 'Un mot et une croix. À l’annulation, la pastille rétrécit à 85 % et disparaît en 160 ms.',
      trigger: 'retire un mot',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Elle rétrécit et s’efface.',
          html: puces((n) => `${n}${croix(n)}`, 160),
          css: `${P}
.p li { display: flex; align-items: center; height: 44px; padding-left: 14px; border: 1.5px solid var(--line); border-radius: 22px; }
.p button { width: 44px; height: 44px; border-radius: 50%; font-size: 20px; }
.p button:hover { background: var(--sunken); }
.p [data-part] { animation: part 160ms ease-in both; }
@keyframes part { to { transform: scale(.85); opacity: 0; } }${calme('.p')}`,
          js: retire,
        },
        {
          id: 'arrache', name: 'À détacher', idea: 'Le mot tient par un pointillé : on arrache le talon et il tombe.',
          html: puces((n) => `<span>${n}</span>${croix(n)}`, 520),
          css: `${P}
.p li { display: flex; height: 44px; }
.p span, .p button { display: grid; place-items: center; height: 44px; background: var(--sunken); }
.p span { padding: 0 14px; border-radius: var(--r) 0 0 var(--r); }
.p button { width: 44px; border-left: 2px dashed var(--muted); border-radius: 0 var(--r) var(--r) 0; font-size: 19px; }
.p button:hover { background: var(--ink); color: var(--surface); }
.p [data-part] { animation: serre 200ms 320ms ease-out both; }
.p [data-part] span { animation: tombe 340ms cubic-bezier(.5, 0, 1, .6) both; }
.p [data-part] button { animation: arrache 340ms cubic-bezier(.3, 0, 1, .7) both; }
@keyframes tombe { to { transform: translateY(46px) rotate(-14deg); opacity: 0; } }
@keyframes arrache { 25% { transform: translate(8px, -6px) rotate(12deg); } to { transform: translate(26px, 54px) rotate(70deg); opacity: 0; } }
@keyframes serre { from { width: var(--w); } to { width: 0; margin-right: -8px; } }${calme('.p')}`,
          js: retire,
        },
        {
          id: 'referme', name: 'Qui se referme', idea: 'Elle se ferme comme une porte coulissante et ses voisines glissent à sa place : rien ne saute.',
          html: puces((n) => `<span>${n}</span>${croix(n)}`, 260),
          css: `${P}
.p li { display: flex; align-items: center; height: 44px; overflow: hidden; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); font-weight: 600; white-space: nowrap; }
.p span { padding-left: 14px; }
.p button { flex: none; width: 44px; height: 44px; font-size: 20px; }
.p button:focus-visible { outline-color: var(--accent-ink); outline-offset: -5px; }
.p button:active { transform: scale(.8); }
.p [data-part] { animation: ferme 260ms cubic-bezier(.7, 0, .2, 1) both; }
@keyframes ferme { from { width: var(--w); } to { width: 0; margin-right: -8px; } }${calme('.p')}`,
          js: retire,
        },
        {
          id: 'revient', name: 'Avec retour', idea: 'Le mot retiré reste trois secondes en pointillé : on le touche encore et il revient.',
          html: `<div class="p"><ul tabindex="-1" aria-label="Ce que j’évite">${EVITE.map((n) => `<li><button aria-label="Retirer ${n}"><span>${n}</span><i aria-hidden="true">×</i></button></li>`).join('')}</ul><p role="status"></p></div>`,
          css: `${P}
.p li button { position: relative; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); }
.p i { font-style: normal; font-size: 19px; }
.p button:hover { background: var(--sunken); }
.p [data-part] button { border-style: dashed; border-color: var(--muted); color: var(--muted); }
.p [data-part] span { text-decoration: line-through; }
.p [data-part] button::after { content: ""; position: absolute; left: 6px; right: 6px; bottom: 4px; height: 3px; background: var(--accent); transform-origin: 0 0; animation: vide 3s linear both; }
@keyframes vide { to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .p [data-part] button::after { animation-timing-function: steps(3); } }`,
          js(root) {
            const l = root.querySelector('ul'), s = root.querySelector('[role=status]'), t = new Map();
            root.querySelectorAll('li').forEach((li) => {
              const b = li.querySelector('button'), i = li.querySelector('i'), n = li.querySelector('span').textContent;
              b.addEventListener('click', () => {
                const part = li.toggleAttribute('data-part');
                i.textContent = part ? '↺' : '×';
                b.setAttribute('aria-label', `${part ? 'Remettre' : 'Retirer'} ${n}`);
                s.textContent = part ? `${n} s’en va. Touche encore pour garder.` : `Remis : ${n}`;
                clearTimeout(t.get(li));
                if (part) t.set(li, setTimeout(() => { const v = li.nextElementSibling || li.previousElementSibling; if (root.activeElement === b) (v?.querySelector('button') || l).focus({ preventScroll: true }); li.remove(); s.textContent = `Retiré : ${n}`; }, 3000));
              });
            });
            return () => t.forEach((x) => clearTimeout(x));
          },
        },
        {
          id: 'jette', name: 'À jeter', idea: 'On attrape le mot et on le lance hors de la liste ; la croix reste là pour le clavier.',
          html: puces((n) => `<span>${n}</span>${croix(n)}`, 240),
          css: `${P}
.p ul { flex-direction: column; align-items: stretch; gap: 6px; width: min(100%, 230px); margin: 0 auto; }
.p li { --x: 0px; display: flex; align-items: center; justify-content: space-between; height: 44px; padding-left: 16px; border-radius: 22px; background: var(--sunken); cursor: grab; touch-action: pan-y; user-select: none; transform: translateX(var(--x)) rotate(calc(var(--x) / 1px * .05deg)); transition: transform 300ms cubic-bezier(.3, 1.6, .5, 1); }
.p li[data-tient] { cursor: grabbing; transition: none; background: var(--ink); color: var(--surface); }
.p button { width: 44px; height: 44px; border-radius: 50%; font-size: 20px; }
.p li[data-part] { --x: 320px; opacity: 0; transition: transform 240ms cubic-bezier(.3, 0, .8, .6), opacity 240ms; }
.p li[data-part][data-g] { --x: -320px; }${calme('.p')}`,
          js(root) {
            const l = root.querySelector('[data-liste]'), s = root.querySelector('[role=status]'), timers = [];
            const jette = (p, gauche) => {
              if (p.hasAttribute('data-part')) return;
              const v = p.nextElementSibling || p.previousElementSibling;
              if (p.contains(root.activeElement)) (v?.querySelector('button') || l).focus({ preventScroll: true });
              p.style.removeProperty('--x');
              p.toggleAttribute('data-g', gauche);
              p.setAttribute('data-part', '');
              s.textContent = `Retiré : ${p.dataset.nom}`;
              timers.push(setTimeout(() => p.remove(), 240));
            };
            let pris = null, x0 = 0, dx = 0;
            const lache = (annule) => {
              if (!pris) return;
              const p = pris;
              pris = null;
              p.removeAttribute('data-tient');
              if (!annule && Math.abs(dx) > 70) jette(p, dx < 0); else p.style.removeProperty('--x');
            };
            l.addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (b) jette(b.closest('li'), false); });
            l.addEventListener('pointerdown', (e) => {
              const p = e.target.closest('li');
              if (!p || e.target.closest('button') || p.hasAttribute('data-part')) return;
              pris = p; x0 = e.clientX; dx = 0;
              try { l.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
              p.setAttribute('data-tient', '');
            });
            l.addEventListener('pointermove', (e) => { if (!pris) return; dx = e.clientX - x0; pris.style.setProperty('--x', `${dx}px`); });
            l.addEventListener('pointerup', () => lache(false));
            l.addEventListener('pointercancel', () => lache(true));
            return () => timers.forEach(clearTimeout);
          },
        },
        {
          id: 'point', name: 'Point qui devient croix', idea: 'Au repos, un simple point devant le mot ; il s’ouvre en croix quand on approche, et le mot éclate comme une bulle. La liste reste calme.',
          html: `<div class="p"><ul data-liste data-d="200" tabindex="-1" aria-label="Ce que j’évite">${EVITE.map((n) => `<li data-nom="${n}"><button data-x aria-label="Retirer ${n}"><i></i>${n}</button></li>`).join('')}</ul><p role="status"></p></div>`,
          css: `${P}
.p ul { gap: 0 14px; }
.p button { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 4px; font-size: 18px; }
.p i { position: relative; width: 16px; height: 16px; }
.p i::before, .p i::after { content: ""; position: absolute; left: 4px; top: 4px; width: 8px; height: 8px; border-radius: 4px; background: var(--accent); transition: left 180ms var(--ease), top 180ms var(--ease), width 180ms var(--ease), height 180ms var(--ease), rotate 180ms var(--ease), background-color 180ms; }
.p button:hover i::before, .p button:hover i::after, .p button:focus-visible i::before, .p button:focus-visible i::after { left: 0; top: 7px; width: 16px; height: 2.5px; rotate: 45deg; background: var(--alert); }
.p button:hover i::after, .p button:focus-visible i::after { rotate: -45deg; }
@media (hover: none) { .p i::before, .p i::after { left: 0; top: 7px; width: 16px; height: 2.5px; rotate: 45deg; background: var(--muted); } .p i::after { rotate: -45deg; } }
.p [data-part] { animation: eclate 180ms ease-out both; }
@keyframes eclate { 35% { transform: scale(.94); opacity: 1; } 70% { transform: scale(1.3); opacity: 1; } to { transform: scale(1.55); opacity: 0; } }${calme('.p')}`,
          js: retire,
        },
        {
          id: 'phrase', name: 'Dans la phrase', idea: 'Les mots font une vraie phrase ; on en retire un, elle se resserre et se corrige toute seule.',
          html: `<div class="p"><div class="f" tabindex="-1"></div><p role="status">Touche un mot pour le retirer.</p></div>`,
          css: `${P}
.f { font-size: 21px; line-height: 1.75; text-align: center; outline: 0; }
.p .f button { min-height: 44px; margin: -6px 0; padding: 0 2px; font-weight: 650; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.p .f button:hover { text-decoration: line-through 3px var(--alert); }
.p .f button[data-part] { display: inline-block; overflow: hidden; vertical-align: bottom; white-space: nowrap; color: var(--alert); text-decoration: line-through 3px var(--alert); }${calme('.p')}`,
          js(root) {
            const f = root.querySelector('.f'), s = root.querySelector('[role=status]');
            let l = ['les noix', 'le gluten', 'la coriandre', 'le porc'];
            const draw = () => {
              f.textContent = l.length ? 'J’évite ' : 'Je mange de tout.';
              l.forEach((n, i) => {
                if (i) f.append(i === l.length - 1 ? ' et ' : ', ');
                const b = f.ownerDocument.createElement('button');
                b.textContent = n;
                b.setAttribute('aria-label', `Retirer ${n}`);
                b.onclick = () => {
                  if (f.querySelector('[data-part]')) return;
                  l = l.filter((y) => y !== n);
                  s.textContent = `Retiré : ${n}`;
                  const next = () => { draw(); (f.querySelectorAll('button')[Math.min(i, l.length - 1)] || f).focus({ preventScroll: true }); };
                  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { next(); return; }
                  // The word closes up and the sentence slides over it, then the commas are put right.
                  const w = b.offsetWidth;
                  b.dataset.part = '';
                  b.animate([{ width: `${w}px` }, { width: `${w}px`, offset: .3 }, { width: '0px', paddingInline: '0px' }], { duration: 260, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' }).onfinish = next;
                };
                f.append(b);
              });
              if (l.length) f.append('.');
            };
            draw();
          },
        },
        {
          id: 'modifier', name: 'Un seul crayon', idea: 'Aucune croix tant qu’on ne modifie pas, puis un trait raye le mot avant qu’il parte : pas d’erreur en faisant défiler.',
          html: `<div class="p"><ul data-liste data-d="180" tabindex="-1" aria-label="Ce que j’évite">${EVITE.map((n) => `<li data-nom="${n}"><span>${n}</span>${croix(n)}</li>`).join('')}</ul><div><button class="m">Modifier</button></div><p role="status"></p></div>`,
          css: `${P}
.p li { display: flex; align-items: center; height: 44px; border-bottom: 1.5px solid var(--line); }
.p span { padding: 0 8px; }
.p [data-x] { width: 0; height: 44px; padding: 0; overflow: hidden; visibility: hidden; font-size: 20px; color: var(--alert); transition: width 260ms var(--ease), visibility 260ms; }
.p > div { margin-top: 12px; text-align: center; }
.p .m { min-height: 44px; padding: 0 14px; font-weight: 600; text-decoration: underline 2px; text-underline-offset: 4px; }
.p[data-edite] [data-x] { width: 44px; visibility: visible; }
.p[data-edite] li { animation: frisson 260ms; border-color: var(--alert); }
.p span { background: linear-gradient(var(--alert), var(--alert)) 0 55% / 0 2.5px no-repeat; }
.p li[data-part] { opacity: 0; transition: opacity 80ms 180ms; }
.p li[data-part] span { background-size: 100% 2.5px; transition: background-size 150ms cubic-bezier(.5, 0, .3, 1); }
@keyframes frisson { 25% { transform: rotate(-1.5deg); } 75% { transform: rotate(1.5deg); } }${calme('.p')}`,
          js(root) {
            const p = root.querySelector('.p'), b = root.querySelector('.m'), l = root.querySelector('[data-liste]'), s = root.querySelector('[role=status]'), timers = [];
            b.addEventListener('click', () => { b.textContent = p.toggleAttribute('data-edite') ? 'Terminé' : 'Modifier'; });
            l.addEventListener('click', (e) => {
              const li = e.target.closest('[data-x]')?.closest('li');
              if (!li || li.hasAttribute('data-part')) return;
              li.setAttribute('data-part', '');
              s.textContent = `Retiré : ${li.dataset.nom}`;
              (l.querySelector('li:not([data-part]) [data-x]') || b).focus({ preventScroll: true });
              timers.push(setTimeout(() => li.remove(), 270));
            });
            return () => timers.forEach(clearTimeout);
          },
        },
      ],
    },
    {
      id: 'avertissement', name: 'Mention d’avertissement', size: 'm',
      spec: 'Un texte court avec une barre de 4 px à gauche, en couleur d’attention, sous le titre de la fiche.',
      trigger: 'Rejouer, ou les boutons quand il y en a',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Une barre à gauche, le texte à côté.',
          html: `<p class="a"><strong>Contient des noix.</strong> Vérifie aussi l’étiquette du pesto.</p>`,
          css: `
.a { width: 100%; margin: 0; padding: 8px 0 8px 16px; border-left: 4px solid var(--warn); line-height: 1.5; animation: monte 260ms var(--ease) both; }
@keyframes monte { from { opacity: 0; transform: translateY(12px); } }${calme('.a')}`,
        },
        {
          id: 'panneau', name: 'Panneau', idea: 'Un vrai triangle de route, qui oscille une fois : compris avant d’être lu.',
          html: `<div class="a"><svg viewBox="0 0 60 54" aria-hidden="true"><path d="M30 5L55 48H5z"/><path d="M30 19v13M30 40v1" class="s"/></svg><p><strong>Contient des noix</strong>Vérifie aussi l’étiquette du pesto.</p></div>`,
          css: `
.a { display: flex; align-items: center; gap: 18px; width: 100%; }
.a svg { flex: none; width: 64px; overflow: visible; transform-origin: 50% 0; animation: oscille 1s 150ms ease-out both; }
.a path { fill: var(--warn); stroke: var(--warn); stroke-width: 5; stroke-linejoin: round; }
.a .s { stroke: var(--surface); stroke-width: 5.5; stroke-linecap: round; }
.a p { margin: 0; line-height: 1.45; }
.a strong { display: block; font-size: 20px; line-height: 1.2; }
@keyframes oscille { 0% { transform: rotate(0); } 18% { transform: rotate(16deg); } 40% { transform: rotate(-11deg); } 62% { transform: rotate(6deg); } 82% { transform: rotate(-2deg); } 100% { transform: none; } }${calme('.a')}`,
        },
        {
          id: 'chantier', name: 'Bande rayée', idea: 'Une bande de chantier défile puis se fige au-dessus du texte : on ne la rate pas.',
          html: `<div class="a"><i></i><p><strong>Contient des noix.</strong> Vérifie aussi l’étiquette du pesto.</p></div>`,
          css: `
.a { width: 100%; border: 2px solid var(--ink); overflow: hidden; }
.a i { display: block; height: 16px; margin-left: -125px; border-bottom: 2px solid var(--ink); background: repeating-linear-gradient(135deg, var(--ink) 0 11px, ${m('warn', 55)} 11px 22px); animation: defile 1.1s cubic-bezier(.1, .7, .3, 1) both; }
.a p { margin: 0; padding: 14px 16px; line-height: 1.5; }
@keyframes defile { to { transform: translateX(124.5px); } }${calme('.a')}`,
        },
        {
          id: 'source', name: 'Sur l’ingrédient', idea: 'L’avertissement va se poser sur la ligne coupable : on sait quoi remplacer.',
          html: `<ul class="a"><li>400 g de pâtes</li><li class="n"><span>4 cuillères de pesto</span><em>contient des noix</em></li><li>2 courgettes</li></ul>`,
          css: `
.a { width: 100%; margin: 0; padding: 0; list-style: none; }
.a li { padding: 11px 12px; border-bottom: 1px solid var(--line); }
.a .n { position: relative; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 12px; font-weight: 650; }
.a .n::before { content: ""; position: absolute; inset: -1px 0; border: 2px solid var(--warn); animation: vient 520ms 200ms cubic-bezier(.5, 0, .1, 1) both; }
.a em { font-style: normal; color: var(--warn); animation: dit 200ms 640ms both; }
@keyframes vient { from { transform: translateY(-46px); opacity: 0; } }
@keyframes dit { from { opacity: 0; } }${calme('.a')}`,
        },
        {
          id: 'lu', name: 'À lire d’abord', idea: 'Il demande un « Compris », puis se range en une ligne : lu une fois, il ne gêne plus.',
          html: `<div class="a"><div class="g"><div><p><strong>Cette recette contient des noix.</strong> Vérifie aussi l’étiquette du pesto.</p><button class="o">Compris</button></div></div><button class="r" hidden><span>Noix : lu</span><u>Relire</u></button></div>`,
          css: `
.a { width: 100%; background: ${m('warn', 15)}; }
.g { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 320ms cubic-bezier(.7, 0, .2, 1); }
.g > div { min-height: 0; overflow: hidden; }
.a p { margin: 0; padding: 18px 18px 12px; font-size: 18px; line-height: 1.45; }
.o { min-height: 44px; margin: 0 18px 18px; padding: 0 20px; border: 0; border-radius: var(--r); background: var(--warn); color: var(--surface); font-weight: 650; cursor: pointer; }
.o:active { transform: scale(.96); }
.a[data-lu] .g { grid-template-rows: 0fr; visibility: hidden; }
.r { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 44px; padding: 0 18px; border: 0; background: none; cursor: pointer; }
.r[hidden] { display: none; }
.r span::before { content: "✓ "; color: var(--ok); font-weight: 700; }${calme('.a')}`,
          js(root) {
            const a = root.querySelector('.a'), o = root.querySelector('.o'), r = root.querySelector('.r');
            o.addEventListener('click', () => { a.setAttribute('data-lu', ''); r.hidden = false; r.focus({ preventScroll: true }); });
            r.addEventListener('click', () => { a.removeAttribute('data-lu'); r.hidden = true; o.focus({ preventScroll: true }); });
          },
        },
        {
          id: 'ligne', name: 'Une ligne d’abord', idea: 'L’essentiel tient sur une ligne ; le détail se lit seulement si on le demande.',
          html: `<details class="a"><summary><b>!</b><span>Contient des noix</span><u>Détails</u></summary><p>Le pesto en contient souvent, même au basilic. Regarde la liste sur le pot, ou prends des graines de tournesol.</p></details>`,
          css: `
.a { width: 100%; border-block: 1.5px solid var(--warn); }
.a summary { display: flex; align-items: center; gap: 12px; min-height: 48px; list-style: none; cursor: pointer; }
.a summary::-webkit-details-marker { display: none; }
.a b { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--warn); color: var(--surface); transition: rotate 320ms cubic-bezier(.3, 1.6, .5, 1); }
.a span { flex: 1; font-weight: 600; }
.a u { font-size: 15px; text-underline-offset: 3px; }
.a[open] b { rotate: 180deg; }
.a p { margin: 0; padding: 0 0 14px 36px; line-height: 1.5; animation: lit 260ms var(--ease); }
@keyframes lit { from { opacity: 0; transform: translateY(-8px); } }${calme('.a')}`,
        },
        {
          id: 'corne', name: 'Coin corné', idea: 'Le coin de la fiche se plie et montre la couleur : l’alerte fait partie du papier.',
          html: `<div class="a"><i></i><h3>Pâtes au pesto</h3><p>Pour 4, 20 min</p><p class="n"><strong>Contient des noix.</strong> Vérifie aussi l’étiquette du pesto.</p></div>`,
          css: `
.a { position: relative; width: 100%; padding: 18px 70px 18px 18px; background: var(--sunken); clip-path: polygon(0 0, calc(100% - 54px) 0, 100% 54px, 100% 100%, 0 100%); animation: coupe 420ms 200ms cubic-bezier(.3, 1.3, .5, 1) both; }
.a i { position: absolute; top: 0; right: 0; width: 54px; height: 54px; background: var(--warn); clip-path: polygon(0 0, 100% 100%, 0 100%); transform-origin: 100% 0; animation: plie 420ms 200ms cubic-bezier(.3, 1.3, .5, 1) both; }
.a h3 { margin: 0; font-size: 21px; }
.a p { margin: 2px 0 0; color: var(--muted); }
.a .n { margin-top: 14px; color: var(--ink); line-height: 1.45; }
@keyframes plie { from { transform: scale(0); } }
@keyframes coupe { from { clip-path: polygon(0 0, 100% 0, 100% 0, 100% 100%, 0 100%); } }${calme('.a')}`,
        },
        {
          id: 'pour-qui', name: 'Pour qui, et quoi faire', idea: 'Il nomme la personne concernée et propose la solution : un geste, et l’alerte est réglée.',
          html: `<div class="a"><b aria-hidden="true">L</b><div><p role="status"><strong>Léa ne mange pas de noix.</strong> Le pesto en contient.</p><button>Mettre des graines de tournesol</button></div></div>`,
          css: `
.a { --c: var(--warn); display: grid; grid-template-columns: 48px 1fr; gap: 16px; width: 100%; }
.a b { position: relative; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; border: 3px solid var(--c); font-size: 20px; animation: non 420ms 250ms both; transition: border-color 300ms; }
.a b::after { content: "!"; position: absolute; right: -8px; bottom: -6px; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--c); color: var(--surface); font-size: 14px; }
.a p { margin: 0 0 12px; line-height: 1.45; }
.a button { min-height: 44px; padding: 8px 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; text-align: left; cursor: pointer; }
.a button:hover { background: var(--sunken); }
.a[data-ok] { --c: var(--ok); }
.a[data-ok] b { animation: oui 420ms both; }
.a[data-ok] b::after { content: "✓"; }
@keyframes non { 20%, 60% { transform: translateX(-5px); } 40%, 80% { transform: translateX(5px); } }
@keyframes oui { 40% { transform: translateY(6px); } 70% { transform: translateY(-3px); } }${calme('.a')}`,
          js(root) {
            const a = root.querySelector('.a'), p = root.querySelector('p'), b = root.querySelector('button');
            const t = [p.innerHTML, b.textContent];
            b.addEventListener('click', () => {
              const ok = a.toggleAttribute('data-ok');
              p.innerHTML = ok ? '<strong>Léa peut en manger.</strong> Le pesto est remplacé par des graines de tournesol.' : t[0];
              b.textContent = ok ? 'Remettre le pesto' : t[1];
            });
          },
        },
      ],
    },
  ],
};
