// Section 1 of the inventory: dots, counters, initials, radios, step marks. Helpers only build strings: each variant stays alone once copied.
const rm = (c) => `\n@media (prefers-reduced-motion: reduce) { ${c}, ${c}::before, ${c}::after, ${c} *, ${c} *::before, ${c} *::after { animation: none !important; transition: none !important; } }`;

// ---- Ruban des sept jours
const JOURS = [['L', 'Lundi', 35], ['M', 'Mardi', 50], ['M', 'Mercredi', 0], ['J', 'Jeudi', 40], ['V', 'Vendredi', 20], ['S', 'Samedi', 0], ['D', 'Dimanche', 0]];
const jours = (f, extra = '') => `<div class="w" role="group" aria-label="Réunions prévues cette semaine">
${JOURS.map((d, i) => `  <button class="d" style="--i:${i}" aria-pressed="${!!d[2]}" aria-label="${d[1]}"${i === 3 ? ' aria-current="date"' : ''}>${f(d, i)}</button>`).join('\n')}${extra}
</div>`;
const W = `
.w { display: grid; grid-template-columns: repeat(7, 1fr); width: min(100%, 336px); }
.d { position: relative; display: grid; justify-items: center; align-content: center; gap: 8px; min-height: 60px; padding: 0; border: 0; background: none; cursor: pointer; }
.d[aria-current] span { text-decoration: underline 2.5px; text-underline-offset: 5px; font-weight: 700; }`;
const bascule = (root) => {
  root.querySelectorAll('[aria-pressed]').forEach((b) => b.addEventListener('click', () => {
    b.style.setProperty('--i', 0);
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  }));
};

const ruban = {
  id: 'ruban', name: 'Ruban des sept jours', size: 'm',
  spec: 'Un cercle de 12 px par jour : vide, ou rempli à l’accent quand une réunion est prévue. Les pleins rebondissent l’un après l’autre.',
  trigger: 'touche un jour pour le remplir ou le vider',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un cercle vide ou plein, avec un petit rebond décalé.',
      html: jours((d) => `<i></i><span>${d[0]}</span>`),
      css: `${W}
.d i { width: 12px; height: 12px; border: 1.5px solid var(--ink); border-radius: 50%; }
.d[aria-pressed=true] i { background: var(--accent); border-color: var(--accent); animation: rebond 240ms var(--ease) calc(var(--i) * 55ms) backwards; }
@keyframes rebond { 50% { transform: scale(1.12); } }${rm('.w')}`,
      js: bascule,
    },
    {
      id: 'pions', name: 'Pions', idea: 'Une place vide en pointillé, puis un pion posé qui vacille avant de se caler.',
      html: jours((d) => `<i></i><span>${d[0]}</span>`),
      css: `${W}
.d i { position: relative; width: 34px; height: 34px; border: 1.5px dashed var(--muted); border-radius: 50%; }
.d[aria-pressed=true] i { border: 2px solid var(--ink); animation: pose 620ms ease-out calc(var(--i) * 80ms) backwards; }
.d[aria-pressed=true] i::before { content: ""; position: absolute; inset: 5px; border-radius: 50%; background: var(--accent); }
@keyframes pose { 0% { transform: translateY(-26px) rotateX(0); opacity: 0; } 35% { transform: rotateX(68deg); opacity: 1; } 55% { transform: rotateX(-46deg); } 72% { transform: rotateX(28deg); } 87% { transform: rotateX(-12deg); } }${rm('.w')}`,
      js: bascule,
    },
    {
      id: 'temps', name: 'Temps de réunion', idea: 'La hauteur dit combien de temps on passe en réunion : la journée chargée saute aux yeux.',
      html: jours((d) => `<small>${d[2] || 30}</small><i style="--h:${(d[2] || 30) * 1.5}px"></i><span>${d[0]}</span>`),
      css: `${W}
.d { height: 140px; align-content: end; gap: 5px; }
.d i { width: 24px; height: 3px; background: var(--muted); transition: height 340ms cubic-bezier(.3, 1.6, .5, 1), background-color 160ms; }
.d small { font-size: 13px; font-variant-numeric: tabular-nums; visibility: hidden; }
.d[aria-pressed=true] small { visibility: visible; }
.d[aria-pressed=true] i { height: var(--h); background: var(--accent); animation: pousse 460ms cubic-bezier(.3, 1.5, .5, 1) calc(var(--i) * 60ms) backwards; }
@keyframes pousse { from { height: 3px; } }${rm('.w')}`,
      js: bascule,
    },
    {
      id: 'soude', name: 'Jours soudés', idea: 'Les jours prévus qui se suivent ne font qu’un : on voit d’abord les trous.',
      html: jours((d) => `<span>${d[0]}</span>`),
      css: `${W}
.d::before { content: ""; position: absolute; inset: 11px 4px; border-radius: 19px; background: var(--accent); transform: scaleX(0); transform-origin: 0 50%; transition: transform 300ms var(--ease), inset 220ms var(--ease), border-radius 220ms; }
.d[aria-pressed=true]::before { transform: none; animation: file 260ms linear calc(var(--i) * 110ms) backwards; }
.d[aria-pressed=true] + .d[aria-pressed=true]::before { left: -1px; border-top-left-radius: 0; border-bottom-left-radius: 0; }
.d[aria-pressed=true]:has(+ .d[aria-pressed=true])::before { right: 0; border-top-right-radius: 0; border-bottom-right-radius: 0; }
.d span { position: relative; font-weight: 600; }
.d[aria-pressed=true] span { color: var(--accent-ink); animation: encre 1ms linear calc(var(--i) * 110ms + 120ms) backwards; }
@keyframes encre { from, to { color: var(--ink); } }
@keyframes file { from { transform: scaleX(0); } }${rm('.w')}`,
      js: bascule,
    },
    {
      id: 'lettres', name: 'Lettres pleines', idea: 'La lettre est la marque : la case s’enfonce comme une touche et noircit d’un coup sec.',
      html: jours((d) => `<span>${d[0]}</span>`),
      css: `${W}
.w { gap: 4px; }
.d { min-height: 48px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.d::before { content: ""; position: absolute; inset: -1px; background: var(--ink); opacity: 0; }
.d[aria-pressed=true] { animation: touche 200ms cubic-bezier(.2, 1.8, .4, 1) calc(var(--i) * 70ms) backwards; }
.d:active { transform: translateY(3px) scale(.94); }
.d[aria-pressed=true]::before { opacity: 1; animation: noir 1ms calc(var(--i) * 70ms) backwards; }
.d span { position: relative; font-size: 18px; font-weight: 700; }
.d[aria-pressed=true] span { color: var(--surface); animation: encre 1ms linear calc(var(--i) * 70ms) backwards; }
@keyframes encre { from, to { color: var(--ink); } }
@keyframes noir { from { opacity: 0; } }
@keyframes touche { from { transform: translateY(6px) scale(.88); } }${rm('.w')}`,
      js: bascule,
    },
    {
      id: 'boulier', name: 'Boulier', idea: 'La perle monte quand le jour est réglé : on lit la position, pas seulement la couleur.',
      html: jours((d) => `<i></i><span>${d[0]}</span>`),
      css: `${W}
.w { border-top: 3px solid var(--ink); }
.d { padding: 0 0 6px; align-content: start; }
.d i { position: relative; width: 24px; height: 76px; }
.d i::before { content: ""; position: absolute; left: 11px; top: 0; bottom: 0; width: 2px; background: var(--line); }
.d i::after { content: ""; position: absolute; left: 0; top: 3px; width: 24px; height: 18px; border: 1.5px solid var(--ink); border-radius: 9px; background: var(--surface); transform: translateY(52px); transition: transform 380ms cubic-bezier(.3, 1.45, .5, 1), background-color 200ms; }
.d[aria-pressed=true] i::after { transform: none; background: var(--accent); animation: glisse 520ms cubic-bezier(.3, 1.35, .5, 1) calc(var(--i) * 70ms) backwards; }
@keyframes glisse { from { transform: translateY(52px); background: var(--surface); } }${rm('.w')}`,
      js: bascule,
    },
    {
      id: 'demi-journees', name: 'Matin et après-midi', idea: 'Deux moitiés par jour : celle du haut pour le matin, celle du bas pour l’après-midi.',
      html: jours((d) => `<i></i><i></i><span>${d[0]}</span>`).replace(/ aria-pressed="(true|false)" aria-label="(\w+)"/g, (_, on, j) => { const n = on === 'true' ? (j === 'Mardi' ? 2 : 1) : 0; return ` data-n="${n}" data-j="${j}" aria-label="${j} : ${['rien de prévu', 'après-midi prévu', 'matin et après-midi prévus'][n]}"`; }),
      css: `${W}
.d { gap: 3px; }
.d i { position: relative; width: 34px; height: 16px; border-radius: 17px 17px 0 0; background: var(--sunken); box-shadow: inset 0 0 0 1.5px var(--line); overflow: hidden; }
.d i + i { border-radius: 0 0 17px 17px; margin-bottom: 6px; }
.d i::before { content: ""; position: absolute; inset: 0; background: var(--accent); transform: translateY(101%); transition: transform 280ms var(--ease); }
.d i + i::before { transform: translateY(-101%); }
.d[data-n="2"] i::before, .d[data-n="1"] i + i::before { transform: none; }${rm('.w')}`,
      js(root) {
        const said = ['rien de prévu', 'après-midi prévu', 'matin et après-midi prévus'];
        root.querySelectorAll('.d').forEach((b) => b.addEventListener('click', () => {
          b.dataset.n = (Number(b.dataset.n) + 1) % 3;
          b.setAttribute('aria-label', `${b.dataset.j} : ${said[b.dataset.n]}`);
        }));
      },
    },
    {
      id: 'entoure', name: 'Entouré au crayon', idea: 'Comme sur le calendrier du mur : la date prévue est entourée d’un trait à la main.',
      html: jours((d, i) => `<svg viewBox="0 0 44 44" aria-hidden="true"><path pathLength="1" d="M33 7C22 1 6 7 5 21s13 19 24 15 13-19 6-26S15 4 9 12"/></svg><span>${21 + i}</span>`),
      css: `${W}
.d { min-height: 52px; }
.d svg { position: absolute; width: 46px; height: 46px; fill: none; stroke: var(--accent); stroke-width: 2.6; stroke-linecap: round; }
.d:nth-child(even) svg { transform: rotate(70deg); }
.d path { stroke-dasharray: 1.02; stroke-dashoffset: 1.02; opacity: 0; transition: stroke-dashoffset 260ms ease-in, opacity 0s 240ms; }
.d[aria-pressed=true] path { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 480ms ease-in-out; animation: trace 480ms ease-in-out calc(var(--i) * 160ms) backwards; }
.d span { font-size: 18px; font-variant-numeric: tabular-nums; }
.d[aria-current] span { text-decoration-thickness: 2px; text-underline-offset: 2px; }
@keyframes trace { from { stroke-dashoffset: 1.02; opacity: 0; } 1% { opacity: 1; } }${rm('.w')}`,
      js: bascule,
    },
    {
      id: 'ronde', name: 'Table ronde', idea: 'La semaine en cercle, le total au milieu : chaque réunion prévue sort du total et rejoint sa place.',
      html: jours((d) => `<span>${d[0]}</span>`, '\n  <p><b>4</b> réunions<br>prévues</p>').replace(/--i:(\d)/g, '--i:$1;--a:$1'),
      css: `
.w { position: relative; width: 236px; height: 236px; }
.d { position: absolute; left: 94px; top: 94px; width: 48px; height: 48px; padding: 0; border: 1.5px dashed var(--muted); border-radius: 50%; background: var(--surface); font-weight: 600; cursor: pointer; transform: rotate(calc(var(--a) * 51.43deg)) translateY(-92px) rotate(calc(var(--a) * -51.43deg)); transition: background-color 180ms, color 180ms; animation: sort 560ms cubic-bezier(.3, 1.3, .5, 1) calc(var(--i) * 40ms) backwards; }
.d[aria-pressed=true] { border: 1.5px solid var(--accent); background: var(--accent); color: var(--accent-ink); }
.d[aria-current] span { text-decoration: underline 2.5px; text-underline-offset: 4px; }
.w p { position: absolute; inset: 62px; display: grid; place-content: center; margin: 0; text-align: center; font-size: 14px; line-height: 1.25; }
.w b { font-size: 44px; line-height: 1; }
.d[data-pose] { animation: none; }
.d[data-pose="1"] { z-index: 1; animation: pose 340ms cubic-bezier(.3, 1.3, .5, 1); }
@keyframes pose { from { transform: rotate(calc(var(--a) * 51.43deg)) translateY(-30px) rotate(calc(var(--a) * -51.43deg)) scale(.4); } }
@keyframes sort { from { transform: rotate(calc(var(--a) * 51.43deg - 120deg)) translateY(0) rotate(calc(var(--a) * -51.43deg + 120deg)); opacity: 0; } }${rm('.w')}`,
      js(root) {
        const n = root.querySelector('b');
        root.querySelectorAll('.d').forEach((b) => b.addEventListener('click', () => {
          const on = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', on);
          b.dataset.pose = +on;
          n.textContent = root.querySelectorAll('.d[aria-pressed=true]').length;
        }));
      },
    },
  ],
};

