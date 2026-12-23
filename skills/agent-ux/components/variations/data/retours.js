// The CSS helpers below are pasted into each variant, so the exported code stands alone.
const calme = (s) => `
@media (prefers-reduced-motion: reduce) { ${s}, ${s}::before, ${s}::after, ${s} *, ${s} *::before, ${s} *::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; transition-delay: 0ms !important; } }`;
const SR = `
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`;

const message = {
  id: 'message', name: 'Message', size: 'm',
  spec: 'Message neutre, de succès ou d’erreur, dans un encadré à la couleur de son rôle.',
  trigger: 'regarde l’arrivée, puis utilise les boutons des messages',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Trois encadrés, un par rôle.',
      html: `<div class="l"><p class="ok" role="status">9 articles ajoutés aux achats.</p><p class="non" role="alert">La photo n’a pas pu être lue.</p><p>La semaine prochaine est encore vide.</p></div>`,
      css: `
.l { display: grid; gap: 10px; width: 100%; }
p { margin: 0; padding: 11px 14px; border: 1.5px solid var(--line); border-radius: var(--r); }
.ok { border-color: var(--ok); }
.non { border-color: var(--alert); color: var(--alert); }`,
    },
    {
      id: 'verdict', name: 'Verdict d’abord', idea: 'Un seul mot en très grand dit le résultat ; le détail se lit après, si on veut.',
      html: `<div class="l"><p class="ok" role="status"><b>Ajouté.</b> 9 articles aux achats</p><p class="non" role="alert"><b>Raté.</b> La photo est trop sombre</p><p><b>Vide.</b> Rien de prévu la semaine prochaine</p></div>`,
      css: `
.l { display: grid; gap: 14px; width: 100%; }
p { margin: 0; overflow: hidden; }
b { display: block; font-size: 38px; line-height: 1.05; letter-spacing: -.035em; animation: leve 420ms var(--ease) backwards; }
p:nth-child(2) b { animation-delay: 110ms; }
p:nth-child(3) b { animation-delay: 220ms; }
.ok b { color: var(--ok); }
.non b { color: var(--alert); }
@keyframes leve { from { transform: translateY(105%); clip-path: inset(0 0 105% 0); } to { transform: none; clip-path: inset(-20% 0 0 0); } }${calme('.l')}`,
    },
    {
      id: 'point', name: 'Point qui parle', idea: 'Un point s’ouvre, dit sa phrase, puis se referme ; on le touche pour la relire.',
      html: `<div class="l"><button class="ok" aria-expanded="true"><i aria-hidden="true"></i><span><em role="status">9 articles ajoutés</em></span></button><button class="non" aria-expanded="true"><i aria-hidden="true"></i><span><em role="alert">Photo illisible</em></span></button><button aria-expanded="true"><i aria-hidden="true"></i><span><em>Semaine encore vide</em></span></button></div>`,
      css: `
.l { display: grid; justify-items: start; gap: 8px; width: 100%; }
button { display: flex; align-items: center; min-width: 44px; height: 44px; padding: 0; border: 0; border-radius: 22px; background: var(--ink); color: var(--surface); font-weight: 600; cursor: pointer; }
.ok { background: var(--ok); }
.non { background: var(--alert); color: var(--alert-ink); }
i { flex: none; width: 44px; height: 44px; display: grid; place-items: center; }
i::before { content: ""; width: 12px; height: 12px; border-radius: 50%; background: currentColor; transition: scale 300ms cubic-bezier(.3, 2, .5, 1); }
span { display: grid; grid-template-columns: 0fr; transition: grid-template-columns 420ms var(--ease); }
em { overflow: hidden; white-space: nowrap; font-style: normal; }
[aria-expanded=true] span { grid-template-columns: 1fr; }
[aria-expanded=true] em { padding-right: 20px; }
[aria-expanded=true] i::before { scale: .6; }
.l[data-pret] button { animation: none; }
button { animation: point 300ms cubic-bezier(.3, 1.8, .5, 1) backwards; }
button:nth-child(2) { animation-delay: 90ms; }
button:nth-child(3) { animation-delay: 180ms; }
@keyframes point { from { scale: 0; } }${calme('.l')}`,
      js(root) {
        const bs = [...root.querySelectorAll('button')], ts = [];
        const ouvre = (b, y) => b.setAttribute('aria-expanded', y);
        bs.forEach((b, i) => {
          ouvre(b, false);
          ts.push(setTimeout(() => ouvre(b, true), 380 + i * 160), setTimeout(() => { if (!b.matches(':hover, :focus-visible')) ouvre(b, false); }, 7000 + i * 160));
          b.addEventListener('click', () => ouvre(b, b.getAttribute('aria-expanded') !== 'true'));
        });
        return () => ts.forEach(clearTimeout);
      },
    },
    {
      id: 'ticket', name: 'Ticket', idea: 'Les messages sortent d’une fente comme un ticket de caisse, ligne après ligne, et restent dans l’ordre.',
      html: `<div class="l"><i class="f" aria-hidden="true"></i><div class="g"><ol><li class="ok"><span>Achats</span><b>9 ajoutés</b></li><li class="non"><span>Photo</span><b>illisible</b></li><li><span>Semaine 53</span><b>vide</b></li></ol></div></div>`,
      css: `
.l { width: 280px; max-width: 100%; }
.f { display: block; height: 12px; border-radius: 6px; background: var(--ink); }
.g { margin: -6px 14px 0; padding-top: 0; overflow: hidden; }
ol { margin: 0; padding: 18px 16px 24px; list-style: none; background: var(--sunken); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), 95% 100%, 90% calc(100% - 8px), 85% 100%, 80% calc(100% - 8px), 75% 100%, 70% calc(100% - 8px), 65% 100%, 60% calc(100% - 8px), 55% 100%, 50% calc(100% - 8px), 45% 100%, 40% calc(100% - 8px), 35% 100%, 30% calc(100% - 8px), 25% 100%, 20% calc(100% - 8px), 15% 100%, 10% calc(100% - 8px), 5% 100%, 0 calc(100% - 8px)); animation: imprime 1100ms steps(9) backwards; }
li { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; font-variant-numeric: tabular-nums; }
li + li { border-top: 1.5px dashed var(--line); }
.ok b::before { content: "✓ "; color: var(--ok); }
.non b { color: var(--alert); }
.non b::before { content: "✕ "; }
@keyframes imprime { from { transform: translateY(-100%); } }${calme('.l')}`,
    },
    {
      id: 'pile', name: 'Pile', idea: 'Le plus récent devant, les autres dépassent derrière : on touche pour étaler, on ferme un par un.',
      html: `<div class="l"><div class="m non" role="alert"><b>La photo n’a pas pu être lue</b><button class="x" aria-label="Fermer">✕</button></div><div class="m ok" role="status"><b>9 articles ajoutés</b><button class="x" aria-label="Fermer">✕</button></div><div class="m"><b>La semaine prochaine est vide</b><button class="x" aria-label="Fermer">✕</button></div></div><button class="e" aria-expanded="false">Tout voir</button>`,
      css: `
.l { position: relative; width: 100%; height: 186px; clip-path: inset(-20px -400px -2px); }
.m { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 6px 0 16px; border: 1.5px solid var(--ink); border-radius: calc(var(--r) * 2); background: var(--surface); transform-origin: 50% 100%; transform: translateY(calc(var(--k) * -11px)) scale(calc(1 - var(--k) * .055)); transition: transform 380ms var(--ease), opacity 200ms; animation: pose 420ms var(--ease) backwards; }
.l[data-etale] .m { transform: translateY(calc(var(--k) * -64px)); }
.m[data-part] { opacity: 0; transform: translateX(60%) !important; }
.m b::before { content: "– "; }
.ok b::before { content: "✓ "; color: var(--ok); }
.non b::before { content: "! "; color: var(--alert); }
.x { width: 44px; height: 44px; border: 0; background: none; cursor: pointer; }
.l:not([data-etale]) .m:not([data-un]) :is(b, .x) { visibility: hidden; }
.e { min-height: 44px; margin-top: 6px; padding: 0 12px; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
@keyframes pose { from { transform: translateY(70px); opacity: 0; } }${calme('.l')}`,
      js(root) {
        const l = root.querySelector('.l'), e = root.querySelector('.e'), ts = [];
        const range = () => {
          const m = [...l.querySelectorAll('.m:not([data-part])')];
          m.forEach((x, i) => { x.style.setProperty('--k', i); x.style.zIndex = 5 - i; x.toggleAttribute('data-un', i === 0); });
          e.textContent = !m.length ? 'Aucun message' : l.hasAttribute('data-etale') ? 'Replier' : m.length > 1 ? `Tout voir (${m.length})` : '1 message';
          e.disabled = m.length < 2;
        };
        l.querySelectorAll('.m').forEach((x, i) => { x.style.animationDelay = `${(2 - i) * 180}ms`; });
        e.addEventListener('click', () => { const y = l.toggleAttribute('data-etale'); e.setAttribute('aria-expanded', y); range(); });
        l.querySelectorAll('.x').forEach((x) => x.addEventListener('click', () => { const m = x.parentNode; m.dataset.part = ''; ts.push(setTimeout(() => m.remove(), 260)); range(); (l.querySelector('.m:not([data-part]) .x') || e).focus({ focusVisible: false }); }));
        range();
        return () => ts.forEach(clearTimeout);
      },
    },
    {
      id: 'surplace', name: 'Là où on a appuyé', idea: 'La réponse prend la place du bouton pressé : les yeux n’ont pas à la chercher ailleurs.',
      html: `<div class="l"><button data-c="ok"><span>Ajouter aux achats</span><b role="status"></b></button><button data-c="non"><span>Lire la photo</span><b role="status"></b></button><button data-c="neutre"><span>Copier le lien</span><b role="status"></b></button></div>`,
      css: `
.l { display: grid; gap: 10px; width: 100%; max-width: 300px; }
button { position: relative; display: grid; height: 50px; padding: 0; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; overflow: hidden; perspective: 400px; cursor: pointer; }
span, b { grid-area: 1 / 1; display: grid; place-items: center; transition: transform 320ms var(--ease), opacity 160ms; }
b { background: var(--ink); color: var(--surface); transform: translateY(100%); }
[data-c=ok] b { background: var(--ok); }
[data-c=non] b { background: var(--alert); color: var(--alert-ink); }
[data-dit] span { transform: translateY(-100%); }
[data-dit] b { transform: none; }
[data-c=non][data-dit] { animation: non 360ms 200ms; }
@keyframes non { 25% { translate: -7px; } 50% { translate: 6px; } 75% { translate: -3px; } }${calme('.l')}`,
      js(root) {
        const M = { ok: '✓ 9 articles ajoutés', non: 'Trop sombre, reprends-la', neutre: 'Déjà copié' }, ts = new Map();
        root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
          clearTimeout(ts.get(b));
          b.dataset.dit = ''; b.querySelector('b').textContent = M[b.dataset.c];
          ts.set(b, setTimeout(() => { delete b.dataset.dit; }, 2600));
        }));
        return () => ts.forEach((t) => clearTimeout(t));
      },
    },
    {
      id: 'plein', name: 'Bandeau dessiné', idea: 'Pleine couleur, et un signe qui se dessine : le résultat se voit sans lire, même de loin.',
      html: `<div class="l"><p class="ok" role="status"><svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M7 21l9 9L34 10"/></svg>9 articles ajoutés</p><p class="non" role="alert"><svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M9 9l22 22"/><path pathLength="1" d="M31 9L9 31"/></svg>Photo illisible</p><p><svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M7 20h26"/></svg>Semaine encore vide</p></div>`,
      css: `
.l { display: grid; gap: 6px; width: 100%; }
p { display: flex; align-items: center; gap: 14px; margin: 0; min-height: 62px; padding: 0 18px; background: var(--ink); color: var(--surface); font-size: 18px; font-weight: 700; animation: ouvre 340ms var(--ease) backwards; }
.ok { background: var(--ok); }
.non { background: var(--alert); color: var(--alert-ink); }
p:nth-child(2) { animation-delay: 90ms; }
p:nth-child(3) { animation-delay: 180ms; }
svg { flex: none; width: 32px; fill: none; stroke: currentColor; stroke-width: 6; }
path { stroke-dasharray: 1; animation: trace 320ms 260ms ease-out backwards; }
path + path { animation-delay: 480ms; }
@keyframes ouvre { from { clip-path: inset(50% 0); } to { clip-path: inset(0); } }
@keyframes trace { from { stroke-dashoffset: 1; } }${calme('.l')}`,
    },
    {
      id: 'suite', name: 'Avec la suite', idea: 'Chaque message porte le geste d’après : voir, réessayer ou préparer. Plus de cul-de-sac.',
      html: `<div class="l"><div class="m ok"><span role="status">9 articles ajoutés</span><button data-v="Liste ouverte">Voir</button></div><div class="m non"><span role="status">Photo illisible</span><button data-r>Réessayer</button></div><div class="m"><span role="status">Semaine 53 vide</span><button data-v="Brouillon lancé">Préparer</button></div></div>`,
      css: `
.l { width: 100%; }
.m { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 58px; border-bottom: 1px solid var(--line); animation: glisse 360ms var(--ease) backwards; }
.m:nth-child(2) { animation-delay: 70ms; }
.m:nth-child(3) { animation-delay: 140ms; }
span { display: flex; align-items: center; gap: 12px; }
span::before { content: ""; flex: none; width: 12px; height: 12px; background: var(--muted); }
.ok span::before { background: var(--ok); border-radius: 50%; }
.non span::before { background: var(--alert); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
button { min-height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--ink); color: var(--surface); font-weight: 600; cursor: pointer; transition: background-color 160ms; }
button:disabled { background: var(--sunken); color: var(--ink); cursor: default; }
.m[data-travail]::after { content: ""; position: absolute; left: 0; bottom: -2px; width: 34%; height: 3px; background: var(--ink); animation: cherche 700ms ease-in-out infinite alternate; }
@keyframes glisse { from { transform: translateX(-26px); opacity: 0; } }
@keyframes cherche { to { left: 66%; } }${calme('.l')}`,
      js(root) {
        let timer;
        root.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { b.parentNode.querySelector('span').textContent = b.dataset.v; b.disabled = true; b.textContent = '✓'; }));
        const r = root.querySelector('[data-r]'), m = r.parentNode, s = m.querySelector('span');
        r.addEventListener('click', () => {
          m.dataset.travail = ''; r.disabled = true; s.textContent = 'Nouvelle lecture…';
          timer = setTimeout(() => { delete m.dataset.travail; m.className = 'm ok'; s.textContent = '6 articles lus'; r.textContent = '✓'; }, 1500);
        });
        return () => clearTimeout(timer);
      },
    },
  ],
};

