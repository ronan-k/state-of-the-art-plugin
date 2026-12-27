// Section "Assistant qui agit": spoken words visibly become actions.
// The markup of every card is its END state (source, target and result all visible); the motion plays from an earlier state to it.
// That is why reduced motion, which jumps to the end of each animation, still tells the whole story.

const SR = `.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`;
const CALME = `@media (prefers-reduced-motion: reduce) { *, ::before, ::after { animation-duration: 1ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
const BT = `.bt { min-height: 44px; padding: 0 16px; border: 1.5px solid var(--muted); border-radius: var(--r); background: var(--surface); font-size: 15px; font-weight: 600; cursor: pointer; transition: transform 120ms; }
.bt:active { transform: scale(.97); }
.bt:disabled { opacity: .55; cursor: not-allowed; }`;

const PHRASE = `<p class="p"><span class="sr">Tu as dit : </span>Mets la <em class="m1">revue</em> <em class="m2">jeudi</em>, pour <em class="m3">quatre</em></p>`;
const PHRASE_CSS = `.z { container-type: inline-size; position: relative; width: 100%; max-width: 480px; }
.p { margin: 0 0 18px; font-size: clamp(17px, 5.2cqi, 24px); font-weight: 600; line-height: 1.3; }
.p em { font-style: normal; border-radius: 3px; }`;
const JOURS = [['Lundi', 'Point client', '2 pers.'], ['Mardi', 'Démo', '2 pers.'], ['Mercredi', 'Tri des idées', '2 pers.'], null, ['Vendredi', 'Bilan du sprint', '2 pers.'], ['Samedi', 'Formation', '5 pers.'], ['Dimanche', 'Astreinte', '5 pers.']];
const semaine = (jeudi) => `<ol class="s">
${JOURS.map((j) => (j ? `  <li><b>${j[0]}</b><span>${j[1]}</span><i>${j[2]}</i></li>` : `  ${jeudi}`)).join('\n')}
</ol>`;
const SEMAINE_CSS = `.s { list-style: none; margin: 0; padding: 0; }
.s li { position: relative; display: grid; grid-template-columns: 88px 1fr auto; gap: 8px; align-items: center; height: 40px; padding: 0 10px; border-top: 1px solid var(--line); font-size: 15px; }
.s b { font-weight: 500; color: var(--muted); }
.s i { font-style: normal; font-size: 14px; color: var(--muted); font-variant-numeric: tabular-nums; }`;

// Every element marked data-de starts from the place of the word it names. Measured once, then CSS does the motion.
function depuisLeMot(root) {
  const z = root.querySelector('.z');
  for (const el of z.querySelectorAll('[data-de]')) {
    const a = z.querySelector(el.dataset.de).getBoundingClientRect();
    const b = el.getBoundingClientRect();
    el.style.setProperty('--dx', `${a.left + a.width / 2 - b.left - b.width / 2}px`);
    el.style.setProperty('--dy', `${a.top + a.height / 2 - b.top - b.height / 2}px`);
    el.style.setProperty('--k', a.height / b.height);
  }
  z.classList.add('go');
}

// A short supplies list; the assistant points at a line (montre), and a tap points at another one.
const LISTE = `<div class="z">
<button class="o"><span>Badges</span><i>40</i></button>
<button class="o"><span>Toner</span><i>1</i></button>
<button class="o"><span>Cahiers</span><i>5</i></button>
<button class="o"><span>Marqueurs</span><i>4</i></button>
</div>`;
const LISTE_CSS = `.z { position: relative; width: 100%; max-width: 320px; }
.o { position: relative; display: flex; justify-content: space-between; align-items: center; width: 100%; height: 48px; padding: 0 10px; border: 0; border-bottom: 1px solid var(--line); background: none; font-size: 16px; text-align: left; cursor: pointer; }
.o i { font-style: normal; font-size: 14px; font-weight: 400; }`;
function montre(root) {
  const z = root.querySelector('.z'), lignes = [...z.querySelectorAll('.o')];
  const va = (x) => {
    lignes.forEach((o) => o.removeAttribute('aria-current'));
    z.classList.remove('vu');
    void z.offsetWidth;
    z.style.setProperty('--y', `${x.offsetTop}px`);
    z.style.setProperty('--h', `${x.offsetHeight}px`);
    x.setAttribute('aria-current', 'true');
    z.classList.add('vu');
  };
  lignes.forEach((o) => o.addEventListener('click', () => va(o)));
  const t = setTimeout(() => va(lignes[2]), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500);
  return () => clearTimeout(t);
}

// Proposals: one is taken at a time, a second tap lets go.
function prend(root) {
  const o = [...root.querySelectorAll('.o')];
  o.forEach((x) => {
    x.setAttribute('aria-pressed', false);
    x.addEventListener('click', () => { const oui = x.getAttribute('aria-pressed') !== 'true'; o.forEach((y) => y.setAttribute('aria-pressed', oui && y === x)); });
  });
}

const TROIS = `<div class="z">
<button class="o"><strong>Revue de projet</strong> <span>35 min, tout le monde est libre</span></button>
<button class="o"><strong>Démo du produit</strong> <span>15 min, salle à réserver</span></button>
<button class="o"><strong>Tri des idées</strong> <span>20 min, avec les points restants</span></button>
</div>`;
// Reads the three proposals one after the other; a tap reads that one and stops the round.
function lit(root) {
  const z = root.querySelector('.z'), o = [...z.querySelectorAll('.o')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t, avant = 0;
  const va = (i, seul) => {
    clearTimeout(t);
    z.classList.toggle('haut', i < avant);
    avant = i;
    z.style.setProperty('--i', i);
    z.style.setProperty('--y', `${o[i].offsetTop}px`);
    z.style.setProperty('--h', `${o[i].offsetHeight}px`);
    o.forEach((x, k) => { if (k === i) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); x.toggleAttribute('data-lu', k < i); });
    if (!seul && !calme && i < o.length - 1) t = setTimeout(() => va(i + 1), 1700);
  };
  o.forEach((x, i) => x.addEventListener('click', () => va(i, true)));
  t = setTimeout(() => va(0), calme ? 0 : 500);
  return () => clearTimeout(t);
}

const CHOIX = `<div class="z">
<button class="o" data-n="Revue de projet"><strong>Revue de projet</strong><span>35 min</span></button>
<button class="o" data-n="Démo du produit"><strong>Démo du produit</strong><span>15 min</span></button>
<button class="o" data-n="Tri des idées"><strong>Tri des idées</strong><span>20 min</span></button>
<p class="n"><span role="status"></span><button class="bt" hidden>Changer</button></p>
</div>`;
const CHOIX_CSS = `.z { position: relative; width: 100%; max-width: 330px; }
.o { position: relative; display: flex; justify-content: space-between; align-items: center; width: 100%; height: 56px; margin-bottom: 8px; padding: 0 16px; border: 1.5px solid var(--muted); border-radius: var(--r); background: var(--surface); color: var(--ink); cursor: pointer; }
.o:disabled { cursor: default; }
.o span { font-size: 15px; }
.n { display: flex; justify-content: space-between; align-items: center; min-height: 44px; margin: 8px 0 0; font-size: 15px; }
[hidden] { display: none; }
${BT}`;
// Picks one proposal. The CSS gets the distances: to the first place (--haut), to the middle (--milieu), to the picked card (--v), and to the goal .but.
function choisit(root) {
  const z = root.querySelector('.z'), o = [...z.querySelectorAll('.o')], but = z.querySelector('.but'), b = z.querySelector('.bt'), s = z.querySelector('[role=status]');
  const va = (i) => {
    const e = o[i];
    o.forEach((x, k) => { x.classList.toggle('elue', k === i); x.classList.toggle('non', !!e && k !== i); x.disabled = !!e; if (e) x.style.setProperty('--v', `${e.offsetTop - x.offsetTop}px`); });
    b.hidden = !e;
    s.textContent = e ? `Choisi : ${e.dataset.n}` : '';
    if (but) but.textContent = e ? e.dataset.n : '';
    if (!e) return;
    z.style.setProperty('--haut', `${o[0].offsetTop - e.offsetTop}px`);
    z.style.setProperty('--milieu', `${o[1].offsetTop - e.offsetTop}px`);
    if (but) {
      but.style.animation = 'none';
      const p = e.getBoundingClientRect(), r = but.getBoundingClientRect();
      but.style.setProperty('--dx', `${p.left + p.width / 2 - r.left - r.width / 2}px`);
      but.style.setProperty('--dy', `${p.top + p.height / 2 - r.top - r.height / 2}px`);
      but.style.animation = '';
    }
    b.focus({ preventScroll: true });
  };
  o.forEach((x, i) => x.addEventListener('click', () => va(i)));
  b.addEventListener('click', () => { const i = o.findIndex((x) => x.classList.contains('elue')); va(-1); o[i].focus({ preventScroll: true }); });
}

// The assistant panel over a small page. The markup is the same for every card; place and motion change.
const panneauHtml = (haut = '') => `<div class="z">
<div class="g"><h4>Ta semaine</h4><p>Mercredi <b>Tri des idées</b></p><p>Jeudi <b>Rien</b></p><p>Vendredi <b>Bilan</b></p><p>Samedi <b>Formation</b></p></div>
<button class="ouvre" aria-label="Ouvrir l’assistant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-4 4v-4H4z"/></svg></button>
<section class="p" aria-label="Assistant">${haut}<header><b>Assistant</b><button class="fermer" aria-label="Fermer l’assistant">×</button></header>
<div class="h" aria-live="polite"><p class="moi">Une idée pour jeudi ?</p><p>Une revue de projet ? Tout le monde est libre.</p></div>
<form class="i"><input aria-label="Ta demande" placeholder="Dis ou écris…"></form></section>
</div>`;
const PANNEAU_CSS = `.z { position: relative; width: 100%; max-width: 380px; height: 300px; border: 1.5px solid var(--line); border-radius: var(--r); overflow: hidden; }
.g { height: 100%; padding: 14px 16px; }
.g h4 { margin: 0 0 8px; font-size: 20px; }
.g p { display: flex; justify-content: space-between; align-items: center; height: 42px; margin: 0; border-top: 1px solid var(--line); font-size: 15px; }
.g b { font-weight: 600; }
.ouvre { position: absolute; right: 12px; bottom: 12px; display: grid; place-items: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: var(--accent); color: var(--accent-ink); cursor: pointer; }
.ouvre svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
.p { position: absolute; display: flex; flex-direction: column; background: var(--surface); visibility: hidden; }
.z[data-o] .p { visibility: visible; }
.p header { display: flex; justify-content: space-between; align-items: center; padding-left: 14px; }
.fermer { width: 44px; height: 44px; padding: 0; border: 0; background: none; font-size: 22px; cursor: pointer; }
.h { flex: 1; display: flex; flex-direction: column; min-height: 0; padding: 0 14px; overflow-y: auto; font-size: 15px; line-height: 1.35; }
.h p { margin: 0 0 8px; }
.h .moi { align-self: flex-end; padding: 5px 10px; border-radius: var(--r); background: var(--ink); color: var(--surface); }
.i { margin: 0; padding: 0 10px 10px; }
.i input { width: 100%; height: 44px; padding: 0 12px; border: 1.5px solid var(--muted); border-radius: var(--r); background: none; font-size: 16px; }
.p :focus-visible { outline-offset: -3px; }`;
function panneau(root) {
  const q = (s) => root.querySelector(s), z = q('.z'), p = q('.p'), ouvre = q('.ouvre');
  const met = (o, foyer) => {
    z.toggleAttribute('data-o', o);
    p.inert = !o;
    ouvre.setAttribute('aria-expanded', o);
    // Deux images plus tard : un élément encore caché par sa transition refuse le focus.
    if (foyer) requestAnimationFrame(() => requestAnimationFrame(() => (o ? q('.i input') : ouvre).focus({ preventScroll: true })));
  };
  ouvre.addEventListener('click', () => met(true, true));
  q('.fermer').addEventListener('click', () => met(false, true));
  z.addEventListener('keydown', (e) => { if (e.key === 'Escape') met(false, true); });
  q('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const c = q('.i input'), h = q('.h');
    if (!c.value.trim()) return;
    h.append(Object.assign(document.createElement('p'), { className: 'moi', textContent: c.value }), Object.assign(document.createElement('p'), { textContent: 'C’est noté pour jeudi.' }));
    c.value = '';
    h.scrollTop = h.scrollHeight;
  });
  met(false);
  // L’arrivée se joue seule une fois, sans voler le clavier.
  const t = setTimeout(() => met(true), 500);
  return () => clearTimeout(t);
}

// Listens for seven seconds or until the next tap. The level (0 to 1) is simulated here: feed --n from a real AnalyserNode instead.
function ecoute(root) {
  const z = root.querySelector('.z'), m = root.querySelector('.m'), t = root.querySelector('.t');
  let tic = 0, k = 0;
  const met = (o) => {
    clearInterval(tic);
    tic = 0;
    k = 0;
    m.setAttribute('aria-pressed', o);
    if (t) t.textContent = o ? 'Arrêter' : 'Parler';
    z.style.setProperty('--n', 0);
    if (!o) return;
    tic = setInterval(() => {
      k += 0.09;
      if (k > 7) { met(false); return; }
      const v = (Math.sin(k * 1.7) > -0.55 ? 1 : 0.1) * (0.25 + 0.75 * Math.abs(Math.sin(k * 5.3) * Math.sin(k * 2.1 + 1)));
      z.style.setProperty('--n', v.toFixed(2));
    }, 90);
  };
  m.addEventListener('click', () => met(!tic));
  met(false);
  const d = setTimeout(() => met(true), 600);
  return () => { clearTimeout(d); clearInterval(tic); };
}

const POSTURES = `
<div class="n" role="group" aria-label="Posture"><button value="repos">Repos</button><button value="ecoute">Écoute</button><button value="reflexion">Réflexion</button><button value="parole">Parole</button></div><span class="sr" role="status"></span>`;
const POSTURES_CSS = `.z { display: grid; gap: 14px; width: 100%; max-width: 230px; }
.a { position: relative; display: flex; align-items: center; justify-content: center; height: 140px; }
.n { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
.n button { min-height: 44px; padding: 0; border: 0; border-bottom: 2px solid transparent; background: none; font-size: 15px; cursor: pointer; }
.n button:hover { background: var(--sunken); }
.n [aria-pressed=true] { border-color: var(--ink); font-weight: 700; }
${SR}`;
// Goes once through the four postures, then rests; a tap takes over. In the app, set data-p from the assistant's real state.
function postures(root) {
  const z = root.querySelector('.z'), b = [...root.querySelectorAll('.n button')], d = root.querySelector('[role=status]');
  let t;
  const va = (x) => { z.dataset.p = x.value; b.forEach((y) => y.setAttribute('aria-pressed', y === x)); };
  b.forEach((x) => x.addEventListener('click', () => { clearTimeout(t); va(x); d.textContent = x.textContent; }));
  va(b[0]);
  const suite = (i) => { t = setTimeout(() => { va(b[i % 4]); if (i < 4) suite(i + 1); }, i === 1 ? 900 : 1500); };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) suite(1);
  return () => clearTimeout(t);
}

export default {
  id: 'assistant', label: 'Assistant qui agit',
  items: [
    {
      id: 'mots', name: 'Mes mots deviennent action', size: 'l',
      spec: 'Le mot dit est entouré, la cible pâlit, un point part du mot, se pose sur la cible, puis un cadre se resserre et s’efface (1,4 s).',
      trigger: 'Rejouer, sous chaque carte',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un point vole en arc du mot jusqu’au jour, puis un cadre s’efface.',
          html: `<div class="z">
${PHRASE}
${semaine(`<li class="c"><b>Jeudi</b><span class="q"><span class="av" aria-hidden="true">Rien de prévu</span><span class="ap">Revue de projet</span><u data-de=".m1"></u></span><i><span class="ap">4 pers.</span><u data-de=".m3"></u></i></li>`)}
</div>`,
          css: `
${PHRASE_CSS}
${SEMAINE_CSS}
${SR}
.q { display: grid; }
.q > span { grid-area: 1 / 1; }
.ap { display: inline-block; }
.av { opacity: 0; color: var(--muted); }
.c u { position: absolute; left: 230px; top: 14px; width: 12px; height: 12px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 25%, transparent); opacity: 0; }
.c i u { left: auto; right: 26px; }
.c::after { content: ""; position: absolute; inset: 0; border: 2px solid var(--accent); border-radius: var(--r); opacity: 0; pointer-events: none; }
.go em { animation: halo 240ms 500ms var(--ease) both; }
.go .av { animation: attente 500ms 500ms both; }
.go .ap { animation: pose 260ms 1000ms var(--ease) both; }
.go u { animation: vol 260ms 740ms forwards; }
.go i u { animation-delay: 800ms; }
.go .c::after { animation: anneau 1.4s 1000ms var(--ease) both; }
@keyframes halo { from { box-shadow: 0 0 0 0 transparent; } to { background: color-mix(in srgb, var(--accent) 18%, transparent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 18%, transparent); } }
@keyframes attente { 0% { opacity: 1; } 40%, 99% { opacity: .25; } 100% { opacity: 0; } }
@keyframes vol { 0% { opacity: 1; transform: translate(var(--dx), var(--dy)) scale(.7); } 50% { opacity: 1; transform: translate(calc(var(--dx) * .5), calc(var(--dy) * .5 - 34px)) scale(1.15); } 99% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }
@keyframes pose { from { opacity: 0; transform: translateY(3px); } }
@keyframes anneau { 0% { opacity: 0; scale: 1.06; } 25% { opacity: 1; } 45% { scale: 1; } 75% { opacity: 1; } 100% { opacity: 0; } }
${CALME}
@media (prefers-reduced-motion: reduce) { .c { outline: 2px solid var(--accent); } }`,
          js: depuisLeMot,
        },
        {
          id: 'voyage', name: 'Le mot voyage', idea: 'Le mot lui-même quitte la phrase et devient le contenu du jour : rien à deviner.',
          html: `<div class="z">
${PHRASE}
${semaine(`<li class="c"><b><span data-de=".m2">Jeudi</span></b><span><span class="mot" data-de=".m1">Revue</span> <span class="suite">de projet</span></span><i><span data-de=".m3">4</span> <span class="suite">pers.</span></i></li>`)}
</div>`,
          css: `
${PHRASE_CSS}
${SEMAINE_CSS}
${SR}
.p em { color: var(--muted); font-weight: 400; text-decoration: underline dashed 1.5px; text-underline-offset: 5px; }
.s .c { height: 58px; border-radius: var(--r); background: color-mix(in srgb, var(--accent) 16%, transparent); font-size: clamp(16px, 4.6cqi, 21px); font-weight: 700; }
.c b, .c i { font-size: 16px; font-weight: 700; color: var(--ink); }
.c [data-de] { display: inline-block; position: relative; z-index: 2; }
.suite { display: inline-block; }
.go em { animation: parti 200ms both; }
.go .m2 { animation-delay: 600ms; } .go .m1 { animation-delay: 850ms; } .go .m3 { animation-delay: 1100ms; }
.go .c { animation: ouvre 420ms 900ms var(--ease) both; }
.go [data-de] { animation: voyage 640ms 600ms both; }
.go .mot { animation-delay: 850ms; }
.go i [data-de] { animation-delay: 1100ms; }
.go .suite { animation: suite 260ms 1480ms var(--ease) both; }
.go i .suite { animation-delay: 1700ms; }
@keyframes parti { from { color: var(--ink); font-weight: 600; text-decoration-color: transparent; } }
@keyframes ouvre { from { background: transparent; } }
@keyframes voyage { 0% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(var(--k)); animation-timing-function: cubic-bezier(.4, 0, .6, .6); } 1% { opacity: 1; } 24% { background: transparent; box-shadow: 0 0 0 0 transparent; } 30% { background: var(--surface); box-shadow: 0 0 0 3px var(--surface); } 45% { background: var(--surface); box-shadow: 0 0 0 3px var(--surface); transform: translate(calc(var(--dx) * .55), calc(var(--dy) * .62)) scale(1.35) rotate(-4deg); animation-timing-function: cubic-bezier(.3, .4, .5, 1); } 82% { transform: scale(1.06, .9); } 100% { transform: none; } }
@keyframes suite { from { opacity: 0; transform: translateX(-10px); } }
${CALME}`,
          js: depuisLeMot,
        },
        {
          id: 'fil', name: 'Fil tiré', idea: 'Un trait relie chaque mot à ce qu’il a changé, et il reste : on peut vérifier après coup.',
          html: `<div class="z">
<p class="p"><span class="sr">Tu as dit : </span><span>Mets la <em>revue</em></span> <span><em>jeudi</em>,</span> <span>pour <em>quatre</em></span></p>
<ol class="s">
  <li><b>Lun</b><span>Client</span></li><li><b>Mar</b><span>Démo</span></li><li><b>Mer</b><span>Tri des idées</span></li>
  <li class="c"><b>Jeu</b><span>Revue de projet<small>pour 4</small></span></li>
  <li><b>Ven</b><span>Bilan</span></li><li><b>Sam</b><span>Formation</span></li><li><b>Dim</b><span>Astreinte</span></li>
</ol>
<svg aria-hidden="true"><path pathLength="1"/><path pathLength="1"/><path pathLength="1"/></svg>
</div>`,
          css: `
.z { position: relative; display: grid; grid-template-columns: auto 1fr; gap: clamp(28px, 14%, 76px); align-items: center; width: 100%; max-width: 500px; }
.p { display: grid; gap: 22px; margin: 0; font-size: 18px; line-height: 1.2; }
.p em { font-style: normal; font-weight: 700; }
.s { list-style: none; margin: 0; padding: 0; font-size: 15px; }
.s li { display: grid; grid-template-columns: 34px 1fr; gap: 6px; align-items: center; min-height: 32px; padding: 0 10px; }
.s b { font-weight: 500; color: var(--muted); }
.s .c { min-height: 66px; border-radius: var(--r); background: var(--ink); color: var(--surface); font-weight: 700; }
.s .c b { color: inherit; font-weight: 700; }
.c small { display: block; font-size: 14px; font-weight: 500; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
path { fill: none; stroke: var(--ink); stroke-width: 2; stroke-dasharray: 1; animation: tire 560ms 500ms cubic-bezier(.6, 0, .2, 1) both; }
path:nth-child(2) { animation-delay: 640ms; } path:nth-child(3) { animation-delay: 780ms; }
.c { animation: noircit 180ms 1080ms both; }
.c span { animation: ecrit 320ms 1140ms var(--ease) both; }
@keyframes tire { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes noircit { from { background: var(--sunken); color: var(--muted); } }
@keyframes ecrit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
${SR}
${CALME}`,
          js(root) {
            const z = root.querySelector('.z'), c = z.querySelector('.c'), traits = z.querySelectorAll('path');
            const trace = () => {
              const o = z.getBoundingClientRect(), b = c.getBoundingClientRect();
              z.querySelectorAll('em').forEach((mot, i) => {
                const a = mot.getBoundingClientRect();
                const x1 = a.right - o.left + 9, y1 = a.top - o.top + a.height / 2, x2 = b.left - o.left, y2 = b.top - o.top + (b.height * (i + 1)) / 4, m = (x1 + x2) / 2;
                traits[i].setAttribute('d', `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`);
              });
            };
            const ro = new ResizeObserver(trace);
            ro.observe(z);
            trace();
            return () => ro.disconnect();
          },
        },
        {
          id: 'cran', name: 'Cran par cran', idea: 'Le cadre de la phrase descend jour après jour et s’arrête net : on le suit sans effort.',
          html: `<div class="z">
<p class="p"><span class="sr">Tu as dit : </span>Mets la revue <em>jeudi</em>, pour quatre</p>
${semaine(`<li class="c"><b>Jeudi</b><span>Revue de projet</span><i>4 pers.</i></li>`)}
<div class="f" aria-hidden="true"></div>
</div>`,
          css: `
.z { container-type: inline-size; position: relative; width: 100%; max-width: 480px; }
.p { margin: 0 0 20px; padding: 0 10px; font-size: clamp(16px, 4.8cqi, 21px); font-weight: 600; line-height: 40px; white-space: nowrap; }
.p em { font-style: normal; text-decoration: underline 3px; text-underline-offset: 5px; }
${SEMAINE_CSS}
.c { background: var(--accent); color: var(--accent-ink); font-weight: 700; animation: plein 160ms 1460ms both; }
.s .c b, .s .c i { color: inherit; font-weight: 700; }
.c span, .c i { animation: cran 120ms 1480ms both; }
.f { position: absolute; top: 0; left: 0; right: 0; height: 40px; border: 3px solid var(--ink); border-radius: var(--r); transform: translateY(180px); animation: descend 1000ms 600ms both; }
@keyframes descend {
  0% { transform: none; animation-timing-function: cubic-bezier(.2, 1.6, .4, 1); }
  18%, 27% { transform: translateY(60px); animation-timing-function: cubic-bezier(.2, 1.6, .4, 1); }
  40%, 50% { transform: translateY(100px); animation-timing-function: cubic-bezier(.2, 1.6, .4, 1); }
  63%, 73% { transform: translateY(140px); animation-timing-function: cubic-bezier(.2, 1.6, .4, 1); }
  86%, 100% { transform: translateY(180px); }
}
@keyframes plein { from { background: transparent; color: var(--muted); } }
@keyframes cran { from { opacity: 0; transform: translateY(-14px); } }
${SR}
${CALME}`,
        },
        {
          id: 'vient', name: 'Le jour vient', idea: 'À l’envers : jeudi monte chercher les mots sous la phrase, puis retourne à sa place.',
          html: `<div class="z">
${PHRASE}
<ol class="t">
  <li><b>Lun</b>Point client</li><li><b>Mar</b>Démo</li><li><b>Mer</b>Tri des idées</li>
  <li class="trou"><div class="c" data-de=".p"><b>Jeu</b><span>Revue de projet</span> <span>pour 4</span></div></li>
  <li><b>Ven</b>Bilan du sprint</li><li><b>Sam</b>Formation</li><li><b>Dim</b>Astreinte</li>
</ol>
</div>`,
          css: `
${PHRASE_CSS}
.p { margin-bottom: 34px; text-align: center; }
.p em { text-decoration: underline 2.5px var(--accent); text-underline-offset: 5px; }
.t { list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 0; padding: 0; font-size: 14px; line-height: 1.25; }
.t li { height: 92px; padding: 8px; border: 1.5px solid var(--line); border-radius: var(--r); }
@container (max-width: 400px) { .t li { height: 122px; } }
.t b { display: block; margin-bottom: 3px; color: var(--muted); font-weight: 500; }
.t .trou { position: relative; z-index: 2; padding: 0; border: 1.5px dashed var(--muted); }
.c { position: absolute; inset: -1.5px; padding: 8px; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); font-weight: 700; }
.t .c b { color: inherit; font-weight: 700; }
.c span { display: block; }
.go .c { animation: vient 1.9s 500ms both, couleur 200ms 1100ms both; }
.go .c span { animation: tombe 260ms 1150ms cubic-bezier(.3, 1.5, .5, 1) both; }
.go .c span + span { animation-delay: 1400ms; }
@keyframes vient { 0% { transform: none; animation-timing-function: cubic-bezier(.3, 1.25, .5, 1); } 28%, 66% { transform: translate(var(--dx), calc(var(--dy) + 74px)) scale(1.12); animation-timing-function: cubic-bezier(.5, 0, .3, 1); } 92% { transform: scale(.97); } 100% { transform: none; } }
@keyframes couleur { from { background: var(--surface); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); } }
@keyframes tombe { from { opacity: 0; transform: translateY(-30px); } }
${SR}
${CALME}`,
          js: depuisLeMot,
        },
        {
          id: 'tampon', name: 'Tampon', idea: 'Un coup sec : la semaine encaisse le choc et garde l’empreinte.',
          html: `<div class="z">
