// Section 4 of the inventory, "Attente et délais". Helpers only build strings: each variant stays alone once copied.
const rm = (c) => `\n@media (prefers-reduced-motion: reduce) { ${c}, ${c}::before, ${c}::after, ${c} *, ${c} *::before, ${c} *::after { animation: none !important; transition: none !important; } }`;

// ---- Squelette
const fantome = (inner) => `<div class="s" role="status" aria-label="La recette se charge">${inner}</div>`;
const BLOCS = '<i class="im"></i><i class="t"></i><i class="l"></i><i class="l c"></i>';
const S = `
.s { position: relative; display: grid; gap: 10px; width: min(100%, 250px); }
.s i { display: block; height: 14px; border-radius: 4px; background: color-mix(in srgb, var(--ink) 11%, transparent); }
.s .im { height: auto; aspect-ratio: 16 / 9; border-radius: var(--r); }
.s .t { height: 22px; width: 78%; }
.s .c { width: 46%; }`;
const squelette = {
  id: 'squelette', name: 'Squelette', size: 'm',
  spec: 'La forme de la fiche en gris, balayée par un reflet en boucle de 1,4 s.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un reflet balaie des blocs gris.',
      html: fantome(BLOCS),
      css: `${S}
.s i { background: linear-gradient(100deg, transparent 35%, color-mix(in srgb, var(--surface) 75%, transparent) 50%, transparent 65%) no-repeat 0 / 250% 100% color-mix(in srgb, var(--ink) 11%, transparent); animation: reflet 1.4s linear infinite; }
@keyframes reflet { from { background-position: 100% 0; } to { background-position: 0 0; } }${rm('.s')}`,
    },
    {
      id: 'tour', name: 'Chacun son tour', idea: 'Des cases vides ; une seule s’allume à la fois, de haut en bas : l’œil suit l’ordre de lecture.',
      html: fantome(BLOCS),
      css: `${S}
.s i { border: 1.5px solid var(--line); background: none; animation: tour 1.6s step-end infinite; }
.s i:nth-child(2) { animation-delay: 400ms; } .s i:nth-child(3) { animation-delay: 800ms; } .s i:nth-child(4) { animation-delay: 1.2s; }
@keyframes tour { 0% { border-color: var(--accent); background: var(--accent); } 25% { border-color: var(--line); background: none; } }${rm('.s')}`,
    },
    {
      id: 'patron', name: 'Patron de couture', idea: 'Seulement des contours en pointillé qui avancent : très léger, rien de gris à l’écran.',
      html: fantome('<svg viewBox="0 0 250 226" aria-hidden="true"><rect x="1" y="1" width="248" height="138" rx="6"/><path d="M1 160h190M1 188h248M1 212h110"/></svg>'),
      css: `
.s { width: min(100%, 250px); }
.s svg { display: block; width: 100%; fill: none; stroke: var(--muted); stroke-width: 1.6; stroke-dasharray: 7 6; }
.s path { stroke-width: 2.4; }
.s svg * { animation: pique 700ms linear infinite; }
@keyframes pique { to { stroke-dashoffset: -13; } }${rm('.s')}`,
    },
    {
      id: 'ecrit', name: 'Lignes qui s’écrivent', idea: 'Les lignes poussent comme sous une plume, à des rythmes différents, puis recommencent.',
      html: fantome(BLOCS),
      css: `${S}
.s .im { background: none; border: 1.5px solid var(--line); }
.s i:not(.im) { height: 3px; margin: 9px 0; border-radius: 0; background: var(--ink); transform-origin: 0 50%; animation: ecrit 2.6s cubic-bezier(.5, 0, .3, 1) infinite; }
.s .t:nth-child(2) { height: 8px; margin: 7px 0; }
.s .l { animation-delay: 380ms !important; } .s .c { animation-delay: 860ms !important; }
@keyframes ecrit { 0% { transform: scaleX(0); } 38%, 74% { transform: none; opacity: 1; } 86%, 100% { transform: none; opacity: 0; } }${rm('.s')}`,
    },
    {
      id: 'hachures', name: 'Emplacement réservé', idea: 'Des hachures qui défilent lentement : la place est prise, le contenu arrive.',
      html: fantome(BLOCS),
      css: `${S}
.s i { border: 1.5px solid var(--line); background: repeating-linear-gradient(135deg, var(--line) 0 1.5px, transparent 1.5px 8px) 0 0 / 11.314px 11.314px; animation: file 1.1s linear infinite; }
@keyframes file { to { background-position: 11.314px 0; } }${rm('.s')}`,
    },
    {
      id: 'assiette', name: 'Assiette qui tourne', idea: 'Une assiette vide tourne à la place de la photo : on sait que c’est un plat qui arrive.',
      html: fantome('<svg viewBox="0 0 250 140" aria-hidden="true"><path d="M48 34v18a8 8 0 0 0 16 0V34M56 34v74M198 108V34c10 5 12 26 8 44h-8"/><circle cx="125" cy="70" r="52"/><circle class="g" cx="125" cy="70" r="36"/></svg><i class="t"></i><i class="l"></i>'),
      css: `${S}
.s svg { width: 100%; fill: none; stroke: var(--muted); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.s .g { stroke: var(--accent); stroke-width: 4; stroke-dasharray: 60 53.1; transform-origin: 125px 70px; animation: tourne 1.8s cubic-bezier(.5, .1, .5, .9) infinite; }
.s i { justify-self: center; }
@keyframes tourne { to { transform: rotate(1turn); } }${rm('.s')}`,
    },
    {
      id: 'connu', name: 'Ce qu’on sait déjà', idea: 'Le titre venait de la liste : il est déjà là. Seul ce qui manque attend, par trois points.',
      html: '<div class="s" role="status"><b>Gratin de courge</b><dl><dt>Cuisson</dt><dd aria-label="en attente"><u></u><u></u><u></u></dd><dt>Personnes</dt><dd aria-label="en attente"><u></u><u></u><u></u></dd><dt>Prix</dt><dd aria-label="en attente"><u></u><u></u><u></u></dd></dl></div>',
      css: `
.s { width: min(100%, 250px); }
.s b { display: block; font-size: 26px; line-height: 1.1; letter-spacing: -.02em; }
.s dl { display: grid; grid-template-columns: 1fr auto; margin: 14px 0 0; }
.s dt, .s dd { margin: 0; padding: 10px 0; border-top: 1px solid var(--line); }
.s dd { display: flex; align-items: center; gap: 4px; }
.s u { width: 6px; height: 6px; border-radius: 50%; background: var(--ink); animation: bat 1.2s ease-in-out infinite; }
.s u:nth-child(2) { animation-delay: 150ms; } .s u:nth-child(3) { animation-delay: 300ms; }
@keyframes bat { 0%, 60%, 100% { transform: scale(.5); opacity: .4; } 30% { transform: none; opacity: 1; } }${rm('.s')}`,
    },
    {
      id: 'mosaique', name: 'Carrelage', idea: 'La photo se devine en carreaux qui se retournent au hasard, comme un mur de cuisine.',
      html: fantome(`<div class="m">${Array.from({ length: 28 }, (_, i) => `<u style="--o:${(i * 11) % 28}"></u>`).join('')}</div><i class="t"></i><i class="l c"></i>`),
      css: `${S}
.s .m { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; perspective: 500px; }
.s u { aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, var(--ink) 11%, transparent); animation: vire 3.4s cubic-bezier(.5, 0, .3, 1) calc(var(--o) * -121ms) infinite; }
@keyframes vire { 0%, 100% { transform: none; } 12% { transform: rotateY(180deg); background: var(--accent); } 40% { transform: rotateY(180deg); background: var(--accent); } 52% { transform: rotateY(360deg); } }${rm('.s')}`,
    },
    {
      id: 'niveau', name: 'Bocal qui se remplit', idea: 'La fiche se remplit par le bas, avec le pourcentage : on sait où on en est.',
      html: '<div class="s" role="progressbar" aria-label="La recette se charge" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span><b>0 %</b></div>',
      css: `
.s { --p: 0; position: relative; width: min(100%, 250px); height: 200px; border: 2px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.s span { position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 34%, var(--surface)); border-top: 3px solid var(--accent); transform: translateY(calc(100% - var(--p) * 1%)); transition: transform 500ms cubic-bezier(.3, 1.2, .5, 1); }
.s b { position: absolute; left: 14px; bottom: 10px; font-size: 40px; line-height: 1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }${rm('.s')}`,
      js(root) {
        const s = root.querySelector('.s'), b = root.querySelector('b');
        const steps = [8, 21, 34, 58, 63, 79, 92, 100];
        let k = 0;
        const set = () => { const p = steps[k % 8]; k += 1; s.style.setProperty('--p', p); s.setAttribute('aria-valuenow', p); b.textContent = `${p} %`; };
        set();
        const tick = setInterval(set, 650);
        return () => clearInterval(tick);
      },
    },
  ],
};