const avertissement = {
  id: 'avertissement', name: 'Avertissement', size: 'm',
  spec: 'Encadré d’avertissement, avec une barre latérale de 3 à 4 px à la couleur d’attention.',
  trigger: 'regarde l’arrivée, puis touche ce qui se touche',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un encadré avec sa barre.',
      html: `<div class="w" role="note"><b>Contient des noix</b><p>Léa y est allergique.</p></div>`,
      css: `
.w { width: 100%; padding: 12px 16px; border: 1.5px solid var(--line); border-left: 4px solid var(--warn); border-radius: var(--r); }
p { margin: 2px 0 0; }`,
    },
    {
      id: 'pendu', name: 'Étiquette pendue', idea: 'Une étiquette accrochée à la recette, qui se balance à l’arrivée : on la remarque sans rouge ni cri.',
      html: `<div class="w" role="note"><div class="e"><b>Noix</b><p>Pas pour Léa</p></div></div>`,
      css: `
.w { width: 100%; border-top: 3px solid var(--ink); display: grid; justify-items: center; }
.e { position: relative; margin-top: 34px; padding: 34px 26px 16px; text-align: center; background: var(--warn); color: var(--surface); clip-path: polygon(26% 0, 74% 0, 100% 24%, 100% 100%, 0 100%, 0 24%); }
.w { position: relative; }
.w::before { content: ""; position: absolute; top: 0; height: 52px; border-left: 2.5px solid var(--ink); z-index: 1; }
.e::before { content: ""; position: absolute; left: 50%; top: 10px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: var(--surface); }
.e b { font-size: 34px; line-height: 1; letter-spacing: -.02em; }
.e p { margin: 4px 0 0; font-weight: 600; }
.w > .e, .w::before { transform-origin: 50% -34px; animation: balance 2.2s ease-out; }
.w::before { transform-origin: 50% 0; }
@keyframes balance { 0% { rotate: 13deg; } 22% { rotate: -9deg; } 44% { rotate: 6deg; } 64% { rotate: -3.5deg; } 82% { rotate: 1.5deg; } }${calme('.w')}`,
    },
    {
      id: 'ruban', name: 'Ruban de chantier', idea: 'Une bande rayée se déroule en travers : réservée à ce qui doit vraiment arrêter.',
      html: `<div class="w" role="note"><i aria-hidden="true"></i><div><b>Stop : contient des noix</b><p>Léa mange avec vous samedi.</p></div><i aria-hidden="true"></i></div>`,
      css: `
.w { width: 100%; }
i { display: block; height: 18px; background: repeating-linear-gradient(-45deg, var(--ink) 0 14px, var(--warn) 14px 28px); animation: deroule 620ms cubic-bezier(.6, 0, .2, 1) backwards; }
i:last-child { animation-direction: normal; transform-origin: 100% 0; animation-delay: 140ms; }
i:first-child { transform-origin: 0 0; }
.w > div { padding: 16px 4px; animation: parait 300ms 420ms backwards; }
.w b { font-size: 21px; letter-spacing: -.01em; }
.w > div { width: 100%; }
p { margin: 2px 0 0; }
@keyframes deroule { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes parait { from { opacity: 0; } }${calme('.w')}`,
    },
    {
      id: 'dansletexte', name: 'Dans la recette', idea: 'Le mot à risque est surligné là où on le lit ; on le touche pour savoir pourquoi.',
      html: `<div class="w"><p>Ajouter 60 g de <button aria-expanded="false" aria-controls="av3">noix</button> concassées et une pincée de sel.</p><div class="d" id="av3" inert><div><span role="note">Léa y est allergique. Les graines de courge vont aussi.</span></div></div></div>`,
      css: `
.w { width: 100%; font-size: 20px; line-height: 1.6; }
p { margin: 0; }
button { min-height: 44px; padding: 0 6px; margin: -8px 0; border: 0; font-weight: 700; cursor: pointer; background: linear-gradient(color-mix(in srgb, var(--warn) 38%, transparent), color-mix(in srgb, var(--warn) 38%, transparent)) 0 50% / 100% 30px no-repeat; text-decoration: underline 3px var(--warn); text-underline-offset: 5px; animation: feutre 520ms 300ms var(--ease) backwards; }
.d { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms var(--ease); }
.d > div { overflow: hidden; }
.w[data-ouvert] .d { grid-template-rows: 1fr; }
.d span { display: block; margin-top: 10px; padding: 10px 0 2px; border-top: 3px solid var(--warn); font-size: 16px; line-height: 1.45; }
@keyframes feutre { from { background-size: 0 30px; } }${calme('.w')}`,
      js(root) {
        const w = root.querySelector('.w'), b = root.querySelector('button'), d = root.querySelector('.d');
        b.addEventListener('click', () => { const y = w.toggleAttribute('data-ouvert'); b.setAttribute('aria-expanded', y); d.inert = !y; });
      },
    },
    {
      id: 'vu', name: 'À lever', idea: 'Le bouton reste fermé tant qu’on n’a pas dit « J’ai vu » : impossible de passer à côté.',
      html: `<div class="w"><label><input type="checkbox"><span class="c" aria-hidden="true"></span><span><b>Il y a des noix dedans</b><small>J’ai vu, Léa aura autre chose</small></span></label><button disabled>Commencer</button></div>`,
      css: `
.w { width: 100%; border: 2px solid var(--warn); border-radius: calc(var(--r) * 2); overflow: hidden; transition: border-color 240ms; }
label { position: relative; display: flex; align-items: center; gap: 14px; min-height: 76px; padding: 10px 16px; cursor: pointer; }
input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.c { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border: 2.5px solid var(--warn); border-radius: 50%; }
.c::before { content: "!"; font-weight: 800; color: var(--warn); }
input:checked + .c { border-color: var(--ok); background: var(--ok); }
input:checked + .c::before { content: "✓"; color: var(--surface); }
label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -4px; }
small { display: block; font-size: 15px; color: var(--muted); }
button { position: relative; width: 100%; height: 54px; border: 0; background: var(--accent); color: var(--accent-ink); font-weight: 700; cursor: pointer; }
button::before { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(-45deg, var(--sunken) 0 10px, var(--line) 10px 20px); transition: transform 420ms cubic-bezier(.6, 0, .2, 1); }
button:disabled { cursor: not-allowed; color: transparent; }
button:disabled::after { content: "Coche d’abord"; position: absolute; inset: 0; display: grid; place-items: center; color: var(--ink); }
button:enabled::before { transform: translateX(101%); }
.w:has(:checked) { border-color: var(--line); }${calme('.w')}`,
      js(root) {
        const c = root.querySelector('input'), b = root.querySelector('button');
        c.addEventListener('change', () => { b.disabled = !c.checked; b.textContent = 'Commencer'; });
        b.addEventListener('click', () => { b.textContent = '✓ C’est parti'; });
      },
    },
    {
      id: 'echange', name: 'Avec la solution', idea: 'L’avertissement propose tout de suite le remplacement ; un toucher et le problème disparaît.',
      html: `<div class="w"><p role="status">Léa ne peut pas en manger</p><div class="s"><b class="a">60 g de noix</b><b class="b">60 g de graines de courge</b></div><button aria-pressed="false">Remplacer</button></div>`,
      css: `
.w { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 4px 16px; width: 100%; padding: 16px 18px; background: var(--sunken); border-radius: calc(var(--r) * 2); }
p { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; margin: 0; font-size: 15px; color: var(--warn); font-weight: 600; transition: color 200ms; }
.s { display: grid; height: 52px; overflow: hidden; perspective: 500px; }
.s b { grid-area: 1 / 1; align-self: center; font-size: 19px; line-height: 1.2; transition: transform 380ms var(--ease), opacity 200ms; }
.b { transform: rotateX(-90deg); transform-origin: 50% 0; opacity: 0; }
.w[data-ok] .a { transform: translateY(-46px); opacity: 0; }
.w[data-ok] .b { transform: none; opacity: 1; }
.w[data-ok] p { color: var(--ok); }
button { min-height: 48px; padding: 0 18px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); font-weight: 700; cursor: pointer; }
button:active { transform: scale(.96); }${calme('.w')}`,
      js(root) {
        const w = root.querySelector('.w'), b = root.querySelector('button'), p = root.querySelector('p');
        b.addEventListener('click', () => { const y = w.toggleAttribute('data-ok'); b.setAttribute('aria-pressed', y); b.textContent = y ? 'Remettre' : 'Remplacer'; p.textContent = y ? 'Tout le monde peut en manger' : 'Léa ne peut pas en manger'; });
      },
    },
    {
      id: 'crans', name: 'Trois crans', idea: 'Dit à quel point c’est grave : à surveiller, à éviter ou interdit. Les crans se lèvent un à un.',
      html: `<div class="w" role="note"><div class="n" aria-hidden="true"><i></i><i></i><i></i></div><div><b>À éviter pour Léa</b><p>Traces de noix possibles, niveau 2 sur 3</p></div></div>`,
      css: `
.w { display: flex; align-items: center; gap: 20px; width: 100%; }
.n { display: flex; align-items: end; gap: 5px; height: 58px; }
i { width: 14px; background: var(--line); transform-origin: 50% 100%; }
i:nth-child(1) { height: 22px; } i:nth-child(2) { height: 40px; } i:nth-child(3) { height: 58px; }
i:nth-child(-n + 2) { background: var(--warn); animation: leve 260ms cubic-bezier(.3, 1.9, .5, 1) backwards; }
i:nth-child(2) { animation-delay: 240ms !important; }
b { font-size: 21px; letter-spacing: -.01em; }
p { margin: 1px 0 0; color: var(--muted); }
@keyframes leve { from { transform: scaleY(0); } }
@media (prefers-reduced-motion: reduce) { i { animation: none !important; } }`,
    },
    {
      id: 'trace', name: 'Triangle tracé', idea: 'Le triangle se dessine d’un trait, puis le point tombe : sobre, reconnu partout.',
      html: `<div class="w" role="note"><svg viewBox="0 0 64 58" aria-hidden="true"><path pathLength="1" d="M32 5L60 53H4Z"/><path class="t" d="M32 21v15"/><circle cx="32" cy="44" r="3.2"/></svg><p><b>Contient des noix.</b> Léa y est allergique, prévois une autre assiette.</p></div>`,
      css: `
.w { display: grid; justify-items: center; gap: 12px; width: 100%; text-align: center; }
svg { width: 76px; fill: none; stroke: var(--warn); stroke-width: 5; stroke-linejoin: round; stroke-linecap: round; overflow: visible; }
path:first-child { stroke-dasharray: 1; animation: trace 620ms cubic-bezier(.6, 0, .3, 1) backwards; }
.t { stroke: var(--ink); animation: tombe 240ms 560ms cubic-bezier(.5, 0, .9, .6) backwards; }
circle { fill: var(--ink); stroke: none; animation: tombe 300ms 700ms cubic-bezier(.3, 1.8, .6, 1) backwards; }
p { max-width: 32ch; margin: 0; }
@keyframes trace { from { stroke-dashoffset: 1; } }
@keyframes tombe { from { transform: translateY(-26px); opacity: 0; } }${calme('.w')}`,
    },
  ],
};