${PHRASE}
<ol class="k">
  <li><b>L</b><i></i></li><li><b>M</b><i></i></li><li><b>M</b><i></i></li>
  <li class="c"><b>Jeudi</b><div class="e">Revue<small>pour 4</small></div><div class="o" data-de=".m1" aria-hidden="true"></div></li>
  <li><b>V</b><i></i></li><li><b>S</b><i></i></li><li><b>D</b><i></i></li>
</ol>
</div>`,
          css: `
${PHRASE_CSS}
.p { margin-bottom: 30px; }
.p .m1, .p .m3 { padding: 0 5px; margin: 0 -2px; background: var(--ink); color: var(--surface); }
.p .m2 { text-decoration: underline 3px; text-underline-offset: 5px; }
.k { list-style: none; display: grid; grid-template-columns: repeat(3, 1fr) minmax(128px, 2.6fr) repeat(3, 1fr); margin: 0; padding: 0; border: 1.5px solid var(--ink); border-radius: var(--r); }
.k li { display: grid; grid-template-rows: 34px 104px; justify-items: center; align-items: center; border-left: 1px solid var(--line); }
.k li:first-child { border: 0; }
.k b { font-size: 15px; font-weight: 600; }
.k i { width: 10px; height: 10px; border-radius: 50%; background: var(--muted); }
.k .c { position: relative; }
.e { display: grid; place-content: center; width: 104px; height: 74px; border: 3px solid var(--accent); outline: 1.5px solid var(--accent); outline-offset: 3px; border-radius: 4px; font-size: 25px; font-weight: 800; line-height: 1.1; text-align: center; transform: rotate(-6deg); }
.e small { font-size: 15px; font-weight: 700; }
.o { position: absolute; top: 44px; left: calc(50% - 57px); width: 114px; height: 84px; border-radius: 6px; background: var(--accent); opacity: 0; transform: rotate(-6deg); }
.go .m1, .go .m3 { animation: noir 120ms 500ms both; }
.go .o { animation: frappe 900ms 700ms both; }
.go .k { animation: choc 260ms 1024ms both; }
.go .e { animation: empreinte 1ms 1040ms both; }
@keyframes noir { from { background: transparent; color: var(--ink); } }
@keyframes frappe { 0% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.5); } 12% { opacity: 1; transform: translate(calc(var(--dx) * .5), calc(var(--dy) - 6px)) scale(1.3) rotate(4deg); animation-timing-function: cubic-bezier(.8, 0, 1, .7); } 36%, 52% { opacity: 1; transform: rotate(-6deg); animation-timing-function: ease-out; } 100% { opacity: 0; transform: translateY(-60px) scale(1.15) rotate(-2deg); } }
@keyframes choc { 0%, 100% { transform: none; } 15% { transform: translateY(6px); } 45% { transform: translateY(-3px); } 70% { transform: translateY(1px); } }
@keyframes empreinte { from { opacity: 0; } }
${SR}
${CALME}`,
          js: depuisLeMot,
        },
        {
          id: 'ouvre', name: 'Le jour s’ouvre', idea: 'Le trait sous « jeudi » tombe dans la semaine et ouvre la journée en grand. Les autres jours s’ouvrent aussi.',
          html: `<div class="z">
<p class="p"><span class="sr">Tu as dit : </span>Mets la revue <em>jeudi</em>, pour quatre</p>
<div class="a">
  <button aria-label="Lundi" data-t="Point client" data-n="2 personnes"><b>L</b></button>
  <button aria-label="Mardi" data-t="Démo" data-n="2 personnes"><b>M</b></button>
  <button aria-label="Mercredi" data-t="Tri des idées" data-n="2 personnes"><b>M</b></button>
  <button aria-label="Jeudi" data-t="Revue de projet" data-n="4 personnes" data-dit="« revue jeudi »"><b>J</b></button>
  <button aria-label="Vendredi" data-t="Bilan du sprint" data-n="2 personnes"><b>V</b></button>
  <button aria-label="Samedi" data-t="Formation" data-n="5 personnes"><b>S</b></button>
  <button aria-label="Dimanche" data-t="Astreinte" data-n="5 personnes"><b>D</b></button>
</div>
<p class="sr" role="status"></p>
</div>`,
          css: `
.z { container-type: inline-size; position: relative; width: 100%; max-width: 500px; }
.p { margin: 0 0 16px; font-size: clamp(17px, 5.2cqi, 24px); font-weight: 600; }
.p em { font-style: normal; box-shadow: 0 3px 0 var(--accent); }
.g { position: absolute; background: var(--accent); border-radius: 2px; pointer-events: none; }
.a { display: flex; gap: 3px; height: 200px; }
.a button { position: relative; flex: 1 1 0; min-width: 0; padding: 0; border: 0; border-radius: var(--r); background: var(--sunken); overflow: hidden; cursor: pointer; text-align: left; transition: flex-grow 620ms cubic-bezier(.7, 0, .15, 1), background-color 300ms 200ms, color 300ms 200ms; }
.a button:focus-visible { outline-offset: -4px; outline-color: currentColor; }
.a button:hover { background: color-mix(in srgb, var(--ink) 12%, var(--sunken)); }
.a b { position: absolute; top: 12px; left: 0; width: 100%; text-align: center; font-size: 16px; }
.a [aria-pressed=true] { flex-grow: 9; }
.a [aria-pressed=true], .a [aria-pressed=true]:hover { background: var(--accent); color: var(--accent-ink); }
.a [aria-pressed=true] b { display: none; }
.d { position: absolute; inset: 0 auto 0 0; display: grid; align-content: end; gap: 4px; width: max(160px, 48cqi); padding: 14px; font-size: 15px; animation: monte 320ms 240ms var(--ease) both; }
.d strong { font-size: 26px; line-height: 1.08; letter-spacing: -.01em; }
.d span:first-child { position: absolute; top: 12px; left: 14px; font-weight: 700; }
@container (max-width: 400px) { .a [aria-pressed=true] { flex-grow: 5; } .d { width: 42cqi; padding: 14px 10px; } .d strong { font-size: 23px; } .d span:first-child { left: 10px; } }
@keyframes monte { from { opacity: 0; transform: translateY(24px); } }
${SR}
${CALME}`,
          js(root) {
            const jours = [...root.querySelectorAll('.a button')], dit = root.querySelector('[role=status]');
            const ouvre = (b) => {
              root.querySelector('.d')?.remove();
              jours.forEach((x) => x.setAttribute('aria-pressed', x === b));
              const d = Object.assign(document.createElement('span'), { className: 'd' });
              const bout = (tag, t) => d.append(Object.assign(document.createElement(tag), { textContent: t }));
              bout('span', b.getAttribute('aria-label')); bout('strong', b.dataset.t); bout('span', b.dataset.n);
              if (b.dataset.dit) bout('span', b.dataset.dit);
              b.append(d);
              dit.textContent = `${b.getAttribute('aria-label')} : ${b.dataset.t}, ${b.dataset.n}`;
            };
            jours.forEach((b) => { b.setAttribute('aria-pressed', false); b.addEventListener('click', () => ouvre(b)); });
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) { ouvre(jours[3]); return () => {}; }
            // Le trait sous le mot tombe sur sa colonne, la remplit, puis la colonne s’ouvre.
            const t = setTimeout(() => {
              if (root.querySelector('.d')) return;
              const z = root.querySelector('.z'), o = z.getBoundingClientRect(), m = root.querySelector('em').getBoundingClientRect(), c = jours[3].getBoundingClientRect();
              const g = Object.assign(document.createElement('i'), { className: 'g', ariaHidden: 'true' });
              const boite = (x, y, l, h) => ({ left: `${x - o.left}px`, top: `${y - o.top}px`, width: `${l}px`, height: `${h}px` });
              z.append(g);
              g.animate([
                { ...boite(m.left, m.bottom, m.width, 3), easing: 'cubic-bezier(.6, 0, 1, .7)' },
                { ...boite(c.left, c.top, c.width, 3), offset: .55, easing: 'cubic-bezier(.2, .8, .3, 1)' },
                boite(c.left, c.top, c.width, c.height),
              ], { duration: 480, fill: 'both' }).finished.then(() => {
                if (!root.querySelector('.d')) { jours[3].style.transition = 'flex-grow 620ms cubic-bezier(.7, 0, .15, 1)'; ouvre(jours[3]); }
                g.remove();
                setTimeout(() => { jours[3].style.transition = ''; }, 700);
              }, () => {});
            }, 500);
            return () => clearTimeout(t);
          },
        },
        {
          id: 'direct', name: 'En direct', idea: 'L’écran réagit pendant que tu parles : plusieurs jours possibles, puis un seul.',
          html: `<div class="z">
<p class="p"><span class="sr">Tu as dit : </span><span>Mets la</span> <span>revue</span> <span>jeudi,</span> <span>pour quatre</span></p>
<ol class="s">
  <li><b>Lun</b><span class="h" aria-hidden="true">revue ?</span></li>
  <li><b>Mar</b><span>Démo</span></li>
  <li><b>Mer</b><span>Tri des idées</span></li>
  <li class="c"><b>Jeu</b><span class="h" aria-hidden="true">revue ?</span><strong>Revue de projet <span class="n"><i></i><i></i><i></i><i></i> <span>4</span></span></strong></li>
  <li><b>Ven</b><span>Bilan</span></li>
  <li><b>Sam</b><span class="h" aria-hidden="true">revue ?</span></li>
  <li><b>Dim</b><span class="h" aria-hidden="true">revue ?</span></li>
</ol>
</div>`,
          css: `
.z { container-type: inline-size; width: 100%; max-width: 440px; }
.p { margin: 0 0 16px; font-size: clamp(17px, 5.2cqi, 24px); font-weight: 600; }
.p > span:not(.sr) { animation: dit 160ms 300ms both; }
.p > span:nth-child(3) { animation-delay: 700ms; } .p > span:nth-child(4) { animation-delay: 1400ms; } .p > span:nth-child(5) { animation-delay: 2100ms; }
.s { list-style: none; display: grid; gap: 4px; margin: 0; padding: 0; font-size: 15px; }
.s li { display: grid; grid-template-columns: 44px 1fr; align-items: center; height: 34px; }
.s li > span, .c strong { grid-area: 1 / 2; display: flex; align-items: center; height: 34px; padding: 0 12px; border-radius: 17px; background: var(--sunken); }
.s b { font-weight: 500; color: var(--muted); }
.s .c, .s .c > span, .c strong { height: 48px; }
.s .c b { color: var(--ink); font-weight: 700; }
.s .h { border: 1.5px dashed var(--muted); background: none; color: var(--muted); opacity: 0; animation: peut 700ms 800ms both; }
.c strong { justify-content: space-between; gap: 8px; border-radius: 24px; background: var(--accent); color: var(--accent-ink); font-size: 17px; animation: sur 300ms 1460ms cubic-bezier(.3, 1.6, .5, 1) both; }
.n { display: flex; align-items: center; gap: 4px; }
.n i { width: 10px; height: 10px; border-radius: 50%; background: currentColor; }
.n > * { animation: un 220ms 2150ms cubic-bezier(.3, 2, .5, 1) both; }
.n i:nth-child(2) { animation-delay: 2230ms; } .n i:nth-child(3) { animation-delay: 2310ms; } .n i:nth-child(4) { animation-delay: 2390ms; } .n span { animation-delay: 2470ms; }
@keyframes dit { from { opacity: 0; } }
@keyframes peut { 0% { opacity: 0; transform: scaleX(.9); } 22%, 88% { opacity: 1; transform: none; } 100% { opacity: 0; transform: scaleX(.94); } }
@keyframes sur { from { opacity: 0; transform: scaleX(.92); } }
@keyframes un { from { opacity: 0; transform: scale(0); } }
${SR}
${CALME}`,
        },
        {
          id: 'gare', name: 'Tableau de gare', idea: 'Les lettres claquent une à une jusqu’au bon mot, comme un panneau de départs.',
          html: `<div class="z">
${PHRASE}
<ol class="g">
  <li data-t="Lun Client    2"></li><li data-t="Mar Démo      2"></li><li data-t="Mer Tri       2"></li>
  <li class="c" data-t="Jeu Revue     4"></li>
  <li data-t="Ven Bilan     2"></li><li data-t="Sam Formation 5"></li><li data-t="Dim Astreinte 5"></li>
</ol>
</div>`,
          css: `
${PHRASE_CSS}
.p em { box-shadow: 0 3px 0 transparent; transition: box-shadow 120ms; }
.p .vu { box-shadow: 0 3px 0 var(--accent); }
.g { list-style: none; display: grid; gap: 3px; margin: 0; padding: 10px; border-radius: var(--r); background: var(--ink); }
.g li { display: grid; grid-template-columns: repeat(15, 1fr); gap: 2px; height: 27px; color: var(--surface); }
.g span { position: relative; display: grid; place-items: center; border-radius: 2px; background: color-mix(in srgb, var(--surface) 16%, transparent); font-size: clamp(14px, 4cqi, 18px); font-weight: 600; font-variant-numeric: tabular-nums; }
.g span::after { content: ""; position: absolute; inset: 50% 0 auto; height: 1px; background: var(--ink); opacity: .4; }
.g .c { height: 36px; }
.g .c .ok { background: var(--accent); color: var(--accent-ink); }
.bat { animation: bat 70ms linear; }
@keyframes bat { from { transform: scaleY(.25); } }
${SR}
${CALME}`,
          js(root) {
            const lettre = (t) => Object.assign(document.createElement('span'), { textContent: t, ariaHidden: 'true' });
            for (const li of root.querySelectorAll('.g li')) li.append(Object.assign(document.createElement('div'), { className: 'sr', textContent: li.dataset.t.replace(/ +/g, ' ') }), ...li.dataset.t.split('').map(lettre));
            const but = 'Jeu Revue     4', cases = [...root.querySelectorAll('.c span')], mots = root.querySelectorAll('em');
            // Ce que chaque groupe de cases doit à la phrase : le jour, le titre, le nombre.
            const mot = (i) => (i < 3 ? 1 : i < 13 ? 0 : 2);
            const pose = (i) => { cases[i].textContent = but[i]; cases[i].className = 'ok'; mots[mot(i)].classList.add('vu'); };
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cases.forEach((_, i) => pose(i)); return () => {}; }
            [...'Jeu —          '].forEach((x, i) => { cases[i].textContent = x; });
            let tour = 0;
            const abc = 'aeioulrstnpmcdbf';
            const battre = setInterval(() => {
              tour++;
              if (tour < 9) return;
              cases.forEach((c, i) => {
                if (c.className === 'ok') return;
                if (tour > 13 + i * 1.5) { pose(i); return; }
                c.textContent = abc[(tour * 7 + i * 5) % abc.length];
                c.className = tour % 2 ? 'bat' : '';
              });
              if (tour > 36) clearInterval(battre);
            }, 65);
            return () => clearInterval(battre);
          },
        },
      ],
    },
    {
      id: 'puces', name: 'Puces reconnues', size: 'm',
      spec: 'Chaque puce part du mot prononcé jusqu’à sa liste : 280 ms, 70 ms d’écart. Le × la retire.',
      trigger: 'Rejouer, puis touche une puce',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Les puces partent des mots et se rangent dessous.',
          html: `<div class="z">
<p class="p">J’ai six <em class="m1">cahiers</em>, du <em class="m2">toner</em> et trois <em class="m3">marqueurs</em></p>
<ul class="l" aria-label="Ce que tu as">
  <li data-de=".m1">6 cahiers<button aria-label="Retirer cahiers">×</button></li>
  <li data-de=".m2">toner<button aria-label="Retirer toner">×</button></li>
  <li data-de=".m3">3 marqueurs<button aria-label="Retirer marqueurs">×</button></li>
</ul>
</div>`,
          css: `
.z { width: 100%; max-width: 380px; }
.p { margin: 0 0 18px; font-size: 18px; }
.p em { font-style: normal; font-weight: 600; }
.l { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; min-height: 44px; }
.l li { display: flex; align-items: center; height: 44px; padding-left: 14px; border: 1.5px solid var(--muted); border-radius: 22px; background: var(--surface); font-size: 15px; }
.l button { width: 44px; height: 44px; border: 0; border-radius: 50%; background: none; font-size: 19px; cursor: pointer; }
.go li { animation: part 280ms 500ms var(--ease) both; }
.go li:nth-child(2) { animation-delay: 570ms; } .go li:nth-child(3) { animation-delay: 640ms; }
@keyframes part { from { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.7); } }
${CALME}`,
          js(root) {
            const z = root.querySelector('.z');
            for (const el of z.querySelectorAll('[data-de]')) {
              const a = z.querySelector(el.dataset.de).getBoundingClientRect(), b = el.getBoundingClientRect();
              el.style.setProperty('--dx', `${a.left + a.width / 2 - b.left - b.width / 2}px`);
              el.style.setProperty('--dy', `${a.top + a.height / 2 - b.top - b.height / 2}px`);
              el.querySelector('button').addEventListener('click', () => {
                if (el.inert) return;
                const suivant = el.nextElementSibling || el.previousElementSibling;
                suivant?.querySelector('button').focus();
                el.inert = true;
                // La puce se resserre sur place, les suivantes glissent dans le vide qu’elle laisse.
                el.style.cssText = 'overflow: hidden; white-space: nowrap';
                el.animate([{ width: `${el.offsetWidth}px`, marginRight: '0px', opacity: 1 }, { width: '0px', paddingLeft: '0px', marginRight: '-8px', opacity: 0 }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160, easing: 'ease-in' }).finished.then(() => el.remove(), () => {});
              });
            }
            z.classList.add('go');
          },
        },
        {
          id: 'surplace', name: 'Dans la phrase', idea: 'Aucune liste : les mots compris s’allument là où tu les as dits. Touche pour en refuser un.',
          html: `<div class="z">
<p class="p">J’ai <button aria-pressed="true">six cahiers</button>, du <button aria-pressed="true">toner</button> et <button aria-pressed="true">trois marqueurs</button></p>
<p class="n" role="status">3 articles compris</p>
</div>`,
          css: `
.z { width: 100%; max-width: 380px; }
.p { margin: 0; font-size: 23px; line-height: 50px; color: var(--muted); }
.p button { min-width: 44px; height: 44px; padding: 0 5px; margin: 0 3px 0 0; border: 0; border-radius: var(--r); background: linear-gradient(var(--ink), var(--ink)) no-repeat 0 / 100% 100%, color-mix(in srgb, var(--ink) 9%, transparent); color: var(--surface); font-weight: 600; cursor: pointer; transition: background-size 260ms var(--ease), color 160ms; animation: allume 380ms 500ms cubic-bezier(.7, 0, .2, 1) backwards; }
.p button:nth-of-type(2) { animation-delay: 800ms; } .p button:nth-of-type(3) { animation-delay: 1100ms; }
.p [aria-pressed=false] { background-size: 0 100%, auto; color: var(--ink); text-decoration: line-through 2px; }
.n { margin: 12px 0 0; font-size: 15px; }
@keyframes allume { from { background-size: 0 100%, auto; color: var(--ink); } }
${CALME}`,
          js(root) {
            const mots = [...root.querySelectorAll('.p button')], n = root.querySelector('.n');
            mots.forEach((b) => b.addEventListener('click', () => {
              b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
              const k = mots.filter((x) => x.getAttribute('aria-pressed') === 'true').length;
              n.textContent = k === 0 ? 'Aucun article gardé' : `${k} article${k > 1 ? 's' : ''} compris`;
            }));
          },
        },
        {
          id: 'ticket', name: 'Ticket', idea: 'La machine avale ta phrase et la ressort en liste, ligne par ligne, quantités à droite.',
          html: `<div class="z">
<div class="q"><p class="p">« J’ai six cahiers, du toner et trois marqueurs »</p><p class="p x" aria-hidden="true">« J’ai six cahiers, du toner et trois marqueurs »</p></div>
<div class="f"></div>
<div class="v"><ul class="l">
  <li><button aria-pressed="false"><span>Cahiers</span><b>6</b></button></li>
  <li><button aria-pressed="false"><span>Toner</span><b>à préciser</b></button></li>
  <li><button aria-pressed="false"><span>Marqueurs</span><b>3</b></button></li>
  <li class="t"><span>Touche une ligne pour la barrer</span></li>
</ul></div>
</div>`,
          css: `
.z { width: 100%; max-width: 280px; }
.q { position: relative; overflow: hidden; }
.p { margin: 0; padding-bottom: 12px; font-size: 15px; color: var(--muted); animation: reste 240ms 860ms backwards; }
.x { position: absolute; inset: 0; color: var(--ink); transform: translateY(110%); animation: avale 420ms 400ms cubic-bezier(.6, 0, .9, .6) backwards; }
.f { position: relative; height: 9px; margin: 0 -10px; border-radius: 5px; background: var(--ink); }
.v { margin-top: -4px; padding-bottom: 10px; overflow: hidden; }
.l { list-style: none; margin: 0; padding: 6px 0 0; border: solid var(--muted); border-width: 0 1.5px 1.5px; background: var(--surface); animation: sort 1s 780ms steps(4, jump-start) both; }
.l button { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 44px; padding: 0 14px; border: 0; border-bottom: 1.5px dotted var(--muted); background: none; text-align: left; cursor: pointer; }
.l button:focus-visible { outline-offset: -3px; }
.l b { font-variant-numeric: tabular-nums; }
.l [aria-pressed=true] { color: var(--muted); text-decoration: line-through 2px; }
.l .t { padding: 10px 14px 12px; font-size: 13px; color: var(--muted); }
@keyframes reste { from { opacity: 0; } }
@keyframes avale { from { transform: none; } }
@keyframes sort { from { transform: translateY(-100%); } to { transform: none; } }
${CALME}`,
          js(root) { root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'))); },
        },
        {
          id: 'categories', name: 'Par catégorie', idea: 'Chaque mot se décroche de la phrase et tombe dans sa catégorie. Mal rangé ? Touche-le, il saute dans le suivant.',
          html: `<div class="z">
<p class="p">J’ai six <em>cahiers</em>, du <em>toner</em> et trois <em>marqueurs</em></p>
<div class="r">
  <section><div class="b"><button>cahiers</button></div><h4>Papeterie</h4></section>
  <section><div class="b"><button>toner</button></div><h4>Impression</h4></section>
  <section><div class="b"><button>marqueurs</button></div><h4>Tableau</h4></section>
</div>
<p class="sr" role="status"></p>
</div>`,
          css: `
.z { width: 100%; max-width: 400px; }
.p { margin: 0 0 8px; font-size: 17px; }
.p em { font-style: normal; font-weight: 600; }
.r { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.b { display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; height: 148px; padding: 5px; border: 2px solid var(--ink); border-top: 0; border-radius: 0 0 var(--r) var(--r); }
.b button { width: 100%; min-height: 44px; padding: 0 2px; border: 0; border-radius: calc(var(--r) - 2px); background: var(--accent); color: var(--accent-ink); font-size: 14px; font-weight: 600; cursor: pointer; animation: tombe 620ms backwards; }
section:nth-child(1) .b button { animation-delay: 500ms; } section:nth-child(2) .b button { animation-delay: 680ms; } section:nth-child(3) .b button { animation-delay: 860ms; }
.b .neuf.neuf { animation: saute 380ms !important; }
h4 { margin: 8px 0 0; font-size: 14px; font-weight: 600; text-align: center; }
@keyframes saute { 0% { transform: translate(var(--dx), var(--dy)); animation-timing-function: cubic-bezier(.2, .6, .6, 1); } 48% { transform: translate(calc(var(--dx) * .5), calc(var(--dy) * .5 - 46px)) rotate(4deg); animation-timing-function: cubic-bezier(.5, 0, .9, .6); } 84% { transform: scale(1.04, .86); } 100% { transform: none; } }
@keyframes tombe { 0% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.62); animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 6% { opacity: 1; } 55% { transform: none; animation-timing-function: ease-out; } 72% { transform: translateY(-16px); animation-timing-function: ease-in; } 88%, 100% { transform: none; } }
${SR}
${CALME}`,
          js(root) {
            const bacs = [...root.querySelectorAll('.b')], dit = root.querySelector('[role=status]');
            const mots = root.querySelectorAll('em');
            // Un bloc part toujours d’où il était : du mot dit la première fois, de sa catégorie ensuite.
            const part = (b, a) => {
              const c = b.getBoundingClientRect();
              b.style.setProperty('--dx', `${a.left + a.width / 2 - c.left - c.width / 2}px`);
              b.style.setProperty('--dy', `${a.top + a.height / 2 - c.top - c.height / 2}px`);
            };
            root.querySelectorAll('button').forEach((b, k) => { b.style.animation = 'none'; part(b, mots[k].getBoundingClientRect()); b.style.animation = ''; });
            root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
              const i = (bacs.indexOf(b.parentElement) + 1) % bacs.length, avant = b.getBoundingClientRect();
              b.classList.remove('neuf');
              b.style.animation = 'none';
              bacs[i].prepend(b);
              part(b, avant);
              b.style.animation = '';
              b.classList.add('neuf');
              b.focus({ preventScroll: true });
              dit.textContent = `${b.textContent} : ${bacs[i].nextElementSibling.textContent}`;
            }));
          },
        },
        {
          id: 'une', name: 'Une à la fois', idea: 'Le mot sort de la phrase et devient une grande carte, tu gardes ou tu jettes : fait pour vérifier d’un pouce.',
          html: `<div class="z">