// ---- Point d'écoute
const ecoute = (root) => {
  const b = root.querySelector('.b'), t = b.querySelector('span');
  b.addEventListener('click', () => {
    b.toggleAttribute('data-ouvert');
    t.textContent = b.hasAttribute('data-ouvert') ? 'J’écoute' : 'Micro coupé';
  });
};
const B = `
.b { display: inline-flex; align-items: center; gap: 12px; min-width: 164px; min-height: 48px; padding: 0 16px; border: 1.5px solid var(--line); border-radius: var(--r); background: none; cursor: pointer; }`;
const ecouter = {
  id: 'ecoute', name: 'Point d’écoute', size: 's',
  spec: 'Un disque neutre de 11 px dans la commande vocale du mode pas à pas. Il prend la couleur d’alerte quand le micro écoute.',
  trigger: 'touche le bouton pour ouvrir puis couper le micro',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Le disque change de couleur, sans bouger.',
      html: '<button class="b"><i></i><span>Micro coupé</span></button>',
      css: `${B}
.b i { width: 11px; height: 11px; border-radius: 50%; background: var(--muted); }
.b[data-ouvert] i { background: var(--alert); }`,
      js: ecoute,
    },
    {
      id: 'paupiere', name: 'Paupière', idea: 'Un trait fermé qui s’ouvre en rond et cligne : l’état se lit même sans la couleur.',
      html: '<button class="b"><i></i><span>Micro coupé</span></button>',
      css: `${B}
.b i { width: 24px; height: 24px; border-radius: 50%; background: var(--alert); clip-path: inset(10.5px 0 round 2px); transition: clip-path 260ms cubic-bezier(.3, 1.6, .5, 1), background-color 160ms; }
.b:not([data-ouvert]) i { background: var(--ink); }
.b[data-ouvert] i { clip-path: inset(0 0 round 12px); animation: cligne 3.2s linear 900ms infinite; }
@keyframes cligne { 0%, 92%, 100% { transform: none; } 96% { transform: scaleY(.12); } }${rm('.b')}`,
      js: ecoute,
    },
    {
      id: 'barres', name: 'Cinq barres', idea: 'Cinq points au repos ; ils se dressent en barres et dansent : on voit que la voix est entendue.',
      html: '<button class="b"><i><u></u><u></u><u></u><u></u><u></u></i><span>Micro coupé</span></button>',
      css: `${B}
.b i { display: flex; align-items: center; gap: 3px; width: 34px; height: 26px; }
.b u { flex: 1; height: 5px; border-radius: 3px; background: var(--muted); transition: height 260ms var(--ease); }
.b[data-ouvert] u { height: 100%; background: var(--alert); transform: scaleY(.3); animation: voix 700ms ease-in-out infinite alternate; }
.b u:nth-child(2) { animation-delay: -520ms !important; } .b u:nth-child(3) { animation-delay: -190ms !important; } .b u:nth-child(4) { animation-delay: -830ms !important; } .b u:nth-child(5) { animation-delay: -350ms !important; }
@keyframes voix { to { transform: scaleY(1); } }${rm('.b')}`,
      js: ecoute,
    },
    {
      id: 'ricochets', name: 'Ricochets', idea: 'Des ronds partent du point comme sur l’eau : le micro attend un son.',
      html: '<button class="b"><i></i><span>Micro coupé</span></button>',
      css: `${B}
.b { gap: 22px; padding-left: 26px; }
.b i { position: relative; width: 11px; height: 11px; border-radius: 50%; background: var(--muted); }
.b i::before, .b i::after { content: ""; position: absolute; inset: -14px; border: 1.5px solid var(--alert); border-radius: 50%; transform: scale(.28); opacity: 0; }
.b:not([data-ouvert]) i::before { border-color: var(--muted); transform: scale(.66); opacity: 1; }
.b[data-ouvert] i { background: var(--alert); }
.b[data-ouvert] i::before, .b[data-ouvert] i::after { animation: rond 2s cubic-bezier(.2, .6, .4, 1) infinite; }
.b[data-ouvert] i::after { animation-delay: 1s; }
@keyframes rond { 0% { opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .b[data-ouvert] i::before, .b[data-ouvert] i::after { animation: none; opacity: 1; transform: scale(.75); } }`,
      js: ecoute,
    },
    {
      id: 'magneto', name: 'Magnétophone', idea: 'Le rond devient un carré « arrêter » et le temps d’écoute défile à côté.',
      html: '<button class="b" aria-label="Parler : ouvrir le micro"><i></i><span>Parler</span></button>',
      css: `${B}
.b { min-width: 132px; border-color: var(--ink); border-radius: 24px; }
.b i { width: 20px; height: 20px; border-radius: 10px; background: var(--alert); transition: border-radius 180ms, transform 180ms var(--ease); }
.b[data-ouvert] i { border-radius: 3px; transform: scale(.85) rotate(90deg); }
.b span { font-weight: 600; font-variant-numeric: tabular-nums; }${rm('.b')}`,
      js(root) {
        const b = root.querySelector('.b'), t = b.querySelector('span');
        let tick;
        b.addEventListener('click', () => {
          const on = b.toggleAttribute('data-ouvert');
          clearInterval(tick);
          b.setAttribute('aria-label', on ? 'Couper le micro' : 'Parler : ouvrir le micro');
          let s = 0;
          t.textContent = on ? '0:00' : 'Parler';
          if (on) tick = setInterval(() => { s += 1; t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
        });
        return () => clearInterval(tick);
      },
    },
    {
      id: 'barre', name: 'Micro barré', idea: 'Le dessin que tout le monde connaît : barré, il n’entend rien ; le trait se retire et le micro se remplit de ta voix.',
      html: '<button class="b"><svg viewBox="0 0 24 24" aria-hidden="true"><rect class="f" x="9" y="3" width="6" height="11" rx="3"/><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/><path class="y" pathLength="1" d="M4.5 3.5 19.5 20.5"/><path class="x" pathLength="1" d="M4.5 3.5 19.5 20.5"/></svg><span>Micro coupé</span></button>',
      css: `
.b { display: grid; gap: 4px; justify-items: center; min-width: 164px; padding: 8px 16px 10px; border: 0; border-radius: var(--r); background: none; cursor: pointer; }
.b svg { width: 60px; height: 60px; fill: none; stroke: var(--ink); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.b .f { fill: var(--alert); stroke: none; clip-path: inset(100% 0 0); }
.b .x, .b .y { stroke-dasharray: 1 2; transition: stroke-dashoffset 320ms cubic-bezier(.6, 0, .2, 1); }
.b .y { stroke: var(--surface); stroke-width: 4.5; }
.b[data-ouvert] .x, .b[data-ouvert] .y { stroke-dashoffset: 1.1; }
.b[data-ouvert] span { font-weight: 700; }
.b[data-ouvert] .f { clip-path: inset(40% 0 0); animation: voix 1.3s 240ms ease-in-out infinite alternate backwards; }
@keyframes voix { 0% { clip-path: inset(92% 0 0); } 22% { clip-path: inset(38% 0 0); } 40% { clip-path: inset(64% 0 0); } 66% { clip-path: inset(8% 0 0); } 82% { clip-path: inset(48% 0 0); } 100% { clip-path: inset(22% 0 0); } }${rm('.b')}`,
      js: (root) => {
        const b = root.querySelector('.b'), t = b.querySelector('span');
        b.addEventListener('click', () => {
          b.toggleAttribute('data-ouvert');
          t.textContent = b.hasAttribute('data-ouvert') ? 'J’écoute' : 'Micro coupé';
        });
      },
    },
    {
      id: 'dictee', name: 'Il écrit', idea: 'Le point devient un curseur et pousse les mots entendus : on sait tout de suite s’il a compris.',
      html: '<button class="b" aria-label="Parle : ouvrir le micro"><span></span><i></i><em>Parle</em></button>',
      css: `
.b { display: flex; align-items: center; width: min(100%, 230px); min-height: 52px; padding: 0 4px; border: 0; border-bottom: 2px solid var(--ink); background: none; text-align: left; white-space: nowrap; cursor: pointer; }
.b i { width: 11px; height: 11px; border-radius: 6px; background: var(--muted); transition: width 200ms var(--ease), height 200ms var(--ease), border-radius 200ms; }
.b em { margin-left: 10px; font-style: normal; color: var(--muted); }
.b[data-ouvert] i { width: 3px; height: 24px; margin-left: 3px; border-radius: 0; background: var(--alert); }
.b[data-ouvert] em { display: none; }
.b span { font-size: 18px; }${rm('.b')}`,
      js(root) {
        const b = root.querySelector('.b'), t = b.querySelector('span');
        const says = ['étape suivante', 'minuteur neuf minutes', 'répète la consigne'];
        let timer, k = 0;
        const write = (n) => {
          const s = says[k % says.length];
          t.textContent = s.slice(0, n);
          timer = n < s.length ? setTimeout(write, s[n] === ' ' ? 170 : 55, n + 1) : setTimeout(() => { k += 1; write(0); }, 1500);
        };
        b.addEventListener('click', () => {
          const on = b.toggleAttribute('data-ouvert');
          b.setAttribute('aria-label', on ? 'Couper le micro' : 'Parle : ouvrir le micro');
          clearTimeout(timer);
          t.textContent = '';
          if (on) timer = setTimeout(write, 500, 1);
        });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'plein', name: 'Tout le panneau', idea: 'Le point envahit la surface : visible depuis l’autre bout de la pièce.',
      html: '<button class="b"><i></i><span>Micro coupé</span></button>',
      css: `
.b { position: relative; display: flex; align-items: end; width: 100%; height: 116px; padding: 14px 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-size: 24px; font-weight: 700; overflow: hidden; cursor: pointer; }
.b i { position: absolute; right: 18px; top: 18px; width: 14px; height: 14px; border-radius: 50%; background: var(--muted); transition: transform 520ms var(--ease), background-color 120ms; }
.b[data-ouvert] i { background: var(--alert); transform: scale(60); }
.b span { position: relative; }
.b[data-ouvert] span { color: var(--alert-ink); }${rm('.b')}`,
      js: ecoute,
    },
  ],
};

// ---- Point de réflexion
const A = `
.a { display: inline-flex; align-items: center; gap: 10px; margin: 0; min-height: 44px; }`;
const reflexion = {
  id: 'reflexion', name: 'Point de réflexion', size: 's',
  spec: 'Un disque de 8 px à l’accent après le texte d’état de l’assistant. Il clignote jusqu’à 25 % d’opacité, en boucle de 0,9 s.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un point clignote après la phrase.',
      html: '<p class="a" role="status">Cherche un créneau <i></i></p>',
      css: `${A}
.a i { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); animation: bat 900ms ease-in-out infinite; }
@keyframes bat { 50% { opacity: .25; } }${rm('.a')}`,
    },
    {
      id: 'saute', name: 'Saut par-dessus', idea: 'Le dernier point saute par-dessus les autres : ça avance, sans jamais presser.',
      html: '<p class="a" role="status">Cherche un créneau <span aria-hidden="true"><i></i><i></i><i></i></span></p>',
      css: `${A}
.a span { display: flex; gap: 5px; }
.a i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); animation: recule 820ms ease-in-out infinite; }
.a i:first-child { animation-name: saute; }
@keyframes saute { 0%, 12% { transform: none; } 24% { transform: translate(5px, -9px); } 40% { transform: translate(12px, -14px); } 56% { transform: translate(19px, -9px); } 70%, 100% { transform: translate(24px, 0); } }
@keyframes recule { 0%, 20% { transform: none; } 64%, 100% { transform: translateX(-12px); } }${rm('.a')}`,
    },
    {
      id: 'orbite', name: 'Orbite', idea: 'Une petite bille tourne autour du point, vite puis lentement : discret, mais jamais figé.',
      html: '<p class="a" role="status"><i></i> Cherche un créneau</p>',
      css: `${A}
.a i { position: relative; width: 26px; height: 26px; border-radius: 50%; border: 1.5px solid var(--line); animation: tour 1.3s cubic-bezier(.6, .1, .3, .9) infinite; }
.a i::before, .a i::after { content: ""; position: absolute; border-radius: 50%; }
.a i::before { inset: 7px; background: var(--ink); }
.a i::after { left: 8px; top: -5px; width: 8px; height: 8px; background: var(--accent); }
@keyframes tour { to { rotate: 1turn; } }${rm('.a')}`,
    },
    {
      id: 'molle', name: 'Forme molle', idea: 'Une forme qu’on malaxe : le mouvement est lent et mou, il fait patienter sans tension.',
      html: '<p class="a" role="status"><i></i> Cherche un créneau</p>',
      css: `${A}
.a { gap: 14px; }
.a i { width: 34px; height: 30px; background: var(--accent); border-radius: 50%; animation: malaxe 2.6s ease-in-out infinite; }
@keyframes malaxe { 0%, 100% { border-radius: 58% 42% 45% 55% / 52% 60% 40% 48%; transform: none; } 25% { border-radius: 40% 60% 62% 38% / 60% 42% 58% 40%; transform: scale(1.16, .8) translateY(3px); } 50% { border-radius: 62% 38% 40% 60% / 42% 55% 45% 58%; transform: scale(.86, 1.12) rotate(14deg); } 75% { border-radius: 45% 55% 55% 45% / 58% 45% 55% 42%; transform: scale(1.12, .86) rotate(-6deg) translateY(2px); } }${rm('.a')}`,
    },
    {
      id: 'crayon', name: 'Coup de crayon', idea: 'Un gribouillis se trace sous la phrase puis s’efface : quelqu’un prend des notes.',
      html: '<p class="a" role="status">Cherche un créneau<svg viewBox="0 0 150 14" aria-hidden="true"><path pathLength="1" d="M2 9c8-9 12-9 14-3s6 6 11-1 9-6 12 0 8 5 13-1 8-5 12 1 8 5 12-1 9-5 12 0 8 6 13 0 8-6 12-1 8 6 13 0 9-5 20-1"/></svg></p>',
      css: `
.a { display: inline-grid; gap: 4px; margin: 0; font-size: 18px; font-weight: 600; }
.a svg { width: 150px; height: 14px; overflow: visible; fill: none; stroke: var(--accent); stroke-width: 2.4; stroke-linecap: round; }
.a path { stroke-dasharray: 1 1; animation: ecrit 2.2s ease-in-out infinite; }
@keyframes ecrit { 0% { stroke-dashoffset: 1; } 50%, 60% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -1; } }${rm('.a')}`,
    },
    {
      id: 'dit', name: 'Ce qu’il fait', idea: 'Pas de point : la phrase change et raconte chaque vérification en cours.',
      html: '<div class="a" role="status" aria-label="L’assistant cherche un créneau"><span aria-hidden="true"><b>Lit ton agenda</b><b>Écarte les doublons</b><b>Compare 12 fiches</b></span></div>',
      css: `
.a { min-width: 220px; }
.a span { display: grid; }
.a b { grid-area: 1 / 1; line-height: 34px; font-size: 19px; font-weight: 600; text-align: center; white-space: nowrap; opacity: 0; animation: dit 6s ease infinite; }
.a b:first-child { opacity: 1; animation-delay: -.5s; }
.a b:nth-child(2) { animation-delay: -4.5s; }
.a b:nth-child(3) { animation-delay: -2.5s; }
@keyframes dit { 0% { opacity: 0; transform: translateY(8px); } 5%, 29% { opacity: 1; transform: none; } 33.3%, 100% { opacity: 0; } }${rm('.a')}`,
    },
    {
      id: 'metronome', name: 'Métronome', idea: 'Un métronome bat la mesure : l’attente a son rythme.',
      html: '<p class="a" role="status"><svg viewBox="0 0 64 60" aria-hidden="true"><g><path d="M32 42V5"/><path class="f" d="M26 12h12v8H26z"/></g><path class="o" d="M16 36h32l8 20H8z"/></svg>Cherche un créneau</p>',
      css: `${A}
.a { gap: 14px; }
.a svg { width: 64px; height: 60px; fill: none; stroke: var(--ink); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.a .f { stroke-width: 1.8; }
.a .o { fill: var(--accent); stroke: var(--accent); }
.a g { transform-origin: 32px 40px; animation: bat 380ms ease-in-out infinite alternate; }
@keyframes bat { from { transform: translateX(-9px) rotate(-17deg); } to { transform: translateX(9px) rotate(17deg); } }
@media (prefers-reduced-motion: reduce) { .a g { animation: none; transform: rotate(14deg); } }`,
    },
    {
      id: 'grille', name: 'Neuf cases', idea: 'Un carré de neuf points s’allume en spirale, net et sec, comme un petit écran.',
      html: '<p class="a" role="status"><span aria-hidden="true"><i style="--o:0"></i><i style="--o:1"></i><i style="--o:2"></i><i style="--o:7"></i><i style="--o:8"></i><i style="--o:3"></i><i style="--o:6"></i><i style="--o:5"></i><i style="--o:4"></i></span> Cherche un créneau</p>',
      css: `${A}
.a { gap: 14px; }
.a span { display: grid; grid-template-columns: repeat(3, 7px); gap: 3px; }
.a i { height: 7px; background: var(--line); animation: allume 1.17s step-end calc(var(--o) * 130ms) infinite; }
@keyframes allume { 0% { background: var(--accent); } 34% { background: var(--line); } }${rm('.a')}`,
    },
    {
      id: 'goutte', name: 'Goutte', idea: 'Une goutte se forme, tombe et s’étale : un rythme de robinet, lent et régulier.',
      html: '<p class="a" role="status"><i></i>Cherche un créneau</p>',
      css: `
.a { display: grid; justify-items: center; gap: 12px; margin: 0; }
.a i { position: relative; width: 60px; height: 58px; border-top: 2px solid var(--ink); }
.a i::before { content: ""; position: absolute; left: 22px; top: 0; width: 16px; height: 16px; border-radius: 0 50% 50% 50%; background: var(--accent); transform: translateY(22px) rotate(45deg); animation: tombe 1.6s linear infinite; }
.a i::after { content: ""; position: absolute; left: 0; bottom: 0; width: 60px; height: 12px; border: 2px solid var(--accent); border-radius: 50%; opacity: 0; animation: etale 1.6s ease-out infinite; }
@keyframes tombe { 0% { transform: translateY(3px) rotate(45deg) scale(.7); } 45% { transform: translateY(8px) rotate(45deg) scale(1); animation-timing-function: ease-in; } 64% { transform: translateY(40px) rotate(45deg) scale(1); opacity: 1; } 65%, 90% { transform: translateY(40px) rotate(45deg); opacity: 0; } 91% { transform: translateY(3px) rotate(45deg) scale(.4); opacity: 0; } 100% { transform: translateY(3px) rotate(45deg) scale(.7); opacity: 1; } }
@keyframes etale { 0%, 63% { transform: scale(.15); opacity: 0; } 65% { transform: scale(.2); opacity: 1; } 100% { transform: scale(1); opacity: 0; } }${rm('.a')}`,
    },
  ],
};