const resume = {
  id: 'resume', name: 'Résumé chiffré', size: 'm',
  spec: 'Encadré avec un grand chiffre et un verdict, sous un filet épais.',
  trigger: 'regarde l’arrivée ; survole les jours ou déplace le curseur',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un grand chiffre, un verdict.',
      html: `<div class="b"><span>Courses de la semaine</span><b>64 €</b><p>Dans le budget de 80 €</p></div>`,
      css: `
.b { width: 100%; padding: 14px 18px; border: 1.5px solid var(--line); border-top: 4px solid var(--ink); border-radius: var(--r); }
span { font-size: 14px; color: var(--muted); }
b { display: block; font-size: 44px; line-height: 1.1; letter-spacing: -.02em; }
p { margin: 4px 0 0; font-weight: 600; color: var(--ok); }`,
    },
    {
      id: 'compteur', name: 'Compteur', idea: 'Les chiffres roulent jusqu’au total et le verdict tombe quand ils s’arrêtent.',
      html: `<div class="b"><div class="n" role="img" aria-label="64 euros"><i style="--v:6">0 1 2 3 4 5 6 7 8 9</i><i style="--v:4">0 1 2 3 4 5 6 7 8 9</i><em>€</em></div><p>Dans le budget</p></div>`,
      css: `
.b { width: 100%; text-align: center; }
.n { display: flex; justify-content: center; height: 104px; overflow: hidden; font-size: 104px; line-height: 104px; font-weight: 800; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
i { width: .62em; font-style: normal; word-spacing: 1em; overflow-wrap: anywhere; transform: translateY(calc(var(--v) * -104px)); animation: roule 1300ms cubic-bezier(.15, .9, .25, 1) backwards; }
i:nth-child(2) { animation-duration: 1700ms; }
em { font-style: normal; font-size: 50px; margin-left: 12px; }
p { display: inline-block; margin: 12px 0 0; padding: 5px 16px; background: var(--ok); color: var(--surface); font-weight: 700; animation: tombe 260ms 1500ms cubic-bezier(.3, 1.7, .5, 1) backwards; }
@keyframes roule { from { transform: translateY(0); } }
@keyframes tombe { from { transform: translateY(-22px); opacity: 0; } }${calme('.b')}`,
    },
    {
      id: 'echelle', name: 'Sur l’échelle', idea: 'Le chiffre se place lui-même sur la règle du budget : on voit la marge qui reste.',
      html: `<div class="b" role="img" aria-label="64 euros dépensés sur 80, il reste 16 euros"><div class="m"><b>64 €</b></div><div class="r"><i></i></div><div class="t"><span>0</span><span>Il reste <strong>16 €</strong></span><span>80 €</span></div></div>`,
      css: `
.b { width: 100%; }
.m { width: 80%; text-align: right; animation: avance 1000ms var(--ease) backwards; }
.m b { display: inline-block; padding-right: 8px; font-size: 40px; line-height: 1.2; letter-spacing: -.03em; border-right: 4px solid var(--ink); }
.r { height: 22px; background: repeating-linear-gradient(-45deg, transparent 0 5px, var(--line) 5px 7px); border: 2px solid var(--ink); }
.r i { display: block; width: 80%; height: 100%; background: var(--ok); animation: avance 1000ms var(--ease) backwards; }
.t { display: flex; justify-content: space-between; margin-top: 6px; font-size: 15px; font-variant-numeric: tabular-nums; }
.t span:nth-child(2) { margin-left: auto; margin-right: 18px; }
@keyframes avance { from { width: 26%; } }${calme('.b')}`,
    },
    {
      id: 'phrase', name: 'En une phrase', idea: 'Le verdict s’écrit comme on le dirait à table, avec les chiffres en gros dans la phrase.',
      html: `<p class="b"><span>Cette semaine</span> <span>coûte <b>64 €</b>,</span> <span>soit <b>16 €</b></span> <span>de moins que prévu.</span></p>`,
      css: `
.b { width: 100%; margin: 0; font-size: 25px; line-height: 1.4; letter-spacing: -.015em; color: var(--muted); }
.b span { display: inline-block; animation: vient 420ms var(--ease) backwards; }
.b span:nth-child(2) { animation-delay: 130ms; }
.b span:nth-child(3) { animation-delay: 260ms; }
.b span:nth-child(4) { animation-delay: 390ms; }
b { font-size: 46px; line-height: 1.1; color: var(--ink); letter-spacing: -.04em; }
.b span:nth-child(3) b { text-decoration: underline 5px var(--ok); text-underline-offset: 6px; }
@keyframes vient { from { opacity: 0; transform: translateX(-10px); } }${calme('.b')}`,
    },
    {
      id: 'jours', name: 'Jour par jour', idea: 'Sept barres expliquent le total ; toucher un jour affiche son prix à la place du total.',
      html: `<div class="b"><div class="h"><b aria-live="polite"></b><span></span></div><div class="g" role="group" aria-label="Dépense par jour"></div></div>`,
      css: `
.b { width: 100%; }
.h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.h b { font-size: 40px; line-height: 1.1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.h span { font-weight: 600; }
.g { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; height: 124px; margin-top: 10px; }
.g button { display: flex; flex-direction: column; justify-content: end; gap: 5px; padding: 0; border: 0; background: none; font-size: 14px; cursor: pointer; }
.g i { height: calc(var(--p) * 92px); min-height: 3px; background: var(--ink); transform-origin: 50% 100%; animation: pousse 420ms var(--ease) backwards; animation-delay: calc(var(--k) * 45ms); transition: background-color 140ms; }
.g button:is(:hover, :focus-visible, [aria-pressed=true]) i { background: var(--accent); }
@keyframes pousse { from { transform: scaleY(0); } }${calme('.b')}`,
      js(root) {
        const J = [['L', 'lundi', 7], ['M', 'mardi', 5], ['M', 'mercredi', 11], ['J', 'jeudi', 4], ['V', 'vendredi', 9], ['S', 'samedi', 18], ['D', 'dimanche', 10]];
        const g = root.querySelector('.g'), b = root.querySelector('.h b'), s = root.querySelector('.h span');
        let garde = -1;
        const dit = (i) => { b.textContent = i < 0 ? '64 €' : `${J[i][2]} €`; s.textContent = i < 0 ? 'Dans le budget' : J[i][1]; };
        J.forEach(([l, nom, v], i) => {
          const x = document.createElement('button'), barre = document.createElement('i');
          barre.style.setProperty('--p', v / 18); barre.style.setProperty('--k', i);
          x.append(barre, l); x.setAttribute('aria-label', `${nom}, ${v} euros`); x.setAttribute('aria-pressed', 'false');
          x.addEventListener('pointerenter', () => dit(i));
          x.addEventListener('focus', () => dit(i));
          x.addEventListener('blur', () => dit(garde));
          x.addEventListener('click', () => { garde = garde === i ? -1 : i; [...g.children].forEach((y, k) => y.setAttribute('aria-pressed', k === garde)); dit(garde); });
          g.append(x);
        });
        g.addEventListener('pointerleave', () => dit(garde));
        dit(-1);
      },
    },
    {
      id: 'addition', name: 'L’addition', idea: 'On voit d’où vient le total : chaque ligne s’ajoute, le total grimpe, puis le trait le souligne.',
      html: `<div class="b"><dl><div><dt>Légumes</dt><dd>18 €</dd></div><div><dt>Frais</dt><dd>24 €</dd></div><div><dt>Épicerie</dt><dd>22 €</dd></div></dl><div class="t"><span>Total</span><b aria-label="64 euros">64 €</b></div><p>16 € sous le budget</p></div>`,
      css: `
.b { width: 100%; max-width: 300px; font-variant-numeric: tabular-nums; }
dl { margin: 0; }
dl div, .t { display: flex; justify-content: space-between; align-items: baseline; padding: 4px 0; }
dd { margin: 0; }
dl div { animation: ligne 260ms var(--ease) backwards; }
dl div:nth-child(2) { animation-delay: 280ms; }
dl div:nth-child(3) { animation-delay: 560ms; }
.t { position: relative; margin-top: 6px; padding-top: 8px; font-size: 18px; font-weight: 600; }
.t::before { content: ""; position: absolute; inset: 0 0 auto; height: 4px; background: var(--ink); transform-origin: 100% 0; animation: trait 320ms 900ms var(--ease) backwards; }
.t b { font-size: 36px; letter-spacing: -.02em; }
p { margin: 0; text-align: right; font-weight: 600; color: var(--ok); animation: ligne 260ms 1100ms var(--ease) backwards; }
@keyframes ligne { from { opacity: 0; transform: translateY(-8px); } }
@keyframes trait { from { transform: scaleX(0); } }${calme('.b')}`,
      js(root) {
        const b = root.querySelector('.t b');
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        b.textContent = '0 €';
        const ts = [[120, 18], [400, 42], [680, 64]].map(([d, v]) => setTimeout(() => { b.textContent = `${v} €`; b.animate([{ transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.3, 1.8, .5, 1)' }); }, d));
        return () => ts.forEach(clearTimeout);
      },
    },
    {
      id: 'cadran', name: 'Cadran', idea: 'Une aiguille dépasse un peu, revient et se pose dans la zone verte : le verdict est une position.',
      html: `<div class="b" role="img" aria-label="64 euros, dans le budget de 80 euros"><svg viewBox="0 0 220 122" aria-hidden="true"><path class="f" d="M20 110A90 90 0 0 1 200 110"/><path class="o" pathLength="100" d="M20 110A90 90 0 0 1 200 110"/><path class="r" pathLength="100" d="M20 110A90 90 0 0 1 200 110"/><g class="a"><path d="M110 110V36"/><circle cx="110" cy="110" r="9"/></g></svg><p><b>64 €</b><span>dans le budget</span></p></div>`,
      css: `
.b { display: grid; justify-items: center; width: 100%; }
svg { width: 230px; max-width: 100%; fill: none; stroke-width: 18; }
.f { stroke: var(--line); }
.o { stroke: var(--ok); stroke-dasharray: 66 100; }
.r { stroke: var(--alert); stroke-dasharray: 0 82 18 100; }
.a path { stroke: var(--ink); stroke-width: 6; stroke-linecap: round; }
.a circle { fill: var(--ink); }
.a { transform-origin: 110px 110px; transform: rotate(8deg); animation: aiguille 1500ms cubic-bezier(.3, .7, .4, 1) backwards; }
p { display: flex; align-items: baseline; gap: 10px; margin: 8px 0 0; }
p b { font-size: 32px; letter-spacing: -.02em; }
@keyframes aiguille { from { transform: rotate(-88deg); } 45% { transform: rotate(34deg); } 65% { transform: rotate(-6deg); } 82% { transform: rotate(13deg); } }${calme('.b')}`,
    },
    {
      id: 'etsi', name: 'Et si on était six ?', idea: 'Le résumé répond : on change le nombre de personnes et le chiffre comme le verdict suivent.',
      html: `<div class="b"><p class="v" aria-live="polite"></p><b></b><label><span></span><input type="range" min="1" max="8" value="4"></label></div>`,
      css: `
.b { --p: .5; width: 100%; padding: 18px; background: var(--ink); color: var(--surface); border-radius: calc(var(--r) * 2); transition: background-color 260ms, color 260ms; }
.b[data-trop] { background: var(--alert); color: var(--alert-ink); }
.v { margin: 0; font-weight: 600; }
.b > b { display: block; font-size: 62px; line-height: 1.1; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
label { display: flex; align-items: center; gap: 14px; margin-top: 8px; }
label span { min-width: 6.6em; font-weight: 600; }
input { flex: 1; width: 0; min-width: 0; height: 44px; margin: 0; appearance: none; background: linear-gradient(currentColor, currentColor) 50% / 100% 3px no-repeat; cursor: ew-resize; }
input:focus-visible { outline-color: currentColor; }
input::-webkit-slider-thumb { appearance: none; width: 30px; height: 30px; border: 0; border-radius: 50%; background: currentColor; transition: transform 160ms var(--ease); }
input:active::-webkit-slider-thumb { transform: scale(1.25); }
input::-moz-range-thumb { width: 30px; height: 30px; border: 0; border-radius: 50%; background: currentColor; }${calme('.b')}`,
      js(root) {
        const f = root.querySelector('.b'), v = root.querySelector('.v'), b = f.querySelector(':scope > b'), q = root.querySelector('input'), s = root.querySelector('label span');
        const suit = () => {
          const n = +q.value, e = n * 16;
          b.textContent = `${e} €`; s.textContent = n > 1 ? `${n} personnes` : '1 personne';
          v.textContent = e <= 80 ? (e === 80 ? 'Tout juste dans le budget' : `Il reste ${80 - e} €`) : `${e - 80} € de trop`;
          f.toggleAttribute('data-trop', e > 80);
        };
        q.addEventListener('input', suit);
        suit();
      },
    },
  ],
};

// Common part of the confirmations. data-e: repos, question, fait. After "fait" the row comes back, for the demonstration only.
function confirmeJs(root) {
  const c = root.querySelector('.c'), ouvre = root.querySelector('.s'), oui = root.querySelector('.oui'), non = root.querySelector('.non'), s = root.querySelector('[role=status]');
  let timer;
  const va = (e) => { c.dataset.e = e; root.querySelectorAll('.q').forEach((q) => { q.inert = e !== 'question'; }); ouvre.inert = e !== 'repos'; };
  va('repos');
  ouvre.addEventListener('click', () => { va('question'); (non || oui).focus({ focusVisible: false }); });
  non?.addEventListener('click', () => { va('repos'); ouvre.focus({ focusVisible: false }); });
  c.addEventListener('keydown', (e) => { if (e.key === 'Escape' && c.dataset.e === 'question') { va('repos'); ouvre.focus(); } });
  oui.addEventListener('click', () => { va('fait'); s.textContent = 'Fiche supprimée'; timer = setTimeout(() => { s.textContent = ''; va('repos'); }, 2200); });
  return () => clearTimeout(timer);
}
const BOUTONS = `
button { min-height: 44px; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }`;
const confirmation = {
  id: 'confirmation', name: 'Confirmation en place', size: 'm',
  spec: 'La question et ses deux boutons remplacent le bouton, sans fenêtre.',
  trigger: 'appuie sur Supprimer, puis essaie les deux réponses',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une question, deux boutons.',
      html: `<div class="c"><button class="s">Supprimer la fiche</button><div class="q"><p>Supprimer « Soupe de potiron » ?</p><button class="oui">Supprimer</button> <button class="non">Garder</button></div><span role="status"></span></div>`,
      js: confirmeJs,
      css: `
.c { width: 100%; min-height: 84px; }${BOUTONS}
.s { border-color: var(--alert); color: var(--alert); }
.oui { background: var(--alert); border-color: var(--alert); color: var(--alert-ink); }
p { margin: 0 0 10px; font-weight: 600; }
.c:not([data-e=repos]) .s, .c:not([data-e=question]) .q { display: none; }`,
    },
    {
      id: 'deux', name: 'Coupé en deux', idea: 'Le bouton se fend sur place : la réponse sûre reste sous le doigt, l’autre s’écarte.',
      html: `<div class="c"><button class="s">Supprimer la fiche</button><div class="q"><button class="non">Garder</button><button class="oui">Supprimer</button></div><span class="d" role="status"></span></div>`,
      js: confirmeJs,
      css: `
.c { position: relative; width: 280px; max-width: 100%; height: 56px; }${BOUTONS}
button { height: 56px; }
.s { position: absolute; inset: 0; width: 100%; border: 2px solid var(--alert); color: var(--alert); transition: opacity 100ms; }
.q { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 0; visibility: hidden; transition: gap 320ms cubic-bezier(.3, 1.7, .5, 1), visibility 200ms; }
.q button { border-width: 2px; }
.non { border-color: var(--ink); background: var(--ink); color: var(--surface); }
.oui { border-color: var(--alert); background: var(--alert); color: var(--alert-ink); }
.c[data-e=question] .q { gap: 14px; visibility: visible; margin: 0 -7px; transition: gap 320ms cubic-bezier(.3, 1.7, .5, 1); }
.c[data-e=question] .non { rotate: -1.2deg; }
.c[data-e=question] .oui { rotate: 1.2deg; }
.q button { transition: rotate 320ms cubic-bezier(.3, 1.7, .5, 1); }
.c:not([data-e=repos]) .s { opacity: 0; visibility: hidden; }
.d { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; font-weight: 600; }${calme('.c')}`,
    },
    {
      id: 'appui', name: 'Appui long', idea: 'Pas de question : il faut tenir le doigt une seconde. Relâcher trop tôt annule tout seul.',
      html: `<div class="c"><button><span>Maintenir pour supprimer</span></button><span class="sr" role="status"></span></div>`,
      css: `
.c { width: 290px; max-width: 100%; }
button { position: relative; width: 100%; height: 56px; padding: 0; border: 2px solid var(--alert); border-radius: 28px; background: none; color: var(--alert); font-weight: 700; overflow: hidden; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; transition: scale 200ms var(--ease); }
button span { position: relative; }
button::before { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--alert) 30%, transparent); transform: scaleX(0); transform-origin: 0 50%; transition: transform 260ms var(--ease); }
button[data-tient] { scale: .97; }
button[data-tient]::before { transform: none; transition: transform 1000ms linear; }
button[data-fait] { background: var(--alert); color: var(--alert-ink); }
@media (prefers-reduced-motion: reduce) { button[data-tient] { scale: 1; } }${SR}`,
      js(root) {
        const b = root.querySelector('button'), t = b.querySelector('span'), s = root.querySelector('[role=status]');
        let timer, fini;
        const tient = () => {
          if ('tient' in b.dataset || 'fait' in b.dataset) return;
          b.dataset.tient = ''; t.textContent = 'Maintenir pour supprimer';
          timer = setTimeout(() => {
            delete b.dataset.tient; b.dataset.fait = ''; t.textContent = 'Fiche supprimée'; s.textContent = 'Fiche supprimée';
            fini = setTimeout(() => { delete b.dataset.fait; t.textContent = 'Maintenir pour supprimer'; s.textContent = ''; }, 2200);
          }, 1000);
        };
        const lache = () => { if (!('tient' in b.dataset)) return; clearTimeout(timer); delete b.dataset.tient; t.textContent = 'Tiens un peu plus longtemps'; fini = setTimeout(() => { t.textContent = 'Maintenir pour supprimer'; }, 1400); };
        b.addEventListener('pointerdown', () => { clearTimeout(fini); tient(); });
        for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) b.addEventListener(e, lache);
        b.addEventListener('contextmenu', (e) => e.preventDefault());
        b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { clearTimeout(fini); tient(); } } });
        b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') lache(); });
        return () => { clearTimeout(timer); clearTimeout(fini); };
      },
    },
    {
      id: 'glisse', name: 'Ligne à tirer', idea: 'On pousse la fiche hors de la liste ; passé la moitié, elle part. Au clavier, un bouton fait pareil.',
      html: `<div class="c"><div class="f" aria-hidden="true">Relâche pour supprimer</div><div class="l"><b>Soupe de potiron</b><button>Retirer</button></div><span class="sr" role="status"></span></div>`,
      css: `
.c { position: relative; width: 100%; height: 68px; overflow: hidden; }
.f { position: absolute; inset: 0; display: flex; align-items: center; justify-content: end; padding: 0 18px; background: var(--sunken); color: var(--muted); font-weight: 600; transition: background-color 140ms, color 140ms; }
.c[data-assez] .f { background: var(--alert); color: var(--alert-ink); }
.l { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 8px 0 16px; background: var(--surface); border-block: 1.5px solid var(--ink); cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; transform: translateX(var(--x, 0px)); transition: transform 380ms cubic-bezier(.3, 1.3, .5, 1); }
.c[data-tire] .l { transition: none; cursor: grabbing; }
.l::before { content: ""; position: absolute; right: -1px; top: 0; bottom: 0; border-right: 1.5px solid var(--ink); }
button { min-height: 44px; padding: 0 12px; border: 0; background: none; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }${SR}${calme('.c')}`,
      js(root) {
        const c = root.querySelector('.c'), l = root.querySelector('.l'), b = root.querySelector('button'), s = root.querySelector('[role=status]');
        let x0, x = 0, timer;
        const pose = (v) => { x = Math.min(0, v); l.style.setProperty('--x', `${x}px`); c.toggleAttribute('data-assez', -x > c.offsetWidth / 2); };
        const part = () => { c.dataset.assez = ''; l.style.setProperty('--x', '-101%'); l.inert = true; root.querySelector('.f').textContent = 'Fiche supprimée'; s.textContent = 'Fiche supprimée'; timer = setTimeout(() => { l.inert = false; pose(0); timer = setTimeout(() => { root.querySelector('.f').textContent = 'Relâche pour supprimer'; }, 400); s.textContent = ''; }, 1800); };
        l.addEventListener('pointerdown', (e) => { if (e.target === b) return; x0 = e.clientX; try { l.setPointerCapture(e.pointerId); } catch {} c.dataset.tire = ''; });
        l.addEventListener('pointermove', (e) => { if (x0 !== undefined) pose(e.clientX - x0); });
        const fin = () => { if (x0 === undefined) return; x0 = undefined; delete c.dataset.tire; if (-x > c.offsetWidth / 2) part(); else pose(0); };
        l.addEventListener('pointerup', fin); l.addEventListener('pointercancel', fin);
        b.addEventListener('click', part);
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'verso', name: 'Au verso', idea: 'La fiche se retourne et pose la question au dos : on ne perd jamais de vue ce qu’on supprime.',
      html: `<div class="c"><div class="k"><div class="r"><b>Soupe de potiron</b><button class="s">Supprimer</button></div><div class="q"><b>On la jette ?</b><div><button class="non">Non</button> <button class="oui">Oui</button></div></div></div><span class="d" role="status"></span></div>`,
      js: confirmeJs,
      css: `
.c { position: relative; width: 100%; max-width: 360px; height: 104px; perspective: 900px; }${BOUTONS}
.k { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform 520ms cubic-bezier(.4, 1.3, .5, 1), opacity 200ms; }
.r, .q { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 18px; border-radius: calc(var(--r) * 2); backface-visibility: hidden; font-size: 18px; }
.r { border: 2px solid var(--ink); background: var(--surface); }
.q { background: var(--ink); color: var(--surface); transform: rotateX(180deg); }
.q button { border-color: currentColor; min-width: 60px; }
.oui { background: var(--surface); color: var(--ink); }
.c[data-e=question] .k { transform: rotateX(180deg); }
.c[data-e=fait] .k { transform: rotateX(270deg) scale(.7); opacity: 0; }
.d { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .k { transition: opacity 120ms; } }`,
    },
    {
      id: 'arme', name: 'Deux temps', idea: 'Un premier appui arme le bouton pour trois secondes, le second supprime. Il se désarme tout seul.',
      html: `<div class="c"><button><span>Supprimer la fiche</span></button><p role="status"></p></div>`,
      css: `
.c { display: grid; justify-items: center; gap: 8px; width: 100%; }
button { position: relative; min-width: 220px; height: 54px; padding: 0 20px; border: 2px solid var(--ink); border-radius: var(--r); background: none; font-weight: 700; overflow: hidden; cursor: pointer; transition: border-color 120ms, letter-spacing 200ms; }
button span { position: relative; }
button[data-arme] { border-color: var(--alert); color: var(--alert-ink); background: linear-gradient(var(--alert), var(--alert)) 0 0 / 100% 100% no-repeat; animation: arme 200ms cubic-bezier(.3, 1.9, .5, 1); }
button[data-arme]::after { content: ""; position: absolute; inset: auto 0 0; height: 6px; background: currentColor; transform-origin: 0 0; animation: vide 3s linear forwards; }
p { min-height: 1.5em; margin: 0; font-size: 15px; color: var(--muted); }
@keyframes arme { from { transform: scale(1.07); } }
@keyframes vide { to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { button[data-arme] { animation: none; } }`,
      js(root) {
        const b = root.querySelector('button'), t = b.querySelector('span'), p = root.querySelector('p');
        let timer;
        const repos = (m = '') => { clearTimeout(timer); delete b.dataset.arme; t.textContent = 'Supprimer la fiche'; p.textContent = m; };
        b.addEventListener('click', () => {
          if ('arme' in b.dataset) { repos('Fiche supprimée'); timer = setTimeout(() => repos(), 2200); return; }
          clearTimeout(timer);
          b.dataset.arme = ''; t.textContent = 'Oui, supprimer'; p.textContent = 'Appuie encore pour confirmer';
          timer = setTimeout(() => repos('Rien n’a été supprimé'), 3000);
        });
        b.addEventListener('keydown', (e) => { if (e.key === 'Escape') repos(); });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'mot', name: 'Mot à recopier', idea: 'Pour ce qui est grave : on recopie le nom de la fiche, et les lettres s’allument une à une.',
      html: `<div class="c"><label for="cf6">Écris <b class="m" aria-label="potiron">${[...'potiron'].map((l) => `<i aria-hidden="true">${l}</i>`).join('')}</b> pour supprimer</label><div class="g"><input id="cf6" autocomplete="off" autocapitalize="none" spellcheck="false"><button disabled>Supprimer</button></div><p class="sr" role="status"></p></div>`,
      css: `
.c { width: 100%; }
label { display: block; font-weight: 600; }
.m { display: block; margin: 2px 0 8px; font-size: 40px; line-height: 1.15; letter-spacing: .01em; }
i { display: inline-block; font-style: normal; color: var(--muted); opacity: .6; transition: color 120ms, opacity 120ms; }
i[data-on] { color: var(--alert); opacity: 1; animation: saute 220ms cubic-bezier(.3, 1.9, .5, 1); }
.g { display: flex; }
input { flex: 1; width: 0; min-width: 0; height: 50px; padding: 0 14px; border: 2px solid var(--ink); border-right: 0; border-radius: var(--r) 0 0 var(--r); background: none; }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; }
button { height: 50px; padding: 0 18px; border: 2px solid var(--ink); border-radius: 0 var(--r) var(--r) 0; background: none; font-weight: 700; cursor: pointer; transition: background-color 200ms; }
button:disabled { color: var(--muted); cursor: not-allowed; }
button:enabled { background: var(--alert); border-color: var(--alert); color: var(--alert-ink); }
@keyframes saute { from { transform: translateY(-8px); } }${SR}${calme('.c')}`,
      js(root) {
        const q = root.querySelector('input'), b = root.querySelector('button'), l = [...root.querySelectorAll('i')], s = root.querySelector('[role=status]');
        let timer;
        const suit = () => {
          const t = q.value.toLowerCase().trim();
          let n = 0;
          while (n < l.length && t[n] === l[n].textContent) n++;
          l.forEach((x, i) => x.toggleAttribute('data-on', i < n));
          b.disabled = t !== 'potiron';
        };
        const jette = () => { if (b.disabled) return; b.disabled = true; b.textContent = 'Supprimée'; s.textContent = 'Fiche supprimée'; q.value = ''; suit(); timer = setTimeout(() => { b.textContent = 'Supprimer'; s.textContent = ''; }, 2200); };
        q.addEventListener('input', suit);
        q.addEventListener('keydown', (e) => { if (e.key === 'Enter') jette(); });
        b.addEventListener('click', jette);
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'perte', name: 'Ce qui part avec', idea: 'La question montre ce qu’on va perdre, ligne par ligne, avant de laisser choisir.',
      html: `<div class="c"><div class="h"><b>Soupe de potiron</b><button class="s">Supprimer</button></div><div class="q"><div class="z"><p>Partiront aussi :</p><ul><li>3 notes de cuisson</li><li>1 photo</li><li>le dîner de samedi</li></ul><button class="oui">Tout supprimer</button> <button class="non">Garder</button></div></div><span class="d" role="status"></span></div>`,
      js: confirmeJs,
      css: `
.c { position: relative; width: 100%; border-block: 2px solid var(--ink); }${BOUTONS}
.h { display: flex; align-items: center; justify-content: space-between; min-height: 64px; font-size: 18px; }
.s { border: 0; text-decoration: underline; text-underline-offset: 4px; padding: 0 4px; }
.q { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 360ms var(--ease); }
.z { overflow: hidden; min-height: 0; }
.c[data-e=question] .q { grid-template-rows: 1fr; }
p { margin: 0; color: var(--muted); }
ul { margin: 4px 0 14px; padding: 0; list-style: none; font-weight: 600; }
li { width: fit-content; background: linear-gradient(var(--alert), var(--alert)) 0 55% / 0 2.5px no-repeat; transition: background-size 260ms ease-out; line-height: 1.7; }
.c[data-e=question] li { background-size: 100% 2.5px; transition-delay: 320ms; }
.c[data-e=question] li:nth-child(2) { transition-delay: 440ms; }
.c[data-e=question] li:nth-child(3) { transition-delay: 560ms; }
.z button { margin: 0 6px 14px 4px; }
.oui { background: var(--alert); border-color: var(--alert); color: var(--alert-ink); }
.c:not([data-e=repos]) .s { visibility: hidden; }
.c[data-e=fait] .h b { text-decoration: line-through; color: var(--muted); }
.d { position: absolute; right: 0; top: 20px; font-weight: 600; }${calme('.c')}`,
    },
  ],
};

// data-e: repos, delai, annule, fini. The timer IS the CSS animation named "delai": pausing it pauses the delay.
function annulJs(root) {
  const a = root.querySelector('.a'), m = root.querySelector('.m'), n = root.querySelector('.n'), r = root.querySelector('.r'), k = root.querySelector('.k');
  let timer, tic, debut;
  const dit = root.querySelector('.dit');
  const va = (e, texte) => { a.dataset.e = e; m.textContent = texte; if (dit) dit.textContent = texte; clearInterval(tic); };
  const retire = () => {
    clearTimeout(timer);
    debut = Date.now();
    va('delai', 'Soupe de potiron retirée');
    // The clock decides, the drawing only shows it: an app that shortens animations must not shorten the time to undo.
    timer = setTimeout(() => { va('fini', 'Retirée pour de bon'); revient(); }, 10000);
    if (k) { const dit = () => { k.textContent = Math.max(1, Math.ceil(10 - (Date.now() - debut) / 1000)); }; dit(); tic = setInterval(dit, 200); }
  };
  const revient = () => { timer = setTimeout(() => va('repos', ''), 1500); };
  n.addEventListener('click', () => { if (a.dataset.e !== 'delai') return; clearTimeout(timer); va('annule', 'Elle est de retour'); revient(); });
  // For the demonstration only, the dish comes back after the end so that it can be removed again.
  r.addEventListener('click', () => { retire(); n.focus({ focusVisible: false }); });
  retire();
  return () => { clearTimeout(timer); clearInterval(tic); };
}
const annulHtml = (barre) => `<div class="a"><div class="i"><b>Soupe de potiron</b><button class="r">Retirer</button></div>${barre}</div>`;
const PLAT = `
.a { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; width: 100%; min-height: 64px; }
.a > * { grid-area: 1 / 1; }
.i { display: flex; align-items: center; justify-content: space-between; min-height: 60px; border-block: 1px solid var(--line); transition: opacity 200ms, transform 320ms var(--ease); }
.r { min-height: 44px; padding: 0 4px; border: 0; background: none; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.a:not([data-e=repos]) .i { opacity: 0; visibility: hidden; transform: translateY(-12px); }`;
const annulation = {
  id: 'annulation', name: 'Barre d’annulation', size: 'm',
  spec: 'Barre avec un bouton « Annuler » et un trait qui se vide en 10 s, régulier.',
  trigger: 'laisse le délai finir, ou annule, puis retire à nouveau',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un trait qui se vide en dix secondes.',
      html: annulHtml(`<div class="u"><span class="m" role="status"></span><button class="n">Annuler</button><i class="t" aria-hidden="true"></i></div>`),
      js: annulJs,
      css: `${PLAT}
.u { position: relative; display: flex; align-items: center; justify-content: space-between; min-height: 56px; padding: 0 8px 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.a[data-e=repos] .u { visibility: hidden; }
.n { min-height: 44px; padding: 0 12px; border: 0; background: none; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.a:not([data-e=delai]) .n { visibility: hidden; }
.t { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--accent); transform: scaleX(0); transform-origin: 0 0; }
.a[data-e=delai] .t { animation: delai 10s linear; }
@keyframes delai { from { transform: none; } }`,
    },
    {
      id: 'maree', name: 'Marée', idea: 'Toute la barre est le sablier : le fond se retire et le texte change de couleur au passage.',
      html: annulHtml(`<div class="u"><span class="m" role="status"></span><button class="n">Annuler</button><i class="t" aria-hidden="true"></i></div>`),
      js: annulJs,
      css: `${PLAT}
.u { position: relative; display: flex; align-items: center; justify-content: space-between; min-height: 60px; padding: 0 8px 0 18px; border-radius: 30px; background: var(--surface); box-shadow: inset 0 0 0 2px var(--ink); overflow: hidden; isolation: isolate; }
.a[data-e=repos] .u { visibility: hidden; }
.m { font-weight: 600; }
.n { min-height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: none; font-weight: 800; cursor: pointer; }
.n:hover { text-decoration: underline 2px; text-underline-offset: 4px; }
.a:not([data-e=delai]) .n { visibility: hidden; }
/* White on "difference" inverts what it covers, so the words stay readable on both sides of the edge. */
.t { position: absolute; inset: 0; background: white; mix-blend-mode: difference; transform: translateX(-101%); pointer-events: none; }
.a[data-e=delai] .t { animation: delai 10s linear; }
@keyframes delai { from { transform: none; } }`,
    },
    {
      id: 'chiffre', name: 'Compte à rebours', idea: 'Les secondes sont écrites dans le bouton, et elles s’arrêtent dès qu’on s’en approche.',
      html: annulHtml(`<div class="u"><span class="m" role="status"></span><button class="n"><span>Annuler</span><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle class="t" cx="20" cy="20" r="16" pathLength="1"/></svg><b class="k" aria-hidden="true">10</b></button></div>`),
      js: annulJs,
      css: `${PLAT}
.u { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.a[data-e=repos] .u { visibility: hidden; }
.n { position: relative; display: flex; align-items: center; gap: 10px; height: 56px; padding: 0 8px 0 20px; border: 0; border-radius: 28px; background: var(--ink); color: var(--surface); font-weight: 700; cursor: pointer; transition: opacity 160ms, transform 260ms var(--ease); }
.a:not([data-e=delai]) .n { opacity: 0; transform: scale(.8); pointer-events: none; }
svg { width: 40px; rotate: -90deg; fill: none; stroke: currentColor; stroke-width: 4; }
circle:first-child { opacity: .28; }
.t { stroke-dasharray: 1; stroke-dashoffset: 1; }
.k { position: absolute; right: 8px; width: 40px; text-align: center; font-size: 15px; font-variant-numeric: tabular-nums; }
.a[data-e=delai] .t { animation: delai 10s linear; }
.a:has(.n:is(:hover, :focus-visible)) .t { animation-play-state: paused; }
@keyframes delai { from { stroke-dashoffset: 0; } }`,
    },
    {
      id: 'meche', name: 'Mèche', idea: 'Une mèche se consume jusqu’au bouton : le temps qui reste a une longueur et une étincelle.',
      html: annulHtml(`<div class="u"><p class="m" role="status"></p><div class="w"><svg viewBox="0 0 220 44" preserveAspectRatio="none" aria-hidden="true"><path class="t" pathLength="1" d="M0 22C20 2 34 2 52 22S88 42 108 22 144 2 164 22 200 34 220 22"/></svg><i aria-hidden="true"></i><button class="n">Annuler</button></div></div>`),
      js: annulJs,
      css: `${PLAT}
.a { min-height: 110px; }
.a[data-e=repos] .u { visibility: hidden; }
.m { margin: 0; font-weight: 600; }
.w { position: relative; display: flex; align-items: center; height: 56px; }
svg { flex: 1; min-width: 0; height: 44px; fill: none; stroke: var(--ink); stroke-width: 4; overflow: visible; }
.t { stroke-dasharray: 1 2; stroke-dashoffset: -1; vector-effect: none; }
.n { flex: none; min-height: 50px; padding: 0 18px; border: 3px solid var(--ink); border-radius: var(--r); background: var(--surface); font-weight: 800; cursor: pointer; }
.a:not([data-e=delai]) .n { opacity: .3; pointer-events: none; }
.a[data-e=delai] .t { animation: delai 10s linear; }
i { position: absolute; left: 0; top: 0; width: calc(100% - 100px); height: 100%; pointer-events: none; visibility: hidden; }
i::before { content: ""; position: absolute; left: -9px; top: 50%; width: 18px; height: 18px; margin-top: -9px; background: var(--warn); clip-path: polygon(50% 0, 62% 36%, 100% 50%, 62% 64%, 50% 100%, 38% 64%, 0 50%, 38% 36%); animation: petille 180ms steps(2) infinite; }
.a[data-e=delai] i { visibility: visible; animation: court 10s linear; }
@keyframes delai { from { stroke-dashoffset: 0; } }
@keyframes court { to { transform: translateX(100%); } }
@keyframes petille { to { rotate: 45deg; scale: 1.5; } }
@media (prefers-reduced-motion: reduce) { i::before { animation: none; } }`,
    },
    {
      id: 'place', name: 'Place gardée', idea: 'Aucune barre : la ligne reste en pointillé dans la liste, prête à revenir, puis la liste se referme.',
      html: `<div class="a"><div class="v">Curry de pois chiches</div><div class="g"><div><div class="x"><b>Soupe de potiron</b><button class="r">Retirer</button><button class="n">Remettre</button><i class="t" aria-hidden="true"></i></div></div></div><div class="v">Tarte aux poireaux</div><span class="m sr" role="status"></span></div>`,
      js: annulJs,
      css: `
.a { width: 100%; }
.v, .x { display: flex; align-items: center; min-height: 52px; padding: 0 14px; font-weight: 600; }
.v { background: var(--sunken); border-radius: var(--r); }
.g { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 380ms var(--ease); }
.g > div { overflow: hidden; min-height: 0; }
.x { position: relative; margin: 6px 0; background: var(--sunken); border-radius: var(--r); transition: background-color 260ms; }
.x b { flex: 1; transition: opacity 200ms; }
.x button { min-height: 44px; padding: 0 4px; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.a[data-e=delai] .x { background: none; box-shadow: none; outline: 2px dashed var(--muted); outline-offset: -2px; }
.a[data-e=delai] .x b { color: var(--muted); font-weight: 400; }
.a[data-e=delai] .r, .a:not([data-e=delai]) .n { display: none; }
.a[data-e=fini] .g { grid-template-rows: 0fr; }
.t { position: absolute; left: 14px; bottom: 9px; width: 0; height: 2px; background: var(--ink); opacity: 0; }
.a[data-e=delai] .t { animation: delai 10s linear; }
@keyframes delai { from { width: 9em; opacity: 1; } to { width: 0; opacity: 1; } }
.a[data-e=annule] .x { animation: revient 420ms cubic-bezier(.3, 1.6, .5, 1); }
@keyframes revient { from { transform: scale(.94); } }${SR}
@media (prefers-reduced-motion: reduce) { .g { transition: none; } .a[data-e=annule] .x { animation: none; } }`,
    },
    {
      id: 'dents', name: 'Dix dents', idea: 'Dix blocs tombent un par un, à chaque seconde, d’un coup sec : on compte sans lire de chiffre.',
      html: annulHtml(`<div class="u"><span class="m" role="status"></span><button class="n">Annuler</button><div class="d t" aria-hidden="true">${'<i></i>'.repeat(10)}</div></div>`),
      js: annulJs,
      css: `${PLAT}
.a { min-height: 104px; }
.u { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 10px 12px; }
.a[data-e=repos] .u { visibility: hidden; }
.m { font-weight: 600; }
.n { min-height: 48px; padding: 0 20px; border: 0; border-radius: var(--r); background: var(--ink); color: var(--surface); font-weight: 700; cursor: pointer; }
.a:not([data-e=delai]) .n { visibility: hidden; }
.d { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; height: 34px; }
.d i { height: 16px; background: var(--accent); opacity: 0; }
.a[data-e=delai] .d { animation: delai 10s linear; }
.a[data-e=delai] .d i { animation: tombe 240ms cubic-bezier(.6, 0, 1, .7) both; }
${[...Array(10)].map((_, k) => `.a[data-e=delai] .d i:nth-child(${k + 1}) { animation-delay: ${9760 - k * 1000}ms; }`).join('\n')}
@keyframes delai { from { visibility: visible; } to { visibility: visible; } }
@keyframes tombe { from { opacity: 1; } to { opacity: 0; transform: translateY(18px) rotate(9deg); } }`,
    },
    {
      id: 'retrecit', name: 'Se resserre', idea: 'La barre rapetisse avec le temps et finit en simple flèche de retour : elle libère l’écran d’elle-même.',
      html: annulHtml(`<div class="u"><button class="n" aria-label="Annuler, remettre la soupe de potiron"><span class="f" aria-hidden="true">↶</span><b>Annuler</b><span class="m"></span></button><span class="dit" role="status"></span></div>`),
      js: annulJs,
      css: `${PLAT}
.u { display: grid; justify-items: center; }
.dit { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.a[data-e=repos] .u { visibility: hidden; }
.n { position: relative; display: flex; align-items: center; gap: 12px; width: 100%; height: 56px; padding: 0 16px; border: 0; border-radius: 28px; background: var(--ink); color: var(--surface); overflow: hidden; white-space: nowrap; cursor: pointer; }
.f { flex: none; width: 24px; font-size: 27px; line-height: 1; }
.m { min-width: 0; overflow: hidden; text-overflow: ellipsis; opacity: .95; }
.a[data-e=delai] .n { animation: delai 10s linear; }
.a[data-e=annule] .n { background: var(--ok); }
.a:not([data-e=delai]) .n b { display: none; }
.a[data-e=annule] .f { rotate: -360deg; transition: rotate 500ms var(--ease); }
@keyframes delai { from { width: 100%; } to { width: 56px; } }`,
    },
    {
      id: 'plusieurs', name: 'Plusieurs à la suite', idea: 'On retire trois plats d’affilée : une seule barre les compte et peut tout remettre d’un coup.',
      html: `<div class="a"><div class="l"></div><div class="u" inert><b class="m" role="status"></b><button class="n">Tout remettre</button><i class="t" aria-hidden="true"></i></div></div>`,
      css: `
.a { position: relative; width: 100%; height: 232px; overflow: hidden; }
.x { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 300ms var(--ease), opacity 200ms; }
.x > div { display: flex; align-items: center; justify-content: space-between; min-height: 0; overflow: hidden; border-bottom: 1px solid var(--line); }
.x button { min-width: 48px; min-height: 52px; border: 0; background: none; font-size: 17px; cursor: pointer; }
.x button:focus-visible { outline-offset: -4px; }
.x[data-hors] { grid-template-rows: 0fr; opacity: 0; }
.u { position: absolute; inset: auto 0 0; display: flex; align-items: center; justify-content: space-between; height: 60px; padding: 0 8px 0 18px; background: var(--accent); color: var(--accent-ink); transform: translateY(100%); transition: transform 320ms var(--ease); }
.u[data-la] { transform: none; }
.n { min-height: 44px; padding: 0 12px; border: 0; background: none; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.n:focus-visible { outline-color: currentColor; }
.m[data-neuf] { animation: bond 260ms cubic-bezier(.3, 2, .5, 1); }
.t { position: absolute; left: 18px; right: 20px; bottom: 6px; height: 3px; background: currentColor; transform-origin: 0 0; }
.u[data-la] .t[data-va] { animation: delai 10s linear forwards; }
@keyframes delai { to { transform: scaleX(0); } }
@keyframes bond { from { transform: translateY(8px); } }
@media (prefers-reduced-motion: reduce) { .x, .u { transition: none; } .m[data-neuf] { animation: none; } }`,
      js(root) {
        const l = root.querySelector('.l'), u = root.querySelector('.u'), m = root.querySelector('.m'), n = root.querySelector('.n'), t = root.querySelector('.t');
        const hors = () => [...l.querySelectorAll('[data-hors]')];
        const relance = () => { delete t.dataset.va; delete m.dataset.neuf; t.offsetWidth; t.dataset.va = ''; m.dataset.neuf = ''; };
        const suit = () => { const k = hors().length; u.toggleAttribute('data-la', k > 0); u.inert = !k; if (k) { m.textContent = `${k} plat${k > 1 ? 's' : ''} retiré${k > 1 ? 's' : ''}`; relance(); } };
        const remet = (x) => { delete x.dataset.hors; x.inert = false; };
        const retire = (x) => { x.dataset.hors = ''; x.inert = true; suit(); };
        ['Curry de pois chiches', 'Soupe de potiron', 'Tarte aux poireaux', 'Gratin de courgettes'].forEach((p) => {
          const x = document.createElement('div'), d = document.createElement('div'), b = document.createElement('button');
          x.className = 'x'; b.textContent = '✕'; b.setAttribute('aria-label', `Retirer ${p}`);
          b.addEventListener('click', () => { const s = [...l.querySelectorAll('.x:not([data-hors]) button')].find((y) => y !== b) || n; retire(x); s.focus({ focusVisible: false }); });
          d.append(p, b); x.append(d); l.append(x);
        });
        n.addEventListener('click', () => { hors().forEach(remet); suit(); l.querySelector('button').focus({ focusVisible: false }); });
        // For the demonstration, the dishes come back once the delay is over.
        let timer;
        t.addEventListener('animationend', () => { u.removeAttribute('data-la'); u.inert = true; timer = setTimeout(() => { hors().forEach(remet); suit(); }, 1500); });
        retire(l.children[1]);
        return () => clearTimeout(timer);
      },
    },
  ],
};