// ---- Région occupée
const MENUS = [['Mardi', 'Gratin de courge'], ['Mercredi', 'Soupe de pois cassés'], ['Jeudi', 'Risotto aux cèpes']];
const region = (extra = '', row = (m) => `<span>${m[0]}</span><b>${m[1]}</b>`) => `<div class="z"><div class="r" aria-busy="false">
  <ul>${MENUS.map((m) => `<li>${row(m)}</li>`).join('')}</ul>${extra}
</div><button class="q">Autres idées</button></div>`;
const Z = `
.z { display: grid; gap: 12px; width: min(100%, 300px); }
.r { position: relative; }
.z ul { margin: 0; padding: 0; list-style: none; }
.z li { display: flex; gap: 12px; align-items: center; min-height: 40px; border-bottom: 1px solid var(--line); }
.z li span { width: 74px; color: var(--muted); }
.z li b { font-weight: 600; }
.q { justify-self: start; min-height: 44px; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.q:disabled { opacity: .55; cursor: progress; }`;
const occupe = (root) => {
  const r = root.querySelector('.r'), q = root.querySelector('.q'), names = [...root.querySelectorAll('li b')];
  const sets = [['Dahl de lentilles', 'Poêlée de gnocchis', 'Curry de pois chiches'], ['Gratin de courge', 'Soupe de pois cassés', 'Risotto aux cèpes']];
  let k = 0, timer;
  const go = () => {
    r.setAttribute('aria-busy', 'true');
    q.disabled = true;
    timer = setTimeout(() => {
      names.forEach((n, i) => { n.textContent = sets[k % 2][i]; });
      k += 1;
      r.setAttribute('aria-busy', 'false');
      q.disabled = false;
    }, 3300);
  };
  q.addEventListener('click', go);
  go();
  return () => clearTimeout(timer);
};
const region_ = {
  id: 'region', name: 'Région occupée', size: 'm',
  spec: 'Le contenu passe à 70 % et un trait de 3 px va et vient au-dessus, en 1,1 s.',
  trigger: 'touche « Autres idées » : trois secondes d’attente, puis le menu change',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Le contenu pâlit, un trait va et vient.',
      html: region(),
      css: `${Z}
.r { padding-top: 6px; overflow: hidden; }
[aria-busy=true] ul { opacity: .7; }
[aria-busy=true]::before { content: ""; position: absolute; left: 0; top: 0; width: 30%; height: 3px; background: var(--accent); animation: va 1.1s ease-in-out infinite alternate; }
@keyframes va { to { left: 70%; } }${rm('.z')}`,
      js: occupe,
    },
    {
      id: 'bouton', name: 'Le bouton travaille', idea: 'La liste reste lisible ; toute l’attente se passe dans le bouton qu’on vient de toucher.',
      html: region().replace('Autres idées</button>', '<span>Autres idées</span></button>'),
      css: `${Z}
.q { position: relative; isolation: isolate; overflow: hidden; width: 100%; background: var(--surface); }
.q:disabled { opacity: 1; }
.q:disabled::before { content: ""; position: absolute; inset: 0; background: var(--ink); animation: remplit 3.2s linear; }
@keyframes remplit { from { transform: translateX(-101%); } }
.q span { position: relative; color: white; mix-blend-mode: difference; }
.q:disabled span { font-size: 0; }
.q:disabled span::after { content: "Cherche d’autres idées"; font-size: 16px; }${rm('.z')}`,
      js: occupe,
    },
    {
      id: 'cadre', name: 'Tour du cadre', idea: 'Un trait fait le tour de la zone concernée : on voit exactement ce qui va changer.',
      html: region('<svg aria-hidden="true"><rect x="1.5" y="1.5" rx="6" pathLength="100"/></svg>'),
      css: `${Z}
.r { padding: 6px 14px; border: 1.5px solid var(--line); border-radius: 7px; }
.r li:last-child { border: 0; }
.r svg { position: absolute; inset: -2px; width: calc(100% + 4px); height: calc(100% + 4px); fill: none; opacity: 0; transition: opacity 200ms; pointer-events: none; }
.r rect { width: calc(100% - 3px); height: calc(100% - 3px); stroke: var(--accent); stroke-width: 3; stroke-dasharray: 24 76; }
[aria-busy=true] svg { opacity: 1; }
[aria-busy=true] rect { animation: tour 1.5s linear infinite; }
@keyframes tour { to { stroke-dashoffset: -100; } }${rm('.z')}`,
      js: occupe,
    },
    {
      id: 'ligne', name: 'Ligne par ligne', idea: 'Un curseur s’arrête sur chaque dîner, comme un doigt qui relit la liste.',
      html: region('<i></i>'),
      css: `${Z}
.r i { position: absolute; left: -8px; right: -8px; top: 0; height: 40px; border: 2px solid var(--accent); border-radius: var(--r); opacity: 0; pointer-events: none; }
[aria-busy=true] i { opacity: 1; animation: relit 1.65s cubic-bezier(.7, 0, .2, 1) infinite; }
@keyframes relit { 0%, 22% { transform: none; } 33%, 55% { transform: translateY(100%); } 66%, 88% { transform: translateY(200%); } 100% { transform: none; } }${rm('.z')}`,
      js: occupe,
    },
    {
      id: 'rideau', name: 'Store', idea: 'Un store descend, annonce ce qui se prépare, puis se relève sur le nouveau menu.',
      html: region('<p aria-hidden="true">Nouveau menu<br>dans un instant</p>'),
      css: `${Z}
.r { overflow: hidden; }
.r p { position: absolute; inset: 0; display: grid; place-content: center; margin: 0; border-bottom: 5px solid var(--accent); background: repeating-linear-gradient(var(--ink) 0 19px, color-mix(in srgb, var(--ink) 84%, var(--surface)) 19px 20px); color: var(--surface); font-weight: 600; text-align: center; transform: translateY(-101%); transition: transform 480ms cubic-bezier(.6, 0, .2, 1); }
[aria-busy=true] p { transform: none; transition: transform 620ms cubic-bezier(.3, 1.25, .5, 1); }${rm('.z')}`,
      js: occupe,
    },
    {
      id: 'battre', name: 'Cartes battues', idea: 'Les trois dîners changent de place sans arrêt, comme un jeu qu’on mélange avant de redonner.',
      html: region(),
      css: `${Z}
.z ul { display: grid; gap: 6px; }
.z li { min-height: 42px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
[aria-busy=true] li { animation: a 1.2s cubic-bezier(.6, 0, .3, 1) infinite; }
[aria-busy=true] li:nth-child(2) { animation-name: b; } [aria-busy=true] li:nth-child(3) { animation-name: c; }
@keyframes a { 0% { transform: none; z-index: 2; } 33% { transform: translateY(48px) rotate(1.5deg); } 66% { transform: translateY(96px); } 83% { transform: translate(18px, 48px) rotate(-3deg); } 100% { transform: none; } }
@keyframes b { 0% { transform: none; } 16% { transform: translate(-16px, -24px) rotate(-2deg); } 33% { transform: translateY(-48px); } 66% { transform: none; } 100% { transform: none; } }
@keyframes c { 0%, 33% { transform: none; } 50% { transform: translate(-18px, -48px) rotate(3deg); } 66% { transform: translateY(-96px); } 83% { transform: translate(-14px, -48px) rotate(1deg); } 100% { transform: none; } }${rm('.z')}`,
      js: occupe,
    },
    {
      id: 'nettete', name: 'Mise au point', idea: 'L’ancien menu devient flou, le nouveau revient net : comme un objectif qui se règle.',
      html: region(),
      css: `${Z}
.z ul { transition: filter 420ms var(--ease), transform 420ms var(--ease); }
[aria-busy=true] ul { filter: blur(5px); transform: scale(.985); animation: cherche 1.3s ease-in-out 420ms infinite alternate; }
@keyframes cherche { to { filter: blur(2.5px); } }${rm('.z')}`,
      js: occupe,
    },
    {
      id: 'compte', name: 'Ce qui a été lu', idea: 'Un compteur dit combien de recettes ont été comparées : l’attente montre un travail.',
      html: region('<p role="status"></p>'),
      css: `${Z}
.r { display: grid; }
.r > * { grid-area: 1 / 1; }
.r ul { transition: opacity 200ms; }
.r p { align-self: center; margin: 0; font-size: 15px; line-height: 1.3; opacity: 0; pointer-events: none; }
.r p b { display: block; font-size: 62px; line-height: 1; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
[aria-busy=true] ul { opacity: 0; }
[aria-busy=true] p { opacity: 1; }${rm('.z')}`,
      js(root) {
        const r = root.querySelector('.r'), q = root.querySelector('.q'), p = root.querySelector('p'), names = [...root.querySelectorAll('li b')];
        const sets = [['Dahl de lentilles', 'Poêlée de gnocchis', 'Curry de pois chiches'], ['Gratin de courge', 'Soupe de pois cassés', 'Risotto aux cèpes']];
        p.innerHTML = '<b aria-hidden="true">0</b>recettes comparées sur 128';
        const n = p.firstElementChild;
        let k = 0, tick;
        const go = () => {
          let c = 0;
          n.textContent = 0;
          r.setAttribute('aria-busy', 'true');
          q.disabled = true;
          tick = setInterval(() => {
            c = Math.min(128, c + 1 + Math.floor(Math.random() * 7));
            n.textContent = c;
            if (c < 128) return;
            clearInterval(tick);
            names.forEach((x, i) => { x.textContent = sets[k % 2][i]; });
            k += 1;
            r.setAttribute('aria-busy', 'false');
            q.disabled = false;
          }, 95);
        };
        q.addEventListener('click', go);
        go();
        return () => clearInterval(tick);
      },
    },
    {
      id: 'lettres', name: 'Lettres brassées', idea: 'Les lettres s’agitent puis se calent de gauche à droite sur le nouveau plat.',
      html: region(),
      css: `${Z}
.z li b { font-family: ui-monospace, monospace; font-size: 15px; letter-spacing: -.02em; white-space: pre; }`,
      js(root) {
        const r = root.querySelector('.r'), q = root.querySelector('.q'), names = [...root.querySelectorAll('li b')];
        const sets = [['Dahl de lentilles', 'Gnocchis poêlés', 'Curry pois chiches'], ['Gratin de courge', 'Soupe pois cassés', 'Risotto aux cèpes']];
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const abc = 'abcdefghilmnoprstuvz';
        let k = 0, tick;
        const go = () => {
          r.setAttribute('aria-busy', 'true');
          q.disabled = true;
          let t = 0;
          tick = setInterval(() => {
            t += 1;
            let left = 0;
            names.forEach((x, i) => {
              const goal = sets[k % 2][i], ok = Math.max(0, Math.floor((t - 24 - i * 6) / 1.3));
              if (ok < goal.length) left += 1;
              if (!calm || ok >= goal.length) x.textContent = goal.slice(0, ok) + [...goal.slice(ok)].map((c) => (c === ' ' ? ' ' : abc[Math.floor(Math.random() * abc.length)])).join('');
            });
            if (left) return;
            clearInterval(tick);
            k += 1;
            r.setAttribute('aria-busy', 'false');
            q.disabled = false;
          }, 60);
        };
        q.addEventListener('click', go);
        go();
        return () => clearInterval(tick);
      },
    },
  ],
};