// ---- Compteur d'alertes
const CLOCHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l2 2h-15zM10 21.5h4"/></svg>';
const C = `
.c { position: relative; display: grid; place-items: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: var(--r); background: none; cursor: pointer; }
.c svg { width: 28px; height: 28px; fill: none; stroke: var(--ink); stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }`;
const alerte = (root) => {
  const b = root.querySelector('.c');
  let n = 3;
  b.addEventListener('click', () => {
    n = (n % 9) + 1;
    b.querySelectorAll('[data-n]').forEach((x) => { x.textContent = n; });
    b.setAttribute('aria-label', `Alertes : ${n}`);
    b.style.setProperty('--n', n);
    // Play the arrival again.
    b.classList.remove('v');
    void b.offsetWidth;
    b.classList.add('v');
  });
};
const alertes = {
  id: 'alertes', name: 'Compteur d’alertes', size: 's',
  spec: 'Une pastille ronde de 20 px (18 px sur téléphone), couleur d’alerte, au coin de la cloche. Aucun mouvement.',
  trigger: 'touche la cloche : une alerte de plus arrive',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un rond et un chiffre au coin de l’icône.',
      html: `<button class="c" aria-label="Alertes : 3">${CLOCHE}<span data-n>3</span></button>`,
      css: `${C}
.c span { position: absolute; right: 2px; top: 2px; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: var(--alert); color: var(--alert-ink); font-size: 13px; font-weight: 700; line-height: 1; }
@media (max-width: 600px) { .c span { width: 18px; height: 18px; } }`,
      js: alerte,
    },
    {
      id: 'roulette', name: 'Compteur à rouleau', idea: 'Le chiffre défile comme au compteur : on voit que ça vient d’augmenter.',
      html: `<button class="c" style="--n:3" aria-label="Alertes : 3">${CLOCHE}<span aria-hidden="true"><i>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</i></span></button>`,
      css: `${C}
.c { width: auto; grid-auto-flow: column; gap: 8px; padding: 0 8px; }
.c span { width: 24px; height: 32px; overflow: hidden; border-radius: 4px; background: var(--alert); color: var(--alert-ink); font-size: 18px; font-weight: 700; line-height: 32px; text-align: center; }
.c i { display: block; font-style: normal; transform: translateY(calc(var(--n) * -32px)); transition: transform 520ms cubic-bezier(.5, 0, .2, 1.15); }${rm('.c')}`,
      js: alerte,
    },
    {
      id: 'cloche', name: 'Cloche qui sonne', idea: 'Le nombre est dans la cloche, et c’est elle qui se balance à chaque arrivée.',
      html: '<button class="c v" aria-label="Alertes : 3"><svg viewBox="0 0 48 52" aria-hidden="true"><circle cx="24" cy="44" r="5"/><path d="M8 38V21a16 16 0 0 1 32 0v17l4 3H4z"/></svg><span data-n>3</span></button>',
      css: `
.c { position: relative; display: grid; place-items: center; width: 56px; height: 60px; padding: 0; border: 0; background: none; color: var(--alert-ink); cursor: pointer; }
.c > * { grid-area: 1 / 1; }
.c svg { width: 48px; height: 52px; fill: var(--alert); }
.c span { font-size: 19px; font-weight: 700; }
.v { transform-origin: 50% 4px; animation: sonne 1s ease-in-out; }
.v circle { animation: battant 1s ease-in-out; }
@keyframes sonne { 15% { rotate: 20deg; } 35% { rotate: -16deg; } 55% { rotate: 10deg; } 75% { rotate: -5deg; } }
@keyframes battant { 22% { transform: translateX(-8px); } 42% { transform: translateX(7px); } 62% { transform: translateX(-4px); } }${rm('.c')}`,
      js: alerte,
    },
    {
      id: 'mots', name: 'En toutes lettres', idea: '« 3 à lire » s’écrit lettre à lettre à côté de la cloche : plus rien à deviner.',
      html: `<button class="c v" aria-label="Alertes : 3">${CLOCHE}<span><b><u data-n>3</u> à lire</b></span></button>`,
      css: `${C}
.c { display: inline-flex; align-items: center; width: auto; padding: 0 12px 0 10px; border: 1.5px solid var(--alert); }
.c span { display: grid; grid-template-columns: 1fr; }
.c b { min-width: 0; overflow: hidden; padding-left: 8px; white-space: nowrap; font-weight: 600; }
.c u { text-decoration: none; font-variant-numeric: tabular-nums; }
.v b { animation: ecrit 380ms steps(8, end) backwards; }
@keyframes ecrit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }${rm('.c')}`,
      js: alerte,
    },
    {
      id: 'allume', name: 'Tout le bouton', idea: 'Sans alerte, la case n’est qu’un contour ; à la première, elle s’allume tout entière et se voit de loin.',
      html: `<button class="c" aria-label="Alertes : 3">${CLOCHE}<b>3</b></button>`,
      css: `${C}
.c { display: flex; align-items: center; justify-content: center; gap: 8px; width: 104px; height: 56px; overflow: hidden; border: 2px solid var(--alert); color: var(--alert-ink); }
.c::before { content: ""; position: absolute; inset: 0; background: var(--alert); transform-origin: 50% 100%; }
.c svg { position: relative; stroke: currentColor; }
.c b { position: relative; min-width: 18px; font-size: 28px; line-height: 1; font-weight: 800; font-variant-numeric: tabular-nums; }
.c[data-vide] { border-color: var(--ink); color: var(--ink); } .c[data-vide]::before { transform: scaleY(0); }
.c[data-neuf]::before { animation: allume 200ms steps(4, end); } .c[data-neuf] b { animation: cran 200ms steps(3, end); }
@keyframes allume { from { transform: scaleY(0); } }
@keyframes cran { from { transform: translateY(-40px); } }${rm('.c')}`,
      js(root) {
        const b = root.querySelector('.c'), t = b.querySelector('b');
        let n = 3;
        b.addEventListener('click', () => {
          n = n === 5 ? 0 : n + 1;
          t.textContent = n;
          b.setAttribute('aria-label', `Alertes : ${n}`);
          b.toggleAttribute('data-vide', !n);
          b.removeAttribute('data-neuf');
          void b.offsetWidth;
          b.toggleAttribute('data-neuf', !!n);
        });
      },
    },
    {
      id: 'coin', name: 'Coin corné', idea: 'Le coin de la case se plie et montre le nombre, comme une page à ne pas oublier.',
      html: `<button class="c v" aria-label="Alertes : 3">${CLOCHE}<span data-n>3</span></button>`,
      css: `${C}
.c { width: 64px; height: 64px; padding: 12px 12px 0 0; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.c span { position: absolute; right: -1px; top: -1px; width: 36px; height: 36px; padding: 2px 6px 0 0; background: var(--alert); color: var(--alert-ink); clip-path: polygon(0 0, 100% 0, 100% 100%); font-size: 15px; font-weight: 700; line-height: 1.2; text-align: right; transform-origin: 100% 0; }
.v span { animation: plie 420ms cubic-bezier(.3, 1.7, .5, 1); }
@keyframes plie { from { transform: scale(0); } }${rm('.c')}`,
      js: alerte,
    },
    {
      id: 'parts', name: 'Anneau en parts', idea: 'Un segment par alerte autour de la cloche : les anciens se serrent, le nouveau prend sa place. La quantité se voit sans lire.',
      html: `<button class="c" aria-label="Alertes : 3">${CLOCHE}<svg class="r" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" pathLength="3"/></svg></button>`,
      css: `${C}
.c { width: 60px; height: 60px; border-radius: 50%; }
.c > * { grid-area: 1 / 1; }
.c .r { width: 60px; height: 60px; rotate: -90deg; }
.r circle { stroke: var(--alert); stroke-width: 5; stroke-linecap: butt; stroke-dasharray: .84 .16; transform-origin: 30px 30px; animation: tourne 600ms var(--ease); }
@keyframes tourne { from { transform: rotate(-120deg); stroke-dasharray: 0 1; } }${rm('.c')}`,
      js(root) {
        const b = root.querySelector('.c'), r = b.querySelector('.r');
        let n = 3;
        b.addEventListener('click', () => {
          n = (n % 9) + 1;
          const c = r.firstElementChild.cloneNode();
          c.setAttribute('pathLength', n);
          r.replaceChildren(c);
          c.style.animation = n > 1 ? 'none' : '';
          if (n > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // The segments already there make room, only the new one grows.
            const k = n / (n - 1), seg = (a, z) => `${a} ${z}`, dash = (last) => ({ strokeDasharray: last.join(' ') });
            c.animate([dash([...Array(n - 1).fill(seg(.84 * k, .16 * k)), seg(0, 0)]), dash(Array(n).fill(seg(.84, .16)))], { duration: 340, easing: 'cubic-bezier(.4, 0, .2, 1)' });
          }
          b.setAttribute('aria-label', `Alertes : ${n}`);
        });
      },
    },
    {
      id: 'annonce', name: 'Annonce puis chiffre', idea: 'L’alerte dit d’abord de quoi il s’agit, puis se range en chiffre.',
      html: `<button class="c v" aria-label="Alertes : 3">${CLOCHE}<em>Léa partage une fiche</em><span>3</span></button>`,
      css: `${C}
.c { width: 224px; justify-items: start; padding-left: 8px; }
.c span { position: absolute; left: 28px; top: 4px; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 10px; background: var(--alert); color: var(--alert-ink); font-size: 13px; font-weight: 700; }
.c em { position: absolute; left: 38px; top: 6px; padding: 0 12px; background: var(--alert); color: var(--alert-ink); font-size: 14px; font-style: normal; font-weight: 600; line-height: 36px; white-space: nowrap; clip-path: inset(0 100% 60% 0 round 18px); }
.v em { animation: annonce 2.8s var(--ease); }
@keyframes annonce { 0%, 100% { clip-path: inset(0 100% 60% 0 round 18px); } 14%, 80% { clip-path: inset(0 0 0 0 round 0 18px 18px 18px); } }${rm('.c')}`,
      js(root) {
        const b = root.querySelector('.c'), t = b.querySelector('em'), c = b.querySelector('span');
        const news = ['Paul a pris une tâche', 'Le devis est à finir', 'Léa partage une fiche'];
        let n = 3;
        b.addEventListener('click', () => {
          t.textContent = news[n % 3];
          n = (n % 9) + 1;
          c.textContent = n;
          b.setAttribute('aria-label', `Alertes : ${n}. ${t.textContent}`);
          b.classList.remove('v');
          void b.offsetWidth;
          b.classList.add('v');
        });
      },
    },
    {
      id: 'qui', name: 'Qui m’attend', idea: 'Des initiales au lieu d’un nombre : on sait à qui répondre avant d’ouvrir.',
      html: `<button class="c" aria-label="Alertes de Léa, Paul et Inès">${CLOCHE}<span aria-hidden="true"><b>L</b><b>P</b><b>I</b></span><small aria-hidden="true"></small></button>`,
      css: `${C}
.c { display: inline-flex; align-items: center; gap: 6px; width: auto; min-width: 150px; padding: 0 8px; }
.c span { display: flex; padding-left: 8px; }
.c b { display: grid; place-items: center; width: 32px; height: 32px; margin-left: -8px; border: 2px solid var(--surface); border-radius: 50%; background: var(--alert); color: var(--alert-ink); font-size: 14px; }
.c b.e { animation: pousse 380ms cubic-bezier(.3, 1.4, .5, 1); }
.c small { font-size: 14px; font-weight: 600; }
@keyframes pousse { from { margin-right: -32px; transform: translateX(-20px) scale(.4); opacity: 0; } }${rm('.c')}`,
      js(root) {
        const b = root.querySelector('.c'), box = b.querySelector('span'), more = b.querySelector('small');
        const who = ['Marc', 'Zoé', 'Léa', 'Paul', 'Inès'];
        let n = 0;
        b.addEventListener('click', () => {
          const name = who[n % 5];
          n += 1;
          box.prepend(Object.assign(document.createElement('b'), { textContent: name[0], className: 'e' }));
          box.lastElementChild.remove();
          more.textContent = `+${n}`;
          b.setAttribute('aria-label', `Alertes : ${n + 3}, la dernière de ${name}`);
        });
      },
    },
  ],
};