// One more photo at each press, up to 20. --p goes from 0 to 1; data-court from 18, data-plein at 20.
function jaugeJs(root) {
  const g = root.querySelector('.g'), b = root.querySelector('.plus'), ns = root.querySelectorAll('.n'), rs = root.querySelectorAll('.reste'), crans = [...root.querySelectorAll('.cr > *')];
  let v = 14;
  const peint = () => {
    g.style.setProperty('--p', v / 20);
    g.style.setProperty('--v', v);
    g.setAttribute('aria-valuenow', v);
    g.setAttribute('aria-valuetext', `${v} photos lues sur 20`);
    g.toggleAttribute('data-court', v >= 18 && v < 20);
    g.toggleAttribute('data-plein', v >= 20);
    ns.forEach((n) => { n.textContent = v; });
    rs.forEach((r) => { r.textContent = 20 - v; });
    crans.forEach((c, i) => { c.toggleAttribute('data-on', i < v); c.toggleAttribute('data-neuf', i === v - 1); });
    b.textContent = v >= 20 ? 'Repartir de zéro' : 'Lire une photo';
  };
  b.addEventListener('click', () => { v = v >= 20 ? 0 : v + 1; peint(); });
  peint();
}
const jaugeHtml = (dedans) => `<div class="z"><div class="g" role="meter" aria-label="Photos lues ce mois-ci" aria-valuemin="0" aria-valuemax="20" aria-valuenow="14">${dedans}</div><button class="plus">Lire une photo</button></div>`;
const PLUS = `
.z { display: grid; gap: 14px; width: 100%; }
.g { --p: .7; }
.plus { justify-self: start; min-height: 44px; padding: 0; border: 0; background: none; font-size: 15px; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }`;
const jauge = {
  id: 'jauge', name: 'Jauge fine', size: 'm',
  spec: 'Barre fine qui se remplit : quota ou minuteur.',
  trigger: 'appuie sur « Lire une photo » jusqu’à 20 pour voir la limite',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une barre fine et son compte.',
      html: jaugeHtml(`<span>Photos lues</span><span><b class="n">14</b> sur 20</span><i></i>`), js: jaugeJs,
      css: `${PLUS}
.g { display: grid; grid-template-columns: 1fr auto; gap: 6px; }
i { grid-column: 1 / -1; height: 4px; border-radius: 2px; background: linear-gradient(var(--accent), var(--accent)) 0 0 / calc(var(--p) * 100%) 100% no-repeat var(--line); transition: background-size 260ms var(--ease); }
.g[data-plein] i { background-image: linear-gradient(var(--alert), var(--alert)); }`,
    },
    {
      id: 'crans', name: 'Vingt traits', idea: 'Un trait par photo : on compte vraiment, et le nouveau bondit plus haut que les autres.',
      html: jaugeHtml(`<div class="cr" aria-hidden="true">${'<i></i>'.repeat(20)}</div><p><b class="n">14</b> photos lues, encore <span class="reste">6</span></p>`), js: jaugeJs,
      css: `${PLUS}
.cr { display: flex; justify-content: space-between; align-items: end; height: 46px; }
i { width: 5px; height: 16px; background: var(--line); }
i[data-on] { height: 32px; background: var(--ink); transition: height 300ms var(--ease); }
i[data-neuf] { height: 46px; background: var(--accent); transition: height 420ms cubic-bezier(.3, 2.2, .5, 1); }
.g[data-court] i:not([data-on]) { background: var(--warn); }
.g[data-plein] i[data-on] { background: var(--alert); }
p { margin: 10px 0 0; }${calme('.g')}`,
    },
    {
      id: 'reste', name: 'Ce qui reste', idea: 'Montre ce qu’il te reste, pas ce que tu as pris : à chaque photo, un bout du fil est coupé et tombe.',
      html: jaugeHtml(`<b class="reste">6</b><div><span>photos à lire<br>jusqu’au 31</span><div class="cr" aria-hidden="true">${'<i></i>'.repeat(20)}</div></div>`), js: jaugeJs,
      css: `${PLUS}
.g { display: flex; align-items: center; gap: 18px; }
.g b { min-width: 1.15em; font-size: 76px; line-height: .95; font-weight: 800; letter-spacing: -.05em; font-variant-numeric: tabular-nums; transition: color 200ms; }
.g div { flex: 1; }
.cr { display: flex; flex-direction: row-reverse; height: 10px; margin-top: 10px; }
i { flex: 1; margin-left: -.5px; background: var(--accent); transition: background-color 200ms; }
i[data-on] { opacity: 0; transform: translateY(30px) rotate(24deg); }
i[data-neuf] { animation: coupe 380ms 60ms backwards; }
@keyframes coupe { 0% { opacity: 1; transform: none; animation-timing-function: ease-out; } 25% { opacity: 1; transform: translateX(5px) rotate(4deg); animation-timing-function: cubic-bezier(.5, 0, .9, .6); } 80% { opacity: 1; } }
.g[data-court] b { color: var(--warn); }
.g[data-court] i { background: var(--warn); }
.g[data-plein] b { color: var(--alert); }${calme('.g')}`,
    },
    {
      id: 'bocal', name: 'Bocal', idea: 'Le quota est un bocal : chaque photo fait monter le niveau, qui clapote avant de se calmer.',
      html: jaugeHtml(`<div class="b" aria-hidden="true"><div class="l"><i></i></div></div><p><b><span class="n">14</span>/20</b>photos lues</p>`), js: jaugeJs,
      css: `${PLUS}
.g { display: flex; align-items: center; gap: 22px; }
.b { position: relative; width: 92px; height: 116px; border: 4px solid var(--ink); border-radius: 12px 12px 22px 22px; overflow: hidden; }
.b::before { content: ""; position: absolute; inset: 0 0 auto; height: 9px; background: var(--ink); }
.l { position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--p) * 88%); transition: height 700ms cubic-bezier(.3, 1.5, .5, 1); }
.l i { position: absolute; left: -60%; width: 220%; top: 0; height: 300px; border-radius: 44% 46% 0 0 / 14px 10px 0 0; background: var(--accent); }
.g[data-plein] .l i { background: var(--alert); }
.z:has(.plus:active) .l i { rotate: 5deg; }
.l i { transform-origin: 50% 0; transition: rotate 1200ms linear(0, 1.35 18%, .76 36%, 1.16 54%, .92 72%, 1.03 88%, 1), background-color 200ms; }
p { margin: 0; }
p b { display: block; font-size: 32px; letter-spacing: -.02em; }${calme('.g')}`,
    },
    {
      id: 'perle', name: 'Fil et perle', idea: 'Une perle porte le chiffre et glisse sur un fil : le compte est là où est la jauge.',
      html: jaugeHtml(`<div class="f"><i></i><b class="n">14</b></div><p><span>0</span><span>20 photos par mois</span></p>`), js: jaugeJs,
      css: `${PLUS}
.f { position: relative; height: 48px; margin: 0 22px; }
.f::before { content: ""; position: absolute; left: -22px; right: -22px; top: 23px; height: 2px; background: var(--muted); }
i { position: absolute; left: -22px; top: 21px; height: 6px; width: calc(var(--p) * 100% + 22px); background: var(--ink); transition: width 460ms cubic-bezier(.3, 1.4, .5, 1); }
.f b { position: absolute; left: calc(var(--p) * 100%); top: 2px; display: grid; place-items: center; width: 44px; height: 44px; margin-left: -22px; border-radius: 50%; background: var(--ink); color: var(--surface); font-variant-numeric: tabular-nums; transition: left 460ms cubic-bezier(.3, 1.4, .5, 1), background-color 200ms; }
.g[data-court] b { background: var(--warn); }
.g[data-plein] b { background: var(--alert); color: var(--alert-ink); }
p { display: flex; justify-content: space-between; margin: 4px 0 0; font-size: 14px; color: var(--muted); }${calme('.g')}`,
    },
    {
      id: 'anneau', name: 'Anneau', idea: 'Tient dans un coin d’écran : le chiffre au centre, la jauge autour. Vaut aussi pour un minuteur.',
      html: jaugeHtml(`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="v" cx="50" cy="50" r="42" pathLength="1"/></svg><p><b class="n">14</b>sur 20</p>`), js: jaugeJs,
      css: `${PLUS}
.z { justify-items: center; }
.plus { justify-self: center; }
.g { position: relative; width: 132px; height: 132px; }
svg { width: 100%; rotate: -90deg; fill: none; stroke: var(--line); stroke-width: 3; }
.v { stroke: var(--accent); stroke-width: 11; stroke-dasharray: var(--p) 1; transition: stroke-dasharray 520ms var(--ease), stroke 200ms; }
.g[data-court] .v { stroke: var(--warn); }
.g[data-plein] .v { stroke: var(--alert); }
.g[data-plein] { animation: serre 300ms cubic-bezier(.3, 1.8, .5, 1); }
p { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; margin: 0; font-size: 14px; }
p b { font-size: 38px; line-height: 1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
@keyframes serre { from { transform: scale(1.1); } }${calme('.g')}`,
    },
    {
      id: 'lettres', name: 'Dans les lettres', idea: 'Le texte est la jauge : les lettres pâles se remplissent d’encre de gauche à droite.',
      html: jaugeHtml(`<b aria-hidden="true"><span class="n">14</span> sur 20</b><p>photos lues ce mois-ci</p>`), js: jaugeJs,
      css: `${PLUS}
.g b { display: block; width: fit-content; font-size: clamp(48px, 15cqw, 66px); line-height: 1.1; font-weight: 800; letter-spacing: -.045em; font-variant-numeric: tabular-nums; --e: var(--ink); color: transparent; background: linear-gradient(var(--e), var(--e)) 0 0 / calc(var(--p) * 100%) 100% no-repeat, linear-gradient(var(--line), var(--line)); background-clip: text; -webkit-background-clip: text; transition: background-size 600ms cubic-bezier(.6, 0, .2, 1); }
.g[data-plein] b { --e: var(--alert); }
.g p { margin: 2px 0 0; }${calme('.g')}`,
    },
    {
      id: 'grains', name: 'Grains', idea: 'Vingt cases comme une plaque à biscuits : chaque photo laisse tomber un grain à sa place.',
      html: jaugeHtml(`<div class="cr" aria-hidden="true">${'<i></i>'.repeat(20)}</div><p><b class="n">14</b> / 20</p>`), js: jaugeJs,
      css: `${PLUS}
.g { display: flex; align-items: end; gap: 20px; }
.cr { display: grid; grid-template-columns: repeat(5, 22px); gap: 6px; }
i { width: 22px; height: 22px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--muted); }
i::before { content: ""; display: block; width: 22px; height: 22px; border-radius: 50%; background: var(--accent); transform: translateY(-40px); opacity: 0; }
i[data-on]::before { transform: none; opacity: 1; }
i[data-neuf]::before { animation: tombe 460ms cubic-bezier(.5, 0, .8, .5); }
.g[data-court] i:not([data-on]) { box-shadow: inset 0 0 0 3px var(--warn); }
.g[data-plein] i::before { background: var(--alert); }
p { margin: 0; font-size: 20px; }
p b { font-size: 34px; letter-spacing: -.02em; }
@keyframes tombe { from { transform: translateY(-90px); opacity: 1; } 62% { transform: scale(1.2, .74) translateY(4px); } 80% { transform: translateY(-5px); } }${calme('.g')}`,
    },
  ],
};