// ---- Délai d'annulation
const annule = (inner) => `<div class="u" data-e="delai">${inner}</div>`;
// --p goes from 1 to 0 in ten seconds; [data-n] shows the seconds left.
const delai = (root) => {
  const u = root.querySelector('.u'), b = root.querySelector('button'), t = root.querySelector('[data-t]'), n = root.querySelector('[data-n]');
  let left, tick;
  const show = (e, text, label) => { u.dataset.e = e; t.textContent = text; b.textContent = label; };
  const paint = () => { u.style.setProperty('--p', left / 10000); const c = String(Math.ceil(left / 1000)); if (n && n.textContent !== c) { n.textContent = c; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; } };
  const start = () => {
    left = 10000;
    show('delai', 'Tomates retirées', 'Annuler');
    paint();
    tick = setInterval(() => {
      if (u.hasAttribute('data-pause') && u.matches(':hover, :focus-within')) return;
      left = Math.max(0, left - 100);
      paint();
      if (!left) { clearInterval(tick); show('fini', 'Retirées pour de bon', 'Remettre'); }
    }, 100);
  };
  b.addEventListener('click', () => {
    clearInterval(tick);
    if (u.dataset.e === 'delai') { left = 10000; paint(); show('annule', 'Tomates sur la liste', 'Retirer'); }
    else if (u.dataset.e === 'annule') start();
    else { left = 10000; paint(); show('annule', 'Tomates sur la liste', 'Retirer'); }
  });
  start();
  return () => clearInterval(tick);
};
const U = `
.u { --p: 1; position: relative; display: flex; align-items: center; gap: 12px; width: min(100%, 310px); min-height: 56px; padding: 6px 6px 6px 16px; }
.u [data-t] { flex: 1; }
.u button { min-width: 88px; min-height: 44px; padding: 0 12px; border: 0; border-radius: var(--r); background: none; font-weight: 700; text-decoration: underline 2px; text-underline-offset: 4px; cursor: pointer; }`;
const TX = '<span data-t role="status">Tomates retirées</span>';
const BT = '<button>Annuler</button>';
const annulation = {
  id: 'annulation', name: 'Délai d’annulation', size: 'm',
  spec: 'Une barre avec « Annuler » et un trait qui se vide régulièrement en 10 s.',
  trigger: 'touche « Annuler » avant la fin, puis « Retirer » pour relancer',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un trait se vide sous la phrase.',
      html: annule(`${TX}${BT}<i></i>`),
      css: `${U}
.u { border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.u i { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--accent); transform: scaleX(var(--p)); transform-origin: 0 50%; transition: transform 100ms linear; }
.u:not([data-e=delai]) i { display: none; }${rm('.u')}`,
      js: delai,
    },
    {
      id: 'bouton', name: 'Bouton qui se vide', idea: 'Le temps restant est dans le bouton : on regarde et on touche au même endroit.',
      html: annule(`${TX}${BT}`),
      css: `${U}
.u { padding-left: 0; }
.u button { min-width: 124px; min-height: 48px; border: 2px solid var(--ink); text-decoration: none; background: linear-gradient(color-mix(in srgb, var(--accent) 38%, var(--surface)) 0 0) no-repeat 100% 0 / calc(var(--p) * 100%) 100%; }
.u:not([data-e=delai]) button { background: none; }`,
      js: delai,
    },
    {
      id: 'rebours', name: 'Compte à rebours', idea: 'Un grand chiffre qui tombe à chaque seconde : aucun doute sur le temps qu’il reste.',
      html: annule(`<b aria-hidden="true"><s data-n>10</s></b>${TX}${BT}`),
      css: `${U}
.u { padding-left: 0; }
.u b { display: grid; place-items: center; width: 62px; height: 56px; overflow: hidden; background: var(--ink); color: var(--surface); border-radius: var(--r); font-size: 34px; line-height: 1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.u s { text-decoration: none; animation: tombe 280ms cubic-bezier(.2, 1.3, .4, 1); }
.u:not([data-e=delai]) b { display: none; }
@keyframes tombe { from { transform: translateY(-110%); } }${rm('.u')}`,
      js: delai,
    },
    {
      id: 'cadre', name: 'Cadre qui se défait', idea: 'Le contour de la barre se découd peu à peu ; quand il n’y en a plus, c’est fait.',
      html: annule(`<svg aria-hidden="true"><rect x="1.5" y="1.5" rx="7" pathLength="100"/></svg>${TX}${BT}`),
      css: `${U}
.u { background: var(--sunken); border-radius: 8px; }
.u svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; pointer-events: none; }
.u rect { width: calc(100% - 3px); height: calc(100% - 3px); stroke: var(--ink); stroke-width: 3; stroke-dasharray: 100 100; stroke-dashoffset: calc(100 - var(--p) * 100); transition: stroke-dashoffset 100ms linear; }
.u[data-e=annule] rect { transition: stroke-dashoffset 500ms var(--ease); }${rm('.u')}`,
      js: delai,
    },
    {
      id: 'grains', name: 'Dix grains', idea: 'Dix points, un par seconde, qui sautent l’un après l’autre : on peut les compter.',
      html: annule(`<span class="g" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</span>${TX}${BT}`),
      css: `${U}
.u { flex-wrap: wrap; gap: 0 12px; padding: 0; }
.g { display: flex; gap: 8px; width: 100%; height: 24px; align-items: end; }
.g i { flex: 1; height: 10px; border-radius: 5px; background: var(--accent); --v: clamp(0, (var(--p) * 10 - var(--k)) * 100, 1); transform: translateY(calc((1 - var(--v)) * -16px)) scale(var(--v)); transition: transform 260ms cubic-bezier(.4, 0, .7, .3); }
.u:not([data-e=delai]) .g { opacity: .3; }${rm('.u')}`,
      js: delai,
    },
    {
      id: 'biffure', name: 'La rature avance', idea: 'L’article reste à sa place, un trait le barre lentement : on l’arrête avant le bout.',
      html: annule('<span class="a"><span>Tomates, 6 pièces</span></span><span data-t role="status" class="h">Tomates retirées</span><button>Annuler</button>'),
      css: `${U}
.u { padding-left: 0; border-block: 1px solid var(--line); }
.a { flex: 1; font-size: 19px; font-weight: 600; transition: opacity 400ms; }
.a > span { background: linear-gradient(var(--alert) 0 0) no-repeat 0 58% / calc((1 - var(--p)) * 100%) 3px; transition: background-size 100ms linear; }
.u[data-e=annule] .a > span { background-size: 0 3px; transition: background-size 260ms var(--ease); }
.u[data-e=fini] .a { opacity: .45; }
.u .h { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }${rm('.u')}`,
      js: delai,
    },
    {
      id: 'fente', name: 'Dans la fente', idea: 'Le ticket descend dans une fente ; « Annuler » le fait ressortir d’un coup.',
      html: annule(`<span class="f"><span>Tomates<small>6 pièces, rayon légumes</small></span></span>${TX}${BT}`),
      css: `${U}
.u { flex-wrap: wrap; gap: 0 12px; padding: 0; }
.f { width: 100%; height: 76px; padding: 0 14px; overflow: hidden; border-bottom: 5px solid var(--ink); }
.f > span { display: block; height: 76px; padding: 12px 16px; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: 4px 4px 0 0; background: var(--sunken); font-size: 19px; font-weight: 700; transform: translateY(calc((1 - var(--p)) * 100%)); transition: transform 100ms linear; }
.f small { display: block; font-size: 14px; font-weight: 400; }
.u[data-e=annule] .f > span { transition: transform 460ms cubic-bezier(.3, 1.4, .5, 1); }${rm('.u')}`,
      js: delai,
    },
    {
      id: 'part', name: 'Part de tarte', idea: 'Une petite tarte qui perd une part par seconde, d’un coup net : tient dans la place d’une icône.',
      html: annule(`<i></i>${TX}${BT}`),
      css: `${U}
.u { min-height: 60px; padding: 6px 10px 6px 12px; border-radius: 30px; background: var(--ink); color: var(--surface); }
.u i { width: 36px; height: 36px; border: 2px solid var(--surface); border-radius: 50%; background: repeating-conic-gradient(var(--ink) 0 4deg, transparent 0 36deg) content-box, conic-gradient(transparent calc(round(down, (1 - var(--p)) * 10, 1) * 36deg), var(--surface) 0) content-box; padding: 3px; -webkit-mask: none; }
.u i { clip-path: circle(50%); }
.u[data-e=fini] i { opacity: .5; }`,
      js: delai,
    },
    {
      id: 'etau', name: 'Qui sait attendre', idea: 'Deux traits se resserrent vers le mot, et s’arrêtent tant que la main est dessus.',
      html: annule(`${TX}<div class="e"><i></i>${BT}<i></i></div>`).replace('class="u"', 'class="u" data-pause'),
      css: `${U}
.u { display: grid; justify-items: center; gap: 0; padding: 0; text-align: center; }
.e { display: flex; align-items: center; gap: 8px; width: 100%; }
.e i { flex: 1; height: 5px; background: var(--ink); transform: scaleX(var(--p)); transform-origin: 100% 50%; transition: transform 100ms linear; }
.e i:last-child { transform-origin: 0 50%; }
.u button { font-size: 20px; text-decoration: none; }
.u[data-e=delai]:is(:hover, :focus-within) .e i { background: var(--accent); height: 9px; }
.u:not([data-e=delai]) .e i { opacity: 0; }${rm('.u')}`,
      js: delai,
    },
  ],
};