// ---- Compteur neutre
const LIENS = [['Fiches', 48, 2], ['Commandes', 12, 5], ['Messages', 3, 1]];
const liens = (f) => `<div class="m">
${LIENS.map((l, i) => `  <button class="l"${i ? '' : ' aria-current="page"'}>${f(l)}</button>`).join('\n')}
</div>`;
const M = `
.m { display: grid; width: min(100%, 230px); }
.l { position: relative; display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 10px; border: 0; border-radius: var(--r); background: none; text-align: left; cursor: pointer; }`;
const choix = (root) => {
  const all = [...root.querySelectorAll('.l')];
  all.forEach((b) => b.addEventListener('click', () => all.forEach((x) => (x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')))));
};
const neutre = {
  id: 'neutre', name: 'Compteur neutre', size: 's',
  spec: 'La même pastille ronde de 20 px, en teinte neutre, dans les liens du menu latéral. Aucun mouvement.',
  trigger: 'survole puis touche une ligne',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une pastille grise en bout de ligne.',
      html: liens((l) => `${l[0]}<span>${l[1]}</span>`),
      css: `${M}
.l[aria-current] { font-weight: 700; }
.l span { display: grid; place-items: center; min-width: 20px; height: 20px; margin-left: auto; padding: 0 5px; border-radius: 10px; background: color-mix(in srgb, var(--ink) 12%, transparent); font-size: 13px; font-weight: 600; line-height: 1; }`,
      js: choix,
    },
    {
      id: 'nu', name: 'Chiffre nu', idea: 'Aucune pastille : le nombre grossit quand la page est ouverte, et se tait ailleurs.',
      html: liens((l) => `${l[0]}<span>${l[1]}</span>`),
      css: `${M}
.l span { margin-left: auto; color: var(--muted); font-size: 15px; font-variant-numeric: tabular-nums; transform-origin: 100% 60%; transition: transform 260ms var(--ease), color 160ms; }
.l:hover span { transform: scale(1.25); }
.l[aria-current] { font-weight: 700; }
.l[aria-current] span { transform: scale(1.9); color: var(--ink); }${rm('.m')}`,
      js: choix,
    },
    {
      id: 'carte', name: 'Sommaire', idea: 'Des points relient le nom au nombre, et défilent vers lui au survol.',
      html: liens((l) => `${l[0]}<i></i><span>${l[1]}</span>`),
      css: `${M}
.l { padding: 0 2px; }
.l i { flex: 1; height: 2px; margin-top: 9px; background: repeating-linear-gradient(90deg, var(--muted) 0 2px, transparent 2px 7px); }
.l:hover i, .l:focus-visible i { animation: file 420ms linear infinite; }
.l span { font-variant-numeric: tabular-nums; }
.l[aria-current] { font-weight: 700; }
.l[aria-current] i { background: var(--ink); animation: none; }
@keyframes file { to { background-position: 7px 0; } }${rm('.m')}`,
      js: choix,
    },
    {
      id: 'phrase', name: 'Le nombre d’abord', idea: '« 48 fiches » se lit comme une phrase, et les nombres s’alignent en colonne.',
      html: liens((l) => `<b>${l[1]}</b><span>${l[0].toLowerCase()}</span>`),
      css: `${M}
.l { gap: 8px; padding: 0; }
.l b { width: 48px; font-size: 28px; line-height: 1; text-align: right; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.l span { padding: 6px 0 4px; background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / 0 3px; transition: background-size 280ms var(--ease), transform 200ms var(--ease); }
.l:hover span { transform: translateX(5px); }
.l[aria-current] span { background-size: 100% 3px; }${rm('.m')}`,
      js: choix,
    },
    {
      id: 'exposant', name: 'Exposant', idea: 'Le nombre se pose en petit au coin du mot, et saute quand on passe dessus.',
      html: liens((l) => `<span>${l[0]}<sup>${l[1]}</sup></span>`),
      css: `${M}
.l { min-height: 50px; font-size: 25px; font-weight: 700; letter-spacing: -.02em; color: var(--muted); transition: color 160ms; }
.l[aria-current] { color: var(--ink); }
.l sup { display: inline-block; margin-left: 4px; vertical-align: 10px; font-size: 14px; line-height: 1; letter-spacing: 0; font-weight: 600; }
.l:hover sup, .l:focus-visible sup { animation: saute 420ms cubic-bezier(.3, .7, .4, 1); }
@keyframes saute { 35% { transform: translateY(-7px); } 65% { transform: translateY(1px); } }${rm('.m')}`,
      js: choix,
    },
    {
      id: 'reglette', name: 'Réglette', idea: 'Un trait dont la longueur suit la quantité : on compare sans lire les chiffres.',
      html: liens((l) => `<span>${l[0]}</span><b>${l[1]}</b><i style="--q:${Math.round((l[1] / 48) * 100)}%"></i>`),
      css: `${M}
.l { flex-wrap: wrap; align-content: center; gap: 4px 0; min-height: 56px; padding: 0; }
.l b { margin-left: auto; font-weight: 500; font-variant-numeric: tabular-nums; }
.l i { width: 100%; height: 5px; background: linear-gradient(var(--muted), var(--muted)) no-repeat 0 / var(--q) 100% var(--sunken); animation: etire 700ms var(--ease) backwards; transition: height 180ms var(--ease); }
.l:hover i { height: 10px; }
.l[aria-current] { font-weight: 700; }
.l[aria-current] i { background-image: linear-gradient(var(--accent), var(--accent)); }
@keyframes etire { from { background-size: 0 100%; } }${rm('.m')}`,
      js: choix,
    },
    {
      id: 'pile', name: 'Pile de fiches', idea: 'Plus il y en a, plus la pile est épaisse ; elle s’écarte au survol.',
      html: liens((l) => `<span>${l[0]}</span><i data-q="${l[1] > 30 ? 3 : l[1] > 9 ? 2 : 1}"><b>${l[1]}</b></i>`),
      css: `${M}
.l { min-height: 54px; }
.l i { position: relative; width: 38px; height: 28px; margin-left: auto; font-style: normal; }
.l b, .l i::before, .l i::after { position: absolute; inset: 0; border: 1.5px solid var(--ink); border-radius: 3px; background: var(--surface); transition: transform 280ms cubic-bezier(.3, 1.5, .5, 1), background-color 160ms; }
.l b { z-index: 1; display: grid; place-items: center; font-size: 14px; font-variant-numeric: tabular-nums; }
.l [data-q="3"]::before, .l [data-q="3"]::after, .l [data-q="2"]::after { content: ""; }
.l i::before { transform: translate(6px, 6px); }
.l i::after { transform: translate(3px, 3px); }
.l:hover i::before { transform: translate(6px, 7px) rotate(13deg); }
.l:hover i::after { transform: translate(3px, 3px) rotate(6deg); }
.l:hover b { transform: translate(-2px, -2px) rotate(-3deg); }
.l[aria-current] { font-weight: 700; }
.l[aria-current] b { background: var(--ink); color: var(--surface); }${rm('.m')}`,
      js: choix,
    },
    {
      id: 'nouveau', name: 'Ce qui a changé', idea: 'Le nouveau à part du total : ouvre la page et « +2 » vient s’ajouter au nombre.',
      html: liens((l) => `${l[0]}<em>+${l[2]}</em><b>${l[1]}</b>`).replace(' aria-current="page"', ''),
      css: `${M}
.l em { margin-left: auto; padding: 0 8px; border-radius: 11px; background: var(--ink); color: var(--surface); font-size: 14px; font-style: normal; font-weight: 600; line-height: 22px; transition: transform 320ms cubic-bezier(.6, 0, .8, .4), opacity 120ms 220ms; }
.l b { min-width: 26px; text-align: right; font-weight: 500; font-variant-numeric: tabular-nums; }
.l[data-vu] em { transform: translateX(34px) scale(.5); opacity: 0; }
.l[data-vu] b { animation: recoit 300ms var(--ease) 300ms; }
.l[aria-current] { font-weight: 700; }
@keyframes recoit { 40% { transform: scale(1.35); } }${rm('.m')}`,
      js(root) {
        const all = [...root.querySelectorAll('.l')];
        const timers = [];
        all.forEach((b) => b.addEventListener('click', () => {
          all.forEach((x) => x.removeAttribute('aria-current'));
          b.setAttribute('aria-current', 'page');
          if (b.hasAttribute('data-vu')) return;
          b.setAttribute('data-vu', '');
          const n = b.querySelector('b'), sum = Number(n.textContent) + Number(b.querySelector('em').textContent);
          timers.push(setTimeout(() => { n.textContent = sum; b.querySelector('em').setAttribute('aria-hidden', 'true'); }, 320));
        }));
        return () => timers.forEach(clearTimeout);
      },
    },
    {
      id: 'dernier', name: 'Et le dernier', idea: 'Sous chaque nom, la dernière chose arrivée : on sait ce que compte le nombre avant d’ouvrir.',
      html: liens((l) => `<b>${l[0]}</b><span>${l[1]}</span><small>${{ Fiches: 'Plan de lancement, hier', Commandes: 'Cahiers, ce matin', Messages: 'Léa, il y a 5 min' }[l[0]]}</small>`),
      css: `${M}
.l { display: grid; grid-template-columns: 1fr auto; gap: 0 12px; align-content: center; min-height: 64px; padding: 0; border-radius: 0; border-bottom: 1px solid var(--line); }
.l b { font-weight: 500; transition: font-weight 160ms; }
.l span { grid-row: span 2; align-self: center; font-size: 26px; font-weight: 500; font-variant-numeric: tabular-nums; }
.l small { font-size: 14px; color: var(--muted); }
.l::after { content: ""; position: absolute; inset: auto 0 -1px; height: 2.5px; background: var(--ink); transform: scaleX(0); transform-origin: 0 50%; transition: transform 360ms var(--ease); }
.l:hover::after { transform: scaleX(.18); }
.l[aria-current]::after { transform: none; }
.l[aria-current] b, .l[aria-current] span { font-weight: 750; }
.l[aria-current] small { animation: ecrit 480ms cubic-bezier(.3, 0, .2, 1); }
@keyframes ecrit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }${rm('.m')}`,
      js: choix,
    },
  ],
};

// ---- Initiale de compte
const dents = Array.from({ length: 168 }, (_, i) => { const a = (i / 168) * 2 * Math.PI, r = 25 + 2 * Math.cos(14 * a); return `${i ? 'L' : 'M'}${(28 + r * Math.cos(a)).toFixed(1)} ${(28 + r * Math.sin(a)).toFixed(1)}`; }).join('');
const initiale = {
  id: 'initiale', name: 'Initiale de compte', size: 's',
  spec: 'Un rond bordé de 36 px avec deux lettres, dans l’en-tête. Aucun mouvement.',
  trigger: 'survole, ou va dessus au clavier',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Deux lettres dans un rond bordé.',
      html: '<button class="c" aria-label="Compte de Camille Moreau"><span>CM</span></button>',
      css: `
.c { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.c span { display: grid; place-items: center; width: 36px; height: 36px; border: 1.5px solid var(--ink); border-radius: 50%; font-size: 14px; font-weight: 600; }`,
    },
    {
      id: 'prenom', name: 'Prénom qui s’ouvre', idea: 'Le rond s’allonge et donne le prénom : on sait sur quel compte on est.',
      html: '<button class="c" aria-label="Compte de Camille Moreau"><b>CM</b><span><i>Camille</i></span></button>',
      css: `
.c { display: inline-flex; align-items: center; min-width: 44px; height: 44px; padding: 3px; border: 1.5px solid var(--ink); border-radius: 22px; background: none; cursor: pointer; }
.c b { display: grid; place-items: center; width: 35px; height: 35px; border-radius: 50%; background: var(--ink); color: var(--surface); font-size: 14px; }
.c span { display: grid; grid-template-columns: 0fr; transition: grid-template-columns 320ms var(--ease); }
.c i { min-width: 0; overflow: hidden; font-style: normal; font-weight: 600; }
.c i::after { content: ""; padding-right: 12px; } .c i::before { content: ""; padding-left: 9px; }
.c:hover span, .c:focus-visible span, .c:active span { grid-template-columns: 1fr; }${rm('.c')}`,
    },
    {
      id: 'dentele', name: 'Bord dentelé', idea: 'Un bord en dents de scie douces qui roule sous les lettres, sans les faire tourner.',
      html: `<button class="c" aria-label="Compte de Camille Moreau"><svg viewBox="0 0 56 56" aria-hidden="true"><path d="${dents}z"/></svg><span>CM</span></button>`,
      css: `
.c { display: grid; place-items: center; width: 56px; height: 56px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--accent-ink); cursor: pointer; }
.c > * { grid-area: 1 / 1; }
.c svg { width: 56px; height: 56px; fill: var(--accent); transition: rotate 700ms var(--ease); }
.c span { z-index: 1; font-weight: 700; }
.c:hover svg, .c:focus-visible svg { rotate: 129deg; }
.c:active svg { scale: .92; }${rm('.c')}`,
    },
    {
      id: 'monogramme', name: 'Monogramme', idea: 'Sans cadre : deux grandes lettres croisées, brodées comme sur une chemise, qui se séparent.',
      html: '<button class="c" aria-label="Compte de Camille Moreau"><b>C</b><b>M</b></button>',
      css: `
.c { display: flex; align-items: center; min-width: 64px; height: 56px; padding: 0 8px; border: 0; background: none; cursor: pointer; }
.c b { font-size: 42px; line-height: 1; letter-spacing: -.04em; transition: transform 380ms cubic-bezier(.3, 1.4, .5, 1); }
.c b:first-child { color: var(--accent); }
.c b:last-child { margin-left: 1px; color: var(--surface); -webkit-text-stroke: 4px var(--ink); paint-order: stroke fill; transform: translateY(6px); }
.c:hover b:first-child, .c:focus-visible b:first-child { transform: translate(-7px, 0); }
.c:hover b:last-child, .c:focus-visible b:last-child { transform: translate(7px, 0); }${rm('.c')}`,
    },
    {
      id: 'moities', name: 'Deux moitiés', idea: 'Le rond est coupé en biais, une lettre de chaque côté ; les moitiés glissent.',
      html: '<button class="c" aria-label="Compte de Camille Moreau"><b>C</b><b>M</b></button>',
      css: `
.c { position: relative; width: 56px; height: 56px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.c b { position: absolute; inset: 2px; border-radius: 50%; font-size: 17px; line-height: 1; transition: transform 260ms var(--ease); }
.c b:first-child { padding: 13px 0 0 11px; text-align: left; background: var(--ink); color: var(--surface); clip-path: polygon(0 0, 96% 0, 0 96%); }
.c b:last-child { padding: 25px 9px 0 0; text-align: right; background: var(--accent); color: var(--accent-ink); clip-path: polygon(100% 4%, 100% 100%, 4% 100%); }
.c:hover b:first-child, .c:focus-visible b:first-child { transform: translate(5px, -5px); }
.c:hover b:last-child, .c:focus-visible b:last-child { transform: translate(-5px, 5px); }${rm('.c')}`,
    },
    {
      id: 'crochets', name: 'Entre crochets', idea: 'Un rond à son nom, deux crochets de part et d’autre qui s’écartent.',
      html: '<button class="c" aria-label="Compte de Camille Moreau"><svg viewBox="0 0 88 56" aria-hidden="true"><path class="g" d="M16 8H8v40h8"/><circle cx="44" cy="28" r="22"/><path class="d" d="M72 8h8v40h-8"/></svg><span>CM</span></button>',
      css: `
.c { display: grid; place-items: center; width: 92px; height: 60px; padding: 0; border: 0; border-radius: var(--r); background: none; cursor: pointer; }
.c > * { grid-area: 1 / 1; }
.c svg { width: 88px; height: 56px; fill: none; stroke: var(--ink); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
.c path { transition: transform 300ms cubic-bezier(.3, 1.5, .5, 1); transform-box: fill-box; transform-origin: 50% 100%; }
.c span { font-weight: 700; }
.c:hover .g, .c:focus-visible .g { transform: translateX(-3px) rotate(-14deg); }
.c:hover .d, .c:focus-visible .d { transform: translateX(3px) rotate(14deg); }${rm('.c')}`,
    },
    {
      id: 'equipe', name: 'Avec les tiens', idea: 'Ceux de l’équipe se tiennent derrière toi : on voit d’un coup que le compte est partagé, et avec qui.',
      html: '<button class="c" aria-label="Compte de Camille Moreau, partagé avec Léa, Paul et Zoé"><b>CM</b><i>L</i><i>P</i><i>Z</i></button>',
      css: `
.c { position: relative; width: 118px; height: 48px; padding: 0; border: 0; border-radius: 24px; background: none; cursor: pointer; }
.c b, .c i { position: absolute; display: grid; place-items: center; border-radius: 50%; transition: transform 380ms cubic-bezier(.3, 1.4, .5, 1); }
.c b { z-index: 4; left: 0; top: 0; width: 48px; height: 48px; background: var(--ink); color: var(--surface); font-size: 16px; }
.c i { left: calc(12px + 23px * var(--n)); top: 5px; width: 38px; height: 38px; padding-left: 15px; border: 2px solid var(--surface); background: color-mix(in srgb, var(--accent) calc(54% - 9% * var(--n)), var(--surface)); font-size: 14px; font-style: normal; font-weight: 700; transition-property: transform, padding; }
.c i:nth-of-type(1) { --n: 1; z-index: 3; } .c i:nth-of-type(2) { --n: 2; z-index: 2; } .c i:nth-of-type(3) { --n: 3; z-index: 1; }
.c:hover b, .c:focus-visible b { transform: translateX(-16px); }
.c:hover i, .c:focus-visible i { padding-left: 0; transform: translateX(calc(-16px + 12px * var(--n))); }
.c:active b { transform: translateX(-16px) scale(.94); }${rm('.c')}`,
    },
    {
      id: 'verso', name: 'Recto verso', idea: 'La pièce se retourne et montre l’icône du menu : on comprend que ça s’ouvre.',
      html: '<button class="c" aria-label="Compte de Camille Moreau"><span><b>CM</b><b><i></i></b></span></button>',
      css: `
.c { width: 54px; height: 54px; padding: 0; border: 0; border-radius: 50%; background: none; perspective: 240px; cursor: pointer; }
.c span { position: relative; display: block; width: 54px; height: 54px; transform-style: preserve-3d; transition: transform 460ms cubic-bezier(.4, 0, .2, 1); }
.c b { position: absolute; inset: 0; display: grid; place-items: center; border: 2px solid var(--ink); border-radius: 50%; background: var(--surface); backface-visibility: hidden; }
.c b::before { content: ""; position: absolute; inset: 3px; border: 1.5px dashed currentColor; border-radius: 50%; }
.c b + b { background: var(--ink); color: var(--surface); transform: rotateY(180deg); }
.c i { width: 18px; height: 12px; border-block: 2.5px solid var(--surface); }
.c:hover span, .c:focus-visible span { transform: rotateY(180deg); }${rm('.c')}`,
    },
    {
      id: 'lettres', name: 'Jetons de lettres', idea: 'Deux petites tuiles de jeu, une par lettre, qui se bousculent quand on approche.',
      html: '<button class="c" aria-label="Compte de Camille Moreau"><b>C</b><b>M</b></button>',
      css: `
.c { display: flex; gap: 3px; align-items: center; min-height: 48px; padding: 0 4px; border: 0; background: none; cursor: pointer; }
.c b { display: grid; place-items: center; width: 32px; height: 36px; border: 1.5px solid var(--ink); border-bottom-width: 5px; border-radius: 5px; background: var(--surface); font-size: 18px; line-height: 1; transition: rotate 200ms cubic-bezier(.3, 2, .5, 1), translate 200ms cubic-bezier(.3, 2, .5, 1); }
.c b:first-child { rotate: -5deg; }
.c b:last-child { rotate: 3deg; translate: 0 2px; }
.c:hover b:first-child, .c:focus-visible b:first-child { rotate: 7deg; translate: 0 -5px; }
.c:hover b:last-child, .c:focus-visible b:last-child { rotate: -6deg; translate: 0 5px; }
.c:active b { border-bottom-width: 2px; }${rm('.c')}`,
    },
  ],
};

