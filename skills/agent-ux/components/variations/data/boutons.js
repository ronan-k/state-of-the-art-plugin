// Shared strings only: a variant's js is exported as written, so it must never use these.
const svg = (d, n = 22) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  loupe: svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
  cloche: svg('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/>'),
  compte: svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>'),
  croix: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  jour: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'),
  semaine: svg('<rect x="4" y="5.5" width="16" height="14.5" rx="1.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'),
  livre: svg('<path d="M5 4.5h10.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h10.5"/>'),
  carton: svg('<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>'),
  micro: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
  haut: svg('<path d="M12 19V5M6 11l6-6 6 6"/>', 18),
  bas: svg('<path d="M12 5v14M6 13l6 6 6-6"/>', 18),
  retirer: svg('<path d="m6 6 12 12M18 6 6 18"/>', 18),
  gauche: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>', 20),
};
const CALME = (s) => `
@media (prefers-reduced-motion: reduce) { ${s}, ${s} *, ${s}::before, ${s}::after, ${s} ::before, ${s} ::after { transition-duration: 1ms !important; transition-delay: 0s !important; animation-duration: 1ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; } }`;
const LU = `
.lu { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`;
const CACHE = `
[hidden] { display: none !important; }`;
const CADRE = `
.b { min-height: 44px; padding: 0 18px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }`;