// ---- Minuteur de cuisson
// Eight seconds stand for the real cooking time. --p goes from 0 to 1. The sound only starts after a press on the button.
const minuteur = (root) => {
  const w = root.querySelector('.w'), b = root.querySelector('[data-b]'), t = root.querySelector('[data-n]'), s = root.querySelector('[data-s]'), plus = root.querySelector('[data-plus]');
  let total = 8000, left = 5000, tick, bell, stop, audio;
  const paint = () => { const n = Math.ceil(left / 1000); w.style.setProperty('--p', 1 - left / total); w.style.setProperty('--s', n); t.textContent = `0:${String(n).padStart(2, '0')}`; };
  const put = (e, label, said) => { w.dataset.e = e; b.textContent = label; if (s) s.textContent = said; };
  const ring = () => {
    navigator.vibrate?.(200);
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .35);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + .36);
  };
  const quiet = () => { clearInterval(tick); clearInterval(bell); clearTimeout(stop); };
  const run = () => {
    quiet();
    put('marche', 'Pause', 'Cuisson en cours');
    tick = setInterval(() => {
      left = Math.max(0, left - 100);
      paint();
      if (left) return;
      quiet();
      put('fin', 'Arrêter', 'C’est prêt');
      ring();
      bell = setInterval(ring, 1400);
      stop = setTimeout(() => clearInterval(bell), 30000);
    }, 100);
  };
  b.addEventListener('click', () => {
    try { audio ||= new AudioContext(); } catch { /* no sound here: the look and the vibration remain */ }
    if (w.dataset.e === 'marche') { quiet(); put('pause', 'Reprendre', 'En pause'); }
    else if (w.dataset.e === 'fin') { quiet(); total = 8000; left = total; paint(); put('repos', 'Démarrer', 'Prêt à démarrer'); }
    else run();
  });
  plus?.addEventListener('click', () => { left = 4000; total = 8000; paint(); run(); });
  paint();
  put('pause', 'Reprendre', 'En pause');
  return () => { quiet(); audio?.close(); };
};
const four = (inner) => `<div class="w" data-e="pause">${inner}</div>`;
const N = '<b data-n role="timer" aria-label="Temps restant">0:05</b>';
const BB = '<button data-b>Reprendre</button>';
const SR = '<span data-s class="h" role="status"></span>';
const F = `
.w { --p: 0; position: relative; width: min(100%, 290px); }
.w b { font-variant-numeric: tabular-nums; }
.w button { min-height: 44px; padding: 0 16px; border: 1.5px solid currentColor; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.h { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`;
const cuisson = {
  id: 'minuteur', name: 'Minuteur de cuisson', size: 'm',
  spec: 'Une jauge se remplit au fil du temps. À la fin : fond d’alerte, bip toutes les 1,4 s et vibration, 30 s au plus.',
  trigger: 'touche « Reprendre » : la fin arrive en 5 secondes, avec le son',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une jauge fine se remplit, puis tout passe en couleur d’alerte.',
      html: four(`<div class="t"><span>Pâtes</span>${N}${BB}</div><i></i>${SR}`),
      css: `${F}
.w { padding: 10px 12px 14px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.t { display: flex; align-items: center; gap: 12px; }
.t b { flex: 1; font-size: 20px; }
.w i { position: absolute; left: 0; bottom: 0; width: 100%; height: 4px; background: var(--accent); transform: scaleX(var(--p)); transform-origin: 0 50%; transition: transform 100ms linear; }
.w[data-e=fin] { background: var(--alert); color: var(--alert-ink); border-color: var(--alert); }
.w[data-e=fin] i { background: var(--alert-ink); }${rm('.w')}`,
      js: minuteur,
    },
    {
      id: 'casserole', name: 'Casserole', idea: 'L’eau monte dans la casserole ; à la fin elle bout et le couvercle saute.',
      html: four(`<svg viewBox="0 0 150 110" aria-hidden="true"><path class="e" d="M24 40h102v52a12 12 0 0 1-12 12H36a12 12 0 0 1-12-12z"/><g class="q"><circle cx="48" cy="92" r="5"/><circle cx="76" cy="94" r="7"/><circle cx="102" cy="92" r="4"/></g><path d="M24 40h102v52a12 12 0 0 1-12 12H36a12 12 0 0 1-12-12zM24 54H8M126 54h16"/><path class="k" d="M18 38h114M66 28h18M30 38c4-8 14-10 24-10h42c10 0 20 2 24 10"/></svg><div>${N}<span>Pâtes</span>${BB}</div>${SR}`),
      css: `${F}
.w { display: flex; align-items: center; gap: 16px; }
.w div { display: grid; justify-items: start; }
.w b { font-size: 34px; line-height: 1; }
.w span { margin-bottom: 8px; }
.w svg { width: 150px; flex: none; fill: none; stroke: var(--ink); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
.w .e { fill: var(--accent); stroke: none; clip-path: inset(calc(92% - var(--p) * 76%) 0 0); transition: clip-path 100ms linear; }
.q { fill: var(--surface); stroke: none; opacity: 0; }
.w[data-e=fin] .q { opacity: 1; }
.w[data-e=fin] .e { fill: var(--alert); }
.w[data-e=fin] .q circle { animation: bulle 700ms ease-in infinite; }
.w[data-e=fin] .q circle:nth-child(2) { animation-delay: 230ms; } .w[data-e=fin] .q circle:nth-child(3) { animation-delay: 460ms; }
.k { transform-origin: 75px 38px; }
.w[data-e=fin] .k { animation: saute 350ms ease-in-out infinite; }
@keyframes bulle { from { transform: translateY(0); } to { transform: translateY(-40px); } }
@keyframes saute { 25% { transform: translateY(-9px) rotate(-5deg); } 50% { transform: none; } 75% { transform: translateY(-7px) rotate(5deg); } }${rm('.w')}`,
      js: minuteur,
    },
    {
      id: 'cadran', name: 'Minuteur à remontoir', idea: 'Le cadran revient cran par cran sous l’aiguille, puis tremble comme un vrai.',
      html: four(`<div class="d"><div class="c">${Array.from({ length: 8 }, (_, i) => `<u style="--k:${i}"><s>${i || '0'}</s></u>`).join('')}</div>${N}</div>${BB}${SR}`),
      css: `${F}
.w { --s: 5; display: grid; justify-items: center; gap: 12px; }
.d { position: relative; display: grid; place-items: center; width: 164px; height: 164px; margin-top: 12px; border: 3px solid var(--ink); border-radius: 50%; background: var(--surface); }
.d::before { content: ""; position: absolute; left: 50%; top: -14px; margin-left: -9px; border: 9px solid transparent; border-top: 16px solid var(--alert); z-index: 1; }
.c { position: absolute; inset: 0; transform: rotate(calc(var(--s) * -45deg)); transition: transform 260ms cubic-bezier(.4, 2.2, .5, 1); }
.c u { position: absolute; inset: 0; text-align: center; text-decoration: none; transform: rotate(calc(var(--k) * 45deg)); }
.c u::before { content: ""; display: block; width: 3px; height: 12px; margin: 5px auto 2px; background: var(--ink); }
.c s { text-decoration: none; font-weight: 600; }
.d b { font-size: 28px; }
.w[data-e=fin] .d { background: var(--alert); border-color: var(--alert); color: var(--alert-ink); animation: tremble 90ms linear infinite alternate; }
.w[data-e=fin] .c u::before { background: var(--alert-ink); }
@keyframes tremble { from { transform: translateX(-3px) rotate(-2deg); } to { transform: translateX(3px) rotate(2deg); } }${rm('.w')}`,
      js: minuteur,
    },
    {
      id: 'geant', name: 'Chiffres pleins', idea: 'Le temps restant en énorme, qui se remplit : lisible de l’autre côté de la pièce.',
      html: four(`<div class="g">${N}</div>${BB}${SR}`),
      css: `${F}
.w { display: grid; justify-items: center; gap: 10px; padding: 14px; border-radius: var(--r); }
.g b { display: block; font-size: 112px; font-weight: 800; line-height: .9; letter-spacing: -.06em; color: transparent; background: linear-gradient(0deg, var(--ink) calc(var(--p) * 100%), color-mix(in srgb, var(--ink) 22%, transparent) 0); -webkit-background-clip: text; background-clip: text; padding-right: .06em; }
.w button { width: 100%; }
.w[data-e=fin] { animation: alarme 1.4s step-end infinite; }
.w[data-e=fin] .g b { background: none; color: inherit; }
@keyframes alarme { 0% { background: var(--alert); color: var(--alert-ink); } 50% { background: var(--surface); color: var(--ink); } }
@media (prefers-reduced-motion: reduce) { .w[data-e=fin] { animation: none; background: var(--alert); color: var(--alert-ink); } }`,
      js: minuteur,
    },
    {
      id: 'sablier', name: 'Sablier', idea: 'Le sable passe d’un côté à l’autre ; quand il n’y en a plus, le sablier bascule.',
      html: four(`<svg viewBox="0 0 90 140" aria-hidden="true"><g><path class="h1" d="M16 14h58c0 28-20 38-26 54h-6C36 52 16 42 16 14z"/><path class="b1" d="M42 72h6c6 16 26 26 26 54H16c0-28 20-38 26-54z"/><path class="j" d="M45 66v58"/><path d="M16 12c0 34 24 40 24 58S16 94 16 128M74 12c0 34-24 40-24 58s24 24 24 58M8 11h74M8 129h74"/></g></svg><div>${N}<span>Œufs mollets</span>${BB}</div>${SR}`),
      css: `${F}
.w { display: flex; align-items: center; gap: 24px; }
.w svg { width: 96px; flex: none; fill: none; stroke: var(--ink); stroke-width: 4; stroke-linecap: round; }
.w .h1, .w .b1 { fill: var(--accent); stroke: none; transition: clip-path 100ms linear; }
.h1 { clip-path: inset(calc(var(--p) * 100%) 0 0); }
.b1 { clip-path: inset(calc(100% - var(--p) * 88%) 0 0); }
.w .j { stroke: var(--accent); stroke-width: 2.5; stroke-dasharray: 3 5; opacity: 0; }
.w[data-e=marche] .j { opacity: 1; animation: coule 240ms linear infinite; }
.w div { display: grid; justify-items: start; }
.w b { font-size: 34px; line-height: 1; }
.w span { margin-bottom: 8px; }
.w g { transform-origin: 45px 70px; }
.w[data-e=fin] g { animation: bascule 1.4s cubic-bezier(.6, 0, .2, 1.2) infinite; }
.w[data-e=fin] .b1 { fill: var(--alert); }
.w[data-e=fin] b { color: var(--alert); }
@keyframes coule { to { stroke-dashoffset: -8; } }
@keyframes bascule { 0%, 45% { transform: none; } 100% { transform: rotate(1turn); } }${rm('.w')}`,
      js: minuteur,
    },
    {
      id: 'crepe', name: 'Ça dore', idea: 'La crêpe dore avec le temps, puis saute dans la poêle : à retourner.',
      html: four(`<svg viewBox="0 0 210 116" aria-hidden="true"><g class="f"><ellipse class="r" cx="82" cy="82" rx="54" ry="13"/><path class="a" d="M44 80c10-5 22-6 30-3M70 87c14 3 32 1 44-4"/></g><path d="M12 76c4 26 20 32 34 32h72c14 0 30-6 34-32M151 84l52-22"/></svg><div class="t"><span>Crêpe</span>${N}${BB}</div>${SR}`),
      css: `${F}
.w svg { display: block; width: 210px; margin: 0 auto 10px; fill: none; stroke: var(--ink); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
.w .r { stroke: var(--warn); stroke-width: 2; fill: color-mix(in srgb, var(--warn) calc(var(--p) * 88%), var(--surface)); }
.w .a { stroke: var(--ink); stroke-width: 2.5; opacity: calc(var(--p) * var(--p) * .6); }
.t { display: flex; align-items: center; gap: 12px; }
.t b { flex: 1; font-size: 22px; }
.f { transform-origin: 82px 82px; }
.w[data-e=fin] .f { animation: saute 1.4s cubic-bezier(.3, .6, .5, 1) infinite; }
.w[data-e=fin] button { background: var(--alert); border-color: var(--alert); color: var(--alert-ink); }
.w[data-e=fin] b { color: var(--alert); }
@keyframes saute { 0%, 10% { transform: none; } 35% { transform: translateY(-62px) rotate(100deg) scaleY(1.3); } 60%, 66% { transform: rotate(180deg); } 72% { transform: rotate(180deg) scale(1.05, .8); } 80%, 100% { transform: rotate(180deg); } }${rm('.w')}`,
      js: minuteur,
    },
    {
      id: 'cases', name: 'Une case par minute', idea: 'Des cases qui se remplissent d’un coup sec : on compte ce qui reste sans lire l’heure.',
      html: four(`<div class="t"><span>Pâtes</span>${N}</div><div class="c" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div>${BB}${SR}`),
      css: `${F}
.t { display: flex; justify-content: space-between; align-items: baseline; font-size: 18px; }
.t b { font-size: 24px; }
.c { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; margin: 8px 0 12px; }
.c i { position: relative; height: 44px; border: 1.5px solid var(--ink); overflow: hidden; }
.c i::before { content: ""; position: absolute; inset: -1px; background: var(--ink); --v: clamp(0, (var(--p) * 8 - var(--k) - .98) * 100, 1); transform: translateY(calc((var(--v) - 1) * 104%)); transition: transform 130ms ease-in; }
.w[data-e=fin] .c i { border-color: var(--alert); }
.w[data-e=fin] .c i::before { background: var(--alert); animation: damier 700ms step-end infinite; }
.w[data-e=fin] .c i:nth-child(even)::before { animation-delay: -350ms; }
@keyframes damier { 0% { opacity: 1; } 50% { opacity: 0; } }${rm('.w')}`,
      js: minuteur,
    },
    {
      id: 'pastille', name: 'Pastille qui s’ouvre', idea: 'Toute petite pendant la cuisson, elle devient à la fin une consigne avec deux gestes.',
      html: four(`<div class="p"><i></i>${N}<strong>Égoutte les pâtes</strong><div class="z">${BB}<button data-plus>Encore 4 s</button></div></div>${SR}`),
      css: `${F}
.w { display: grid; justify-items: center; align-items: end; height: 176px; }
.p { position: relative; display: grid; grid-template-columns: auto auto auto; align-items: center; gap: 0 10px; width: 208px; height: 56px; padding: 0 6px 0 16px; border-radius: 28px; background: var(--ink); color: var(--surface); overflow: hidden; transition: width 420ms cubic-bezier(.3, 1.2, .4, 1), height 420ms cubic-bezier(.3, 1.2, .4, 1), background-color 160ms, border-radius 300ms; }
.p i { width: 14px; height: 14px; border-radius: 50%; background: conic-gradient(var(--surface) calc(var(--p) * 360deg), color-mix(in srgb, var(--surface) 35%, transparent) 0); }
.p b { font-size: 20px; }
.p strong, .p [data-plus] { display: none; }
.w .z button { padding: 0 10px; border-color: transparent; }
.w[data-e=fin] .p { grid-template-columns: 1fr; align-content: space-between; width: 100%; height: 168px; padding: 18px; border-radius: 20px; background: var(--alert); color: var(--alert-ink); }
.w[data-e=fin] .p i, .w[data-e=fin] .p b { display: none; }
.w[data-e=fin] .p strong { display: block; font-size: 32px; line-height: 1.05; letter-spacing: -.02em; animation: monte 380ms var(--ease) backwards; }
.w[data-e=fin] .z { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.w[data-e=fin] .z button { display: block; border-color: currentColor; }
.w[data-e=fin] .z [data-b] { background: var(--alert-ink); color: var(--alert); }
@keyframes monte { from { transform: translateY(24px); opacity: 0; } }${rm('.w')}`,
      js: minuteur,
    },
    {
      id: 'reperes', name: 'Règle avec repères', idea: 'On voit venir les gestes du milieu, « remue », pas seulement la fin.',
      html: four(`<div class="l"><i></i><span style="--x:.65">Remue</span><span style="--x:1">Sers</span></div><div class="t">${N}${BB}</div>${SR}`),
      css: `${F}
.l { position: relative; height: 74px; margin: 0 22px 8px 8px; border-bottom: 3px solid var(--ink); }
.l i { position: absolute; z-index: 1; left: calc(var(--p) * 100%); bottom: -11px; width: 20px; height: 20px; margin-left: -10px; border-radius: 50%; background: var(--accent); transition: left 100ms linear; }
.l span { --v: clamp(0, (var(--p) - var(--x) + .001) * 1000, 1); position: absolute; left: calc(var(--x) * 100%); bottom: 0; padding: 4px 10px; font-size: 15px; font-weight: 600; background: color-mix(in srgb, var(--alert) calc(var(--v) * 100%), var(--sunken)); color: color-mix(in srgb, var(--alert-ink) calc(var(--v) * 100%), var(--ink)); transform: translate(-100%, calc(-20px - var(--v) * 12px)); transition: transform 300ms cubic-bezier(.3, 1.8, .5, 1); }
.l span::after { content: ""; position: absolute; right: 0; top: 100%; width: 2px; height: calc(20px + var(--v) * 12px); background: var(--ink); }
.t { display: flex; align-items: center; justify-content: space-between; }
.t b { font-size: 30px; }
.w[data-e=fin] .l i { background: var(--alert); animation: bat 700ms ease-out infinite; }
@keyframes bat { 40% { transform: scale(1.7); } }${rm('.w')}`,
      js: minuteur,
    },
  ],
};