// Waits 6 s (--p from 0 to 1, data-e "va"), then says it is done (data-e "fait") with a button to run it again.
function chargeJs(root) {
  const g = root.querySelector('.g'), t = root.querySelector('.texte'), n = root.querySelector('.n'), r = root.querySelector('.r'), es = [...root.querySelectorAll('.et > *')];
  const M = ['Lecture de la page', 'Tri des ingrédients', 'Calcul des quantités'];
  let id;
  const lance = () => {
    const t0 = performance.now();
    let vu = -1;
    g.dataset.e = 'va'; g.setAttribute('aria-busy', 'true'); r.hidden = true;
    const pas = (x) => {
      const p = Math.min(1, Math.max(0, (x - t0) / 6000)), k = Math.min(2, Math.floor(p * 3));
      g.style.setProperty('--p', p);
      if (n) n.textContent = Math.floor(p * 100);
      if (k !== vu) { vu = k; if (t) t.textContent = `${M[k]}…`; }
      es.forEach((e, i) => { e.toggleAttribute('data-fait', i < Math.floor(p * es.length)); e.toggleAttribute('data-ici', i === Math.floor(p * es.length)); });
      if (p < 1) { id = requestAnimationFrame(pas); return; }
      g.dataset.e = 'fait'; g.setAttribute('aria-busy', 'false'); r.hidden = false;
      if (t) t.textContent = 'Recette prête';
    };
    id = requestAnimationFrame(pas);
  };
  r.addEventListener('click', lance);
  lance();
  return () => cancelAnimationFrame(id);
}
const chargeHtml = (dedans) => `<div class="g" aria-busy="true">${dedans}<div class="pied"><span class="texte" role="status">Lecture de la page…</span><button class="r" hidden>Refaire</button></div></div>`;
const PIED = `
.g { --p: 0; width: 100%; }
.pied { display: flex; align-items: center; justify-content: space-between; min-height: 44px; }
.r { min-height: 44px; padding: 0 4px; border: 0; background: none; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
[hidden] { display: none; }`;
const chargement = {
  id: 'chargement', name: 'Barre de chargement', size: 'm',
  spec: 'Contenu à 70 % d’opacité et trait de 3 px qui va et vient en 1,1 s.',
  trigger: 'attends six secondes pour voir la fin, puis « Refaire »',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un trait qui va et vient au-dessus du contenu atténué.',
      html: chargeHtml(`<i aria-hidden="true"></i><p class="c">Gratin de courgettes<br>4 personnes, 35 min</p>`), js: chargeJs,
      css: `${PIED}
i { display: block; height: 3px; background: var(--line); overflow: hidden; }
i::before { content: ""; display: block; width: 35%; height: 100%; background: var(--accent); animation: va 1.1s ease-in-out infinite alternate; }
.g[data-e=fait] i { visibility: hidden; }
.c { margin: 12px 0 4px; opacity: .7; }
.g[data-e=fait] .c { opacity: 1; }
@keyframes va { to { transform: translateX(186%); } }
@media (prefers-reduced-motion: reduce) { i::before { animation: souffle 1.6s linear infinite alternate; width: 100%; } }
@keyframes souffle { to { opacity: .3; } }`,
    },
    {
      id: 'etapes', name: 'Étapes dites', idea: 'Dit ce qui se passe : trois étapes se cochent l’une après l’autre, l’attente paraît plus courte.',
      html: `<div class="g" aria-busy="true"><ol class="et"><li>Lire la page</li><li>Trier les ingrédients</li><li>Calculer les quantités</li></ol><div class="pied"><span class="texte sr" role="status"></span><button class="r" hidden>Refaire</button></div></div>`,
      js: chargeJs,
      css: `${PIED}
.et { margin: 0; padding: 0; list-style: none; font-size: 18px; }
li { position: relative; padding: 9px 0 9px 36px; color: var(--muted); transition: color 200ms; }
li::before { content: ""; position: absolute; left: 5px; top: 17px; width: 12px; height: 12px; border: 2px solid var(--muted); border-radius: 50%; }
li:not(:last-child)::after { content: ""; position: absolute; left: 12px; top: 35px; height: 24px; border-left: 2px solid var(--line); }
li[data-ici] { color: var(--ink); font-weight: 700; }
li[data-ici]::before { border: 0; background: var(--accent); animation: bat 520ms ease-in-out infinite alternate; }
li[data-fait] { color: var(--ink); }
li[data-fait]::before { content: "✓"; left: 3px; top: 8px; width: auto; height: auto; border: 0; font-weight: 800; animation: coche 240ms cubic-bezier(.3, 2, .5, 1); }
li[data-fait]::after { border-color: var(--ink); }
@keyframes bat { to { transform: scale(1.5); } }
@keyframes coche { from { transform: scale(0); } }${SR}
@media (prefers-reduced-motion: reduce) { li::before { animation: none !important; } }`,
    },
    {
      id: 'fremit', name: 'Frémissement', idea: 'Une casserole sur le feu : les bulles montent, le couvercle danse, puis il se pose.',
      html: chargeHtml(`<div class="k" aria-hidden="true"><b></b><div>${'<i></i>'.repeat(7)}</div></div>`), js: chargeJs,
      css: `${PIED}
.pied { justify-content: center; gap: 16px; }
.k { position: relative; width: 150px; height: 118px; margin: 0 auto 6px; }
.k div { position: absolute; inset: 34px 0 0; border: 4px solid var(--ink); border-top: 0; border-radius: 4px 4px 20px 20px; overflow: hidden; background: linear-gradient(transparent 34%, color-mix(in srgb, var(--accent) 34%, transparent) 0); }
.k::before { content: ""; position: absolute; left: -17px; right: -17px; top: 46px; height: 9px; border-radius: 5px; background: linear-gradient(90deg, var(--ink) 17px, transparent 0 calc(100% - 17px), var(--ink) 0); }
i { position: absolute; bottom: -12px; left: calc(var(--x) * 1%); width: var(--t); height: var(--t); border-radius: 50%; background: var(--accent); animation: bulle var(--d) linear infinite; animation-delay: var(--w); }
i:nth-child(1) { --x: 10; --t: 10px; --d: 1.1s; --w: 0s; } i:nth-child(2) { --x: 26; --t: 15px; --d: 1.5s; --w: -.6s; } i:nth-child(3) { --x: 42; --t: 8px; --d: .9s; --w: -.3s; } i:nth-child(4) { --x: 54; --t: 13px; --d: 1.3s; --w: -.9s; } i:nth-child(5) { --x: 68; --t: 9px; --d: 1s; --w: -.5s; } i:nth-child(6) { --x: 80; --t: 14px; --d: 1.4s; --w: -.2s; } i:nth-child(7) { --x: 34; --t: 11px; --d: 1.2s; --w: -.8s; }
b { position: absolute; left: -6px; right: -6px; top: 24px; height: 10px; border-radius: 6px 6px 0 0; background: var(--ink); transform: translateY(-26px) rotate(-9deg); animation: danse 260ms ease-in-out infinite alternate; }
b::before { content: ""; position: absolute; left: 50%; top: -9px; width: 26px; height: 9px; margin-left: -13px; border-radius: 5px 5px 0 0; background: inherit; }
.g[data-e=fait] b { animation: none; transform: none; transition: transform 320ms cubic-bezier(.5, 0, .7, 1.4); }
.g[data-e=fait] i { animation-iteration-count: 1; opacity: 0; transition: opacity 300ms; }
@keyframes bulle { 80% { opacity: 1; } to { transform: translateY(-66px); opacity: 0; } }
@keyframes danse { to { transform: translateY(-20px) rotate(-6deg); } }
@media (prefers-reduced-motion: reduce) { i, b { animation: none; } i { bottom: calc(var(--x) * .5%); } }`,
    },
    {
      id: 'fil', name: 'Fil qui ondule', idea: 'Une onde court le long d’un fil et se tend en ligne droite quand c’est prêt.',
      html: chargeHtml(`<svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path/></svg>`),
      css: `${PIED}
svg { display: block; width: 100%; height: 56px; fill: none; stroke: var(--accent); stroke-width: 5; stroke-linecap: round; overflow: visible; }
path { vector-effect: non-scaling-stroke; transition: stroke 240ms; }
.g[data-e=fait] path { stroke: var(--ink); }
.texte { font-weight: 600; }`,
      js(root) {
        const g = root.querySelector('.g'), c = root.querySelector('path'), t = root.querySelector('.texte'), r = root.querySelector('.r'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let id;
        const trace = (h, d, tete) => { let s = ''; for (let x = 0; x <= 300; x += 5) { const k = Math.max(0, 1 - Math.abs(x - tete) / 95); s += `${x ? 'L' : 'M'}${x} ${(20 + Math.sin(x / 11 - d) * h * k * k).toFixed(1)}`; } c.setAttribute('d', s); };
        const lance = () => {
          const t0 = performance.now(); g.dataset.e = 'va'; g.setAttribute('aria-busy', 'true'); r.hidden = true; t.textContent = 'Lecture de la recette…';
          const pas = (x) => {
            const s = Math.max(0, (x - t0) / 1000);
            if (s < 6) trace(calme ? 8 : 19, calme ? 0 : s * 11, calme ? 50 + s * 34 : 150 - Math.cos(s * 2.1) * 150);
            else { const f = s - 6; trace(19 * Math.exp(-f * 6) * Math.cos(f * 26), 66, 150); if (g.dataset.e !== 'fait') { g.dataset.e = 'fait'; g.setAttribute('aria-busy', 'false'); r.hidden = false; t.textContent = 'Recette prête'; } if (f > 1) { trace(0, 0, 0); return; } }
            id = requestAnimationFrame(pas);
          };
          id = requestAnimationFrame(pas);
        };
        r.addEventListener('click', lance);
        lance();
        return () => cancelAnimationFrame(id);
      },
    },
    {
      id: 'paves', name: 'Au pas', idea: 'Huit pavés avancent d’un cran sec, sans glisser : une machine qui travaille, pas une attente molle.',
      html: chargeHtml(`<div class="et" aria-hidden="true">${'<i></i>'.repeat(8)}</div>`), js: chargeJs,
      css: `${PIED}
.et { display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; height: 40px; }
.et i { background: var(--sunken); box-shadow: inset 0 0 0 1.5px var(--line); }
.et i[data-fait] { background: var(--ink); box-shadow: none; }
.et i[data-ici] { background: var(--accent); box-shadow: none; animation: cligne 500ms steps(2, jump-none) infinite; }
.g[data-e=fait] .et i { background: var(--ok); }
.texte { font-weight: 600; }
@keyframes cligne { to { opacity: .25; } }
@media (prefers-reduced-motion: reduce) { .et i[data-ici] { animation: none; } }`,
    },
    {
      id: 'contour', name: 'Autour de la fiche', idea: 'Le trait fait le tour de la carte qui se prépare ; quand la boucle est fermée, elle est à toi.',
      html: chargeHtml(`<div class="k"><svg aria-hidden="true"><rect x="3" y="3" rx="10" pathLength="1"/></svg><b>Gratin de courgettes</b><span>4 personnes, 35 min</span></div>`), js: chargeJs,
      css: `${PIED}
.k { position: relative; display: grid; align-content: center; justify-items: center; height: 116px; background: var(--sunken); border-radius: 13px; transition: background-color 300ms; }
.k b { font-size: 20px; }
.k b, .k span { opacity: .62; transition: opacity 240ms; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--accent); stroke-width: 6; }
rect { width: calc(100% - 6px); height: calc(100% - 6px); stroke-dasharray: var(--p) 1.01; }
.g[data-e=fait] .k { background: none; animation: pose 320ms cubic-bezier(.3, 1.8, .5, 1); }
.g[data-e=fait] :is(b, span) { opacity: 1; }
@keyframes pose { from { transform: scale(.96); } }${calme('.k')}`,
    },
    {
      id: 'revele', name: 'Page qui se lit', idea: 'Une ligne descend la fiche et laisse derrière elle le vrai contenu : on commence à lire avant la fin.',
      html: chargeHtml(`<div class="k"><ul><li>1 kg de courgettes</li><li>20 cl de crème</li><li>100 g de comté</li><li>1 gousse d’ail</li></ul><i aria-hidden="true"></i></div>`), js: chargeJs,
      css: `${PIED}
.k { position: relative; }
ul { margin: 0; padding: 0; list-style: none; font-size: 17px; clip-path: inset(0 0 calc(100% - var(--p) * 100%) 0); }
li { height: 34px; line-height: 34px; }
.k::before { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(transparent 0 10px, var(--line) 10px 24px, transparent 24px 34px); clip-path: inset(calc(var(--p) * 100%) 34% 0 0); }
i { position: absolute; left: 0; right: 0; top: calc(var(--p) * 100%); height: 4px; margin-top: -2px; background: var(--accent); transition: opacity 260ms, scale 260ms var(--ease); }
.g[data-e=fait] i { opacity: 0; scale: 0 1; }`,
    },
    {
      id: 'pourcent', name: 'Grand chiffre', idea: 'Le pourcentage occupe toute la place et s’alourdit en avançant : visible depuis l’autre bout de la cuisine.',
      html: chargeHtml(`<div class="k" aria-hidden="true"><b class="n">0</b><em>%</em></div>`), js: chargeJs,
      css: `${PIED}
.pied { justify-content: center; gap: 16px; }
.k { display: flex; align-items: baseline; justify-content: center; font-variant-numeric: tabular-nums; line-height: .95; }
.n { min-width: 1.75em; margin-left: -56px; text-align: right; font-size: 108px; letter-spacing: -.06em; font-weight: calc(200 + var(--p) * 700); }
em { font-style: normal; font-size: 38px; margin-left: 10px; color: var(--muted); }
.g[data-e=fait] .k { animation: atterrit 360ms cubic-bezier(.3, 1.8, .5, 1); color: var(--ok); }
.g[data-e=fait] em { color: inherit; }
@keyframes atterrit { from { transform: scale(1.12); } }${calme('.k')}`,
    },
  ],
};