// ---- Bouton radio
const QUI = [['Moi seul', 'Personne d’autre ne la voit.'], ['Mes contacts', 'Léa, Paul et 3 autres la verront.'], ['Tout le monde', 'Elle aura une page publique.']];
const radios = (f, after = '') => `<fieldset class="g"><legend>Qui voit cette fiche ?</legend><div class="x">
${QUI.map((q, i) => `  <label class="o"><input type="radio" name="qui"${i ? '' : ' checked'}>${f(q, i)}</label>`).join('\n')}${after}
</div></fieldset>`;
const G = `
.g { width: min(100%, 280px); min-width: 0; margin: 0; padding: 0; border: 0; }
.g legend { padding: 0; margin-bottom: 8px; font-size: 14px; color: var(--muted); }
.x { position: relative; display: grid; }
.o { position: relative; display: flex; align-items: center; gap: 12px; min-height: 46px; cursor: pointer; }
.o input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.o:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 4px; }`;
const radio = {
  id: 'radio', name: 'Bouton radio', size: 's',
  spec: 'Un rond de 20 à 24 px avec un point central quand il est choisi. Aucun mouvement.',
  trigger: 'choisis une autre ligne, à la souris ou aux flèches',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un rond, un point.',
      html: radios((q) => `<i></i>${q[0]}`),
      css: `${G}
.o i { display: grid; place-items: center; width: 22px; height: 22px; border: 1.5px solid var(--ink); border-radius: 50%; }
.o :checked + i::before { content: ""; width: 10px; height: 10px; border-radius: 50%; background: var(--accent); }`,
    },
    {
      id: 'bille', name: 'Une seule bille', idea: 'La même bille tombe d’un trou à l’autre : on voit le choix se déplacer.',
      html: radios((q) => `<i></i>${q[0]}`, '\n  <b></b>'),
      css: `${G}
.o i { width: 26px; height: 26px; border-radius: 50%; background: var(--sunken); box-shadow: inset 0 0 0 1.5px var(--muted); }
.x b { --n: 0; position: absolute; left: 4px; top: 14px; width: 18px; height: 18px; border-radius: 50%; background: var(--accent); transform: translateY(calc(var(--n) * 46px)); transition: transform 460ms cubic-bezier(.35, 1.5, .5, 1); pointer-events: none; }
.x:has(.o:nth-child(2) :checked) b { --n: 1; }
.x:has(.o:nth-child(3) :checked) b { --n: 2; }${rm('.g')}`,
    },
    {
      id: 'ligne', name: 'Toute la ligne', idea: 'Pas de rond : la ligne entière se remplit de gauche à droite. Impossible de se tromper.',
      html: radios((q) => `<span>${q[0]}</span>`),
      css: `${G}
.x { border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.o { padding: 0 14px; }
.o + .o { border-top: 1.5px solid var(--ink); }
.o::before { content: ""; position: absolute; inset: 0; background: var(--ink); clip-path: inset(0 100% 0 0); transition: clip-path 280ms var(--ease); }
.o:has(:checked)::before { clip-path: inset(0); }
.o span { position: relative; pointer-events: none; font-weight: 600; transition: color 120ms; }
.o:has(:checked) span { color: var(--surface); }
.o:has(:focus-visible) { outline-offset: -5px; border-radius: 0; }
.o:has(:focus-visible)::before { inset: 6px; }${rm('.g')}`,
    },
    {
      id: 'tampon', name: 'Coche tracée', idea: 'Le rond s’efface et une grande coche se dessine à la main dans la marge.',
      html: radios((q) => `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="9"/><path pathLength="1" d="M5 17c4 2 6 5 8 9C16 16 21 9 29 4"/></svg>${q[0]}`),
      css: `${G}
.o svg { width: 32px; height: 32px; fill: none; stroke: var(--muted); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.o circle { transform-origin: 16px 16px; transition: transform 200ms; }
.o path { stroke: var(--accent); stroke-width: 3.5; stroke-dasharray: 1.1; stroke-dashoffset: 1.1; opacity: 0; }
.o :checked + svg circle { transform: scale(0); }
.o :checked + svg path { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 340ms cubic-bezier(.5, 0, .3, 1) 80ms; }
.o:has(:checked) { font-weight: 600; }${rm('.g')}`,
    },
    {
      id: 'foule', name: 'Un, quelques-uns, tous', idea: 'La marque montre combien de gens verront : un point, trois, puis toute une foule.',
      html: radios((q, i) => `<i>${'<u></u>'.repeat([1, 3, 9][i])}</i>${q[0]}`),
      css: `${G}
.o { min-height: 54px; }
.o i { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 3px; width: 44px; height: 44px; padding: 0 6px; border: 1.5px solid var(--line); border-radius: var(--r); overflow: hidden; transition: background-color 160ms; }
.o u { width: 7px; height: 7px; border-radius: 50%; background: var(--muted); }
.o :checked + i { background: var(--accent); border-color: var(--accent); }
.o :checked + i u { background: var(--accent-ink); animation: arrive 320ms cubic-bezier(.3, 1.6, .5, 1) backwards; }
.o u:nth-child(3n) { animation-delay: 90ms !important; } .o u:nth-child(3n + 1) { animation-delay: 180ms !important; } .o u:nth-child(n + 6) { animation-delay: 260ms !important; }
.o:has(:checked) { font-weight: 600; }
@keyframes arrive { from { transform: translateY(-30px); } }${rm('.g')}`,
    },
    {
      id: 'crans', name: 'Du privé au public', idea: 'Les choix sur une même règle : plus on va à droite, plus on partage.',
      html: radios((q) => `<span>${q[0]}</span>`, '\n  <b></b>'),
      css: `${G}
.g { container-type: inline-size; }
.x { --n: 0; grid-template-columns: repeat(3, 1fr); padding-top: 4px; }
.x:has(.o:nth-child(2) :checked) { --n: 1; } .x:has(.o:nth-child(3) :checked) { --n: 2; }
.x::before, .x::after { content: ""; position: absolute; left: 16.67%; top: 19px; height: 4px; }
.x::before { width: 66.66%; background: var(--line); }
.x::after { width: calc(var(--n) * 33.33%); background: var(--accent); transition: width 300ms var(--ease); }
.o { flex-direction: column; gap: 14px; min-height: 78px; padding-top: 11px; font-size: 14px; line-height: 1.2; text-align: center; }
.o::before { content: ""; flex: none; width: 12px; height: 12px; border-radius: 50%; background: var(--surface); border: 2px solid var(--ink); z-index: 1; }
.o input { z-index: 3; }
.o span { max-width: 68px; }
.o:has(:checked) { font-weight: 700; }
.x b { position: absolute; z-index: 2; top: 7px; left: calc(16.67% - 14px); width: 28px; height: 28px; border: 5px solid var(--accent); border-radius: 50%; background: var(--surface); translate: calc(var(--n) * 33.33cqw) 0; transition: translate 300ms var(--ease); }${rm('.g')}`,
    },
    {
      id: 'explique', name: 'Qui s’explique', idea: 'Le choix s’ouvre et dit ce qu’il entraîne, au moment où on le prend.',
      html: radios((q) => `<i></i><span><b>${q[0]}</b><small><em>${q[1]}</em></small></span>`),
      css: `${G}
.o { align-items: start; padding: 11px 4px; border-top: 1px solid var(--line); }
.o i { flex: none; width: 20px; height: 20px; margin-top: 2px; border: 1.5px solid var(--ink); border-radius: 50%; transition: border-width 180ms var(--ease), border-color 180ms; }
.o :checked + i { border-width: 6.5px; border-color: var(--accent); }
.o b { font-weight: 600; }
.o small { display: grid; grid-template-rows: 0fr; font-size: 14px; line-height: 1.4; transition: grid-template-rows 300ms var(--ease); }
.o em { min-height: 0; overflow: hidden; font-style: normal; color: var(--muted); }
.o:has(:checked) small { grid-template-rows: 1fr; }${rm('.g')}`,
    },
    {
      id: 'grossit', name: 'Le mot grossit', idea: 'Aucune marque : le choix se dit en grand, les autres attendent en petit.',
      html: radios((q) => `<span>${q[0]}</span>`),
      css: `${G}
.o { min-height: 48px; }
.o span { font-size: 30px; font-weight: 700; letter-spacing: -.02em; line-height: 1.1; white-space: nowrap; color: var(--muted); transform: scale(.54); transform-origin: 0 50%; transition: transform 340ms cubic-bezier(.3, 1.3, .5, 1), color 160ms; }
.o:hover span { transform: scale(.62); }
.o:has(:checked) span { color: var(--ink); transform: none; }${rm('.g')}`,
    },
    {
      id: 'tiret', name: 'Tiret qui pousse', idea: 'Un tiret s’allonge et pousse le mot vers la droite : le choix sort du rang.',
      html: radios((q) => `<i></i>${q[0]}`),
      css: `${G}
.o { gap: 10px; }
.o i { width: 10px; height: 3px; background: var(--muted); transition: width 260ms var(--ease), background-color 160ms, height 260ms var(--ease); }
.o:hover i { width: 18px; }
.o :checked + i { width: 52px; height: 6px; background: var(--accent); }
.o:has(:checked) { font-weight: 700; }${rm('.g')}`,
    },
  ],
};