// ---- Chargement d'une liste
const PLATS = [['Dahl de lentilles', 35], ['Gratin de courge', 50], ['Risotto aux cèpes', 40], ['Curry de pois chiches', 25]];
const liste = (row = (p) => `<b>${p[0]}</b><span>${p[1]} min</span>`, extra = '') => `<div class="v" data-e="charge"><div class="o" aria-busy="true">${extra}<ul>
${PLATS.map((p, i) => `  <li style="--i:${i}">${row(p)}</li>`).join('\n')}
</ul></div><button class="q">Recharger</button><span class="h" role="status"></span></div>`;
const V = `
.v { display: grid; gap: 12px; width: min(100%, 300px); }
.o { position: relative; min-height: 184px; }
.v ul { margin: 0; padding: 0; list-style: none; }
.v li { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 46px; border-bottom: 1px solid var(--line); }
.v li b { font-weight: 600; }
.v li span { color: var(--muted); font-size: 15px; font-variant-numeric: tabular-nums; }
.q { justify-self: start; min-height: 44px; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.q:disabled { opacity: .55; cursor: progress; }
.h { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`;
const charge = (root) => {
  const v = root.querySelector('.v'), o = root.querySelector('.o'), q = root.querySelector('.q'), h = root.querySelector('.h');
  let timer;
  const put = (busy) => { v.dataset.e = busy ? 'charge' : 'pret'; o.setAttribute('aria-busy', busy); q.disabled = busy; h.textContent = busy ? 'Chargement des recettes' : '4 recettes'; };
  const go = () => { put(true); timer = setTimeout(put, 2200, false); };
  q.addEventListener('click', go);
  go();
  return () => clearTimeout(timer);
};
const chargement = {
  id: 'liste', name: 'Chargement d’une liste', size: 'm',
  spec: 'Lignes grises balayées par un reflet, puis les vraies lignes montent de 12 px l’une après l’autre (260 ms, 55 ms d’écart).',
  trigger: 'touche « Recharger » : deux secondes d’attente, puis l’arrivée',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Des lignes grises, puis une montée en cascade.',
      html: liste(),
      css: `${V}
[data-e=charge] li > :is(b, span) { color: transparent; border-radius: 4px; background: linear-gradient(100deg, transparent 35%, color-mix(in srgb, var(--surface) 75%, transparent) 50%, transparent 65%) no-repeat 0 / 250% 100% color-mix(in srgb, var(--ink) 11%, transparent); animation: reflet 1.4s linear infinite; }
[data-e=pret] li { animation: monte 260ms var(--ease) calc(var(--i) * 55ms) backwards; }
@keyframes reflet { from { background-position: 100% 0; } to { background-position: 0 0; } }
@keyframes monte { from { transform: translateY(12px); opacity: 0; } }${rm('.v')}`,
      js: charge,
    },
    {
      id: 'trouvees', name: 'Dès qu’elles arrivent', idea: 'Rien de faux à l’écran : chaque recette se montre à l’instant où elle est trouvée.',
      html: liste(undefined, '<p></p>'),
      css: `${V}
.o { min-height: 218px; }
.o p { display: flex; align-items: center; gap: 10px; margin: 0; height: 34px; font-weight: 600; }
[data-e=charge] p::after { content: ""; width: 14px; height: 14px; border: 2.5px solid var(--accent); border-right-color: transparent; border-radius: 50%; animation: tour 700ms linear infinite; }
.v li:not([data-la]) { display: none; }
.v li { animation: glisse 380ms cubic-bezier(.2, 1.2, .4, 1); }
@keyframes glisse { from { transform: translateX(46px); opacity: 0; } }
@keyframes tour { to { rotate: 1turn; } }${rm('.v')}`,
      js(root) {
        const v = root.querySelector('.v'), o = root.querySelector('.o'), q = root.querySelector('.q'), p = root.querySelector('p'), rows = [...root.querySelectorAll('li')];
        let timers = [];
        const go = () => {
          v.dataset.e = 'charge';
          o.setAttribute('aria-busy', 'true');
          q.disabled = true;
          p.textContent = 'Cherche';
          rows.forEach((r) => r.removeAttribute('data-la'));
          timers = [500, 850, 1700, 2300].map((t, i) => setTimeout(() => {
            rows[i].setAttribute('data-la', '');
            p.textContent = i ? `${i + 1} recettes trouvées` : '1 recette trouvée';
            if (i === 3) { v.dataset.e = 'pret'; o.setAttribute('aria-busy', 'false'); q.disabled = false; }
          }, t));
        };
        p.setAttribute('role', 'status');
        q.addEventListener('click', go);
        go();
        return () => timers.forEach(clearTimeout);
      },
    },
    {
      id: 'ticket', name: 'Ticket de caisse', idea: 'La liste sort d’une fente, cran par cran, comme un ticket qu’on imprime.',
      html: liste(undefined, '<i></i>'),
      css: `${V}
.o { min-height: 204px; overflow: hidden; }
.o i { position: relative; z-index: 1; display: block; height: 10px; border-radius: 5px; background: var(--ink); }
[data-e=charge] i { animation: vibre 160ms linear infinite alternate; }
.v ul { margin: 0 14px; padding: 0 12px 8px; border: 1.5px solid var(--line); border-top: 0; background: var(--surface); }
.v li { border-bottom-style: dashed; } .v li:last-child { border: 0; }
[data-e=charge] ul { transform: translateY(-103%); }
[data-e=pret] ul { animation: sort 900ms steps(12) backwards; }
@keyframes sort { from { transform: translateY(-103%); } }
@keyframes vibre { from { transform: translateX(-1px); } to { transform: translateX(1px); } }${rm('.v')}`,
      js: charge,
    },
    {
      id: 'paquet', name: 'Paquet distribué', idea: 'Un paquet de fiches attend en pile, puis chaque fiche est posée à sa place.',
      html: liste(),
      css: `${V}
.o { min-height: 208px; }
.v ul { display: grid; gap: 6px; }
.v li { height: 47px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); z-index: calc(4 - var(--i)); transition: transform 460ms cubic-bezier(.3, 1.15, .4, 1) calc(var(--i) * 90ms); }
.v li > * { transition: opacity 160ms calc(var(--i) * 90ms); }
[data-e=charge] li { transform: translateY(calc(74px - var(--i) * 48px)) rotate(calc((var(--i) - 1.5) * 3deg)); transition-delay: 0ms; }
[data-e=charge] li > * { opacity: 0; }
[data-e=charge] li:first-child { animation: coupe 700ms ease-in-out infinite; }
@keyframes coupe { 50% { transform: translateY(58px) rotate(-10deg); } 0%, 100% { transform: translateY(74px) rotate(-4.5deg); } }${rm('.v')}`,
      js: charge,
    },
    {
      id: 'noms', name: 'Les noms d’abord', idea: 'Les titres sont là tout de suite et déjà lisibles ; seules les durées tournent encore.',
      html: liste((p) => `<b>${p[0]}</b><span><u style="--d:${Math.floor(p[1] / 10)}" aria-hidden="true">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</u><u style="--d:${p[1] % 10}" aria-hidden="true">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</u>&nbsp;min</span>`),
      css: `${V}
.v li span { display: flex; height: 24px; overflow: hidden; color: var(--ink); line-height: 24px; }
.v u { display: block; height: 240px; text-decoration: none; transform: translateY(calc(var(--d) * -24px)); }
[data-e=charge] u { animation: roule 420ms linear infinite; }
[data-e=charge] u + u { animation-duration: 300ms; }
[data-e=charge] span { color: var(--muted); }
[data-e=pret] u { animation: cale 700ms cubic-bezier(.15, .9, .3, 1.08) calc(var(--i) * 120ms) backwards; }
@keyframes roule { from { transform: translateY(-216px); } to { transform: none; } }
@keyframes cale { from { transform: translateY(-216px); } }${rm('.v')}`,
      js: charge,
    },
    {
      id: 'cahier', name: 'Page de cahier', idea: 'Les lignes du cahier se tracent d’abord, puis les mots montent de derrière chaque ligne.',
      html: liste((p) => `<em><b>${p[0]}</b><span>${p[1]} min</span></em>`),
      css: `${V}
.v li { border: 0; overflow: hidden; }
.v li::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1.5px; background: var(--ink); }
[data-e=charge] li::after { transform-origin: 0 50%; animation: trace 1.7s cubic-bezier(.6, 0, .3, 1) calc(var(--i) * 130ms) backwards; }
.v em { display: flex; justify-content: space-between; align-items: center; width: 100%; font-style: normal; transition: transform 520ms cubic-bezier(.2, .9, .3, 1) calc(var(--i) * 80ms); }
[data-e=charge] em { transform: translateY(48px); transition: none; }
@keyframes trace { from { transform: scaleX(0); } }${rm('.v')}`,
      js: charge,
    },
    {
      id: 'garde', name: 'L’ancienne reste', idea: 'La liste d’avant reste utilisable ; seule la nouvelle ligne pousse les autres pour entrer.',
      html: liste(undefined, '<p>À jour il y a 2 min</p>'),
      css: `${V}
.o { min-height: 214px; }
.o p { margin: 0; height: 30px; font-size: 14px; color: var(--muted); }
.v li { overflow: hidden; transition: height 420ms cubic-bezier(.3, 1.2, .4, 1), opacity 300ms; }
.v li[data-hors] { height: 0; border: 0; opacity: 0; }
.v li[data-neuf] b::after { content: "nouveau"; margin-left: 8px; padding: 1px 7px; border-radius: 4px; background: var(--ink); color: var(--surface); font-size: 13px; font-weight: 600; }${rm('.v')}`,
      js(root) {
        const v = root.querySelector('.v'), o = root.querySelector('.o'), q = root.querySelector('.q'), p = root.querySelector('p'), ul = root.querySelector('ul');
        const more = [['Tarte aux poireaux', 45], ['Soupe miso', 15], ['Poêlée de gnocchis', 20], ['Omelette aux herbes', 10]];
        let k = 0, a, z;
        const go = () => {
          v.dataset.e = 'charge';
          o.setAttribute('aria-busy', 'true');
          q.disabled = true;
          p.textContent = 'Mise à jour…';
          a = setTimeout(() => {
            const m = more[k % 4], li = document.createElement('li');
            k += 1;
            li.innerHTML = `<b>${m[0]}</b><span>${m[1]} min</span>`;
            li.setAttribute('data-hors', '');
            ul.querySelector('[data-neuf]')?.removeAttribute('data-neuf');
            ul.prepend(li);
            const last = ul.lastElementChild;
            void li.offsetHeight;
            li.removeAttribute('data-hors');
            li.setAttribute('data-neuf', '');
            last.setAttribute('data-hors', '');
            z = setTimeout(() => last.remove(), 450);
            v.dataset.e = 'pret';
            o.setAttribute('aria-busy', 'false');
            q.disabled = false;
            p.textContent = 'À jour, une recette ajoutée';
          }, 1800);
        };
        p.setAttribute('role', 'status');
        q.addEventListener('click', go);
        go();
        return () => { clearTimeout(a); clearTimeout(z); };
      },
    },
    {
      id: 'gare', name: 'Panneau de gare', idea: 'Chaque ligne claque et se retourne sur son plat, de haut en bas.',
      html: liste(),
      css: `${V}
.v ul { display: grid; gap: 3px; perspective: 700px; }
.v li { height: 45px; padding: 0 12px; border: 0; border-radius: 3px; background: var(--ink); }
.v li b { color: var(--surface); } .v li span { color: var(--surface); }
.v li::after { content: ""; position: absolute; left: 0; right: 0; top: calc(50% - 2px); height: 4px; border-inline: 6px solid var(--surface); }
[data-e=charge] li { animation: bat 520ms linear calc(var(--i) * 90ms) infinite; }
[data-e=charge] li > * { opacity: 0; }
[data-e=pret] li { animation: cale 420ms cubic-bezier(.3, 1.6, .5, 1) calc(var(--i) * 110ms) backwards; }
@keyframes bat { 0% { transform: rotateX(0); } 40% { transform: rotateX(-90deg); } 41% { transform: rotateX(90deg); } 80%, 100% { transform: rotateX(0); } }
@keyframes cale { from { transform: rotateX(90deg); } }${rm('.v')}`,
      js: charge,
    },
    {
      id: 'assiettes', name: 'Les assiettes d’abord', idea: 'Des assiettes vides tournent en attendant ; elles se remplissent, puis chaque nom sort de la sienne.',
      html: liste(),
      css: `${V}
.v li { height: 58px; justify-content: flex-start; gap: 14px; border: 0; overflow: hidden; }
.v li::before { content: ""; position: relative; z-index: 1; flex: none; width: 44px; height: 44px; border: 2px solid var(--ink); border-radius: 50%; background: var(--accent); box-shadow: inset 0 0 0 6px var(--surface); animation: sert 420ms cubic-bezier(.3, 1.6, .5, 1) calc(var(--i) * 90ms) backwards; }
.v li:nth-child(2)::before { background: var(--warn); } .v li:nth-child(3)::before { background: color-mix(in srgb, var(--warn) 45%, var(--surface)); } .v li:nth-child(4)::before { background: var(--ok); }
.v li b { animation: sort 420ms cubic-bezier(.2, .9, .3, 1) calc(160ms + var(--i) * 90ms) backwards; }
.v li span { margin-left: auto; animation: sort 420ms cubic-bezier(.2, .9, .3, 1) calc(220ms + var(--i) * 90ms) backwards; }
[data-e=charge] li b, [data-e=charge] li span { visibility: hidden; animation: none; }
[data-e=charge] li::before { border: 2px dashed var(--muted); background: none; box-shadow: none; animation: tourne 5s linear infinite; }
@keyframes tourne { to { rotate: 1turn; } }
@keyframes sert { from { transform: scale(.7); } }
@keyframes sort { from { transform: translateX(-120%); clip-path: inset(0 0 0 100%); } to { clip-path: inset(0); } }${rm('.v')}`,
      js: charge,
    },
  ],
};