<p class="p">« J’ai six <em>cahiers</em>, du <em>toner</em> et trois <em>marqueurs</em> »</p>
<div class="s"><div class="k"><strong></strong><span></span></div></div>
<div class="a"><button class="bt non">Non</button><button class="bt oui">Garder</button></div>
<p class="n" role="status"></p>
</div>`,
          css: `
.z { width: 100%; max-width: 300px; }
.p { margin: 0 0 14px; font-size: 15px; color: var(--muted); }
.p em { font-style: normal; } .p .la { color: var(--ink); font-weight: 600; text-decoration: underline 2px; text-underline-offset: 4px; }
.s { position: relative; height: 122px; margin: 0 0 14px; }
.s::before { content: ""; position: absolute; inset: 8px 10px -8px; border: 1.5px solid var(--line); border-radius: calc(var(--r) + 4px); }
.k { position: relative; display: grid; align-content: center; justify-items: center; height: 100%; border: 1.5px solid var(--ink); border-radius: calc(var(--r) + 4px); background: var(--surface); animation: dessus 260ms var(--ease) both; }
.k strong { font-size: 28px; line-height: 1.1; }
.k span { font-size: 15px; color: var(--muted); }
.k.g { animation: droite 240ms ease-in both; } .k.j { animation: gauche 240ms ease-in both; }
.a { display: grid; grid-template-columns: 1fr 2fr; gap: 8px; }
.oui { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.n { margin: 12px 0 0; min-height: 22px; font-size: 15px; }
@keyframes dessus { from { transform: translateY(12px) scale(.94); } }
@keyframes droite { to { opacity: 0; transform: translateX(70%) rotate(9deg); } }
@keyframes gauche { to { opacity: 0; transform: translateX(-70%) rotate(-9deg); } }
${BT}
.bt.oui { background: var(--accent); }
${CALME}`,
          js(root) {
            const q = (s) => root.querySelector(s), mots = [['Cahiers', '6'], ['Toner', 'quantité non dite'], ['Marqueurs', '3']];
            const k = q('.k'), n = q('.n');
            let i = 0, t, garde = [];
            const dits = root.querySelectorAll('em');
            const montre = (attente = 0) => {
              const fin = i >= mots.length;
              dits.forEach((x, n) => { x.className = n === i ? 'la' : ''; });
              k.className = 'k';
              q('strong').textContent = fin ? 'C’est rangé' : mots[i][0];
              q('.k span').textContent = fin ? `${garde.length} sur ${mots.length} gardés` : mots[i][1];
              q('.non').textContent = fin ? 'Revoir' : 'Non';
              q('.oui').hidden = fin;
              n.textContent = garde.length ? `Gardé : ${garde.join(', ')}` : fin ? 'Rien de gardé' : `Mot ${i + 1} sur ${mots.length}`;
              if (fin || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              // Le nom de la carte part du mot dit, à sa taille, et grandit jusqu’à sa place.
              const s = q('strong'), a = dits[i].getBoundingClientRect(), b = s.getBoundingClientRect();
              s.animate([{ opacity: 0, transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.height / b.height})` }, { opacity: 1, offset: .15 }, { transform: 'none' }], { duration: attente ? 520 : 340, delay: attente, easing: 'cubic-bezier(.3, 1.15, .5, 1)', fill: 'backwards' });
            };
            const va = (oui) => {
              if (k.className !== 'k') return;
              if (i >= mots.length) { i = 0; garde = []; montre(); return; }
              if (oui) garde.push(mots[i][0].toLowerCase());
              i++;
              k.classList.add(oui ? 'g' : 'j');
              t = setTimeout(() => montre(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 230);
            };
            q('.oui').addEventListener('click', () => va(true));
            q('.non').addEventListener('click', () => va(false));
            montre(450);
            return () => clearTimeout(t);
          },
        },
        {
          id: 'tuiles', name: 'Tuiles à compter', idea: 'Le nombre dit s’égrène en grand : un, deux, trois… six. Puis − et + corrigent d’un geste.',
          html: `<div class="z">
<p class="p">J’ai <em>six cahiers</em>, du <em>toner</em> et <em>trois marqueurs</em></p>
<ul class="t">
  <li><output>6</output><span>cahiers</span><div><button aria-label="Moins de cahiers">−</button><button aria-label="Plus de cahiers">+</button></div></li>
  <li><output>1</output><span>toner</span><div><button aria-label="Moins de toner">−</button><button aria-label="Plus de toner">+</button></div></li>
  <li><output>3</output><span>marqueurs</span><div><button aria-label="Moins de marqueurs">−</button><button aria-label="Plus de marqueurs">+</button></div></li>
</ul>
</div>`,
          css: `
.z { width: 100%; max-width: 380px; }
.p { margin: 0 0 16px; font-size: 17px; }
.p em { font-style: normal; } .p .dit { font-weight: 700; }
.t { list-style: none; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 0; padding: 0; }
.t li { display: grid; justify-items: center; padding-top: 10px; border-radius: calc(var(--r) + 4px); background: var(--sunken); }
.t output { font-size: 42px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.t .cran { animation: cran 80ms steps(2, jump-none); }
.t .haut { animation: haut 200ms var(--ease); } .t .bas { animation: bas 200ms var(--ease); }
.t span { font-size: 14px; }
.t div { display: flex; width: 100%; margin-top: 6px; border-top: 1.5px solid var(--surface); }
.t button { flex: 1; height: 44px; padding: 0; border: 0; background: none; font-size: 20px; cursor: pointer; border-radius: 0 0 var(--r) var(--r); }
.t button:active { background: color-mix(in srgb, var(--ink) 14%, transparent); }
.t .zero output, .t .zero span { color: var(--muted); text-decoration: line-through 2px; }
@keyframes cran { from { transform: translateY(-7px); } }
@keyframes haut { from { transform: translateY(12px); opacity: .2; } }
@keyframes bas { from { transform: translateY(-12px); opacity: .2; } }
${CALME}`,
          js(root) {
            const cases = [...root.querySelectorAll('output')], mots = root.querySelectorAll('em'), buts = cases.map((o) => +o.textContent);
            let t, i = 0, n = 0;
            const fini = () => { clearTimeout(t); cases.forEach((o, k) => { if (k >= i) { o.textContent = buts[k]; mots[k].className = 'dit'; } }); i = 3; };
            // Un cran par unité dite, puis on passe au mot suivant.
            const compte = () => {
              if (i > 2) return;
              n++;
              mots[i].className = 'dit';
              cases[i].textContent = n;
              cases[i].className = '';
              void cases[i].offsetWidth;
              cases[i].className = 'cran';
              const bout = n === buts[i];
              if (bout) { i++; n = 0; }
              t = setTimeout(compte, bout ? 240 : 95);
            };
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) fini(); else { cases.forEach((o) => { o.textContent = 0; }); t = setTimeout(compte, 500); }
            root.querySelectorAll('li').forEach((li) => {
              const o = li.querySelector('output');
              li.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
                fini();
                o.textContent = Math.max(0, +o.textContent + (i ? 1 : -1));
                li.classList.toggle('zero', o.textContent === '0');
                o.className = '';
                void o.offsetWidth;
                o.className = i ? 'haut' : 'bas';
              }));
            });
            return () => clearTimeout(t);
          },
        },
        {
          id: 'doute', name: 'Sûr ou pas sûr', idea: 'Ce qui est certain est plein ; ce qui est mal entendu reste ouvert et te demande de trancher.',
          html: `<div class="z">
<p class="p">J’ai six cahiers, du <u>s…</u> et trois marqueurs</p>
<ul class="l">
  <li class="s">6 cahiers</li>
  <li class="d"><button>scotch</button><i>ou</i><button>savon</button></li>
  <li class="s">3 marqueurs</li>
</ul>
<p class="n" role="status">Un mot à préciser</p>
</div>`,
          css: `
.z { width: 100%; max-width: 360px; }
.p { margin: 0 0 18px; font-size: 18px; }
.p u { text-decoration: underline dotted 3px; text-underline-offset: 5px; }
.l { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; font-size: 15px; font-weight: 600; }
.l li { display: flex; align-items: center; height: 46px; border-radius: var(--r); }
.s { padding: 0 14px; background: var(--ink); color: var(--surface); animation: net 160ms 500ms both; }
.s:last-child { animation-delay: 600ms; }
.d { border: 2px dashed var(--ink); animation: hesite 700ms 800ms both; }
.d i { font-style: normal; font-weight: 400; color: var(--muted); }
.d button { height: 44px; padding: 0 16px; border: 0; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.d button:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); }
.l .ok { border: 0; padding: 0; background: var(--ink); color: var(--surface); animation: tranche 260ms cubic-bezier(.3, 1.6, .5, 1); }
.l .ok button:hover { background: none; }
.n { margin: 14px 0 0; font-size: 15px; color: var(--muted); }
@keyframes net { from { opacity: 0; } }
@keyframes hesite { 0% { opacity: 0; transform: none; } 20% { opacity: 1; transform: translateX(-6px); } 45% { transform: translateX(5px); } 70% { transform: translateX(-3px); } 100% { transform: none; } }
@keyframes tranche { from { transform: scaleX(1.5); } }
${CALME}`,
          js(root) {
            const d = root.querySelector('.d'), n = root.querySelector('.n'), choix = [...d.querySelectorAll('button')];
            choix.forEach((b) => b.addEventListener('click', () => {
              const ouvert = d.classList.contains('ok');
              d.classList.toggle('ok', !ouvert);
              [...d.children].forEach((x) => { x.style.display = ouvert || x === b ? '' : 'none'; });
              root.querySelector('u').textContent = ouvert ? 's…' : b.textContent;
              n.textContent = ouvert ? 'Un mot à préciser' : `${b.textContent} : noté. Touche pour rouvrir`;
            }));
          },
        },
        {
          id: 'idee', name: 'Et déjà une tâche', idea: 'Les mots compris donnent tout de suite une tâche ; retire un article, l’idée change avec.',
          html: `<div class="z"><p class="p">J’ai six cahiers, du toner et trois marqueurs</p><div class="c" role="group" aria-label="Ce que j’ai compris"><button aria-pressed="true" data-k="o">6 cahiers</button><button aria-pressed="true" data-k="r">toner</button><button aria-pressed="true" data-k="c">3 marqueurs</button></div><div class="r" role="status"><small>Tu peux faire</small><strong>Atelier complet en équipe</strong></div></div>`,
          css: `
.z { width: 100%; max-width: 380px; }
.p { margin: 0 0 14px; font-size: 17px; }
.c { display: flex; flex-wrap: wrap; gap: 8px; }
.c button { min-height: 44px; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); font-weight: 600; cursor: pointer; transition: background-color 160ms, color 160ms; animation: monte 360ms cubic-bezier(.3, 1.4, .5, 1) both; }
.c button:nth-child(2) { animation-delay: 160ms; } .c button:nth-child(3) { animation-delay: 320ms; }
.c [aria-pressed=false] { border: 1.5px dashed var(--muted); color: var(--muted); text-decoration: line-through; }
.r { display: grid; align-content: end; min-height: 112px; margin-top: 14px; padding: 14px 16px 16px; overflow: hidden; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); animation: ouvre 520ms 560ms cubic-bezier(.4, 0, .1, 1) both; }
.r small { display: block; font-size: 15px; } .r strong { display: block; margin-top: 2px; font-size: 26px; line-height: 1.1; letter-spacing: -.02em; }
.r[data-neuf] strong { animation: releve 340ms cubic-bezier(.2, 1, .3, 1); }
@keyframes monte { from { transform: translateY(-34px); opacity: 0; } }
@keyframes ouvre { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes releve { from { transform: translateY(70px); } }
${CALME}`,
          js(root) {
            const taches = { orc: 'Atelier complet en équipe', rc: 'Affiches à imprimer', oc: 'Atelier de croquis', or: 'Livrets de formation', o: 'Prise de notes', r: 'Impression du planning', c: 'Schéma au tableau' };
            const b = [...root.querySelectorAll('.c button')], r = root.querySelector('.r'), t = root.querySelector('strong'), s = root.querySelector('small');
            b.forEach((x) => x.addEventListener('click', () => {
              x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true');
              const k = b.filter((y) => y.getAttribute('aria-pressed') === 'true').map((y) => y.dataset.k).join('');
              s.textContent = k ? 'Tu peux faire' : 'Plus rien';
              t.textContent = taches[k] || 'Dis-moi ce que tu as';
              r.removeAttribute('data-neuf');
              void r.offsetWidth;
              r.setAttribute('data-neuf', '');
            }));
          },
        },
      ],
    },
    {
      id: 'annuler', name: 'Annulation', size: 'm',
      spec: 'Les puces rétrécissent à 85 % et disparaissent : 160 ms, 40 ms d’écart.',
      trigger: 'Annuler, puis Refaire',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Les ajouts rétrécissent et s’en vont l’un après l’autre.',
          html: `<div class="z">
<ul class="l"><li>cahiers</li><li>toner</li><li>marqueurs</li></ul>
<div class="a"><span role="status">3 articles ajoutés</span><button class="bt">Annuler</button></div>
</div>`,
          css: `
.z { width: 100%; max-width: 360px; }
.l { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 18px; padding: 0; }
.l li { height: 38px; padding: 0 14px; border: 1.5px solid var(--muted); border-radius: 19px; font-size: 15px; line-height: 35px; transition: opacity 160ms, transform 160ms var(--ease), visibility 160ms; }
.l li:nth-child(2) { transition-delay: 40ms; } .l li:nth-child(3) { transition-delay: 80ms; }
.z[data-annule] li { opacity: 0; transform: scale(.85); visibility: hidden; }
.a { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 15px; }
${BT}
${CALME}`,
          js(root) {
            const z = root.querySelector('.z'), b = root.querySelector('.bt'), s = root.querySelector('[role=status]');
            b.addEventListener('click', () => { const non = z.toggleAttribute('data-annule'); b.textContent = non ? 'Refaire' : 'Annuler'; s.textContent = non ? '3 articles retirés' : '3 articles ajoutés'; });
          },
        },
        {
          id: 'rembobine', name: 'Rembobinage', idea: 'Tout repart en sens inverse jusqu’aux mots d’origine : on voit ce qui a été défait.',
          html: `<div class="z">
<p class="p">Ajoute <em class="m1">cahiers</em>, <em class="m2">toner</em> et <em class="m3">marqueurs</em></p>
<ul class="l"><li data-de=".m1">Cahiers</li><li data-de=".m2">Toner</li><li data-de=".m3">Marqueurs</li></ul>
<button class="bt"><span aria-hidden="true">↺</span> <span>Annuler</span></button><span class="sr" role="status"></span>
</div>`,
          css: `
.z { width: 100%; max-width: 340px; }
.p { margin: 0 0 16px; font-size: 20px; font-weight: 600; }
.p em { font-style: normal; color: var(--muted); font-weight: 400; text-decoration: underline dashed 1.5px; text-underline-offset: 5px; transition: color 160ms; }
.l { list-style: none; margin: 0 0 16px; padding: 0; border-top: 1.5px solid var(--ink); }
.l li { height: 38px; border-bottom: 1px solid var(--line); font-size: 16px; line-height: 38px; }
.l li { transform-origin: 0 50%; transition: transform 420ms cubic-bezier(.6, 0, .3, 1), opacity 10ms; }
.z[data-annule] li { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.25); border-color: transparent; }
.l li:nth-child(1), .z[data-annule] li:nth-child(3) { --t: 0ms; }
.l li:nth-child(2) { --t: 110ms; }
.l li:nth-child(3), .z[data-annule] li:nth-child(1) { --t: 220ms; }
.l li, .z[data-annule] li { transition-delay: var(--t), calc(var(--t) + 410ms); }
.z:not([data-annule]) li { transition-delay: var(--t), var(--t); }
.p em { --t: 0ms; }
.z[data-annule] em { color: var(--ink); font-weight: 600; text-decoration-color: transparent; animation: trou 420ms var(--t) both; }
.p .m2 { --t: 110ms; } .p .m1 { --t: 220ms; }
@keyframes trou { 0%, 97% { color: transparent; text-decoration-color: var(--muted); font-weight: 400; } }
.z .bt span:first-child { display: inline-block; font-size: 19px; transition: rotate 640ms cubic-bezier(.6, 0, .3, 1); }
.z[data-annule] .bt span:first-child { rotate: -1turn; }
${BT}
${SR}
${CALME}`,
          js(root) {
            const z = root.querySelector('.z'), b = root.querySelector('.bt'), s = root.querySelector('[role=status]');
            const mesure = () => z.querySelectorAll('[data-de]').forEach((el) => {
              const a = z.querySelector(el.dataset.de), o = z.getBoundingClientRect(), r = a.getBoundingClientRect();
              el.style.setProperty('--dx', `${r.left - o.left - el.offsetLeft + z.offsetLeft}px`);
              el.style.setProperty('--dy', `${r.top + r.height / 2 - o.top - (el.offsetTop - z.offsetTop) - el.offsetHeight / 2}px`);
            });
            b.addEventListener('click', () => {
              mesure();
              const non = z.toggleAttribute('data-annule');
              b.lastChild.textContent = non ? 'Refaire' : 'Annuler';
              s.textContent = non ? 'Rien n’a été ajouté' : 'Cahiers, toner et marqueurs ajoutés';
            });
          },
        },
        {
          id: 'delai', name: 'Temps qui reste', idea: 'Le bouton lui-même se vide en 10 secondes : on sait jusqu’à quand on peut changer d’avis.',
          html: `<div class="z">
<p class="t" role="status">Revue de projet mise jeudi</p>
<button class="b"><i></i><span>Annuler</span><b>10 s</b></button>
</div>`,
          css: `
.z { width: 100%; max-width: 320px; }
.t { margin: 0 0 10px; font-size: 16px; font-weight: 600; }
.b { --p: 1; position: relative; display: flex; justify-content: space-between; align-items: center; width: 100%; height: 54px; padding: 0 18px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); font-weight: 600; overflow: hidden; cursor: pointer; }
.b i { position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 28%, transparent); transform: scaleX(var(--p)); transform-origin: 0 0; transition: transform 1s linear; }
.b.non i { transition: transform 240ms cubic-bezier(.5, 0, .2, 1); }
.b span, .b b { position: relative; font-variant-numeric: tabular-nums; }
.b:disabled { border-color: var(--line); color: var(--muted); cursor: default; }
.b:active:not(:disabled) { transform: scale(.98); }
${CALME}`,
          js(root) {
            const b = root.querySelector('.b'), t = root.querySelector('.t'), mot = b.querySelector('span'), temps = b.querySelector('b');
            let n, tic;
            const lance = () => {
              n = 10; b.classList.remove('non'); t.textContent = 'Revue de projet mise jeudi'; mot.textContent = 'Annuler'; temps.textContent = '10 s';
              const passe = () => {
                b.style.setProperty('--p', Math.max(0, n - 1) / 10);
                temps.textContent = `${n} s`;
                if (n-- > 0) return;
                clearInterval(tic); tic = 0; b.disabled = true; mot.textContent = 'C’est gardé'; temps.textContent = '✓';
              };
              b.style.setProperty('--p', 1);
              void b.offsetWidth;
              passe();
              tic = setInterval(passe, 1000);
            };
            b.addEventListener('click', () => {
              if (!tic) { lance(); return; }
              clearInterval(tic); tic = 0; b.classList.add('non'); b.style.setProperty('--p', 0); t.textContent = 'Jeudi est de nouveau libre'; mot.textContent = 'Remettre la revue'; temps.textContent = '';
            });
            lance();
            return () => clearInterval(tic);
          },
        },
        {
          id: 'gomme', name: 'Coup de gomme', idea: 'Une gomme frotte la ligne et rend la case blanche ; « Remettre » réécrit le texte.',
          html: `<div class="z">
<p class="j">Jeudi</p>
<div class="c"><span class="v">Libre</span><span class="n">Revue de projet, pour 4</span><i></i></div>
<button class="bt">Effacer</button><span class="sr" role="status"></span>
</div>`,
          css: `
.z { width: 100%; max-width: 340px; }
.j { margin: 0; font-size: 15px; color: var(--muted); }
.c { position: relative; height: 58px; margin-bottom: 16px; border-bottom: 2px solid var(--ink); font-size: 21px; font-weight: 700; line-height: 58px; white-space: nowrap; }
.c span { position: absolute; inset: 0; }
.v { color: var(--muted); font-weight: 400; clip-path: inset(0 0 0 100%); }
.n { clip-path: inset(0 0 0 0); }
.c i { position: absolute; top: 5px; left: 0; width: 34px; height: 48px; border-radius: 6px; background: linear-gradient(var(--accent) 62%, var(--ink) 0); opacity: 0; }
.fait .v { animation: revient 460ms cubic-bezier(.3, 0, .6, 1) both; }
.fait .n { animation: part 460ms cubic-bezier(.3, 0, .6, 1) both; }
.fait i { animation: gomme 560ms both; }
.remis .n { animation: ecrit 300ms steps(12) both; }
@keyframes ecrit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes part { from { clip-path: inset(0 0 0 0); } to { clip-path: inset(0 100% 0 0); } }
@keyframes revient { from { clip-path: inset(0 0 0 100%); } to { clip-path: inset(0 0 0 0); } }
@keyframes gomme { 0% { opacity: 1; left: calc(100% - 17px); rotate: 14deg; animation-timing-function: cubic-bezier(.3, 0, .6, 1); } 20% { rotate: -8deg; } 40% { rotate: 14deg; } 62% { rotate: -8deg; } 82% { opacity: 1; left: -17px; rotate: 10deg; } 100% { opacity: 0; left: -17px; } }
${BT}
${SR}
${CALME}`,
          js(root) {
            const c = root.querySelector('.c'), b = root.querySelector('.bt');
            b.addEventListener('click', () => { const non = c.classList.toggle('fait'); c.classList.toggle('remis', !non); b.textContent = non ? 'Remettre' : 'Effacer'; root.querySelector('[role=status]').textContent = non ? 'Jeudi est libre' : 'Revue de projet remise jeudi'; });
          },
        },
        {
          id: 'versions', name: 'Avant ou après', idea: 'Les deux versions restent visibles ; le noir coule de l’une dans l’autre quand tu changes d’avis.',
          html: `<fieldset class="z"><legend>Jeudi matin</legend>
<label><input type="radio" name="v"><span><small>Avant</small>Temps libre<em>2 pers.</em></span></label>
<label><input type="radio" name="v" checked><span><small>Après</small>Revue de projet<em>4 pers.</em></span></label>
</fieldset>`,
          css: `
.z { display: flex; gap: 8px; width: 100%; max-width: 370px; margin: 0; padding: 0; border: 0; }
legend { padding: 0 0 10px; font-size: 16px; font-weight: 600; }
label { position: relative; flex: 1 1 0; min-width: 0; cursor: pointer; transition: flex-grow 320ms cubic-bezier(.6, 0, .2, 1); }
label:has(:checked) { flex-grow: 1.7; }
input { position: absolute; inset: 0; margin: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
label > span { display: flex; flex-direction: column; height: 122px; padding: 12px; border: 1.5px dashed var(--muted); border-radius: var(--r); background: linear-gradient(var(--ink) 0 0) no-repeat 100% 0 / 0 100%; color: var(--muted); font-size: 16px; line-height: 1.2; transition: background-size 320ms cubic-bezier(.6, 0, .2, 1), color 1ms 150ms; }
label + label > span { background-position: 0 0; }
small { margin-bottom: 6px; font-size: 13px; }
em { margin-top: auto; font-style: normal; font-size: 14px; }
:checked + span { border: 1.5px solid var(--ink); background-size: 100% 100%; color: var(--surface); font-size: 19px; font-weight: 700; }
:focus-visible + span { outline: 3px solid var(--accent); outline-offset: 2px; }
${CALME}`,
        },
        {
          id: 'tirer', name: 'Tirer pour défaire', idea: 'Attrape la ligne et tire-la vers la gauche ; à mi-chemin elle lâche. Entrée fait la même chose.',
          html: `<div class="z">
<div class="v"><span class="d" aria-hidden="true">Défaire</span><button class="r"><b>Jeu</b><span>Revue de projet</span><i aria-hidden="true">‹‹</i></button></div>
<p class="n"><span role="status">Tire la ligne vers la gauche</span> <button class="bt" hidden>Remettre</button></p>
</div>`,
          css: `
.z { width: 100%; max-width: 350px; }
.v { position: relative; height: 60px; border-radius: var(--r); color: var(--alert-ink); overflow: hidden; transition: height 260ms 120ms var(--ease); }
.d { position: absolute; inset: 2px 2px 2px 40%; padding-right: 16px; border-radius: inherit; background: var(--alert); text-align: right; line-height: 56px; font-weight: 700; transform-origin: 100% 50%; }
.r { position: relative; display: grid; grid-template-columns: 44px 1fr auto; align-items: center; width: 100%; height: 60px; padding: 0 16px; border: 1.5px solid var(--muted); border-radius: var(--r); background: var(--surface); color: var(--ink); text-align: left; cursor: grab; touch-action: pan-y; transform: translateX(var(--x, 0px)); transition: transform 360ms cubic-bezier(.3, 1.5, .5, 1); }
.r:focus-visible { outline-offset: -5px; }
.r b { font-weight: 500; color: var(--muted); } .r span { font-weight: 600; } .r i { font-style: normal; color: var(--muted); }
.r.tire { transition: none; cursor: grabbing; }
.v.parti { height: 0; } .parti .r { transform: translateX(-105%); transition: transform 200ms ease-in; visibility: hidden; transition: transform 200ms ease-in, visibility 0s 200ms; }
.n { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; margin: 10px 0 0; font-size: 15px; }
[hidden] { display: none; }
${BT}
${CALME}`,
          js(root) {
            const v = root.querySelector('.v'), r = root.querySelector('.r'), b = root.querySelector('.bt'), s = root.querySelector('[role=status]');
            let x0 = null, dx = 0;
            const defait = (oui) => {
              v.classList.toggle('parti', oui); b.hidden = !oui; r.style.removeProperty('--x');
              s.textContent = oui ? 'Jeudi est libre' : 'Revue de projet remise jeudi';
              (oui ? b : r).focus({ preventScroll: true });
            };
            r.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; r.setPointerCapture(e.pointerId); r.classList.add('tire'); });
            r.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = Math.min(0, e.clientX - x0); r.style.setProperty('--x', `${dx}px`); });
            const lache = () => { if (x0 === null) return; x0 = null; r.classList.remove('tire'); if (-dx > r.offsetWidth * 0.45) defait(true); else r.style.removeProperty('--x'); };
            r.addEventListener('pointerup', lache);
            r.addEventListener('pointercancel', () => { dx = 0; lache(); });
            // Au clavier, un clic sans pointeur défait directement.
            r.addEventListener('click', (e) => { if (e.detail === 0) defait(true); });
            b.addEventListener('click', () => defait(false));
          },
        },
        {
          id: 'tri', name: 'À la carte', idea: 'Garde une partie de ce que l’assistant a fait et n’annule que le reste.',
          html: `<div class="z">
<p class="h">L’assistant a fait 3 choses</p>
<label><input type="checkbox" checked><span>Revue de projet jeudi</span></label>
<label><input type="checkbox" checked><span>Pour quatre personnes</span></label>
<label><input type="checkbox" checked><span>Salle ajoutée aux réservations</span></label>
<button class="bt">Tout garder</button><p class="n" role="status"></p>
</div>`,
          css: `
.z { width: 100%; max-width: 330px; }
.h { margin: 0 0 6px; font-weight: 700; }
label { display: flex; align-items: center; gap: 12px; min-height: 46px; border-top: 1px solid var(--line); font-size: 16px; cursor: pointer; }
input { appearance: none; flex: none; position: relative; width: 42px; height: 24px; margin: 0; border: 2px solid var(--ink); border-radius: 12px; cursor: pointer; transition: background-color 160ms; }
input::before { content: ""; position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--ink); transition: transform 200ms var(--ease), background-color 160ms; }
input:checked { background: var(--ink); } input:checked::before { background: var(--surface); transform: translateX(18px); }
label span { transition: transform 260ms var(--ease), color 200ms; }
input:not(:checked) + span { transform: translateX(14px); color: var(--muted); text-decoration: line-through; }
.z .bt { width: 100%; margin-top: 10px; background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.n { margin: 8px 0 0; min-height: 22px; font-size: 15px; }
${BT}
${CALME}`,
          js(root) {
            const c = [...root.querySelectorAll('input')], b = root.querySelector('.bt'), n = root.querySelector('.n');
            const off = () => c.filter((x) => !x.checked).length;
            const dit = () => { const k = off(); b.textContent = k === 0 ? 'Tout garder' : k === c.length ? 'Tout annuler' : `Annuler ${k === 1 ? 'cette action' : `ces ${k} actions`}`; n.textContent = ''; };
            c.forEach((x) => x.addEventListener('change', dit));
            b.addEventListener('click', () => { const k = off(); n.textContent = k ? `${k} action${k > 1 ? 's' : ''} annulée${k > 1 ? 's' : ''}, ${c.length - k} gardée${c.length - k > 1 ? 's' : ''}` : 'Tout est gardé'; });
          },
        },
        {
          id: 'temps', name: 'Remonter le temps', idea: 'Un curseur sur les étapes : tu recules jusqu’au moment où c’était bon.',
          html: `<div class="z">
<div class="e"><p><small>Jeudi</small><b></b></p><p><small>Personnes</small><b></b></p><p><small>Réservation</small><b></b></p></div>
<input type="range" min="0" max="3" value="3" aria-label="Étape à laquelle revenir">
<p class="n" role="status"></p>
</div>`,
          css: `
.z { width: 100%; max-width: 360px; }
.e { display: grid; grid-template-columns: 1.6fr 1fr 1fr; border: 1.5px solid var(--ink); border-radius: var(--r); }
.e p { margin: 0; padding: 10px 12px; border-left: 1px solid var(--line); } .e p:first-child { border: 0; }
.e small { display: block; font-size: 13px; color: var(--muted); }
.e b { display: block; height: 42px; font-size: 16px; line-height: 21px; }
.e .change { animation: change 260ms var(--ease); }
input { appearance: none; width: 100%; height: 44px; margin: 10px 0 0; background: linear-gradient(var(--ink), var(--ink)) no-repeat 50% / 100% 2px, repeating-linear-gradient(90deg, var(--ink) 0 2px, transparent 2px calc((100% - 2px) / 3)) no-repeat 13px 50% / calc(100% - 26px) 14px; cursor: grab; }
input::-webkit-slider-thumb { appearance: none; width: 28px; height: 36px; border: 3px solid var(--surface); border-radius: 8px; background: var(--accent); }
input::-moz-range-thumb { box-sizing: border-box; width: 28px; height: 36px; border: 3px solid var(--surface); border-radius: 8px; background: var(--accent); }
.n { margin: 2px 0 0; font-size: 15px; }
@keyframes change { from { opacity: 0; transform: translateX(var(--sens)); } }
${CALME}`,
          js(root) {
            const etats = [['Temps libre', '2', '—', 'Avant ta demande'], ['Revue de projet', '2', '—', 'Après « mets la revue jeudi »'], ['Revue de projet', '4', '—', 'Après « pour quatre »'], ['Revue de projet', '4', '+ salle', 'Maintenant']];
            const r = root.querySelector('input'), b = root.querySelectorAll('b'), n = root.querySelector('.n');
            let avant = 3;
            const peint = () => {
              const e = etats[r.value];
              root.querySelector('.e').style.setProperty('--sens', r.value < avant ? '-14px' : '14px');
              b.forEach((x, i) => { if (x.textContent === e[i]) return; x.textContent = e[i]; x.className = ''; void x.offsetWidth; x.className = 'change'; });
              n.textContent = e[3]; r.setAttribute('aria-valuetext', e[3]); avant = +r.value;
            };
            r.addEventListener('input', peint);
            peint();
          },
        },
      ],
    },
    {
      id: 'trace', name: 'Trace d’un champ écrit', size: 'm',
      spec: 'Quand l’assistant remplit un champ, son fond se teinte puis s’efface en 1,4 s.',
      trigger: 'Rejouer, puis touche la trace',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Le champ se teinte, puis redevient comme les autres.',
          html: `<div class="z"><label>Sujet<input value="Revue de projet"></label><label class="c">Personnes<input value="4" inputmode="numeric"></label></div>`,
          css: `
.z { display: grid; gap: 14px; width: 100%; max-width: 320px; }
label { display: grid; gap: 5px; font-size: 14px; color: var(--muted); }
input { height: 46px; width: 100%; padding: 0 12px; border: 1.5px solid var(--muted); border-radius: var(--r); background: var(--surface); color: var(--ink); font-size: 16px; }
.c input { animation: teinte 1.4s 500ms both; }
@keyframes teinte { 0%, 20% { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); } }
${CALME}
@media (prefers-reduced-motion: reduce) { .c input:not(:focus-visible) { outline: 2px solid var(--accent); } }`,
        },
        {
          id: 'frappe', name: 'Écrit sous tes yeux', idea: 'Le texte s’écrit lettre à lettre, puis le curseur de l’assistant signe et s’en va.',
          html: `<div class="z"><label for="note">Note pour jeudi</label>
<div class="f"><input id="note" value="Sans visio pour Léa"><i aria-hidden="true"></i></div>
<p class="n">Écrit par l’assistant</p></div>`,
          css: `
.z { width: 100%; max-width: 330px; }
label { font-size: 14px; color: var(--muted); }
.f { position: relative; margin-top: 5px; }
input { width: 100%; height: 52px; padding: 0 12px; border: 0; border-bottom: 2px solid var(--ink); border-radius: 0; background: var(--sunken); font-size: 19px; }
.f i { position: absolute; top: 12px; left: 12px; width: 11px; height: 28px; background: var(--accent); opacity: 0; }
.ecrit i { opacity: 1; }
.n { margin: 8px 0 0; font-size: 14px; transition: opacity 260ms, transform 260ms var(--ease); }
.ecrit + .n { opacity: 0; transform: translateX(-12px); }
${CALME}`,
          js(root) {
            const f = root.querySelector('.f'), i = root.querySelector('input'), c = root.querySelector('i'), texte = i.value;
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
            const regle = document.createElement('canvas').getContext('2d');
            const s = getComputedStyle(i);
            regle.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
            let n = 0, t;
            const fin = () => { clearTimeout(t); f.classList.remove('ecrit'); };
            const tape = () => {
              i.value = texte.slice(0, n);
              c.style.transform = `translateX(${regle.measureText(i.value).width + 2}px)`;
              if (n++ < texte.length) t = setTimeout(tape, texte[n - 1] === ' ' ? 120 : 45); else t = setTimeout(fin, 350);
            };
            f.classList.add('ecrit');
            i.value = '';
            t = setTimeout(tape, 450);
            // Si la personne prend la main, l’assistant finit d’un coup et la laisse écrire.
            i.addEventListener('focus', () => { if (f.classList.contains('ecrit')) { i.value = texte; fin(); } });
            return () => clearTimeout(t);
          },
        },
        {
          id: 'coin', name: 'Coin plié', idea: 'Le coin du champ reste corné. Soulève-le : l’ancienne valeur est dessous.',
          html: `<div class="z"><label for="pers">Personnes</label>
<div class="f"><div class="v">Avant : 2 <button class="r">Remettre</button></div><div class="h"><input id="pers" value="4" inputmode="numeric"></div><button class="k" aria-label="Voir l’ancienne valeur" aria-expanded="false"></button></div>
<p class="sr" role="status"></p></div>`,
          css: `
.z { width: 100%; max-width: 300px; }
label { font-size: 14px; color: var(--muted); }
.f { --c: 22px; position: relative; height: 64px; margin-top: 5px; }
.v { position: absolute; inset: 0; display: flex; align-items: center; justify-content: flex-end; gap: 12px; padding: 0 58px 0 12px; border-radius: var(--r); background: var(--ink); color: var(--surface); font-size: 15px; visibility: hidden; }
.v button { height: 44px; padding: 0 4px; border: 0; background: none; font-weight: 700; text-decoration: underline 2px; text-underline-offset: 4px; cursor: pointer; }
.h, .k::before { transition: clip-path 420ms cubic-bezier(.6, 0, .2, 1); }
.h { position: absolute; inset: 0; background: var(--sunken); clip-path: polygon(0 0, calc(100% - var(--c)) 0, 100% var(--c), 100% 100%, 0 100%); animation: corne 420ms 600ms cubic-bezier(.3, 1.4, .5, 1) backwards; }
input { width: 60%; height: 100%; padding: 0 14px; border: 0; background: none; font-size: 26px; font-weight: 700; }
.k { position: absolute; top: 0; right: 0; width: 48px; height: 48px; padding: 0; border: 0; background: none; cursor: pointer; }
.k::before { content: ""; position: absolute; top: 0; right: 0; width: 22px; height: 22px; background: var(--accent); clip-path: polygon(0 0, 100% 100%, 0 100%); transition: width 420ms cubic-bezier(.6, 0, .2, 1), height 420ms cubic-bezier(.6, 0, .2, 1); animation: coin 420ms 600ms cubic-bezier(.3, 1.4, .5, 1) backwards; }
.f[data-o] .v { visibility: visible; }
.f[data-o] .h { clip-path: polygon(0 0, 22% 0, 32% 100%, 32% 100%, 0 100%); }
.f[data-o] .k::before { clip-path: polygon(20% 0, 100% 45%, 100% 55%, 20% 100%, 65% 50%); }
.f[data-lu] .k { display: none; } .f[data-lu] .h { clip-path: none; animation: none; }
@keyframes corne { from { clip-path: polygon(0 0, 100% 0, 100% 0, 100% 100%, 0 100%); } }
@keyframes coin { from { width: 0; height: 0; } }
${SR}
${CALME}`,
          js(root) {
            const f = root.querySelector('.f'), k = root.querySelector('.k'), i = root.querySelector('input');
            k.addEventListener('click', () => { const o = f.toggleAttribute('data-o'); k.setAttribute('aria-expanded', o); });
            root.querySelector('.r').addEventListener('click', () => { i.value = '2'; f.removeAttribute('data-o'); f.setAttribute('data-lu', ''); i.focus(); root.querySelector('[role=status]').textContent = '2 personnes, valeur remise'; });
            i.addEventListener('input', () => { f.removeAttribute('data-o'); f.setAttribute('data-lu', ''); });
          },
        },
        {
          id: 'ancienne', name: 'Valeur barrée', idea: 'L’ancienne valeur recule d’un pas, barrée, et reste à portée de doigt pour revenir.',
          html: `<div class="z"><span class="t">Jeudi matin</span>
<div class="f"><button class="a"><span class="sr">Remettre : </span><s>Temps libre</s></button><strong role="status">Revue de projet</strong></div></div>`,
          css: `
.z { width: 100%; max-width: 330px; }
.t { font-size: 14px; color: var(--muted); }
.f { display: grid; justify-items: start; padding-bottom: 8px; border-bottom: 2px solid var(--ink); }
.a { min-height: 44px; padding: 0; border: 0; background: none; font-size: 17px; color: var(--muted); cursor: pointer; transform-origin: 0 100%; }
.a s { text-decoration: line-through 2px; }
.a:hover { color: var(--ink); }
.f strong { font-size: 26px; line-height: 1.15; }
.a { animation: recule 420ms 600ms cubic-bezier(.6, 0, .2, 1) both; }
.a s { animation: barre 240ms 500ms both; }
.f strong { animation: monte 420ms 640ms cubic-bezier(.6, 0, .2, 1) both; }
@keyframes recule { from { transform: translateY(33px) scale(1.5); color: var(--ink); font-weight: 700; } }
@keyframes barre { from { text-decoration-color: transparent; } }
@keyframes monte { from { transform: translateY(36px); clip-path: inset(0 0 100% 0); } to { clip-path: inset(0 0 -20% 0); } }
${SR}
${CALME}`,
          js(root) {
            const f = root.querySelector('.f');
            root.querySelector('.a').addEventListener('click', () => {
              const s = f.querySelector('s'), n = f.querySelector('strong');
              [s.textContent, n.textContent] = [n.textContent, s.textContent];
              [f.querySelector('.a'), s, n].forEach((x) => { x.style.animation = 'none'; void x.offsetWidth; x.style.animation = ''; x.style.animationDelay = '0s'; });
            });
          },
        },
        {
          id: 'crayon', name: 'Trait de crayon', idea: 'Un trait à la main souligne ce qui a changé et reste jusqu’à ta prochaine visite.',
          html: `<div class="z"><p>Revue de projet pour <span class="c">quatre<svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 8C14 3 22 11 34 7S56 3 66 8 88 9 98 4M96 10C70 8 40 11 14 12"/></svg></span>, <span class="c d">jeudi<svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 6C20 10 34 3 50 7S80 10 97 5"/></svg></span> matin.</p></div>`,
          css: `
.z { width: 100%; max-width: 320px; }
p { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.6; }
.c { position: relative; display: inline-block; }
svg { position: absolute; left: -3%; bottom: -5px; width: 106%; height: 14px; overflow: visible; }
path { fill: none; stroke: var(--accent); stroke-width: 3.5; stroke-linecap: round; vector-effect: non-scaling-stroke; }
path { stroke-dasharray: 1; animation: trait 620ms 600ms cubic-bezier(.5, 0, .4, 1) both; }
.d path { animation-duration: 340ms; animation-delay: 1300ms; }
@keyframes trait { from { stroke-dashoffset: 1; opacity: 0; } 8% { opacity: 1; } to { stroke-dashoffset: 0; } }
${CALME}`,
        },
        {
          id: 'source', name: 'D’où ça vient', idea: 'Une ligne s’ouvre sous le champ et cite tes mots : on sait pourquoi c’est écrit.',
          html: `<div class="z"><label for="nb">Personnes</label><div class="f"><input id="nb" value="4" inputmode="numeric"><div class="o"><div>
<p>Tu as dit « …jeudi, <mark>pour quatre</mark> »</p></div></div></div></div>`,
          css: `
.z { width: 100%; max-width: 330px; }
label { font-size: 14px; color: var(--muted); }
.f { margin-top: 5px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.f:focus-within { outline: 3px solid var(--accent); outline-offset: 2px; }
input { display: block; width: 100%; height: 50px; padding: 0 14px; border: 0; background: var(--surface); font-size: 18px; font-weight: 600; outline: 0; }
.o { display: grid; grid-template-rows: 1fr; background: var(--sunken); animation: ouvre 420ms 600ms var(--ease) both; }
.o div { overflow: hidden; }
.o p { margin: 0; padding: 10px 14px; font-size: 14px; }
mark { padding: 1px 3px; background: linear-gradient(color-mix(in srgb, var(--accent) 32%, transparent) 0 0) no-repeat 0 / 100% 100%; color: var(--ink); font-weight: 600; animation: marque 420ms 1000ms var(--ease) both; }
@keyframes ouvre { from { grid-template-rows: 0fr; } }
@keyframes marque { from { background-size: 0 100%; } }
${CALME}`,
          js(root) {
            const p = root.querySelector('p');
            root.querySelector('input').addEventListener('input', () => { p.textContent = 'Modifié par toi'; });
          },
        },
        {
          id: 'rouleau', name: 'Compteur qui tourne', idea: 'Le nombre passe par 3 avant d’arriver à 4 : on voit le chemin, pas seulement le résultat.',
          html: `<div class="z"><button aria-label="Moins">−</button><div class="r"><span class="sr" role="status">4 personnes</span><div aria-hidden="true"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i></div></div><button aria-label="Plus">+</button><p>personnes, <b>2 de plus</b></p></div>`,
          css: `
.z { display: grid; grid-template-columns: 52px 84px 52px; justify-content: center; align-items: center; gap: 6px 10px; width: 100%; }
.z > button { width: 52px; height: 52px; padding: 0; border: 1.5px solid var(--ink); border-radius: 50%; background: none; font-size: 24px; cursor: pointer; }
.z > button:active { transform: scale(.92); }
.r { position: relative; height: 88px; border-radius: var(--r); background: var(--ink); color: var(--surface); overflow: hidden; }
.r div { transform: translateY(calc((var(--n, 4) - 1) * -88px)); transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1); animation: roule 900ms 500ms both; }
.r i { display: grid; place-items: center; height: 88px; font-style: normal; font-size: 60px; font-weight: 700; font-variant-numeric: tabular-nums; }
.z p { grid-column: 1 / -1; margin: 6px 0 0; text-align: center; font-size: 15px; }
@keyframes roule { 0% { transform: translateY(-88px); animation-timing-function: cubic-bezier(.3, 1.5, .5, 1); } 40%, 52% { transform: translateY(-176px); animation-timing-function: cubic-bezier(.3, 1.5, .5, 1); } 100% { transform: translateY(-264px); } }
${SR}
${CALME}`,
          js(root) {
            const r = root.querySelector('.r div'), b = root.querySelectorAll('button'), d = root.querySelector('b');
            let n = 4;
            b.forEach((x, i) => x.addEventListener('click', () => {
              n = Math.min(6, Math.max(1, n + (i ? 1 : -1)));
              r.style.animation = 'none';
              void r.offsetWidth;
              r.style.setProperty('--n', n);
              root.querySelector('[role=status]').textContent = `${n} personnes`;
              d.textContent = n === 2 ? 'comme avant' : `${Math.abs(n - 2)} de ${n > 2 ? 'plus' : 'moins'}`;
            }));
          },
        },
        {
          id: 'relire', name: 'À relire', idea: 'Le contour se dessine en pointillé et ne se ferme que quand tu as validé.',
          html: `<div class="z"><label for="pl">Sujet de jeudi</label><div class="f"><input id="pl" value="Revue de projet"><svg aria-hidden="true"><rect x="1.5" y="1.5" rx="5"/><rect x="1.5" y="1.5" rx="5" pathLength="1"/></svg><button aria-label="Valider">✓</button></div><p role="status">Proposé par l’assistant</p></div>`,
          css: `
.z { width: 100%; max-width: 330px; }
label { font-size: 14px; color: var(--muted); }
.f { position: relative; display: flex; align-items: center; height: 56px; margin-top: 5px; padding-right: 6px; }
input { flex: 1; min-width: 0; height: 100%; padding: 0 14px; border: 0; border-radius: var(--r); background: none; font-size: 17px; }
.f button { position: relative; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: var(--accent); color: var(--accent-ink); font-size: 19px; font-weight: 700; cursor: pointer; transition: scale 260ms var(--ease), opacity 200ms, visibility 260ms; animation: point 300ms 1300ms cubic-bezier(.3, 1.7, .5, 1) backwards; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
rect { width: calc(100% - 3px); height: calc(100% - 3px); fill: none; stroke: var(--ink); stroke-width: 2; }
rect:first-child { stroke-dasharray: 6 5; animation: tour 800ms 500ms linear both; }
rect:last-child { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset 620ms cubic-bezier(.6, 0, .2, 1); }
.ok rect:last-child { stroke-dashoffset: 0; opacity: 1; }
.ok button { scale: 0; opacity: 0; visibility: hidden; }
p { margin: 8px 0 0; font-size: 14px; }
@keyframes tour { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes point { from { scale: 0; } }
${CALME}`,
          js(root) {
            const f = root.querySelector('.f'), i = root.querySelector('input'), p = root.querySelector('p');
            const ok = (t) => { f.classList.add('ok'); p.textContent = t; };
            root.querySelector('button').addEventListener('click', () => { ok('Validé'); i.focus({ preventScroll: true }); });
            i.addEventListener('input', () => ok('Modifié par toi'));
          },
        },
      ],
    },
    {
      id: 'designe', name: 'Élément désigné', size: 'm',
      spec: 'Un halo de 10 px se resserre autour de l’élément en 1,2 s. Pour une commande vocale : un contour passe de 14 à 4 px en 900 ms.',
      trigger: 'touche une autre ligne, l’assistant la montre',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un halo se resserre sur la ligne, puis disparaît.',
          html: LISTE,
          css: `
${LISTE_CSS}
.o[aria-current] { animation: halo 1.2s var(--ease) both; }
@keyframes halo { 0% { box-shadow: 0 0 0 10px color-mix(in srgb, var(--accent) 45%, transparent); } 70% { box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 45%, transparent); } 100% { box-shadow: 0 0 0 0 transparent; } }
${CALME}
@media (prefers-reduced-motion: reduce) { .o[aria-current]:not(:focus-visible) { outline: 2px solid var(--accent); } }`,
          js: montre,
        },
        {
          id: 'voix', name: 'Cible vocale', idea: 'Une onde court sous la ligne nommée, comme une voix, puis se tend en un trait qui reste.',
          html: LISTE.replace('</div>', `<svg class="k" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10q6-13 12 0${'t12 0'.repeat(24)}"/></svg></div>`),
          css: `
${LISTE_CSS}
.o[aria-current] { font-weight: 700; }
.k { position: absolute; top: calc(var(--y, 0px) + var(--h, 48px) - 11px); left: 0; width: 100%; height: 20px; overflow: visible; pointer-events: none; visibility: hidden; }
.k path { fill: none; stroke: var(--accent); stroke-width: 4; vector-effect: non-scaling-stroke; transform-origin: 0 10px; transform: scaleY(.001); }
.vu .k { visibility: visible; animation: court 380ms cubic-bezier(.3, 0, .4, 1) both; }
.vu .k path { animation: vibre 900ms linear both; }
@keyframes court { from { clip-path: inset(-10px 100% -10px 0); } to { clip-path: inset(-10px 0 -10px 0); } }
@keyframes vibre { 0%, 30% { transform: none; } 42% { transform: scaleY(-.85); } 54% { transform: scaleY(.65); } 66% { transform: scaleY(-.42); } 78% { transform: scaleY(.22); } 90% { transform: scaleY(-.08); } 100% { transform: scaleY(.001); } }
${CALME}`,
          js: montre,
        },
        {
          id: 'recule', name: 'Les autres reculent', idea: 'La ligne ne bouge pas : ce sont les autres qui s’effacent pour elle.',
          html: LISTE,
          css: `
${LISTE_CSS}
.o { transition: transform 420ms cubic-bezier(.6, 0, .2, 1), color 420ms, background-color 420ms, border-color 420ms; }
.vu .o:not([aria-current]) { transform: scale(.92); color: var(--muted); }
.vu .o[aria-current] { background: var(--sunken); border-color: transparent; border-radius: var(--r); font-weight: 700; }
${CALME}`,
          js: montre,
        },
        {
          id: 'crochets', name: 'Viseur', idea: 'Quatre coins se verrouillent sur la ligne en deux temps, net comme un appareil photo.',
          html: LISTE.replace('</div>', '<i class="k" aria-hidden="true"></i></div>'),
          css: `
${LISTE_CSS}
.z { padding: 8px 10px; }
.k { position: absolute; top: calc(var(--y, 0px) - 2px); left: 2px; right: 2px; height: calc(var(--h, 48px) + 4px); opacity: 0; pointer-events: none; --l: linear-gradient(var(--ink), var(--ink)); background: var(--l) 0 0 / 16px 3px, var(--l) 0 0 / 3px 16px, var(--l) 100% 0 / 16px 3px, var(--l) 100% 0 / 3px 16px, var(--l) 0 100% / 16px 3px, var(--l) 0 100% / 3px 16px, var(--l) 100% 100% / 16px 3px, var(--l) 100% 100% / 3px 16px; background-repeat: no-repeat; }
.vu .k { opacity: 1; animation: vise 460ms both; }
.o[aria-current] { font-weight: 700; }
@keyframes vise { 0% { opacity: 0; inset-inline: -22px; scale: 1 1.9; animation-timing-function: cubic-bezier(.2, 0, .1, 1); } 40%, 60% { opacity: 1; inset-inline: -6px; scale: 1 1.3; animation-timing-function: cubic-bezier(.2, 0, .1, 1); } 100% { scale: 1; } }
${CALME}`,
          js: montre,
        },
        {
          id: 'fleche', name: 'Flèche de marge', idea: 'Une flèche glisse dans la marge, tape deux fois à la bonne hauteur et y reste.',
          html: LISTE.replace('</div>', '<svg class="k" viewBox="0 0 34 24" aria-hidden="true"><path d="M2 12H30M20 3l11 9-11 9"/></svg></div>'),
          css: `
${LISTE_CSS}
.z { padding-left: 52px; }
.k { position: absolute; top: calc(var(--y, 0px) + var(--h, 48px) / 2 - 12px); left: 6px; width: 34px; height: 24px; opacity: 0; transition: top 380ms cubic-bezier(.6, 0, .2, 1); }
.k path { fill: none; stroke: var(--ink); stroke-width: 3.5; stroke-linejoin: round; stroke-linecap: round; }
.vu .k { opacity: 1; }
.vu .k path { animation: tape 760ms 240ms both; }
.o { transition: padding 300ms 300ms var(--ease); }
.o[aria-current] { font-weight: 700; padding-left: 16px; }
@keyframes tape { 0% { opacity: 0; transform: translateX(-30px); } 30% { opacity: 1; transform: translateX(6px); } 50% { transform: translateX(-7px); } 70% { transform: translateX(5px); } 100% { transform: none; } }
${CALME}`,
          js: montre,
        },
        {
          id: 'feutre', name: 'Feutre', idea: 'Un coup de feutre sur le mot, comme sur une liste en papier.',
          html: LISTE,
          css: `
${LISTE_CSS}
.o span { padding: 3px 9px 4px; margin-left: -9px; background: linear-gradient(color-mix(in srgb, var(--accent) 38%, transparent) 0 0) no-repeat 0 / 0 100%; clip-path: polygon(1% 14%, 98% 0, 100% 82%, 3% 100%); }
.o[aria-current] span { background-size: 100% 100%; animation: feutre 360ms cubic-bezier(.5, 0, .2, 1) both; font-weight: 600; }
@keyframes feutre { from { background-size: 0 100%; } }
${CALME}`,
          js: montre,
        },
        {
          id: 'curseur', name: 'Curseur de l’assistant', idea: 'Un second curseur, à son nom, traverse la liste et clique : on suit sa main.',
          html: LISTE.replace('</div>', '<i class="k" aria-hidden="true"><svg viewBox="0 0 22 24"><path d="M2 2l18 8-8 3-4 9z"/></svg><b>Assistant</b></i></div>'),
          css: `
${LISTE_CSS}
.k { position: absolute; top: calc(var(--y, 130px) + var(--h, 48px) / 2); left: 44%; z-index: 2; display: flex; font-style: normal; opacity: 0; pointer-events: none; transition: top 620ms cubic-bezier(.5, 0, .15, 1), opacity 200ms; }
.k svg { width: 22px; height: 24px; } .k path { fill: var(--ink); stroke: var(--surface); stroke-width: 1.5; }
.k b { margin: 17px 0 0 -2px; padding: 2px 8px; border-radius: 4px; background: var(--ink); color: var(--surface); font-size: 13px; font-weight: 600; }
.vu .k { opacity: 1; animation: arrive 700ms cubic-bezier(.5, 0, .15, 1) backwards; }
.vu .k svg { animation: clic 260ms 620ms both; }
.o[aria-current] { border-radius: var(--r); background: color-mix(in srgb, var(--accent) 20%, transparent); font-weight: 600; animation: touche 260ms 700ms both; }
@keyframes arrive { from { transform: translate(120px, -40px); } }
@keyframes clic { 50% { transform: scale(.72); } }
@keyframes touche { from { background: transparent; font-weight: 400; } }
${CALME}`,
          js: montre,
        },
        {
          id: 'tire', name: 'Fiche tirée', idea: 'La ligne sort du rang comme une fiche d’un classeur et dit pourquoi on la montre.',
          html: `<div class="z">
<button class="o"><span>Badges</span><i>40</i><em>Pour la revue de jeudi</em></button>
<button class="o"><span>Toner</span><i>1</i><em>Il n’en reste plus</em></button>
<button class="o"><span>Cahiers</span><i>5</i><em>À commander avant jeudi</em></button>
<button class="o"><span>Marqueurs</span><i>4</i><em>Pour la formation de samedi</em></button>
</div>`,
          css: `
.z { position: relative; width: 100%; max-width: 320px; padding-right: 26px; }
.o { position: relative; display: grid; grid-template: 44px 0fr / 1fr auto; align-items: center; width: 100%; margin-top: -1.5px; padding: 0 14px; border: 1.5px solid var(--muted); background: var(--surface); font-size: 16px; text-align: left; cursor: pointer; transition: transform 380ms cubic-bezier(.3, 1.4, .5, 1), grid-template-rows 320ms var(--ease), background-color 200ms, color 200ms; }
.o i { font-style: normal; font-size: 14px; }
.o em { grid-column: 1 / -1; align-self: start; height: 100%; min-height: 0; overflow: hidden; font-style: normal; font-size: 14px; line-height: 20px; }
.o[aria-current] { z-index: 1; grid-template-rows: 40px 30px; transform: translateX(24px); background: var(--ink); color: var(--surface); }
.o[aria-current] span { font-weight: 700; }
${CALME}`,
          js: montre,
        },
        {
          id: 'loupe', name: 'Loupe', idea: 'La ligne grossit et ses voisines un peu : la liste gonfle autour de ce qui compte.',
          html: LISTE,
          css: `
${LISTE_CSS}
.z { height: 216px; display: flex; flex-direction: column; justify-content: center; }
.o { transition: height 420ms cubic-bezier(.3, 1.35, .5, 1), font-size 420ms cubic-bezier(.3, 1.35, .5, 1), color 300ms; }
.vu .o { height: 44px; font-size: 14px; color: var(--muted); }
.vu .o:has(+ [aria-current]), .vu [aria-current] + .o { height: 46px; font-size: 17px; }
.vu .o[aria-current] { height: 76px; font-size: 30px; font-weight: 700; color: var(--ink); }
${CALME}`,
          js: montre,
        },
      ],
    },
    {
      id: 'cartes-arrivee', name: 'Propositions : arrivée', size: 'm',
      spec: 'La carte monte de 14 px en s’étirant depuis le haut (280 ms), ses lignes suivent en cascade (40 à 160 ms), le numéro passe de 160 à 100 %, le surligneur se trace en 280 ms.',
      trigger: 'Rejouer, puis touche une proposition',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Trois cartes empilées qui montent, ligne après ligne.',
          html: `<div class="z">
<button class="o"><b>1</b><strong>Revue de projet</strong><span><mark>Tout le monde est libre</mark></span><span>35 min, pour 4</span></button>
<button class="o"><b>2</b><strong>Démo du produit</strong><span>Il manque une salle</span><span>15 min, pour 4</span></button>
<button class="o"><b>3</b><strong>Tri des idées</strong><span>Deux choses à réserver</span><span>20 min, pour 4</span></button>
</div>`,
          css: `
.z { display: grid; gap: 10px; width: 100%; max-width: 330px; }
.o { display: grid; grid-template-columns: 34px 1fr; padding: 12px 14px; border: 1.5px solid var(--muted); border-radius: var(--r); background: var(--surface); font-size: 15px; text-align: left; cursor: pointer; transform-origin: 50% 0; animation: entre 280ms 400ms var(--ease) both; }
.o + .o { animation-delay: 470ms; } .o + .o + .o { animation-delay: 540ms; }
.o b { grid-row: 1 / 4; font-size: 22px; line-height: 1; animation: numero 280ms 440ms var(--ease) both; }
.o strong { font-size: 17px; line-height: 1.25; }
.o strong, .o span { animation: ligne 280ms 470ms var(--ease) both; }
.o span { animation-delay: 500ms; } .o span + span { animation-delay: 530ms; }
mark { padding: 0 3px; margin-left: -3px; background: linear-gradient(color-mix(in srgb, var(--accent) 30%, transparent) 0 0) no-repeat 0 / 100% 100%; color: var(--ink); animation: trace 280ms 700ms var(--ease) both; }
.o[aria-pressed=true] { border-color: var(--ink); box-shadow: 0 0 0 1.5px var(--ink); }
@keyframes entre { from { opacity: 0; transform: translateY(14px) scaleY(.94); } }
@keyframes ligne { from { opacity: 0; transform: translateY(6px); } }
@keyframes numero { from { opacity: 0; transform: scale(1.6); } }
@keyframes trace { from { background-size: 0 100%; } }
${CALME}`,
          js: prend,
        },
        {
          id: 'main', name: 'Main de cartes', idea: 'Distribuées en éventail depuis le bas : trois choix d’un seul coup d’œil. Touche pour sortir une carte.',
          html: `<div class="z">
<button class="o"><b>35<small>min</small></b><strong>Revue de projet</strong></button>
<button class="o"><b>15<small>min</small></b><strong>Démo du produit</strong></button>
<button class="o"><b>20<small>min</small></b><strong>Tri des idées</strong></button>
</div>`,
          css: `
.z { display: flex; justify-content: center; width: 100%; height: 216px; padding-top: 28px; }
.o { --a: -11deg; --d: 12px; flex: none; display: flex; flex-direction: column; justify-content: space-between; width: 106px; height: 168px; margin: 0 -4px; padding: 12px; border: 1.5px solid var(--ink); border-radius: 10px; background: var(--surface); text-align: left; cursor: pointer; transform: translateY(var(--d)) rotate(var(--a)); transition: transform 260ms cubic-bezier(.3, 1.5, .5, 1), background-color 160ms, color 160ms; animation: donne 420ms 400ms cubic-bezier(.2, .9, .3, 1) backwards; }
.o:nth-child(2) { --a: 0deg; --d: 0px; animation-delay: 540ms; } .o:nth-child(3) { --a: 11deg; --d: 12px; animation-delay: 680ms; }
.o b { font-size: 34px; line-height: 1; } .o small { margin-left: 3px; font-size: 14px; font-weight: 500; }
.o strong { font-size: 16px; line-height: 1.2; }
@media (hover: hover) { .o:hover { transform: translateY(calc(var(--d) - 10px)) rotate(var(--a)); } }
.o[aria-pressed=true] { z-index: 1; transform: translateY(-22px); background: var(--ink); color: var(--surface); }
@keyframes donne { from { opacity: 0; transform: translate(60px, 220px) rotate(70deg); } 40% { opacity: 1; } }
${CALME}`,
          js: prend,
        },
        {
          id: 'carte', name: 'Ordre du jour', idea: 'Une seule feuille, des pointillés jusqu’à la durée : se lit comme un sommaire.',
          html: `<div class="z"><h4>Pour jeudi</h4>
<button class="o"><strong>Revue de projet</strong><i></i><span>35 min</span></button>
<button class="o"><strong>Démo du produit</strong><i></i><span>15 min</span></button>
<button class="o"><strong>Tri des idées</strong><i></i><span>20 min</span></button>
</div>`,
          css: `
.z { width: 100%; max-width: 340px; padding: 18px 20px 14px; border: 1.5px solid var(--ink); outline: 1.5px solid var(--ink); outline-offset: -6px; }
h4 { margin: 0 0 6px; font-size: 22px; text-align: center; }
.o { display: flex; align-items: baseline; gap: 6px; width: 100%; padding: 12px 0; border: 0; background: none; text-align: left; cursor: pointer; }
.o strong { font-weight: 500; } .o span { font-variant-numeric: tabular-nums; }
.o i { flex: 1; height: 3px; background: radial-gradient(circle, var(--ink) 1px, transparent 1.3px) 0 0 / 7px 3px; animation: points 520ms 500ms cubic-bezier(.4, 0, .2, 1) both; }
.o span { animation: vu 160ms 960ms both; }
.o:nth-of-type(2) i { animation-delay: 700ms; } .o:nth-of-type(2) span { animation-delay: 1160ms; }
.o:nth-of-type(3) i { animation-delay: 900ms; } .o:nth-of-type(3) span { animation-delay: 1360ms; }
.o:hover strong { text-decoration: underline; text-underline-offset: 4px; }
.o[aria-pressed=true] strong, .o[aria-pressed=true] span { font-weight: 700; } .o[aria-pressed=true] strong::before { content: "✓ "; }
@keyframes points { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes vu { from { opacity: 0; } }
${CALME}`,
          js: prend,
        },
        {
          id: 'echelle', name: 'À l’échelle du temps', idea: 'La longueur, c’est la durée : le plus rapide saute aux yeux sans lire.',
          html: `<div class="z">
<button class="o" style="--t:15"><strong>Démo du produit</strong><span><b>15</b></span></button>
<button class="o" style="--t:20"><strong>Tri des idées</strong><span><b>20</b></span></button>
<button class="o" style="--t:35"><strong>Revue de projet</strong><span><b>35 min</b></span></button>
</div>`,
          css: `
.z { display: grid; gap: 4px; width: 100%; max-width: 350px; }
.o { display: grid; gap: 4px; width: 100%; padding: 6px 0; border: 0; background: none; text-align: left; cursor: pointer; }
.o strong { font-size: 16px; }
.o span { display: flex; justify-content: flex-end; align-items: center; width: calc(var(--t) / 35 * 100%); height: 32px; padding-right: 10px; border-radius: 0 var(--r) var(--r) 0; background: color-mix(in srgb, var(--ink) 14%, var(--surface)); font-variant-numeric: tabular-nums; transition: background-color 160ms, color 160ms; animation: pousse calc(var(--t) * 30ms) 400ms linear both; }
.o b { animation: vu 120ms calc(400ms + var(--t) * 30ms) both; }
.o:hover span { background: color-mix(in srgb, var(--ink) 24%, var(--surface)); }
.o[aria-pressed=true] span { background: var(--accent); color: var(--accent-ink); }
@keyframes pousse { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes vu { from { opacity: 0; } }
${CALME}`,
          js: prend,
        },
        {
          id: 'mots', name: 'Trois grands mots', idea: 'Rien que les noms, énormes. Le détail s’ouvre sous celui qu’on touche.',
          html: `<div class="z">
<button class="o"><strong>Revue</strong><span><em>De projet, 35 min, tout le monde est libre</em></span></button>
<button class="o"><strong>Démo</strong><span><em>Du produit, 15 min, salle à réserver</em></span></button>
<button class="o"><strong>Tri des idées</strong><span><em>20 min, avec les points de mardi</em></span></button>
</div>`,
          css: `
.z { width: 100%; max-width: 340px; min-height: 216px; }
.o { display: block; width: 100%; padding: 4px 0; border: 0; background: none; text-align: left; cursor: pointer; }
.o strong { display: block; overflow: hidden; font-size: 44px; line-height: 1.12; letter-spacing: -.03em; color: var(--ink); transition: color 200ms; animation: leve 520ms 400ms var(--ease) both; }
.o:nth-child(2) strong { animation-delay: 500ms; } .o:nth-child(3) strong { animation-delay: 600ms; }
.o span { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 260ms var(--ease); }
.o em { overflow: hidden; font-style: normal; font-size: 15px; }
.o[aria-pressed=true] span { grid-template-rows: 1fr; }
.z:has([aria-pressed=true]) .o:not([aria-pressed=true]) strong { color: var(--muted); }
@keyframes leve { from { clip-path: inset(0 0 100% 0); transform: translateY(46px); } to { clip-path: inset(0 0 -10% 0); } }
${CALME}`,
          js: prend,
        },
        {
          id: 'tableau', name: 'Côte à côte', idea: 'Un petit tableau : pour chaque critère, la meilleure case est pleine. On compare au lieu de lire.',
          html: `<div class="z">
<span></span><button class="o">Revue</button><button class="o">Démo</button><button class="o">Tri</button>
<b>Durée</b><i>35</i><i class="m">15 min</i><i>20</i>
<b>À réserver</b><i class="m">rien</i><i>1</i><i>2</i>
<b>Dernière fois</b><i>8 j</i><i>3 j</i><i class="m">1 mois</i>
</div>`,
          css: `
.z { display: grid; grid-template-columns: auto repeat(3, 1fr); width: 100%; max-width: 370px; font-size: 14px; }
.z > * { display: grid; place-items: center; min-height: 44px; padding: 0 4px; border-bottom: 1px solid var(--line); }
.z > b { place-items: center start; padding: 0 8px 0 0; font-weight: 500; }
.z i { font-style: normal; font-variant-numeric: tabular-nums; }
.o { border: 0; border-bottom: 2px solid var(--ink); background: none; font-size: 15px; font-weight: 700; cursor: pointer; }
.z > .o { border-bottom: 2px solid var(--ink); }
.o:hover { background: var(--sunken); }
.o[aria-pressed=true] { background: var(--ink); color: var(--surface); }
.m { position: relative; z-index: 0; color: var(--accent-ink); font-weight: 700; animation: devient 200ms 900ms both; }
.m::before { content: ""; position: absolute; z-index: -1; inset: 4px; border-radius: var(--r); background: var(--accent); animation: gagne 300ms 900ms cubic-bezier(.3, 1.6, .5, 1) both; }
.z > .m:nth-of-type(5), .z > .m:nth-of-type(5)::before { animation-delay: 1150ms; }
.z > i:last-child, .z > i:last-child::before { animation-delay: 1400ms; }
@keyframes gagne { from { transform: scale(0); } }
@keyframes devient { from { color: var(--ink); font-weight: 400; } }
${CALME}`,
          js: prend,
        },
        {
          id: 'file', name: 'File qui défile', idea: 'Une proposition à la fois, la suivante dépasse : on fait glisser du pouce.',
          html: `<div class="z" tabindex="0" role="group" aria-label="Trois propositions, à faire défiler">
<button class="o"><b>1 / 3</b><strong>Revue de projet</strong><span>35 min, tout le monde est libre</span></button>
<button class="o"><b>2 / 3</b><strong>Démo du produit</strong><span>15 min, salle à réserver</span></button>
<button class="o"><b>3 / 3</b><strong>Tri des idées</strong><span>20 min, avec les points restants</span></button>
</div>`,
          css: `
.z { display: flex; gap: 10px; width: 100%; padding: 4px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: thin; }
.o { flex: 0 0 78%; scroll-snap-align: center; display: grid; align-content: space-between; height: 176px; padding: 16px; border: 0; border-radius: calc(var(--r) + 6px); background: var(--sunken); text-align: left; cursor: pointer; transition: background-color 200ms, color 200ms; animation: file 900ms 400ms cubic-bezier(.16, 1, .3, 1) both; }
.o:nth-child(2) { animation-duration: 1050ms; } .o:nth-child(3) { animation-duration: 1200ms; }
.o b { font-size: 14px; font-weight: 500; font-variant-numeric: tabular-nums; }
.o strong { font-size: 27px; line-height: 1.1; letter-spacing: -.01em; } .o span { font-size: 15px; }
.o:focus-visible { outline-offset: -4px; }
.o[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
@keyframes file { from { transform: translateX(420px); } }
${CALME}`,
          js: prend,
        },
        {
          id: 'volets', name: 'Trois portes', idea: 'Trois battants s’ouvrent de gauche à droite, avec la durée en très grand.',
          html: `<div class="z">
<button class="o"><b>35</b><small>min</small><strong>Revue de projet</strong></button>
<button class="o"><b>15</b><small>min</small><strong>Démo du produit</strong></button>
<button class="o"><b>20</b><small>min</small><strong>Tri des idées</strong></button>
</div>`,
          css: `
.z { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; width: 100%; max-width: 380px; perspective: 700px; }
.o { display: grid; grid-template-rows: auto auto 1fr; justify-items: start; height: 190px; padding: 12px 10px; border: 0; background: var(--ink); color: var(--surface); text-align: left; cursor: pointer; transform-origin: 0 50%; transition: background-color 200ms, color 200ms; animation: battant 620ms 400ms cubic-bezier(.3, 1.2, .5, 1) both; }
.o:nth-child(2) { animation-delay: 560ms; } .o:nth-child(3) { animation-delay: 720ms; }
.o b { font-size: 46px; line-height: 1; letter-spacing: -.03em; } .o small { font-size: 14px; }
.o strong { align-self: end; font-size: 15px; line-height: 1.2; overflow-wrap: anywhere; }
.o:hover { background: color-mix(in srgb, var(--ink) 84%, var(--surface)); }
.o[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
@keyframes battant { from { opacity: 0; transform: rotateY(-92deg); } 15% { opacity: 1; } }
${CALME}`,
          js: prend,
        },
      ],
    },
    {
      id: 'cartes-lecture', name: 'Propositions : lecture', size: 'm',
      spec: 'La carte que l’assistant lit à voix haute se soulève de 2 px sur une ombre pleine, en 200 ms.',
      trigger: 'Rejouer (il lit les trois), ou touche une carte',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'La carte lue se soulève sur une ombre pleine.',
          html: TROIS,
          css: `
.z { display: grid; gap: 10px; width: 100%; max-width: 330px; }
.o { display: grid; padding: 10px 14px; border: 1.5px solid var(--muted); border-radius: var(--r); background: var(--surface); text-align: left; cursor: pointer; transition: transform 200ms var(--ease), box-shadow 200ms var(--ease), border-color 200ms; }
.o span { font-size: 15px; color: var(--muted); }
.o[aria-current] { transform: translateY(-2px); box-shadow: 0 3px 0 var(--ink); border-color: var(--ink); }
${CALME}`,
          js: lit,
        },
        {
          id: 'karaoke', name: 'Karaoké', idea: 'Les mots se remplissent au rythme de la voix : on sait où elle en est.',
          html: TROIS,
          css: `
.z { display: grid; width: 100%; max-width: 330px; }
.o { padding: 10px 0; border: 0; background: none; font-size: 20px; line-height: 1.3; text-align: left; cursor: pointer; }
.o strong, .o span { background: linear-gradient(90deg, var(--ink) 50%, var(--muted) 0) no-repeat 100% 0 / 200% 100%; background-clip: text; -webkit-background-clip: text; color: transparent; }
.o strong::after { content: ","; }
.o[data-lu] strong, .o[data-lu] span { background-position: 0 0; }
.o[aria-current] strong { background-position: 0 0; animation: chante 700ms linear both; }
.o[aria-current] span { background-position: 0 0; animation: chante 800ms 720ms linear both; }
@keyframes chante { from { background-position: 100% 0; } }
${CALME}`,
          js: lit,
        },
        {
          id: 'plan', name: 'Premier plan', idea: 'La carte lue prend toute la place ; les autres se replient en une ligne.',
          html: TROIS,
          css: `
.z { display: flex; flex-direction: column; gap: 4px; width: 100%; max-width: 330px; height: 230px; }
.o { flex: 1 1 0; min-height: 44px; display: grid; align-content: center; padding: 0 16px; border: 0; border-radius: var(--r); background: var(--sunken); text-align: left; overflow: hidden; cursor: pointer; transition: flex-grow 460ms cubic-bezier(.6, 0, .15, 1), background-color 300ms, color 300ms; }
.o strong { font-size: 16px; font-weight: 500; transform-origin: 0 50%; transition: scale 460ms cubic-bezier(.6, 0, .15, 1); }
.o span { height: 0; font-size: 16px; opacity: 0; transition: opacity 200ms; }
.o[aria-current] { flex-grow: 14; background: var(--ink); color: var(--surface); }
.o[aria-current] strong { font-weight: 700; scale: 1.55; }
.o[aria-current] span { height: auto; margin-top: 10px; opacity: 1; transition: opacity 260ms 260ms; }
${CALME}`,
          js: lit,
        },
        {
          id: 'elastique', name: 'Barre élastique', idea: 'Une seule barre court le long de la liste, s’étire et rattrape la carte suivante.',
          html: TROIS.replace('</div>', '<i class="k" aria-hidden="true"></i></div>'),
          css: `
.z { position: relative; display: grid; width: 100%; max-width: 320px; padding-left: 28px; }
.o { display: grid; align-content: center; height: 66px; padding: 0; border: 0; background: none; text-align: left; cursor: pointer; }
.o strong { font-size: 18px; } .o span { font-size: 15px; color: var(--muted); }
.k { position: absolute; left: 0; width: 8px; border-radius: 4px; background: var(--accent); top: calc(var(--y, 0px) + 8px); bottom: calc(100% - var(--y, 0px) - var(--h, 66px) + 8px); transition: top 520ms cubic-bezier(.7, 0, .2, 1), bottom 220ms cubic-bezier(.2, 0, .1, 1); }
.haut .k { transition: top 220ms cubic-bezier(.2, 0, .1, 1), bottom 520ms cubic-bezier(.7, 0, .2, 1); }
${CALME}`,
          js: lit,
        },
        {
          id: 'prompteur', name: 'Prompteur', idea: 'Le texte défile et la carte lue passe toujours au même endroit : l’œil ne bouge pas.',
          html: `<div class="z"><div class="f">
<button class="o"><strong>Revue de projet</strong><span>35 min, tout le monde est libre</span></button>
<button class="o"><strong>Démo du produit</strong><span>15 min, salle à réserver</span></button>
<button class="o"><strong>Tri des idées</strong><span>20 min, avec les points restants</span></button>
</div></div>`,
          css: `
.z { position: relative; width: 100%; max-width: 350px; height: 226px; border-block: 1.5px solid var(--ink); overflow: hidden; }
.f { position: absolute; inset: 68px 0 auto; transform: translateY(calc(var(--i, 0) * -88px)); transition: transform 620ms cubic-bezier(.65, 0, .2, 1); }
.o { display: grid; align-content: center; justify-items: center; width: 100%; height: 88px; padding: 0; border: 0; background: none; color: var(--muted); cursor: pointer; transition: color 400ms, scale 620ms cubic-bezier(.65, 0, .2, 1); scale: .72; }
.o:focus-visible { outline-offset: -4px; }
.o strong { font-size: 27px; line-height: 1.15; letter-spacing: -.01em; } .o span { font-size: 18px; }
.o[aria-current] { color: var(--ink); scale: 1; } .o[aria-current] span { font-size: 15px; }
${CALME}`,
          js: lit,
        },
        {
          id: 'onde', name: 'Trait qui parle', idea: 'Le filet sous la carte se met à onduler comme une voix, puis redevient droit.',
          html: `<div class="z">
<button class="o"><strong>Revue de projet</strong><span>35 min</span><svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path/></svg></button>
<button class="o"><strong>Démo du produit</strong><span>15 min</span><svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path/></svg></button>
<button class="o"><strong>Tri des idées</strong><span>20 min</span><svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path/></svg></button>
</div>`,
          css: `
.z { display: grid; width: 100%; max-width: 330px; }
.o { display: grid; grid-template-columns: 1fr auto; align-items: end; padding: 12px 0 0; border: 0; background: none; text-align: left; cursor: pointer; }
.o strong { font-size: 18px; font-weight: 500; } .o span { font-size: 15px; }
.o[aria-current] strong { font-weight: 700; }
svg { grid-column: 1 / -1; width: 100%; height: 18px; }
path { fill: none; stroke: var(--ink); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
.o[aria-current] path { stroke-width: 3; stroke: var(--accent); }`,
          js(root) {
            const o = [...root.querySelectorAll('.o')], lignes = root.querySelectorAll('path'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const force = [0, 0, 0];
            let lu = -1, image, t, fin = 0;
            const dessine = (ms) => {
              let bouge = false;
              force.forEach((f, i) => {
                const but = i === lu && ms < fin ? 1 : 0;
                force[i] += (but - f) * 0.12;
                if (force[i] > 0.01 || but) bouge = true; else force[i] = 0;
                let d = 'M0 7';
                for (let x = 6; x <= 300; x += 6) d += `L${x} ${(7 + Math.sin(x / 9 - ms / 70) * Math.sin(x / 37 + ms / 260) * Math.sin((x / 300) * Math.PI) * 7 * force[i]).toFixed(1)}`;
                lignes[i].setAttribute('d', d);
              });
              image = bouge ? requestAnimationFrame(dessine) : 0;
            };
            const va = (i, seul) => {
              clearTimeout(t);
              lu = i;
              fin = performance.now() + 1500;
              o.forEach((x, k) => { if (k === i) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
              if (calme) return;
              if (!image) image = requestAnimationFrame(dessine);
              if (!seul && i < 2) t = setTimeout(() => va(i + 1), 1700);
            };
            lignes.forEach((p) => p.setAttribute('d', 'M0 7H300'));
            o.forEach((x, i) => x.addEventListener('click', () => va(i, true)));
            t = setTimeout(() => va(0), calme ? 0 : 500);
            return () => { clearTimeout(t); cancelAnimationFrame(image); };
          },
        },
        {
          id: 'pages', name: 'Une à l’écran', idea: 'Une seule proposition, en grand ; la barre du haut se remplit au rythme de la voix, puis la suivante glisse.',
          html: `<div class="z"><div class="g" role="group" aria-label="Propositions">${['Revue de projet', 'Démo du produit', 'Tri des idées'].map((n, i) => `<button class="o" aria-label="${i + 1}, ${n}"><i></i></button>`).join('')}</div><div class="s">${[['Revue de projet', '35 min, tout le monde est libre'], ['Démo du produit', '15 min, salle à réserver'], ['Tri des idées', '20 min, avec les points restants']].map(([n, d]) => `<article><strong>${n}</strong><span>${d}</span></article>`).join('')}</div></div>`,
          css: `
.z { width: 100%; max-width: 340px; overflow: hidden; border-radius: var(--r); background: var(--sunken); }
.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 0 16px; }
.o { height: 44px; padding: 0; border: 0; background: none; cursor: pointer; }
.o:focus-visible { outline-offset: -6px; }
.o i { display: block; height: 5px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--ink) 22%, transparent); transition: height 160ms; }
.o:hover i { height: 9px; }
.o i::after { content: ""; display: block; height: 100%; background: var(--ink); transform: scaleX(0); transform-origin: 0 50%; }
.o[data-lu] i::after { transform: none; }
.o[aria-current] i::after { transform: none; animation: dit 1900ms linear; }
.s { display: grid; }
.s article { grid-area: 1 / 1; display: grid; align-content: end; gap: 6px; min-height: 124px; padding: 6px 16px 18px; visibility: hidden; transform: translateX(100%); transition: transform 440ms cubic-bezier(.4, 0, .1, 1), visibility 0s 440ms; }
.s [data-lu] { transform: translateX(-100%); } .s [data-ici] { visibility: visible; transform: none; transition-delay: 0s; }
.s strong { font-size: 30px; line-height: 1.08; letter-spacing: -.025em; } .s span { font-size: 16px; }
@keyframes dit { from { transform: scaleX(0); } }
${CALME}`,
          js(root) {
            const o = [...root.querySelectorAll('.o')], s = [...root.querySelectorAll('article')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let t;
            const va = (i, seul) => {
              clearTimeout(t);
              o.forEach((x, k) => { if (k === i) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); x.toggleAttribute('data-lu', k < i); s[k].toggleAttribute('data-lu', k < i); s[k].toggleAttribute('data-ici', k === i); });
              if (!seul && !calme && i < 2) t = setTimeout(() => va(i + 1), 1900);
            };
            o.forEach((x, i) => x.addEventListener('click', () => va(i, true)));
            va(0);
            return () => clearTimeout(t);
          },
        },
        {
          id: 'numero', name: 'Grand numéro', idea: 'Le chiffre lu tourne en très grand à gauche : on répond « la deux » sans hésiter.',
          html: `<div class="z"><div class="g" aria-hidden="true"><div><i>1</i><i>2</i><i>3</i></div></div><div class="d">
<button class="o"><strong>Revue de projet</strong><span>35 min</span></button>
<button class="o"><strong>Démo du produit</strong><span>15 min</span></button>
<button class="o"><strong>Tri des idées</strong><span>20 min</span></button>
</div></div>`,
          css: `
.z { display: grid; grid-template-columns: 104px 1fr; gap: 16px; width: 100%; max-width: 360px; }
.g { height: 174px; overflow: hidden; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); }
.g div { transform: translateY(calc(var(--i, 0) * -174px)); transition: transform 340ms cubic-bezier(.8, 0, .1, 1.12); }
.g i { display: grid; place-items: center; height: 174px; font-style: normal; font-size: 128px; font-weight: 800; letter-spacing: -.04em; }
.d { display: grid; }
.o { display: grid; align-content: center; padding: 0; border: 0; background: none; color: var(--muted); font-size: 16px; line-height: 1.25; text-align: left; cursor: pointer; }
.o strong { font-weight: 500; } .o span { font-size: 14px; }
.o[aria-current] { color: var(--ink); } .o[aria-current] strong { font-weight: 700; }
${CALME}`,
          js: lit,
        },
      ],
    },
    {
      id: 'cartes-choix', name: 'Propositions : choix', size: 'm',
      spec: 'Les autres s’effacent en descendant (180 ms), l’élue remonte à leur place (240 ms).',
      trigger: 'choisis la deuxième ou la troisième',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Les autres tombent, la carte choisie remonte en tête.',
          html: CHOIX,
          css: `
${CHOIX_CSS}
.o { transition: opacity 180ms, transform 180ms var(--ease), visibility 180ms; }
.non { opacity: 0; transform: translateY(12px); visibility: hidden; }
.elue { transform: translateY(var(--haut)); border-color: var(--ink); transition: transform 240ms 120ms var(--ease); }
.elue strong::before { content: "✓ "; }
${CALME}`,
          js: choisit,
        },
        {
          id: 'semaine', name: 'Range-la jeudi', idea: 'La carte choisie part se ranger dans sa case : le choix et son effet en un seul geste.',
          html: `<div class="z">
<div class="c"><button class="o" data-n="Revue de projet"><strong>Revue de projet</strong><span>35 min</span></button>
<button class="o" data-n="Démo du produit"><strong>Démo</strong><span>15 min</span></button>
<button class="o" data-n="Tri des idées"><strong>Tri des idées</strong><span>20 min</span></button></div>
<div class="w"><p><b>Mer</b>Client</p><p class="j"><b>Jeu</b><span class="but"></span></p><p><b>Ven</b>Bilan</p></div>
<p class="n"><span role="status"></span><button class="bt" hidden>Changer</button></p>
</div>`,
          css: `
.z { width: 100%; max-width: 370px; }
.c { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.o { display: grid; align-content: space-between; height: 84px; padding: 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); color: var(--ink); font-size: 15px; line-height: 1.2; text-align: left; cursor: pointer; transition: opacity 200ms; }
.o span { font-size: 14px; }
.elue { opacity: 0; } .non { opacity: .55; }
.w { margin-top: 18px; border-bottom: 1px solid var(--line); }
.w p { display: grid; grid-template-columns: 44px 1fr; align-items: center; height: 40px; margin: 0; border-top: 1px solid var(--line); font-size: 15px; }
.w b { font-weight: 500; color: var(--muted); }
.but:empty { height: 30px; border: 1.5px dashed var(--muted); border-radius: var(--r); }
.but:not(:empty) { position: relative; height: 34px; padding: 0 12px; border-radius: var(--r); color: var(--accent-ink); font-weight: 700; line-height: 34px; isolation: isolate; animation: range 480ms cubic-bezier(.5, 0, .2, 1) both, nom 160ms 260ms both; }
.but:not(:empty)::before { content: ""; position: absolute; z-index: -1; inset: 0; border-radius: var(--r); background: var(--accent); animation: aplatit 480ms cubic-bezier(.5, 0, .2, 1) both; }
.n { display: flex; justify-content: space-between; align-items: center; min-height: 44px; margin: 10px 0 0; font-size: 15px; }
@keyframes range { from { transform: translate(var(--dx), var(--dy)); } }
@keyframes aplatit { from { transform: scale(.36, 2.4); } }
@keyframes nom { from { color: transparent; } }
${BT}
[hidden] { display: none; }
${CALME}`,
          js: choisit,
        },
        {
          id: 'portee', name: 'Les autres à portée', idea: 'La carte choisie s’ouvre, les autres se plient en une ligne : on peut encore changer d’avis.',
          html: `<fieldset class="z"><legend>Jeudi matin</legend>
<label><input type="radio" name="p"><b>Revue de projet</b><span><em>35 min, pour 4. Tout le monde est libre.</em></span></label>
<label><input type="radio" name="p" checked><b>Démo du produit</b><span><em>15 min, pour 4. Salle ajoutée aux réservations.</em></span></label>
<label><input type="radio" name="p"><b>Tri des idées</b><span><em>20 min, pour 4. Termine les points de mardi.</em></span></label>
</fieldset>`,
          css: `
.z { display: grid; gap: 4px; width: 100%; max-width: 330px; margin: 0; padding: 0; border: 0; }
legend { padding: 0 0 8px; font-weight: 600; }
label { display: grid; grid-template-columns: 24px 1fr; align-items: center; column-gap: 10px; padding: 11px 14px; border-radius: var(--r); cursor: pointer; transition: padding 320ms cubic-bezier(.6, 0, .2, 1), background-color 200ms; }
input { appearance: none; width: 22px; height: 22px; margin: 0; border: 2px solid var(--muted); border-radius: 50%; cursor: pointer; transition: border 200ms var(--ease); }
input:checked { border: 7px solid var(--accent); }
label b { font-weight: 500; transform-origin: 0 50%; transition: scale 320ms cubic-bezier(.6, 0, .2, 1); }
label span { grid-column: 2; display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms cubic-bezier(.6, 0, .2, 1); }
label em { overflow: hidden; font-style: normal; font-size: 15px; }
label:hover { background: var(--sunken); }
label:has(:checked) { padding-block: 18px; background: var(--sunken); }
:checked + b { font-weight: 700; scale: 1.12; }
:checked ~ span { grid-template-rows: 1fr; }
${CALME}`,
        },
        {
          id: 'dos', name: 'Au dos', idea: 'La carte se retourne : la suite est écrite derrière, sans quitter la liste.',
          html: `<div class="z">
<div class="k"><button class="f"><strong>Revue de projet</strong><span>35 min</span></button><div class="d"><b>Revue de projet</b><button class="g">Commencer</button><button class="r">Pas celle-ci</button></div></div>
<div class="k"><button class="f"><strong>Démo du produit</strong><span>15 min</span></button><div class="d"><b>Démo du produit</b><button class="g">Commencer</button><button class="r">Pas celle-ci</button></div></div>
<div class="k"><button class="f"><strong>Tri des idées</strong><span>20 min</span></button><div class="d"><b>Tri des idées</b><button class="g">Commencer</button><button class="r">Pas celle-ci</button></div></div>
<p class="n" role="status"></p></div>`,
          css: `
.z { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; max-width: 380px; perspective: 800px; }
.k { position: relative; height: 184px; transform-style: preserve-3d; transition: transform 560ms cubic-bezier(.5, 0, .2, 1.2); }
.f, .d { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; width: 100%; padding: 10px 8px; border: 1.5px solid var(--ink); border-radius: 10px; backface-visibility: hidden; -webkit-backface-visibility: hidden; text-align: left; }
.f { background: var(--surface); cursor: pointer; } .f strong { font-size: 16px; line-height: 1.15; } .f span { font-size: 15px; }
.d { justify-content: flex-start; gap: 4px; background: var(--ink); color: var(--surface); transform: rotateY(180deg); visibility: hidden; transition: visibility 0s 280ms; }
.d b { flex: 1; font-size: 16px; line-height: 1.2; }
.d button { min-height: 44px; padding: 0 2px; text-align: center; font-size: 14px !important; border: 0; border-radius: var(--r); background: none; font-size: 15px; font-weight: 600; cursor: pointer; }
.d .g { background: var(--surface); color: var(--ink); }
.d .r { text-decoration: underline 1.5px; text-underline-offset: 4px; }
.k[data-o] { transform: rotateY(180deg); } .k[data-o] .d { visibility: visible; transition-delay: 0s; } .k[data-o] .f { visibility: hidden; transition: visibility 0s 280ms; }
.n { grid-column: 1 / -1; min-height: 22px; margin: 0; font-size: 15px; }
${CALME}`,
          js(root) {
            const k = [...root.querySelectorAll('.k')], n = root.querySelector('.n');
            const tourne = (c, o) => { c.toggleAttribute('data-o', o); };
            k.forEach((c) => {
              const nom = c.querySelector('strong').textContent;
              c.querySelector('.f').addEventListener('click', () => { k.forEach((x) => tourne(x, x === c)); n.textContent = `Choisie : ${nom}`; c.querySelector('.g').focus({ preventScroll: true }); });
              c.querySelector('.r').addEventListener('click', () => { tourne(c, false); n.textContent = ''; c.querySelector('.f').focus({ preventScroll: true }); });
              c.querySelector('.g').addEventListener('click', () => { n.textContent = `C’est parti : ${nom}`; });
            });
          },
        },
        {
          id: 'paquet', name: 'En paquet', idea: 'Trois cartes jetées sur la table ; celle qu’on touche se redresse et couvre les autres. « Changer » les ressort.',
          html: CHOIX,
          css: `
${CHOIX_CSS}
.o { height: 68px; margin-bottom: -4px; border-color: var(--ink); border-radius: 12px; rotate: var(--r, -2deg); transition: transform 460ms cubic-bezier(.4, 1.35, .5, 1), rotate 460ms cubic-bezier(.4, 1.35, .5, 1), background-color 200ms, color 200ms; }
.o:nth-child(2) { --r: 1.6deg; } .o:nth-child(3) { --r: -1deg; } .o:disabled { rotate: 0deg; }
.z { padding-top: 6px; } .n { margin-top: 18px; }
.o:disabled { color: var(--ink); }
.non { transform: translateY(calc(var(--v) + var(--milieu))) rotate(-4deg); }
.elue + .non, .elue + .non + .non { transform: translateY(calc(var(--v) + var(--milieu))) rotate(5deg); }
.o.elue { z-index: 1; transform: translateY(var(--milieu)); background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.non strong, .non span { opacity: 0; }
${CALME}`,
          js: choisit,
        },
        {
          id: 'ecarter', name: 'Écarte les autres', idea: 'On barre ce dont on n’a pas envie ; la dernière debout gagne. Plus facile que choisir.',
          html: `<div class="z">
<div class="o"><div><strong>Revue de projet</strong><button aria-label="Écarter revue de projet">✕</button></div></div>
<div class="o"><div><strong>Démo du produit</strong><button aria-label="Écarter démo du produit">✕</button></div></div>
<div class="o"><div><strong>Tri des idées</strong><button aria-label="Écarter tri des idées">✕</button></div></div>
<p class="n"><span role="status">Écarte ce qui ne te dit rien</span><button class="bt" hidden>Revoir</button></p></div>`,
          css: `
.z { width: 100%; max-width: 330px; }
.o { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 300ms 200ms var(--ease); }
.o > div { display: flex; align-items: center; justify-content: space-between; min-height: 0; height: 60px; border-bottom: 1.5px solid var(--ink); overflow: hidden; transition: transform 260ms cubic-bezier(.6, 0, 1, .7), height 300ms 200ms var(--ease), background-color 200ms, color 200ms; }
.o strong { font-size: 20px; transition: scale 420ms cubic-bezier(.3, 1.6, .5, 1), translate 420ms; transform-origin: 0 50%; }
.o button { width: 48px; height: 48px; border: 0; border-radius: 50%; background: none; font-size: 17px; cursor: pointer; }
.o button:hover { background: var(--sunken); }
.o.hors > div { height: 0; border-color: transparent; transform: translateX(110%); visibility: hidden; transition: transform 240ms cubic-bezier(.6, 0, 1, .7), height 260ms 180ms var(--ease), visibility 0s 240ms; }
.z { overflow-x: clip; }
.o.gagne > div { height: 116px; border: 0; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); }
.o.gagne strong { translate: 18px; scale: 1.25; } .o.gagne button { visibility: hidden; }
.n { display: flex; align-items: center; justify-content: space-between; min-height: 44px; margin: 10px 0 0; font-size: 15px; }
${BT}
[hidden] { display: none; }
${CALME}`,
          js(root) {
            const o = [...root.querySelectorAll('.o')], s = root.querySelector('[role=status]'), b = root.querySelector('.bt');
            const reste = () => o.filter((x) => !x.classList.contains('hors'));
            const depart = () => { o.forEach((x) => { x.className = 'o'; }); s.textContent = 'Écarte ce qui ne te dit rien'; b.hidden = true; };
            o.forEach((x) => x.querySelector('button').addEventListener('click', () => {
              x.classList.add('hors');
              b.hidden = false;
              const r = reste();
              if (r.length > 1) { s.textContent = `Encore ${r.length} idées`; r[0].querySelector('button').focus({ preventScroll: true }); return; }
              r[0].classList.add('gagne');
              s.textContent = `Ce sera : ${r[0].querySelector('strong').textContent}`;
              b.focus({ preventScroll: true });
            }));
            b.addEventListener('click', () => { depart(); o[0].querySelector('button').focus({ preventScroll: true }); });
          },
        },
        {
          id: 'appui', name: 'Appui maintenu', idea: 'Des touches épaisses : tu gardes le doigt dessus et la carte se remplit. Pas de choix par erreur en marchant.',
          html: `<div class="z">
<button class="o"><strong>Revue de projet</strong><span>35 min</span></button>
<button class="o"><strong>Démo du produit</strong><span>15 min</span></button>
<button class="o"><strong>Tri des idées</strong><span>20 min</span></button>
<p class="n" role="status">Garde appuyé pour choisir</p></div>`,
          css: `
.z { display: grid; gap: 8px; width: 100%; max-width: 330px; }
.o { position: relative; display: flex; justify-content: space-between; align-items: center; height: 58px; padding: 0 16px; border: 0; border-radius: var(--r); background: var(--sunken); box-shadow: inset 0 -5px 0 color-mix(in srgb, var(--ink) 30%, var(--surface)); overflow: hidden; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; transition: scale 200ms; }
.o strong, .o span { position: relative; } .o span { font-size: 15px; }
.o::before { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 34%, var(--surface)); transform: scaleX(0); transform-origin: 0 0; transition: transform 200ms ease-out; }
.o.tient { scale: .98; } .o.tient::before { transform: none; transition: transform 700ms linear; }
.o.pris { background: var(--accent); box-shadow: none; color: var(--accent-ink); animation: pris 320ms cubic-bezier(.3, 1.8, .5, 1); } .o.pris::before { transition: none; }
.o.pris strong::before { content: "✓ "; }
.n { margin: 4px 0 0; font-size: 15px; }
@keyframes pris { from { scale: .96; } }
@media (prefers-reduced-motion: reduce) { .o.pris { animation: none; } .o { transition: none; } }`,
          js(root) {
            const o = [...root.querySelectorAll('.o')], n = root.querySelector('.n');
            let t;
            const lache = () => { clearTimeout(t); t = 0; o.forEach((x) => x.classList.remove('tient')); };
            const tient = (x) => {
              if (t) return;
              x.classList.add('tient');
              t = setTimeout(() => { lache(); o.forEach((y) => y.classList.toggle('pris', y === x)); n.textContent = `Choisi : ${x.querySelector('strong').textContent}`; }, 700);
            };
            o.forEach((x) => {
              x.addEventListener('pointerdown', () => tient(x));
              for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) x.addEventListener(e, lache);
              x.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tient(x); } });
              x.addEventListener('keyup', lache);
            });
            return () => clearTimeout(t);
          },
        },
        {
          id: 'titre', name: 'Devient le titre', idea: 'Le nom choisi grandit et prend la page entière : plus de carte, une décision.',
          html: `<div class="z">
<div class="c"><button class="o" data-n="Revue de projet">Revue de projet</button><button class="o" data-n="Démo du produit">Démo du produit</button><button class="o" data-n="Tri des idées">Tri des idées</button></div>
<h3><small>Jeudi, ce sera</small><span class="but"></span></h3>
<p class="n"><span class="sr" role="status"></span><button class="bt" hidden>Changer</button></p></div>`,
          css: `
.z { position: relative; width: 100%; max-width: 340px; height: 208px; }
.c { display: grid; justify-items: start; gap: 8px; }
.o { height: 50px; padding: 0 18px; border: 1.5px solid var(--ink); border-radius: 25px; background: var(--surface); color: var(--ink); font-size: 17px; font-weight: 500; cursor: pointer; transition: opacity 200ms, transform 260ms ease-in; }
.elue { opacity: 0; visibility: hidden; transition: none; }
.non { opacity: 0; visibility: hidden; transform: translateX(-40px); transition: opacity 200ms, transform 260ms ease-in, visibility 260ms; }
h3 { position: absolute; inset: 0 0 auto; margin: 0; font-size: 42px; line-height: 1.02; letter-spacing: -.03em; pointer-events: none; }
h3 small { display: block; margin-bottom: 6px; font-size: 16px; font-weight: 500; letter-spacing: 0; opacity: 0; }
.but { display: inline-block; }
h3:has(.but:not(:empty)) small { opacity: 1; transition: opacity 260ms 360ms; }
.but:not(:empty) { animation: grandit 520ms cubic-bezier(.6, 0, .1, 1) both; }
.n { position: absolute; bottom: 0; margin: 0; }
@keyframes grandit { from { transform: translate(var(--dx), var(--dy)) scale(.4); } }
${BT}
[hidden] { display: none; }
${SR}
${CALME}`,
          js: choisit,
        },
      ],
    },
    {
      id: 'panneau', name: 'Panneau de l’assistant', size: 'm',
      spec: 'Il entre en montant de 8 px (200 ms) ; en colonne, il glisse de 16 px depuis la droite (240 ms). L’historique monte en 260 ms, le dernier message en 140 ms.',
      trigger: 'ferme-le, puis rouvre-le ; tu peux aussi lui écrire',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un panneau en bas, qui monte à peine.',
          html: panneauHtml(),
          css: `
${PANNEAU_CSS}
.p { inset: auto 8px 8px; height: 196px; border: 1.5px solid var(--muted); border-radius: var(--r); transform: translateY(8px); transition: opacity 200ms, transform 200ms var(--ease), visibility 200ms; opacity: 0; }
.z[data-o] .p { opacity: 1; transform: none; }
.z[data-o] .h { animation: hist 260ms var(--ease) both; }
.z[data-o] .h p:last-child { animation: hist 140ms 200ms var(--ease) both; }
@keyframes hist { from { opacity: 0; transform: translateY(8px); } }
${CALME}`,
          js: panneau,
        },
        {
          id: 'colonne', name: 'En colonne', idea: 'Il entre par la droite et pousse la page, qui se serre : rien n’est caché.',
          html: panneauHtml(),
          css: `
${PANNEAU_CSS}
.g { transition: padding 280ms cubic-bezier(.3, 0, .1, 1); }
.z[data-o] .g { padding-right: 56%; }
.g p { flex-wrap: wrap; height: auto; min-height: 42px; }
.p { inset: 0 0 0 48%; border-left: 1.5px solid var(--muted); transform: translateX(100%); transition: transform 280ms cubic-bezier(.3, 0, .1, 1), visibility 280ms; }
.z[data-o] .p { transform: none; }
.z[data-o] .ouvre { visibility: hidden; }
${CALME}`,
          js: panneau,
        },
        {
          id: 'bouton', name: 'Le bouton s’ouvre', idea: 'Le rond grandit jusqu’à devenir le panneau, et y retourne : on sait où le retrouver.',
          html: panneauHtml(),
          css: `
${PANNEAU_CSS}
.p { inset: 0; background: var(--accent); color: var(--accent-ink); clip-path: circle(24px at calc(100% - 36px) calc(100% - 36px)); transition: clip-path 520ms cubic-bezier(.6, 0, .1, 1), visibility 520ms; }
.z[data-o] .p { clip-path: circle(150% at calc(100% - 36px) calc(100% - 36px)); }
.p > * { opacity: 0; transition: opacity 160ms; }
.z[data-o] .p > * { opacity: 1; transition: opacity 260ms 240ms; }
.h { font-size: 19px; line-height: 1.3; }
.h .moi { background: none; color: inherit; box-shadow: inset 0 0 0 1.5px currentColor; font-size: 15px; }
.p input { border-color: currentColor; color: inherit; } .p input::placeholder { color: inherit; opacity: 1; }
.p :focus-visible { outline-color: currentColor; }
${CALME}`,
          js: panneau,
        },
        {
          id: 'plateau', name: 'Plateau à deux crans', idea: 'Une poignée : petit pour écouter en regardant la page, grand pour lire. Tire ou touche.',
          html: panneauHtml('<button class="t" aria-label="Agrandir ou réduire le panneau"></button>'),
          css: `
${PANNEAU_CSS}
.p { inset: auto 0 0; height: var(--haut, 194px); padding-top: 0; border-radius: 16px 16px 0 0; background: var(--sunken); transform: translateY(100%); transition: transform 420ms cubic-bezier(.2, .9, .25, 1), height 320ms cubic-bezier(.3, 1.3, .5, 1), visibility 420ms; }
.z[data-o] .p { transform: none; }
.p.tire { transition: none; }
.t { flex: none; align-self: center; width: 120px; height: 30px; margin-bottom: -14px; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; position: relative; z-index: 1; }
.t::before { content: ""; display: block; width: 44px; height: 5px; margin: 0 auto; border-radius: 3px; background: var(--muted); }
.t::after { content: ""; position: absolute; inset: -14px 0 0; }
.i { background: var(--sunken); }
${CALME}`,
          js(root) {
            const q = (s) => root.querySelector(s), z = q('.z'), p = q('.p'), t = q('.t'), ouvre = q('.ouvre');
            const crans = [194, 276];
            let y0 = null, h0, bouge = false;
            const haut = () => parseFloat(p.style.getPropertyValue('--haut')) || crans[0];
            const pose = (h) => { p.style.setProperty('--haut', `${h}px`); q('.h').scrollTop = 999; };
            const met = (o, foyer) => { z.toggleAttribute('data-o', o); p.inert = !o; ouvre.setAttribute('aria-expanded', o); pose(crans[0]); if (foyer) requestAnimationFrame(() => requestAnimationFrame(() => (o ? q('.i input') : ouvre).focus({ preventScroll: true }))); };
            ouvre.addEventListener('click', () => met(true, true));
            q('.fermer').addEventListener('click', () => met(false, true));
            z.addEventListener('keydown', (e) => { if (e.key === 'Escape') met(false, true); });
            t.addEventListener('pointerdown', (e) => { y0 = e.clientY; h0 = haut(); bouge = false; t.setPointerCapture(e.pointerId); });
            t.addEventListener('pointermove', (e) => { if (y0 === null) return; const d = y0 - e.clientY; if (Math.abs(d) > 4) { bouge = true; p.classList.add('tire'); pose(Math.min(280, Math.max(60, h0 + d))); } });
            const lache = () => { if (y0 === null) return; y0 = null; p.classList.remove('tire'); if (!bouge) return; const h = haut(); if (h < 116) met(false, true); else pose(h > 235 ? crans[1] : crans[0]); };
            t.addEventListener('pointerup', lache);
            t.addEventListener('pointercancel', lache);
            t.addEventListener('click', () => { if (!bouge) pose(haut() > 235 ? crans[0] : crans[1]); bouge = false; });
            q('form').addEventListener('submit', (e) => {
              e.preventDefault();
              const c = q('.i input'), h = q('.h');
              if (!c.value.trim()) return;
              h.append(Object.assign(document.createElement('p'), { className: 'moi', textContent: c.value }), Object.assign(document.createElement('p'), { textContent: 'C’est noté pour jeudi.' }));
              c.value = '';
              h.scrollTop = h.scrollHeight;
            });
            met(false);
            const d = setTimeout(() => met(true), 500);
            return () => clearTimeout(d);
          },
        },
        {
          id: 'sous', name: 'Sous la page', idea: 'La page se soulève comme un couvercle : l’assistant était dessous depuis le début.',
          html: panneauHtml(),
          css: `
${PANNEAU_CSS}
.z { background: var(--ink); }
.p { inset: 92px 0 0; background: var(--ink); color: var(--surface); transition: visibility 480ms; }
.g { position: absolute; inset: 0; z-index: 1; background: var(--surface); transition: transform 480ms cubic-bezier(.6, 0, .15, 1); }
.z[data-o] .g { transform: translateY(-208px); }
.ouvre { z-index: 2; transition: transform 480ms cubic-bezier(.6, 0, .15, 1); }
.z[data-o] .ouvre { transform: translateY(-208px); visibility: hidden; transition: transform 480ms cubic-bezier(.6, 0, .15, 1), visibility 0s 480ms; }
.g::after { content: "Jeudi : revue de projet"; position: absolute; inset: auto 0 0; padding: 0 16px 34px; font-size: 18px; font-weight: 700; opacity: 0; transition: opacity 120ms; }
.z[data-o] .g::after { opacity: 1; transition: opacity 200ms 280ms; }
.h { font-size: 18px; } .h .moi { background: var(--surface); color: var(--ink); font-size: 15px; }
.p input { border-color: var(--surface); } .p input::placeholder { color: inherit; opacity: 1; }
.p > * { transition: transform 480ms cubic-bezier(.6, 0, .15, 1); transform: translateY(40px); }
.z[data-o] .p > * { transform: none; }
${CALME}`,
          js: panneau,
        },
        {
          id: 'ligne', name: 'Une seule ligne', idea: 'Juste une ligne de réponse au-dessus du champ : le minimum, la page reste lisible.',
          html: panneauHtml(),
          css: `
${PANNEAU_CSS}
.p { inset: auto 12px 12px; padding: 0; background: none; gap: 0; opacity: 0; transition: opacity 80ms 300ms, visibility 380ms; }
.z[data-o] .p { opacity: 1; transition: none; }
.p header { position: absolute; right: 2px; bottom: 2px; z-index: 1; padding: 0; } .p header b { display: none; }
.p .fermer { color: var(--surface); }
.p form { padding: 0; clip-path: inset(0 0 0 calc(100% - 48px) round 24px); transition: clip-path 300ms cubic-bezier(.6, 0, .1, 1); }
.z[data-o] .p form { clip-path: inset(0 0 0 0 round 24px); transition-duration: 420ms; }
.p input { height: 48px; padding: 0 52px 0 18px; border: 0; border-radius: 24px; background: var(--ink); color: var(--surface); } .p input::placeholder { color: inherit; opacity: 1; }
.h { flex: none; padding: 0; overflow: visible; }
.h p { display: none; }
.h p:last-child { display: block; align-self: flex-start; margin: 0 0 8px; padding: 6px 12px; border-radius: 4px; background: var(--accent); color: var(--accent-ink); font-size: 16px; font-weight: 600; clip-path: inset(0 100% 0 0); transition: clip-path 160ms ease-in; }
.z[data-o] .h p:last-child { clip-path: inset(0 0 0 0); transition: clip-path 420ms 300ms cubic-bezier(.4, 0, .2, 1); }
.z .h p:last-child:not(:nth-child(2)) { animation: dit 420ms cubic-bezier(.4, 0, .2, 1); }
.z[data-o] .ouvre { visibility: hidden; }
@keyframes dit { from { clip-path: inset(0 100% 0 0); } }
${CALME}`,
          js: panneau,
        },
        {
          id: 'bulle', name: 'Accroché au jour', idea: 'Il s’ouvre à côté de ce dont on parle, avec une pointe qui le montre.',
          html: panneauHtml(),
          css: `
${PANNEAU_CSS}
.g p:nth-of-type(2) { transition: background-color 160ms, color 160ms; }
.z[data-o] .g p:nth-of-type(2) { margin-inline: -10px; padding-inline: 10px; background: var(--ink); color: var(--surface); }
.p { inset: 138px 8px auto 8px; height: 152px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: visible; transform: scale(.3); transform-origin: 70px -10px; opacity: 0; transition: transform 300ms cubic-bezier(.3, 1.2, .5, 1), opacity 120ms, visibility 200ms; }
.p::before { content: ""; position: absolute; top: -9px; left: 62px; width: 16px; height: 16px; border: solid var(--ink); border-width: 1.5px 0 0 1.5px; background: var(--surface); transform: rotate(45deg); }
.z[data-o] .p { transform: none; opacity: 1; }
.p header { position: absolute; right: 0; top: 0; z-index: 1; } .p header b { display: none; }
.h { padding: 12px 48px 0 14px; } .h .moi:first-child { display: none; }
.z[data-o] .ouvre { visibility: hidden; }
${CALME}`,
          js: panneau,
        },
        {
          id: 'pli', name: 'Feuille dépliée', idea: 'Une feuille se déplie depuis le haut, en deux temps, comme une note qu’on ouvre.',
          html: panneauHtml(),
          css: `
${PANNEAU_CSS}
.z { perspective: 700px; }
.p { inset: 10px 8px auto; height: 212px; border: 1.5px solid var(--ink); transform: rotateX(-96deg); transform-origin: 50% 0; transition: transform 240ms cubic-bezier(.6, 0, 1, .6), visibility 240ms; }
.p::after { content: ""; position: absolute; inset: 50% 0 auto; height: 1.5px; background: linear-gradient(var(--ink) 0 0) 0 / 12px 100% no-repeat, linear-gradient(var(--ink) 0 0) 100% / 12px 100% no-repeat; pointer-events: none; }
.z[data-o] .p { transform: none; transition: transform 280ms cubic-bezier(.2, .8, .4, 1); animation: deplie 540ms both; }
.z[data-o] .p::before { content: ""; position: absolute; inset: 50% -1.5px -1.5px; z-index: 2; border: 1.5px solid var(--ink); background: var(--sunken); transform-origin: 50% 0; animation: rabat 270ms 270ms cubic-bezier(.4, 0, .3, 1) both, efface 140ms 540ms both; pointer-events: none; }
@keyframes deplie { 0%, 50% { clip-path: inset(0 -2px 50% -2px); animation-timing-function: cubic-bezier(.4, 0, .3, 1); } 100% { clip-path: inset(0 -2px -2px -2px); } }
@keyframes rabat { from { transform: scaleY(0); background: var(--muted); } }
@keyframes efface { to { opacity: 0; } }
${CALME}`,
          js: panneau,
        },
      ],
    },
    {
      id: 'micro', name: 'Micro et niveau sonore', size: 's',
      spec: 'Large bouton texte ; actif : plein, contour épais, halo de 0 à 8 px en boucle (1,6 s). À côté, 5 barres suivent la voix toutes les 90 ms.',
      trigger: 'touche le micro ; la voix est simulée et s’arrête seule après 7 s',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un bouton plein qui pulse, cinq barres à côté.',
          html: `<div class="z"><button class="m"><span class="t">Parler</span></button><div class="b" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>`,
          css: `
.z { display: grid; justify-items: center; gap: 22px; }
.m { min-width: 168px; min-height: 52px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.m[aria-pressed=true] { border-width: 3px; border-color: var(--ink); background: var(--accent); color: var(--accent-ink); animation: halo 1.6s ease-in-out infinite; }
.b { display: flex; align-items: center; gap: 5px; height: 40px; }
.b i { width: 6px; height: 40px; border-radius: 3px; background: var(--ink); transform: scaleY(calc(.12 + var(--n, 0) * .6)); transition: transform 90ms linear; }
.b i:nth-child(2n) { transform: scaleY(calc(.12 + var(--n, 0) * .85)); } .b i:nth-child(3) { transform: scaleY(calc(.12 + var(--n, 0) * .88)); } .b i:nth-child(5) { transform: scaleY(calc(.12 + var(--n, 0) * .4)); }
@keyframes halo { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 35%, transparent); } 50% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--accent) 35%, transparent); } }
${CALME}`,
          js: ecoute,
        },
        {
          id: 'tenir', name: 'Garde appuyé', idea: 'Comme un talkie : ça n’écoute que tant que tu appuies, et ça part quand tu lâches.',
          html: `<div class="z"><button class="m" aria-label="Garde appuyé pour parler"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M4.5 11.5a7.5 7.5 0 0 0 15 0M12 19v3"/></svg></button><p role="status">Garde appuyé pour parler</p></div>`,
          css: `
.z { display: grid; justify-items: center; gap: 24px; }
.m { position: relative; display: grid; place-items: center; width: 84px; height: 84px; border: 0; border-radius: 50%; background: var(--ink); color: var(--surface); cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; transition: scale 160ms cubic-bezier(.3, 1.8, .5, 1), background-color 160ms; }
.m::before { content: ""; position: absolute; inset: -4px; border: 4px solid var(--alert); border-radius: 50%; opacity: 0; transform: scale(calc(1 + var(--n, 0) * .32)); transition: transform 90ms linear; }
.m.tient { scale: .88; background: var(--alert); color: var(--alert-ink); } .m.tient::before { opacity: 1; }
svg { width: 34px; height: 34px; fill: currentColor; } path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
p { margin: 0; font-size: 15px; text-align: center; font-variant-numeric: tabular-nums; }
${CALME}`,
          js(root) {
            const m = root.querySelector('.m'), p = root.querySelector('p');
            let tic, debut = 0;
            const tient = () => {
              if (debut) return;
              debut = performance.now();
              m.classList.add('tient');
              p.textContent = 'J’écoute, lâche pour envoyer';
              tic = setInterval(() => { const k = (performance.now() - debut) / 1000; m.style.setProperty('--n', Math.abs(Math.sin(k * 5.3) * Math.sin(k * 2.1 + 1)).toFixed(2)); }, 90);
            };
            const lache = () => {
              if (!debut) return;
              clearInterval(tic);
              const s = (performance.now() - debut) / 1000;
              debut = 0;
              m.classList.remove('tient');
              m.style.setProperty('--n', 0);
              p.textContent = s < 0.4 ? 'Trop court, garde appuyé' : `Envoyé, ${s.toFixed(1).replace('.', ',')} s`;
            };
            m.addEventListener('pointerdown', tient);
            for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup']) m.addEventListener(e, lache);
            m.addEventListener('contextmenu', (e) => e.preventDefault());
            m.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tient(); } });
            return () => clearInterval(tic);
          },
        },
        {
          id: 'vumetre', name: 'Échelle à segments', idea: 'Des segments nets, comme sur un appareil : on voit si on parle assez fort, ou trop.',
          html: `<div class="z"><div class="e" aria-hidden="true"><div></div></div><div class="g" aria-hidden="true"><span>loin</span><span>bien</span><span>fort</span></div><button class="m"><i></i><span class="t">Parler</span></button></div>`,
          css: `
.z { display: grid; gap: 6px; width: 100%; max-width: 220px; }
.e { position: relative; height: 34px; background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--ink) 16%, transparent) 0 calc(100% / 14 - 3px), transparent 0 calc(100% / 14)); }
.e div { position: absolute; inset: 0; background: linear-gradient(90deg, var(--ink) 25%, var(--ok) 25% 82%, var(--alert) 82%); mask: repeating-linear-gradient(90deg, black 0 calc(100% / 14 - 3px), transparent 0 calc(100% / 14)); clip-path: inset(0 calc(100% - round(var(--n, 0) * 100%, 100% / 14)) 0 0); }
.g { display: flex; justify-content: space-between; font-size: 13px; }
.m { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; margin-top: 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.m i { width: 14px; height: 14px; border-radius: 50%; background: var(--alert); }
.m[aria-pressed=true] i { border-radius: 2px; }
.m:active { transform: translateY(1px); }
${CALME}`,
          js: ecoute,
        },
        {
          id: 'bande', name: 'Bande qui défile', idea: 'Ta voix s’inscrit et reste : après coup, on voit ce qui a été entendu.',
          html: `<div class="z"><div class="w" aria-hidden="true"></div><div class="l"><button class="m" aria-pressed="false">Parler</button><output>0:00</output></div></div>`,
          css: `
.z { width: 100%; max-width: 230px; }
.w { display: flex; align-items: center; justify-content: flex-end; gap: 2px; height: 76px; border-block: 1.5px solid var(--ink); overflow: hidden; }
.w i { flex: none; width: 3px; min-height: 3px; background: var(--ink); }
.l { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }
.m { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 700; text-decoration: underline 2.5px; text-underline-offset: 5px; cursor: pointer; }
.m[aria-pressed=true] { text-decoration-color: var(--alert); }
output { font-size: 20px; font-variant-numeric: tabular-nums; }
${CALME}`,
          js(root) {
            const w = root.querySelector('.w'), m = root.querySelector('.m'), o = root.querySelector('output');
            let tic, k = 0;
            const arret = () => { clearInterval(tic); tic = 0; m.setAttribute('aria-pressed', false); m.textContent = k ? 'Reprendre' : 'Parler'; };
            const parle = () => {
              m.setAttribute('aria-pressed', true);
              m.textContent = 'Arrêter';
              const fin = k + 7;
              tic = setInterval(() => {
                k += 0.08;
                const v = (Math.sin(k * 1.7) > -0.55 ? 1 : 0.08) * (0.2 + 0.8 * Math.abs(Math.sin(k * 7.3) * Math.sin(k * 2.1 + 1)));
                const i = document.createElement('i');
                i.style.height = `${Math.round(v * 70)}px`;
                w.append(i);
                if (w.childElementCount > 60) w.firstElementChild.remove();
                o.textContent = `0:${String(Math.floor(k) % 60).padStart(2, '0')}`;
                if (k > fin) arret();
              }, 80);
            };
            m.addEventListener('click', () => (tic ? arret() : parle()));
            const d = setTimeout(parle, 600);
            return () => { clearTimeout(d); clearInterval(tic); };
          },
        },
        {
          id: 'ondes', name: 'Ondes entendues', idea: 'Les arcs s’allument du micro vers toi : plus tu parles fort, plus loin ils vont.',
          html: `<div class="z"><button class="m"><svg viewBox="0 0 120 72" aria-hidden="true"><rect x="10" y="8" width="20" height="38" rx="10"/><path class="pied" d="M3 34a17 17 0 0 0 34 0M20 51v13M9 64h22"/><path style="--s:.12" d="M42 24a17 17 0 0 1 0 24"/><path style="--s:.32" d="M56 16a29 29 0 0 1 0 40"/><path style="--s:.52" d="M70 9a40 40 0 0 1 0 54"/><path style="--s:.7" d="M84 2a51 51 0 0 1 0 68"/></svg><span class="t">Parler</span></button></div>`,
          css: `
.m { display: grid; justify-items: center; gap: 12px; padding: 14px 18px; border: 0; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.m:hover { background: var(--sunken); }
svg { width: 150px; height: 90px; overflow: visible; }
rect { fill: none; stroke: var(--ink); stroke-width: 3; transition: fill 160ms; }
[aria-pressed=true] rect { fill: var(--ink); }
path { fill: none; stroke: var(--accent); stroke-width: 6; stroke-linecap: round; opacity: calc((var(--n, 0) - var(--s)) * 12); }
[aria-pressed=false] path { opacity: 1; stroke: var(--line); stroke-width: 2; }
svg .pied { opacity: 1; stroke: var(--ink); stroke-width: 3; }
${CALME}`,
          js: ecoute,
        },
        {
          id: 'remplit', name: 'Micro qui se remplit', idea: 'Un gros micro : le niveau monte dedans comme dans une jauge.',
          html: `<div class="z"><button class="m"><span class="c"><i></i></span><span class="p"></span><span class="t">Parler</span></button></div>`,
          css: `
.m { display: grid; justify-items: center; padding: 6px 20px; border: 0; background: none; font-weight: 600; cursor: pointer; border-radius: var(--r); }
.c { position: relative; width: 62px; height: 104px; border: 3px solid var(--ink); border-radius: 31px; overflow: hidden; background: repeating-linear-gradient(0deg, transparent 0 17px, var(--line) 17px 18.5px); }
.c i { position: absolute; inset: 0; background: var(--accent); transform: translateY(calc(100% - var(--n, 0) * 100%)); transition: transform 180ms cubic-bezier(.3, 1.4, .5, 1); }
.p { width: 88px; height: 44px; margin-top: -40px; border: 3px solid var(--ink); border-top: 0; border-radius: 0 0 44px 44px; }
.t { margin-top: 14px; padding-top: 12px; position: relative; }
.t::before { content: ""; position: absolute; left: 50%; top: -14px; width: 3px; height: 18px; margin-left: -1.5px; background: var(--ink); }
.m:active .c { transform: translateY(2px); }
${CALME}`,
          js: ecoute,
        },
        {
          id: 'mots', name: 'La voix grossit les mots', idea: 'Le texte entendu s’écrit en direct, plus gros quand tu parles plus fort.',
          html: `<div class="z"><p role="status"></p><button class="m" aria-pressed="false">Parler</button></div>`,
          css: `
.z { display: grid; gap: 14px; width: 100%; max-width: 230px; }
p { display: flex; flex-wrap: wrap; align-items: baseline; align-content: flex-end; gap: 0 7px; height: 118px; margin: 0; line-height: 1.1; font-weight: 700; }
p span { font-size: calc(17px + var(--f) * 22px); animation: sort 180ms cubic-bezier(.3, 1.7, .5, 1) both; }
p:empty::before { content: "Dis ce qu’il te faut"; font-size: 17px; font-weight: 400; color: var(--muted); }
.m { min-height: 48px; border: 0; border-radius: 24px; background: var(--ink); color: var(--surface); font-weight: 600; cursor: pointer; }
.m[aria-pressed=true] { background: var(--alert); color: var(--alert-ink); }
@keyframes sort { from { transform: scale(.5); opacity: 0; } }
${CALME}`,
          js(root) {
            const p = root.querySelector('p'), m = root.querySelector('.m');
            const dit = [['Mets', 0.2], ['la', 0], ['revue', 0.8], ['jeudi,', 1], ['pour', 0.1], ['quatre', 0.75]];
            let tic, i = 0;
            const arret = () => { clearInterval(tic); tic = 0; m.setAttribute('aria-pressed', false); m.textContent = 'Redire'; };
            const parle = () => {
              p.textContent = ''; i = 0;
              m.setAttribute('aria-pressed', true); m.textContent = 'J’écoute';
              tic = setInterval(() => {
                if (i >= dit.length) { arret(); return; }
                const s = Object.assign(document.createElement('span'), { textContent: dit[i][0] });
                s.style.setProperty('--f', dit[i][1]);
                p.append(s, ' ');
                i++;
              }, 340);
            };
            m.addEventListener('click', () => (tic ? arret() : parle()));
            const d = setTimeout(parle, 600);
            return () => { clearTimeout(d); clearInterval(tic); };
          },
        },
        {
          id: 'corde', name: 'Corde vibrante', idea: 'Une seule ligne, tendue au repos, qui vibre avec la voix. Le micro tient dans une ligne de texte.',
          html: `<div class="z"><button class="m" aria-pressed="false" aria-label="Parler"><svg viewBox="0 0 220 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 35H220"/></svg><span>Touche la corde</span></button></div>`,
          css: `
.z { width: 100%; }
.m { display: grid; justify-items: center; width: 100%; padding: 8px 0; border: 0; border-radius: var(--r); background: none; font-size: 15px; cursor: pointer; }
svg { width: 100%; height: 90px; overflow: visible; }
path { fill: none; stroke: var(--ink); stroke-width: 2.5; vector-effect: non-scaling-stroke; }
.m[aria-pressed=true] path { stroke: var(--accent); stroke-width: 4; }
${CALME}`,
          js(root) {
            const m = root.querySelector('.m'), p = root.querySelector('path'), t = root.querySelector('span'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let image = 0, on = false, force = 0, debut = 0;
            const dessine = (ms) => {
              const k = (ms - debut) / 1000;
              if (on && k > 7) met(false);
              const but = on ? (Math.sin(k * 1.7) > -0.55 ? 1 : 0.1) * (0.35 + 0.65 * Math.abs(Math.sin(k * 3.1))) : 0;
              force += (but - force) * 0.12;
              const vit = calme ? 0 : ms / 45;
              let d = 'M0 35';
              for (let x = 5; x <= 220; x += 5) d += `L${x} ${(35 + Math.sin((x / 220) * Math.PI) * Math.sin((x / 220) * Math.PI * 5) * Math.cos(vit) * 31 * force).toFixed(1)}`;
              p.setAttribute('d', d);
              image = on || force > 0.01 ? requestAnimationFrame(dessine) : 0;
            };
            const met = (o) => { on = o; m.setAttribute('aria-pressed', o); m.setAttribute('aria-label', o ? 'Arrêter' : 'Parler'); t.textContent = o ? 'J’écoute' : 'Touche la corde'; if (o) debut = performance.now(); if (!image) image = requestAnimationFrame(dessine); };
            m.addEventListener('click', () => met(!on));
            const d = setTimeout(() => met(true), 600);
            return () => { clearTimeout(d); cancelAnimationFrame(image); };
          },
        },
        {
          id: 'interrupteur', name: 'Interrupteur', idea: 'Coupé ou à l’écoute, écrit en toutes lettres : aucun doute sur ce que le micro entend.',
          html: `<div class="z"><button class="m"><span class="k"></span><span class="x">Coupé</span><span class="x">J’écoute</span></button><div class="v" aria-hidden="true"><i></i></div></div>`,
          css: `
.z { display: grid; gap: 14px; width: 100%; max-width: 220px; }
.m { position: relative; display: grid; grid-template-columns: 1fr 1fr; align-items: center; height: 60px; padding: 0; border: 2px solid var(--ink); border-radius: var(--r); background: var(--sunken); font-weight: 600; cursor: pointer; }
.k { position: absolute; inset: 4px 50% 4px 4px; border-radius: calc(var(--r) - 2px); background: var(--ink); transition: transform 160ms cubic-bezier(.7, 0, .2, 1), background-color 160ms; }
.m[aria-pressed=true] .k { transform: translateX(100%); background: var(--accent); }
.x { position: relative; transition: color 160ms; }
.m[aria-pressed=false] .x:nth-child(2) { color: var(--surface); } .m[aria-pressed=true] .x:nth-child(3) { color: var(--accent-ink); }
.v { height: 6px; background: var(--line); }
.v i { display: block; height: 100%; background: var(--ink); transform: scaleX(var(--n, 0)); transform-origin: 0 0; transition: transform 90ms linear; }
${CALME}`,
          js: ecoute,
        },
      ],
    },
    {
      id: 'avatar', name: 'Avatar et postures', size: 's',
      spec: 'Il change de posture en 220 ms (repos, écoute, parole) et s’incline de 7° quand il réfléchit.',
      trigger: 'touche une posture ; les quatre passent une fois à l’arrivée',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Une tête simple qui s’avance, s’incline et parle.',
          html: `<div class="z"><div class="a"><div class="t"><i></i><i></i><b></b></div></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
.t { position: relative; width: 92px; height: 92px; border-radius: 50%; background: var(--accent); transition: transform 220ms var(--ease); }
.t i, .t b { position: absolute; background: var(--accent-ink); transition: transform 220ms var(--ease), height 220ms var(--ease); }
.t i { top: 36px; left: 26px; width: 9px; height: 9px; border-radius: 5px; } .t i + i { left: 57px; }
.t b { left: 35px; top: 59px; width: 22px; height: 4px; border-radius: 9px; }
[data-p=ecoute] .t { transform: scale(1.1); } [data-p=ecoute] .t i { height: 14px; transform: translateY(-3px); }
[data-p=reflexion] .t { transform: rotate(7deg); } [data-p=reflexion] .t i { transform: translate(5px, -7px); } [data-p=reflexion] .t b { transform: translateX(6px) scaleX(.6); }
[data-p=parole] .t b { animation: parle 420ms ease-in-out infinite alternate; }
@keyframes parle { from { height: 4px; } to { height: 16px; } }
${CALME}`,
          js: postures,
        },
        {
          id: 'yeux', name: 'Deux yeux', idea: 'Juste un regard : à moitié fermé, grand ouvert, en l’air, ou plissé quand il parle.',
          html: `<div class="z"><div class="a"><div class="y"><i></i></div><div class="y"><i></i></div></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
.a { gap: 12px; }
.y { position: relative; width: 50px; height: 72px; border-radius: 25px; background: var(--ink); overflow: hidden; clip-path: inset(50% 0 0 0 round 0 0 25px 25px); transition: clip-path 260ms cubic-bezier(.3, 1.5, .5, 1); }
.y i { position: absolute; left: 14px; top: 38px; width: 22px; height: 22px; border-radius: 50%; background: var(--surface); transition: transform 260ms cubic-bezier(.3, 1.5, .5, 1); }
[data-p=ecoute] .y { clip-path: inset(0 0 0 0 round 25px); } [data-p=ecoute] .y i { transform: translateY(-13px) scale(1.25); }
[data-p=reflexion] .y { clip-path: inset(12% 0 0 0 round 25px); } [data-p=reflexion] .y i { transform: translate(9px, -24px) scale(.8); animation: cherche 1.8s ease-in-out infinite; }
[data-p=parole] .y { clip-path: inset(0 0 42% 0 round 25px 25px 0 0); animation: plisse 460ms ease-in-out infinite alternate; } [data-p=parole] .y i { transform: translateY(-16px); }
@keyframes cherche { 0%, 40%, 100% { transform: translate(9px, -24px) scale(.8); } 50%, 90% { transform: translate(-9px, -24px) scale(.8); } }
@keyframes plisse { to { transform: translateY(-5px); } }
${CALME}`,
          js: postures,
        },
        {
          id: 'boite', name: 'Boîte', idea: 'Fermée au repos, elle lève son couvercle pour écouter, tressaute pour réfléchir et claque pour parler.',
          html: `<div class="z"><div class="a"><svg viewBox="0 0 120 110" aria-hidden="true"><g class="v"><path d="M46 28v-12M60 26v-14M74 28v-12"/></g><g class="c"><path d="M24 34h72v12H24z"/><path d="M50 28h20v6H50z"/></g><path class="k" d="M28 50h64v48H28z"/><path class="n" d="M48 66h24"/></svg></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
svg { width: 126px; height: 116px; overflow: visible; }
.k, .c { fill: var(--ink); } .n { fill: none; stroke: var(--surface); stroke-width: 6; stroke-linecap: round; }
.c { transform-origin: 92px 46px; transition: transform 260ms cubic-bezier(.3, 1.6, .5, 1); }
.v path { fill: none; stroke: var(--ink); stroke-width: 3.5; stroke-linecap: round; opacity: 0; }
[data-p=ecoute] .c { transform: rotate(26deg); }
[data-p=reflexion] .c { animation: tressaute 380ms linear infinite; }
[data-p=reflexion] .v path { opacity: 1; animation: monte 1.5s linear infinite; } .v path:nth-child(2) { animation-delay: -.5s !important; } .v path:nth-child(3) { animation-delay: -1s !important; }
[data-p=parole] .c { animation: claque 340ms ease-in-out infinite alternate; }
@keyframes tressaute { 0%, 100% { transform: none; } 25% { transform: translateY(-3px) rotate(-2deg); } 60% { transform: translateY(-1px) rotate(2deg); } }
@keyframes monte { from { transform: translateY(10px); opacity: 0; } 40% { opacity: 1; } to { transform: translateY(-14px); opacity: 0; } }
@keyframes claque { from { transform: translateY(0); } to { transform: translateY(-13px) rotate(5deg); } }
${CALME}
@media (prefers-reduced-motion: reduce) { [data-p=reflexion] .v path { animation: none; } [data-p=parole] .c { animation: none; transform: translateY(-11px); } }`,
          js: postures,
        },
        {
          id: 'pile', name: 'Pile de fiches', idea: 'La pile dort à plat, se dresse pour écouter, gonfle en réfléchissant et salue en parlant.',
          html: `<div class="z"><div class="a"><div class="q"><div class="b"><i></i><i></i><i></i></div></div></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
.q { display: grid; justify-items: center; transform-origin: 50% 100%; transition: transform 320ms cubic-bezier(.3, 1.6, .5, 1); }
.b { position: relative; width: 112px; height: 84px; transform-origin: 50% 100%; transform: scaleY(.6); transition: transform 320ms cubic-bezier(.3, 1.6, .5, 1); }
.b i { position: absolute; width: 90px; height: 54px; border: 2.500px solid var(--ink); border-radius: 6px; background: linear-gradient(var(--ink) 0 0) 10px 24px / 56px 3px no-repeat, linear-gradient(var(--ink) 0 0) 10px 35px / 40px 3px no-repeat, linear-gradient(var(--accent) 0 0) 0 0 / 100% 14px no-repeat, var(--surface); }
.b i:nth-child(1) { left: 22px; top: 0; } .b i:nth-child(2) { left: 11px; top: 15px; } .b i:nth-child(3) { left: 0; top: 30px; }
[data-p=ecoute] .b { transform: scaleY(1.12); } [data-p=ecoute] .q { transform: rotate(-9deg); }
[data-p=reflexion] .b { transform: none; } [data-p=reflexion] .b i { animation: gonfle 1.2s ease-in-out infinite; } [data-p=reflexion] .b i:nth-child(2) { animation-delay: .2s; } [data-p=reflexion] .b i:nth-child(3) { animation-delay: .4s; }
[data-p=parole] .b { transform: none; } [data-p=parole] .q { animation: salue 900ms ease-in-out infinite; }
@keyframes gonfle { 0%, 60%, 100% { transform: none; } 30% { transform: scale(1.28); } }
@keyframes salue { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(11deg) translateY(-3px); } 50% { transform: none; } 75% { transform: rotate(-11deg) translateY(-3px); } }
${CALME}
@media (prefers-reduced-motion: reduce) { [data-p=parole] .q { animation: none; transform: rotate(9deg); } }`,
          js: postures,
        },
        {
          id: 'trait', name: 'Un seul trait', idea: 'Une ligne de stylo qui devient oreille, boucle ou voix. Se dessine dans n’importe quelle taille.',
          html: `<div class="z"><div class="a"><svg viewBox="-60 -44 120 88" aria-hidden="true"><path/></svg></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
svg { width: 150px; height: 110px; overflow: visible; }
path { fill: none; stroke: var(--ink); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }`,
          js(root) {
            const z = root.querySelector('.z'), b = [...root.querySelectorAll('.n button')], d = root.querySelector('[role=status]'), p = root.querySelector('path'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const N = 48;
            const O = [[-4, 12], [6, 2], [9, -9], [2, -17], [-8, -13], [-10, -2], [-17, -10], [-14, -28], [2, -37], [19, -30], [23, -12], [16, 3], [6, 14], [3, 29], [-8, 36], [-18, 29]];
            const oreille = (t) => {
              const x = t * (O.length - 1), i = Math.min(O.length - 2, Math.floor(x)), u = x - i;
              const [a, b, c, e] = [O[Math.max(0, i - 1)], O[i], O[i + 1], O[Math.min(O.length - 1, i + 2)]];
              return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u * u * u));
            };
            // Chaque posture est une courbe de t (0 à 1) et du temps ; le trait passe de l’une à l’autre point par point.
            const forme = {
              repos: (t) => [-48 + t * 96, Math.sin(t * Math.PI) * 5],
              ecoute: (t) => oreille(t),
              reflexion: (t, s) => { const a = t * Math.PI * 4 + s * 2.4; return [-36 + t * 72 + Math.cos(a) * 15, Math.sin(a) * 24]; },
              parole: (t, s) => [-50 + t * 100, Math.sin(t * 19 - s * 9) * Math.sin(t * Math.PI) * (14 + 16 * Math.abs(Math.sin(s * 3.7)))],
            };
            const pts = Array.from({ length: N + 1 }, (_, i) => forme.repos(i / N));
            let image = 0, t;
            const dessine = (ms) => {
              const s = calme ? 0.4 : ms / 1000, f = forme[z.dataset.p];
              let reste = 0;
              pts.forEach((q, i) => { const c = f(i / N, s); for (const k of [0, 1]) { const e = c[k] - q[k]; reste = Math.max(reste, Math.abs(e)); q[k] += e * (calme ? 1 : 0.2); } });
              p.setAttribute('d', `M${pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}`);
              image = !calme && (reste > 0.1 || z.dataset.p === 'reflexion' || z.dataset.p === 'parole') ? requestAnimationFrame(dessine) : 0;
            };
            const va = (x) => { z.dataset.p = x.value; b.forEach((y) => y.setAttribute('aria-pressed', y === x)); d.textContent = x.textContent; if (!image) image = requestAnimationFrame(dessine); };
            b.forEach((x) => x.addEventListener('click', () => { clearTimeout(t); va(x); }));
            va(b[0]);
            const suite = (i) => { t = setTimeout(() => { va(b[i % 4]); if (i < 4) suite(i + 1); }, i === 1 ? 900 : 1500); };
            if (!calme) suite(1);
            return () => { clearTimeout(t); cancelAnimationFrame(image); };
          },
        },
        {
          id: 'points', name: 'Quatre points', idea: 'Quatre points qui se rangent autrement : en ligne, en carré, en ronde, en barres.',
          html: `<div class="z"><div class="a"><div class="d"><i></i><i></i><i></i><i></i></div></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
.d { position: relative; width: 20px; height: 20px; }
.d i { position: absolute; inset: 0; border-radius: 10px; background: var(--accent); transform: translate(var(--x), var(--y)); transition: transform 300ms cubic-bezier(.3, 1.4, .5, 1), inset 300ms; }
.d i:nth-child(1) { --x: -42px; --y: 0px; } .d i:nth-child(2) { --x: -14px; --y: 0px; } .d i:nth-child(3) { --x: 14px; --y: 0px; } .d i:nth-child(4) { --x: 42px; --y: 0px; }
[data-p=ecoute] .d i { inset: -9px; border-radius: 19px; } [data-p=ecoute] .d i:nth-child(1) { --x: -21px; --y: -21px; } [data-p=ecoute] .d i:nth-child(2) { --x: 21px; --y: -21px; } [data-p=ecoute] .d i:nth-child(3) { --x: -21px; --y: 21px; } [data-p=ecoute] .d i:nth-child(4) { --x: 21px; --y: 21px; }
[data-p=reflexion] .d { animation: ronde 1.6s linear infinite; } [data-p=reflexion] .d i:nth-child(1) { --x: 0px; --y: -34px; } [data-p=reflexion] .d i:nth-child(2) { --x: 34px; --y: 0px; } [data-p=reflexion] .d i:nth-child(3) { --x: 0px; --y: 34px; } [data-p=reflexion] .d i:nth-child(4) { --x: -34px; --y: 0px; }
[data-p=parole] .d i { animation: barre 380ms ease-in-out infinite alternate; } [data-p=parole] .d i:nth-child(2) { animation-delay: -210ms; } [data-p=parole] .d i:nth-child(3) { animation-delay: -90ms; } [data-p=parole] .d i:nth-child(4) { animation-delay: -300ms; }
@keyframes ronde { to { rotate: 1turn; } }
@keyframes barre { from { inset: -4px 0; } to { inset: -36px 0; } }
${CALME}`,
          js: postures,
        },
        {
          id: 'forme', name: 'Forme et mot', idea: 'Une seule tache de couleur change de contour et dit son état en toutes lettres.',
          html: `<div class="z"><div class="a"><div class="f"></div><div class="m" aria-hidden="true"><span>Prêt</span><span>J’écoute</span><span>Je cherche</span><span>Voilà</span></div></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
.f { position: absolute; width: 74px; height: 74px; border-radius: 50%; background: var(--accent); transition: width 360ms cubic-bezier(.5, 0, .2, 1.2), height 360ms cubic-bezier(.5, 0, .2, 1.2), border-radius 360ms, rotate 360ms cubic-bezier(.5, 0, .2, 1.2); }
.m { position: relative; display: grid; color: var(--accent-ink); font-weight: 700; }
.m span { grid-area: 1 / 1; text-align: center; opacity: 0; transition: opacity 120ms; }
[data-p=repos] .m span:nth-child(1), [data-p=ecoute] .m span:nth-child(2), [data-p=reflexion] .m span:nth-child(3), [data-p=parole] .m span:nth-child(4) { opacity: 1; transition: opacity 200ms 160ms; }
[data-p=ecoute] .f { width: 112px; height: 112px; }
[data-p=reflexion] .f { width: 108px; height: 108px; border-radius: 14px; rotate: 45deg; animation: penche 1.6s ease-in-out 360ms infinite alternate; }
[data-p=parole] .f { width: 160px; height: 84px; border-radius: 42px 42px 42px 4px; }
@keyframes penche { from { rotate: 45deg; } to { rotate: 135deg; } }
${CALME}`,
          js: postures,
        },
        {
          id: 'molette', name: 'Molette', idea: 'Éteint, il pointe en bas ; il tourne d’un cran pour écouter, fait le tour pour chercher, oscille pour parler.',
          html: `<div class="z"><div class="a"><div class="q"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><b></b></div></div>${POSTURES}</div>`,
          css: `
${POSTURES_CSS}
.q { position: relative; width: 132px; height: 132px; }
.q i { --k: calc((var(--n) - 5) * 30deg); position: absolute; left: 63px; top: 55px; width: 6px; height: 16px; border-radius: 1px; background: color-mix(in srgb, var(--ink) 24%, var(--surface)); transform: rotate(var(--k)) translateY(-58px); }
.q i:nth-child(1) { --n: 1; } .q i:nth-child(2) { --n: 2; } .q i:nth-child(3) { --n: 3; } .q i:nth-child(4) { --n: 4; } .q i:nth-child(5) { --n: 5; } .q i:nth-child(6) { --n: 6; } .q i:nth-child(7) { --n: 7; } .q i:nth-child(8) { --n: 8; } .q i:nth-child(9) { --n: 9; }
.q b { position: absolute; inset: 24px; border-radius: 50%; background: var(--ink); transition: rotate 200ms cubic-bezier(.3, 1.8, .5, 1); }
.q b::after { content: ""; position: absolute; left: calc(50% - 5px); top: 7px; width: 10px; height: 30px; border-radius: 2px; background: var(--surface); }
[data-p=repos] .q b { rotate: -180deg; }
[data-p=ecoute] .q b { rotate: 0deg; } [data-p=ecoute] .q i:nth-child(-n + 5) { background: var(--accent); }
[data-p=reflexion] .q b { animation: tour 1.8s steps(12, end) infinite; }
[data-p=parole] .q b { background: var(--accent); animation: dit 300ms ease-in-out infinite alternate; } [data-p=parole] .q b::after { background: var(--accent-ink); }
[data-p=parole] .q i { background: var(--accent); animation: bat 300ms calc(var(--n) * -70ms) ease-in-out infinite alternate; }
@keyframes tour { to { rotate: 1turn; } }
@keyframes dit { from { rotate: -26deg; } to { rotate: 26deg; } }
@keyframes bat { from { height: 8px; } to { height: 16px; } }
${CALME}`,
          js: postures,
        },
      ],
    },
    {
      id: 'activite', name: 'Activité en cours', size: 's',
      spec: 'Les barres du niveau sonore ondulent : 0,2 s de décalage, 1,6 s par cycle, 0,7 s quand une voix parle.',
      trigger: 'laisse tourner, ou Rejouer',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Cinq barres qui ondulent, plus vite quand une voix parle.',
          html: `<div class="z"><div class="b" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><button class="bt" aria-pressed="false">Une voix parle</button></div>`,
          css: `
.z { display: grid; justify-items: center; gap: 22px; }
.b { display: flex; align-items: center; gap: 5px; height: 44px; }
.b i { width: 6px; height: 44px; border-radius: 3px; background: var(--accent); animation: onde var(--t, 1.6s) ease-in-out infinite; }
.b i:nth-child(2) { animation-delay: .2s; } .b i:nth-child(3) { animation-delay: .4s; } .b i:nth-child(4) { animation-delay: .6s; } .b i:nth-child(5) { animation-delay: .8s; }
.voix { --t: .7s; }
@keyframes onde { 0%, 100% { transform: scaleY(.25); } 50% { transform: none; } }
${BT}
.bt[aria-pressed=true] { background: var(--ink); color: var(--surface); }
${CALME}`,
          js(root) {
            const b = root.querySelector('.bt');
            b.addEventListener('click', () => b.setAttribute('aria-pressed', root.querySelector('.b').classList.toggle('voix')));
          },
        },
        {
          id: 'etapes', name: 'Ce qu’il fait', idea: 'Chaque étape s’écrit quand elle commence et se coche quand elle finit ; on peut arrêter.',
          html: `<div class="z"><ol></ol><button class="bt">Arrêter</button><span class="sr" role="status"></span></div>`,
          css: `
.z { width: 100%; max-width: 230px; }
ol { list-style: none; height: 122px; margin: 0 0 12px; padding: 0; }
li { display: grid; grid-template-columns: 24px 1fr; align-items: center; height: 40px; font-size: 15px; animation: vient 240ms var(--ease) both; }
li::before { content: ""; width: 12px; height: 12px; border: 2.5px solid var(--ink); border-right-color: transparent; border-radius: 50%; animation: tourne 800ms linear infinite; }
li.fait { color: var(--muted); } li.fait::before { width: 13px; height: 7px; margin-top: -4px; border: solid var(--ok); border-width: 0 0 3px 3px; border-radius: 0; animation: none; rotate: -45deg; }
li.stop::before { border-color: var(--alert); border-radius: 0; animation: none; }
@keyframes vient { from { opacity: 0; transform: translateY(8px); } }
@keyframes tourne { to { rotate: 1turn; } }
${BT}
${SR}
${CALME}`,
          js(root) {
            const ol = root.querySelector('ol'), b = root.querySelector('.bt'), s = root.querySelector('[role=status]');
            const mots = ['Je lis tes fiches', 'Je regarde le stock', 'Je compose jeudi'];
            let i = 0, t = 0;
            const fin = (cls, dit) => { clearTimeout(t); t = 0; if (cls) ol.lastElementChild?.classList.add(cls); b.textContent = 'Recommencer'; s.textContent = dit; };
            const suite = () => {
              ol.lastElementChild?.classList.add('fait');
              if (i >= mots.length) { fin('', 'Terminé'); return; }
              ol.append(Object.assign(document.createElement('li'), { textContent: mots[i++] }));
              t = setTimeout(suite, 1500);
            };
            b.addEventListener('click', () => { if (t) { fin('stop', 'Arrêté'); return; } ol.textContent = ''; i = 0; b.textContent = 'Arrêter'; suite(); });
            suite();
            return () => clearTimeout(t);
          },
        },
        {
          id: 'phrase', name: 'Phrase qui tourne', idea: 'Une seule ligne de texte, le verbe change : discret, tient dans un en-tête.',
          html: `<div class="z" role="status" aria-label="L’assistant travaille"><span>Je</span><div class="v" aria-hidden="true"><div><i>cherche</i><i>compare</i><i>compte</i><i>range</i><i>cherche</i></div></div></div>`,
          css: `
.z { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 27px; letter-spacing: -.01em; }
.v { height: 44px; overflow: hidden; }
.v div { animation: tourne 5.6s cubic-bezier(.8, 0, .2, 1) infinite; }
.v i { display: block; height: 44px; font-style: normal; font-weight: 700; line-height: 44px; }
@keyframes tourne { 0%, 18% { transform: none; } 25%, 43% { transform: translateY(-44px); } 50%, 68% { transform: translateY(-88px); } 75%, 93% { transform: translateY(-132px); } 100% { transform: translateY(-176px); } }
${CALME}`,
        },
        {
          id: 'compte', name: 'Compteur', idea: 'Un vrai nombre qui avance : on sait si c’est presque fini.',
          html: `<div class="z" role="progressbar" aria-label="Fiches lues" aria-valuemin="0" aria-valuemax="64"><p><b>0</b> <span>sur 64 fiches lues</span></p><div class="j"><i></i></div></div>`,
          css: `
.z { width: 100%; max-width: 220px; }
p { margin: 0 0 12px; font-size: 15px; }
b { display: block; font-size: 64px; line-height: 1; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.j { height: 6px; background: var(--line); }
.j i { display: block; height: 100%; background: var(--accent); transform: scaleX(var(--p, 0)); transform-origin: 0 0; transition: transform 160ms linear; }`,
          js(root) {
            const z = root.querySelector('.z'), b = root.querySelector('b'), s = root.querySelector('span');
            let n = 0, t;
            const suite = () => {
              // Par paquets inégaux, comme une vraie lecture.
              n = Math.min(64, n + 1 + ((n * 7) % 4));
              b.textContent = n;
              z.setAttribute('aria-valuenow', n);
              z.style.setProperty('--p', n / 64);
              if (n < 64) t = setTimeout(suite, 90 + ((n * 37) % 180)); else s.textContent = 'fiches lues, c’est fini';
            };
            t = setTimeout(suite, 400);
            return () => clearTimeout(t);
          },
        },
        {
          id: 'jours', name: 'Jour après jour', idea: 'Il avance dans la semaine sous tes yeux et remplit chaque jour qu’il a réglé.',
          html: `<div class="z"><div class="s" aria-hidden="true"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i></div><p role="status"></p></div>`,
          css: `
.z { width: 100%; max-width: 230px; }
.s { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; }
.s i { display: grid; place-items: center; height: 54px; border: 1.5px solid var(--muted); font-style: normal; font-size: 15px; font-weight: 600; transition: background-color 200ms, color 200ms, transform 260ms cubic-bezier(.3, 1.6, .5, 1); }
.s .la { transform: translateY(-9px); border: 3px solid var(--ink); }
.s .ok { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
p { margin: 14px 0 0; font-size: 15px; text-align: center; }
${CALME}`,
          js(root) {
            const j = [...root.querySelectorAll('.s i')], p = root.querySelector('p'), noms = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
            let i = -1, t;
            const suite = () => {
              if (i >= 0) j[i].className = 'ok';
              i++;
              if (i === 7) { p.textContent = 'La semaine est prête'; return; }
              j[i].className = 'la';
              p.textContent = `Je règle ${noms[i]}`;
              t = setTimeout(suite, i === 3 ? 1500 : 700);
            };
            suite();
            return () => clearTimeout(t);
          },
        },
        {
          id: 'repere', name: 'Ça tourne à l’atelier', idea: 'Un repère fait le tour d’un cadran, vu de face, sans se presser.',
          html: `<div class="z" role="status"><div class="c" aria-hidden="true"><div class="r"></div><div class="t"><i></i></div></div><span>Ça avance…</span></div>`,
          css: `
.z { display: grid; justify-items: center; gap: 14px; font-size: 15px; }
.c { position: relative; width: 104px; height: 104px; border: 5px solid var(--ink); border-radius: 50%; }
.r { position: absolute; inset: 7px; border-radius: 50%; background: conic-gradient(from 90deg, color-mix(in srgb, var(--accent) 22%, transparent), var(--accent)); animation: tourne 2.4s cubic-bezier(.45, .1, .55, .9) infinite; }
.t { position: absolute; inset: 7px; animation: tourne 2.4s cubic-bezier(.45, .1, .55, .9) infinite; }
.t i { position: absolute; right: 5px; top: 50%; width: 22px; height: 22px; margin-top: -11px; border-radius: 4px; background: var(--surface); border: 3px solid var(--ink); }
@keyframes tourne { to { transform: rotate(1turn); } }
${CALME}`,
        },
        {
          id: 'contour', name: 'Tour du cadre', idea: 'Un trait fait le tour de la réponse qui arrive : l’attente est à l’endroit du résultat.',
          html: `<div class="z"><svg aria-hidden="true"><rect x="2" y="2" rx="6" pathLength="100"/></svg><p role="status">Je prépare jeudi…</p></div>`,
          css: `
.z { position: relative; display: grid; place-items: center; width: 100%; max-width: 230px; height: 118px; background: var(--sunken); border-radius: 8px; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; }
rect { width: calc(100% - 4px); height: calc(100% - 4px); fill: none; stroke: var(--accent); stroke-width: 4; stroke-dasharray: 22 78; animation: court 1.7s linear infinite; transition: stroke-dasharray 500ms; }
.pret rect { stroke-dasharray: 100 0; animation-play-state: paused; }
p { margin: 0; padding: 0 16px; text-align: center; }
.pret p { font-size: 20px; font-weight: 700; line-height: 1.2; animation: pose 260ms 200ms var(--ease) both; }
@keyframes court { to { stroke-dashoffset: -100; } }
@keyframes pose { from { opacity: 0; transform: translateY(6px); } }
${CALME}`,
          js(root) {
            const t = setTimeout(() => { root.querySelector('.z').classList.add('pret'); root.querySelector('p').textContent = 'Revue de projet, 35 min'; }, 5100);
            return () => clearTimeout(t);
          },
        },
        {
          id: 'fiches', name: 'Fiches feuilletées', idea: 'Il feuillette tes fiches une à une, on lit les noms au passage.',
          html: `<div class="z" role="status" aria-label="L’assistant feuillette tes fiches"><div class="f" aria-hidden="true"><i>Bilan</i><i>Budget</i><i>Démo</i><i>Revue</i></div></div>`,
          css: `
.z { display: grid; place-items: center; width: 100%; height: 148px; perspective: 600px; }
.f { position: relative; width: 150px; height: 96px; transform-style: preserve-3d; }
.f i { position: absolute; inset: 0; display: grid; place-items: center; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-style: normal; font-size: 21px; font-weight: 700; transform-origin: 50% 100%; animation: feuille 3.2s infinite both; }
.f i:nth-child(2) { animation-delay: -.8s; } .f i:nth-child(3) { animation-delay: -1.6s; } .f i:nth-child(4) { animation-delay: -2.4s; }
@keyframes feuille {
  0% { transform: translate3d(0, 0, 0); z-index: 4; animation-timing-function: cubic-bezier(.6, 0, .8, .6); }
  16% { transform: translate3d(0, 0, 0) rotateX(-88deg); opacity: 1; z-index: 4; }
  17%, 24% { transform: translate3d(0, -21px, -60px); opacity: 0; z-index: 1; }
  32%, 50% { transform: translate3d(0, -21px, -60px); opacity: 1; z-index: 1; animation-timing-function: var(--ease); }
  58%, 75% { transform: translate3d(0, -14px, -40px); z-index: 2; animation-timing-function: var(--ease); }
  83%, 91% { transform: translate3d(0, -7px, -20px); z-index: 3; animation-timing-function: var(--ease); }
  100% { transform: translate3d(0, 0, 0); z-index: 4; }
}
@media (prefers-reduced-motion: reduce) { .f i { animation: none; } }`,
        },
      ],
    },
  ],
};