// ---- Puce et numéro d'étape
const PAS = [['Relis le brief', 5], ['Note les points, trie', 3], ['Rédige la synthèse', 18]];
const etapes = (f, u = (q, n) => `${q} ${n}`) => `<div class="p">
  <ul><li>${u('2', 'pages de notes')}</li><li>${u('1', 'modèle')}</li></ul>
  <ol>
${PAS.map((p, i) => `    <li><button aria-pressed="false">${f(p, i + 1)}<span>${p[0]}</span></button></li>`).join('\n')}
  </ol>
</div>`;
const P = `
.p { width: min(100%, 290px); }
.p ul, .p ol { margin: 0; padding: 0; list-style: none; }
.p ul { margin-bottom: 14px; }
.p ul li { position: relative; display: flex; align-items: center; min-height: 28px; }
.p button { position: relative; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 46px; padding: 0; border: 0; background: none; text-align: left; cursor: pointer; }
.p [aria-pressed=true] span { color: var(--muted); text-decoration: line-through; }`;
const numero = {
  id: 'etape', name: 'Puce et numéro d’étape', size: 'm',
  spec: 'Un point standard devant les éléments, un chiffre gras à l’accent devant les étapes. Aucun mouvement.',
  trigger: 'touche une étape pour la marquer faite, puis encore pour revenir',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un point, un chiffre gras de couleur.',
      html: etapes((p, n) => `<b>${n}.</b>`),
      css: `${P}
.p ul { padding-left: 4px; }
.p ul li::before { content: ""; width: 5px; height: 5px; margin-right: 12px; border-radius: 50%; background: var(--ink); }
.p b { width: 18px; color: var(--accent); }`,
      js: bascule,
    },
    {
      id: 'geant', name: 'Chiffre géant', idea: 'Un grand chiffre au trait, lisible à un mètre, qui se remplit quand l’étape est faite.',
      html: etapes((p, n) => `<b data-c="${n}">${n}</b>`),
      css: `${P}
.p ul li::before { content: ""; width: 36px; height: 1.5px; margin-right: 12px; background: var(--ink); }
.p button { min-height: 62px; }
.p b { position: relative; width: 36px; font-size: 58px; line-height: 1; letter-spacing: -.05em; color: var(--surface); -webkit-text-stroke: 3px var(--ink); paint-order: stroke fill; }
.p b::after { content: attr(data-c); position: absolute; inset: 0; color: var(--accent); clip-path: inset(100% -6px 0); transition: clip-path 420ms ease-in-out; }
.p [aria-pressed=true] b::after { clip-path: inset(0 -6px 0); }${rm('.p')}`,
      js: bascule,
    },
    {
      id: 'fil', name: 'Fil', idea: 'Un seul fil relie éléments et étapes, et se colore à mesure qu’on avance.',
      html: etapes((p, n) => `<b>${n}</b>`),
      css: `${P}
.p ul { margin: 0; }
.p ul li { min-height: 34px; }
.p ol li { position: relative; }
.p li::after { content: ""; position: absolute; left: 13px; top: 50%; height: 100%; width: 2px; background: var(--line); }
.p ol li:last-child::after { content: none; }
.p ul li:last-child::after { height: 40px; }
.p ul li::before { content: ""; z-index: 1; width: 10px; height: 10px; margin: 0 20px 0 9px; border: 2px solid var(--ink); border-radius: 50%; background: var(--surface); }
.p ol li::before { content: ""; position: absolute; z-index: 1; left: 12px; top: 50%; width: 4px; height: 100%; background: var(--accent); transform: scaleY(0); transform-origin: 50% 0; transition: transform 420ms var(--ease); }
.p ol li:not(:last-child):has([aria-pressed=true])::before { transform: none; }
.p button { min-height: 54px; z-index: 2; }
.p b { display: grid; place-items: center; width: 28px; height: 28px; border: 2px solid var(--ink); border-radius: 50%; background: var(--surface); font-size: 14px; transition: background-color 200ms, color 200ms, border-color 200ms; }
.p [aria-pressed=true] b { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }${rm('.p')}`,
      js: bascule,
    },
    {
      id: 'volte', name: 'Plaquette', idea: 'Le numéro est une plaquette qui bascule et montre une coche, d’un claquement.',
      html: etapes((p, n) => `<i><b>${n}</b><b>✓</b></i>`),
      css: `${P}
.p ul li::before { content: ""; width: 8px; height: 8px; margin: 0 28px 0 14px; background: var(--ink); }
.p button { gap: 14px; }
.p i { position: relative; width: 36px; height: 36px; perspective: 160px; font-style: normal; }
.p b { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 4px; background: var(--ink); color: var(--surface); font-size: 18px; backface-visibility: hidden; transition: transform 260ms cubic-bezier(.5, 0, .3, 1.4); }
.p b + b { background: var(--accent); color: var(--accent-ink); transform: rotateX(-180deg); }
.p [aria-pressed=true] b { transform: rotateX(180deg); }
.p [aria-pressed=true] b + b { transform: none; }${rm('.p')}`,
      js: bascule,
    },
    {
      id: 'batons', name: 'Bâtons', idea: 'Un, deux, trois traits au lieu d’un chiffre ; l’étape faite les barre d’un trait.',
      html: etapes((p, n) => `<b aria-hidden="true">${'<i></i>'.repeat(n)}</b>`),
      css: `${P}
.p ul li::before { content: ""; width: 14px; height: 3px; margin: 0 24px 0 4px; border-radius: 2px; background: var(--ink); }
.p b { position: relative; display: flex; gap: 5px; width: 30px; padding-left: 4px; }
.p i { width: 3px; height: 24px; border-radius: 2px; background: var(--ink); }
.p i:nth-child(even) { rotate: 5deg; }
.p b::after { content: ""; position: absolute; left: -3px; top: 10px; width: 34px; height: 4px; border-radius: 2px; background: var(--accent); rotate: -24deg; scale: 0 1; transform-origin: 0 50%; transition: scale 200ms ease-out; }
.p [aria-pressed=true] b::after { scale: 1; }${rm('.p')}`,
      js: bascule,
    },
    {
      id: 'jetons', name: 'Jeton qui passe', idea: 'Le jeton traverse la ligne quand c’est fait : à gauche il reste, à droite c’est réglé.',
      html: etapes((p, n) => `<b>${n}</b>`),
      css: `${P}
.p ul li::before { content: ""; width: 12px; height: 12px; margin: 0 22px 0 10px; border-radius: 50%; border: 3px solid var(--ink); }
.p button { min-height: 50px; container-type: inline-size; }
.p b { position: absolute; left: 0; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--accent); color: var(--accent-ink); transition: transform 480ms cubic-bezier(.5, 0, .2, 1); }
.p span { transform: translateX(44px); transition: transform 480ms cubic-bezier(.5, 0, .2, 1); }
.p [aria-pressed=true] b { transform: translateX(calc(100cqw - 34px)) rotate(1turn); }
.p [aria-pressed=true] span { transform: none; }${rm('.p')}`,
      js: bascule,
    },
    {
      id: 'minutes', name: 'En minutes', idea: 'La marque donne la durée, un point par minute ; devant l’élément, sa quantité.',
      html: etapes((p) => `<b>${p[1]} min<i>${'<u></u>'.repeat(p[1])}</i></b>`, (q, n) => `<b>${q}</b>${n}`),
      css: `${P}
.p ul li b { width: 66px; margin-right: 14px; text-align: right; }
.p button { min-height: 56px; gap: 14px; align-items: start; padding-top: 6px; }
.p button b { width: 66px; text-align: right; font-variant-numeric: tabular-nums; }
.p i { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 2px; margin-top: 3px; }
.p u { width: 5px; height: 5px; border-radius: 50%; background: var(--line); }
.p [aria-pressed=true] u { background: var(--accent); animation: compte 1ms linear backwards; }
${Array.from({ length: 18 }, (_, i) => `.p u:nth-child(${i + 1}) { animation-delay: ${i * 35}ms !important; }`).join(' ')}
@keyframes compte { from, to { background: var(--line); } }${rm('.p')}`,
      js: bascule,
    },
    {
      id: 'escalier', name: 'Escalier', idea: 'Chaque étape est une marche de plus : on voit d’un regard ce qui reste à descendre.',
      html: etapes((p, n) => `<b>${n}</b>`),
      css: `${P}
.p ul { display: flex; gap: 14px; }
.p ul li + li::before { content: "+"; margin-right: 14px; font-weight: 700; }
.p li button { min-height: 50px; gap: 10px; padding: 0 0 0 10px; border-left: 3px solid var(--ink); border-top: 3px solid var(--ink); overflow: hidden; }
.p li + li button { width: calc(100% - 26px); margin-left: 26px; }
.p li + li + li button { width: calc(100% - 52px); margin-left: 52px; }
.p button::before { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 24%, transparent); transform: translateY(-101%); transition: transform 320ms cubic-bezier(.5, 0, .2, 1); }
.p [aria-pressed=true]::before { transform: none; }
.p button > * { position: relative; }
.p b { font-size: 20px; }
.p [aria-pressed=true] span { color: var(--ink); }${rm('.p')}`,
      js: bascule,
    },
  ],
};