// ---- Illustration d'état vide
const vide = (svg, title = 'Rien à acheter', text = 'Choisis des recettes, la liste se remplit seule.', action = 'Voir les recettes') => `<div class="v">${svg}<strong>${title}</strong><p>${text}</p><button>${action}</button></div>`;
const E = `
.v { display: grid; justify-items: center; width: min(100%, 300px); text-align: center; }
.v svg { width: 180px; height: 140px; margin-bottom: 10px; fill: none; stroke: var(--ink); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
.v strong { font-size: 20px; line-height: 1.2; }
.v p { margin: 4px 0 14px; font-size: 15px; line-height: 1.4; color: var(--muted); }
.v button { min-height: 44px; padding: 0 18px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.v button:hover { background: var(--sunken); }
.v .a { fill: var(--accent); } .v .s { fill: var(--surface); } .v .c { fill: var(--sunken); } .v .n { stroke: none; }`;
const etatVide = {
  id: 'vide', name: 'Illustration d’état vide', size: 'm',
  spec: 'Un dessin avec une seule « respiration », un léger écrasement de 3,2 s, puis il reste immobile.',
  trigger: 'Rejouer relance la respiration ; certains dessins répondent aussi quand on approche du bouton',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un bol qui s’écrase à peine, une fois.',
      html: vide('<svg viewBox="0 0 180 140" aria-hidden="true"><g class="b"><path class="a" d="M34 62h112c0 36-22 58-44 58H78c-22 0-44-22-44-58z"/><path class="s" d="M28 54h124v10H28zM74 120h32v8H74z"/></g></svg>'),
      css: `${E}
.b { transform-origin: 90px 128px; animation: respire 3.2s ease-in-out; }
@keyframes respire { 50% { transform: scale(1.03, .95); } }${rm('.v')}`,
    },
    {
      id: 'lignes', name: 'Première ligne', idea: 'Pas de dessin : la liste est déjà tracée, et sa première ligne attend que tu écrives.',
      html: `<form class="v"><h4>À acheter</h4><ul><li class="e"><input aria-label="Premier article" placeholder="Un premier article" autocomplete="off"><button aria-label="Ajouter">+</button></li><li></li><li></li><li></li></ul><p role="status">Écris, la suite se remplit.</p></form>`,
      css: `
.v { width: min(100%, 300px); }
.v h4 { margin: 0 0 6px; font-size: 22px; line-height: 1.2; }
.v ul { margin: 0; padding: 0; list-style: none; }
.v li { position: relative; display: flex; align-items: center; height: 48px; font-size: 17px; }
.v li::after { content: ""; position: absolute; inset: auto 0 0; height: 1.5px; background: var(--line); transform-origin: 0 50%; animation: tire 460ms cubic-bezier(.3, 0, .1, 1) backwards; }
.v li:nth-child(2)::after { animation-delay: 110ms; } .v li:nth-child(3)::after { animation-delay: 220ms; } .v li:nth-child(4)::after { animation-delay: 330ms; }
.v .e::after { height: 2.5px; background: var(--ink); }
.v .e:focus-within::after { background: var(--accent); }
.v input { flex: 1; min-width: 0; height: 46px; padding: 0; border: 0; background: none; }
.v input:focus-visible { outline: 0; } .v input::placeholder { color: var(--muted); opacity: 1; }
.v button { width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 26px; line-height: 1; cursor: pointer; }
.v button:hover { background: var(--sunken); }
.v [data-mis] { font-weight: 600; } .v [data-mis] span { animation: pose 300ms cubic-bezier(.2, 1.3, .4, 1); }
.v p { margin: 12px 0 0; font-size: 15px; color: var(--muted); }
@keyframes tire { from { transform: scaleX(0); } }
@keyframes pose { from { transform: translateY(40px); } }${rm('.v')}`,
      js(root) {
        const f = root.querySelector('.v'), e = root.querySelector('.e'), i = root.querySelector('input'), p = root.querySelector('p');
        f.addEventListener('submit', (x) => {
          x.preventDefault();
          const t = i.value.trim();
          i.value = '';
          i.focus({ preventScroll: true });
          if (!t) return;
          const li = document.createElement('li'), s = document.createElement('span');
          li.dataset.mis = '';
          s.textContent = t;
          li.append(s);
          e.before(li);
          if (e.nextElementSibling) f.querySelector('ul').lastElementChild.remove();
          const n = f.querySelectorAll('[data-mis]').length;
          i.placeholder = 'Le suivant';
          p.textContent = n > 1 ? `${n} articles` : '1 article';
        });
      },
    },
    {
      id: 'places', name: 'Sept places libres', idea: 'Le vide a la forme de ta semaine : tu touches un jour libre et une assiette s’y pose.',
      html: `<div class="v"><h4>Semaine libre</h4><div class="w">${['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map((j, i) => `<button class="d" style="--i:${i}" aria-pressed="false" aria-label="${j}"><i></i>${j[0]}</button>`).join('')}</div><p role="status">Touche un jour pour le remplir.</p><button class="q">Remplir les sept</button></div>`,
      css: `
.v { width: min(100%, 322px); }
.v h4 { margin: 0 0 14px; font-size: 24px; line-height: 1.2; letter-spacing: -.01em; }
.w { display: grid; grid-template-columns: repeat(7, 1fr); }
.d { display: grid; justify-items: center; gap: 8px; min-height: 76px; padding: 4px 0; border: 0; border-radius: var(--r); background: none; font-size: 14px; font-weight: 600; cursor: pointer; }
.d i { position: relative; width: 36px; height: 36px; border: 2px dashed var(--muted); border-radius: 50%; animation: vient 360ms cubic-bezier(.3, 1.5, .5, 1) calc(var(--i) * 45ms) backwards; }
.d:hover i { border-color: var(--ink); }
.d i::after { content: ""; position: absolute; inset: -2px; border: 2px solid var(--ink); border-radius: 50%; background: var(--accent); box-shadow: inset 0 0 0 5px var(--surface); visibility: hidden; transform: translateY(-34px) scale(1.25); }
.d[aria-pressed=true] i { border-color: transparent; }
.d[aria-pressed=true] i::after { visibility: visible; transform: none; transition: transform 340ms cubic-bezier(.5, 0, .6, 1.5) calc(var(--r, 0) * 60ms), visibility 0s calc(var(--r, 0) * 60ms); }
.v p { min-height: 24px; margin: 10px 0 14px; }
.q { width: 100%; min-height: 48px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.q:hover { background: var(--sunken); }
@keyframes vient { from { transform: scale(0); } }${rm('.v')}`,
      js(root) {
        const plats = ['soupe de courge', 'omelette aux herbes', 'dahl de lentilles', 'gratin de poireaux', 'pâtes au citron', 'poisson au four', 'poulet rôti'];
        const d = [...root.querySelectorAll('.d')], p = root.querySelector('p'), q = root.querySelector('.q'), h = root.querySelector('h4');
        const noms = d.map((b) => b.getAttribute('aria-label'));
        const met = (i, on, rang = 0) => { d[i].style.setProperty('--r', rang); d[i].setAttribute('aria-pressed', on); d[i].setAttribute('aria-label', on ? `${noms[i]}, ${plats[i]}` : noms[i]); };
        const dit = (t) => {
          const n = d.filter((b) => b.getAttribute('aria-pressed') === 'true').length;
          h.textContent = ['Semaine libre', '1 dîner prévu'][n] || `${n} dîners prévus`;
          q.textContent = n === 7 ? 'Tout vider' : 'Remplir les sept';
          p.textContent = t;
        };
        d.forEach((b, i) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; met(i, on); dit(on ? `${noms[i]} : ${plats[i]}` : `${noms[i]} est libre.`); }));
        q.addEventListener('click', () => {
          const vides = d.map((_, i) => i).filter((i) => d[i].getAttribute('aria-pressed') !== 'true');
          if (vides.length) vides.forEach((i, r) => met(i, true, r)); else d.forEach((_, i) => met(i, false));
          dit(vides.length ? 'Touche un jour pour le libérer.' : 'Touche un jour pour le remplir.');
        });
      },
    },
    {
      id: 'couvert', name: 'Couvert mis', idea: 'Fourchette et couteau s’écartent de l’assiette puis reviennent, comme une inspiration.',
      html: vide('<svg viewBox="0 0 180 140" aria-hidden="true"><circle class="c" cx="90" cy="70" r="50"/><circle class="s r" cx="90" cy="70" r="32"/><path class="g" d="M16 28v24a9 9 0 0 0 18 0V28M25 28v86"/><path class="d" d="M154 114V28c12 6 15 32 10 54h-10"/></svg>', 'Rien de prévu ce soir', 'On te propose trois dîners rapides.', 'Voir les idées'),
      css: `${E}
.v .r { stroke: var(--accent); stroke-width: 5; transform-origin: 90px 70px; animation: pouls 3.2s ease-in-out; }
.g { animation: gauche 3.2s ease-in-out; }
.d { animation: droite 3.2s ease-in-out; }
@keyframes pouls { 45% { transform: scale(1.3); } }
@keyframes gauche { 45% { transform: translateX(-16px); } }
@keyframes droite { 45% { transform: translateX(16px); } }${rm('.v')}`,
    },
    {
      id: 'poireau', name: 'Poireau curieux', idea: 'Un poireau sort la tête de la cagette, regarde à gauche, à droite, et se recache à moitié.',
      html: vide('<svg viewBox="0 0 180 140" aria-hidden="true"><svg x="0" y="-20" viewBox="0 -20 180 146"><g class="p"><path class="a" d="M80 60C76 40 62 26 50 20c16 0 30 8 36 22-2-16 0-28 6-38 6 12 8 24 4 38 8-14 22-20 36-20-14 8-28 20-32 38z"/><path class="s" d="M80 58h20v70H80z"/><path class="n i" d="M84 78h4v6h-4zM93 78h4v6h-4z"/></g></svg><path class="c" d="M30 88h120v42H30z"/><path d="M30 109h120M52 88v42M128 88v42"/></svg>'),
      css: `${E}
.v svg svg { width: 180px; height: 146px; margin: 0; overflow: hidden; }
.v .i { fill: var(--ink); }
.p { transform-origin: 90px 120px; animation: guette 3.2s ease-in-out; }
@keyframes guette { 0%, 8% { transform: translateY(74px); } 30% { transform: translateY(-6px); } 40% { transform: rotate(-9deg); } 54% { transform: rotate(-9deg); } 64%, 78% { transform: rotate(9deg); } 90% { transform: none; } }${rm('.v')}`,
    },
    {
      id: 'chat', name: 'Chat qui dort', idea: 'Un chat endormi près de sa gamelle respire vraiment ; il lève la tête quand on approche du bouton.',
      html: vide('<svg viewBox="0 0 180 140" aria-hidden="true"><path class="q" d="M34 121c-20 2-26-14-14-20"/><path class="a co" d="M22 126c-6-40 24-66 60-62 32 4 48 30 46 62z"/><g class="te"><path class="a" d="M100 126c-14 0-20-12-16-24l2-18 13 9h14l13-9 2 18c4 12-2 24-16 24z"/><path class="m" d="M91 109c2 3 6 3 8 0M113 109c2 3 6 3 8 0M104 116l2 2 2-2"/></g><path class="s" d="M140 110h34l-6 16h-22z"/><path class="z" d="M128 58h12l-12 13h12"/></svg>', 'Aucune alerte', 'Tout est calme en cuisine.', 'Retour au menu'),
      css: `${E}
.v .a { stroke: var(--surface); }
.v .q { stroke: var(--accent); stroke-width: 10; }
.v .m { stroke: var(--accent-ink); stroke-width: 2.5; }
.co { transform-origin: 75px 126px; animation: dort 3.2s ease-in-out; }
.te { transform-origin: 104px 126px; transition: transform 420ms cubic-bezier(.3, 1.4, .5, 1); }
.v:has(button:hover) .te, .v:has(button:focus-visible) .te { transform: translateY(-12px) rotate(7deg); }
.z { opacity: 0; animation: ronfle 3.2s ease-out; }
@keyframes dort { 45% { transform: scale(1.03, 1.1); } }
@keyframes ronfle { 0%, 45% { opacity: 0; transform: translate(-6px, 14px); } 65% { opacity: 1; } 100% { opacity: 0; transform: translate(14px, -26px); } }${rm('.v')}`,
    },
    {
      id: 'idees', name: 'Trois plats prêts', idea: 'Au lieu d’un dessin, trois plats à toucher : un appui, et la liste n’est plus vide.',
      html: `<div class="v"><h4>Rien à acheter</h4><p role="status">Pars d’un de ces plats.</p>${[['Soupe de courge', '25 min', 6], ['Omelette aux herbes', '15 min', 4], ['Dahl de lentilles', '35 min', 8]].map(([t, d, n], i) => `<button aria-pressed="false" data-n="${n}" style="--i:${i}"><span><b>${t}</b><small>${d}, ${n} articles</small></span><i></i></button>`).join('')}</div>`,
      css: `
.v { width: min(100%, 300px); }
.v h4 { margin: 0; font-size: 24px; line-height: 1.2; letter-spacing: -.01em; }
.v p { margin: 2px 0 14px; color: var(--muted); }
.v button { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 64px; padding: 8px 14px; border: 0; border-top: 1px solid var(--line); background: none; text-align: left; cursor: pointer; animation: vient 420ms cubic-bezier(.2, 1, .3, 1) calc(120ms + var(--i) * 80ms) backwards; }
.v button:last-child { border-bottom: 1px solid var(--line); }
.v button::before { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 16%, transparent); transform: scaleX(0); transform-origin: 100% 50%; transition: transform 320ms cubic-bezier(.3, 0, .1, 1); }
.v [aria-pressed=true]::before { transform: none; }
.v span { position: relative; } .v b { display: block; font-size: 17px; } .v small { font-size: 14px; color: var(--muted); } .v [aria-pressed=true] small { color: var(--ink); }
.v i { position: relative; flex: none; width: 34px; height: 34px; border: 2px solid var(--ink); border-radius: 50%; transition: background-color 160ms, border-color 160ms; }
.v i::before, .v i::after { content: ""; position: absolute; left: 14px; top: 8px; width: 2.5px; height: 14px; border-radius: 1px; background: var(--ink); transition: transform 280ms cubic-bezier(.3, 1.5, .5, 1), background-color 160ms; }
.v i::after { transform: rotate(90deg); }
.v button:hover i { background: var(--sunken); }
.v [aria-pressed=true] i, .v [aria-pressed=true]:hover i { background: var(--accent); border-color: var(--accent); }
.v [aria-pressed=true] i::before { background: var(--accent-ink); transform: translate(-5px, 2px) rotate(-45deg) scaleY(.6); }
.v [aria-pressed=true] i::after { background: var(--accent-ink); transform: translate(2px, 0) rotate(40deg); }
@keyframes vient { from { transform: translateY(26px); opacity: 0; } }${rm('.v')}`,
      js(root) {
        const h = root.querySelector('h4'), p = root.querySelector('p'), b = [...root.querySelectorAll('button')];
        b.forEach((x) => x.addEventListener('click', () => {
          x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true');
          const n = b.filter((y) => y.getAttribute('aria-pressed') === 'true').reduce((s, y) => s + +y.dataset.n, 0);
          h.textContent = n ? `${n} articles à acheter` : 'Rien à acheter';
          p.textContent = n ? 'Ajoute un plat, ou retire-le.' : 'Pars d’un de ces plats.';
        }));
      },
    },
    {
      id: 'carnet', name: 'Carnet blanc', idea: 'Une page du carnet se tourne sur une page blanche : la première recette est à écrire.',
      html: vide('<svg viewBox="0 0 180 140" aria-hidden="true"><path class="a" d="M10 30h160v96H10z"/><path class="s" d="M90 30c-20-12-50-12-72-6v90c22-6 52-6 72 6 20-12 50-12 72-6V24c-22-6-52-6-72 6z"/><path d="M34 46c14-3 28-3 40 1M34 62c14-3 28-3 40 1M34 78c10-2 18-2 24-1"/><path class="s t" d="M90 30c20-12 50-12 72-6v90c-22-6-52-6-72 6z"/><path d="M90 30v90"/></svg>', 'Ton carnet est vide', 'Une recette de famille, un lien, une photo : tout s’y range.', 'Écrire la première'),
      css: `${E}
.t { transform-origin: 90px 75px; animation: tourne 3.2s cubic-bezier(.5, 0, .3, 1); }
@keyframes tourne { 0%, 12% { transform: none; } 38% { transform: scaleX(.04) skewY(-10deg) translateY(-6px); } 64% { transform: scaleX(-1); opacity: 1; } 78% { transform: scaleX(-1); opacity: 0; } 79% { transform: none; opacity: 0; } 100% { opacity: 1; } }${rm('.v')}`,
    },
    {
      id: 'trait', name: 'Au trait', idea: 'Une poire se dessine à main levée, au feutre épais, puis reste là : aucun aplat, très léger.',
      html: vide('<svg viewBox="0 0 180 140" aria-hidden="true"><path pathLength="1" d="M4 124c24 6 44 4 62 0-26-14-26-50-4-64 14-9 12-34 28-34s14 25 28 34c24 15 22 56-10 66-20 6-34-2-24-20 10-16 30-30 14-48M92 26c-2-10 2-18 10-22 12 0 20 6 24 14-12 4-22 2-30-4M108 126c22 0 46-6 68-2"/></svg>', 'Pas encore de favori', 'Touche le cœur d’une recette, elle viendra ici.', 'Parcourir'),
      css: `${E}
.v path { stroke: var(--accent); stroke-width: 5; stroke-dasharray: 1 1; animation: dessine 3.2s cubic-bezier(.5, 0, .3, 1); }
@keyframes dessine { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }${rm('.v')}`,
    },
  ],
};

export default { id: 'attente', label: 'Attente et délais', items: [squelette, region_, annulation, cuisson, chargement, etatVide] };