export default {
  id: 'boutons', label: 'Boutons',
  items: [
    {
      id: 'principal', montre: ['survol button', 'clic button'], name: 'Bouton principal', size: 's',
      spec: 'Plein, texte inversé. À la souris, il monte de 2 px et une ombre pleine de 3 px apparaît.',
      trigger: 'survole, puis appuie',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Se soulève sur une ombre pleine, se tasse à l’appui.',
          html: `<button class="b">Commencer</button>`,
          css: `
.b { min-height: 44px; padding: 0 20px; border: 1.5px solid var(--accent); border-radius: var(--r); background: var(--accent); color: var(--accent-ink); font-weight: 600; cursor: pointer; transition: transform 140ms var(--ease), box-shadow 140ms var(--ease); }
@media (hover: hover) { .b:hover { transform: translateY(-2px); box-shadow: 0 3px 0 var(--ink); } }
.b:active { transform: scale(.97); box-shadow: none; }
@media (prefers-reduced-motion: reduce) { .b { transition: none; } .b:hover, .b:active { transform: none; } }`,
        },
        {
          id: 'touche', name: 'Touche', idea: 'Une touche de clavier : elle a une épaisseur et s’enfonce jusqu’au bout.',
          html: `<button class="b"><span>Commencer</span></button>`,
          css: `
.b { min-height: 50px; padding: 0 0 6px; border: 0; border-radius: calc(var(--r) + 2px); background: color-mix(in srgb, var(--accent) 62%, black); cursor: pointer; }
.b span { display: grid; place-items: center; min-height: 44px; padding: 0 22px; border-radius: inherit; background: var(--accent); color: var(--accent-ink); font-weight: 600; transition: transform 90ms ease-out; }
@media (hover: hover) { .b:hover span { transform: translateY(1px); } }
.b:active span { transform: translateY(6px); }
@media (prefers-reduced-motion: reduce) { .b span { transition: none; } }`,
        },
        {
          id: 'encre', name: 'Encre', idea: 'Vide au repos, l’accent le remplit depuis l’endroit où entre la souris.',
          html: `<button class="b"><span>Commencer</span></button>`,
          css: `
.b { position: relative; min-height: 44px; padding: 0 22px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; overflow: hidden; }
.b::before { content: ""; position: absolute; left: var(--x, 50%); top: var(--y, 50%); width: 240%; aspect-ratio: 1; border-radius: 50%; background: var(--accent); transform: translate(-50%, -50%) scale(0); transition: transform 420ms var(--ease); }
.b span { position: relative; transition: color 200ms; }
.b:hover::before, .b:focus-visible::before { transform: translate(-50%, -50%) scale(1); }
.b:hover span, .b:focus-visible span { color: var(--accent-ink); }
.b:active::before { background: color-mix(in srgb, var(--accent) 82%, black); }
@media (prefers-reduced-motion: reduce) { .b::before { transition: none; } }`,
          js(root) {
            const b = root.querySelector('.b');
            const at = (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`); };
            b.addEventListener('pointerenter', at);
            b.addEventListener('pointerleave', at);
          },
        },
        {
          id: 'fleche', name: 'Départ', idea: 'La flèche sort à droite et revient par la gauche : l’action avance.',
          html: `<button class="b">Commencer <span class="f" aria-hidden="true"><i></i><i></i></span></button>`,
          css: `
.b { display: inline-flex; align-items: center; gap: 14px; min-height: 48px; padding: 7px 8px 7px 20px; border: 0; border-radius: 28px; text-align: left; background: var(--accent); color: var(--accent-ink); font-weight: 600; cursor: pointer; }
.f { position: relative; flex: none; width: 34px; height: 34px; border-radius: 50%; background: var(--accent-ink); overflow: hidden; }
.f i { position: absolute; inset: 0; display: grid; place-items: center; transition: transform 320ms var(--ease); }
.f i::before { content: ""; width: 14px; height: 12px; background: var(--accent); clip-path: polygon(0 42%, 68% 42%, 42% 10%, 56% 0, 100% 50%, 56% 100%, 42% 90%, 68% 58%, 0 58%); }
.f i:first-child { transform: translateX(-110%); }
.b:hover i:first-child, .b:focus-visible i:first-child { transform: none; }
.b:hover i:last-child, .b:focus-visible i:last-child { transform: translateX(110%); }
.b:active .f { transform: scale(.88); }
@media (prefers-reduced-motion: reduce) { .f i { transition: none; } }`,
        },
        {
          id: 'duree', name: 'Avec sa durée', idea: 'Deux parties : l’action et ce qu’elle engage. La durée s’ouvre au survol.',
          html: `<button class="b"><span>Commencer</span><small>35 min</small></button>`,
          css: `
.b { display: inline-flex; min-height: 48px; padding: 0; border: 0; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); font-weight: 600; cursor: pointer; overflow: hidden; }
.b span, .b small { display: grid; place-items: center; padding: 0 18px; }
.b small { padding: 0 12px; font-size: 14px; font-weight: 500; font-variant-numeric: tabular-nums; border-left: 1.5px dashed currentColor; transition: padding 220ms var(--ease), background-color 220ms; }
.b:hover small, .b:focus-visible small { padding: 0 20px; background: color-mix(in srgb, var(--accent) 86%, black); }
.b:active { transform: scale(.98); }
@media (prefers-reduced-motion: reduce) { .b small { transition: none; } .b:active { transform: none; } }`,
        },
        {
          id: 'soulignement', name: 'Trait posé', idea: 'Pas de boîte : un grand mot sur un trait épais qui remonte et devient le fond.',
          html: `<button class="b"><span>Commencer</span></button>`,
          css: `
.b { position: relative; min-height: 52px; padding: 0 6px; border: 0; background: none; font-size: 24px; font-weight: 700; letter-spacing: -.01em; cursor: pointer; }
.b::before { content: ""; position: absolute; inset: auto 0 4px; height: 6px; background: var(--accent); transition: height 260ms var(--ease); }
.b span { position: relative; transition: color 160ms; }
.b:hover::before, .b:focus-visible::before { height: calc(100% - 8px); }
.b:hover span, .b:focus-visible span { color: var(--accent-ink); }
.b:active::before { inset-inline: 4px; }
@media (prefers-reduced-motion: reduce) { .b::before { transition: none; } }`,
        },
        {
          id: 'reponse', name: 'Qui répond', idea: 'Il se resserre en rond, travaille, puis dit que c’est fait. Le résultat reste dans le bouton.',
          html: `<button class="b"><span>Ajouter aux fournitures</span></button><span class="s" role="status"></span>`,
          css: `
.b { position: relative; min-width: 48px; width: 196px; height: 48px; padding: 0; border: 0; border-radius: 24px; background: var(--accent); color: var(--accent-ink); font-weight: 600; white-space: nowrap; overflow: hidden; cursor: pointer; transition: width 320ms var(--ease), background-color 200ms; }
.b span { transition: opacity 90ms; }
.b[data-e=travail] { width: 48px; cursor: progress; }
.b[data-e=travail] span { opacity: 0; }
.b[data-e=travail]::after { content: ""; position: absolute; left: calc(50% - 11px); top: 13px; width: 22px; height: 22px; border: 3px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: t 700ms linear infinite, vu 120ms 160ms backwards; }
@keyframes vu { from { opacity: 0; } }
.s { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes t { to { rotate: 1turn; } }
@media (prefers-reduced-motion: reduce) { .b { transition: none; } .b[data-e=travail]::after { animation-duration: 2.4s; } }`,
          js(root) {
            const b = root.querySelector('.b'), t = b.querySelector('span'), s = root.querySelector('.s');
            let timer;
            b.addEventListener('click', () => {
              if (b.dataset.e) return;
              b.dataset.e = 'travail';
              timer = setTimeout(() => {
                b.dataset.e = 'fait'; t.textContent = '✓ 9 articles ajoutés'; s.textContent = '9 articles ajoutés';
                timer = setTimeout(() => { delete b.dataset.e; t.textContent = 'Ajouter aux fournitures'; s.textContent = ''; }, 2200);
              }, 1100);
            });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'glisser', name: 'À glisser', idea: 'On pousse le rond jusqu’au bout : impossible à lancer par erreur, même d’un pouce distrait.',
          html: `<div class="g"><span class="l">Glisse pour commencer</span><input type="range" min="0" max="100" value="0" aria-label="Glisse jusqu’au bout pour commencer"></div>`,
          css: `
.g { --p: 0; position: relative; width: min(100%, 250px); height: 56px; border-radius: 28px; background: linear-gradient(90deg, var(--accent) calc(28px + (100% - 56px) * var(--p)), var(--sunken) 0); border: 1.5px solid var(--accent); }
.l { position: absolute; inset: 0 14px 0 62px; display: grid; place-items: center; font-size: 15px; font-weight: 600; opacity: calc(1 - var(--p) * 2.4); }
.g[data-fait] .l { opacity: 1; inset-inline: 0; color: var(--accent-ink); }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; appearance: none; background: none; cursor: grab; border-radius: inherit; }
input::-webkit-slider-thumb { appearance: none; width: 53px; height: 53px; border: 5px solid var(--accent); border-radius: 50%; background: var(--accent-ink); }
input::-moz-range-thumb { box-sizing: border-box; width: 53px; height: 53px; border: 5px solid var(--accent); border-radius: 50%; background: var(--accent-ink); }`,
          js(root) {
            const g = root.querySelector('.g'), i = root.querySelector('input'), l = root.querySelector('.l');
            let timer;
            const paint = () => g.style.setProperty('--p', i.value / 100);
            const back = () => { delete g.dataset.fait; i.disabled = false; i.value = 0; l.textContent = 'Glisse pour commencer'; paint(); };
            i.addEventListener('input', paint);
            i.addEventListener('change', () => {
              if (i.value < 92) { i.value = 0; paint(); return; }
              i.value = 100; paint(); i.disabled = true; g.dataset.fait = ''; l.textContent = 'C’est parti';
              timer = setTimeout(back, 1800);
            });
            return () => clearTimeout(timer);
          },
        },
      ],
    },
    {
      id: 'secondaire', montre: ['survol button', 'clic button'], name: 'Bouton secondaire', size: 's',
      spec: 'Contour seul, fond transparent. Le plus courant. Légère teinte au survol, rétraction à 97 % à l’appui.',
      trigger: 'survole, puis appuie',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un contour, une teinte au survol, une légère rétraction.',
          html: `<button class="b">Modifier</button>`,
          css: `${CADRE}
.b { transition: transform 140ms var(--ease), background-color 140ms; }
@media (hover: hover) { .b:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.b:active { transform: scale(.97); }${CALME('.b')}`,
        },
        {
          id: 'coins', name: 'Quatre coins', idea: 'Seuls les coins sont dessinés ; ils se rejoignent quand on approche. Plus léger en grand nombre.',
          html: `<button class="b">Modifier</button>`,
          css: `
.b { --l: 9px; --c: linear-gradient(currentColor, currentColor); min-height: 46px; padding: 0 22px; border: 0; cursor: pointer; font-weight: 600; background: var(--c) 0 0, var(--c) 0 0, var(--c) 100% 0, var(--c) 100% 0, var(--c) 0 100%, var(--c) 0 100%, var(--c) 100% 100%, var(--c) 100% 100%; background-repeat: no-repeat; background-size: var(--l) 2px, 2px var(--l), var(--l) 2px, 2px var(--l), var(--l) 2px, 2px var(--l), var(--l) 2px, 2px var(--l); transition: background-size 300ms var(--ease), padding 120ms, margin 120ms; }
.b:hover, .b:focus-visible { background-size: 51% 2px, 2px 51%, 51% 2px, 2px 51%, 51% 2px, 2px 51%, 51% 2px, 2px 51%; }
.b:active { padding: 0 17px; margin: 0 5px; }${CALME('.b')}`,
        },
        {
          id: 'etiquette', name: 'Étiquette', idea: 'Une étiquette percée qui se balance autour de son trou. Se repère sans couleur.',
          html: `<button class="b"><span>Modifier</span></button>`,
          css: `
.b { position: relative; min-height: 46px; padding: 0 20px 0 42px; border: 0; background: var(--ink); color: var(--ink); clip-path: polygon(16px 0, 100% 0, 100% 100%, 16px 100%, 0 50%); font-weight: 600; cursor: pointer; transform-origin: 23px 50%; }
.b::before { content: ""; position: absolute; inset: 1.5px 1.5px 1.5px 2px; background: var(--surface); clip-path: polygon(15px 0, 100% 0, 100% 100%, 15px 100%, 0 50%); }
.b::after { content: ""; position: absolute; left: 18px; top: calc(50% - 5px); width: 10px; height: 10px; border: 1.5px solid var(--ink); border-radius: 50%; }
.b span { position: relative; }
.b:hover, .b:focus-visible { animation: pend 900ms ease-out; }
.b:focus-visible span { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 4px; }
.b:active { animation: none; rotate: 7deg; }
@keyframes pend { 0% { rotate: 0deg; } 18% { rotate: 8deg; } 42% { rotate: -5deg; } 65% { rotate: 3deg; } 84% { rotate: -1.2deg; } 100% { rotate: 0deg; } }${CALME('.b')}`,
        },
        {
          id: 'double', name: 'Deux feuilles', idea: 'Deux contours décalés qui se superposent à l’appui : on sent qu’il touche le fond.',
          html: `<button class="b"><span>Modifier</span></button>`,
          css: `
.b { position: relative; min-height: 50px; padding: 0 6px 6px 0; border: 0; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.b::before { content: ""; position: absolute; inset: 6px 0 0 6px; border: 1.5px solid var(--ink); border-radius: var(--r); }
.b span { position: relative; display: grid; place-items: center; min-height: 44px; padding: 0 22px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); transition: translate 160ms var(--ease); }
@media (hover: hover) { .b:hover span { translate: 2px 2px; } }
.b:active span { translate: 6px 6px; transition-duration: 60ms; }${CALME('.b')}`,
        },
        {
          id: 'rouleau', name: 'Rouleau', idea: 'Le mot tourne et montre ce qui va s’ouvrir, avant qu’on appuie.',
          html: `<button class="b"><span class="r"><span>Modifier</span><span aria-hidden="true">4 étapes, 9 éléments</span></span></button>`,
          css: `${CADRE}
.b { width: 206px; padding: 0; overflow: hidden; }
.r { display: block; height: 42px; overflow: hidden; }
.r span { display: grid; place-items: center; height: 42px; transition: transform 380ms cubic-bezier(.7, 0, .2, 1); }
.r span + span { font-size: 14px; font-weight: 500; }
.b:hover .r span, .b:focus-visible .r span { transform: translateY(-100%); }
.b:active { background: color-mix(in srgb, var(--ink) 12%, transparent); }${CALME('.b')}`,
        },
        {
          id: 'pave', name: 'Pavé doux', idea: 'Un fond gris au lieu d’un contour ; le contour naît vers l’intérieur. Le plus sobre.',
          html: `<button class="b">Modifier</button>`,
          css: `
.b { min-height: 44px; padding: 0 22px; border: 0; border-radius: var(--r); background: color-mix(in srgb, var(--ink) 9%, transparent); font-weight: 600; cursor: pointer; box-shadow: inset 0 0 0 0 var(--ink); transition: box-shadow 180ms var(--ease); }
@media (hover: hover) { .b:hover { box-shadow: inset 0 0 0 2px var(--ink); } }
.b:active { box-shadow: inset 0 0 0 5px var(--ink); transition-duration: 60ms; }${CALME('.b')}`,
        },
        {
          id: 'point', name: 'Point d’encre', idea: 'Un point devant le mot, et rien autour ; à l’appui il s’étale comme une goutte et remplit tout le bouton.',
          html: `<button class="b">Modifier</button>`,
          css: `
.b { position: relative; isolation: isolate; min-height: 48px; padding: 0 22px 0 38px; overflow: hidden; border: 0; border-radius: 24px; background: none; font-weight: 600; cursor: pointer; transition: color 160ms; }
.b::before { content: ""; position: absolute; z-index: -1; left: 16px; top: 50%; width: 10px; height: 10px; margin-top: -5px; border-radius: 50%; background: var(--ink); transition: transform 460ms cubic-bezier(.3, 0, .2, 1); }
.b:hover::before { transform: scale(1.7); }
.b:focus-visible { outline-offset: -3px; }
.b:active { color: var(--surface); transition: color 60ms 60ms; } .b:active::before { transform: scale(26); transition-duration: 260ms; }${CALME('.b')}`,
        },
        {
          id: 'crayon', name: 'Crayon', idea: 'Un crayon court sous le mot et trace son trait : le geste dit l’action.',
          html: `<button class="b"><span>Modifier</span><svg class="c" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M2 18l1.3-5L14 2.3 17.7 6 7 16.7z" fill="currentColor"/></svg></button>`,
          css: `
.b { position: relative; min-height: 52px; padding: 0 30px 0 4px; border: 0; background: none; font-size: 20px; font-weight: 600; cursor: pointer; }
.b span { display: block; padding: 6px 0; background: linear-gradient(currentColor, currentColor) 0 100% / 0 2.5px no-repeat; transition: background-size 340ms cubic-bezier(.4, 0, .3, 1); }
.c { position: absolute; left: calc(100% - 24px); bottom: 14px; overflow: visible; }
.c path { stroke: var(--surface); stroke-width: 4; paint-order: stroke; }
.b:hover span, .b:focus-visible span { background-size: 100% 2.5px; transition-delay: 90ms; }
.b:hover .c, .b:focus-visible .c { animation: vient 90ms ease-in, ecrit 340ms 90ms cubic-bezier(.4, 0, .3, 1); bottom: 9px; }
@keyframes vient { to { left: 2px; } }
.b:active span { background-size: 100% 6px; transition-duration: 80ms; }
.b:active .c { rotate: 18deg; }
@keyframes ecrit { 0% { left: 2px; rotate: 0deg; } 25% { rotate: 12deg; } 50% { rotate: -8deg; } 75% { rotate: 10deg; } 100% { left: calc(100% - 24px); rotate: 0deg; } }${CALME('.b')}`,
        },
      ],
    },
    {
      id: 'destructif', name: 'Supprimer, de bout en bout', size: 'm',
      spec: 'Contour et texte en couleur d’alerte, toujours suivi d’une confirmation pleine, avec un double anneau au survol.',
      trigger: 'va jusqu’au bout, puis recommence',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un bouton, une question à la même place, deux réponses.',
          html: `<div class="d"><div data-v="un"><button class="b" data-go="deux" data-f>Supprimer la fiche</button></div><div data-v="deux" hidden><p>Supprimer « Bilan trimestriel » ?</p><button class="b plein" data-go="trois">Supprimer</button> <button class="b neutre" data-go="un" data-f>Annuler</button></div><div data-v="trois" hidden><p role="status">Fiche supprimée.</p><button class="b neutre" data-go="un" data-f>Recommencer</button></div></div>`,
          css: `${CADRE}
.d { width: 100%; min-height: 92px; display: grid; place-items: center; text-align: center; }
.d p { margin: 0 0 10px; font-weight: 600; }
.b { border-color: var(--alert); color: var(--alert); transition: transform 140ms var(--ease), background-color 140ms, box-shadow 140ms; }
@media (hover: hover) { .b:hover { background: color-mix(in srgb, var(--alert) 8%, transparent); } }
.b:active { transform: scale(.97); }
.b.plein { background: var(--alert); color: var(--alert-ink); }
@media (hover: hover) { .b.plein:hover { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--alert); } }
.b.neutre { border-color: var(--ink); color: var(--ink); }
@media (hover: hover) { .b.neutre:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }${CACHE}${CALME('.d')}`,
          js(root) {
            root.addEventListener('click', (e) => {
              const go = e.target.closest('[data-go]')?.dataset.go;
              if (!go) return;
              for (const x of root.querySelectorAll('[data-v]')) x.hidden = x.dataset.v !== go;
              root.querySelector(`[data-v="${go}"] [data-f]`).focus();
            });
          },
        },
        {
          id: 'scinde', name: 'Scindé', idea: 'Le bouton se coupe en deux là où il est. « Garder » arrive sous le doigt, jamais « Supprimer ».',
          html: `<div class="d"><button class="b o" tabindex="-1" aria-hidden="true">Supprimer</button><button class="b g">Supprimer</button></div><span class="lu" role="status"></span>`,
          css: `${CADRE}
.d { display: flex; width: 260px; height: 48px; }
.b { min-height: 48px; padding: 0; border-color: var(--alert); color: var(--alert); overflow: hidden; white-space: nowrap; transition: flex-grow 340ms cubic-bezier(.3, 1.4, .5, 1), margin 340ms var(--ease), background-color 160ms, opacity 120ms; }
.g { flex: 1.3 1 0; } .o { flex: 0 1 0; min-width: 0; opacity: 0; border-width: 1.5px 0; visibility: hidden; }
.d[data-e=ouvert] .g { border-color: var(--ink); color: var(--ink); }
.d[data-e=ouvert] .o { flex-grow: 1; margin-right: 10px; opacity: 1; border-width: 1.5px; visibility: visible; background: var(--alert); color: var(--alert-ink); }
.b:active { background: color-mix(in srgb, currentColor 14%, transparent); } .d[data-e=ouvert] .o:active { background: color-mix(in srgb, var(--alert) 80%, black); }
.d[data-e=fait] .g { border-color: transparent; color: var(--ink); background: color-mix(in srgb, var(--ink) 8%, transparent); }${LU}${CALME('.d')}`,
          js(root) {
            const d = root.querySelector('.d'), g = root.querySelector('.g'), o = root.querySelector('.o'), s = root.querySelector('.lu');
            const set = (e, text, said) => {
              if (e) d.dataset.e = e; else delete d.dataset.e;
              g.textContent = text; s.textContent = said;
              o.tabIndex = e === 'ouvert' ? 0 : -1;
              o.setAttribute('aria-hidden', e !== 'ouvert');
            };
            g.addEventListener('click', () => (d.dataset.e ? set('', 'Supprimer', '') : set('ouvert', 'Garder', 'Supprimer pour de bon ?')));
            o.addEventListener('click', () => { set('fait', 'Supprimée. Recommencer', 'Fiche supprimée'); g.focus(); });
          },
        },
        {
          id: 'maintenir', name: 'Maintenir', idea: 'On garde le doigt dessus une seconde. Un seul bouton, aucune fenêtre, pas d’accident.',
          html: `<button class="b"><i></i><span>Maintenir pour supprimer</span></button><span class="lu" role="status"></span>`,
          css: `
.b { position: relative; width: 250px; min-height: 52px; padding: 0; border: 1.5px solid var(--alert); border-radius: var(--r); background: none; color: var(--alert); font-weight: 600; overflow: hidden; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; }
.b i { position: absolute; inset: 0; background: color-mix(in srgb, var(--alert) 26%, transparent); transform: scaleX(0); transform-origin: 0 0; transition: transform 260ms var(--ease); }
.b span { position: relative; display: inline-block; }
.b[data-e=tient] { color: var(--ink); }
.b[data-e=tient] i { transform: none; transition: transform 1100ms linear; }
.b[data-e=tient] span { animation: serre 1100ms linear forwards; }
.b[data-e=fait] { background: var(--alert); color: var(--alert-ink); animation: choc 260ms var(--ease); }
@keyframes serre { to { transform: scale(.94); } }
@keyframes choc { 0% { transform: scale(.94); } 50% { transform: scale(1.04); } }${LU}`,
          js(root) {
            const b = root.querySelector('.b'), t = b.querySelector('span'), s = root.querySelector('.lu');
            let timer;
            const start = () => {
              if (b.dataset.e) return;
              b.dataset.e = 'tient';
              timer = setTimeout(() => {
                b.dataset.e = 'fait'; t.textContent = 'Supprimée'; s.textContent = 'Fiche supprimée';
                timer = setTimeout(() => { delete b.dataset.e; t.textContent = 'Maintenir pour supprimer'; s.textContent = ''; }, 1800);
              }, 1100);
            };
            const stop = () => { if (b.dataset.e === 'tient') { clearTimeout(timer); delete b.dataset.e; s.textContent = 'Relâché trop tôt, rien n’est supprimé'; } };
            b.addEventListener('pointerdown', start);
            for (const x of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) b.addEventListener(x, stop);
            b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } });
            b.addEventListener('keyup', stop);
            b.addEventListener('contextmenu', (e) => e.preventDefault());
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'annulable', name: 'Fait, mais annulable', idea: 'Pas de question : c’est supprimé tout de suite, et six secondes pour revenir en arrière.',
          html: `<div class="d"><button class="b">Supprimer</button><div class="u" hidden><span role="status">Fiche supprimée</span><button class="a">Annuler</button><i></i></div></div>`,
          css: `${CADRE}
.d { width: 100%; max-width: 300px; min-height: 56px; display: grid; align-items: center; justify-items: center; }
.b { border-color: var(--alert); color: var(--alert); }
.b:active { background: var(--alert); color: var(--alert-ink); }
.u { position: relative; width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 4px 6px 4px 16px; min-height: 56px; border-radius: var(--r); background: var(--ink); color: var(--surface); overflow: hidden; animation: monte 300ms var(--ease); }
.a { min-height: 44px; padding: 0 12px; border: 0; background: none; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.a:focus-visible { outline: 3px solid var(--surface); outline-offset: -5px; }
.u i { position: absolute; inset: auto 0 0; height: 4px; background: var(--surface); transform-origin: 0 0; animation: vide 6s linear forwards; }
.u:hover i { animation-play-state: paused; }
@keyframes monte { from { transform: translateY(24px); opacity: 0; } }
@keyframes vide { to { transform: scaleX(0); } }${CACHE}
@media (prefers-reduced-motion: reduce) { .u { animation: none; } }`,
          js(root) {
            const b = root.querySelector('.b'), u = root.querySelector('.u'), a = root.querySelector('.a');
            const back = () => { const had = u.contains(root.activeElement); u.hidden = true; b.hidden = false; if (had) b.focus(); };
            b.addEventListener('click', () => { b.hidden = true; u.hidden = false; a.focus(); });
            a.addEventListener('click', back);
            // The bar itself is the clock: resting the mouse on it really gives more time.
            root.querySelector('.u i').addEventListener('animationend', back);
          },
        },
        {
          id: 'rature', name: 'Rature', idea: 'Le nom est d’abord rayé sous tes yeux. On voit ce qui va partir, puis on confirme.',
          html: `<div class="l"><strong><span>Bilan trimestriel</span></strong><button class="b x">Rayer</button><button class="b k" hidden>Garder</button></div><span class="lu" role="status"></span>`,
          css: `${CADRE}
.l { display: flex; align-items: center; gap: 6px; width: 100%; max-width: 320px; min-height: 64px; border-block: 1.5px solid var(--line); }
.l strong { flex: 1; font-size: 15px; line-height: 1.35; }
.l strong span { background: linear-gradient(var(--alert), var(--alert)) 0 56% / 0 2.5px no-repeat; transition: background-size 420ms cubic-bezier(.6, 0, .3, 1), color 300ms; }
.b { padding: 0 11px; border-color: transparent; }
.x { color: var(--alert); }
.b:active { background: color-mix(in srgb, currentColor 14%, transparent); }
.l[data-e] strong span { background-size: 100% 2.5px; color: var(--muted); }
.l[data-e=raye] .x { background: var(--alert); color: var(--alert-ink); animation: pose 200ms var(--ease); }
.l[data-e=parti] strong { translate: -16px 0; opacity: 0; transition: translate 260ms ease-in, opacity 260ms; }
@keyframes pose { from { transform: scaleX(.8); } }${LU}${CACHE}${CALME('.l')}`,
          js(root) {
            const l = root.querySelector('.l'), x = root.querySelector('.x'), k = root.querySelector('.k'), s = root.querySelector('.lu');
            x.addEventListener('click', () => {
              if (!l.dataset.e) { l.dataset.e = 'raye'; x.textContent = 'Jeter'; k.textContent = 'Garder'; k.hidden = false; s.textContent = 'Rayée. Jeter ou garder ?'; return; }
              l.dataset.e = 'parti'; x.hidden = true; k.textContent = 'Recommencer'; s.textContent = 'Fiche supprimée'; k.focus();
            });
            k.addEventListener('click', () => { delete l.dataset.e; x.textContent = 'Rayer'; x.hidden = false; k.hidden = true; s.textContent = ''; x.focus(); });
          },
        },
        {
          id: 'mot', name: 'Écrire le mot', idea: 'Pour ce qui ne se rattrape pas : chaque lettre juste débloque un peu plus le bouton.',
          html: `<form class="f"><label for="m">Écris <b>bilan</b> pour supprimer</label><div><input id="m" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="5"><button class="b" disabled><i></i><span>Supprimer</span></button></div><p role="status"></p></form>`,
          css: `
.f { width: 100%; max-width: 310px; } .f label { display: block; margin-bottom: 8px; font-size: 15px; }
.f div { display: flex; gap: 8px; } .f p { margin: 6px 0 0; min-height: 20px; font-size: 14px; color: var(--muted); }
.f input { flex: 1; min-width: 0; height: 48px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-size: 18px; letter-spacing: .06em; }
.b { --p: 0; position: relative; min-height: 48px; padding: 0 16px; border: 1.5px solid var(--alert); border-radius: var(--r); background: none; color: var(--alert); font-weight: 600; overflow: hidden; cursor: pointer; }
.b:disabled { cursor: not-allowed; border-style: dashed; color: var(--muted); }
.b i { position: absolute; inset: 0; background: color-mix(in srgb, var(--alert) 26%, transparent); transform: translateY(calc(100% - 100% * var(--p))); transition: transform 200ms var(--ease); }
.b span { position: relative; }
.b:enabled { background: var(--alert); color: var(--alert-ink); animation: pret 280ms var(--ease); }
.b:active:enabled { transform: scale(.96); }
@keyframes pret { 40% { transform: scale(1.08); } }${CALME('.f')}`,
          js(root) {
            const f = root.querySelector('.f'), i = root.querySelector('input'), b = root.querySelector('.b'), s = root.querySelector('p');
            i.addEventListener('input', () => {
              const v = i.value.toLowerCase();
              let n = 0;
              while (n < 5 && v[n] === 'bilan'[n]) n += 1;
              b.style.setProperty('--p', n / 5);
              b.disabled = v !== 'bilan';
              s.textContent = v.length > n ? 'Ce n’est pas le bon mot.' : '';
            });
            f.addEventListener('submit', (e) => {
              e.preventDefault();
              if (b.disabled) return;
              i.value = ''; b.disabled = true; b.style.setProperty('--p', 0); s.textContent = 'Fiche supprimée.'; i.focus();
            });
          },
        },
        {
          id: 'avec', name: 'Ce qui part avec', idea: 'Le bouton se déplie et liste ce qui disparaît aussi. On décide en connaissance de cause.',
          html: `<div class="c"><button class="t" aria-expanded="false"><span>Supprimer la fiche</span><i></i></button><div class="p"><div class="q" inert><ul><li>2 créneaux de cette semaine</li><li>5 articles des fournitures</li><li>Le partage avec Léa</li></ul><button class="o">Tout supprimer</button></div></div></div><span class="lu" role="status"></span>`,
          css: `
.c { width: 100%; max-width: 280px; border: 1.5px solid var(--alert); border-radius: var(--r); overflow: hidden; }
.t { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 48px; padding: 0 16px; border: 0; background: none; color: var(--alert); font-weight: 600; cursor: pointer; }
.t:focus-visible, .o:focus-visible { outline-offset: -4px; }
.o:focus-visible { outline-color: var(--alert-ink); }
.t i { width: 9px; height: 9px; border: solid currentColor; border-width: 0 2px 2px 0; rotate: 45deg; translate: 0 -3px; transition: rotate 260ms var(--ease), translate 260ms var(--ease); }
.c[data-o] .t i { rotate: 225deg; translate: 0 2px; }
.p { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 300ms var(--ease); } .c[data-o] .p { grid-template-rows: 1fr; }
.q { overflow: hidden; } .q ul { margin: 0; padding: 2px 16px 12px; list-style: none; font-size: 15px; }
.q li { padding: 7px 0; border-top: 1px solid var(--line); translate: 0 -10px; opacity: 0; transition: translate 260ms var(--ease), opacity 200ms; }
.c[data-o] li { translate: 0; opacity: 1; } .c[data-o] li:nth-child(2) { transition-delay: 60ms; } .c[data-o] li:nth-child(3) { transition-delay: 120ms; }
.o { width: 100%; min-height: 48px; border: 0; background: var(--alert); color: var(--alert-ink); font-weight: 600; cursor: pointer; }
.o:active { text-decoration: underline; }${LU}${CALME('.c')}`,
          js(root) {
            const c = root.querySelector('.c'), t = root.querySelector('.t'), q = root.querySelector('.q'), n = t.querySelector('span'), s = root.querySelector('.lu');
            const open = (on) => { c.toggleAttribute('data-o', on); q.inert = !on; t.setAttribute('aria-expanded', on); };
            t.addEventListener('click', () => { const on = !c.hasAttribute('data-o'); open(on); n.textContent = on ? 'Finalement, non' : 'Supprimer la fiche'; s.textContent = ''; });
            root.querySelector('.o').addEventListener('click', () => { t.focus(); open(false); n.textContent = 'Supprimée. Recommencer'; s.textContent = 'Fiche et 8 éléments supprimés'; });
          },
        },
        {
          id: 'capot', name: 'Sous capot', idea: 'Un capot à soulever, puis le bouton. Il se referme seul si on hésite.',
          html: `<div class="m"><button class="o" tabindex="-1">Supprimer</button><button class="k"><b>Soulever</b><small>pour supprimer</small></button></div><p class="s" role="status">La fiche est là.</p>`,
          css: `
.m { position: relative; width: 200px; height: 64px; margin-top: 26px; perspective: 500px; border-radius: calc(var(--r) + 4px); background: var(--sunken); border: 1.5px solid var(--ink); }
.m button { position: absolute; cursor: pointer; font-weight: 700; }
.o { inset: 6px; border: 0; border-radius: var(--r); background: var(--alert); color: var(--alert-ink); }
.o:active { inset: 9px; }
.k { inset: -1.5px; display: grid; align-content: center; border: 1.5px solid var(--ink); border-radius: inherit; background: repeating-linear-gradient(135deg, var(--surface) 0 10px, color-mix(in srgb, var(--alert) 14%, var(--surface)) 10px 20px); transform-origin: 50% 0; transition: transform 420ms cubic-bezier(.3, 1.3, .5, 1); }
.k small { font-size: 13px; font-weight: 500; }
.m[data-o] .k { transform: rotateX(112deg); } .m[data-o] .k > * { opacity: 0; }
@media (hover: hover) { .m:not([data-o]) .k:hover { transform: rotateX(16deg); } }
.s { margin: 12px 0 0; font-size: 14px; color: var(--muted); }${CALME('.m')}`,
          js(root) {
            const m = root.querySelector('.m'), k = root.querySelector('.k'), o = root.querySelector('.o'), s = root.querySelector('.s');
            let timer;
            const close = () => { clearTimeout(timer); const had = root.activeElement === o; delete m.dataset.o; o.tabIndex = -1; k.tabIndex = 0; if (had) k.focus(); };
            k.addEventListener('click', () => {
              if ('o' in m.dataset) { close(); s.textContent = 'La fiche est là.'; return; }
              m.dataset.o = ''; o.tabIndex = 0; k.tabIndex = -1; o.focus(); s.textContent = 'Encore un appui.';
              timer = setTimeout(() => { close(); s.textContent = 'Refermé, rien n’est supprimé.'; }, 5000);
            });
            o.addEventListener('click', () => { if (!('o' in m.dataset)) return; close(); s.textContent = 'Fiche supprimée.'; });
            return () => clearTimeout(timer);
          },
        },
      ],
    },
    {
      id: 'lien', montre: ['survol button, a'], name: 'Lien-bouton', size: 's',
      spec: 'Texte souligné épais, sans cadre, pour les actions discrètes.',
      trigger: 'survole, puis appuie',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un souligné épais, une teinte au survol.',
          html: `<button class="b">Voir les fiches</button>`,
          css: `
.b { min-height: 44px; padding: 0 4px; border: 0; border-radius: var(--r); background: none; font-weight: 600; text-decoration: underline; text-decoration-thickness: 2.5px; text-underline-offset: 5px; cursor: pointer; transition: transform 140ms var(--ease), background-color 140ms; }
@media (hover: hover) { .b:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.b:active { transform: scale(.97); }${CALME('.b')}`,
        },
        {
          id: 'repasse', name: 'Repassé', idea: 'Un court trait amorce le mot ; au passage, on le repasse jusqu’au bout. Discret, mais vivant.',
          html: `<button class="b"><span>Voir les fiches</span></button>`,
          css: `
.b { min-height: 44px; padding: 0 4px; border: 0; background: none; font-weight: 600; cursor: pointer; }
.b span { position: relative; display: block; padding: 5px 0; overflow: hidden; }
.b span::after { content: ""; position: absolute; inset: auto 0 0; height: 4px; background: currentColor; transform: translateX(-76%); transition: transform 420ms cubic-bezier(.65, 0, .2, 1); }
.b:hover span::after, .b:focus-visible span::after { transform: none; }
.b:active span::after { height: 7px; transform: none; }${CALME('.b')}`,
        },
        {
          id: 'fleche', name: 'Flèche longue', idea: 'La flèche s’allonge au lieu de se déplacer. Dit clairement qu’on change de page.',
          html: `<button class="b">Voir les fiches<i></i></button>`,
          css: `
.b { display: inline-flex; align-items: center; gap: 10px; width: 206px; min-height: 44px; padding: 0 4px; border: 0; background: none; font-weight: 600; cursor: pointer; white-space: nowrap; }
.b i { position: relative; width: 18px; height: 2px; background: currentColor; transition: width 320ms cubic-bezier(.3, 1.5, .5, 1); }
.b i::after { content: ""; position: absolute; right: 0; top: -3.5px; width: 9px; height: 9px; border: solid currentColor; border-width: 2px 2px 0 0; rotate: 45deg; }
.b:hover i, .b:focus-visible i { width: 48px; }
.b:active i { width: 8px; transition-duration: 90ms; }${CALME('.b')}`,
        },
        {
          id: 'crochets', name: 'Crochets', idea: 'Deux crochets s’écartent, puis se referment sur le mot à l’appui. Sans souligné.',
          html: `<button class="b">Voir les fiches</button>`,
          css: `
.b { position: relative; min-height: 44px; margin: 0 12px; padding: 0 14px; border: 0; background: none; font-weight: 600; cursor: pointer; }
.b::before, .b::after { content: ""; position: absolute; top: 11px; bottom: 11px; width: 6px; border: 2px solid currentColor; transition: translate 200ms cubic-bezier(.3, 1.8, .5, 1), top 200ms, bottom 200ms; }
.b::before { left: 0; border-right: 0; } .b::after { right: 0; border-left: 0; }
.b:hover::before, .b:focus-visible::before { translate: -9px 0; top: 6px; bottom: 6px; } .b:hover::after, .b:focus-visible::after { translate: 9px 0; top: 6px; bottom: 6px; }
.b:active::before { translate: 5px 0; } .b:active::after { translate: -5px 0; }${CALME('.b')}`,
        },
        {
          id: 'compte', name: 'Avec le nombre', idea: 'Le nombre est au bout du mot : on sait ce qu’il y a derrière avant d’y aller.',
          html: `<button class="b"><span>Voir les fiches</span><b><i>48</i><i aria-hidden="true">→</i></b></button>`,
          css: `
.b { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 4px; border: 0; background: none; cursor: pointer; font-weight: 600; }
.b span { border-bottom: 1.5px solid var(--line); transition: border-color 200ms; }
.b b { width: 34px; height: 26px; border-radius: 13px; background: var(--ink); color: var(--surface); font-size: 14px; overflow: hidden; font-variant-numeric: tabular-nums; transition: translate 90ms; }
.b i { display: grid; place-items: center; height: 26px; font-style: normal; transition: transform 260ms cubic-bezier(.6, 0, .2, 1); }
.b:hover i, .b:focus-visible i { transform: translateY(-100%); } .b:hover span { border-color: currentColor; }
.b:active b { translate: 6px 0; }${CALME('.b')}`,
        },
        {
          id: 'vague', name: 'Vague', idea: 'Le trait ondule sous le mot tant qu’on est dessus, et s’aplatit à l’appui.',
          html: `<button class="b"><span>Voir les fiches</span><svg viewBox="0 0 140 10" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 5q5-5 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>`,
          css: `
.b { width: min-content; white-space: nowrap; min-height: 48px; padding: 0 4px; border: 0; background: none; font-weight: 600; cursor: pointer; }
.b path { vector-effect: non-scaling-stroke; }
.b svg { display: block; width: 0; min-width: 100%; height: 12px; overflow: hidden; transform: scaleY(.3); transition: transform 300ms var(--ease); }
.b:hover svg, .b:focus-visible svg { transform: scaleY(1.2); }
.b:hover path, .b:focus-visible path { animation: coule 700ms linear infinite; }
.b:active svg { transform: scaleY(.1); transition-duration: 80ms; }
@keyframes coule { to { transform: translateX(20px); } }${CALME('.b')}`,
        },
        {
          id: 'marqueur', name: 'Marqueur', idea: 'Deux coups de surligneur, un aller et un retour, couvrent le mot. Se voit de loin sans devenir un bouton.',
          html: `<button class="b"><span>Voir les fiches</span></button>`,
          css: `
.b { position: relative; min-height: 44px; padding: 0 8px; border: 0; background: none; font-weight: 600; cursor: pointer; }
.b::before, .b::after { content: ""; position: absolute; inset: 9px 0 8px; background: color-mix(in srgb, var(--accent) 30%, transparent); }
.b::before { clip-path: polygon(0 12%, 0 12%, 1% 58%, 1% 58%); transition: clip-path 140ms ease-out 80ms; }
.b::after { clip-path: polygon(99% 48%, 99% 48%, 97% 90%, 97% 90%); transition: clip-path 120ms ease-in; }
.b span { position: relative; box-shadow: 0 5px color-mix(in srgb, var(--accent) 60%, transparent); }
.b:hover::before, .b:focus-visible::before { clip-path: polygon(0 12%, 100% 0, 99% 50%, 1% 58%); transition: clip-path 150ms cubic-bezier(.4, 0, .6, 1); }
.b:hover::after, .b:focus-visible::after { clip-path: polygon(1% 56%, 99% 48%, 97% 90%, 2% 100%); transition: clip-path 170ms cubic-bezier(.3, 0, .3, 1) 160ms; }
.b:active::before, .b:active::after { inset-block: 15px 8px; }${CALME('.b')}`,
        },
        {
          id: 'vignettes', name: 'Avec un aperçu', idea: 'Trois petites vignettes devant le mot s’écartent à l’approche : on voit déjà ce qu’il y a derrière.',
          html: `<button class="b"><i></i><i></i><i></i><span>Voir les fiches</span></button>`,
          css: `
.b { display: flex; align-items: center; min-height: 48px; padding: 0 6px 0 0; border: 0; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.b i { flex: none; width: 28px; height: 28px; margin-right: -4px; border: 1.5px solid var(--ink); border-radius: 6px; background: var(--accent); box-shadow: inset 0 0 0 4px var(--surface); transition: transform 320ms cubic-bezier(.3, 1.5, .5, 1); }
.b i { position: relative; z-index: 1; } .b i:nth-child(1) { z-index: 3; transform: translateX(26px); } .b i:nth-child(2) { z-index: 2; background: var(--warn); transform: translateX(13px); transition-delay: 30ms; } .b i:nth-child(3) { background: var(--ok); }
.b span { margin-left: 16px; text-decoration: underline 1.5px; text-underline-offset: 6px; }
.b:hover i, .b:focus-visible i { transform: none; } .b:hover span { text-decoration-thickness: 3px; }
.b:active i { transform: translateY(3px); transition-duration: 80ms; }${CALME('.b')}`,
        },
      ],
    },
    {
      id: 'bascule', name: 'Bouton à bascule', size: 's',
      spec: 'Contour au repos, plein ou teinté quand il est actif, parfois une coche devant. Rebond à l’activation.',
      trigger: 'appuie deux fois',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Se teinte, prend une coche et rebondit à 112 %.',
          html: `<button class="b" aria-pressed="false"><span></span>Favori</button>`,
          css: `${CADRE}
.b { transition: transform 140ms var(--ease), background-color 140ms; }
.b:active { transform: scale(.97); }
.b[aria-pressed=true] { background: color-mix(in srgb, var(--accent) 18%, transparent); border-color: var(--accent); animation: bond 240ms var(--ease); }
.b[aria-pressed=true] span::before { content: "✓ "; }
@keyframes bond { 50% { transform: scale(1.12); } }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
        {
          id: 'glissiere', name: 'Glissière', idea: 'L’interrupteur est dans le bouton : on lit marche ou arrêt sans comparer deux couleurs.',
          html: `<button class="b" aria-pressed="false">Favori<i></i></button>`,
          css: `${CADRE}
.b { display: inline-flex; align-items: center; gap: 14px; min-height: 48px; padding: 0 10px 0 18px; }
.b i { position: relative; width: 46px; height: 26px; border: 1.5px solid currentColor; border-radius: 13px; transition: background-color 90ms 60ms; }
.b i::before { content: ""; position: absolute; inset: 3px 23px 3px 3px; border-radius: 9px; background: currentColor; transition: left 260ms var(--ease) 80ms, right 160ms var(--ease), background-color 1ms 80ms; }
.b:active i::before { right: 15px; }
.b[aria-pressed=true] i { background: var(--accent); border-color: var(--accent); }
.b[aria-pressed=true] i::before { left: 23px; right: 3px; background: var(--accent-ink); }
.b[aria-pressed=true]:active i::before { left: 15px; }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
        {
          id: 'trace', name: 'Cœur tracé', idea: 'Le cœur se dessine d’un trait, puis se remplit. Aucune boîte : tient dans une ligne de texte.',
          html: `<button class="b" aria-pressed="false"><svg viewBox="0 0 28 26" width="28" height="26" aria-hidden="true"><path class="f" d="M14 23C5 17 3 13 3 9a5.5 5.5 0 0 1 11-1.5A5.5 5.5 0 0 1 25 9c0 4-2 8-11 14z"/><path class="t" pathLength="1" d="M14 23C5 17 3 13 3 9a5.5 5.5 0 0 1 11-1.5A5.5 5.5 0 0 1 25 9c0 4-2 8-11 14z"/></svg>Favori</button>`,
          css: `
.b { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 8px; border: 0; background: none; font-weight: 600; cursor: pointer; }
.b path { fill: none; stroke: var(--muted); stroke-width: 2; stroke-linejoin: round; }
.b .f { fill: var(--accent); fill-opacity: 0; transform-origin: 50% 60%; transition: fill-opacity 120ms; }
.b .t { stroke: var(--accent); stroke-width: 3; stroke-dasharray: 1 1; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset 220ms ease-in, opacity 1ms 220ms; }
.b[aria-pressed=true] .t { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 300ms cubic-bezier(.4, 0, .3, 1), opacity 1ms; }
.b[aria-pressed=true] .f { fill-opacity: 1; transition-delay: 260ms; animation: bat 240ms 260ms ease-out; }
.b:active svg { scale: .85; }
@keyframes bat { 40% { transform: scale(1.25); } }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
        {
          id: 'enfonce', name: 'Reste enfoncé', idea: 'Une vraie touche : elle descend, reste en bas et allume son voyant. Un second appui la relève.',
          html: `<button class="b" aria-pressed="false"><span><i></i>Favori</span></button>`,
          css: `
.b { height: 58px; padding: 0 0 8px; border: 0; border-radius: calc(var(--r) + 2px); background: color-mix(in srgb, var(--ink) 38%, var(--surface)); cursor: pointer; }
.b span { display: grid; place-items: center; height: 50px; padding: 5px 30px 3px; border: 1.5px solid var(--ink); border-radius: inherit; background: var(--surface); font-weight: 600; transition: transform 70ms ease-in; }
.b i { width: 26px; height: 5px; border-radius: 3px; background: var(--line); }
.b[aria-pressed=true] span { transform: translateY(6px); background: var(--sunken); }
.b:active span { transform: translateY(8px) !important; }
.b[aria-pressed=true] i { background: var(--accent); }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
        {
          id: 'retourne', name: 'Deux faces', idea: 'Le bouton se retourne comme une carte : au dos, l’état est écrit en toutes lettres.',
          html: `<button class="b" aria-pressed="false" aria-label="Favori"><span class="c"><span>Favori ?</span><span>Dans mes favoris</span></span></button>`,
          css: `
.b { width: 184px; height: 48px; padding: 0; border: 0; background: none; perspective: 600px; cursor: pointer; font-weight: 600; border-radius: var(--r); }
.c { display: block; position: relative; height: 100%; transform-style: preserve-3d; transition: transform 480ms cubic-bezier(.4, 0, .2, 1); }
.c span { position: absolute; inset: 0; display: grid; place-items: center; border: 1.5px solid var(--ink); border-radius: var(--r); backface-visibility: hidden; -webkit-backface-visibility: hidden; background: var(--surface); }
.c span + span { transform: rotateX(180deg); background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
@media (hover: hover) { .b:hover .c { transform: rotateX(18deg); } }
.b[aria-pressed=true] .c { transform: rotateX(180deg); }
@media (hover: hover) { .b[aria-pressed=true]:hover .c { transform: rotateX(164deg); } }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
        {
          id: 'signet', name: 'Signet', idea: 'Un ruban descend du bord et dépasse en bas. Le même ruban peut marquer la fiche dans la liste.',
          html: `<button class="b" aria-pressed="false"><i></i>Favori</button>`,
          css: `${CADRE}
.b { position: relative; min-height: 48px; padding: 0 22px 0 50px; }
.b i { position: absolute; left: 18px; top: -1.5px; width: 18px; height: 12px; background: var(--ink); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 6px), 0 100%); transition: height 420ms cubic-bezier(.3, 1.7, .5, 1), background-color 160ms; }
@media (hover: hover) { .b:hover i { height: 20px; } }
.b:active i { height: 26px; }
.b[aria-pressed=true] i { height: 58px; background: var(--accent); }
.b[aria-pressed=true]:active i { height: 44px; }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
        {
          id: 'tampon', name: 'Tampon', idea: 'Un coup de tampon de travers, sec. Le geste est franc et ne se confond avec aucun autre bouton.',
          html: `<button class="b" aria-pressed="false">Favori<b aria-hidden="true">Gardée</b></button>`,
          css: `${CADRE}
.b { position: relative; min-width: 176px; min-height: 56px; border-style: dashed; padding: 0 92px 0 18px; text-align: left; }
.b b { position: absolute; right: 9px; top: 9px; padding: 2px 9px; border: 3px double var(--ink); border-radius: 4px; background: var(--surface); font-size: 16px; rotate: -9deg; opacity: 0; scale: 2.2; }
.b[aria-pressed=true] { border-style: solid; animation: coup 160ms 160ms ease-out; }
.b[aria-pressed=true] b { opacity: 1; scale: 1; transition: scale 170ms cubic-bezier(.6, 0, 1, .6), opacity 60ms; }
.b:active { background: color-mix(in srgb, var(--ink) 8%, transparent); }
@keyframes coup { 30% { transform: translateY(3px) rotate(.8deg); } 65% { transform: translateY(-1px); } }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
        {
          id: 'corne', name: 'Coin corné', idea: 'On corne la page : le coin se plie et reste plié. Sobre, et parlant pour un recueil de fiches.',
          html: `<button class="b" aria-pressed="false"><span>Favori</span></button>`,
          css: `
.b { min-height: 50px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; }
.b span { --k: 13px; position: relative; display: grid; place-items: center; min-height: 50px; padding: 0 36px 0 22px; background: color-mix(in srgb, var(--ink) 11%, var(--surface)); clip-path: polygon(0 0, calc(100% - var(--k)) 0, 100% var(--k), 100% 100%, 0 100%); transition: clip-path 300ms var(--ease); }
.b span::after { content: ""; position: absolute; top: 0; right: 0; width: var(--k); height: var(--k); background: color-mix(in srgb, var(--ink) 45%, var(--surface)); transition: width 300ms var(--ease), height 300ms var(--ease); }
@media (hover: hover) { .b:hover span { --k: 17px; } }
.b[aria-pressed=true] span { --k: 26px; }
.b[aria-pressed=true] span::after { background: var(--accent); }
.b:active span { --k: 20px; }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); },
        },
      ],
    },
    {
      id: 'segmente', name: 'Boutons segmentés', size: 'm',
      spec: 'Deux ou trois boutons collés, l’actif est plein ou souligné. Pour la période, le tri ou l’affichage.',
      trigger: 'passe d’une période à l’autre, à la souris ou avec les flèches',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Trois boutons collés, l’actif est plein.',
          html: `<fieldset class="g"><legend class="lu">Période</legend><label><input type="radio" name="p">Jour</label><label><input type="radio" name="p" checked>Semaine</label><label><input type="radio" name="p">Mois</label></fieldset>`,
          css: `
.g { display: flex; margin: 0; padding: 0; border: 1.5px solid var(--ink); border-radius: var(--r); }
.g label { position: relative; display: grid; place-items: center; min-height: 44px; padding: 0 18px; font-weight: 600; cursor: pointer; transition: background-color 140ms; }
.g label + label { border-left: 1.5px solid var(--ink); }
.g input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
@media (hover: hover) { .g label:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.g label:has(:checked) { background: var(--ink); color: var(--surface); }
.g label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; z-index: 1; }${LU}${CALME('.g')}`,
        },
        {
          id: 'curseur', name: 'Curseur étiré', idea: 'Un seul bloc plein glisse et s’étire en route : l’œil suit d’où l’on vient et où l’on va.',
          html: `<fieldset class="g"><legend class="lu">Période</legend><i></i><label><input type="radio" name="p">Jour</label><label><input type="radio" name="p" checked>Semaine</label><label><input type="radio" name="p">Mois</label></fieldset>`,
          css: `
.g { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; max-width: 300px; margin: 0; padding: 4px; border: 0; border-radius: calc(var(--r) + 4px); background: color-mix(in srgb, var(--ink) 10%, transparent); }
.g i { position: absolute; inset: 4px auto 4px 0; border-radius: var(--r); background: var(--accent); }
.g label { position: relative; display: grid; place-items: center; min-height: 44px; font-weight: 600; cursor: pointer; transition: color 1ms 165ms; }
.g input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.g label:has(:checked) { color: var(--accent-ink); transition-delay: 110ms; }
.g:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }${LU}`,
          js(root) {
            const g = root.querySelector('.g'), i = root.querySelector('i');
            const box = () => { const l = g.querySelector('label:has(:checked)'); return { left: `${l.offsetLeft}px`, width: `${l.offsetWidth}px` }; };
            let last = box();
            Object.assign(i.style, last);
            const go = (anim) => {
              const a = last, b = box();
              Object.assign(i.style, b);
              last = b;
              if (!anim || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              const l = Math.min(parseFloat(a.left), parseFloat(b.left)), r = Math.max(parseFloat(a.left) + parseFloat(a.width), parseFloat(b.left) + parseFloat(b.width));
              i.animate([a, { left: `${l}px`, width: `${r - l}px`, top: '9px', bottom: '9px', offset: .42 }, b], { duration: 340, easing: 'cubic-bezier(.5, 0, .2, 1)' });
            };
            g.addEventListener('change', () => go(true));
            const ro = new ResizeObserver(() => go(false));
            ro.observe(g);
            return () => ro.disconnect();
          },
        },
        {
          id: 'souligne', name: 'Trait qui rampe', idea: 'Pas de boîte, un seul trait : il fait le dos rond, comme une chenille, puis se rallonge sous le nouveau choix. Le plus discret.',
          html: `<fieldset class="g"><legend class="lu">Période</legend><label><input type="radio" name="p" value="0">Jour</label><label><input type="radio" name="p" value="1" checked>Semaine</label><label><input type="radio" name="p" value="2">Mois</label><i></i></fieldset>`,
          css: `
.g { position: relative; display: flex; gap: 6px; margin: 0; padding: 0; border: 0; border-bottom: 1.5px solid var(--line); }
.g i { position: absolute; bottom: -2.5px; height: 4px; border-top: 4px solid var(--accent); }
.g label { position: relative; display: grid; place-items: center; min-height: 46px; padding: 0 14px; color: var(--muted); font-weight: 600; cursor: pointer; transition: color 160ms; }
.g input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.g label:hover, .g label:has(:checked) { color: var(--ink); }
.g label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -3px; }${LU}${CALME('.g')}`,
          js(root) {
            const g = root.querySelector('.g'), i = root.querySelector('i');
            let was;
            const put = () => {
              const l = g.querySelector('label:has(:checked)'), a = was, x = l.offsetLeft + 14, r = g.clientWidth - l.offsetLeft - l.offsetWidth + 14;
              was = { left: x, right: r };
              Object.assign(i.style, { left: `${x}px`, right: `${r}px` });
              if (!a || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              // The tail joins the head and the back arches, then the head goes on alone.
              const w = g.clientWidth, on = x > a.left, head = on ? w - a.right : a.left;
              const box = (left, right, height, borderRadius) => ({ left: `${left}px`, right: `${right}px`, height: `${height}px`, borderRadius });
              i.animate([
                { ...box(a.left, a.right, 4, '0'), easing: 'cubic-bezier(.4, 0, .5, 1)' },
                { ...box(on ? head - 26 : head - 6, on ? w - head - 6 : w - head - 26, 15, '50% 50% 0 0 / 100% 100% 0 0'), offset: .45, easing: 'cubic-bezier(.3, 0, .2, 1)' },
                box(x, r, 4, '0'),
              ], 360);
            };
            put();
            g.addEventListener('change', put);
          },
        },
        {
          id: 'initiales', name: 'Initiales', idea: 'Les choix fermés se réduisent à une lettre, l’actif s’ouvre en entier. Tient sur un petit téléphone.',
          html: `<fieldset class="g"><legend class="lu">Période</legend><label><input type="radio" name="p" aria-label="Jour"><b>J</b><span>our</span></label><label><input type="radio" name="p" aria-label="Semaine" checked><b>S</b><span>emaine</span></label><label><input type="radio" name="p" aria-label="Mois"><b>M</b><span>ois</span></label></fieldset>`,
          css: `
.g { display: flex; gap: 6px; margin: 0; padding: 0; border: 0; }
.g label { position: relative; display: flex; align-items: center; min-width: 46px; height: 46px; padding: 0 16px; border-radius: 23px; border: 1.5px solid var(--line); font-weight: 600; cursor: pointer; transition: background-color 220ms, border-color 220ms; }
.g b { font-weight: inherit; min-width: 11px; text-align: center; }
.g span { max-width: 0; overflow: hidden; transition: max-width 380ms cubic-bezier(.3, 1.25, .5, 1); }
.g input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.g label:hover { border-color: var(--ink); }
.g label:has(:checked) { background: var(--ink); border-color: var(--ink); color: var(--surface); }
.g label:has(:checked) span { max-width: 80px; }
.g label:active { scale: .92; }
.g label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }${LU}${CALME('.g')}`,
        },
        {
          id: 'cadran', name: 'Cadran', idea: 'Un gros bouton rotatif à trois crans. Le pointeur dépasse un peu avant de se caler.',
          html: `<fieldset class="g"><legend class="lu">Période</legend><i></i><label><input type="radio" name="p">Jour</label><label><input type="radio" name="p" checked>Semaine</label><label><input type="radio" name="p">Mois</label></fieldset>`,
          css: `
.g { position: relative; width: 250px; height: 150px; margin: 0; padding: 0; border: 0; }
.g i { --a: 0deg; position: absolute; left: 85px; top: 62px; width: 80px; height: 80px; border: 1.5px solid var(--ink); border-radius: 50%; background: var(--sunken); transform: rotate(var(--a)); transition: transform 420ms cubic-bezier(.3, 1.9, .5, 1); }
.g i::before { content: ""; position: absolute; left: calc(50% - 4px); top: 5px; width: 8px; height: 30px; border-radius: 4px; background: var(--accent); }
.g:has(label:nth-of-type(1) :checked) i { --a: -62deg; } .g:has(label:nth-of-type(3) :checked) i { --a: 62deg; }
.g label { position: absolute; display: grid; place-items: center; width: 84px; height: 48px; font-weight: 500; color: var(--muted); cursor: pointer; transition: color 160ms; }
.g label:nth-of-type(1) { left: 0; top: 48px; } .g label:nth-of-type(2) { left: 83px; top: 6px; } .g label:nth-of-type(3) { right: 0; top: 48px; }
.g input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.g label:hover { color: var(--ink); } .g label:has(:checked) { color: var(--ink); font-weight: 700; }
.g:has(:focus-visible) i { outline: 3px solid var(--accent); outline-offset: 3px; }${LU}${CALME('.g')}`,
        },
        {
          id: 'classeur', name: 'Classeur', idea: 'L’onglet choisi se lève et ne fait qu’un avec la page dessous : on voit ce qu’il commande.',
          html: `<div class="k"><fieldset class="g"><legend class="lu">Période</legend><label><input type="radio" name="p" value="Mardi : point d’équipe"><span>Jour</span></label><label><input type="radio" name="p" value="5 créneaux prévus sur 7" checked><span>Semaine</span></label><label><input type="radio" name="p" value="22 réunions en décembre"><span>Mois</span></label></fieldset><p aria-live="polite"><span>5 créneaux prévus sur 7</span></p></div>`,
          css: `
.k { width: 100%; max-width: 290px; padding-top: 6px; }
.g { display: flex; align-items: flex-end; gap: 4px; margin: 0; padding: 0 8px; border: 0; }
.g label { position: relative; flex: 1; cursor: pointer; }
.g label span { display: grid; place-items: center; height: 44px; padding: 0 8px; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: var(--r) var(--r) 0 0; background: var(--sunken); font-weight: 600; transition: height 240ms cubic-bezier(.3, 1.6, .5, 1); }
.g input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.g label:has(:checked) span { height: 52px; margin-bottom: -1.5px; padding-bottom: 1.5px; background: var(--surface); position: relative; z-index: 1; pointer-events: none; }
.g :focus-visible + span { outline: 3px solid var(--accent); outline-offset: -5px; }
.k p { margin: 0; padding: 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); overflow: hidden; }
.k p span { display: block; animation: sort 260ms var(--ease); }
@keyframes sort { from { transform: translateY(-14px); opacity: 0; } }${LU}${CALME('.k')}`,
          js(root) {
            const p = root.querySelector('p');
            root.querySelector('.g').addEventListener('change', (e) => { const s = document.createElement('span'); s.textContent = e.target.value; p.replaceChildren(s); });
          },
        },
        {
          id: 'cases', name: 'En petites cases', idea: 'Chaque choix dessine sa durée : une case, sept, un mois. Se comprend sans lire.',
          html: `<fieldset class="g"><legend class="lu">Période</legend><label><input type="radio" name="p"><i data-n="1"></i>Jour</label><label><input type="radio" name="p" checked><i data-n="7"></i>Semaine</label><label><input type="radio" name="p"><i data-n="28"></i>Mois</label></fieldset>`,
          css: `
.g { display: flex; gap: 8px; margin: 0; padding: 0; border: 0; }
.g label { position: relative; display: grid; justify-items: center; align-content: space-between; width: 88px; height: 82px; padding: 12px 0 8px; font-size: 15px; font-weight: 600; cursor: pointer; border-radius: var(--r); }
.g input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.g i { display: grid; grid-template-columns: repeat(7, 7px); gap: 2px; align-content: center; height: 36px; }
.g i[data-n="1"] { grid-template-columns: 30px; } .g i[data-n="1"] b { height: 30px; }
.g i[data-n="7"] b { height: 30px; }
.g b { height: 7px; border-radius: 1.5px; background: color-mix(in srgb, var(--ink) 24%, transparent); transition: background-color 120ms calc(var(--i) * var(--d)); }
.g label:hover b { background: color-mix(in srgb, var(--ink) 45%, transparent); }
.g label:has(:checked) b { background: var(--accent); animation: saute 260ms calc(var(--i) * var(--d)) var(--ease) backwards; }
.g label:has(:checked) { box-shadow: inset 0 0 0 1.5px var(--ink); }
.g label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
@keyframes saute { from { transform: scale(.2); } 60% { transform: scale(1.15); } }${LU}${CALME('.g')}`,
          js(root) {
            for (const i of root.querySelectorAll('i')) {
              const n = +i.dataset.n;
              i.style.setProperty('--d', `${Math.min(45, 320 / n)}ms`);
              for (let k = 0; k < n; k += 1) { const b = document.createElement('b'); b.style.setProperty('--i', k); i.append(b); }
            }
          },
        },
        {
          id: 'un', name: 'Un seul à la fois', idea: 'Un seul grand mot ; un appui passe au suivant et le mot roule. Prend le moins de place.',
          html: `<button class="b"><span class="lu">Période :</span><span class="r"><b>Semaine</b></span><span class="t" aria-hidden="true"><i></i><i data-on></i><i></i></span></button>`,
          css: `
.b { display: inline-flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 6px; border: 0; background: none; cursor: pointer; font-size: 28px; letter-spacing: -.01em; }
.r { position: relative; display: block; width: 122px; height: 40px; overflow: hidden; text-align: left; }
.r b { position: absolute; inset: 0; line-height: 40px; font-weight: 700; }
.t { display: grid; gap: 5px; } .t i { width: 6px; height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--ink) 35%, transparent); transition: height 260ms var(--ease), background-color 200ms; } .t i[data-on] { height: 16px; background: var(--accent); }
.b:active .r { translate: 0 -3px; }${LU}${CALME('.b')}`,
          js(root) {
            const names = ['Jour', 'Semaine', 'Mois'];
            const r = root.querySelector('.r'), dots = root.querySelectorAll('.t i');
            let n = 1;
            root.querySelector('.b').addEventListener('click', () => {
              n = (n + 1) % 3;
              dots.forEach((d, i) => d.toggleAttribute('data-on', i === n));
              const old = r.lastElementChild, now = document.createElement('b');
              now.textContent = names[n];
              r.replaceChildren(now);
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              old.setAttribute('aria-hidden', 'true');
              r.prepend(old);
              const o = { duration: 340, easing: 'cubic-bezier(.6, 0, .2, 1)' };
              old.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], o).onfinish = () => old.remove();
              now.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], o);
            });
          },
        },
      ],
    },
    {
      id: 'filtres', name: 'Pastilles de filtre', size: 'm',
      spec: 'Petite pilule, inversée quand elle est active. « À venir » a un contour pointillé.',
      trigger: 'choisis deux filtres, puis enlèves-en un',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Des pilules qui s’inversent quand on les choisit.',
          html: `<div class="f" role="group" aria-label="Filtres"><button aria-pressed="false">Interne</button><button aria-pressed="true">Rapide</button><button aria-pressed="false">Sans budget</button><button aria-pressed="false">Ce mois-ci</button><button disabled>Archivé, à venir</button></div>`,
          css: `
.f { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; max-width: 320px; }
.f button { min-height: 44px; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: 99px; background: none; font-size: 15px; font-weight: 500; cursor: pointer; transition: transform 140ms var(--ease), background-color 140ms; }
@media (hover: hover) { .f button:enabled:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.f button:active:enabled { transform: scale(.97); }
.f button[aria-pressed=true], .f button[aria-pressed=true]:enabled:hover { background: var(--ink); color: var(--surface); }
.f button:disabled { border-style: dashed; color: var(--muted); cursor: not-allowed; }${CALME('.f')}`,
          js(root) { root.querySelector('.f').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); },
        },
        {
          id: 'devant', name: 'Passent devant', idea: 'Les filtres choisis se rangent en tête ; les autres se poussent. Les actifs restent toujours en vue.',
          html: `<div class="f" role="group" aria-label="Filtres"><button aria-pressed="false">Interne</button><button aria-pressed="false">Rapide</button><button aria-pressed="false">Sans budget</button><button aria-pressed="false">Ce mois-ci</button><button disabled>Archivé, à venir</button></div>`,
          css: `
.f { display: flex; flex-wrap: wrap; gap: 8px; width: 100%; max-width: 310px; }
.f button { min-height: 44px; padding: 0 14px; border: 0; border-radius: var(--r); background: color-mix(in srgb, var(--ink) 9%, var(--surface)); font-size: 15px; font-weight: 600; cursor: pointer; transition: background-color 200ms, color 200ms; }
.f button[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); z-index: 1; }
.f button:active:enabled { scale: 1.06; }
.f button:disabled { background: none; box-shadow: none; outline: 1.5px dashed var(--line); outline-offset: -1.5px; color: var(--muted); font-weight: 500; cursor: not-allowed; }${CALME('.f')}`,
          js(root) {
            const f = root.querySelector('.f'), all = [...f.children];
            f.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const from = new Map(all.map((x) => [x, x.getBoundingClientRect()]));
              b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
              const on = (x) => x.getAttribute('aria-pressed') === 'true';
              f.append(...all.filter(on), ...all.filter((x) => !on(x)));
              b.focus({ focusVisible: false });
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              all.forEach((x) => {
                const a = from.get(x), z = x.getBoundingClientRect();
                if (a.x !== z.x || a.y !== z.y) x.animate([{ transform: `translate(${a.x - z.x}px, ${a.y - z.y}px)` }, { transform: 'none' }], { duration: x === b ? 420 : 300, easing: 'cubic-bezier(.3, 1.2, .4, 1)' });
              });
            });
          },
        },
        {
          id: 'croix', name: 'Avec sa croix', idea: 'Une croix s’ouvre dans la pastille active, et « Tout effacer » n’apparaît que s’il sert.',
          html: `<div class="f" role="group" aria-label="Filtres"><button aria-pressed="false">Interne<i></i></button><button aria-pressed="true">Rapide<i></i></button><button aria-pressed="false">Sans budget<i></i></button><button aria-pressed="false">Ce mois-ci<i></i></button><button disabled>Archivé, à venir</button><button class="v">Tout effacer</button></div>`,
          css: `
.f { display: flex; flex-wrap: wrap; gap: 8px; width: 100%; max-width: 330px; }
.f button { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border: 1.5px solid var(--line); border-radius: 99px; background: none; font-size: 15px; font-weight: 500; cursor: pointer; transition: border-color 160ms, background-color 160ms; }
.f i { position: relative; width: 0; height: 12px; opacity: 0; rotate: -90deg; transition: width 240ms var(--ease), margin 240ms var(--ease), rotate 320ms var(--ease), opacity 160ms; }
.f i::before, .f i::after { content: ""; position: absolute; left: 0; top: 5px; width: 12px; height: 2px; background: currentColor; rotate: 45deg; } .f i::after { rotate: -45deg; }
.f button:enabled:hover { border-color: var(--ink); }
.f [aria-pressed=true] { border-color: var(--ink); background: color-mix(in srgb, var(--accent) 20%, transparent); }
.f [aria-pressed=true] i { width: 12px; margin-left: 9px; opacity: 1; rotate: 0deg; }
.f [aria-pressed=true]:active i { rotate: 90deg; }
.f button:disabled { border-style: dashed; color: var(--muted); cursor: not-allowed; }
.f .v { border-color: transparent; padding: 0 8px; text-decoration: underline; text-underline-offset: 4px; } .f:not(:has([aria-pressed=true])) .v { visibility: hidden; }${CALME('.f')}`,
          js(root) {
            const f = root.querySelector('.f');
            f.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              if (!b.matches('.v')) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
              f.querySelectorAll('[aria-pressed]').forEach((x) => x.setAttribute('aria-pressed', false));
              f.querySelector('button').focus();
            });
          },
        },
        {
          id: 'compte', name: 'Combien il en reste', idea: 'Chaque filtre dit combien de fiches il laisse : sa jauge, pleine d’abord, se vide jusqu’à cette part. Jamais de liste vide par surprise.',
          html: `<div class="k"><p role="status"><b>48</b> fiches</p><div class="f" role="group" aria-label="Filtres"><button aria-pressed="false" data-m="0">Interne<small></small></button><button aria-pressed="false" data-m="1">Rapide<small></small></button><button aria-pressed="false" data-m="2">Sans budget<small></small></button><button aria-pressed="false" data-m="3">Ce mois-ci<small></small></button><button disabled>Archivé, à venir</button></div></div>`,
          css: `
.k { width: 100%; max-width: 320px; } .k p { margin: 0 0 12px; font-size: 16px; } .k b { font-size: 34px; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.f { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
.f button { position: relative; display: flex; justify-content: space-between; align-items: center; min-height: 46px; padding: 0 2px; border: 0; border-bottom: 1.5px solid var(--line); background: none; font-size: 15px; font-weight: 600; text-align: left; cursor: pointer; }
.f button::after { content: ""; position: absolute; inset: auto 0 -1.5px; height: 4px; background: color-mix(in srgb, var(--ink) 40%, var(--surface)); transform: scaleX(var(--p)); transform-origin: 0 0; transition: transform 200ms var(--ease); }
.f [aria-pressed=true]::after { background: var(--accent); animation: vide 380ms cubic-bezier(.5, 0, .2, 1); }
@keyframes vide { from, 15% { transform: none; } }
.f small { font-size: 14px; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
.f button:active:enabled { translate: 0 1px; }
.f button:disabled { border-bottom-style: dashed; color: var(--muted); font-weight: 500; cursor: not-allowed; } .f button:disabled::after { content: none; }${CALME('.k')}`,
          js(root) {
            // 48 sheets, each a set of the four filters; the counts are really counted.
            const all = Array.from({ length: 48 }, (_, i) => [i % 2 === 0, i % 3 !== 0, i % 4 === 1 || i % 5 === 0, i % 5 < 3]);
            const f = root.querySelector('.f'), b = root.querySelector('b'), bs = [...f.querySelectorAll('[data-m]')];
            let shown = 48, raf;
            const count = (set) => all.filter((r) => set.every((m) => r[m])).length;
            const paint = () => {
              const on = bs.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => +x.dataset.m);
              bs.forEach((x) => { const c = count([...new Set([...on, +x.dataset.m])]); x.lastElementChild.textContent = c; x.style.setProperty('--p', c / all.length); });
              const to = count(on);
              cancelAnimationFrame(raf);
              const step = () => { shown += Math.sign(to - shown); b.textContent = shown; if (shown !== to) raf = requestAnimationFrame(step); };
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) { shown = to; b.textContent = to; } else if (shown !== to) step();
            };
            f.addEventListener('click', (e) => { const x = e.target.closest('[data-m]'); if (!x) return; x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); paint(); });
            paint();
            return () => cancelAnimationFrame(raf);
          },
        },
        {
          id: 'composte', name: 'Composté', idea: 'Un ticket qu’on poinçonne : choisi, il a un vrai trou. Se voit même en noir et blanc.',
          html: `<div class="f" role="group" aria-label="Filtres"><button aria-pressed="false"><span>Interne</span></button><button aria-pressed="true"><span>Rapide</span></button><button aria-pressed="false"><span>Sans budget</span></button><button aria-pressed="false"><span>Ce mois-ci</span></button><button disabled><span>Archivé, à venir</span></button></div>`,
          css: `
.f { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; max-width: 300px; }
.f button { min-height: 48px; padding: 0; border: 0; background: none; cursor: pointer; border-radius: 4px; }
.f span { --t: 0px; display: flex; align-items: center; height: 48px; padding: 0 34px 0 14px; font-size: 15px; font-weight: 600; background: color-mix(in srgb, var(--ink) 14%, var(--surface)); -webkit-mask: radial-gradient(circle at calc(100% - 20px) 50%, transparent var(--t), black calc(var(--t) + .7px)); mask: radial-gradient(circle at calc(100% - 20px) 50%, transparent var(--t), black calc(var(--t) + .7px)); clip-path: polygon(0 0, 100% 0, 100% 12%, calc(100% - 4px) 22%, 100% 32%, calc(100% - 4px) 42%, 100% 50%, calc(100% - 4px) 60%, 100% 70%, calc(100% - 4px) 80%, 100% 90%, 100% 100%, 0 100%); }
.f [aria-pressed=true] span { --t: 8px; background: color-mix(in srgb, var(--accent) 36%, var(--surface)); animation: poinc 150ms steps(3); }
.f button:active:enabled span { transform: scale(.95, .9); }
.f button:disabled { cursor: not-allowed; } .f button:disabled span { background: none; border: 1.5px dashed var(--line); clip-path: none; color: var(--muted); font-weight: 500; padding-right: 0; }
@keyframes poinc { 0% { transform: scale(.93, .86); } 60% { transform: scale(1.03, 1.05); } }${CALME('.f')}`,
          js(root) { root.querySelector('.f').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); },
        },
        {
          id: 'phrase', name: 'En phrase', idea: 'Les filtres écrivent une phrase. On relit ce qu’on cherche au lieu de décoder des couleurs.',
          html: `<p class="f">Je cherche une fiche <button aria-pressed="false">interne</button> <button aria-pressed="true">rapide</button> <button aria-pressed="false">sans budget</button> et <button aria-pressed="false">de ce mois</button>. <button disabled>Archivée, à venir</button></p>`,
          css: `
.f { margin: 0; max-width: 320px; font-size: 21px; line-height: 46px; }
.f button { position: relative; min-height: 44px; padding: 0 2px; border: 0; background: none; line-height: 1.2; font-weight: 500; color: var(--muted); cursor: pointer; transition: color 200ms; }
.f button::before { content: ""; position: absolute; inset: auto 0 5px; height: 5px; background: var(--accent); transform: scaleX(0); transform-origin: 0 0; transition: transform 340ms cubic-bezier(.6, 0, .2, 1); }
.f button::after { content: ""; position: absolute; inset: auto 0 8px; border-top: 2px dotted currentColor; }
.f button[aria-pressed=true] { color: var(--ink); font-weight: 700; }
.f button[aria-pressed=true]::before { transform: none; }
.f button[aria-pressed=true]::after { opacity: 0; }
.f button:active:enabled { translate: 0 2px; }
.f button:disabled { font-size: 15px; cursor: not-allowed; } .f button:disabled::after { border-top-style: dashed; }${CALME('.f')}`,
          js(root) { root.querySelector('.f').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); },
        },
        {
          id: 'soudees', name: 'Soudées', idea: 'Deux filtres voisins actifs fondent en une seule forme : on voit qu’ils s’additionnent.',
          html: `<div class="f" role="group" aria-label="Filtres"><button aria-pressed="false">Interne</button><button aria-pressed="true">Rapide</button><button aria-pressed="true">Sans budget</button><button aria-pressed="false">Ce mois-ci</button><button disabled>Archivé, à venir</button></div>`,
          css: `
.f { display: grid; width: 190px; }
.f button { position: relative; min-height: 44px; border: 0; border-radius: 22px; background: none; font-size: 15px; font-weight: 600; cursor: pointer; transition: color 200ms; }
.f button::before { content: ""; position: absolute; z-index: -1; inset: 3px 0; border-radius: 19px; background: color-mix(in srgb, var(--ink) 10%, transparent); transition: inset 320ms cubic-bezier(.3, 1.4, .5, 1), border-radius 320ms var(--ease), background-color 200ms; }
.f { isolation: isolate; }
.f button:active:enabled::before { inset-inline: 10px; }
.f [aria-pressed=true] { color: var(--accent-ink); } .f [aria-pressed=true]::before { background: var(--accent); }
.f [aria-pressed=true]:has(+ [aria-pressed=true])::before { bottom: 0; border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
.f [aria-pressed=true] + [aria-pressed=true]::before { top: 0; border-top-left-radius: 0; border-top-right-radius: 0; }
.f button:disabled { color: var(--muted); font-weight: 500; cursor: not-allowed; } .f button:disabled::before { background: none; border: 1.5px dashed var(--line); }${CALME('.f')}`,
          js(root) { root.querySelector('.f').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); },
        },
        {
          id: 'pions', name: 'Pions', idea: 'On pose un jeton sur chaque critère voulu ; il tombe et rebondit. Grandes cibles, bien pour le tactile.',
          html: `<div class="f" role="group" aria-label="Filtres"><button aria-pressed="false"><i></i>Interne</button><button aria-pressed="true"><i></i>Rapide</button><button aria-pressed="false"><i></i>Sans budget</button><button aria-pressed="false"><i></i>Ce mois-ci</button></div><button class="n" disabled>Archivé, à venir</button>`,
          css: `
.f { display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; max-width: 316px; }
.f button { display: grid; justify-items: center; align-content: start; gap: 8px; min-height: 96px; padding: 8px 0 0; border: 0; border-radius: var(--r); background: none; font-size: 14px; font-weight: 600; cursor: pointer; }
.f i { position: relative; width: 50px; height: 50px; border: 1.5px solid var(--ink); border-radius: 50%; }
.f i::before { content: ""; position: absolute; inset: 4px; border-radius: 50%; background: var(--accent); transform: translateY(-46px) scale(.9); opacity: 0; transition: transform 200ms ease-in, opacity 160ms; }
@media (hover: hover) { .f [aria-pressed=false]:hover i { background: color-mix(in srgb, var(--ink) 8%, transparent); } }
.f [aria-pressed=true] i::before { transform: none; opacity: 1; animation: tombe 460ms; }
.f button:active i { scale: .93; }
.n { min-height: 44px; margin-top: 2px; border: 0; background: none; font-size: 14px; color: var(--muted); text-decoration: underline dashed; text-underline-offset: 5px; cursor: not-allowed; }
@keyframes tombe { 0% { transform: translateY(-46px); opacity: 0; animation-timing-function: ease-in; } 45% { transform: none; opacity: 1; animation-timing-function: ease-out; } 65% { transform: translateY(-13px); animation-timing-function: ease-in; } 84% { transform: none; animation-timing-function: ease-out; } 92% { transform: translateY(-3px); } }${CALME('.f')}`,
          js(root) { root.querySelector('.f').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); },
        },
      ],
    },
    {
      id: 'icone', montre: ['survol button', 'clic button'], name: 'Icône seule', size: 'm',
      spec: 'Carré de 44 px sans cadre : loupe, alertes, compte, fermer.',
      trigger: 'passe d’une icône à l’autre, puis appuie',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Quatre icônes nues, une teinte au survol.',
          html: `<div class="i"><button aria-label="Chercher">${ICO.loupe}</button><button aria-label="Alertes">${ICO.cloche}</button><button aria-label="Compte">${ICO.compte}</button><button aria-label="Fermer">${ICO.croix}</button></div>`,
          css: `
.i { display: flex; gap: 4px; }
.i button { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--r); background: none; cursor: pointer; transition: transform 140ms var(--ease), background-color 140ms; }
@media (hover: hover) { .i button:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.i button:active { transform: scale(.97); }${CALME('.i')}`,
        },
        {
          id: 'ouvre', name: 'Le nom s’ouvre', idea: 'Une seule icône est ouverte et dit son nom ; dès qu’on en vise une autre, c’est elle qui s’ouvre.',
          html: `<div class="i"><button>${ICO.loupe}<span>Chercher</span></button><button>${ICO.cloche}<span>Alertes</span></button><button>${ICO.compte}<span>Compte</span></button><button>${ICO.croix}<span>Fermer</span></button></div>`,
          css: `
.i { display: flex; gap: 2px; width: 280px; }
.i button { display: flex; align-items: center; height: 46px; padding: 0 12px; border: 0; border-radius: 23px; background: none; font-size: 15px; font-weight: 600; cursor: pointer; transition: background-color 200ms, color 160ms; }
.i svg { flex: none; } .i span { max-width: 0; overflow: hidden; transition: max-width 320ms var(--ease), margin 320ms var(--ease); }
.i button:hover, .i:not(:hover) button:focus-visible, .i:not(:hover, :has(:focus-visible)) button:first-child { background: var(--ink); color: var(--surface); }
.i button:hover span, .i:not(:hover) button:focus-visible span, .i:not(:hover, :has(:focus-visible)) button:first-child span { max-width: 80px; margin-left: 9px; }
.i button:active { background: var(--accent); color: var(--accent-ink); }${CALME('.i')}`,
        },
        {
          id: 'dessous', name: 'Nom dessous', idea: 'Le nom est toujours écrit. L’icône fait un petit saut et retombe dessus. Le plus clair sur téléphone.',
          html: `<div class="i"><button>${ICO.loupe}<span>Chercher</span></button><button>${ICO.cloche}<span>Alertes</span></button><button>${ICO.compte}<span>Compte</span></button><button>${ICO.croix}<span>Fermer</span></button></div>`,
          css: `
.i { display: flex; gap: 2px; }
.i button { display: grid; justify-items: center; align-content: center; gap: 4px; width: 68px; height: 60px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 13px; font-weight: 500; cursor: pointer; }
.i button:hover svg, .i button:focus-visible svg { animation: hop 380ms; }
.i button:hover span, .i button:focus-visible span { animation: tasse 380ms; }
.i button:active { font-weight: 700; } .i button:active svg { transform: translateY(4px); animation: none; }
@keyframes hop { 0% { animation-timing-function: ease-out; } 40% { transform: translateY(-9px); animation-timing-function: ease-in; } 75% { transform: translateY(2px); } }
@keyframes tasse { 60% { transform: none; } 78% { transform: translateY(2px); } }${CALME('.i')}`,
        },
        {
          id: 'gestes', name: 'Chacune son geste', idea: 'La loupe balaie, la cloche sonne, la tête salue, la croix tourne. Le mouvement dit le sens.',
          html: `<div class="i"><button class="l" aria-label="Chercher">${ICO.loupe}</button><button class="c" aria-label="Alertes">${ICO.cloche}</button><button class="t" aria-label="Compte">${ICO.compte}</button><button class="x" aria-label="Fermer">${ICO.croix}</button></div>`,
          css: `
.i { display: flex; gap: 12px; }
.i button { display: grid; place-items: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: var(--sunken); cursor: pointer; }
.i svg { width: 26px; height: 26px; }
.l:hover svg, .l:focus-visible svg { animation: balaie 700ms ease-in-out; }
.c svg { transform-origin: 50% 12%; } .c:hover svg, .c:focus-visible svg { animation: sonne 800ms ease-out; }
.t circle { transition: transform 200ms; } .t:hover circle, .t:focus-visible circle { animation: salue 560ms ease-in-out; }
.x svg { transition: rotate 380ms cubic-bezier(.3, 1.6, .5, 1); } .x:hover svg, .x:focus-visible svg { rotate: 180deg; }
.i button:active svg { scale: .8; }
@keyframes balaie { 30% { transform: translate(-6px, -3px) rotate(-10deg); } 65% { transform: translate(6px, -2px) rotate(10deg); } }
@keyframes sonne { 15% { transform: rotate(20deg); } 35% { transform: rotate(-16deg); } 55% { transform: rotate(10deg); } 75% { transform: rotate(-5deg); } }
@keyframes salue { 35% { transform: translateY(3.5px); } 60% { transform: translateY(-1px); } 80% { transform: translateY(2px); } }${CALME('.i')}`,
        },
        {
          id: 'socle', name: 'Socle voyageur', idea: 'Un seul socle suit la souris d’une icône à l’autre. L’ensemble se lit comme une barre.',
          html: `<div class="i"><i></i><button aria-label="Chercher">${ICO.loupe}</button><button aria-label="Alertes">${ICO.cloche}</button><button aria-label="Compte">${ICO.compte}</button><button aria-label="Fermer">${ICO.croix}</button></div>`,
          css: `
.i { position: relative; display: flex; padding: 4px; border: 1.5px solid var(--line); border-radius: calc(var(--r) + 4px); }
.i > i { position: absolute; top: 4px; left: 4px; width: 52px; height: 44px; border-radius: var(--r); background: color-mix(in srgb, var(--accent) 24%, transparent); opacity: 0; translate: var(--x, 0px) 0; transition: translate 280ms cubic-bezier(.3, 1.3, .5, 1), opacity 160ms, scale 120ms; }
.i[data-on] > i { opacity: 1; } .i:active > i { scale: .86; }
.i button { position: relative; display: grid; place-items: center; width: 52px; height: 44px; padding: 0; border: 0; border-radius: var(--r); background: none; cursor: pointer; }${CALME('.i')}`,
          js(root) {
            const i = root.querySelector('.i'), s = i.firstElementChild;
            const go = (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              // First entry: appear in place instead of travelling from the left.
              if (!i.hasAttribute('data-on')) { s.style.transition = 'none'; s.style.setProperty('--x', `${b.offsetLeft - 4}px`); s.getBoundingClientRect(); s.style.transition = ''; }
              s.style.setProperty('--x', `${b.offsetLeft - 4}px`);
              i.setAttribute('data-on', '');
            };
            const off = () => i.removeAttribute('data-on');
            i.addEventListener('pointerover', go); i.addEventListener('focusin', go);
            i.addEventListener('pointerleave', off); i.addEventListener('focusout', off);
          },
        },
        {
          id: 'plein', name: 'Se remplit', idea: 'L’icône visée devient pleine. La cloche l’est déjà : une alerte attend. Aucun fond, rien ne bouge.',
          html: `<div class="i"><button aria-label="Chercher">${ICO.loupe}</button><button class="neuf" aria-label="Alertes, une nouvelle">${ICO.cloche}</button><button aria-label="Compte">${ICO.compte}</button><button aria-label="Fermer">${ICO.croix}</button></div>`,
          css: `
.i { display: flex; gap: 16px; }
.i button { display: grid; place-items: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: var(--r); background: none; cursor: pointer; }
.i svg { width: 30px; height: 30px; fill: transparent; transition: fill 260ms, stroke-width 260ms; }
.i .neuf svg, .i button:hover svg, .i button:focus-visible svg { fill: currentColor; stroke-width: 2.6; }
.i button:active svg { fill: var(--accent); }${CALME('.i')}`,
        },
        {
          id: 'grille', name: 'Pavé collé', idea: 'Quatre cases collées qui s’inversent d’un coup, sans transition. Net, un peu machine.',
          html: `<div class="i"><button aria-label="Chercher">${ICO.loupe}</button><button aria-label="Alertes">${ICO.cloche}</button><button aria-label="Compte">${ICO.compte}</button><button aria-label="Fermer">${ICO.croix}</button></div>`,
          css: `
.i { display: grid; grid-template-columns: repeat(4, 58px); border: 2px solid var(--ink); }
.i button { display: grid; place-items: center; height: 54px; padding: 0; border: 0; background: none; cursor: pointer; }
.i button + button { border-left: 2px solid var(--ink); }
.i button:hover, .i button:focus-visible { background: var(--ink); color: var(--surface); outline-offset: -6px; }
.i button:active { background: var(--accent); color: var(--accent-ink); }`,
        },
        {
          id: 'dock', name: 'Voisines qui gonflent', idea: 'Les icônes grossissent à l’approche de la souris, les voisines un peu aussi. Agréable, plus joueur.',
          html: `<div class="i"><button aria-label="Chercher">${ICO.loupe}</button><button aria-label="Alertes">${ICO.cloche}</button><button aria-label="Compte">${ICO.compte}</button><button aria-label="Fermer">${ICO.croix}</button></div>`,
          css: `
.i { display: flex; align-items: flex-end; height: 88px; padding: 0 10px; border-bottom: 2px solid var(--ink); }
.i button { --k: 0; display: grid; place-items: end center; width: calc(48px + 18px * var(--k)); height: 80px; padding: 0 0 10px; border: 0; border-radius: var(--r); background: none; cursor: pointer; transition: width 120ms ease-out; }
.i svg { transform-origin: 50% 100%; transform: scale(calc(1.1 + .9 * var(--k))); transition: transform 120ms ease-out; stroke-width: calc(1.8 - .5 * var(--k)); }
.i button:active svg { translate: 0 6px; }${CALME('.i')}`,
          js(root) {
            const i = root.querySelector('.i'), bs = [...i.children];
            const set = (f) => bs.forEach((b, n) => b.style.setProperty('--k', f(b, n)));
            i.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; set((b) => { const r = b.getBoundingClientRect(); return Math.max(0, 1 - Math.abs(e.clientX - r.x - r.width / 2) / 90).toFixed(3); }); });
            i.addEventListener('pointerleave', () => set(() => 0));
            i.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) set((b, n) => Math.max(0, 1 - Math.abs(n - bs.indexOf(e.target)) * .6)); });
            i.addEventListener('focusout', () => set(() => 0));
          },
        },
      ],
    },
    {
      id: 'quantite', name: 'Plus et moins', size: 's',
      spec: 'Deux disques de 44 px, − et +, de part et d’autre du nombre de personnes.',
      trigger: 'ajoute deux personnes, puis enlèves-en une',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Deux disques et le nombre entre les deux.',
          html: `<div class="q" role="group" aria-label="Personnes"><button aria-label="Une de moins">−</button><output>4</output><button aria-label="Une de plus">+</button></div>`,
          css: `
.q { display: flex; align-items: center; gap: 12px; }
.q button { width: 44px; height: 44px; padding: 0; border: 1.5px solid var(--ink); border-radius: 50%; background: none; font-size: 22px; line-height: 1; cursor: pointer; transition: transform 140ms var(--ease), background-color 140ms; }
@media (hover: hover) { .q button:enabled:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.q button:active:enabled { transform: scale(.94); } .q button:disabled { opacity: .55; cursor: not-allowed; }
.q output { min-width: 32px; text-align: center; font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums; }${CALME('.q')}`,
          js(root) {
            const [a, b] = root.querySelectorAll('button'), o = root.querySelector('output');
            const add = (d) => { const n = Math.min(12, Math.max(1, +o.value + d)); o.value = n; a.disabled = n === 1; b.disabled = n === 12; };
            a.addEventListener('click', () => add(-1)); b.addEventListener('click', () => add(1));
          },
        },
        {
          id: 'compteur', name: 'Compteur', idea: 'Les chiffres roulent vers le haut ou vers le bas, comme un compteur. On sent le sens.',
          html: `<div class="q" role="group" aria-label="Personnes"><button aria-label="Une de moins">−</button><output><b>4</b></output><button aria-label="Une de plus">+</button></div>`,
          css: `
.q { display: grid; grid-template-columns: 52px 62px 52px; border: 1.5px solid var(--ink); border-radius: var(--r); }
.q button { height: 60px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 24px; cursor: pointer; }
.q button:active:enabled { background: color-mix(in srgb, var(--ink) 14%, transparent); } .q button:disabled { color: var(--muted); opacity: .55; cursor: not-allowed; }
.q output { position: relative; overflow: hidden; background: var(--ink); color: var(--surface); }
.q b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 30px; font-variant-numeric: tabular-nums; }`,
          js(root) {
            const [a, b] = root.querySelectorAll('button'), o = root.querySelector('output');
            let n = 4;
            const add = (d) => {
              n += d; a.disabled = n <= 1; b.disabled = n >= 12;
              const old = o.lastElementChild, now = document.createElement('b');
              now.textContent = n; o.replaceChildren(now);
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              old.setAttribute('aria-hidden', 'true'); o.prepend(old);
              const t = { duration: 260, easing: 'cubic-bezier(.5, 0, .2, 1)' };
              old.animate([{ transform: 'none' }, { transform: `translateY(${-100 * d}%)` }], t).onfinish = () => old.remove();
              now.animate([{ transform: `translateY(${100 * d}%)` }, { transform: 'none' }], t);
            };
            a.addEventListener('click', () => add(-1)); b.addEventListener('click', () => add(1));
          },
        },
        {
          id: 'bascule', name: 'Planche', idea: 'Une seule planche qui penche du côté où l’on appuie. Le contact est physique.',
          html: `<div class="p"><div class="q" role="group" aria-label="Personnes"><button aria-label="Une de moins">−</button><output>4</output><button aria-label="Une de plus">+</button></div></div>`,
          css: `
.p { position: relative; padding-bottom: 16px; }
.p::after { content: ""; position: absolute; left: calc(50% - 16px); bottom: 0; width: 32px; height: 16px; background: var(--muted); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.q { display: flex; align-items: center; background: color-mix(in srgb, var(--accent) 22%, var(--surface)); border-radius: 28px; height: 56px; transition: transform 460ms cubic-bezier(.3, 2.2, .5, 1); }
.q:has(button:first-child:active) { transform: rotate(-7deg); transition-duration: 80ms; } .q:has(button:last-child:active) { transform: rotate(7deg); transition-duration: 80ms; }
.q button { width: 64px; height: 56px; padding: 0; border: 0; border-radius: 28px; background: none; font-size: 26px; font-weight: 500; cursor: pointer; } .q button:disabled { color: var(--muted); opacity: .55; cursor: not-allowed; }
.q output { min-width: 52px; text-align: center; font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; }${CALME('.p')}`,
          js(root) {
            const [a, b] = root.querySelectorAll('button'), o = root.querySelector('output');
            const add = (d) => { const n = Math.min(12, Math.max(1, +o.value + d)); o.value = n; a.disabled = n === 1; b.disabled = n === 12; };
            a.addEventListener('click', () => add(-1)); b.addEventListener('click', () => add(1));
          },
        },
        {
          id: 'reglette', name: 'Réglette', idea: 'On fait glisser la règle sous le repère : de 2 à 10 en un geste au lieu de huit appuis.',
          html: `<div class="q"><output>4 personnes</output><div class="v"><div class="r" aria-hidden="true"></div></div><input type="range" min="1" max="12" value="4" aria-label="Personnes"></div>`,
          css: `
.q { position: relative; width: 238px; height: 96px; } .q output { display: block; text-align: center; font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
.v { position: absolute; inset: 34px 0 0; overflow: hidden; border-block: 1.5px solid var(--ink); }
.v::after { content: ""; position: absolute; left: calc(50% - 1.5px); top: 0; width: 3px; height: 26px; background: var(--accent); }
.r { position: absolute; left: 50%; top: 0; display: flex; transform: translateX(calc(-17px - 34px * var(--n, 3))); transition: transform 260ms cubic-bezier(.3, 1.4, .5, 1); }
.r span { position: relative; width: 34px; padding-top: 28px; text-align: center; font-size: 15px; color: var(--muted); }
.r span::before { content: ""; position: absolute; left: 50%; top: 0; height: 14px; border-left: 1.5px solid var(--ink); }
.r span[data-on] { color: var(--ink); font-weight: 700; }
.q input { position: absolute; inset: 34px 0 0; width: 100%; height: 62px; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
.q:has(:focus-visible) .v { outline: 3px solid var(--accent); outline-offset: 2px; }${CALME('.q')}`,
          js(root) {
            const i = root.querySelector('input'), r = root.querySelector('.r'), o = root.querySelector('output');
            for (let n = 1; n <= 12; n += 1) { const s = document.createElement('span'); s.textContent = n; r.append(s); }
            const paint = () => { r.style.setProperty('--n', i.value - 1); [...r.children].forEach((s, n) => s.toggleAttribute('data-on', n + 1 === +i.value)); o.value = `${i.value} personne${i.value > 1 ? 's' : ''}`; };
            i.addEventListener('input', paint);
            // The ruler follows the finger: dragging left brings the larger numbers.
            let from;
            i.addEventListener('pointerdown', (e) => { e.preventDefault(); i.focus({ focusVisible: false }); from = [e.clientX, +i.value]; i.setPointerCapture(e.pointerId); });
            i.addEventListener('pointermove', (e) => { if (!from) return; const n = from[1] + Math.round((from[0] - e.clientX) / 26); if (n !== +i.value) { i.value = n; paint(); } });
            i.addEventListener('pointerup', (e) => { if (from && Math.abs(e.clientX - from[0]) < 4) { const b = i.getBoundingClientRect(); i.value = +i.value + Math.round((e.clientX - b.x - b.width / 2) / 34); paint(); } from = null; });
            i.addEventListener('pointercancel', () => { from = null; });
            paint();
          },
        },
        {
          id: 'table', name: 'Autour de la table', idea: 'On voit les participants : une chaise arrive, les autres se serrent. Le nombre devient une image.',
          html: `<div class="q" role="group" aria-label="Personnes"><div class="t"><output>4</output></div><button aria-label="Une de moins">−</button><button aria-label="Une de plus">+</button></div>`,
          css: `
.q { display: grid; grid-template-columns: 48px 48px; justify-content: center; gap: 10px 14px; }
.t { position: relative; grid-column: 1 / -1; justify-self: center; width: 120px; height: 120px; }
.t output { position: absolute; inset: 24px; display: grid; place-items: center; border: 1.5px solid var(--ink); border-radius: 50%; font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; }
.t i { position: absolute; left: 51px; top: 51px; width: 18px; height: 18px; border-radius: 50%; background: var(--accent); transform: rotate(var(--a)) translateY(-49px) scale(var(--s, 1)); transition: transform 420ms cubic-bezier(.3, 1.3, .5, 1), opacity 200ms; }
.t i[data-off] { --s: 0; opacity: 0; }
.q button { width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--ink) 10%, transparent); font-size: 24px; cursor: pointer; } .q button:disabled { opacity: .55; cursor: not-allowed; }
.q button:active:enabled { background: var(--ink); color: var(--surface); }${CALME('.q')}`,
          js(root) {
            const t = root.querySelector('.t'), [a, b] = root.querySelectorAll('button'), o = root.querySelector('output');
            const seats = Array.from({ length: 10 }, () => t.appendChild(document.createElement('i')));
            const paint = (n) => { o.value = n; a.disabled = n === 1; b.disabled = n === 10; seats.forEach((s, k) => { s.toggleAttribute('data-off', k >= n); s.style.setProperty('--a', `${k < n ? k * 360 / n : 360}deg`); }); };
            a.addEventListener('click', () => paint(+o.value - 1)); b.addEventListener('click', () => paint(+o.value + 1));
            paint(4);
          },
        },
        {
          id: 'tetes', name: 'Une tête par personne', idea: 'On touche directement la quatrième tête : un seul geste, et le compte se voit.',
          html: `<fieldset class="q"><legend>Personnes : <output>4</output></legend></fieldset>`,
          css: `
.q { display: grid; grid-template-columns: repeat(4, 46px); margin: 0; padding: 0; border: 0; } .q legend { margin-bottom: 6px; padding: 0; font-weight: 600; }
.q label { position: relative; display: grid; place-items: center; height: 48px; cursor: pointer; }
.q input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.q svg { width: 34px; height: 36px; fill: var(--surface); stroke: var(--muted); stroke-width: 1.5; transition: fill 140ms calc(var(--i) * 28ms), stroke 140ms calc(var(--i) * 28ms); }
.q label:has(:checked) svg, .q label:has(~ label :checked) svg { fill: var(--ink); stroke: var(--ink); }
.q label:hover svg { stroke: var(--ink); stroke-width: 2.4; }
.q label:active svg { translate: 0 3px; }
.q label:has(:checked) svg { animation: leve 320ms calc(var(--i) * 28ms) cubic-bezier(.3, 1.6, .5, 1); }
.q label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -2px; border-radius: var(--r); }
@keyframes leve { from { transform: translateY(8px) scaleY(.8); } }${CALME('.q')}`,
          js(root) {
            const q = root.querySelector('.q'), o = root.querySelector('output');
            for (let n = 1; n <= 8; n += 1) {
              const l = document.createElement('label');
              l.style.setProperty('--i', n - 1);
              l.innerHTML = `<input type="radio" name="n" value="${n}" aria-label="${n} personne${n > 1 ? 's' : ''}"><svg viewBox="0 0 34 36" aria-hidden="true"><path d="M5 33c0-9 5-13 12-13s12 4 12 13z"/><circle cx="17" cy="11" r="7"/></svg>`;
              if (n === 4) l.firstElementChild.checked = true;
              q.append(l);
            }
            q.addEventListener('change', (e) => { o.value = e.target.value; });
          },
        },
        {
          id: 'colonne', name: 'En colonne', idea: 'Plus en haut, moins en bas, un grand nombre qui saute. Garder le doigt appuyé fait défiler.',
          html: `<div class="q" role="group" aria-label="Personnes"><output>4</output><span>pers.</span><button data-d="1" aria-label="Une de plus"><i></i></button><button data-d="-1" aria-label="Une de moins"><i></i></button></div>`,
          css: `
.q { display: grid; grid-template-columns: 78px 56px; grid-template-rows: 48px 48px; }
.q output { align-self: end; font-size: 52px; line-height: 50px; font-weight: 700; letter-spacing: -.03em; font-variant-numeric: tabular-nums; transform-origin: 0 100%; } .q span { grid-row: 2; align-self: start; padding-top: 6px; color: var(--muted); }
.q button { grid-column: 2; display: grid; place-items: center; width: 56px; padding: 0; border: 1.5px solid var(--ink); background: none; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.q button[data-d="1"] { grid-row: 1; border-radius: 28px 28px 0 0; } .q button[data-d="-1"] { grid-row: 2; border-top: 0; border-radius: 0 0 28px 28px; }
.q i { width: 13px; height: 13px; border: solid currentColor; border-width: 2.5px 0 0 2.5px; transform: translateY(3px) rotate(45deg); transition: translate 160ms var(--ease); } .q button[data-d="-1"] i { transform: translateY(-3px) rotate(225deg); }
.q button[data-d="1"]:active i { translate: 0 -7px; } .q button[data-d="-1"]:active i { translate: 0 7px; }
.q button:active { background: color-mix(in srgb, var(--accent) 26%, transparent); } .q button:disabled { color: var(--muted); cursor: not-allowed; }`,
          js(root) {
            const o = root.querySelector('output'), bs = root.querySelectorAll('button');
            let timer;
            const stop = () => clearTimeout(timer);
            const add = (d) => {
              const n = +o.value + d;
              if (n < 1 || n > 12) { stop(); return; }
              o.value = n;
              bs[0].disabled = n === 12; bs[1].disabled = n === 1;
              if (!matchMedia('(prefers-reduced-motion: reduce)').matches) o.animate([{ transform: `translateY(${-10 * d}px) scaleY(${d > 0 ? 1.12 : .88})` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
            };
            bs.forEach((b) => {
              const d = +b.dataset.d;
              b.addEventListener('pointerdown', (e) => { if (e.button) return; stop(); add(d); const again = (w) => { timer = setTimeout(() => { add(d); again(Math.max(60, w * .8)); }, w); }; again(420); });
              for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, stop);
              // detail 0: keyboard or assistive technology; the pointer already counted.
              b.addEventListener('click', (e) => { if (!e.detail) add(d); });
              b.addEventListener('contextmenu', (e) => e.preventDefault());
            });
            return stop;
          },
        },
        {
          id: 'effet', name: 'Avec ce que ça change', idea: 'Le nombre recalcule les quantités sous tes yeux : on voit pourquoi on appuie.',
          html: `<div class="q"><div role="group" aria-label="Personnes"><button aria-label="Une de moins">−</button><p>Pour <output>4</output></p><button aria-label="Une de plus">+</button></div><dl><dt>Feuilles</dt><dd data-g="10" data-u=""></dd><dt>Stylos</dt><dd data-g="1" data-u=""></dd><dt>Ruban</dt><dd data-g="5" data-u="m"></dd></dl></div>`,
          css: `
.q { width: 206px; } .q div { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid var(--ink); padding-bottom: 4px; } .q p { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
.q button { width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 26px; cursor: pointer; } .q button:hover:enabled { background: color-mix(in srgb, var(--ink) 9%, transparent); } .q button:active:enabled { background: var(--ink); color: var(--surface); } .q button:disabled { opacity: .55; cursor: not-allowed; }
.q dl { display: grid; grid-template-columns: 1fr auto; margin: 0; font-size: 15px; } .q dt, .q dd { margin: 0; padding: 7px 0; border-bottom: 1px solid var(--line); } .q dd { padding-left: 12px; text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
.q dd[data-v] { animation: encre 700ms ease-out; }
@keyframes encre { from { background: color-mix(in srgb, var(--accent) 45%, transparent); } }
@media (prefers-reduced-motion: reduce) { .q dd { animation-duration: 1ms !important; } }`,
          js(root) {
            const [a, b] = root.querySelectorAll('button'), o = root.querySelector('output'), ds = root.querySelectorAll('dd');
            const timers = [];
            const paint = (n, anim) => {
              o.value = n; a.disabled = n === 1; b.disabled = n === 12;
              timers.splice(0).forEach(clearTimeout);
              ds.forEach((d, i) => { const put = () => { d.textContent = `${d.dataset.g * n} ${d.dataset.u}`.trim(); if (anim) { d.removeAttribute('data-v'); d.getBoundingClientRect(); d.dataset.v = ''; } }; if (anim) timers.push(setTimeout(put, i * 70)); else put(); });
            };
            a.addEventListener('click', () => paint(+o.value - 1, true)); b.addEventListener('click', () => paint(+o.value + 1, true));
            paint(4);
            return () => timers.forEach(clearTimeout);
          },
        },
      ],
    },
    {
      id: 'ajouter', name: 'Ajouter à une liste', size: 'm',
      spec: 'Contour, texte précédé d’un +. Dans les éditeurs : éléments, étapes.',
      trigger: 'ajoute deux éléments',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un bouton sous la liste, une ligne de plus à chaque appui.',
          html: `<div class="k"><ul><li>4 badges</li><li>2 écrans</li></ul><button class="b">+ Ajouter un élément</button></div>`,
          css: `${CADRE}
.k { width: 100%; max-width: 290px; } .k ul { margin: 0 0 12px; padding: 0; list-style: none; } .k li { padding: 9px 0; border-bottom: 1px solid var(--line); }
.b { transition: transform 140ms var(--ease), background-color 140ms; }
@media (hover: hover) { .b:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.b:active { transform: scale(.97); }${CALME('.k')}`,
          js(root) {
            const next = ['3 feutres', '1 projecteur', '50 étiquettes', '1 rallonge vidéo'];
            const ul = root.querySelector('ul');
            root.querySelector('.b').addEventListener('click', () => { const li = document.createElement('li'); li.textContent = next[(ul.children.length - 2) % next.length]; ul.append(li); });
          },
        },
        {
          id: 'champ', name: 'Devient un champ', idea: 'Le bouton se transforme en champ : on écrit, Entrée ajoute, et on enchaîne sans reprendre la souris.',
          html: `<div class="k"><ul><li>4 badges</li><li>2 écrans</li></ul><form class="f"><button type="button" class="o"><i></i><span>Élément</span></button><input aria-label="Nouvel élément" placeholder="3 feutres" tabindex="-1"><button class="v" tabindex="-1">Ajouter</button></form></div>`,
          css: `
.k { width: 100%; max-width: 290px; } .k ul { margin: 0 0 12px; padding: 0; list-style: none; } .k li { padding: 9px 0; border-bottom: 1px solid var(--line); } .k li[data-n] { animation: tape 240ms var(--ease); }
.f { position: relative; width: 148px; height: 48px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; transition: width 320ms var(--ease); }
.f[data-o] { width: 100%; }
.f button, .f input { position: absolute; border: 0; background: none; font-weight: 600; } .f button { cursor: pointer; }
.o { inset: 0 auto 0 0; display: flex; align-items: center; gap: 10px; width: 145px; padding: 0 16px; } .o:focus-visible { outline-offset: -4px; }
.o i { flex: none; width: 14px; height: 14px; background: linear-gradient(currentColor, currentColor) 50% / 14px 2px no-repeat, linear-gradient(currentColor, currentColor) 50% / 2px 14px no-repeat; transition: rotate 320ms var(--ease); } .o span { transition: opacity 120ms; }
.f[data-o] .o { width: 46px; } .f[data-o] .o i { rotate: 135deg; } .f[data-o] .o span { opacity: 0; visibility: hidden; }
.f input { inset: 0 84px 0 46px; width: calc(100% - 130px); font-weight: 500; opacity: 0; visibility: hidden; outline: 0; } .f input::placeholder { color: var(--muted); }
.v { inset: 0 0 0 auto; width: 84px; background: var(--ink) !important; color: var(--surface); transform: translateX(100%); transition: transform 280ms var(--ease) 60ms; } .v:focus-visible { outline-color: var(--surface); outline-offset: -5px; }
.f[data-o] input { opacity: 1; visibility: visible; } .f[data-o] .v { transform: none; }
.f:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
@keyframes tape { from { transform: translateY(12px); opacity: 0; } }${CALME('.k')}`,
          js(root) {
            const f = root.querySelector('.f'), o = root.querySelector('.o'), i = root.querySelector('input'), v = root.querySelector('.v'), ul = root.querySelector('ul');
            const open = (on) => { f.toggleAttribute('data-o', on); i.tabIndex = v.tabIndex = on ? 0 : -1; o.setAttribute('aria-label', on ? 'Fermer' : 'Ajouter un élément'); i.value = ''; (on ? i : o).focus(); };
            o.setAttribute('aria-label', 'Ajouter un élément');
            o.addEventListener('click', () => open(!f.hasAttribute('data-o')));
            i.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
            f.addEventListener('submit', (e) => {
              e.preventDefault();
              if (!i.value.trim()) { i.focus(); return; }
              const li = document.createElement('li'); li.dataset.n = ''; li.textContent = i.value.trim(); ul.append(li);
              i.value = ''; i.focus();
            });
          },
        },
        {
          id: 'entre', name: 'Entre deux lignes', idea: 'On ajoute à l’endroit voulu : les lignes s’écartent là où l’on pose le doigt.',
          html: `<ul class="k"><li>4 badges<button aria-label="Ajouter après 4 badges"></button></li><li>2 écrans<button aria-label="Ajouter après 2 écrans"></button></li><li>3 feutres<button aria-label="Ajouter après 3 feutres"></button></li></ul>`,
          css: `
.k { width: 100%; max-width: 290px; margin: 0; padding: 0 0 16px; list-style: none; }
.k li { position: relative; display: flex; align-items: center; height: 50px; padding-right: 54px; border-bottom: 1.5px solid var(--line); }
.k li[data-n] { animation: ecarte 360ms cubic-bezier(.3, 1.2, .4, 1); }
.k button { position: absolute; z-index: 1; right: 0; bottom: -23px; width: 46px; height: 46px; padding: 0; border: 0; background: none; cursor: pointer; border-radius: 50%; }
.k button::before { content: ""; position: absolute; inset: 11px; border-radius: 50%; border: 1.5px solid var(--ink); background: linear-gradient(currentColor, currentColor) 50% / 10px 2px no-repeat, linear-gradient(currentColor, currentColor) 50% / 2px 10px no-repeat, var(--surface); transition: scale 200ms cubic-bezier(.3, 1.8, .5, 1); }
.k button::after { content: ""; position: absolute; right: 34px; top: 21px; width: 256px; max-width: 256px; height: 3px; background: var(--accent); transform: scaleX(0); transform-origin: 100% 0; transition: transform 260ms var(--ease); pointer-events: none; }
.k button:hover::before, .k button:focus-visible::before { scale: 1.3; } .k button:hover::after, .k button:focus-visible::after { transform: none; }
.k button:active::before { scale: .9; }
@keyframes ecarte { from { height: 0; opacity: 0; } }${CALME('.k')}`,
          js(root) {
            const next = ['1 projecteur', '50 étiquettes', '1 paperboard', '1 rallonge vidéo'];
            const k = root.querySelector('.k');
            let n = 0;
            k.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const li = document.createElement('li'), more = document.createElement('button');
              const name = next[n++ % next.length];
              li.textContent = name; li.dataset.n = ''; more.setAttribute('aria-label', `Ajouter après ${name}`); li.append(more);
              b.parentElement.after(li);
              if (b.matches(':focus-visible')) more.focus();
            });
          },
        },
        {
          id: 'fantome', name: 'Ligne en attente', idea: 'Pas de bouton : une ligne vide attend toujours en bas. Dès qu’on écrit, la suivante apparaît.',
          html: `<div class="k"></div>`,
          css: `
.k { width: 100%; max-width: 290px; counter-reset: n; }
.k label { counter-increment: n; display: flex; align-items: center; gap: 12px; height: 48px; border-bottom: 1.5px solid var(--line); transition: border-color 200ms; }
.k label::before { content: counter(n); width: 18px; text-align: right; font-size: 14px; color: var(--muted); font-variant-numeric: tabular-nums; }
.k label:last-child { border-bottom-style: dashed; animation: glisse 320ms var(--ease); } .k label:last-child::before { content: "+"; font-size: 20px; color: var(--ink); }
.k label:focus-within { border-bottom: 3px solid var(--accent); }
.k input { flex: 1; min-width: 0; height: 44px; padding: 0; border: 0; outline: 0; background: none; } .k input::placeholder { color: var(--muted); }
@keyframes glisse { from { transform: translateY(-22px); opacity: 0; } }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k');
            const line = (v = '') => { const l = document.createElement('label'), i = document.createElement('input'); i.value = v; i.placeholder = 'Élément suivant'; i.setAttribute('aria-label', 'Élément'); l.append(i); k.append(l); };
            line('4 badges'); line('2 écrans'); line();
            k.addEventListener('input', () => { if (k.lastElementChild.firstElementChild.value.trim()) line(); });
            k.addEventListener('keydown', (e) => {
              const l = e.target.closest('label');
              if (e.key === 'Enter') { e.preventDefault(); l.nextElementSibling?.firstElementChild.focus(); }
              if (e.key === 'Backspace' && !e.target.value && l.nextElementSibling && l.previousElementSibling) { e.preventDefault(); l.previousElementSibling.firstElementChild.focus(); l.remove(); }
            });
          },
        },
        {
          id: 'suggere', name: 'Souvent avec', idea: 'Trois ajouts probables sont déjà là. On en touche un, il vole à sa place dans la liste.',
          html: `<div class="k"><ul><li>4 badges</li><li>2 écrans</li></ul><p id="s">Souvent avec</p><div role="group" aria-labelledby="s"></div></div>`,
          css: `
.k { width: 100%; max-width: 300px; } .k ul { margin: 0; padding: 0; list-style: none; } .k li { padding: 9px 0; border-bottom: 1px solid var(--line); font-weight: 600; } .k li span { display: inline-block; margin: 0 -8px; padding: 0 8px; border-radius: 6px; background: var(--surface); }
.k p { margin: 16px 0 8px; font-size: 14px; color: var(--muted); } .k div { display: flex; flex-wrap: wrap; gap: 8px; min-height: 44px; }
.k button { min-height: 44px; padding: 0 14px; border: 1.5px dashed var(--muted); border-radius: 99px; background: none; font-size: 15px; font-weight: 500; cursor: pointer; } .k button:hover { border-style: solid; border-color: var(--ink); } .k button:active { background: color-mix(in srgb, var(--accent) 26%, transparent); }
.k button { animation: vient 260ms var(--ease); }
@keyframes vient { from { scale: .6; opacity: 0; } }${CALME('.k')}`,
          js(root) {
            const next = ['3 feutres', '50 étiquettes', 'Paperboard', '1 projecteur', 'Rallonge', 'Adaptateur', 'Carnets', 'Marqueurs'];
            const g = root.querySelector('.k div'), ul = root.querySelector('ul');
            const give = () => { const t = next.shift(); if (!t) return null; const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-label', `Ajouter ${t}`); return b; };
            g.append(give(), give(), give());
            g.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const from = b.getBoundingClientRect(), li = document.createElement('li'), s = document.createElement('span');
              s.textContent = b.textContent; li.append(s); ul.append(li);
              const fresh = give(), to = fresh || b.nextElementSibling || b.previousElementSibling;
              if (fresh) b.replaceWith(fresh); else b.remove();
              to?.focus({ focusVisible: e.detail === 0 });
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              const z = s.getBoundingClientRect(), dx = from.x + 6 - z.x, dy = from.y + 10 - z.y;
              s.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx * .4}px, ${dy * .5 - 26}px) scale(1.15)`, offset: .55 }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.4, 0, .3, 1)' });
            });
          },
        },
        {
          id: 'sortes', name: 'Trois sortes', idea: 'Le + s’ouvre en éventail : élément, étape ou note. Un seul bouton pour tout l’éditeur.',
          html: `<div class="k"><p role="status">2 éléments, 3 étapes, 0 note</p><div class="m"><button class="x" aria-expanded="false" aria-label="Ajouter"><i></i></button><div inert><button>Élément</button><button>Étape</button><button>Note</button></div></div></div>`,
          css: `
.k { width: 100%; max-width: 300px; } .k p { margin: 0 0 18px; font-size: 15px; font-variant-numeric: tabular-nums; }
.m { position: relative; height: 152px; }
.x { position: absolute; left: 0; bottom: 48px; z-index: 1; display: grid; place-items: center; width: 56px; height: 56px; padding: 0; border: 0; border-radius: 50%; background: var(--accent); color: var(--accent-ink); cursor: pointer; }
.x i { width: 20px; height: 20px; background: linear-gradient(currentColor, currentColor) 50% / 20px 2.5px no-repeat, linear-gradient(currentColor, currentColor) 50% / 2.5px 20px no-repeat; transition: rotate 300ms cubic-bezier(.3, 1.7, .5, 1); } .m[data-o] .x i { rotate: 45deg; } .x:active { scale: .92; }
.m div button { position: absolute; left: 20px; top: 54px; min-height: 44px; padding: 0 18px; border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); font-weight: 600; cursor: pointer; scale: .3; opacity: 0; transform-origin: 0 50%; transition: translate 340ms cubic-bezier(.3, 1.4, .5, 1), scale 280ms var(--ease), opacity 140ms; }
.m[data-o] div button { scale: 1; opacity: 1; } .m[data-o] div button:nth-child(1) { translate: 30px -52px; } .m[data-o] div button:nth-child(2) { translate: 56px 0; transition-delay: 40ms; } .m[data-o] div button:nth-child(3) { translate: 30px 52px; transition-delay: 80ms; }
.m div button:hover, .m div button:active { background: var(--ink); color: var(--surface); }${CALME('.m')}`,
          js(root) {
            const m = root.querySelector('.m'), x = root.querySelector('.x'), d = m.querySelector('div'), p = root.querySelector('p'), n = [2, 3, 0];
            const open = (on) => { m.toggleAttribute('data-o', on); d.inert = !on; x.setAttribute('aria-expanded', on); x.setAttribute('aria-label', on ? 'Fermer' : 'Ajouter'); };
            x.addEventListener('click', () => open(!m.hasAttribute('data-o')));
            m.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.hasAttribute('data-o')) { x.focus(); open(false); } });
            [...d.children].forEach((b, i) => b.addEventListener('click', () => { n[i] += 1; p.textContent = `${n[0]} éléments, ${n[1]} étapes, ${n[2]} note${n[2] > 1 ? 's' : ''}`; x.focus({ focusVisible: false }); open(false); }));
          },
        },
        {
          id: 'pied', name: 'Pied de liste', idea: 'Le bouton est la dernière rangée du bloc : large, toujours collé à la liste, et il compte.',
          html: `<div class="k"><ul><li>4 badges</li><li>2 écrans</li></ul><button><i></i>Ajouter<output>2</output></button></div>`,
          css: `
.k { width: 100%; max-width: 290px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.k ul { margin: 0; padding: 0; list-style: none; } .k li { display: grid; grid-template-rows: 1fr; border-bottom: 1px solid var(--line); line-height: 24px; padding: 10px 16px; } .k li[data-n] { overflow: hidden; animation: pousse 300ms cubic-bezier(.5, 0, .2, 1); }
.k button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; padding: 0 16px; border: 0; background: var(--ink); color: var(--surface); font-weight: 600; cursor: pointer; } .k button:focus-visible { outline-color: var(--surface); outline-offset: -5px; }
.k i { width: 16px; height: 16px; rotate: var(--q, 0deg); background: linear-gradient(currentColor, currentColor) 50% / 16px 2.5px no-repeat, linear-gradient(currentColor, currentColor) 50% / 2.5px 16px no-repeat; transition: rotate 360ms cubic-bezier(.3, 1.8, .5, 1); }
.k output { margin-left: auto; font-variant-numeric: tabular-nums; }
.k button:active { padding-left: 22px; }
@keyframes pousse { from { line-height: 0; padding-block: 0; color: transparent; } }${CALME('.k')}`,
          js(root) {
            const next = ['3 feutres', '1 projecteur', '50 étiquettes', '1 rallonge vidéo'];
            const ul = root.querySelector('ul'), b = root.querySelector('button'), o = root.querySelector('output');
            b.addEventListener('click', () => { const n = ul.children.length, li = document.createElement('li'); li.dataset.n = ''; li.textContent = next[(n - 2) % next.length]; ul.append(li); o.value = n + 1; b.style.setProperty('--q', `${(n - 1) * 90}deg`); });
          },
        },
        {
          id: 'tirer', name: 'Tirer pour ouvrir', idea: 'On tire la poignée vers le bas : la place se crée sous le doigt. Un simple appui marche aussi.',
          html: `<div class="k"><ul><li>4 badges</li><li>2 écrans</li></ul><div class="t"><span aria-hidden="true">Tire encore</span></div><button aria-label="Ajouter un élément"><i></i></button></div>`,
          css: `
.k { width: 100%; max-width: 290px; min-height: 200px; } .k ul { margin: 0; padding: 0; list-style: none; } .k li { height: 46px; line-height: 45px; border-bottom: 1px solid var(--line); }
.t { height: var(--h, 0px); overflow: hidden; display: grid; place-items: center; font-size: 14px; color: var(--muted); background: repeating-linear-gradient(135deg, transparent 0 7px, var(--sunken) 7px 14px); } .t[data-ok] { color: var(--ink); font-weight: 700; background: color-mix(in srgb, var(--accent) 24%, transparent); }
.k button { display: grid; place-items: center; width: 100%; height: 46px; padding: 0; border: 0; border-top: 3px solid var(--ink); background: none; cursor: ns-resize; touch-action: none; }
.k i { width: 54px; height: 24px; margin-top: -20px; border-radius: 0 0 12px 12px; background: linear-gradient(var(--surface), var(--surface)) 50% / 14px 2px no-repeat, linear-gradient(var(--surface), var(--surface)) 50% / 2px 14px no-repeat, var(--ink); transition: height 200ms var(--ease); } .k button:hover i { height: 30px; margin-top: -14px; }`,
          js(root) {
            const next = ['3 feutres', '1 projecteur', '50 étiquettes', '1 rallonge vidéo'];
            const ul = root.querySelector('ul'), t = root.querySelector('.t'), b = root.querySelector('button'), s = t.firstElementChild;
            const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let from = null, h = 0, dragged = false;
            const set = (v) => { h = v; t.style.setProperty('--h', `${v}px`); const ok = v >= 40; t.toggleAttribute('data-ok', ok); s.textContent = ok ? 'Lâche' : 'Tire encore'; };
            const add = () => {
              const li = document.createElement('li'); li.textContent = next[(ul.children.length - 2) % next.length];
              const had = h; set(0); ul.append(li);
              if (!calm) li.animate([{ height: `${had}px`, opacity: .2 }, { height: '46px', opacity: 1 }], { duration: had > 46 ? 260 : 340, easing: 'cubic-bezier(.3, 1.5, .5, 1)' });
            };
            b.addEventListener('pointerdown', (e) => { from = e.clientY; dragged = false; b.setPointerCapture(e.pointerId); });
            b.addEventListener('pointermove', (e) => { if (from === null) return; const d = Math.max(0, e.clientY - from); if (d > 4) dragged = true; if (dragged) set(d < 46 ? d : 46 + (d - 46) * .3); });
            const end = () => { if (from === null) return; from = null; if (!dragged) return; if (h >= 40) add(); else { const was = h; set(0); if (!calm) t.animate([{ height: `${was}px` }, { height: 0 }], { duration: 200, easing: 'ease-out' }); } };
            b.addEventListener('pointerup', end); b.addEventListener('pointercancel', () => { from = null; set(0); });
            b.addEventListener('click', () => { if (dragged) { dragged = false; return; } add(); });
          },
        },
      ],
    },
    {
      id: 'ordre', name: 'Monter, descendre, retirer', size: 'm',
      spec: 'Trois boutons en fin de rangée, retirer à droite. Grisés aux extrémités.',
      trigger: 'change l’ordre, puis retire une étape',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Trois petits boutons sur chaque rangée.',
          html: `<ol class="l"><li><span>Réserver la salle</span></li><li><span>Répéter 12 min</span></li><li><span>Ouvrir la séance</span></li></ol>`,
          css: `
.l { width: 100%; max-width: 310px; margin: 0; padding: 0; list-style: none; } .l li { display: flex; align-items: center; min-height: 52px; border-bottom: 1px solid var(--line); } .l span { flex: 1; }
.l button { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 18px; cursor: pointer; transition: transform 140ms var(--ease), background-color 140ms; }
@media (hover: hover) { .l button:enabled:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } }
.l button:active:enabled { transform: scale(.94); } .l button:disabled { opacity: .55; color: var(--muted); cursor: not-allowed; }${CALME('.l')}`,
          js(root) {
            const l = root.querySelector('.l');
            for (const li of l.children) for (const [d, t, n] of [['-1', '↑', 'Monter'], ['1', '↓', 'Descendre'], ['0', '×', 'Retirer']]) { const b = document.createElement('button'); b.dataset.d = d; b.textContent = t; b.setAttribute('aria-label', `${n} : ${li.firstElementChild.textContent}`); li.append(b); }
            const ends = () => [...l.children].forEach((li, i, a) => { li.children[1].disabled = i === 0; li.children[2].disabled = i === a.length - 1; });
            l.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const li = b.parentElement;
              if (b.dataset.d === '0') li.remove(); else if (b.dataset.d === '1') li.nextElementSibling.after(li); else li.previousElementSibling.before(li);
              ends();
              if (li.isConnected) (b.disabled ? li.querySelector('button:enabled') : b).focus({ focusVisible: false });
            });
            ends();
          },
        },
        {
          id: 'barre', name: 'Une barre pour tous', idea: 'On touche une ligne, les trois actions s’affichent une fois, en bas, en toutes lettres. La liste respire.',
          html: `<div class="k"><fieldset class="l"><legend class="lu">Étapes</legend><label><input type="radio" name="e" checked><span>Réserver la salle</span></label><label><input type="radio" name="e"><span>Répéter 12 min</span></label><label><input type="radio" name="e"><span>Ouvrir la séance</span></label></fieldset><div class="t"><button data-d="-1">Monter</button><button data-d="1">Descendre</button><button data-d="0">Retirer</button></div></div>`,
          css: `
.k { width: 100%; max-width: 300px; } .l { margin: 0; padding: 0; border: 0; }
.l label { position: relative; display: flex; align-items: center; height: 46px; padding: 0 14px; cursor: pointer; border-radius: var(--r); transition: background-color 160ms; } .l input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.l label:has(:checked) { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); font-weight: 700; z-index: 1; } .l label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -3px; }
.t { display: grid; grid-template-columns: 1fr 1.25fr 1fr; margin-top: 10px; border-top: 3px solid var(--ink); } .t button { min-height: 48px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; } .t button + button { border-left: 1px solid var(--line); } .t button:disabled { opacity: .55; color: var(--muted); cursor: not-allowed; } .t button:active:enabled { background: var(--ink); color: var(--surface); }${LU}${CALME('.k')}`,
          js(root) {
            const l = root.querySelector('.l'), t = root.querySelector('.t'), rows = () => [...l.querySelectorAll('label')], cur = () => l.querySelector('label:has(:checked)');
            const ends = () => { const r = rows(), i = r.indexOf(cur()); t.children[0].disabled = i <= 0; t.children[1].disabled = i < 0 || i === r.length - 1; t.children[2].disabled = i < 0; };
            t.addEventListener('click', (e) => {
              const b = e.target.closest('button'), c = cur();
              if (!b || !c) return;
              const old = new Map(rows().map((x) => [x, x.getBoundingClientRect().y]));
              if (b.dataset.d === '0') { (c.nextElementSibling || (c.previousElementSibling.matches('label') && c.previousElementSibling))?.querySelector?.('input').click(); c.remove(); } else if (b.dataset.d === '1') c.nextElementSibling.after(c); else c.previousElementSibling.before(c);
              ends();
              if (!matchMedia('(prefers-reduced-motion: reduce)').matches) rows().forEach((x) => { const d = old.get(x) - x.getBoundingClientRect().y; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.5, 0, .2, 1)' }); });
            });
            l.addEventListener('change', ends);
            ends();
          },
        },
        {
          id: 'poignee', name: 'Poignée', idea: 'On attrape la ligne et on la pose où l’on veut ; les autres s’écartent. Les flèches du clavier marchent aussi.',
          html: `<ol class="l"><li><button class="g" aria-label="Déplacer : Réserver la salle"></button><span>Réserver la salle</span><button class="x" aria-label="Retirer : Réserver la salle">×</button></li><li><button class="g" aria-label="Déplacer : Répéter 12 min"></button><span>Répéter 12 min</span><button class="x" aria-label="Retirer : Répéter 12 min">×</button></li><li><button class="g" aria-label="Déplacer : Ouvrir la séance"></button><span>Ouvrir la séance</span><button class="x" aria-label="Retirer : Ouvrir la séance">×</button></li></ol>`,
          css: `
.l { width: 100%; max-width: 300px; margin: 0; padding: 0; list-style: none; }
.l li { display: flex; align-items: center; height: 50px; margin-bottom: 6px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); } .l span { flex: 1; }
.l li[data-p] { position: relative; z-index: 1; border-color: var(--ink); box-shadow: 0 6px 0 -2px color-mix(in srgb, var(--ink) 22%, transparent); rotate: -1.5deg; }
.l button { width: 46px; height: 46px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 20px; cursor: pointer; } .x:active { background: color-mix(in srgb, var(--alert) 20%, transparent); }
.l:empty::after { content: "Plus aucune étape"; display: grid; place-items: center; height: 50px; border: 1.5px dashed var(--muted); border-radius: var(--r); }
.l .g { cursor: grab; touch-action: none; background: radial-gradient(circle, currentColor 1.8px, transparent 2.2px) 50% / 7px 7px; background-clip: content-box; padding: 12px 16px; } .g:active { cursor: grabbing; }`,
          js(root) {
            const l = root.querySelector('.l'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const shift = (fn, skip) => {
              const r = [...l.children], old = new Map(r.map((x) => [x, x.offsetTop]));
              fn();
              if (!calm) r.forEach((x) => { const d = old.get(x) - x.offsetTop; if (d && x !== skip && x.isConnected) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.3, 1.3, .5, 1)' }); });
            };
            let li = null, y0 = 0, top0 = 0;
            const put = (y) => { li.style.transform = `translateY(${top0 + y - y0 - li.offsetTop}px)`; };
            l.addEventListener('pointerdown', (e) => { const g = e.target.closest('.g'); if (!g) return; li = g.parentElement; y0 = e.clientY; top0 = li.offsetTop; li.dataset.p = ''; g.setPointerCapture(e.pointerId); });
            l.addEventListener('pointermove', (e) => {
              if (!li) return;
              const at = top0 + e.clientY - y0, p = li.previousElementSibling, n = li.nextElementSibling;
              if (p && at < p.offsetTop + 25) { const g = li; shift(() => { g.after(p); }, li); } else if (n && at > n.offsetTop - 25) { const g = li; shift(() => { g.before(n); }, li); }
              put(e.clientY);
            });
            const drop = () => { if (!li) return; const x = li, t = x.style.transform; li = null; delete x.dataset.p; x.style.transform = ''; if (!calm) x.animate([{ transform: t || 'none' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.3, 1.4, .5, 1)' }); };
            l.addEventListener('pointerup', drop); l.addEventListener('pointercancel', drop);
            l.addEventListener('keydown', (e) => {
              const g = e.target.closest('.g');
              if (!g || !/^Arrow(Up|Down)$/.test(e.key)) return;
              e.preventDefault();
              const x = g.parentElement, up = e.key === 'ArrowUp', o = up ? x.previousElementSibling : x.nextElementSibling;
              if (o) shift(() => (up ? x.after(o) : x.before(o)));
            });
            l.addEventListener('click', (e) => { const x = e.target.closest('.x'); if (!x) return; const r = x.parentElement, to = r.nextElementSibling || r.previousElementSibling; shift(() => r.remove()); to?.querySelector('.x').focus({ focusVisible: e.detail === 0 }); });
          },
        },
        {
          id: 'numero', name: 'Par son numéro', idea: 'On choisit la place dans une liste de numéros : la ligne sort du rang, longe les autres et se range. De 8 à 2 en un geste.',
          html: `<ol class="l"><li><select aria-label="Place de : Réserver la salle"></select><span>Réserver la salle</span></li><li><select aria-label="Place de : Répéter 12 min"></select><span>Répéter 12 min</span></li><li><select aria-label="Place de : Imprimer les badges"></select><span>Imprimer les badges</span></li><li><select aria-label="Place de : Ouvrir la séance"></select><span>Ouvrir la séance</span></li></ol>`,
          css: `
.l { width: 100%; max-width: 290px; margin: 0; padding: 0; list-style: none; } .l li { display: flex; align-items: center; gap: 14px; height: 54px; background: var(--surface); } .l li + li { border-top: 1px solid var(--line); }
.l select { appearance: none; width: 46px; height: 46px; padding: 0; border: 0; border-radius: var(--r); background: linear-gradient(var(--ink), var(--ink)) 50% 88% / 20px 2px no-repeat; text-align: center; text-align-last: center; font-size: 26px; font-weight: 700; cursor: pointer; font-variant-numeric: tabular-nums; } .l select:hover { background-color: color-mix(in srgb, var(--ink) 9%, transparent); } .l option { font-size: 16px; background: var(--surface); color: var(--ink); }
.l li[data-m] { position: relative; z-index: 1; animation: marque 900ms ease-out; }
@keyframes marque { 0%, 40% { background: color-mix(in srgb, var(--accent) 34%, var(--surface)); } }${CALME('.l')}`,
          js(root) {
            const l = root.querySelector('.l');
            const fill = () => [...l.children].forEach((li, i, a) => { const s = li.firstElementChild; s.replaceChildren(...a.map((_, n) => new Option(n + 1, n)), new Option('Retirer', 'x')); s.value = i; });
            l.addEventListener('change', (e) => {
              const li = e.target.parentElement, v = e.target.value, r = [...l.children], old = new Map(r.map((x) => [x, x.offsetTop]));
              r.forEach((x) => x.removeAttribute('data-m'));
              if (v === 'x') { li.remove(); l.querySelector('select')?.focus(); } else { li.remove(); l.insertBefore(li, l.children[+v] || null); li.dataset.m = ''; e.target.focus(); }
              fill();
              if (!matchMedia('(prefers-reduced-motion: reduce)').matches) r.forEach((x) => { if (!x.isConnected) return; const d = old.get(x) - x.offsetTop; if (d && x === li) x.animate([{ transform: `translateY(${d}px)` }, { transform: `translate(22px, ${d}px)`, offset: .25, easing: 'cubic-bezier(.5, 0, .3, 1)' }, { transform: 'translateX(22px)', offset: .75 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); else if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 200, delay: 140, fill: 'backwards', easing: 'cubic-bezier(.4, 0, .2, 1)' }); });
            });
            fill();
          },
        },
        {
          id: 'tiroir', name: 'Tiroir de ligne', idea: 'Au repos, un seul « … ». La ligne glisse et découvre ses actions, écrites en grand.',
          html: `<ol class="l"><li><div><span>Réserver la salle</span></div></li><li><div><span>Répéter 12 min</span></div></li><li><div><span>Ouvrir la séance</span></div></li></ol>`,
          css: `
.l { width: 100%; max-width: 300px; margin: 0; padding: 0; list-style: none; border-block: 1px solid var(--line); } .l li { position: relative; height: 52px; overflow: hidden; } .l li + li { border-top: 1px solid var(--line); }
.l div { position: absolute; z-index: 1; inset: 0; display: flex; align-items: center; background: var(--surface); transition: transform 320ms cubic-bezier(.5, 0, .1, 1); } .l span { flex: 1; }
.l li[data-o] div { transform: translateX(calc(48px - 100%)); }
.l button { border: 0; background: none; cursor: pointer; font-weight: 600; padding: 0; } .l button:focus-visible { outline-offset: -4px; }
.l div button { width: 48px; height: 52px; font-size: 20px; letter-spacing: 1px; }
.l p { position: absolute; inset: 0 0 0 48px; display: grid; grid-template-columns: 1fr 1.35fr 1fr; margin: 0; background: var(--sunken); } .l p button { height: 52px; font-size: 15px; } .l p button:active:enabled { background: var(--ink); color: var(--surface); } .l p button:disabled { opacity: .55; color: var(--muted); cursor: not-allowed; }
.l p button:last-child { background: var(--alert); color: var(--alert-ink); }${CALME('.l')}`,
          js(root) {
            const l = root.querySelector('.l'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            for (const li of l.children) {
              const n = li.textContent, p = document.createElement('p'), m = document.createElement('button');
              m.textContent = '…'; m.dataset.m = ''; m.setAttribute('aria-label', `Actions : ${n}`);
              for (const [d, t] of [['-1', 'Monter'], ['1', 'Descendre'], ['0', 'Retirer']]) { const b = document.createElement('button'); b.dataset.d = d; b.textContent = t; p.append(b); }
              p.inert = true; li.firstElementChild.append(m); li.append(p);
            }
            const open = (li, on) => { li.toggleAttribute('data-o', on); li.lastElementChild.inert = !on; li.querySelector('[data-m]').setAttribute('aria-expanded', on); };
            const ends = () => [...l.children].forEach((li, i, a) => { const p = li.lastElementChild; p.children[0].disabled = i === 0; p.children[1].disabled = i === a.length - 1; });
            l.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const li = b.closest('li');
              if ('m' in b.dataset) { const on = !li.hasAttribute('data-o'); for (const x of l.children) open(x, x === li && on); return; }
              const old = new Map([...l.children].map((x) => [x, x.offsetTop]));
              if (b.dataset.d === '0') li.remove(); else { if (b.dataset.d === '1') li.nextElementSibling.after(li); else li.previousElementSibling.before(li); if (b.dataset.d !== '0') li.querySelector('[data-m]').focus({ focusVisible: e.detail === 0 }); open(li, false); }
              ends();
              if (!calm) [...l.children].forEach((x) => { const d = old.get(x) - x.offsetTop; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3, 1, .4, 1)' }); });
            });
            ends();
          },
        },
        {
          id: 'poser', name: 'Prendre, poser', idea: 'On touche une ligne pour la prendre, puis l’endroit où la poser. Sans glisser : facile pour tout le monde.',
          html: `<div class="k"><div class="l"></div><p role="status">Touche une étape pour la prendre.</p></div>`,
          css: `
.k { width: 100%; max-width: 290px; min-height: 256px; } .k p { margin: 10px 0 0; font-size: 14px; color: var(--muted); }
.l button { display: block; width: 100%; border: 0; background: none; cursor: pointer; text-align: left; }
.e { height: 48px; padding: 0 14px; font-weight: 600; background: color-mix(in srgb, var(--ink) 9%, var(--surface)) !important; border-radius: var(--r); transition: translate 260ms cubic-bezier(.3, 1.5, .5, 1), background-color 160ms; } .e + .e { margin-top: 6px; }
.e[aria-pressed=true] { background: var(--ink) !important; color: var(--surface); translate: 14px 0; }
.l .p { height: 44px; margin: -19px 0; position: relative; z-index: 1; font-size: 14px; font-weight: 700; padding: 0; text-align: center; animation: fente 220ms var(--ease); } .p::before { content: ""; position: absolute; inset: 20px 0; border-radius: 2px; background: var(--accent); } .p span { position: relative; padding: 3px 12px; border-radius: 12px; background: var(--accent); color: var(--accent-ink); } .l .p:hover span { padding-inline: 26px; }
.r { margin-top: 10px; height: 44px; text-align: center !important; color: var(--alert); font-weight: 600; }
@keyframes fente { from { transform: scaleX(0); } }${CALME('.k')}`,
          js(root) {
            const l = root.querySelector('.l'), s = root.querySelector('p'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let names = ['Réserver la salle', 'Répéter 12 min', 'Ouvrir la séance'], held = null;
            const mk = (c, t, f) => { const b = document.createElement('button'); b.className = c; b.innerHTML = '<span></span>'; b.firstElementChild.textContent = t; b.addEventListener('click', f); return b; };
            const draw = (focus, kb) => {
              const old = new Map([...l.querySelectorAll('.e')].map((b) => [b.textContent, b.getBoundingClientRect().y]));
              const out = [], at = names.indexOf(held);
              const slot = (i) => { if (held && i !== at && i !== at + 1) out.push(Object.assign(mk('p', 'Poser ici', (e) => { const n = held; names = names.filter((x) => x !== n); names.splice(i > at ? i - 1 : i, 0, n); held = null; s.textContent = `${n} : place ${names.indexOf(n) + 1}.`; draw(n, e.detail === 0); }), { ariaLabel: `Poser en place ${i > at ? i : i + 1}` })); };
              names.forEach((n, i) => { slot(i); const b = mk('e', n, (e) => { held = held === n ? null : n; s.textContent = held ? 'Touche l’endroit où la poser.' : 'Touche une étape pour la prendre.'; draw(n, e.detail === 0); }); b.setAttribute('aria-pressed', held === n); out.push(b); });
              slot(names.length);
              if (held) out.push(mk('r', 'Retirer cette étape', () => { s.textContent = `${held} retirée.`; names = names.filter((x) => x !== held); held = null; draw(names[0], false); }));
              l.replaceChildren(...out);
              for (const b of l.querySelectorAll('.e')) { if (b.textContent === focus) b.focus({ focusVisible: kb }); const d = old.get(b.textContent) - b.getBoundingClientRect().y; if (d && !calm) b.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3, 1.2, .4, 1)' }); }
            };
            draw();
          },
        },
        {
          id: 'mode', name: 'Mode rangement', idea: 'La liste reste une liste ; « Ranger » fait sortir les boutons, « Terminé » les rentre.',
          html: `<div class="k"><header><b>Étapes</b><button class="m" aria-pressed="false">Ranger</button></header><ol><li><button class="x" data-d="0"></button><span>Réserver la salle</span><button class="h" data-d="-1"></button><button class="h" data-d="1"></button></li><li><button class="x" data-d="0"></button><span>Répéter 12 min</span><button class="h" data-d="-1"></button><button class="h" data-d="1"></button></li><li><button class="x" data-d="0"></button><span>Ouvrir la séance</span><button class="h" data-d="-1"></button><button class="h" data-d="1"></button></li></ol></div>`,
          css: `
.k { width: 100%; max-width: 300px; overflow: hidden; } .k header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid var(--ink); } .k ol { margin: 0; padding: 0; list-style: none; }
.k button { padding: 0; border: 0; background: none; cursor: pointer; } .m { min-height: 44px; min-width: 84px; padding: 0 8px !important; text-align: right; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; } .k button:focus-visible { outline-offset: -4px; }
.k li { display: flex; align-items: center; height: 50px; margin: 0 -92px 0 -46px; background: var(--surface); border-bottom: 1px solid var(--line); transition: margin 300ms cubic-bezier(.3, 1.3, .5, 1) calc(var(--i) * 45ms); } .k li span { flex: 1; }
.k li:nth-child(2) { --i: 1; } .k li:nth-child(3) { --i: 2; } .k li { --i: 0; }
.k[data-o] li { margin: 0; } .k li button { width: 46px; height: 46px; flex: none; visibility: hidden; transition: visibility 0s 300ms; } .k[data-o] li button { visibility: visible; transition-delay: 0s; }
.x::before { content: ""; display: block; width: 24px; height: 24px; margin: auto; border-radius: 50%; background: linear-gradient(var(--alert-ink), var(--alert-ink)) 50% / 12px 2.5px no-repeat, var(--alert); } .x:active::before { scale: .8; }
.h::before { content: ""; display: block; width: 11px; height: 11px; margin: auto; border: solid currentColor; border-width: 2.5px 0 0 2.5px; transform: translateY(3px) rotate(45deg); } .h[data-d="1"]::before { transform: translateY(-3px) rotate(225deg); } .h:active { background: color-mix(in srgb, var(--ink) 12%, transparent) !important; } .h:disabled { opacity: .4; cursor: not-allowed; }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), l = root.querySelector('ol'), m = root.querySelector('.m');
            for (const b of l.querySelectorAll('button')) b.setAttribute('aria-label', `${{ 0: 'Retirer', '-1': 'Monter', 1: 'Descendre' }[b.dataset.d]} : ${b.parentElement.textContent}`);
            const ends = () => [...l.children].forEach((li, i, a) => { li.children[2].disabled = i === 0; li.children[3].disabled = i === a.length - 1; });
            m.addEventListener('click', () => { const on = !k.hasAttribute('data-o'); k.toggleAttribute('data-o', on); m.textContent = on ? 'Terminé' : 'Ranger'; m.setAttribute('aria-pressed', on); });
            l.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const li = b.parentElement, r = [...l.children], old = new Map(r.map((x) => [x, x.offsetTop]));
              if (b.dataset.d === '0') { li.remove(); m.focus({ focusVisible: false }); } else { if (b.dataset.d === '1') li.nextElementSibling.after(li); else li.previousElementSibling.before(li); ends(); (b.disabled ? li.querySelector('.h:enabled') : b)?.focus({ focusVisible: e.detail === 0 }); }
              ends();
              if (!matchMedia('(prefers-reduced-motion: reduce)').matches) r.forEach((x) => { const d = x.isConnected && old.get(x) - x.offsetTop; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); });
            });
            ends();
          },
        },
        {
          id: 'trou', name: 'Le trou reste', idea: 'Une étape retirée laisse sa place en pointillé, avec « Remettre ». L’erreur se répare là où elle a eu lieu.',
          html: `<ol class="l"></ol>`,
          css: `
.l { width: 100%; max-width: 300px; margin: 0; padding: 0; list-style: none; } .l li { display: grid; grid-template-columns: 46px 1fr auto; align-items: center; height: 52px; margin-bottom: 6px; padding-right: 4px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
.l button { min-width: 46px; height: 46px; padding: 0 10px; border: 0; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; } .l button:focus-visible { outline-offset: -3px; } .l button:disabled { color: var(--muted); opacity: .55; cursor: not-allowed; }
.u { font-size: 20px; } .u:active:enabled { translate: 0 -4px; } .l span { transition: opacity 200ms; }
.l li[data-v] { border: 1.5px dashed var(--muted); background: none; } .l li[data-v] span { color: var(--muted); font-size: 15px; } .l li[data-v] .u { visibility: hidden; } .l li[data-v] .x { text-decoration: underline; text-underline-offset: 4px; }
.l li[data-v] span { animation: creux 260ms var(--ease); } .l li:not([data-v]) span { animation: plein 320ms cubic-bezier(.3, 1.6, .5, 1); }
@keyframes creux { from { transform: translateX(-14px); opacity: 0; } } @keyframes plein { from { transform: scale(.94); } }${CALME('.l')}`,
          js(root) {
            const l = root.querySelector('.l');
            for (const n of ['Réserver la salle', 'Répéter 12 min', 'Ouvrir la séance']) {
              const li = document.createElement('li');
              li.dataset.n = n; li.innerHTML = '<button class="u">↑</button><span></span><button class="x"></button>';
              li.children[0].setAttribute('aria-label', `Faire passer avant : ${n}`);
              l.append(li);
            }
            const paint = () => [...l.children].forEach((li, i) => { const v = 'v' in li.dataset; li.children[0].disabled = i === 0; li.children[1].textContent = v ? 'Étape retirée' : li.dataset.n; li.children[2].textContent = v ? 'Remettre' : 'Retirer'; li.children[2].setAttribute('aria-label', `${v ? 'Remettre' : 'Retirer'} : ${li.dataset.n}`); });
            l.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const li = b.parentElement;
              if (b.matches('.x')) { li.toggleAttribute('data-v'); paint(); return; }
              const o = li.previousElementSibling, h = li.offsetTop - o.offsetTop;
              li.after(o); paint();
              (b.disabled ? li.children[2] : b).focus({ focusVisible: e.detail === 0 });
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              // The two rows pass each other: one in front and larger, one behind.
              li.style.zIndex = 1; li.style.position = 'relative';
              li.animate([{ transform: `translateY(${h}px)` }, { transform: `translateY(${h / 2}px) scale(1.05)` }, { transform: 'none' }], { duration: 340, easing: 'ease-in-out' }).onfinish = () => { li.style.zIndex = ''; };
              o.animate([{ transform: `translateY(${-h}px)` }, { transform: `translateY(${-h / 2}px) scale(.93)` }, { transform: 'none' }], { duration: 340, easing: 'ease-in-out' });
            });
            paint();
          },
        },
      ],
    },
    {
      id: 'notation', name: 'Notation de 1 à 5', size: 'm',
      spec: 'Rangée de cinq crans numérotés. Le cran choisi est plein.',
      trigger: 'donne une note, puis change d’avis',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Cinq crans numérotés, celui choisi est plein.',
          html: `<fieldset class="n"><legend class="lu">Note</legend><label><input type="radio" name="n" value="1">1</label><label><input type="radio" name="n" value="2">2</label><label><input type="radio" name="n" value="3" checked>3</label><label><input type="radio" name="n" value="4">4</label><label><input type="radio" name="n" value="5">5</label></fieldset>`,
          css: `
.n { display: flex; gap: 6px; margin: 0; padding: 0; border: 0; } .n label { position: relative; display: grid; place-items: center; width: 46px; height: 46px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; cursor: pointer; transition: transform 140ms var(--ease), background-color 140ms; } .n input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
@media (hover: hover) { .n label:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } } .n label:active { transform: scale(.97); }
.n label:has(:checked) { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); } .n label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }${LU}${CALME('.n')}`,
        },
        {
          id: 'replie', name: 'Se replie', idea: 'Une fois la note donnée, les autres crans rentrent dedans : il reste « 4 sur 5 ». Un appui rouvre.',
          html: `<div class="k"><div class="n" role="group" aria-label="Note sur 5"></div></div>`,
          css: `
.k { height: 56px; } .n { position: relative; width: 270px; height: 56px; }
.n button { position: absolute; left: 0; top: 3px; width: 50px; height: 50px; padding: 0; border: 1.5px solid var(--ink); border-radius: 25px; background: var(--surface); font-size: 18px; font-weight: 600; cursor: pointer; white-space: nowrap; transform: translateX(calc(var(--i) * 55px)); transition: transform 380ms cubic-bezier(.5, 0, .1, 1), width 320ms var(--ease), opacity 160ms, visibility 0s 380ms; }
.n button:hover { background: color-mix(in srgb, var(--accent) 22%, var(--surface)); }
.n[data-f] button { transform: translateX(110px); opacity: 0; visibility: hidden; } .n[data-f] button[data-c] { z-index: 1; width: 118px; transform: translateX(76px); opacity: 1; visibility: visible; background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.n[data-f] button:not([data-c]) { transition: transform 300ms cubic-bezier(.5, 0, .3, 1), opacity 120ms 200ms, visibility 0s 320ms; } .n:not([data-f]) button { visibility: visible; transition: transform 380ms cubic-bezier(.3, 1.3, .5, 1), width 260ms var(--ease), opacity 200ms; }${CALME('.k')}`,
          js(root) {
            const n = root.querySelector('.n');
            for (let i = 1; i <= 5; i += 1) { const b = document.createElement('button'); b.textContent = i; b.style.setProperty('--i', i - 1); b.setAttribute('aria-label', `${i} sur 5`); n.append(b); }
            n.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const i = [...n.children].indexOf(b) + 1;
              if (n.hasAttribute('data-f')) { n.removeAttribute('data-f'); b.textContent = i; b.setAttribute('aria-label', `${i} sur 5`); return; }
              for (const x of n.children) x.toggleAttribute('data-c', x === b);
              n.dataset.f = ''; b.textContent = `${i} sur 5`; b.setAttribute('aria-label', `Note ${i} sur 5, changer`);
            });
          },
        },
        {
          id: 'mots', name: 'Avec un mot', idea: 'Chaque cran a son mot, grand et lisible. « À refaire » engage plus qu’un 5.',
          html: `<div class="k"><p aria-hidden="true"><b>Correct</b></p><fieldset class="n"><legend class="lu">Note</legend><label><input type="radio" name="n" aria-label="1, raté"></label><label><input type="radio" name="n" aria-label="2, moyen"></label><label><input type="radio" name="n" aria-label="3, correct" checked></label><label><input type="radio" name="n" aria-label="4, très bon"></label><label><input type="radio" name="n" aria-label="5, à refaire"></label></fieldset></div>`,
          css: `
.k { width: 250px; } .k p { position: relative; height: 42px; margin: 0; overflow: hidden; } .k b { position: absolute; inset: 0; font-size: 32px; line-height: 40px; letter-spacing: -.02em; }
.n { position: relative; display: flex; margin: 0; padding: 0; border: 0; } .n::before { content: ""; position: absolute; left: 25px; right: 25px; top: 23px; height: 2px; background: var(--ink); }
.n label { position: relative; display: grid; place-items: center; flex: 1; height: 48px; cursor: pointer; } .n input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.n label::before { content: ""; width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--ink); background: var(--surface); transition: width 260ms cubic-bezier(.3, 1.7, .5, 1), height 260ms cubic-bezier(.3, 1.7, .5, 1), background-color 160ms; } .n label:hover::before { width: 18px; height: 18px; } .n label:has(:checked)::before { width: 28px; height: 28px; background: var(--accent); } .n label:has(:focus-visible)::before { outline: 3px solid var(--accent); outline-offset: 3px; }${LU}${CALME('.k')}`,
          js(root) {
            const words = ['Raté', 'Moyen', 'Correct', 'Très bon', 'À refaire'], p = root.querySelector('p'), all = [...root.querySelectorAll('input')];
            let was = 2, shown = 2;
            const say = (i) => {
              if (i === shown) return;
              const d = Math.sign(i - shown), old = p.lastElementChild, now = document.createElement('b');
              shown = i; now.textContent = words[i]; p.replaceChildren(now);
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              p.prepend(old);
              // One word at a time: the old one is gone before the new one shows.
              old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-30 * d}px)`, opacity: 0 }], { duration: 90, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove();
              now.animate([{ transform: `translateX(${46 * d}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, delay: 90, easing: 'cubic-bezier(.1, .7, .2, 1)', fill: 'backwards' });
            };
            const n = root.querySelector('.n');
            n.addEventListener('change', (e) => { was = all.indexOf(e.target); say(was); });
            n.addEventListener('pointerover', (e) => { const i = [...n.querySelectorAll('label')].indexOf(e.target.closest('label')); if (i >= 0 && e.pointerType === 'mouse') say(i); });
            n.addEventListener('pointerleave', () => say(was));
          },
        },
        {
          id: 'etoiles', name: 'Étoiles', idea: 'Le code que tout le monde connaît. Elles tournent l’une après l’autre en s’allumant.',
          html: `<fieldset class="n"><legend class="lu">Note</legend></fieldset>`,
          css: `
.n { display: flex; margin: 0; padding: 0; border: 0; } .n label { position: relative; display: grid; place-items: center; width: 52px; height: 52px; cursor: pointer; } .n input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.n svg { width: 38px; height: 38px; fill: transparent; stroke: var(--ink); stroke-width: 1.4; stroke-linejoin: round; transition: rotate 460ms cubic-bezier(.3, 1.4, .5, 1) calc(var(--i) * 55ms), fill 120ms calc(var(--i) * 55ms), scale 160ms; rotate: -72deg; }
.n label:has(:checked) svg, .n label:has(~ label :checked) svg { fill: var(--accent); rotate: 0deg; } .n label:hover svg { scale: 1.16; } .n label:active svg { scale: .85; } .n label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -2px; border-radius: var(--r); }${LU}${CALME('.n')}`,
          js(root) {
            const n = root.querySelector('.n');
            for (let i = 1; i <= 5; i += 1) { const l = document.createElement('label'); l.style.setProperty('--i', i - 1); l.innerHTML = `<input type="radio" name="n" value="${i}" aria-label="${i} étoile${i > 1 ? 's' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6.2 6.8.8-5 4.7 1.3 6.7-6-3.3-6 3.3 1.3-6.7-5-4.7 6.800-.8z"/></svg>`; if (i === 3) l.firstElementChild.checked = true; n.append(l); }
          },
        },
        {
          id: 'visage', name: 'Un seul visage', idea: 'La bouche et les sourcils changent quand on glisse. On note son humeur, pas un chiffre.',
          html: `<div class="k"><svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true"><circle cx="60" cy="60" r="56"/><path class="s"/><path class="b"/><ellipse class="o" cx="42" cy="52" rx="5" ry="7"/><ellipse class="o" cx="78" cy="52" rx="5" ry="7"/></svg><input type="range" min="1" max="5" step="1" value="3" aria-label="Note sur 5"><output>3 sur 5</output></div>`,
          css: `
.k { display: grid; justify-items: center; width: 240px; } .k svg { overflow: visible; } .k circle { fill: color-mix(in srgb, var(--accent) 26%, var(--surface)); stroke: var(--ink); stroke-width: 2.5; } .k path { fill: none; stroke: var(--ink); stroke-width: 5; stroke-linecap: round; } .k .s { stroke-width: 3.5; } .o { fill: var(--ink); }
.k input { appearance: none; width: 100%; height: 44px; margin: 6px 0 0; background: linear-gradient(var(--ink), var(--ink)) 50% / calc(100% - 28px) 2px no-repeat; cursor: pointer; border-radius: var(--r); }
.k input::-webkit-slider-thumb { appearance: none; width: 28px; height: 28px; border: 0; border-radius: 50%; background: var(--ink); } .k input::-moz-range-thumb { width: 28px; height: 28px; border: 0; border-radius: 50%; background: var(--ink); }
.k output { margin-top: 6px; font-weight: 600; font-variant-numeric: tabular-nums; }`,
          js(root) {
            const i = root.querySelector('input'), o = root.querySelector('output'), b = root.querySelector('.b'), s = root.querySelector('.s'), eyes = root.querySelectorAll('.o'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let now = 0, v = 0, raf;
            const draw = (m) => {
              b.setAttribute('d', `M38 ${82 - m * 5}Q60 ${82 + m * 13} 82 ${82 - m * 5}`);
              const out = m < 0 ? 37 - m * 2.5 : 37 - m * 3, inn = m < 0 ? 37 + m * 2.5 : 35 - m * 3;
              s.setAttribute('d', `M33 ${out}L49 ${inn}M87 ${out}L71 ${inn}`);
              eyes.forEach((e) => e.setAttribute('ry', Math.max(2.5, 7 - Math.max(0, m) * 2)));
            };
            // A small spring, so the face overshoots and settles.
            const step = () => { v = (v + (i.value - 3 - now) * .16) * .72; now += v; if (Math.abs(v) < .002 && Math.abs(i.value - 3 - now) < .002) { now = i.value - 3; draw(now); raf = 0; return; } draw(now); raf = requestAnimationFrame(step); };
            i.addEventListener('input', () => { o.value = `${i.value} sur 5`; if (calm) { now = i.value - 3; draw(now); } else if (!raf) step(); });
            draw(0);
            return () => cancelAnimationFrame(raf);
          },
        },
        {
          id: 'escalier', name: 'Escalier', idea: 'Des marches de plus en plus hautes : 5 est visiblement plus que 3. Grandes cibles.',
          html: `<fieldset class="n"><legend class="lu">Note</legend><label><input type="radio" name="n"><i></i>1</label><label><input type="radio" name="n"><i></i>2</label><label><input type="radio" name="n" checked><i></i>3</label><label><input type="radio" name="n"><i></i>4</label><label><input type="radio" name="n"><i></i>5</label></fieldset>`,
          css: `
.n { display: flex; gap: 3px; margin: 0; padding: 0; border: 0; } .n label { position: relative; display: grid; grid-template-rows: 1fr 24px; align-items: end; justify-items: center; width: 48px; height: 116px; font-size: 14px; font-weight: 600; cursor: pointer; } .n input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.n i { position: relative; width: 100%; height: calc(16px + var(--i) * 17px); background: color-mix(in srgb, var(--ink) 12%, transparent); overflow: hidden; } .n label:nth-of-type(1) { --i: 0; } .n label:nth-of-type(2) { --i: 1; } .n label:nth-of-type(3) { --i: 2; } .n label:nth-of-type(4) { --i: 3; } .n label:nth-of-type(5) { --i: 4; }
.n i::before { content: ""; position: absolute; inset: 0; background: var(--accent); transform: scaleY(0); transform-origin: 50% 100%; transition: transform 240ms var(--ease) calc(var(--i) * 45ms); } .n label:has(:checked) i::before, .n label:has(~ label :checked) i::before { transform: none; } .n label:hover i { background: color-mix(in srgb, var(--ink) 24%, transparent); }
.n label:has(:checked) { font-weight: 800; font-size: 18px; } .n label:active i { translate: 0 4px; } .n label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }${LU}${CALME('.n')}`,
        },
        {
          id: 'disque', name: 'Parts de disque', idea: 'Cinq parts, on en prend trois. Elles s’écartent en sortant : la note prend la forme d’un graphique.',
          html: `<fieldset class="n"><legend class="lu">Note en parts de disque</legend><output>3</output></fieldset>`,
          css: `
.n { position: relative; width: 176px; height: 176px; margin: 0; padding: 0; border: 0; } .n label { position: absolute; inset: 0; pointer-events: none; } .n input { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; left: 50%; top: 50%; }
.n svg { width: 100%; height: 100%; overflow: visible; } .n path { pointer-events: auto; cursor: pointer; fill: color-mix(in srgb, var(--ink) 10%, var(--surface)); stroke: var(--surface); stroke-width: 3; transition: translate 320ms cubic-bezier(.3, 1.7, .5, 1) calc(var(--i) * 40ms), fill 160ms calc(var(--i) * 40ms); }
.n path:hover { stroke: var(--ink); } .n label:has(:checked) path, .n label:has(~ label :checked) path { fill: var(--accent); translate: var(--x) var(--y); } .n label:has(:focus-visible) path { stroke: var(--ink); stroke-width: 4; }
.n output { position: absolute; inset: 62px; display: grid; place-items: center; border-radius: 50%; background: var(--surface); font-size: 28px; font-weight: 700; pointer-events: none; }${LU}${CALME('.n')}`,
          js(root) {
            const n = root.querySelector('.n'), o = root.querySelector('output');
            for (let i = 0; i < 5; i += 1) {
              const at = (k, r) => `${(88 + r * Math.sin(k * Math.PI * .4)).toFixed(1)} ${(88 - r * Math.cos(k * Math.PI * .4)).toFixed(1)}`, m = (i + .5) * Math.PI * .4;
              const l = document.createElement('label');
              l.style.setProperty('--i', i); l.style.setProperty('--x', `${(8 * Math.sin(m)).toFixed(1)}px`); l.style.setProperty('--y', `${(-8 * Math.cos(m)).toFixed(1)}px`);
              l.innerHTML = `<input type="radio" name="n" value="${i + 1}" aria-label="${i + 1} sur 5"><svg viewBox="0 0 176 176" aria-hidden="true"><path d="M88 88L${at(i, 78)}A78 78 0 0 1 ${at(i + 1, 78)}Z"/></svg>`;
              if (i === 2) l.firstElementChild.checked = true;
              o.before(l);
            }
            n.addEventListener('change', (e) => { o.value = e.target.value; });
          },
        },
        {
          id: 'curseur', name: 'Cran qu’on traîne', idea: 'Le chiffre est dans le bouton rond ; il s’étire quand on le tire et claque sur le cran suivant.',
          html: `<div class="k"><i></i><b>3</b><input type="range" min="1" max="5" value="3" aria-label="Note sur 5"></div>`,
          css: `
.k { --n: 2; position: relative; width: 260px; height: 60px; border-radius: 30px; background: radial-gradient(circle, var(--muted) 3px, transparent 3.5px) 4px 0 / 50.4px 100%; box-shadow: inset 0 0 0 1.5px var(--line); }
.k i { position: absolute; inset: 0 auto 0 0; width: calc(60px + var(--n) * 50px); border-radius: 30px; background: color-mix(in srgb, var(--accent) 26%, transparent); transition: width 240ms var(--ease); }
.k b { position: absolute; left: 4px; top: 4px; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 26px; background: var(--accent); color: var(--accent-ink); font-size: 22px; translate: calc(var(--n) * 50px); transition: translate 200ms cubic-bezier(.2, .7, .2, 1); }
.k:active b { scale: 1.1 .92; } .k b[data-s] { animation: etire 240ms ease-out; }
.k input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: grab; } .k:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 3px; }
@keyframes etire { 30% { scale: 1.35 .82; } 65% { scale: .9 1.07; } }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), b = root.querySelector('b'), i = root.querySelector('input');
            i.addEventListener('input', () => { k.style.setProperty('--n', i.value - 1); b.textContent = i.value; b.removeAttribute('data-s'); b.getBoundingClientRect(); b.dataset.s = ''; });
          },
        },
      ],
    },
    {
      id: 'micro', name: 'Bouton micro', size: 'm',
      spec: 'Large bouton texte. Actif : plein, contour épais, halo qui pulse.',
      trigger: 'appuie pour parler, puis arrête. Le son est simulé, le micro n’est jamais ouvert',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Le bouton se remplit et un halo pulse tant qu’il écoute.',
          html: `<button class="b" aria-pressed="false">Dicter</button>`,
          css: `
.b { min-width: 220px; min-height: 52px; padding: 0 24px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; transition: transform 140ms var(--ease), background-color 140ms; } .b:active { transform: scale(.97); }
.b[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); border: 4px solid var(--ink); animation: halo 1.4s ease-out infinite; }
@keyframes halo { from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 60%, transparent); } to { box-shadow: 0 0 0 18px transparent; } }${CALME('.b')}`,
          js(root) { const b = root.querySelector('.b'); b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'J’écoute' : 'Dicter'; }); },
        },
        {
          id: 'niveau', name: 'Niveau sonore', idea: 'Des barres suivent la voix : on sait qu’on est entendu, pas seulement que c’est allumé.',
          html: `<button class="b" aria-pressed="false">${ICO.micro}<span>Dicter</span><i aria-hidden="true"></i></button>`,
          css: `
.b { display: flex; align-items: center; gap: 10px; width: 250px; height: 56px; padding: 0 18px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.b i { display: flex; align-items: center; justify-content: flex-end; gap: 3px; flex: 1; height: 34px; } .b i b { width: 4px; height: 100%; border-radius: 2px; background: currentColor; transform: scaleY(.12); transition: transform 110ms linear; }
.b[aria-pressed=true] { background: var(--ink); color: var(--surface); } .b:active { background: color-mix(in srgb, var(--ink) 80%, var(--surface)); color: var(--surface); }`,
          js(root) {
            const b = root.querySelector('.b'), t = b.querySelector('span'), i = b.querySelector('i');
            const bars = Array.from({ length: 13 }, () => i.appendChild(document.createElement('b')));
            let timer, k = 0;
            const beat = () => { k += 1; const loud = Math.max(0, Math.sin(k / 5) * .6 + .4); bars.forEach((x, n) => { x.style.transform = `scaleY(${(.12 + loud * (.25 + .6 * Math.abs(Math.sin(k * .9 + n * 1.7)))).toFixed(2)})`; }); };
            b.addEventListener('click', () => {
              const on = b.getAttribute('aria-pressed') !== 'true';
              b.setAttribute('aria-pressed', on); t.textContent = on ? 'Arrêter' : 'Dicter'; clearInterval(timer);
              if (on) timer = setInterval(beat, 110); else bars.forEach((x) => { x.style.transform = ''; });
            });
            return () => clearInterval(timer);
          },
        },
        {
          id: 'tenir', name: 'Tenir pour parler', idea: 'On parle tant qu’on appuie, on lâche pour envoyer. Jamais de micro oublié ouvert.',
          html: `<div class="k"><button class="b">${ICO.micro}<span>Tenir pour parler</span></button><p role="status"></p></div>`,
          css: `
.k { display: grid; justify-items: center; } .k p { min-height: 22px; margin: 14px 0 0; font-size: 15px; color: var(--muted); }
.b { display: inline-flex; align-items: center; justify-content: center; gap: 10px; width: 210px; height: 56px; padding: 0; border: 0; border-radius: 28px; background: var(--accent); color: var(--accent-ink); font-weight: 600; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; transition: width 420ms cubic-bezier(.3, 1.5, .5, 1), height 420ms cubic-bezier(.3, 1.5, .5, 1), margin 420ms cubic-bezier(.3, 1.5, .5, 1), border-radius 300ms; }
.b[data-t] { width: 280px; height: 72px; margin: -8px 0; border-radius: 36px; background: var(--alert); color: var(--alert-ink); }${CALME('.k')}`,
          js(root) {
            const b = root.querySelector('.b'), t = b.querySelector('span'), p = root.querySelector('p');
            let since = 0, timer;
            const start = () => { if (since) return; since = performance.now(); b.dataset.t = ''; t.textContent = 'Lâche pour envoyer'; p.textContent = 'J’écoute…'; clearTimeout(timer); };
            const stop = () => { if (!since) return; const long = performance.now() - since > 500; since = 0; delete b.dataset.t; t.textContent = 'Tenir pour parler'; p.textContent = long ? 'Envoyé : « ajoute des badges »' : 'Trop court, garde le doigt appuyé.'; timer = setTimeout(() => { p.textContent = ''; }, 3000); };
            b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); start(); }); for (const x of ['pointerup', 'pointercancel', 'blur', 'keyup']) b.addEventListener(x, stop);
            b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } }); b.addEventListener('contextmenu', (e) => e.preventDefault());
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'mots', name: 'Les mots s’écrivent', idea: 'Le bouton devient la phrase entendue, mot à mot. On corrige avant d’envoyer.',
          html: `<button class="b" aria-pressed="false"><i></i><span>Dicter un créneau</span></button>`,
          css: `
.b { display: grid; grid-template-columns: 22px 1fr; align-items: center; gap: 12px; width: 100%; max-width: 300px; min-height: 76px; padding: 12px 4px; border: 0; border-block: 1.5px solid var(--ink); background: none; text-align: left; font-size: 18px; font-weight: 600; line-height: 1.4; cursor: pointer; }
.b i { width: 14px; height: 14px; margin: auto; border-radius: 50%; background: var(--alert); transition: border-radius 200ms, scale 200ms; } .b[aria-pressed=true] i { border-radius: 2px; scale: 1.15; } .b:active { background: color-mix(in srgb, var(--ink) 7%, transparent); }
.b b { display: inline-block; white-space: pre; animation: mot 220ms var(--ease); } .b[aria-pressed=true] span::after { content: ""; display: inline-block; width: 2px; height: 1.1em; vertical-align: -.2em; background: var(--ink); animation: clig 900ms steps(2) infinite; }
@keyframes mot { from { transform: translateY(.5em); opacity: 0; } } @keyframes clig { to { opacity: 0; } }${CALME('.b')}`,
          js(root) {
            const words = 'Mardi matin, une réunion produit pour quatre'.split(' '), b = root.querySelector('.b'), s = b.querySelector('span');
            let timer, k = 0;
            const stop = () => { clearInterval(timer); b.setAttribute('aria-pressed', false); };
            b.addEventListener('click', () => {
              if (b.getAttribute('aria-pressed') === 'true') { stop(); if (!k) s.textContent = 'Dicter un créneau'; return; }
              b.setAttribute('aria-pressed', true); s.textContent = ''; k = 0;
              timer = setInterval(() => { const w = document.createElement('b'); w.textContent = `${words[k]} `; s.append(w); k += 1; if (k === words.length) stop(); }, 330);
            });
            return () => clearInterval(timer);
          },
        },
        {
          id: 'rond', name: 'Rond qui respire', idea: 'Un gros rond dont l’anneau grossit avec la voix. Se vise sans regarder, les mains pleines.',
          html: `<div class="k"><button class="b" aria-pressed="false" aria-label="Dicter">${ICO.micro}</button><p aria-hidden="true">Touche et parle</p></div>`,
          css: `
.k { display: grid; justify-items: center; gap: 22px; padding-top: 14px; } .k p { margin: 0; font-size: 15px; font-weight: 600; }
.b { position: relative; display: grid; place-items: center; width: 84px; height: 84px; padding: 0; border: 0; border-radius: 50%; background: var(--ink); color: var(--surface); cursor: pointer; } .b svg { position: relative; width: 32px; height: 32px; transition: scale 200ms; } .b:active svg { scale: .8; }
.b::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: 50%; background: color-mix(in srgb, var(--accent) 45%, transparent); transform: scale(var(--v, 1)); transition: transform 160ms ease-out; } .b[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); } .k { isolation: isolate; }
@media (prefers-reduced-motion: reduce) { .b::before { transition: none; } }`,
          js(root) {
            const b = root.querySelector('.b'), p = root.querySelector('p'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let timer, k = 0;
            b.addEventListener('click', () => {
              const on = b.getAttribute('aria-pressed') !== 'true';
              b.setAttribute('aria-pressed', on); p.textContent = on ? 'J’écoute, touche pour finir' : 'Touche et parle'; clearInterval(timer);
              b.style.setProperty('--v', on ? 1.2 : 1);
              if (on && !calm) timer = setInterval(() => { k += 1; b.style.setProperty('--v', (1.08 + .32 * Math.abs(Math.sin(k * .55) * Math.sin(k * 1.9))).toFixed(2)); }, 150);
            });
            return () => clearInterval(timer);
          },
        },
        {
          id: 'remplit', name: 'Se remplit de ta voix', idea: 'La couleur monte dans le bouton quand tu parles et redescend quand tu te tais : on voit qu’il t’entend.',
          html: `<button class="b" aria-pressed="false"><svg viewBox="0 0 290 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 64H290"/></svg><span>Dicter</span></button>`,
          css: `
.b { position: relative; width: 100%; max-width: 290px; height: 68px; padding: 0; overflow: hidden; border: 2px solid var(--ink); border-radius: 34px; background: var(--surface); font-size: 18px; font-weight: 700; cursor: pointer; } .b svg { position: absolute; inset: 0; width: 100%; height: 100%; } .b path { fill: color-mix(in srgb, var(--accent) 40%, var(--surface)); } .b span { position: relative; } .b:hover { border-width: 3px; }`,
          js(root) {
            const b = root.querySelector('.b'), p = root.querySelector('path'), t = b.querySelector('span'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let raf = 0, h = 0, k = 0;
            const draw = () => { let d = 'M-4 70'; for (let x = -4; x <= 294; x += 6) d += `L${x} ${(66 - h * 58 + Math.min(1, h * 4) * (Math.sin(x * .035 + k * .09) * 4 + Math.sin(x * .08 - k * .13) * 2)).toFixed(1)}`; p.setAttribute('d', `${d}L294 70Z`); };
            const step = () => { const on = b.getAttribute('aria-pressed') === 'true'; k += 1; const to = on ? .2 + .7 * Math.abs(Math.sin(k / 34) * Math.cos(k / 13)) : 0; h += (to - h) * (to > h ? .12 : .045); if (!on && h < .01) { h = 0; draw(); raf = 0; return; } draw(); raf = requestAnimationFrame(step); };
            b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); t.textContent = on ? 'J’écoute, touche pour finir' : 'Dicter'; if (calm) { h = on ? .5 : 0; draw(); } else if (!raf) step(); });
            return () => cancelAnimationFrame(raf);
          },
        },
        {
          id: 'temps', name: 'Le contour se vide', idea: 'Le contour montre le temps qui reste, et la dictée s’arrête seule à la fin.',
          html: `<button class="b" aria-pressed="false"><svg viewBox="0 0 220 60" aria-hidden="true"><rect x="3" y="3" width="214" height="54" rx="27"/><rect class="r" x="3" y="3" width="214" height="54" rx="27" pathLength="1"/></svg><span>Dicter</span></button>`,
          css: `
.b { position: relative; width: 220px; height: 60px; padding: 0; border: 0; border-radius: 30px; background: none; font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; } .b svg { position: absolute; inset: 0; } .b rect { fill: none; stroke: var(--line); stroke-width: 2; } .b .r { stroke: var(--ink); stroke-width: 2; stroke-dasharray: 1 1; } .b:active rect { fill: color-mix(in srgb, var(--ink) 9%, transparent); } .b span { position: relative; }
.b[aria-pressed=true] .r { stroke: var(--accent); stroke-width: 6; animation: vide 8s linear forwards; } @keyframes vide { to { stroke-dashoffset: -1; } }`,
          js(root) {
            const b = root.querySelector('.b'), t = b.querySelector('span');
            let timer, left;
            const stop = (m) => { clearInterval(timer); b.setAttribute('aria-pressed', false); t.textContent = m; };
            b.addEventListener('click', () => {
              if (b.getAttribute('aria-pressed') === 'true') { stop('Dicter'); return; }
              left = 8; b.setAttribute('aria-pressed', true); t.textContent = 'Parle, encore 8 s';
              timer = setInterval(() => { left -= 1; if (left) t.textContent = `Parle, encore ${left} s`; else stop('Reçu. Dicter encore'); }, 1000);
            });
            return () => clearInterval(timer);
          },
        },
        {
          id: 'deux', name: 'Jeter ou envoyer', idea: 'Pendant l’écoute, le bouton s’ouvre sur deux sorties claires. On ne se demande plus ce que fait « arrêter ».',
          html: `<div class="k"><button class="j" tabindex="-1">Jeter</button><button class="b">${ICO.micro}<span>Dicter</span></button><button class="e" tabindex="-1">Envoyer</button></div><p class="s" role="status">&nbsp;</p>`,
          css: `
.k { position: relative; display: grid; place-items: center; width: 290px; height: 60px; } .k button { height: 56px; padding: 0; border: 1.5px solid var(--ink); background: var(--surface); font-weight: 600; cursor: pointer; }
.b { position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; gap: 8px; width: 150px; border-radius: 28px; transition: width 300ms var(--ease), background-color 200ms, color 200ms; } .k[data-o] .b { width: 56px; background: var(--alert); border-color: var(--alert); color: var(--alert-ink); } .k[data-o] .b span { display: none; }
.j, .e { position: absolute; top: 2px; width: 108px; visibility: hidden; transition: transform 340ms cubic-bezier(.3, 1.3, .5, 1), visibility 0s 340ms; } .j { left: 0; border-radius: 28px 8px 8px 28px; transform: translateX(91px) scaleX(.5); } .e { right: 0; border-radius: 8px 28px 28px 8px; transform: translateX(-91px) scaleX(.5); background: var(--ink) !important; color: var(--surface); }
.k[data-o] .j, .k[data-o] .e { transform: none; visibility: visible; transition-delay: 0s; } .j:active, .e:active { filter: invert(.2); }
.s { margin: 12px 0 0; font-size: 15px; color: var(--muted); }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), b = root.querySelector('.b'), j = root.querySelector('.j'), e = root.querySelector('.e'), s = root.querySelector('.s');
            const open = (on, m) => { k.toggleAttribute('data-o', on); j.tabIndex = e.tabIndex = on ? 0 : -1; b.setAttribute('aria-label', on ? 'J’écoute' : 'Dicter'); s.textContent = m; if (!on) b.focus({ focusVisible: false }); };
            b.setAttribute('aria-label', 'Dicter');
            b.addEventListener('click', () => { if (!k.hasAttribute('data-o')) open(true, 'J’écoute…'); });
            j.addEventListener('click', () => open(false, 'Jeté, rien n’est gardé.')); e.addEventListener('click', () => open(false, 'Envoyé.'));
            k.addEventListener('keydown', (x) => { if (x.key === 'Escape' && k.hasAttribute('data-o')) open(false, 'Jeté, rien n’est gardé.'); });
          },
        },
      ],
    },
    {
      id: 'onglets', name: 'Barre d’onglets', size: 'm',
      spec: 'Icône au trait et libellé. Sur téléphone, seul l’onglet actif affiche son libellé ; son icône passe de 92 % à sa taille pleine en 200 ms.',
      trigger: 'passe d’un onglet à l’autre',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Quatre icônes, seul l’onglet actif porte son nom.',
          html: `<nav class="t" aria-label="Pages"><button aria-current="page">${ICO.jour}<span>Aujourd’hui</span></button><button>${ICO.semaine}<span>Semaine</span></button><button>${ICO.livre}<span>Bibliothèque</span></button><button>${ICO.carton}<span>Fournitures</span></button></nav>`,
          css: `
.t { display: flex; justify-content: space-between; width: 100%; max-width: 330px; border-top: 1.5px solid var(--line); }
.t button { display: grid; justify-items: center; align-content: center; gap: 2px; min-width: 56px; height: 60px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 13px; font-weight: 600; cursor: pointer; }
.t svg { opacity: .75; } .t span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } .t [aria-current] span { position: static; width: auto; height: auto; clip-path: none; } .t [aria-current] svg { opacity: 1; animation: plein 200ms var(--ease); }
@keyframes plein { from { transform: scale(.92); opacity: .4; } }${CALME('.t')}`,
          js(root) { const t = root.querySelector('.t'); t.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; t.querySelector('[aria-current]').removeAttribute('aria-current'); b.setAttribute('aria-current', 'page'); }); },
        },
        {
          id: 'pilule', name: 'Pilule voyageuse', idea: 'Une pilule passe d’un onglet à l’autre et s’ouvre sur le nom. On voit le trajet.',
          html: `<nav class="t" aria-label="Pages"><i></i><button aria-current="page" aria-label="Aujourd’hui">${ICO.jour}<span>Aujourd’hui</span></button><button aria-label="Semaine">${ICO.semaine}<span>Semaine</span></button><button aria-label="Bibliothèque">${ICO.livre}<span>Bibliothèque</span></button><button aria-label="Fournitures">${ICO.carton}<span>Fournitures</span></button></nav>`,
          css: `
.t { --n: 0; position: relative; display: grid; grid-template-columns: 132px 52px 52px 52px; width: 300px; padding: 6px; border-radius: 32px; background: color-mix(in srgb, var(--ink) 9%, transparent); transition: grid-template-columns 360ms cubic-bezier(.3, 1.15, .4, 1); }
.t > i { position: absolute; left: 6px; top: 6px; width: 132px; height: 50px; border-radius: 25px; background: var(--ink); transform: translateX(calc(var(--n) * 52px)); transition: transform 360ms cubic-bezier(.3, 1.15, .4, 1); }
.t button { position: relative; display: flex; align-items: center; justify-content: center; height: 50px; padding: 0; border: 0; border-radius: 25px; background: none; font-size: 14px; font-weight: 600; cursor: pointer; overflow: hidden; transition: color 200ms; } .t button svg { flex: none; } .t button:active svg { scale: .85; }
.t span { width: 0; opacity: 0; white-space: nowrap; } .t [aria-current] { color: var(--surface); } .t [aria-current] span { width: auto; margin-left: 7px; opacity: 1; transition: opacity 200ms 140ms; }${CALME('.t')}`,
          js(root) {
            const t = root.querySelector('.t'), bs = [...t.querySelectorAll('button')];
            t.addEventListener('click', (e) => {
              const b = e.target.closest('button'), n = bs.indexOf(b);
              if (n < 0) return;
              bs.forEach((x) => (x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
              t.style.setProperty('--n', n); t.style.gridTemplateColumns = bs.map((x) => (x === b ? '132px' : '52px')).join(' ');
            });
          },
        },
        {
          id: 'trait', name: 'Trait en haut', idea: 'Tous les noms restent lisibles ; le trait se ramasse en un point, file le long du bord et se rouvre à l’arrivée. Le plus sûr.',
          html: `<nav class="t" aria-label="Pages"><i></i><button aria-current="page">${ICO.jour}<span>Aujourd’hui</span></button><button>${ICO.semaine}<span>Semaine</span></button><button>${ICO.livre}<span>Bibliothèque</span></button><button>${ICO.carton}<span>Fournitures</span></button></nav>`,
          css: `
.t { --n: 0; position: relative; display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; max-width: 340px; border-top: 1.5px solid var(--ink); }
.t > i { position: absolute; left: 0; top: -1.5px; width: 25%; height: 5px; background: linear-gradient(var(--accent), var(--accent)) 50% / 70% 100% no-repeat; transform: translateX(calc(var(--n) * 100%)); transition: transform 300ms cubic-bezier(.7, 0, .3, 1); }
.t button { display: grid; justify-items: center; align-content: center; gap: 4px; height: 66px; padding: 0; border: 0; background: none; font-size: 13px; letter-spacing: -.01em; color: var(--muted); cursor: pointer; } .t button:focus-visible { outline-offset: -4px; } .t button:active { translate: 0 2px; } .t [aria-current] { color: var(--ink); font-weight: 700; }${CALME('.t')}`,
          js(root) { const t = root.querySelector('.t'), bs = [...t.querySelectorAll('button')]; t.addEventListener('click', (e) => { const n = bs.indexOf(e.target.closest('button')); if (n < 0) return; bs.forEach((x, i) => (i === n ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'))); if (+t.style.getPropertyValue('--n') !== n && !matchMedia('(prefers-reduced-motion: reduce)').matches) t.firstElementChild.animate([{}, { backgroundSize: '9% 100%', offset: .35 }, { backgroundSize: '9% 100%', offset: .65 }, {}], { duration: 360, easing: 'ease-in-out' }); t.style.setProperty('--n', n); }); },
        },
        {
          id: 'bosse', name: 'Pastille qui sort', idea: 'L’icône active sort de la barre dans un disque ; l’ancienne replonge. Se voit du coin de l’œil.',
          html: `<nav class="t" aria-label="Pages"><i></i><button aria-current="page">${ICO.jour}<span>Aujourd’hui</span></button><button>${ICO.semaine}<span>Semaine</span></button><button>${ICO.livre}<span>Bibliothèque</span></button><button>${ICO.carton}<span>Fournitures</span></button></nav>`,
          css: `
.t { --n: 0; position: relative; display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; max-width: 340px; margin-top: 26px; background: var(--ink); color: var(--surface); }
.t > i { position: absolute; left: calc(12.5% - 30px + var(--n) * 25%); top: -24px; width: 60px; height: 60px; border: 6px solid var(--surface); border-radius: 50%; background: var(--accent); transition: left 340ms cubic-bezier(.4, 0, .2, 1); } .t > i[data-s] { animation: plonge 340ms ease-in-out; }
.t button { position: relative; height: 68px; padding: 36px 0 0; border: 0; background: none; font-size: 13px; letter-spacing: -.01em; cursor: pointer; } .t button:focus-visible { outline-color: var(--surface); outline-offset: -5px; }
.t svg { position: absolute; left: calc(50% - 11px); top: 12px; transition: transform 160ms ease-in; } .t [aria-current] { font-weight: 700; } .t [aria-current] svg { color: var(--accent-ink); transform: translateY(-17px); transition: transform 200ms cubic-bezier(.3, 1.4, .5, 1) 200ms; }
@keyframes plonge { 45% { transform: translateY(26px) scale(.7); } }${CALME('.t')}`,
          js(root) { const t = root.querySelector('.t'), bs = [...t.querySelectorAll('button')], d = t.firstElementChild; t.addEventListener('click', (e) => { const b = e.target.closest('button'), n = bs.indexOf(b); if (n < 0 || b.hasAttribute('aria-current')) return; bs.forEach((x, i) => (i === n ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'))); t.style.setProperty('--n', n); d.removeAttribute('data-s'); d.getBoundingClientRect(); d.dataset.s = ''; }); },
        },
        {
          id: 'mots', name: 'Grands mots', idea: 'Aucune icône : les noms défilent en grand et l’actif vient se caler à gauche. Sert aussi de titre.',
          html: `<nav class="t" aria-label="Pages"><button aria-current="page">Aujourd’hui</button><button>Semaine</button><button>Bibliothèque</button><button>Fournitures</button></nav>`,
          css: `
.t { position: relative; display: flex; gap: 20px; width: 100%; max-width: 340px; padding: 4px; overflow-x: auto; scrollbar-width: none; scroll-behavior: smooth; -webkit-mask: linear-gradient(90deg, black 82%, transparent); mask: linear-gradient(90deg, black 82%, transparent); } .t::after { content: ""; flex: 0 0 240px; }
.t button { flex: none; min-height: 52px; padding: 0; border: 0; background: none; font-size: 25px; font-weight: 700; letter-spacing: -.03em; color: var(--muted); cursor: pointer; transition: color 260ms; } .t button:hover, .t [aria-current] { color: var(--ink); } .t button:active { translate: -4px 0; }
@media (prefers-reduced-motion: reduce) { .t { scroll-behavior: auto; } }`,
          js(root) { const t = root.querySelector('.t'); t.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; t.querySelector('[aria-current]').removeAttribute('aria-current'); b.setAttribute('aria-current', 'page'); t.scrollLeft = b.offsetLeft - 4; }); },
        },
        {
          id: 'chiffres', name: 'Avec des nouvelles', idea: 'Un chiffre utile remplace l’icône : 5 créneaux prévus, 9 articles à commander. On sait s’il faut y aller.',
          html: `<nav class="t" aria-label="Pages"><button aria-current="page"><b>22</b><span>Aujourd’hui</span></button><button><b>5/7</b><span>Semaine</span></button><button><b>48</b><span>Bibliothèque</span></button><button><b>9</b><span>Fournitures</span></button></nav>`,
          css: `
.t { display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; max-width: 344px; border-block: 1.5px solid var(--ink); } .t button { display: grid; justify-items: center; align-content: center; gap: 2px; height: 72px; padding: 0; border: 0; background: none; font-size: 13px; letter-spacing: -.01em; cursor: pointer; } .t button + button { border-left: 1px solid var(--line); } .t button:focus-visible { outline-offset: -5px; }
.t b { font-size: 24px; line-height: 28px; font-weight: 500; letter-spacing: -.02em; font-variant-numeric: tabular-nums; } .t button:hover { background: color-mix(in srgb, var(--ink) 6%, transparent); } .t [aria-current], .t [aria-current]:hover { background: var(--ink); color: var(--surface); } .t [aria-current] b { font-weight: 800; animation: volet 300ms ease-out; }
@keyframes volet { from { transform: perspective(120px) rotateX(-90deg); } 70% { transform: perspective(120px) rotateX(18deg); } }${CALME('.t')}`,
          js(root) { const t = root.querySelector('.t'); t.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; t.querySelector('[aria-current]').removeAttribute('aria-current'); b.setAttribute('aria-current', 'page'); }); },
        },
        {
          id: 'intercalaires', name: 'Intercalaires', idea: 'Les onglets tiennent à la page : l’actif descend d’elle. Plus aucun doute sur l’endroit où l’on est.',
          html: `<div class="k"><section aria-live="polite"><h4>Aujourd’hui</h4><p>Point d’équipe, 9 h 30</p></section><nav class="t" aria-label="Pages"><button aria-current="page" aria-label="Aujourd’hui">${ICO.jour}</button><button aria-label="Semaine">${ICO.semaine}</button><button aria-label="Bibliothèque">${ICO.livre}</button><button aria-label="Fournitures">${ICO.carton}</button></nav></div>`,
          css: `
.k { width: 100%; max-width: 320px; } .k section { height: 92px; padding: 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); overflow: hidden; } .k h4 { margin: 0; font-size: 20px; } .k p { margin: 2px 0 0; font-size: 15px; color: var(--muted); }
.t { display: flex; gap: 4px; padding: 0 12px; height: 62px; } .t button { flex: 1; display: grid; place-items: center; height: 44px; padding: 0; border: 1.5px solid var(--ink); border-top: 0; border-radius: 0 0 var(--r) var(--r); background: var(--sunken); cursor: pointer; transition: height 260ms cubic-bezier(.3, 1.7, .5, 1); } .t button:hover { height: 49px; } .t button:active { height: 46px; } .t button:focus-visible { outline-offset: -5px; }
.t [aria-current], .t [aria-current]:hover { height: 59px; margin-top: -1.5px; background: var(--surface); position: relative; } .t [aria-current] svg { stroke-width: 2.4; }${CALME('.k')}`,
          js(root) {
            const t = root.querySelector('.t'), s = root.querySelector('section'), bs = [...t.children];
            const says = ['Point d’équipe, 9 h 30', '5 créneaux prévus sur 7', '48 fiches', '9 articles à commander'];
            let was = 0;
            t.addEventListener('click', (e) => {
              const b = e.target.closest('button'), n = bs.indexOf(b);
              if (n < 0 || n === was) return;
              bs[was].removeAttribute('aria-current'); b.setAttribute('aria-current', 'page');
              s.children[0].textContent = b.getAttribute('aria-label'); s.children[1].textContent = says[n];
              if (!matchMedia('(prefers-reduced-motion: reduce)').matches) [...s.children].forEach((x, i) => x.animate([{ transform: `translateX(${n > was ? 40 : -40}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 40, fill: 'backwards', easing: 'cubic-bezier(.2, 1, .3, 1)' }));
              was = n;
            });
          },
        },
        {
          id: 'plie', name: 'Barre pliée', idea: 'Un seul bouton dit où l’on est ; il se déplie en quatre lignes sous le pouce. Rend toute la hauteur à la page.',
          html: `<div class="k"><nav aria-label="Pages"><div class="p" inert><button aria-current="page">${ICO.jour}Aujourd’hui</button><button>${ICO.semaine}Semaine</button><button>${ICO.livre}Bibliothèque</button><button>${ICO.carton}Fournitures</button></div><button class="o" aria-expanded="false"><span>Aujourd’hui</span><i></i></button></nav></div>`,
          css: `
.k { position: relative; width: 230px; height: 262px; } .k nav { position: absolute; inset: auto 0 0; border-radius: 27px; background: var(--ink); color: var(--surface); overflow: hidden; }
.k button { display: flex; align-items: center; gap: 14px; width: 100%; border: 0; background: none; font-weight: 600; cursor: pointer; } .k button:focus-visible { outline-color: var(--surface); outline-offset: -5px; }
.p { height: 0; transition: height 380ms cubic-bezier(.3, 1.15, .4, 1); overflow: hidden; } .k[data-o] .p { height: 204px; } .p button { height: 49px; padding: 0 22px; translate: 0 26px; opacity: 0; transition: translate 300ms var(--ease), opacity 160ms; } .p button:first-child { margin-top: 8px; } .k[data-o] .p button { translate: 0; opacity: 1; } .k[data-o] .p button:nth-child(3) { transition-delay: 40ms; } .k[data-o] .p button:nth-child(2) { transition-delay: 80ms; } .k[data-o] .p button:nth-child(1) { transition-delay: 120ms; } .p [aria-current] { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 5px; } .p button:active { padding-left: 30px; }
.o { height: 54px; padding: 0 22px; justify-content: space-between; } .o i { display: grid; gap: 5px; } .o i::before, .o i::after { content: ""; width: 18px; height: 2.5px; background: currentColor; transition: transform 260ms var(--ease); } .k[data-o] .o i::before { transform: translateY(3.75px) rotate(45deg); } .k[data-o] .o i::after { transform: translateY(-3.75px) rotate(-45deg); }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), p = root.querySelector('.p'), o = root.querySelector('.o');
            const open = (on) => { k.toggleAttribute('data-o', on); p.inert = !on; o.setAttribute('aria-expanded', on); };
            o.addEventListener('click', () => { const on = !k.hasAttribute('data-o'); open(on); o.firstElementChild.textContent = on ? 'Fermer' : p.querySelector('[aria-current]').textContent; });
            p.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; p.querySelector('[aria-current]').removeAttribute('aria-current'); b.setAttribute('aria-current', 'page'); o.firstElementChild.textContent = b.textContent; o.focus({ focusVisible: e.detail === 0 }); open(false); });
            k.addEventListener('keydown', (e) => { if (e.key === 'Escape' && k.hasAttribute('data-o')) { o.focus(); o.click(); } });
          },
        },
      ],
    },
    {
      id: 'fermer', name: 'Fermer et retour', size: 'm',
      spec: 'Fermer : ×, ✕ ou le mot, sur les fenêtres et panneaux. Retour : lien « ← » en haut des fiches.',
      trigger: 'reviens en arrière, puis ferme. « Rouvrir » remet la fiche',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un lien ← à gauche, un × à droite.',
          html: `<div class="k"><div class="p"><button class="r">← Semaine</button><button class="x" aria-label="Fermer">×</button><h4>Bilan d’équipe</h4></div><button class="o" hidden>Rouvrir</button></div>`,
          css: `
.k { width: 100%; max-width: 310px; height: 150px; display: grid; } .p { display: grid; grid-template-columns: 1fr 44px; align-content: start; padding: 8px; border: 1.5px solid var(--ink); border-radius: var(--r); } .p h4 { margin: 14px 8px; font-size: 20px; }
.k button { min-height: 44px; padding: 0 8px; border: 0; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; justify-self: start; } .k .x { width: 44px; padding: 0; font-size: 22px; font-weight: 400; } .k .o { place-self: center; text-decoration: underline; } @media (hover: hover) { .k button:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); } } .k button:active { transform: scale(.97); }${CACHE}`,
          js(root) {
            const p = root.querySelector('.p'), o = root.querySelector('.o'), r = root.querySelector('.r'), h = root.querySelector('h4');
            r.addEventListener('click', () => { r.style.visibility = 'hidden'; h.textContent = 'Semaine'; root.querySelector('.x').focus({ focusVisible: false }); });
            root.querySelector('.x').addEventListener('click', () => { p.hidden = true; o.hidden = false; o.focus({ focusVisible: false }); });
            o.addEventListener('click', () => { p.hidden = false; o.hidden = true; r.style.visibility = ''; h.textContent = 'Bilan d’équipe'; r.focus({ focusVisible: false }); });
          },
        },
        {
          id: 'mots', name: 'En toutes lettres', idea: 'Deux vrais mots, au pied du panneau. Le panneau se replie comme une lettre.',
          html: `<div class="k"><div class="p"><h4>Bilan d’équipe</h4><footer><button class="r">Retour à la semaine</button><button class="x">Fermer</button></footer></div><button class="o" hidden>Rouvrir</button></div>`,
          css: `
.k { width: 100%; max-width: 310px; height: 150px; display: grid; perspective: 700px; } .p { display: grid; grid-template-rows: 1fr auto; border-top: 3px solid var(--ink); background: var(--sunken); transform-origin: 50% 0; } .p[data-s] { animation: plie 280ms ease-in forwards; } .p h4 { margin: 16px; font-size: 20px; } .p footer { display: flex; justify-content: space-between; border-top: 1px solid var(--line); }
.k button { min-height: 50px; padding: 0 16px; border: 0; background: none; font-weight: 600; cursor: pointer; } .k button:focus-visible { outline-offset: -4px; } .k button:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; } .k button:active { background: var(--ink); color: var(--surface); } .k .o { place-self: center; text-decoration: underline; }
@keyframes plie { to { transform: rotateX(-88deg); } }${CACHE}${CALME('.k')}`,
          js(root) {
            const p = root.querySelector('.p'), o = root.querySelector('.o'), r = root.querySelector('.r'), h = root.querySelector('h4');
            let timer;
            r.addEventListener('click', () => { r.style.visibility = 'hidden'; h.textContent = 'Semaine'; root.querySelector('.x').focus({ focusVisible: false }); });
            root.querySelector('.x').addEventListener('click', () => { p.dataset.s = ''; clearTimeout(timer); timer = setTimeout(() => { p.hidden = true; o.hidden = false; o.focus({ focusVisible: false }); }, 280); });
            o.addEventListener('click', () => { delete p.dataset.s; p.hidden = false; o.hidden = true; r.style.visibility = ''; h.textContent = 'Bilan d’équipe'; r.focus({ focusVisible: false }); });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'seul', name: 'Un seul bouton', idea: 'La flèche devient croix quand il n’y a plus rien derrière. Toujours au même endroit, toujours le bon geste.',
          html: `<div class="k"><div class="p"><button class="x" aria-label="Retour à la semaine"><i></i><i></i><i></i></button><h4>Bilan d’équipe</h4></div><button class="o" hidden>Rouvrir</button></div>`,
          css: `
.k { width: 100%; max-width: 310px; height: 130px; display: grid; } .p { display: flex; align-items: center; gap: 14px; align-self: center; padding: 12px; border-radius: calc(var(--r) + 6px); background: color-mix(in srgb, var(--ink) 8%, var(--surface)); overflow: hidden; } .p h4 { margin: 0; font-size: 20px; }
.x { position: relative; flex: none; width: 52px; height: 52px; padding: 0; border: 0; border-radius: 50%; background: var(--ink); color: var(--surface); cursor: pointer; } .x:active { scale: .92; } .x i { position: absolute; left: 16px; top: 25px; width: 20px; height: 2.5px; background: currentColor; transition: transform 380ms cubic-bezier(.4, 0, .1, 1.2), opacity 160ms; }
.x i:nth-child(2) { transform: translate(-3px, -4.2px) rotate(-45deg) scaleX(.6); } .x i:nth-child(3) { transform: translate(-3px, 4.2px) rotate(45deg) scaleX(.6); } .p[data-f] i:nth-child(1) { opacity: 0; transform: scaleX(.2); } .p[data-f] i:nth-child(2) { transform: rotate(-225deg); } .p[data-f] i:nth-child(3) { transform: rotate(225deg); }
.o { place-self: center; min-height: 44px; border: 0; background: none; font-weight: 600; text-decoration: underline; cursor: pointer; }${CACHE}${CALME('.k')}`,
          js(root) {
            const p = root.querySelector('.p'), o = root.querySelector('.o'), x = root.querySelector('.x'), h = root.querySelector('h4'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const say = (t, d) => { h.textContent = t; if (!calm) h.animate([{ transform: `translateX(${d}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2, 1, .3, 1)' }); };
            x.addEventListener('click', () => { if ('f' in p.dataset) { p.hidden = true; o.hidden = false; o.focus({ focusVisible: false }); return; } p.dataset.f = ''; x.setAttribute('aria-label', 'Fermer'); say('Semaine', -30); });
            o.addEventListener('click', () => { delete p.dataset.f; p.hidden = false; o.hidden = true; x.setAttribute('aria-label', 'Retour à la semaine'); say('Bilan d’équipe', 30); x.focus({ focusVisible: false }); });
          },
        },
        {
          id: 'poignee', name: 'Tirer vers le bas', idea: 'On attrape le haut du panneau et on le baisse ; lâché trop tôt, il remonte. Un appui le ferme aussi.',
          html: `<div class="k"><div class="p"><button class="x" aria-label="Fermer"><i></i></button><button class="r">← Semaine</button><h4>Bilan d’équipe</h4></div><button class="o" hidden>Rouvrir</button></div>`,
          css: `
.k { position: relative; width: 100%; max-width: 310px; height: 190px; display: grid; overflow: hidden; background: var(--sunken); border-radius: var(--r); } .p { position: absolute; inset: 24px 0 0; padding: 0 12px; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: 18px 18px 0 0; background: var(--surface); transform: translateY(var(--y, 0px)); transition: transform 320ms cubic-bezier(.3, 1.2, .4, 1); } .p[data-g] { transition: none; } .p h4 { margin: 6px 8px; font-size: 20px; }
.x { display: grid; place-items: center; width: 100%; height: 44px; padding: 0; border: 0; background: none; cursor: ns-resize; touch-action: none; border-radius: 16px; } .x:focus-visible { outline-offset: -5px; } .x i { width: 48px; height: 5px; border-radius: 3px; background: var(--ink); transition: width 200ms; } .x:hover i { width: 76px; }
.r, .o { min-height: 44px; padding: 0 8px; border: 0; background: none; font-weight: 600; cursor: pointer; } .o { place-self: center; text-decoration: underline; }${CACHE}${CALME('.k')}`,
          js(root) {
            const p = root.querySelector('.p'), x = root.querySelector('.x'), o = root.querySelector('.o'), r = root.querySelector('.r'), h = root.querySelector('h4');
            let from = null, moved = false, y = 0, timer;
            const set = (v) => { y = v; p.style.setProperty('--y', `${v}px`); };
            const close = () => { p.inert = true; set(180); clearTimeout(timer); timer = setTimeout(() => { p.hidden = true; o.hidden = false; o.focus({ focusVisible: false }); }, 260); };
            x.addEventListener('pointerdown', (e) => { from = e.clientY; moved = false; x.setPointerCapture(e.pointerId); });
            x.addEventListener('pointermove', (e) => { if (from === null) return; const d = Math.max(0, e.clientY - from); if (d > 4) { moved = true; p.dataset.g = ''; } if (moved) set(d); });
            const end = (ok) => { if (from === null) return; from = null; delete p.dataset.g; if (moved) { if (ok && y > 55) close(); else set(0); } };
            x.addEventListener('pointerup', () => end(true)); x.addEventListener('pointercancel', () => end(false));
            x.addEventListener('click', () => { if (moved) { moved = false; return; } close(); });
            r.addEventListener('click', () => { r.style.visibility = 'hidden'; h.textContent = 'Semaine'; x.focus({ focusVisible: false }); });
            o.addEventListener('click', () => { o.hidden = true; p.hidden = false; p.inert = false; r.style.visibility = ''; h.textContent = 'Bilan d’équipe'; p.getBoundingClientRect(); set(0); x.focus({ focusVisible: false }); });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'pouce', name: 'Sous le pouce', idea: 'Retour et fermer sont en bas, là où est le pouce. Le panneau rentre dans la croix.',
          html: `<div class="k"><div class="p"><h4>Bilan d’équipe</h4></div><div class="b"><button class="r" aria-label="Retour à la semaine">${ICO.gauche}</button><button class="x" aria-label="Fermer"><i></i></button></div></div>`,
          css: `
.k { position: relative; width: 100%; max-width: 300px; height: 190px; } .p { position: absolute; inset: 0; padding: 18px; border-radius: 18px; background: color-mix(in srgb, var(--accent) 20%, var(--surface)); clip-path: circle(102% at calc(50% + 31px) calc(100% - 38px)); transition: clip-path 340ms cubic-bezier(.4, 0, .3, 1), visibility 0s; } .p h4 { margin: 0; font-size: 22px; }
.k[data-f] .p { clip-path: circle(0 at calc(50% + 31px) calc(100% - 38px)); visibility: hidden; transition: clip-path 340ms cubic-bezier(.4, 0, .3, 1), visibility 0s 340ms; }
.b { position: absolute; left: calc(50% - 57px); bottom: 12px; display: flex; gap: 10px; } .b button { display: grid; place-items: center; width: 52px; height: 52px; padding: 0; border: 0; border-radius: 50%; background: var(--surface); cursor: pointer; } .b button:active { scale: .9; } .b .r { transition: transform 260ms var(--ease), opacity 160ms; } .r[data-n] { transform: translateX(62px) scale(.5); opacity: 0; visibility: hidden; } .b .x { background: var(--ink); color: var(--surface); }
.x i { width: 20px; height: 20px; background: linear-gradient(currentColor, currentColor) 50% / 20px 2.5px no-repeat, linear-gradient(currentColor, currentColor) 50% / 2.5px 20px no-repeat; rotate: 45deg; transition: rotate 420ms cubic-bezier(.3, 1.4, .5, 1); } .k[data-f] .x i { rotate: 180deg; }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), x = root.querySelector('.x'), r = root.querySelector('.r'), h = root.querySelector('h4');
            const gone = (on) => { r.toggleAttribute('data-n', on); };
            r.addEventListener('click', () => { gone(true); h.textContent = 'Semaine'; x.focus({ focusVisible: false }); });
            x.addEventListener('click', () => { const on = !k.hasAttribute('data-f'); k.toggleAttribute('data-f', on); gone(on); x.setAttribute('aria-label', on ? 'Rouvrir' : 'Fermer'); if (!on) h.textContent = 'Bilan d’équipe'; });
          },
        },
        {
          id: 'fil', name: 'Chemin', idea: 'Le chemin complet remplace la flèche : on remonte d’un ou de deux niveaux d’un coup.',
          html: `<div class="k"><nav aria-label="Chemin"><button>Semaine</button><button>Mardi</button><button aria-current="page">Bilan</button></nav><h4>Bilan d’équipe</h4><button class="x">Fermer</button></div>`,
          css: `
.k { position: relative; width: 100%; max-width: 310px; height: 142px; border-bottom: 3px solid var(--ink); overflow: hidden; } .k button { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; } .k button:focus-visible { outline-offset: -3px; }
.k nav { display: flex; } .k nav button { position: relative; padding: 0 12px 0 22px; min-width: 60px; background: color-mix(in srgb, var(--ink) 10%, var(--surface)); clip-path: polygon(0 0, calc(100% - 11px) 0, 100% 50%, calc(100% - 11px) 100%, 0 100%, 11px 50%); margin-left: -7px; font-size: 15px; transition: translate 280ms cubic-bezier(.5, 0, .2, 1), opacity 200ms, visibility 280ms, background-color 160ms; } .k nav button:first-child { margin: 0; padding-left: 14px; clip-path: polygon(0 0, calc(100% - 11px) 0, 100% 50%, calc(100% - 11px) 100%, 0 100%); } .k nav button:hover { background: color-mix(in srgb, var(--ink) 20%, var(--surface)); } .k nav [aria-current] { background: var(--ink) !important; color: var(--surface); } .k nav button[data-n] { translate: -46px 0; opacity: 0; visibility: hidden; }
.k h4 { margin: 14px 0 0; font-size: 22px; } .k .x { position: absolute; right: 0; bottom: 4px; text-decoration: underline; text-underline-offset: 4px; }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), bs = [...root.querySelectorAll('nav button')], h = root.querySelector('h4'), x = root.querySelector('.x'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const go = (n) => {
              bs.forEach((b, i) => { b.toggleAttribute('data-n', i > n); if (i === n) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
              h.textContent = ['Semaine du 21', 'Mardi 22', 'Bilan d’équipe'][n] || 'Fermé'; x.textContent = n < 0 ? 'Rouvrir' : 'Fermer';
              if (!calm) h.animate([{ transform: `translateX(${n === 2 ? 60 : -60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2, 1, .3, 1)' });
            };
            bs.forEach((b, i) => b.addEventListener('click', () => { if (!b.hasAttribute('aria-current')) go(i); }));
            x.addEventListener('click', () => go(x.textContent === 'Fermer' ? -1 : 2));
          },
        },
        {
          id: 'tranche', name: 'La page d’avant dépasse', idea: 'La page précédente reste visible sur le bord : on la touche pour y revenir. Fermer, c’est tourner la page du dessus.',
          html: `<div class="k"><button class="a"><span>Semaine</span></button><div class="p"><h4>Bilan d’équipe</h4><p>35 min, 4 personnes</p><button class="x">Fermer</button></div></div>`,
          css: `
.k { position: relative; width: 100%; max-width: 310px; height: 170px; overflow: hidden; border: 1.5px solid var(--ink); border-radius: var(--r); } .k button { border: 0; cursor: pointer; font-weight: 600; } .k button:focus-visible { outline-offset: -5px; }
.a { position: absolute; inset: 0; padding: 0; background: color-mix(in srgb, var(--ink) 11%, var(--surface)); text-align: left; } .a span { position: absolute; left: 24px; top: 50%; white-space: nowrap; font-size: 15px; transform: translate(-50%, -50%) rotate(-90deg); transition: transform 380ms cubic-bezier(.5, 0, .2, 1), left 380ms cubic-bezier(.5, 0, .2, 1), font-size 380ms; } .k[data-r] .a span { left: 60px; font-size: 22px; transform: translate(-50%, -50%); }
.p { position: absolute; inset: 0 0 0 48px; padding: 14px 16px; background: var(--surface); border-left: 1.5px solid var(--ink); transform: perspective(700px) rotateY(0deg); transform-origin: 0 50%; transition: transform 380ms cubic-bezier(.5, 0, .2, 1), visibility 0s; } .a:hover + .p { transform: translateX(10px); } .k[data-r] .p { transform: translateX(105%); visibility: hidden; transition: transform 380ms cubic-bezier(.5, 0, .2, 1), visibility 0s 380ms; } .k[data-f] .p { transform: perspective(700px) rotateY(-96deg); } .p h4 { margin: 0; font-size: 20px; } .p p { margin: 2px 0 14px; color: var(--muted); font-size: 15px; } .x { min-height: 44px; padding: 0 16px; border-radius: var(--r); background: color-mix(in srgb, var(--ink) 9%, transparent); } .x:active { background: var(--ink); color: var(--surface); }${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), a = root.querySelector('.a'), s = a.firstElementChild;
            const go = (r, f) => { k.toggleAttribute('data-r', r); k.toggleAttribute('data-f', f); a.setAttribute('aria-label', r ? 'Semaine, ouvrir le bilan' : 'Retour à la semaine'); };
            go(false, false); s.setAttribute('aria-hidden', 'true');
            a.addEventListener('click', () => go(!k.hasAttribute('data-r'), false));
            root.querySelector('.x').addEventListener('click', (e) => { a.focus({ focusVisible: e.detail === 0 }); go(true, true); });
          },
        },
        {
          id: 'echap', name: 'Touche Échap', idea: 'La croix dit son raccourci, et la touche marche vraiment. Pour ceux qui travaillent devant un ordinateur.',
          html: `<div class="k" tabindex="-1"><div class="p"><header><button class="r" aria-label="Retour à la semaine"><kbd>←</kbd></button><button class="x"><span>Fermer</span><kbd>Échap</kbd></button></header><h4>Bilan d’équipe</h4></div><button class="o" hidden>Rouvrir</button></div>`,
          css: `
.k { width: 100%; max-width: 310px; height: 142px; display: grid; outline: 0; } .p { border: 1.5px dashed var(--muted); border-radius: var(--r); padding: 8px 12px; } .p[data-s] { animation: coupe 160ms steps(4) forwards; } .p header { display: flex; justify-content: space-between; } .p h4 { margin: 12px 0; font-size: 20px; } .k button { display: flex; align-items: center; gap: 10px; min-height: 48px; min-width: 44px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; } .k .o { place-self: center; text-decoration: underline; }
.k kbd { display: grid; place-items: center; min-width: 34px; height: 32px; padding: 0 9px; border: 1.5px solid var(--ink); border-bottom-width: 5px; border-radius: 5px; font: inherit; font-size: 13px; } .k button:active kbd, .k [data-a] kbd { translate: 0 3px; border-bottom-width: 1.5px; height: 28.5px; margin-bottom: 3.5px; background: var(--ink); color: var(--surface); }
@keyframes coupe { to { clip-path: inset(50% 0); } } .p { clip-path: inset(0); }${CACHE}${CALME('.k')}`,
          js(root) {
            const k = root.querySelector('.k'), p = root.querySelector('.p'), o = root.querySelector('.o'), r = root.querySelector('.r'), x = root.querySelector('.x'), h = root.querySelector('h4');
            let timer;
            const press = (b, f) => { clearTimeout(timer); b.dataset.a = ''; timer = setTimeout(() => { delete b.dataset.a; f(); }, 110); };
            const close = () => { p.dataset.s = ''; timer = setTimeout(() => { p.hidden = true; o.hidden = false; o.focus({ focusVisible: false }); }, 160); };
            const back = () => { r.style.visibility = 'hidden'; h.textContent = 'Semaine'; x.focus({ focusVisible: false }); };
            r.addEventListener('click', back); x.addEventListener('click', close);
            k.addEventListener('keydown', (e) => { if (p.hidden || 's' in p.dataset) return; if (e.key === 'Escape') press(x, close); if (e.key === 'ArrowLeft' && r.style.visibility !== 'hidden') press(r, back); });
            k.addEventListener('pointerenter', () => { if (root.activeElement === null && document.activeElement === document.body) k.focus({ preventScroll: true }); });
            o.addEventListener('click', () => { delete p.dataset.s; p.hidden = false; o.hidden = true; r.style.visibility = ''; h.textContent = 'Bilan d’équipe'; x.focus({ focusVisible: false }); });
            return () => clearTimeout(timer);
          },
        },
      ],
    },
    {
      id: 'etats', name: 'Bientôt, désactivé, occupé', size: 'm',
      spec: 'Désactivé : 55 % d’opacité, curseur interdit. Occupé : désactivé avec un texte d’attente à côté. Bientôt : grisé avec mention.',
      trigger: 'choisis un jour pour débloquer « Ajouter », puis appuie dessus',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Grisé, avec un texte à côté pendant l’attente.',
          html: `<div class="k"><label><input type="checkbox">Mardi</label><p><button class="b go" disabled>Ajouter</button> <span role="status"></span></p><button class="b" disabled>Imprimer (bientôt)</button></div>`,
          css: `${CADRE}
.k { display: grid; justify-items: start; gap: 10px; width: 260px; } .k p { margin: 0; } .k label { display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; } .k input { width: 22px; height: 22px; accent-color: var(--accent); } .b { transition: transform 140ms var(--ease); } .b:active:enabled { transform: scale(.97); } .b:disabled { opacity: .55; cursor: not-allowed; }${CALME('.k')}`,
          js(root) {
            const i = root.querySelector('input'), b = root.querySelector('.go'), s = root.querySelector('[role=status]');
            let timer;
            i.addEventListener('change', () => { b.disabled = !i.checked; s.textContent = ''; });
            b.addEventListener('click', () => { b.disabled = i.disabled = true; s.textContent = 'Ajout en cours…'; timer = setTimeout(() => { s.textContent = 'Ajouté'; i.disabled = false; i.checked = false; }, 1600); });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'raison', name: 'Dit pourquoi', idea: 'Le bouton bloqué répond quand même : il montre ce qui manque. Fini le clic dans le vide.',
          html: `<div class="k"><label><input type="checkbox"><span>Mardi</span></label><button class="b go" aria-disabled="true" aria-describedby="r">Ajouter</button><p id="r" role="status">Choisis d’abord un jour</p><button class="b so" aria-disabled="true">Imprimer</button><p>Arrive en janvier</p></div>`,
          css: `
.k { display: grid; grid-template-columns: 120px 1fr; align-items: center; gap: 8px 14px; width: 290px; } .k label { grid-column: 1 / -1; display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 10px; margin-left: -10px; border-radius: var(--r); cursor: pointer; } .k input { width: 22px; height: 22px; accent-color: var(--accent); } .k p { margin: 0; font-size: 14px; color: var(--muted); }
.b { min-height: 46px; padding: 0; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--ink); color: var(--surface); font-weight: 600; cursor: pointer; } .b[aria-disabled=true] { background: none; border-style: dashed; border-color: var(--muted); color: var(--muted); } .b:active { translate: 0 1px; }
.k [data-m] { animation: ici 620ms ease-out; } @keyframes ici { 0%, 100% { transform: none; } 15% { transform: translateX(-7px); background: color-mix(in srgb, var(--accent) 34%, transparent); } 35% { transform: translateX(6px); } 55% { transform: translateX(-3px); background: color-mix(in srgb, var(--accent) 34%, transparent); } }${CALME('.k')}`,
          js(root) {
            const i = root.querySelector('input'), l = root.querySelector('label'), b = root.querySelector('.go'), so = root.querySelector('.so'), s = root.querySelector('#r');
            let timer, busy = false;
            const shake = (x) => { x.removeAttribute('data-m'); x.getBoundingClientRect(); x.dataset.m = ''; };
            i.addEventListener('change', () => { if (busy) return; b.setAttribute('aria-disabled', !i.checked); s.textContent = i.checked ? 'Pour mardi' : 'Choisis d’abord un jour'; });
            b.addEventListener('click', () => { if (busy) return; if (!i.checked) { shake(l); return; } busy = true; b.setAttribute('aria-disabled', true); s.textContent = 'J’ajoute, 2 secondes…'; timer = setTimeout(() => { busy = false; i.checked = false; s.textContent = 'C’est ajouté à mardi'; }, 1600); });
            so.addEventListener('click', () => shake(so.nextElementSibling));
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'hachures', name: 'Hachures', idea: 'Trois matières : hachuré, c’est pas encore ; plein, c’est prêt ; hachures qui avancent, ça travaille.',
          html: `<div class="k"><button class="j" aria-pressed="false">Mardi</button><button class="b go" disabled><span>Ajouter</span></button><button class="b so" disabled><span>Imprimer, bientôt</span></button></div><span class="lu" role="status"></span>`,
          css: `
.k { display: grid; grid-template-columns: 90px 1fr; gap: 10px; width: 280px; } .k button { min-height: 50px; padding: 0; border: 1.5px solid var(--ink); font-weight: 600; cursor: pointer; background: none; } .j[aria-pressed=true] { background: var(--ink); color: var(--surface); }
.k .b { background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--ink) 22%, transparent) 0 2px, transparent 2px 9.9px) 0 0 / 200% 100%; cursor: not-allowed; border-color: var(--muted); } .b span { padding: 4px 10px; background: var(--surface); } .so { grid-column: 1 / -1; } .k .go:enabled { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); cursor: pointer; } .go:enabled span { background: none; } .go:enabled:active { clip-path: inset(3px); }
.k .go[data-t] { background: repeating-linear-gradient(135deg, var(--accent) 0 8px, color-mix(in srgb, var(--accent) 40%, var(--surface)) 8px 16px) 0 0 / 200% 100%; animation: file 700ms linear infinite; border-color: var(--accent); cursor: progress; } @keyframes file { to { background-position: 22.627px 0; } }${LU}${CALME('.k')}`,
          js(root) {
            const j = root.querySelector('.j'), b = root.querySelector('.go'), t = b.firstElementChild, s = root.querySelector('.lu');
            let timer;
            j.addEventListener('click', () => { if ('t' in b.dataset) return; const on = j.getAttribute('aria-pressed') !== 'true'; j.setAttribute('aria-pressed', on); b.disabled = !on; t.textContent = 'Ajouter'; });
            b.addEventListener('click', () => { b.disabled = true; b.dataset.t = ''; t.textContent = 'Ajout'; s.textContent = 'Ajout en cours'; timer = setTimeout(() => { delete b.dataset.t; t.textContent = 'Ajouté'; s.textContent = 'Ajouté'; j.setAttribute('aria-pressed', false); }, 1900); });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'dedans', name: 'Avance dedans', idea: 'Le bouton se remplit au rythme du travail et compte. On sait combien de temps il reste.',
          html: `<div class="k"><div role="group" aria-label="Jour"><button class="j" aria-pressed="false">Lun</button><button class="j" aria-pressed="false">Mar</button><button class="j" aria-pressed="false">Mer</button></div><button class="go" disabled><i></i><span>Choisis un jour</span></button><button class="so" disabled>Imprimer<small>janvier</small></button></div><span class="lu" role="status"></span>`,
          css: `
.k { display: grid; gap: 10px; width: 260px; } .k div { display: flex; gap: 8px; } .k button { min-height: 48px; border: 0; border-radius: 24px; font-weight: 600; cursor: pointer; background: color-mix(in srgb, var(--ink) 9%, var(--surface)); } .j { flex: 1; padding: 0; } .j[aria-pressed=true] { background: var(--ink); color: var(--surface); }
.go { position: relative; overflow: hidden; } .go i { position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 42%, transparent); transform: scaleX(var(--p, 0)); transform-origin: 0 0; } .go span { position: relative; font-variant-numeric: tabular-nums; } .k .go:disabled { cursor: not-allowed; } .k .go:enabled { background: var(--accent); color: var(--accent-ink); } .go:enabled:active { scale: .97; }
.k .so { display: flex; align-items: center; justify-content: space-between; padding: 0 8px 0 20px; background: none; box-shadow: inset 0 0 0 1.5px var(--line); color: var(--muted); cursor: not-allowed; } .so small { padding: 5px 12px; border-radius: 16px; background: color-mix(in srgb, var(--ink) 12%, var(--surface)); color: var(--ink); font-size: 13px; }${LU}`,
          js(root) {
            const js = [...root.querySelectorAll('.j')], b = root.querySelector('.go'), t = b.querySelector('span'), s = root.querySelector('.lu');
            let raf = 0;
            js.forEach((j) => j.addEventListener('click', () => { if (raf) return; js.forEach((x) => x.setAttribute('aria-pressed', x === j && x.getAttribute('aria-pressed') !== 'true')); const on = js.find((x) => x.getAttribute('aria-pressed') === 'true'); b.disabled = !on; b.style.setProperty('--p', 0); t.textContent = on ? `Ajouter à ${{ Lun: 'lundi', Mar: 'mardi', Mer: 'mercredi' }[on.textContent]}` : 'Choisis un jour'; }));
            b.addEventListener('click', () => {
              const t0 = performance.now(); b.disabled = true; s.textContent = 'Ajout en cours';
              const step = (now) => { const p = Math.min(1, Math.max(0, (now - t0) / 1900)); b.style.setProperty('--p', p); t.textContent = p < 1 ? `${Math.round(p * 9)} articles sur 9` : '✓ 9 articles ajoutés'; if (p < 1) raf = requestAnimationFrame(step); else { raf = 0; s.textContent = '9 articles ajoutés'; js.forEach((x) => x.setAttribute('aria-pressed', false)); } };
              raf = requestAnimationFrame(step);
            });
            return () => cancelAnimationFrame(raf);
          },
        },
        {
          id: 'prevenir', name: 'Préviens-moi', idea: '« Bientôt » devient utile : on demande à être prévenu. Un bouton mort devient une promesse.',
          html: `<div class="k"><section><b>Imprimer</b><button class="so" aria-pressed="false">Me prévenir</button><p role="status">Arrive en janvier</p></section><section><b>Ajouter à la semaine</b><button class="go">Mardi ?</button><p role="status">Il manque le jour</p></section></div>`,
          css: `
.k { width: 100%; max-width: 310px; } .k section { display: grid; grid-template-columns: 1fr 132px; align-items: center; column-gap: 10px; padding: 12px 0; border-top: 1.5px solid var(--ink); } .k b { grid-row: 1; } .k p { grid-row: 2; margin: 0; font-size: 14px; color: var(--muted); } .k button { grid-row: 1 / 3; grid-column: 2; min-height: 48px; padding: 0; border: 1.5px dashed var(--ink); border-radius: 24px; background: none; font-weight: 600; cursor: pointer; transition: border-radius 300ms var(--ease), background-color 200ms; } .k button:active { scale: .95; }
.so[aria-pressed=true] { border-style: solid; background: color-mix(in srgb, var(--accent) 26%, transparent); animation: cloche 600ms ease-out; } .go[data-e] { border-style: solid; border-radius: var(--r); background: var(--ink); color: var(--surface); } .go[data-e=fait] { background: none; color: var(--ink); } .go[data-e=va] { cursor: progress; animation: souffle 700ms ease-in-out infinite alternate; }
@keyframes cloche { 20% { rotate: 5deg; } 45% { rotate: -4deg; } 70% { rotate: 2deg; } } @keyframes souffle { to { scale: .94; } }${CALME('.k')}`,
          js(root) {
            const so = root.querySelector('.so'), g = root.querySelector('.go'), [a, b] = root.querySelectorAll('p');
            let timer;
            so.addEventListener('click', () => { const on = so.getAttribute('aria-pressed') !== 'true'; so.setAttribute('aria-pressed', on); so.textContent = on ? 'C’est noté' : 'Me prévenir'; a.textContent = on ? 'Un message en janvier' : 'Arrive en janvier'; });
            g.addEventListener('click', () => {
              const e = g.dataset.e;
              if (e === 'va') return;
              if (!e) { g.dataset.e = 'pret'; g.textContent = 'Ajouter'; b.textContent = 'Mardi 22, le soir'; return; }
              if (e === 'fait') { delete g.dataset.e; g.textContent = 'Mardi ?'; b.textContent = 'Il manque le jour'; return; }
              g.dataset.e = 'va'; g.textContent = 'Un instant'; b.textContent = 'J’ajoute à mardi…';
              timer = setTimeout(() => { g.dataset.e = 'fait'; g.textContent = 'Changer'; b.textContent = 'Ajouté à mardi'; }, 1700);
            });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'points', name: 'Trois points', idea: 'Le mot laisse place à trois points qui sautent, sans changer de taille. Rien ne bouge autour.',
          html: `<div class="k"><label><input type="checkbox">Mardi</label><button class="go" disabled><span>Ajouter</span><i></i><i></i><i></i></button><button class="so" disabled>Imprimer<sup>bientôt</sup></button></div><span class="lu" role="status"></span>`,
          css: `
.k { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 270px; } .k label { flex-basis: 100%; display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; } .k input { width: 22px; height: 22px; accent-color: var(--accent); }
.k button { position: relative; min-height: 48px; border: 0; border-radius: var(--r); font-weight: 600; cursor: not-allowed; } .go { width: 130px; background: var(--ink); color: var(--surface); transition: background-color 200ms, color 200ms; } .go:disabled:not([data-t]) { background: var(--sunken); color: var(--muted); } .k .go:enabled { cursor: pointer; } .go:enabled:active { background: var(--accent); color: var(--accent-ink); }
.go i { position: absolute; left: calc(50% - 4px); top: 20px; width: 8px; height: 8px; border-radius: 50%; background: currentColor; scale: 0; } .go i:nth-of-type(1) { margin-left: -16px; } .go i:nth-of-type(2) { animation-delay: 120ms !important; } .go i:nth-of-type(3) { margin-left: 16px; animation-delay: 240ms !important; } .go[data-t] span { opacity: 0; } .go[data-t] i { scale: 1; animation: saut 720ms ease-in-out infinite; } @keyframes saut { 30% { transform: translateY(-9px); } 60% { transform: none; } }
.so { background: none; padding: 0; color: var(--muted); } .so sup { margin-left: 4px; font-size: 13px; font-weight: 700; color: var(--ink); }${LU}${CALME('.k')}`,
          js(root) {
            const i = root.querySelector('input'), b = root.querySelector('.go'), t = b.firstElementChild, s = root.querySelector('.lu');
            let timer;
            i.addEventListener('change', () => { b.disabled = !i.checked; t.textContent = 'Ajouter'; });
            b.addEventListener('click', () => { b.disabled = i.disabled = true; b.dataset.t = ''; s.textContent = 'Ajout en cours'; timer = setTimeout(() => { delete b.dataset.t; t.textContent = 'Ajouté'; s.textContent = 'Ajouté'; i.disabled = i.checked = false; }, 1900); });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'trou', name: 'Le mot manquant', idea: 'Le bouton montre la place de ce qui manque ; tu choisis le jour, il y tombe, et le bouton devient plein.',
          html: `<div class="k"><div class="j"><button aria-pressed="false">Mardi</button><button aria-pressed="false">Jeudi</button></div><button class="go" disabled><span class="m">Ajouter à</span><span class="h">quel jour ?</span></button><button class="so" disabled><span class="m">Imprimer</span><span class="h">en janvier</span></button></div><span class="lu" role="status"></span>`,
          css: `
.k { display: grid; gap: 10px; width: min(100%, 270px); } .k button { min-height: 44px; border-radius: var(--r); font-weight: 600; color: var(--ink); cursor: pointer; }
.j { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .j button { border: 1.5px solid var(--line); background: none; } .j button:hover, .j [aria-pressed=true] { border-color: var(--ink); } .j [aria-pressed=true] { box-shadow: inset 0 -4px 0 var(--ink); }
.k .go, .k .so { display: flex; align-items: center; justify-content: space-between; min-height: 56px; padding: 0 9px 0 18px; border: 1.5px solid var(--line); background: none; cursor: not-allowed; }
.h { display: grid; place-items: center; min-width: 104px; height: 38px; padding: 0 10px; border: 1.5px dashed var(--muted); border-radius: calc(var(--r) * .7); color: var(--muted); font-weight: 500; }
.k .go:enabled, .k .go[data-t] { border-color: var(--accent); background: var(--accent); color: var(--accent-ink); cursor: pointer; } .k .go[data-t=va] { cursor: progress; }
.go:enabled .h, .go[data-t] .h { border: 0; background: var(--accent-ink); color: var(--accent); font-weight: 700; } .go:enabled .h { animation: tombe 340ms cubic-bezier(.4, 0, .4, 1.5); } .go:enabled:active { transform: scale(.98); }
.go[data-t=va] .h { background: linear-gradient(color-mix(in srgb, var(--accent) 26%, var(--accent-ink)) 0 0) no-repeat 0 / 100% 100% var(--accent-ink); animation: plein 1600ms linear; }
@keyframes tombe { from { transform: translateY(-46px); } } @keyframes plein { from { background-size: 0 100%; } }${LU}${CALME('.k')}`,
          js(root) {
            const j = [...root.querySelectorAll('.j button')], b = root.querySelector('.go'), m = b.querySelector('.m'), h = b.querySelector('.h'), s = root.querySelector('.lu');
            let timer;
            j.forEach((x) => x.addEventListener('click', () => {
              if (b.dataset.t === 'va') return;
              const on = x.getAttribute('aria-pressed') !== 'true';
              j.forEach((y) => y.setAttribute('aria-pressed', y === x && on));
              delete b.dataset.t;
              b.disabled = true;
              h.textContent = on ? x.textContent.toLowerCase() : 'quel jour ?';
              m.textContent = 'Ajouter à';
              void h.offsetWidth;
              b.disabled = !on;
            }));
            b.addEventListener('click', () => {
              b.disabled = true;
              b.dataset.t = 'va';
              m.textContent = 'J’ajoute à';
              s.textContent = 'Ajout en cours';
              timer = setTimeout(() => { b.dataset.t = 'ok'; m.textContent = 'Ajouté à'; s.textContent = `Ajouté à ${h.textContent}`; }, 1600);
            });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'raconte', name: 'Raconte ce qu’il fait', idea: 'Le texte change à chaque étape, dans le bouton. L’attente paraît plus courte et on sait où ça en est.',
          html: `<div class="k"><label>Jour<select><option value="">À choisir</option><option>Mardi</option><option>Jeudi</option></select></label><button class="go" disabled><span>Ajouter</span></button><p>Imprimer <s></s> bientôt</p></div><span class="lu" role="status"></span>`,
          css: `
.k { width: 270px; } .k label { display: flex; justify-content: space-between; align-items: center; font-weight: 600; } .k select { min-height: 44px; min-width: 130px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); } .go { position: relative; display: block; width: 100%; height: 56px; margin: 12px 0 8px; padding: 0; border: 0; border-block: 2px solid var(--ink); background: none; font-size: 18px; font-weight: 700; text-align: left; overflow: hidden; cursor: pointer; } .go:disabled { cursor: not-allowed; } .go:disabled:not([data-t]) { border-style: dotted; color: var(--muted); font-weight: 500; } .go:enabled:hover { background: color-mix(in srgb, var(--accent) 24%, transparent); } .go:enabled:active { background: var(--ink); color: var(--surface); } .go span { position: absolute; inset: 0 6px; line-height: 52px; }
.k p { display: flex; align-items: center; gap: 10px; margin: 0; min-height: 44px; font-size: 15px; color: var(--muted); } .k s { flex: 1; border-top: 2px dotted var(--line); }${LU}`,
          js(root) {
            const c = root.querySelector('select'), b = root.querySelector('.go'), s = root.querySelector('.lu'), timers = [], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const say = (t) => { const old = b.lastElementChild, now = document.createElement('span'); now.textContent = t; b.replaceChildren(now); if (calm) return; b.prepend(old); const o = { duration: 300, easing: 'cubic-bezier(.6, 0, .2, 1)' }; old.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], o).onfinish = () => old.remove(); now.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], o); };
            c.addEventListener('change', () => { b.disabled = !c.value; say(c.value ? `Ajouter à ${c.value.toLowerCase()}` : 'Ajouter'); });
            b.addEventListener('click', () => {
              const d = c.value.toLowerCase();
              b.disabled = c.disabled = true; b.dataset.t = '';
              ['Je vérifie le stock…', 'Il manque 9 articles…', 'Je les mets aux fournitures…', `C’est prêt pour ${d}`].forEach((t, i, a) => timers.push(setTimeout(() => { say(t); s.textContent = t; if (i === a.length - 1) { delete b.dataset.t; c.disabled = false; c.value = ''; } }, i * 850)));
            });
            return () => timers.forEach(clearTimeout);
          },
        },
      ],
    },
  ],
};