// ---- Points de suspension
const ICO = {
  Exporter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 14v6h14v-6"/></svg>',
  Dupliquer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h11v11H9zM5 15H4V4h11v1"/></svg>',
  Supprimer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>',
};
const fiche = (f = (a) => a, p = '<i></i><i></i><i></i>') => `<div class="k"><strong>Plan de lancement</strong><button class="t" aria-expanded="false" aria-label="Plus d’actions">${p}</button>
  <div class="n">${Object.keys(ICO).map((a) => `<button data-a="${a}">${f(a)}</button>`).join('')}</div>
  <p class="s" role="status"></p></div>`;
const K = `
.k { position: relative; width: min(100%, 300px); height: 206px; }
.k strong { position: absolute; left: 0; top: 10px; font-size: 17px; }
.t { position: absolute; right: 0; top: 0; display: flex; align-items: center; justify-content: center; gap: 4px; width: 46px; height: 46px; padding: 0; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; cursor: pointer; }
.t i { width: 5px; height: 5px; border-radius: 50%; background: var(--ink); }
.n { visibility: hidden; }
.t[aria-expanded=true] ~ .n { visibility: visible; }
.n button { min-height: 44px; padding: 0 14px; border: 0; background: none; text-align: left; cursor: pointer; }
.n [data-a=Supprimer] { color: var(--alert); }
.s { position: absolute; left: 0; bottom: 0; margin: 0; font-size: 14px; color: var(--muted); }`;
const menu = (root) => {
  const k = root.querySelector('.k'), t = root.querySelector('.t'), s = root.querySelector('.s');
  const open = (on) => t.setAttribute('aria-expanded', on);
  t.addEventListener('click', () => { open(t.getAttribute('aria-expanded') !== 'true'); s.textContent = ''; });
  k.addEventListener('keydown', (e) => { if (e.key === 'Escape') { open(false); t.focus(); } });
  root.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { open(false); s.textContent = `Choisi : ${b.dataset.a.toLowerCase()}`; t.focus(); }));
};
// For the menus that cover their own button: focus goes in, a press outside closes.
const couvre = (root) => {
  const k = root.querySelector('.k'), t = root.querySelector('.t'), s = root.querySelector('.s');
  const close = () => { t.setAttribute('aria-expanded', false); t.focus(); };
  t.addEventListener('click', () => { t.setAttribute('aria-expanded', true); s.textContent = ''; root.querySelector('[data-a]').focus({ preventScroll: true }); });
  k.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  k.addEventListener('click', (e) => { if (t.getAttribute('aria-expanded') === 'true' && !e.target.closest('.n, .t')) close(); });
  root.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { close(); s.textContent = `Choisi : ${b.dataset.a.toLowerCase()}`; }));
};
const suspension = {
  id: 'suspension', name: 'Points de suspension', size: 'm',
  spec: 'Un bouton « … » qui ouvre les actions secondaires d’une fiche. Il se rétracte au toucher.',
  trigger: 'touche les points, choisis une action ; Échap referme',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Trois points, un menu simple dessous.',
      html: fiche(),
      css: `${K}
.t { transition: transform 140ms var(--ease); }
.t:active { transform: scale(.97); }
.n { position: absolute; right: 0; top: 52px; display: grid; width: 150px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
.n button:hover { background: var(--sunken); }${rm('.k')}`,
      js: menu,
    },
    {
      id: 'croix', name: 'Points en croix', idea: 'Les points se rejoignent et forment la croix qui referme ; le menu se déplie du coin.',
      html: fiche(),
      css: `${K}
.t { border-radius: 50%; background: var(--sunken); border: 0; }
.t i { position: absolute; left: 20.5px; top: 20.5px; transition: transform 280ms var(--ease), width 280ms var(--ease), left 280ms var(--ease), border-radius 280ms; }
.t i:nth-child(1) { transform: translateX(-9px); } .t i:nth-child(3) { transform: translateX(9px); }
.t[aria-expanded=true] i { left: 12px; width: 22px; border-radius: 2px; }
.t[aria-expanded=true] i:nth-child(1) { transform: rotate(45deg) scaleY(.55); }
.t[aria-expanded=true] i:nth-child(2) { transform: scale(0); }
.t[aria-expanded=true] i:nth-child(3) { transform: rotate(-45deg) scaleY(.55); }
.n { position: absolute; right: 0; top: 54px; display: grid; width: 190px; padding: 6px; background: var(--ink); color: var(--surface); clip-path: inset(0 0 100% 100% round 16px); transition: clip-path 320ms var(--ease), visibility 0s 320ms; }
.t[aria-expanded=true] ~ .n { clip-path: inset(0 0 0 0 round 16px); transition: clip-path 320ms var(--ease); }
.n [data-a=Supprimer] { color: inherit; }
.n button { border-radius: 11px; }
.n button:hover, .n button:focus-visible { background: color-mix(in srgb, var(--surface) 22%, transparent); }${rm('.k')}`,
      js: menu,
    },
    {
      id: 'eventail', name: 'Trois points, trois actions', idea: 'Chaque point grossit et devient une action : rien ne s’ouvre à côté, tout vient des points.',
      html: fiche((a) => `${ICO[a]}<span>${a}</span>`),
      css: `${K}
.t { border: 0; }
.t i { transition: opacity 100ms; }
.t[aria-expanded=true] i { opacity: .3; }
.n { position: absolute; inset: 62px 0 auto; display: flex; justify-content: space-between; transition: visibility 0s 220ms; }
.t[aria-expanded=true] ~ .n { transition: none; }
.n button { display: grid; justify-items: center; gap: 6px; width: 84px; padding: 0; font-size: 14px; text-align: center; transition: transform 360ms cubic-bezier(.3, 1.35, .5, 1), opacity 120ms; opacity: 0; }
.n svg { width: 60px; height: 60px; padding: 17px; border-radius: 50%; background: var(--accent); fill: none; stroke: var(--accent-ink); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.n [data-a=Supprimer] svg { background: var(--alert); stroke: var(--alert-ink); }
.n button:nth-child(1) { transform: translate(224px, -70px) scale(.08); } .n button:nth-child(2) { transform: translate(125px, -70px) scale(.08); transition-delay: 40ms; } .n button:nth-child(3) { transform: translate(27px, -70px) scale(.08); transition-delay: 80ms; }
.t[aria-expanded=true] ~ .n button { transform: none; opacity: 1; }${rm('.k')}`,
      js: menu,
    },
    {
      id: 'lignes', name: 'Points étirés', idea: 'Trois points debout s’étirent vers la gauche, chacun jusqu’à devenir sa ligne.',
      html: fiche(),
      css: `${K}
.k strong { transition: opacity 160ms; }
.t { flex-direction: column; border: 0; }
.t[aria-expanded=true] { opacity: 0; }
.k:has([aria-expanded=true]) strong { opacity: 0; }
.n { position: absolute; right: 0; top: 0; display: grid; gap: 4px; width: 100%; transition: visibility 0s 300ms; }
.t[aria-expanded=true] ~ .n { transition: none; }
.n button { min-height: 46px; padding: 0 18px; background: color-mix(in srgb, var(--ink) 12%, var(--surface)); border-radius: 23px; font-weight: 600; clip-path: inset(20px 20px 20px calc(100% - 25px) round 3px); transition: clip-path 300ms cubic-bezier(.5, 0, .2, 1), transform 300ms cubic-bezier(.5, 0, .2, 1); }
.n button:nth-child(1) { transform: translateY(-9px); } .n button:nth-child(2) { transform: translateY(-50px); transition-delay: 50ms; } .n button:nth-child(3) { transform: translateY(-91px); transition-delay: 100ms; }
.t[aria-expanded=true] ~ .n button { clip-path: inset(0 0 0 0 round 23px); transform: none; }
.n button:hover { background: var(--ink); color: var(--surface); }
.n button:focus-visible { outline-offset: -4px; }${rm('.k')}`,
      js: couvre,
    },
    {
      id: 'mot', name: 'Un mot', idea: '« Plus » écrit en clair : la suite se déroule dans la page, sans rien recouvrir.',
      html: fiche(undefined, 'Plus <i></i>').replace(' aria-label="Plus d’actions"', ''),
      css: `${K}
.t { width: auto; gap: 8px; padding: 0 2px; border: 0; font-weight: 600; text-decoration: underline 2px; text-underline-offset: 5px; }
.t i { position: relative; width: 12px; height: 12px; border-radius: 0; background: none; }
.t i::before, .t i::after { content: ""; position: absolute; inset: 5px 0; background: var(--ink); }
.t i::after { rotate: 90deg; transition: rotate 260ms var(--ease); }
.t[aria-expanded=true] i::after { rotate: 0deg; }
.n { position: absolute; inset: 52px 0 auto; display: grid; border-top: 1.5px solid var(--ink); max-height: 0; overflow: hidden; transition: max-height 300ms var(--ease), visibility 0s 300ms; }
.t[aria-expanded=true] ~ .n { max-height: 140px; transition: max-height 300ms var(--ease); }
.n button { min-height: 45px; padding: 0 2px; border-bottom: 1px solid var(--line); }
.n button:hover { text-decoration: underline 2px; text-underline-offset: 4px; }
.n button:focus-visible { outline-offset: -3px; }${rm('.k')}`,
      js: menu,
    },
    {
      id: 'feuille', name: 'Feuille du bas', idea: 'Les actions montent du bas, sous le pouce, avec de grandes lignes faciles à viser.',
      html: fiche((a) => `${ICO[a]}${a}`),
      css: `${K}
.k { height: 240px; border: 1.5px solid var(--line); border-radius: 14px; overflow: hidden; }
.k strong { left: 14px; top: 12px; }
.t { right: 4px; top: 2px; border: 0; }
.k::before { content: ""; position: absolute; inset: 0; z-index: 1; background: black; opacity: 0; pointer-events: none; transition: opacity 240ms; }
.k:has([aria-expanded=true])::before { opacity: .45; }
.n { position: absolute; z-index: 2; inset: auto 0 0; display: grid; padding: 16px 6px 6px; border-radius: 14px 14px 0 0; background: var(--surface); transform: translateY(100%); transition: transform 260ms cubic-bezier(.4, 0, .8, .4), visibility 0s 260ms; }
.t[aria-expanded=true] ~ .n { transform: none; transition: transform 420ms cubic-bezier(.2, .9, .3, 1); }
.n::before { content: ""; position: absolute; left: calc(50% - 18px); top: 7px; width: 36px; height: 4px; border-radius: 2px; background: var(--line); }
.n button { display: flex; align-items: center; gap: 14px; min-height: 52px; border-radius: 8px; font-size: 17px; }
.n button:hover { background: var(--sunken); }
.n button:focus-visible { outline-offset: -3px; }
.n svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
.s { left: 14px; bottom: 12px; }${rm('.k')}`,
      js: couvre,
    },
    {
      id: 'barre', name: 'À la place du titre', idea: 'La rangée du titre glisse et laisse place aux actions : tout reste sur une ligne.',
      html: fiche(),
      css: `${K}
.k { height: 96px; overflow: hidden; }
.k::after { content: ""; position: absolute; inset: 48px 0 auto; height: 1.5px; background: var(--ink); }
.k strong { transition: transform 280ms cubic-bezier(.5, 0, .2, 1), opacity 160ms; }
.k:has([aria-expanded=true]) strong { transform: translateX(-60px); opacity: 0; }
.t { z-index: 1; width: 44px; border: 0; background: var(--surface); }
.t:focus-visible { outline-offset: -3px; }
.t i { transition: transform 240ms var(--ease); }
.t[aria-expanded=true] i:first-child { transform: translate(9px, -9px); }
.t[aria-expanded=true] i:last-child { transform: translate(-9px, 9px); }
.n { position: absolute; left: 0; right: 44px; top: 1px; display: flex; justify-content: space-between; transform: translateX(118%); transition: transform 280ms cubic-bezier(.5, 0, .2, 1), visibility 0s 280ms; }
.t[aria-expanded=true] ~ .n { transform: none; transition: transform 280ms cubic-bezier(.5, 0, .2, 1); }
.n button { padding: 0 4px; font-size: 15px; font-weight: 600; }
.n button:hover { text-decoration: underline 3px; text-underline-offset: 6px; }
.n button:focus-visible { outline-offset: -3px; }${rm('.k')}`,
      js: menu,
    },
    {
      id: 'dos', name: 'Au dos de la fiche', idea: 'La fiche se retourne : devant la fiche, derrière ce qu’on peut en faire.',
      html: `<div class="k"><div class="f"><div class="r"><strong>Plan de lancement</strong><span>40 min, 4 personnes</span><button class="t" aria-expanded="false" aria-label="Plus d’actions"><i></i><i></i><i></i></button><p class="s" role="status"></p></div>
  <div class="v">${Object.keys(ICO).map((a) => `<button data-a="${a}">${a}</button>`).join('')}<button>← La fiche</button></div></div></div>`,
      css: `
.k { width: min(100%, 280px); height: 200px; perspective: 900px; }
.f { position: relative; height: 100%; transform-style: preserve-3d; transition: transform 560ms cubic-bezier(.5, 0, .2, 1); }
.f[data-dos] { transform: rotateY(180deg); }
.r, .v { position: absolute; inset: 0; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); backface-visibility: hidden; transition: visibility 0s 280ms; }
.r { padding: 18px; }
.r strong { display: block; font-size: 22px; line-height: 1.15; }
.r span { display: block; margin-top: 4px; }
.t { position: absolute; right: 8px; bottom: 8px; display: flex; align-items: center; justify-content: center; gap: 4px; width: 46px; height: 46px; padding: 0; border: 0; background: none; cursor: pointer; }
.t i { width: 6px; height: 6px; border-radius: 50%; background: var(--ink); }
.s { position: absolute; left: 18px; bottom: 20px; margin: 0; font-size: 14px; color: var(--muted); }
.v { display: grid; transform: rotateY(180deg); background: var(--sunken); visibility: hidden; }
.f[data-dos] .v { visibility: visible; }
.f[data-dos] .r { visibility: hidden; }
.v button { min-height: 44px; padding: 0 18px; border: 0; background: none; text-align: left; font-weight: 600; cursor: pointer; }
.v button + button { border-top: 1px solid var(--line); }
.v button:hover { background: var(--surface); }
.v button:focus-visible { outline-offset: -4px; }
.v [data-a=Supprimer] { color: var(--alert); }${rm('.k')}`,
      js(root) {
        const f = root.querySelector('.f'), t = root.querySelector('.t'), s = root.querySelector('.s');
        let timer;
        // The hidden side cannot take the focus before the card is half turned.
        const turn = (on) => { f.toggleAttribute('data-dos', on); t.setAttribute('aria-expanded', on); clearTimeout(timer); timer = setTimeout(() => (on ? root.querySelector('[data-a]') : t).focus(), 320); };
        t.addEventListener('click', () => { s.textContent = ''; turn(true); });
        f.addEventListener('keydown', (e) => { if (e.key === 'Escape' && f.hasAttribute('data-dos')) turn(false); });
        root.querySelectorAll('.v button').forEach((b) => b.addEventListener('click', () => { if (b.dataset.a) s.textContent = `Choisi : ${b.dataset.a.toLowerCase()}`; turn(false); }));
        return () => clearTimeout(timer);
      },
    },
  ],
};

export default { id: 'points', label: 'Points et marques', items: [ruban, ecouter, reflexion, alertes, neutre, initiale, radio, numero, suspension] };