// The voice is simulated: every 90 ms --v (0 to 1) and --v1 to --v5 change. Replace "voix" with the real level.
function niveauJs(root) {
  const n = root.querySelector('.n'), b = root.querySelector('.b');
  let id, k = 0, on = true;
  const pas = () => {
    k++;
    const phrase = Math.sin(k / 9) > -0.35 ? 1 : 0.06, voix = on ? phrase * (0.35 + 0.65 * Math.abs(Math.sin(k * 0.9) * Math.cos(k * 0.37))) : 0;
    n.style.setProperty('--v', voix.toFixed(2));
    for (let i = 1; i <= 5; i++) n.style.setProperty(`--v${i}`, (voix * (0.45 + 0.55 * Math.abs(Math.sin(k * 0.8 + i * 1.7)))).toFixed(2));
    n.dispatchEvent(new CustomEvent('niveau', { detail: voix }));
  };
  const bascule = (y) => { on = y; n.toggleAttribute('data-coupe', !y); b.setAttribute('aria-pressed', y); b.textContent = y ? 'Couper le micro' : 'Parler'; clearInterval(id); if (y) id = setInterval(pas, 90); else pas(); };
  b.addEventListener('click', () => bascule(!on));
  bascule(true);
  return () => clearInterval(id);
}
const niveauHtml = (dedans) => `<div class="z"><div class="n" role="img" aria-label="Niveau de la voix">${dedans}</div><button class="b" aria-pressed="true">Couper le micro</button></div>`;
const MICRO = `
.z { display: grid; justify-items: center; gap: 14px; width: 100%; }
.n { --v: 0; }
.b { min-height: 44px; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; cursor: pointer; }`;
const niveau = {
  id: 'niveau', name: 'Niveau sonore', size: 's',
  spec: 'Cinq barres dont la hauteur suit la voix, toutes les 90 ms.',
  trigger: 'la voix est simulée ; coupe le micro puis reparle',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Cinq barres qui suivent la voix.',
      html: niveauHtml('<i></i><i></i><i></i><i></i><i></i>'), js: niveauJs,
      css: `${MICRO}
.n { display: flex; align-items: center; gap: 5px; height: 56px; }
i { width: 6px; height: 100%; border-radius: 3px; background: var(--accent); transform: scaleY(calc(.12 + var(--h, 0) * .88)); transition: transform 90ms linear; }
i:nth-child(1) { --h: var(--v1, 0); } i:nth-child(2) { --h: var(--v2, 0); } i:nth-child(3) { --h: var(--v3, 0); } i:nth-child(4) { --h: var(--v4, 0); } i:nth-child(5) { --h: var(--v5, 0); }
.n[data-coupe] i { background: var(--muted); }${calme('.n')}`,
    },
    {
      id: 'trace', name: 'Trace', idea: 'Garde les trois dernières secondes à l’écran : on voit que sa phrase a bien été entendue.',
      html: niveauHtml('<canvas></canvas>'),
      css: `${MICRO}
.n { width: 100%; height: 64px; color: var(--ink); border-bottom: 1.5px solid var(--line); }
canvas { display: block; width: 100%; height: 100%; }
.n[data-coupe] { color: var(--muted); }${calme('.n')}`,
      js(root) {
        const n = root.querySelector('.n'), b = root.querySelector('.b'), c = root.querySelector('canvas'), x = c.getContext('2d');
        const M = [];
        let id, k = 0;
        // Simulated voice: replace "voix" with the real level.
        const pas = () => {
          k++;
          const voix = (Math.sin(k / 9) > -0.35 ? 1 : 0.05) * (0.3 + 0.7 * Math.abs(Math.sin(k * 0.9) * Math.cos(k * 0.37)));
          const d = devicePixelRatio, l = c.clientWidth, h = c.clientHeight, max = Math.floor(l / 7);
          M.push(voix); while (M.length > max) M.shift();
          c.width = l * d; c.height = h * d; x.scale(d, d); x.fillStyle = getComputedStyle(n).color;
          M.forEach((v, i) => { const e = Math.max(3, v * h * 0.92); x.fillRect(l - (M.length - i) * 7, (h - e) / 2, 4, e); });
        };
        const bascule = (y) => { n.toggleAttribute('data-coupe', !y); b.setAttribute('aria-pressed', y); b.textContent = y ? 'Couper le micro' : 'Parler'; clearInterval(id); if (y) { M.length = 0; id = setInterval(pas, 90); } };
        b.addEventListener('click', () => bascule(b.getAttribute('aria-pressed') !== 'true'));
        bascule(true);
        return () => clearInterval(id);
      },
    },
    {
      id: 'corde', name: 'Corde', idea: 'Une corde tendue vibre avec la voix et redevient droite au silence : calme, presque musical.',
      html: niveauHtml('<svg viewBox="0 0 240 70" preserveAspectRatio="none"><path/></svg>'),
      css: `${MICRO}
.n { width: 100%; height: 70px; border-inline: 5px solid var(--ink); }
svg { display: block; width: 100%; height: 100%; fill: none; stroke: var(--accent); stroke-width: 3; }
path { vector-effect: non-scaling-stroke; }
.n[data-coupe] svg { stroke: var(--muted); }${calme('.n')}`,
      js(root) {
        const n = root.querySelector('.n'), b = root.querySelector('.b'), p = root.querySelector('path'), lent = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let id, on = true, a = 0;
        // Simulated voice: replace "voix" with the real level.
        const pas = (t) => {
          const k = t / 90, voix = on ? (Math.sin(k / 9) > -0.35 ? 1 : 0) * (0.3 + 0.7 * Math.abs(Math.sin(k * 0.45))) : 0;
          a += (voix - a) * 0.12;
          const s = lent ? 1 : Math.sin(t / 28), u = lent ? 0 : Math.cos(t / 19);
          let d = 'M0 35';
          for (let x = 6; x <= 240; x += 6) { const e = x / 240 * Math.PI; d += `L${x} ${(35 + a * 30 * (Math.sin(e * 2) * s * 0.62 + Math.sin(e * 5) * u * 0.38)).toFixed(1)}`; }
          p.setAttribute('d', d);
          id = requestAnimationFrame(pas);
        };
        b.addEventListener('click', () => { on = !on; n.toggleAttribute('data-coupe', !on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Couper le micro' : 'Parler'; });
        id = requestAnimationFrame(pas);
        return () => cancelAnimationFrame(id);
      },
    },
    {
      id: 'galet', name: 'Galet', idea: 'Une seule forme molle qui gonfle avec la voix : une présence qui écoute, pas un appareil.',
      html: niveauHtml('<i></i>'), js: niveauJs,
      css: `${MICRO}
.n { display: grid; place-items: center; width: 100px; height: 100px; }
i { width: 88px; height: 88px; background: var(--accent); border-radius: calc(50% + var(--v1, 0) * 16%) calc(50% - var(--v2, 0) * 26%) calc(50% + var(--v3, 0) * 16%) calc(50% - var(--v4, 0) * 26%); transform: scale(calc(.55 + var(--v) * .55)) rotate(calc(var(--v3, 0) * 24deg)); transition: transform 180ms ease-out, border-radius 180ms ease-out, background-color 200ms; }
.n[data-coupe] i { background: none; box-shadow: inset 0 0 0 4px var(--muted); }
@media (prefers-reduced-motion: reduce) { i { transform: none; opacity: calc(.4 + var(--v) * .6); } }`,
    },
    {
      id: 'diodes', name: 'Diodes', idea: 'Cinq colonnes de points qui s’allument net, sans glisser : précis comme une table de mixage.',
      html: niveauHtml('<i></i><i></i><i></i><i></i><i></i>'), js: niveauJs,
      css: `${MICRO}
.n { display: flex; gap: 6px; height: 84px; }
i { position: relative; width: 12px; height: 84px; }
i::before, i::after { content: ""; position: absolute; inset: 0; background: radial-gradient(circle, var(--line) 5px, transparent 5.6px) 0 0 / 12px 12px; }
i::after { background-image: radial-gradient(circle, var(--ink) 5px, transparent 5.6px); clip-path: inset(calc(84px - round(down, var(--h, 0) * 84px + 12px, 12px)) 0 0 0); }
i:nth-child(1) { --h: var(--v1, 0); } i:nth-child(2) { --h: var(--v2, 0); } i:nth-child(3) { --h: var(--v3, 0); } i:nth-child(4) { --h: var(--v4, 0); } i:nth-child(5) { --h: var(--v5, 0); }
.n[data-coupe] i::after { opacity: .45; }${calme('.n')}`,
    },
    {
      id: 'mots', name: 'Mots qui pèsent', idea: 'Le niveau se lit dans la transcription : un mot dit fort s’écrit plus gros.',
      html: niveauHtml('<p></p>').replace('role="img" aria-label="Niveau de la voix"', 'aria-label="Ce que tu dis"'),
      css: `${MICRO}
.n { width: 100%; height: 100px; display: flex; align-items: center; overflow: hidden; }
p { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .4em; margin: 0; line-height: 1.25; }
span { display: inline-block; font-size: calc(15px + var(--f) * 21px); font-weight: calc(400 + var(--f) * 450); letter-spacing: -.01em; animation: dit 200ms cubic-bezier(.3, 1.8, .5, 1); }
.n[data-coupe] { color: var(--muted); }
@keyframes dit { from { transform: scale(.5); opacity: 0; } }${calme('.n')}`,
      js(root) {
        const n = root.querySelector('.n'), p = root.querySelector('p'), b = root.querySelector('.b');
        // Each word comes with its loudness; the real ones come from the transcription.
        const M = [['ajoute', 0.3], ['des', 0], ['courgettes', 0.9], ['et', 0], ['beaucoup', 1], ['de', 0], ['crème', 0.6]];
        let id, k = 0;
        const pas = () => {
          if (k > M.length + 3) { k = 0; p.replaceChildren(); }
          if (k < M.length) { const s = document.createElement('span'); s.textContent = M[k][0]; s.style.setProperty('--f', M[k][1]); p.append(s); }
          k++;
        };
        const bascule = (y) => { n.toggleAttribute('data-coupe', !y); b.setAttribute('aria-pressed', y); b.textContent = y ? 'Couper le micro' : 'Parler'; clearInterval(id); if (y) id = setInterval(pas, 380); };
        b.addEventListener('click', () => bascule(b.getAttribute('aria-pressed') !== 'true'));
        pas(); bascule(true);
        return () => clearInterval(id);
      },
    },
    {
      id: 'arcs', name: 'Arcs', idea: 'Trois arcs partent du micro selon la force de la voix : trop loin, un seul s’allume.',
      html: niveauHtml('<svg viewBox="0 0 120 80"><circle cx="18" cy="40" r="11"/><path d="M38 22a26 26 0 0 1 0 36"/><path d="M55 11a42 42 0 0 1 0 58"/><path d="M72 0a58 58 0 0 1 0 80"/></svg>'), js: niveauJs,
      css: `${MICRO}
svg { width: 138px; height: 92px; fill: none; stroke: var(--ink); stroke-width: 7; stroke-linecap: round; overflow: visible; }
circle { fill: var(--accent); stroke: none; }
path { transition: opacity 120ms; opacity: calc(.14 + clamp(0, (var(--v) - var(--s)) * 9, 1) * .86); }
path:nth-child(2) { --s: .06; }
path:nth-child(3) { --s: .38; }
path:nth-child(4) { --s: .64; }
.n[data-coupe] circle { fill: var(--muted); }${calme('.n')}`,
    },
    {
      id: 'aiguille', name: 'Aiguille', idea: 'Un vieux cadran de magnétophone : l’aiguille a du poids, elle retarde et retombe.',
      html: niveauHtml('<svg viewBox="0 0 140 86"><path class="c" d="M16 62A68 68 0 0 1 96 20"/><path class="c f" d="M102 23A68 68 0 0 1 124 62"/><path class="a" d="M70 84V26"/></svg>'), js: niveauJs,
      css: `${MICRO}
.n { width: 158px; padding: 10px 8px 0; border: 2.5px solid var(--ink); border-radius: calc(var(--r) + 4px); overflow: hidden; }
svg { display: block; width: 100%; fill: none; stroke: var(--ink); stroke-width: 5; }
.f { stroke: var(--alert); }
.a { stroke-width: 3.5; transform-origin: 70px 84px; transform: rotate(calc(-52deg + var(--v) * 104deg)); transition: transform 420ms cubic-bezier(.25, 1.1, .4, 1); }
.n[data-coupe] { opacity: .6; }${calme('.n')}`,
    },
  ],
};

export default {
  id: 'retours', label: 'Retours et messages',
  items: [message, avertissement, resume, confirmation, annulation, jauge, chargement, niveau],
};
