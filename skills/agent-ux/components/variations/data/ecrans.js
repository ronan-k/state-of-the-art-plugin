// The other pages of the app, laid out differently. Same frame and drawings as dispositions.js.
import { T, tel, fix } from './dispositions.js';

// Neutral workspace drawings (documents, boxes, calendar), coloured by the frame's .d classes.
const FORMES = {
  doc: '<path class="dw" d="M10 4h20l8 8v32H10z"/><path class="da" d="M30 4l8 8h-8z"/><path class="de" d="M15 18h18v3H15zM15 26h18v3H15zM15 34h12v3H15z"/>',
  boite: '<path class="dh" d="M6 16h36v26H6z"/><path class="dg" d="M4 8h40v10H4z"/><path class="de" d="M18 24h12v4H18z"/>',
  agenda: '<rect class="dw" x="6" y="9" width="36" height="33" rx="4"/><path class="da" d="M6 13q0-4 4-4h28q4 0 4 4v6H6z"/><path class="de" d="M13 4h4v9h-4zM31 4h4v9h-4zM13 25h6v5h-6zM22 25h6v5h-6zM31 25h5v5h-5zM13 33h6v5h-6z"/>',
  dossier: '<path class="dg" d="M4 10h15l4 5h21v5H4z"/><path class="dh" d="M4 18h40v24H4z"/><path class="dw" d="M14 26h20v8H14z"/>',
  graphe: '<rect class="dw" x="4" y="6" width="40" height="36" rx="4"/><path class="da" d="M11 26h6v11h-6zM21 18h6v19h-6zM31 12h6v25h-6z"/>',
  note: '<path class="dh" d="M7 7h34v24L31 42H7z"/><path class="dg" d="M31 42V31h10z"/><path class="de" d="M13 15h22v3H13zM13 23h22v3H13z"/>',
  bulle: '<path class="da" d="M4 8h40v26H22l-10 9v-9H4z"/><path class="dw" d="M11 16h26v3H11zM11 23h18v3H11z"/>',
  coche: '<circle class="dj" cx="24" cy="24" r="20"/><path class="dw" d="M12 25l5-5 5 5 10-11 5 5-15 16z"/>',
  rouleau: '<circle class="db" cx="24" cy="24" r="20"/><circle class="dw" cx="24" cy="24" r="9"/><circle class="de" cx="24" cy="24" r="4"/>',
  crayon: '<path class="dg" d="M8 32L32 8l8 8-24 24z"/><path class="dh" d="M8 32l8 8-11 3z"/><path class="de" d="M32 8l3-3q2-2 4 0l4 4q2 2 0 4l-3 3z"/>',
};
const PLAT_F = { guide: 'doc', bilan: 'graphe', charte: 'dossier', budget: 'note', notes: 'bulle', revue: 'agenda', suivi: 'coche', synthese: 'doc' };
const plat = (id) => `<svg class="d" viewBox="0 0 48 48" aria-hidden="true">${FORMES[PLAT_F[id]]}</svg>`;
const PROD = {
  badges: '<path class="dg" d="M19 3h10v10H19z"/><rect class="dw" x="9" y="11" width="30" height="34" rx="4"/><circle class="da" cx="24" cy="23" r="6"/><path class="de" d="M15 34h18v3H15zM18 39h12v3H18z"/>',
  portables: '<rect class="dg" x="9" y="10" width="30" height="24" rx="3"/><rect class="dw" x="12" y="13" width="24" height="18"/><path class="de" d="M2 36h44l-3 5H5z"/>',
  casques: '<path fill="none" stroke="currentColor" stroke-width="4" d="M9 30v-6a15 15 0 0 1 30 0v6"/><rect class="da" x="5" y="26" width="11" height="17" rx="4"/><rect class="da" x="32" y="26" width="11" height="17" rx="4"/>',
  cahiers: '<rect class="da" x="11" y="5" width="28" height="38" rx="3"/><path class="dw" d="M19 12h14v9H19z"/><path class="de" d="M7 10h8v3H7zM7 18h8v3H7zM7 26h8v3H7zM7 34h8v3H7z"/>',
  cables: '<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M13 16v18a7 7 0 0 0 14 0V14a7 7 0 0 1 8-7"/><rect class="da" x="7" y="5" width="12" height="12" rx="2"/><rect class="da" x="33" y="3" width="11" height="9" rx="2"/>',
  stylos: '<path class="da" d="M9 31L31 9l8 8-22 22z"/><path class="dw" d="M9 31l8 8-12 4z"/><path class="de" d="M31 9l4-4q2-2 4 0l4 4q2 2 0 4l-4 4z"/>',
};
const prod = (id) => `<svg class="d" viewBox="0 0 48 48" aria-hidden="true">${PROD[id]}</svg>`;

const partage = {
  id: 'partage', name: 'Partage', size: 'm', trigger: 'change qui voit la fiche, puis donne un droit à quelqu’un',
  spec: 'Fenêtre : niveaux en boutons radio, accès par personne (lire, commenter, modifier), ajout par e-mail, « Copier le lien ».',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Cinq niveaux, puis les personnes et leur accès, puis le lien.',
      html: tel(`<div class="p"><div class="h"><h2>Partager</h2><button class="x" aria-label="Fermer">×</button></div>
<fieldset><legend class="sr">Qui voit la fiche</legend>${['Moi seul', 'Mes contacts', 'Des personnes ou des groupes', 'Tous les membres', 'Public'].map((t, i) => `<label><input type="radio" name="ec-niveau"${i === 2 ? ' checked' : ''}>${t}</label>`).join('')}</fieldset>
<div class="g">${[['Léa', 2], ['Karim', 0]].map(([n, k]) => `<p><span>${n}</span><select aria-label="Accès de ${n}">${['Lire', 'Commenter', 'Modifier'].map((t, i) => `<option${i === k ? ' selected' : ''}>${t}</option>`).join('')}</select></p>`).join('')}</div>
<form novalidate><input type="email" aria-label="Adresse e-mail" placeholder="Adresse e-mail"><button>Ajouter</button></form><button class="go">Copier le lien</button><p class="e" role="status"></p></div>`),
      css: `${T}
.p { padding: 18px 20px; }
.h { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
h2 { font-size: 24px; }
.x { width: 44px; margin-right: -12px; font-size: 24px; text-align: center; }
label { display: flex; align-items: center; gap: 12px; min-height: 44px; border-bottom: 1px solid var(--line); cursor: pointer; }
input[type=radio] { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); }
.g { margin: 14px 0; }
.g p { display: flex; justify-content: space-between; align-items: center; min-height: 48px; }
select, input[type=email] { height: 44px; padding: 0 10px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); }
form { display: flex; gap: 8px; }
form input { flex: 1; min-width: 0; }
form button { padding: 0 12px; border: 1px solid var(--ink); border-radius: var(--r); }
.go { width: 100%; margin-top: 14px; }
.e { min-height: 1.4em; margin-top: 6px; color: var(--muted); }`,
      js(root) {
        const e = root.querySelector('.e'), g = root.querySelector('.g');
        root.querySelector('.go').addEventListener('click', () => { e.textContent = 'Lien copié.'; });
        root.querySelector('.x').addEventListener('click', () => { e.textContent = 'La fenêtre se fermerait ici.'; });
        root.querySelectorAll('[type=radio]').forEach((r, i) => r.addEventListener('change', () => { g.hidden = i !== 2; e.textContent = ''; }));
        root.querySelector('form').addEventListener('submit', (v) => {
          v.preventDefault();
          const c = root.querySelector('[type=email]');
          if (!/^\S+@\S+\.\S+$/.test(c.value)) { e.textContent = 'Il manque la fin de l’adresse.'; c.focus(); return; }
          const p = g.querySelector('p:last-child').cloneNode(true);
          p.querySelector('span').textContent = c.value.split('@')[0];
          p.querySelector('select').setAttribute('aria-label', `Accès de ${c.value}`);
          g.append(p);
          e.textContent = `${c.value} peut lire la fiche.`;
          c.value = '';
        });
      },
    },
    {
      id: 'cercles', name: 'Cercles', idea: 'Toi au centre, le monde autour. On touche un cercle, la couleur s’étend jusque-là.',
      html: fix(`<h2>Jusqu’où va cette fiche ?</h2><div class="c">${[['Tout le monde', 3], ['Contacts', 2], ['Projet', 1], ['Toi', 0]].map(([t, n]) => `<button class="r r${n}" data-n="${n}"><span>${t}</span></button>`).join('')}<div class="g" aria-hidden="true">${[[1, 34, 41], [1, 66, 40], [1, 50, 68], [2, 22, 34], [2, 78, 33], [2, 26, 72], [2, 76, 70], [3, 8, 24], [3, 92, 22], [3, 7, 80], [3, 93, 78], [3, 50, 95]].map(([n, x, y]) => `<i data-n="${n}" style="left:${x}%;top:${y}%"></i>`).join('')}</div></div><p class="e" role="status"></p><button class="go">Copier le lien</button>`),
      css: `${T}
.fix { padding: 22px 20px 20px; }
h2 { font-size: 30px; line-height: 1.06; letter-spacing: -.02em; }
.c { position: relative; flex: none; align-self: center; width: 300px; height: 300px; margin: 18px 0 14px; }
.r { position: absolute; left: 50%; top: 50%; translate: -50% -50%; border: 1.5px solid var(--ink); border-radius: 50%; background: var(--surface); text-align: center; transition: background-color 260ms calc(var(--w, 0) * 90ms); }
.r span { position: absolute; left: 0; right: 0; top: 9px; font-weight: 600; font-size: 14px; }
.r3 { --k: 0; width: 300px; height: 300px; border-style: dashed; }
.r2 { --k: 1; width: 226px; height: 226px; }
.r1 { --k: 2; width: 152px; height: 152px; }
.r0 { width: 72px; height: 72px; }
.r0 span { top: 50%; translate: 0 -50%; font-size: 17px; }
.r[aria-pressed=true] { background: color-mix(in srgb, var(--accent) calc(12% + var(--k, 0) * 10%), var(--surface)); }
.r0[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
.g i { position: absolute; width: 14px; height: 14px; margin: -7px; border: 1.5px solid var(--muted); border-radius: 50%; background: var(--surface); pointer-events: none; transition: background-color 200ms, scale 320ms cubic-bezier(.3, 1.7, .5, 1); transition-delay: calc(var(--w, 0) * 90ms + 80ms); }
.g i.on { background: var(--ink); border-color: var(--ink); scale: 1.25; }
.e { flex: 1; font-size: 17px; }
.go:disabled { background: var(--sunken); color: var(--muted); cursor: default; }`,
      js(root) {
        const r = [...root.querySelectorAll('.r')], g = [...root.querySelectorAll('.g i')], e = root.querySelector('.e'), go = root.querySelector('.go');
        const dit = ['Personne d’autre que toi ne la voit.', 'Léa, Karim et Jeanne la voient.', 'Ton équipe et tes 24 contacts la voient.', 'N’importe qui peut la trouver, même sans compte.'];
        let n = 0;
        const va = (k) => {
          const de = n;
          n = k;
          [...r, ...g].forEach((x) => {
            const m = +x.dataset.n;
            x.style.setProperty('--w', Math.max(0, k > de ? m - de - 1 : de - m));
            if (x.matches('.r')) x.setAttribute('aria-pressed', m <= k); else x.classList.toggle('on', m <= k);
          });
          e.textContent = dit[k];
          go.disabled = !k;
          go.textContent = k ? 'Copier le lien' : 'Rien à envoyer';
        };
        r.forEach((x) => x.addEventListener('click', () => va(+x.dataset.n)));
        go.addEventListener('click', () => { go.textContent = 'Lien copié'; });
        va(1);
      },
    },
    {
      id: 'places', name: 'Tour de table', idea: 'On invite en donnant une place. La place pour lire, la bulle pour commenter, le crayon pour modifier.',
      html: fix(`<h2>Qui travaille avec toi ?</h2><div class="t">${[0, 1, 2, 3].map(() => '<button class="s"><svg viewBox="0 0 100 64" aria-hidden="true"><circle cx="50" cy="18" r="13"/><path d="M26 58v-6c0-22 48-22 48 0v6z"/><path class="fo" d="M0 6h24v18H13l-7 7v-7H0z"/><path class="co" d="M77 54l2-9 15-33 7 3-15 33z"/></svg><b></b><small></small></button>').join('')}</div><p class="e" role="status">Touche une place pour changer le droit.</p><h3>À inviter</h3><div class="q"></div>`),
      css: `${T}
.fix { padding: 22px 20px 16px; }
h2 { font-size: 28px; line-height: 1.08; letter-spacing: -.02em; }
h3 { font-size: 15px; margin: 12px 0 6px; }
.t { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 16px 0 10px; padding: 14px 10px; border-radius: 26px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 34%, var(--surface)); }
.s { display: grid; justify-items: center; align-content: start; height: 138px; padding: 8px 4px; border-radius: var(--r); text-align: center; overflow: hidden; }
.s b { min-height: 1.35em; }
.s small { font-size: 14px; min-height: 1.35em; }
svg { width: 112px; height: 72px; fill: none; stroke: var(--ink); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
circle, path:not([class]) { fill: var(--surface); }
.fo, .co { opacity: 0; transition: transform 340ms cubic-bezier(.3, 1.5, .5, 1), opacity 100ms; }
.fo { transform: translateY(-60px); }
.co { transform: translateY(60px); }
.s[data-k="0"] { cursor: default; }
.s[data-k="0"] :is(circle, path:not([class])) { fill: none; stroke-dasharray: 5 6; }
.s:not([data-k="0"]) svg { animation: pose 300ms cubic-bezier(.4, 0, .9, .6); }
.s:is([data-k="2"], [data-k="3"]) .fo, .s[data-k="3"] .co { transform: none; opacity: 1; }
.e { min-height: 2.7em; }
.q { display: flex; flex-wrap: wrap; gap: 8px; }
.q button { padding: 0 16px; border: 1.5px solid var(--ink); border-radius: 22px; font-weight: 600; }
.q button:active { translate: 0 -4px; }
.q button:disabled { opacity: .45; cursor: default; }
@keyframes pose { from { transform: translateY(-34px) scale(1.15); opacity: 0; } }`,
      js(root) {
        const s = [...root.querySelectorAll('.s')], q = root.querySelector('.q'), e = root.querySelector('.e');
        const droits = ['', 'lit', 'commente', 'modifie'], gens = ['Karim', 'Jeanne', 'Paul', 'Inès', 'Léa'];
        const place = [['Léa', 3], null, null, null];
        const invite = (n) => {
          const b = root.ownerDocument.createElement('button');
          b.textContent = n;
          b.disabled = place.every(Boolean);
          b.addEventListener('click', () => { const i = place.findIndex((p) => !p); place[i] = [n, 1]; e.textContent = `${n} peut lire la fiche.`; peint(); s[i].focus({ preventScroll: true }); });
          return b;
        };
        const peint = () => {
          s.forEach((b, i) => {
            const [n, k] = place[i] || ['', 0];
            b.dataset.k = k;
            b.children[1].textContent = n;
            b.children[2].textContent = k ? droits[k] : 'libre';
            b.disabled = !k;
            b.setAttribute('aria-label', k ? `${n} ${droits[k]}. Changer` : 'Place libre');
          });
          q.replaceChildren(...gens.filter((n) => !place.some((p) => p && p[0] === n)).map(invite));
        };
        s.forEach((b, i) => b.addEventListener('click', () => {
          const p = place[i];
          p[1] = (p[1] + 1) % 4;
          e.textContent = p[1] ? `${p[0]} ${droits[p[1]]} la fiche.` : `${p[0]} quitte la réunion.`;
          if (!p[1]) place[i] = null;
          peint();
        }));
        peint();
      },
    },
    {
      id: 'phrase', name: 'Une phrase', idea: 'Le partage se lit à voix haute. On touche un mot souligné, il change : pas de tableau de droits.',
      html: fix('<div class="p"><p><button></button> peut <button></button> ce guide <button></button>.</p><p>Les autres <button></button>.</p></div><div class="b"><button class="go">Envoyer</button><p class="e" role="status">Rien n’est encore parti.</p></div>'),
      css: `${T}
.fix { justify-content: space-between; padding: 26px 22px 20px; }
.p { font-size: 36px; line-height: 1.3; font-weight: 700; letter-spacing: -.025em; }
.p p + p { margin-top: 18px; }
.p button { display: inline-block; font-weight: inherit; letter-spacing: inherit; line-height: 1.1; text-decoration: underline 4px var(--accent); text-underline-offset: 6px; overflow: hidden; }
.p button:hover { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.p span { display: block; animation: tourne 300ms var(--ease); }
.go { width: 100%; min-height: 56px; font-size: 18px; }
.e { min-height: 2.8em; margin-top: 10px; }
@keyframes tourne { from { transform: translateY(70%) rotate(4deg); opacity: 0; } }`,
      js(root) {
        const mots = [['Léa', 'Karim', 'Sacha', 'Jeanne'], ['lire', 'commenter', 'modifier'], ['pour toujours', 'jusqu’à dimanche', 'pendant un mois'], ['ne voient rien', 'voient le titre', 'peuvent demander']];
        const n = [0, 2, 0, 0], e = root.querySelector('.e'), go = root.querySelector('.go');
        const met = (b, i) => { const s = root.ownerDocument.createElement('span'); s.textContent = mots[i][n[i]]; b.replaceChildren(s); };
        root.querySelectorAll('.p button').forEach((b, i) => {
          met(b, i);
          b.addEventListener('click', () => { n[i] = (n[i] + 1) % mots[i].length; met(b, i); go.textContent = 'Envoyer'; e.textContent = 'Rien n’est encore parti.'; });
        });
        go.addEventListener('click', () => {
          const deja = go.textContent !== 'Envoyer';
          go.textContent = deja ? 'Envoyer' : 'Reprendre';
          e.textContent = deja ? 'Partage repris.' : `C’est parti : ${mots[0][n[0]]} peut ${mots[1][n[1]]} la fiche.`;
        });
      },
    },
    {
      id: 'etages', name: 'Quatre étages', idea: 'Chaque droit est un étage. On touche un prénom, il monte d’un cran ; tout en haut il redescend.',
      html: fix(`<h2>Guide d’accueil</h2><div class="m">${[['Modifie', 3], ['Commente', 2], ['Lit', 1], ['Ne voit rien', 0]].map(([t, n]) => `<section data-n="${n}"><h3>${t}</h3><div></div></section>`).join('')}</div><p class="e" role="status">Touche un prénom pour le faire monter.</p>`),
      css: `${T}
.fix { padding: 20px 0 14px; }
h2 { padding: 0 20px 14px; font-size: 24px; letter-spacing: -.01em; }
.m { flex: 1; display: grid; grid-template-rows: repeat(4, 1fr); }
section { padding: 10px 20px; border-top: 1.5px solid var(--ink); }
h3 { font-size: 15px; }
[data-n="3"] { background: color-mix(in srgb, var(--accent) 34%, var(--surface)); }
[data-n="2"] { background: color-mix(in srgb, var(--accent) 20%, var(--surface)); }
[data-n="1"] { background: color-mix(in srgb, var(--accent) 9%, var(--surface)); }
[data-n="0"] { border-top-style: dashed; }
section div { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
section button { padding: 0 14px; border-radius: 22px; background: var(--ink); color: var(--surface); font-weight: 600; }
[data-n="0"] button { background: var(--surface); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
.e { min-height: 2.6em; padding: 10px 20px 0; border-top: 1.5px solid var(--ink); }`,
      js(root) {
        const et = [0, 1, 2, 3].map((n) => root.querySelector(`[data-n="${n}"] div`)), e = root.querySelector('.e');
        const dit = ['ne voit plus la fiche', 'peut la lire', 'peut la commenter', 'peut la modifier'];
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        [['Léa', 3], ['Karim', 1], ['Jeanne', 0], ['Paul', 0]].forEach(([nom, k]) => {
          const b = root.ownerDocument.createElement('button');
          b.textContent = nom;
          b.addEventListener('click', () => {
            const de = new Map([...root.querySelectorAll('section button')].map((x) => [x, x.getBoundingClientRect()]));
            k = (k + 1) % 4;
            et[k].append(b);
            b.focus({ preventScroll: true });
            e.textContent = `${nom} ${dit[k]}.`;
            if (calme) return;
            de.forEach((o, x) => {
              const r = x.getBoundingClientRect(), dx = o.left - r.left, dy = o.top - r.top;
              if (dx || dy) x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: x === b ? 420 : 240, easing: x === b ? 'cubic-bezier(.3, 1.35, .5, 1)' : 'ease-out' });
            });
          });
          et[k].append(b);
        });
      },
    },
    {
      id: 'enveloppe', name: 'Enveloppe', idea: 'La fiche part comme une lettre : on écrit pour qui, elle glisse dedans et le rabat se ferme.',
      html: fix(`<h2>Pour qui ?</h2><div class="q">${['Léa', 'Karim', 'Sacha'].map((n) => `<button aria-pressed="${n === 'Léa'}">${n}</button>`).join('')}</div><div class="en"><div class="v"><div class="ca"><b>Guide d’accueil</b><span>35 min, pour 4</span><div class="im">${plat('guide')}</div></div><svg class="po" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L50 55L100 0V100H0Z"/><path d="M0 100L37 41M100 100L63 41"/></svg><div class="ra"></div><p class="ad"></p></div></div><p class="e" role="status"></p><button class="go">Envoyer</button>`),
      css: `${T}
.fix { padding: 22px 20px 20px; }
h2 { font-size: 30px; letter-spacing: -.02em; }
.q { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.q button { padding: 0 15px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; }
.q [aria-pressed=true] { background: var(--ink); color: var(--surface); }
.en { flex: 1; display: grid; align-items: end; padding-bottom: 14px; }
.ra { z-index: 0; }
.v { position: relative; height: 170px; background: color-mix(in srgb, var(--accent) 40%, var(--surface)); box-shadow: inset 0 0 0 1.5px var(--ink); transition: transform 480ms cubic-bezier(.2, .8, .3, 1); }
.ca { z-index: 1; position: absolute; left: 30px; right: 30px; bottom: 20px; height: 170px; padding: 14px; border: 1.5px solid var(--ink); background: var(--surface); transform: translateY(-28px); clip-path: inset(0); transition: transform 260ms 240ms cubic-bezier(.6, 0, .3, 1), clip-path 260ms 240ms cubic-bezier(.6, 0, .3, 1); }
.ca b, .ca span { display: block; }
.ca b { font-size: 19px; }
.im { width: 62px; margin: 4px auto 0; }
.po { z-index: 2; position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; }
.po path { fill: color-mix(in srgb, var(--accent) 22%, var(--surface)); stroke: var(--ink); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
.po path + path { fill: none; }
.ra { position: absolute; inset: 0 0 auto; height: 92px; background: color-mix(in srgb, var(--accent) 64%, var(--surface)); clip-path: polygon(0 0, 100% 0, 50% 100%); transform: scaleY(-1); transform-origin: 50% 0; transition: transform 160ms; }
.ad { z-index: 3; position: absolute; left: 50%; translate: -50% 0; width: max-content; max-width: 90%; padding: 2px 12px; background: var(--surface); text-align: center; bottom: 12px; font-size: 20px; font-weight: 700; line-height: 1.15; }
.part .ca { transform: translateY(70px); clip-path: inset(0 0 50px); transition-delay: 0ms; }
.part .ra { z-index: 4; transform: none; transition: transform 180ms 230ms cubic-bezier(.3, 0, .2, 1); }
.part .v { transform: translate(130%, -60px) rotate(9deg); transition: transform 440ms 430ms cubic-bezier(.7, -.3, .9, .5); }
.e { min-height: 2.8em; font-size: 16px; }
.go { min-height: 52px; }
.go:disabled { background: var(--sunken); color: var(--muted); cursor: default; }`,
      js(root) {
        const q = [...root.querySelectorAll('.q button')], en = root.querySelector('.en'), ad = root.querySelector('.ad'), e = root.querySelector('.e'), go = root.querySelector('.go');
        const noms = () => q.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent);
        const liste = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0] || '');
        const dit = () => {
          const l = noms();
          ad.textContent = liste(l) || 'Personne encore';
          go.disabled = !l.length;
          e.textContent = l.length ? `${liste(l)} ${l.length > 1 ? 'pourront' : 'pourra'} la lire et la garder.` : 'Choisis au moins un prénom.';
        };
        q.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); dit(); }));
        go.addEventListener('click', () => {
          const part = en.classList.toggle('part');
          q.forEach((b) => { b.disabled = part; });
          go.textContent = part ? 'Rattraper la lettre' : 'Envoyer';
          if (part) e.textContent = `Partie chez ${liste(noms())}.`; else dit();
        });
        dit();
      },
    },
    {
      id: 'crans', name: 'Crans par personne', idea: 'Une ligne par proche. Plus on la tire vers la droite, plus la personne peut agir. Sobre et rapide.',
      html: fix(`<h2>Partager le guide</h2><div class="l">${[['Léa', 3], ['Karim', 1], ['Jeanne', 0], ['Paul', 2]].map(([n, v]) => `<label style="--v:${v}"><b>${n}</b><output></output><input type="range" min="0" max="3" value="${v}" aria-label="Accès de ${n}"></label>`).join('')}</div><p class="k" aria-hidden="true"><span>rien</span><span>lire</span><span>commenter</span><span>modifier</span></p><div class="b"><button class="go">Copier le lien</button><p class="e" role="status"></p></div>`),
      css: `${T}
.fix { padding: 22px 20px 16px; }
h2 { font-size: 26px; letter-spacing: -.015em; margin-bottom: 16px; }
.l { display: grid; gap: 8px; }
label { position: relative; display: grid; align-content: center; height: 72px; padding: 0 16px; background: var(--sunken); border-radius: var(--r); overflow: hidden; isolation: isolate; }
label::before { content: ""; position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--accent) 32%, var(--surface)); border-right: 4px solid var(--accent); transform: translateX(calc((var(--v) / 3 - 1) * 100%)); transition: transform 280ms cubic-bezier(.3, 1.3, .5, 1); }
label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
b { font-size: 19px; line-height: 1.2; }
output { font-size: 15px; }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
.k { display: flex; justify-content: space-between; margin: 10px 0; font-size: 14px; color: var(--muted); }
.b { margin-top: auto; }
.go { width: 100%; }
.e { min-height: 2.8em; margin-top: 8px; }`,
      js(root) {
        const dit = ['ne la voit pas', 'peut lire', 'peut commenter', 'peut modifier'], e = root.querySelector('.e');
        root.querySelectorAll('label').forEach((l) => {
          const i = l.querySelector('input'), o = l.querySelector('output');
          const f = () => { l.style.setProperty('--v', i.value); o.textContent = dit[i.value]; i.setAttribute('aria-valuetext', dit[i.value]); e.textContent = ''; };
          i.addEventListener('input', f);
          f();
        });
        root.querySelector('.go').addEventListener('click', () => {
          const n = [...root.querySelectorAll('input')].filter((i) => +i.value).length;
          e.textContent = n ? `Lien copié. Il s’ouvre pour ${n} personne${n > 1 ? 's' : ''}.` : 'Personne ne pourrait l’ouvrir : donne d’abord un accès.';
        });
      },
    },
    {
      id: 'vu-par', name: 'Vu par eux', idea: 'On regarde la fiche avec les yeux de l’autre. Ce qui lui est caché se plie, on touche le pli pour le montrer.',
      html: fix(`<div class="f"><h2>Guide d’accueil</h2>${[['Éléments', '7 éléments pour 4 personnes'], ['Étapes', '6 étapes, 35 min'], ['Prix', '8 € environ'], ['Ta note', 'Trop long la dernière fois'], ['Tes photos', '3 photos de l’atelier']].map(([a, b]) => `<div class="l"><p><b>${a}</b><span>${b}</span></p><button>Montrer : ${a.toLowerCase()}</button></div>`).join('')}</div><p class="e" role="status"></p><fieldset><legend>Regarder comme</legend>${['Toi', 'Léa', 'Contacts', 'Inconnu'].map((t, i) => `<label><input type="radio" name="ec-yeux"${i ? '' : ' checked'}>${t}</label>`).join('')}</fieldset>`),
      css: `${T}
.f { flex: 1; padding: 20px 20px 0; }
h2 { font-size: 28px; line-height: 1.06; letter-spacing: -.02em; margin-bottom: 14px; }
.l p { display: grid; align-content: center; height: 62px; overflow: hidden; border-top: 1px solid var(--line); transition: height 340ms cubic-bezier(.5, 0, .2, 1); }
.l span { color: var(--muted); }
.l button { display: block; width: 100%; height: 0; min-height: 0; overflow: hidden; visibility: hidden; opacity: 0; transition: height 340ms cubic-bezier(.5, 0, .2, 1), opacity 120ms, visibility 120ms; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.l[data-off] p { height: 0; border: 0; }
.l[data-off] button { height: 44px; visibility: visible; opacity: 1; border-top: 2px dashed var(--muted); transition: height 340ms cubic-bezier(.5, 0, .2, 1), opacity 180ms 140ms; }
.e { padding: 8px 20px; font-weight: 600; }
fieldset { display: grid; grid-template-columns: repeat(4, auto); padding: 8px; background: var(--ink); color: var(--surface); }
legend { float: left; grid-column: 1 / -1; padding: 6px 8px; font-size: 14px; }
label { display: grid; place-items: center; min-height: 48px; padding: 0 8px; border-radius: var(--r); font-weight: 600; cursor: pointer; }
label:has(:checked) { background: var(--surface); color: var(--ink); }
label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -5px; }
input { position: absolute; opacity: 0; }`,
      js(root) {
        const cache = [[], [3], [2, 3, 4], [1, 2, 3, 4]].map((x) => new Set(x)), qui = ['Toi', 'Léa', 'Tes contacts', 'Un inconnu'];
        const l = [...root.querySelectorAll('.l')], r = [...root.querySelectorAll('input')], e = root.querySelector('.e');
        let n = 0;
        const peint = () => {
          l.forEach((x, i) => { x.toggleAttribute('data-off', cache[n].has(i)); x.querySelector('p').setAttribute('aria-hidden', cache[n].has(i)); });
          const c = cache[n].size, s = c > 1 ? 's' : '';
          e.textContent = !n ? 'Toi, tu vois tout.' : c ? `${qui[n]} : ${c} partie${s} cachée${s}.` : `${qui[n]} : tout est visible.`;
        };
        r.forEach((x, i) => x.addEventListener('change', () => { n = i; peint(); }));
        l.forEach((x, i) => x.querySelector('button').addEventListener('click', () => { cache[n].delete(i); peint(); r[n].focus({ preventScroll: true }); }));
        peint();
      },
    },
    {
      id: 'maillon', name: 'Le lien d’abord', idea: 'Le plus courant en premier : deux réglages, un gros bouton. Les maillons se ferment quand le lien existe.',
      html: fix(`<div class="i"><svg viewBox="0 0 200 90" aria-hidden="true"><rect class="g" x="22" y="22" width="92" height="46" rx="23"/><rect class="k" x="86" y="22" width="92" height="46" rx="23"/></svg></div><h2>Un lien pour ce guide</h2><fieldset><legend>Il permet de</legend>${['lire', 'commenter', 'modifier'].map((t, i) => `<label><input type="radio" name="ec-droit" value="${t}"${i ? '' : ' checked'}>${t}</label>`).join('')}</fieldset><fieldset><legend>Il fonctionne</legend>${['un jour', 'une semaine', 'toujours'].map((t, i) => `<label><input type="radio" name="ec-duree" value="${t}"${i === 1 ? ' checked' : ''}>${t}</label>`).join('')}</fieldset><div class="b"><button class="go">Copier le lien</button><button class="non" hidden>Couper ce lien</button><p class="e" role="status"></p></div>`),
      css: `${T}
.fix { padding: 14px 20px; }
.i { display: grid; place-items: center; height: 130px; }
.i svg { display: block; width: 220px; aspect-ratio: auto; overflow: visible; }
rect { fill: none; stroke: var(--ink); stroke-width: 11; transition: transform 420ms cubic-bezier(.3, 1.5, .5, 1), stroke 200ms; }
.g { transform: translateX(-20px) rotate(-7deg); transform-origin: 68px 45px; }
rect.k { transform: translateX(20px) rotate(7deg); transform-origin: 132px 45px; }
.ok rect.g, .ok rect.k { transform: none; }
.ok rect.k { stroke: var(--accent); }
h2 { font-size: 26px; letter-spacing: -.02em; margin-bottom: 8px; }
fieldset { display: grid; grid-template-columns: repeat(3, auto); gap: 6px; }
legend { float: left; grid-column: 1 / -1; margin-top: 10px; padding: 0; }
label { display: grid; place-items: center; min-height: 48px; border: 1.5px solid var(--muted); border-radius: var(--r); font-weight: 600; cursor: pointer; }
label:has(:checked) { border-color: var(--ink); background: var(--ink); color: var(--surface); }
label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
input { position: absolute; opacity: 0; }
.b { margin-top: auto; }
.go { width: 100%; min-height: 54px; font-size: 17px; }
.non { width: 100%; text-align: center; text-decoration: underline 2px; text-underline-offset: 4px; }
.e { min-height: 2.8em; margin-top: 8px; }
[hidden] { display: none; }`,
      js(root) {
        const i = root.querySelector('.i'), go = root.querySelector('.go'), non = root.querySelector('.non'), e = root.querySelector('.e');
        const val = (n) => root.querySelector(`[name=ec-${n}]:checked`).value;
        const ouvre = () => { i.classList.remove('ok'); go.textContent = 'Copier le lien'; non.hidden = true; e.textContent = ''; };
        go.addEventListener('click', () => {
          i.classList.add('ok');
          go.textContent = 'Lien copié';
          non.hidden = false;
          e.textContent = `Qui le reçoit peut ${val('droit')} la fiche, ${val('duree') === 'toujours' ? 'sans limite' : `pendant ${val('duree')}`}.`;
        });
        non.addEventListener('click', () => { ouvre(); e.textContent = 'Lien coupé. Il ne s’ouvre plus.'; go.focus({ preventScroll: true }); });
        root.querySelectorAll('input').forEach((x) => x.addEventListener('change', ouvre));
      },
    },
  ],
};

const nouvelle = {
  id: 'nouvelle-fiche', name: 'Nouvelle fiche', size: 'm', trigger: 'choisis une source, ou écris dans le champ',
  spec: 'Choix de la source : lien (« Lire la page »), texte (« Analyser »), dictée, page blanche, fichier d’une autre application.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Les cinq sources l’une sous l’autre, chacune avec son bouton.',
      html: tel('<div class="p"><h2>Nouvelle fiche</h2><section><h3>Depuis un lien</h3><div class="r"><input type="url" aria-label="Adresse de la page" placeholder="Adresse de la page"><button class="go">Lire la page</button></div></section><section><h3>Depuis un texte</h3><textarea rows="3" aria-label="Texte de la fiche" placeholder="Colle ta fiche"></textarea><button>Analyser</button></section><section><h3>À la voix</h3><button class="di">Dicter</button></section><section><h3>Autrement</h3><div class="r"><button>Page blanche</button><button>Un fichier</button></div></section><p class="e" role="status"></p></div>'),
      css: `${T}
.p { padding: 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
section { padding: 12px 0 14px; border-bottom: 1px solid var(--line); }
h3 { margin-bottom: 8px; font-size: 16px; }
.r { display: flex; gap: 8px; }
input, textarea { flex: 1; min-width: 0; width: 100%; min-height: 48px; padding: 10px 12px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); resize: none; }
.r .go { flex: none; padding: 0 14px; }
section button:not(.go) { padding: 0 16px; border: 1px solid var(--ink); border-radius: var(--r); }
textarea + button { margin-top: 8px; }
.e { min-height: 1.4em; padding-top: 10px; }`,
      js(root) {
        const e = root.querySelector('.e');
        root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
          if (b.matches('.di')) { const on = b.textContent === 'Dicter'; b.textContent = on ? 'Arrêter' : 'Dicter'; e.textContent = on ? 'J’écoute.' : 'Dictée arrêtée.'; return; }
          const c = b.parentElement.querySelector('input, textarea');
          e.textContent = c && !c.value.trim() ? 'Il n’y a encore rien à lire.' : { 'Lire la page': 'Je lis la page.', Analyser: 'Je range le texte.', 'Page blanche': 'Une page vide s’ouvre.', 'Un fichier': 'Choisis un fichier.' }[b.textContent];
        }));
      },
    },
    {
      id: 'une-boite', name: 'Une seule boîte', idea: 'Un seul champ comprend tout seul : une adresse, un texte ou un nom. Le bouton dit ce qui va se passer.',
      html: fix('<h2>Qu’est-ce qu’on ajoute ?</h2><div class="z"><textarea aria-label="Lien, texte ou nom de la tâche" placeholder="Colle un lien, une fiche, ou écris un nom"></textarea><p class="k" role="status"></p></div><button class="go"></button><p class="es">Pour essayer</p><div class="q"><button data-t="www.atelier.exemple/guide">Un lien</button><button data-t="Préparer le badge&#10;Ouvrir les accès&#10;Relire la charte, puis faire signer.">Un texte</button><button data-t="Guide de Sacha">Un nom</button></div><div class="a"><button>Dicter</button><button>Un fichier</button></div>'),
      css: `${T}
.fix { padding: 24px 20px 0; }
h2 { font-size: 32px; line-height: 1.05; letter-spacing: -.025em; }
.z { flex: none; margin: 18px 0 10px; border: 2px solid var(--ink); border-radius: calc(var(--r) * 2); overflow: hidden; }
.z:focus-within { outline: 3px solid var(--accent); outline-offset: 2px; }
textarea { display: block; width: 100%; height: 150px; padding: 16px; border: 0; background: none; font-size: 18px; line-height: 1.4; resize: none; outline: 0; }
.k { display: flex; align-items: center; min-height: 44px; padding: 0 16px; background: var(--sunken); font-weight: 600; }
.k span, .go span { display: inline-block; animation: vient 240ms var(--ease); }
.go { flex: none; min-height: 54px; font-size: 17px; overflow: hidden; }
.es { margin: 18px 0 0; color: var(--muted); }
.q { display: flex; gap: 18px; }
.q button { min-width: 44px; text-decoration: underline 2px; text-underline-offset: 4px; font-weight: 600; }
.a { display: grid; grid-template-columns: 1fr 1fr; margin: auto -20px 0; border-top: 1.5px solid var(--ink); }
.a button { min-height: 60px; text-align: center; font-weight: 600; }
.a button:focus-visible { outline-offset: -4px; }
.a button + button { border-left: 1.5px solid var(--ink); }
@keyframes vient { from { transform: translateY(14px); opacity: 0; } }`,
      js(root) {
        const t = root.querySelector('textarea'), k = root.querySelector('.k'), go = root.querySelector('.go');
        const cas = { rien: ['Rien encore', 'Ouvrir une page blanche', 'Page blanche ouverte'], lien: ['C’est une adresse', 'Lire la page', 'Lecture de la page…'], texte: ['C’est une fiche', 'Ranger ce texte', 'Texte rangé, à relire'], nom: ['C’est un nom de tâche', 'Écrire cette fiche', 'Fiche créée'] };
        let n = '';
        const met = (x, mot) => { const s = root.ownerDocument.createElement('span'); s.textContent = mot; x.replaceChildren(s); };
        const lit = () => {
          const v = t.value.trim();
          const m = !v ? 'rien' : /^(https?:\/\/|www\.)\S+$/.test(v) ? 'lien' : v.includes('\n') || v.length > 60 ? 'texte' : 'nom';
          if (m === n) return;
          n = m;
          met(k, cas[m][0]);
          met(go, cas[m][1]);
        };
        t.addEventListener('input', lit);
        root.querySelectorAll('.q button').forEach((b) => b.addEventListener('click', () => { t.value = b.dataset.t; n = ''; lit(); }));
        go.addEventListener('click', () => met(k, cas[n][2]));
        root.querySelectorAll('.a button').forEach((b, i) => b.addEventListener('click', () => met(k, i ? 'Choisis un fichier' : 'J’écoute, parle')));
        lit();
      },
    },
    {
      id: 'cinq-portes', name: 'Cinq portes', idea: 'Cinq bandes pleine largeur, impossibles à rater. Celle qu’on touche s’ouvre et pousse les autres.',
      html: fix([['Un lien', 'Lire la page', 'Adresse de la page'], ['Un texte', 'Ranger', 'Ta fiche, en vrac'], ['Ta voix', 'Parler', '', 'Raconte-la comme tu veux, je la mets en ordre.'], ['Un fichier', 'Choisir un fichier', '', 'Celui de ton ancienne application.'], ['Une page blanche', 'Commencer', 'Nom de la tâche']].map(([t, b, c, p], i) => `<section class="s s${i}"${i ? '' : ' data-on'}><button class="t" aria-expanded="${!i}">${t}</button><div class="c">${c ? `<input aria-label="${c}" placeholder="${c}">` : `<p>${p}</p>`}<button class="b">${b}</button></div></section>`).join('')),
      css: `${T}
.s { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; transition: flex-grow 380ms cubic-bezier(.4, 0, .1, 1); }
.s[data-on] { flex-grow: 2.8; }
.s0 { background: var(--ink); color: var(--surface); }
.s1 { background: var(--accent); color: var(--accent-ink); }
.s2 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 46%, var(--surface)); }
.s3 { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
.s4 { background: var(--surface); }
.t { flex: none; width: 100%; height: 88px; padding: 0 20px; font-size: 24px; font-weight: 700; letter-spacing: -.02em; }
.t:focus-visible { outline: 3px solid currentColor; outline-offset: -8px; }
.c { display: grid; gap: 10px; padding: 0 20px; visibility: hidden; opacity: 0; transition: opacity 160ms, visibility 160ms; }
.s[data-on] .c { visibility: visible; opacity: 1; transition: opacity 240ms 200ms, visibility 1ms; }
.c p { min-height: 50px; font-size: 17px; }
input { height: 50px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); color: var(--ink); font-size: 17px; }
.b { min-height: 50px; border: 2px solid currentColor; border-radius: var(--r); font-weight: 700; text-align: center; }
:is(input, .b):focus-visible { outline-color: currentColor; }`,
      js(root) {
        const s = [...root.querySelectorAll('.s')];
        s.forEach((x) => {
          const b = x.querySelector('.b'), c = x.querySelector('input'), nom = b.textContent;
          x.querySelector('.t').addEventListener('click', () => s.forEach((y) => { y.toggleAttribute('data-on', y === x); y.querySelector('.t').setAttribute('aria-expanded', y === x); }));
          b.addEventListener('click', () => {
            if (c && !c.value.trim()) { c.focus(); return; }
            b.textContent = b.textContent === nom ? 'C’est lancé. Arrêter' : nom;
          });
        });
      },
    },
    {
      id: 'dictee', name: 'Raconte-la', idea: 'Un seul grand rond : on parle, les phrases se posent et deviennent des éléments et des étapes.',
      html: fix(`<h2>Raconte ta fiche</h2><ul class="l" aria-live="polite"></ul><button class="m" aria-pressed="false" aria-label="Dicter"><span aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i style="--i:${i}"></i>`).join('')}</span></button><p class="e" role="status">Touche et parle</p><div class="a"><button>Coller</button><button>Écrire</button><button>Fichier</button></div>`),
      css: `${T}
.fix { align-items: center; padding: 24px 20px 8px; }
h2 { align-self: start; font-size: 30px; letter-spacing: -.02em; }
.l { flex: 1; width: 100%; padding-top: 14px; overflow: hidden; }
li { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 7px 0; font-size: 18px; border-bottom: 1px solid var(--line); animation: pose 420ms cubic-bezier(.3, 1.4, .5, 1); }
li small { flex: none; font-size: 14px; color: var(--muted); animation: apres 240ms 620ms both; }
.m { display: grid; place-items: center; width: 148px; height: 148px; border-radius: 50%; background: var(--accent); transition: border-radius 320ms cubic-bezier(.3, 1.4, .5, 1), background-color 200ms; }
.m[aria-pressed=true] { border-radius: 34px; background: var(--ink); }
.m:active { scale: .96; }
.m span { display: flex; align-items: center; gap: 7px; height: 60px; }
.m i { width: 8px; height: 8px; border-radius: 4px; background: var(--accent-ink); transition: height 200ms; }
.m[aria-pressed=true] i { height: 52px; background: var(--surface); animation: voix 620ms calc(var(--i) * -170ms) ease-in-out infinite alternate; }
.e { margin: 12px 0 14px; font-size: 17px; font-weight: 600; }
.a { display: flex; justify-content: center; gap: 26px; width: 100%; border-top: 1px solid var(--line); }
.a button { min-width: 48px; min-height: 52px; font-weight: 600; text-align: center; }
@keyframes pose { from { transform: translateY(60px) scale(.8); opacity: 0; } }
@keyframes apres { from { opacity: 0; } }
@keyframes voix { from { transform: scaleY(.18); } }`,
      js(root) {
        const m = root.querySelector('.m'), l = root.querySelector('.l'), e = root.querySelector('.e'), doc = root.ownerDocument;
        const dit = [['Un badge d’accès', 'élément'], ['Un ordinateur portable', 'élément'], ['Un casque', 'élément'], ['J’ouvre les accès', 'étape'], ['Et je présente l’équipe', 'étape']];
        let n = 0, t;
        const fin = () => { clearTimeout(t); m.setAttribute('aria-pressed', false); m.setAttribute('aria-label', 'Dicter'); e.textContent = n === dit.length ? 'Fiche prête à relire' : n ? 'Touche pour continuer' : 'Touche et parle'; };
        const suite = () => {
          if (n === dit.length) { fin(); return; }
          const li = doc.createElement('li'), s = doc.createElement('span'), k = doc.createElement('small');
          [s.textContent, k.textContent] = dit[n++];
          li.append(s, k);
          l.append(li);
          t = setTimeout(suite, 1300);
        };
        m.addEventListener('click', () => {
          if (m.getAttribute('aria-pressed') === 'true') { fin(); return; }
          if (n === dit.length) { n = 0; l.replaceChildren(); }
          m.setAttribute('aria-pressed', true);
          m.setAttribute('aria-label', 'Arrêter');
          e.textContent = 'J’écoute';
          t = setTimeout(suite, 700);
        });
        root.querySelectorAll('.a button').forEach((b) => b.addEventListener('click', () => { fin(); e.textContent = { Coller: 'Colle ton texte', Écrire: 'Page blanche ouverte', Fichier: 'Choisis un fichier' }[b.textContent]; }));
        return () => clearTimeout(t);
      },
    },
    {
      id: 'tri', name: 'Le texte se trie', idea: 'On colle en vrac. Chaque ligne quitte le tas et rejoint sa partie : on voit ce qui a été compris.',
      html: fix(`<div class="h"><h2>Ton texte</h2><button class="go">Ranger</button></div><div class="v">${[['s', 'Le guide de Sacha'], ['i', 'Un badge d’accès'], ['e', 'Créer les comptes'], ['i', 'Un ordinateur portable'], ['e', 'Présenter l’équipe'], ['x', 'Partagez cette fiche !'], ['i', '1 casque audio']].map(([k, t]) => `<button class="o" data-k="${k}" disabled>${t}</button>`).join('')}</div>${[['s', 'Nom'], ['i', 'Éléments'], ['e', 'Étapes'], ['x', 'Laissé de côté']].map(([k, t]) => `<div class="c" data-c="${k}"><h3>${t}</h3></div>`).join('')}<p class="e" role="status">7 lignes en vrac.</p>`),
      css: `${T}
.fix { padding: 18px 20px 12px; }
.h { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
h2 { font-size: 26px; letter-spacing: -.02em; }
h3 { font-size: 14px; color: var(--muted); font-weight: 600; }
.v { flex: 1; }
.o { position: relative; display: block; width: 100%; background: var(--surface); font-size: 16px; color: var(--ink); }
.o:disabled { cursor: default; }
.v .o { font-family: ui-monospace, monospace; font-size: 15px; }
.c { display: none; padding: 6px 0 0; border-top: 1.5px solid var(--ink); }
.fait .c { display: block; }
.fait .v { flex: 0; }
[data-c=s] .o { font-size: 24px; font-weight: 700; letter-spacing: -.01em; }
[data-c=i] .o { font-weight: 600; }
[data-c=x] { border-top-style: dashed; }
[data-c=x] .o { color: var(--muted); text-decoration: line-through; }
.e { margin-top: auto; padding-top: 8px; border-top: 1.5px solid var(--ink); }`,
      js(root) {
        const f = root.querySelector('.fix'), v = root.querySelector('.v'), o = [...root.querySelectorAll('.o')], go = root.querySelector('.go'), e = root.querySelector('.e');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const bouge = (faire, pas) => {
          const de = o.map((x) => x.getBoundingClientRect());
          faire();
          if (calme) return;
          o.forEach((x, i) => { const r = x.getBoundingClientRect(); x.animate([{ transform: `translate(${de[i].left - r.left}px, ${de[i].top - r.top}px)` }, { transform: 'none' }], { duration: 320, delay: i * pas, fill: 'backwards', easing: 'cubic-bezier(.5, 0, .1, 1)' }); x.style.zIndex = i + 1; });
          if (pas) root.querySelectorAll('h3').forEach((x) => x.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], 520));
        };
        const suite = { i: 'e', e: 'x', x: 'i' }, nom = { i: 'un élément', e: 'une étape', x: 'laissée de côté' };
        go.addEventListener('click', () => {
          const fait = !f.classList.contains('fait');
          bouge(() => { f.classList.toggle('fait', fait); o.forEach((x) => { x.disabled = !fait; (fait ? root.querySelector(`[data-c=${x.dataset.k}]`) : v).append(x); }); }, 40);
          go.textContent = fait ? 'Remettre en vrac' : 'Ranger';
          e.textContent = fait ? 'Touche une ligne mal rangée.' : '7 lignes en vrac.';
        });
        o.forEach((x) => x.addEventListener('click', () => {
          const k = suite[x.dataset.k];
          if (!k) { e.textContent = 'C’est le nom de la fiche.'; return; }
          x.dataset.k = k;
          bouge(() => root.querySelector(`[data-c=${k}]`).append(x), 0);
          x.focus({ preventScroll: true });
          e.textContent = `« ${x.textContent} » : ${nom[k]}.`;
        }));
      },
    },
    {
      id: 'fiche-vide', name: 'Fiche à remplir', idea: 'Pas de choix au départ : la fiche est déjà là, en pointillé. On touche un vide et il se remplit.',
      html: fix(`<button class="im" aria-label="Choisir l’image" aria-pressed="false"><span>Touche pour l’image</span>${plat('guide')}</button><input class="ti" aria-label="Nom de la tâche" placeholder="Nom de la tâche"><div class="g"><button class="ca" data-f="4 personnes">Pour combien ?</button><button class="ca" data-f="35 min">Quelle durée ?</button></div><h3>Éléments</h3>${['Un badge d’accès', 'Un ordinateur portable'].map((t) => `<button class="ca" data-f="${t}">Ajouter un élément</button>`).join('')}<h3>Étapes</h3><button class="ca" data-f="Ouvrir les accès, puis présenter">Écrire une étape</button><div class="b"><i></i><p role="status"></p></div>`),
      css: `${T}
.fix { padding: 0 20px; }
.im { flex: none; display: grid; place-items: center; height: 170px; margin: 0 -20px; border-bottom: 2px dashed var(--muted); background: var(--sunken); overflow: hidden; }
.im > * { grid-area: 1 / 1; }
.im .d { width: 210px; margin-top: 60px; transform: translateY(170px) rotate(-60deg); transition: transform 520ms cubic-bezier(.3, 1.2, .5, 1); }
.im:focus-visible { outline-offset: -5px; }
.im[aria-pressed=true] { border-bottom: 2px solid var(--ink); background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); }
.im[aria-pressed=true] .d { transform: none; }
.im[aria-pressed=true] span { visibility: hidden; }
.ti { flex: none; width: 100%; height: 60px; padding: 0; border: 0; border-bottom: 2px dashed var(--muted); background: none; font-size: 27px; font-weight: 700; letter-spacing: -.02em; }
.ti:not(:placeholder-shown) { border-bottom: 2px solid var(--ink); }
.ti::placeholder { color: var(--muted); opacity: 1; font-weight: 500; }
.g { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
h3 { margin: 12px 0 4px; font-size: 16px; }
.ca { position: relative; width: 100%; padding: 0 12px; border: 2px dashed var(--muted); border-radius: var(--r); color: var(--muted); overflow: hidden; isolation: isolate; }
.ca + .ca { margin-top: 6px; }
.g .ca + .ca { margin: 0; }
.ca::before { content: ""; position: absolute; inset: -2px; z-index: -1; background: color-mix(in srgb, var(--accent) 22%, var(--surface)); transform: translateX(-101%); transition: transform 300ms var(--ease); }
.ca.on { border-color: transparent; color: var(--ink); font-weight: 600; }
.ca.on::before { transform: none; }
.b { position: relative; display: flex; align-items: center; min-height: 50px; margin: auto -20px 0; padding: 0 20px; border-top: 1px solid var(--line); }
.b i { position: absolute; left: 0; top: -2px; width: 100%; height: 4px; background: var(--accent); transform: scaleX(calc(var(--n, 0) / 7)); transform-origin: 0 50%; transition: transform 320ms var(--ease); }`,
      js(root) {
        const im = root.querySelector('.im'), ti = root.querySelector('.ti'), ca = [...root.querySelectorAll('.ca')], b = root.querySelector('.b'), p = b.querySelector('p');
        const noms = ca.map((x) => x.textContent);
        const compte = () => {
          const n = ca.filter((x) => x.classList.contains('on')).length + (im.getAttribute('aria-pressed') === 'true') + !!ti.value.trim();
          b.style.setProperty('--n', n);
          p.textContent = n === 7 ? 'Fiche complète.' : n ? `Encore ${7 - n} à remplir, ou garde-la ainsi.` : 'Commence où tu veux.';
        };
        ca.forEach((x, i) => x.addEventListener('click', () => { x.textContent = x.classList.toggle('on') ? x.dataset.f : noms[i]; compte(); }));
        im.addEventListener('click', () => { im.setAttribute('aria-pressed', im.getAttribute('aria-pressed') !== 'true'); compte(); });
        ti.addEventListener('input', compte);
        compte();
      },
    },
    {
      id: 'comme', name: 'Comme une autre', idea: 'On part d’une tâche qu’on fait déjà et on dit ce qui change. La plupart des fiches naissent comme ça.',
      html: fix(`<h2>Comme</h2><div class="s" tabindex="0" role="group" aria-label="Tâche de départ, flèches pour changer">${[['guide', 'le guide'], ['bilan', 'le bilan'], ['charte', 'la charte'], ['revue', 'la revue']].map(([d, t]) => `<div class="k" data-n="${t}">${plat(d)}<b>${t}</b></div>`).join('')}</div><h2>mais</h2><div class="q">${['pour 6', 'plus vite', 'sans réunion', 'sans annexe', 'moins cher', 'ce mois-ci'].map((t) => `<button aria-pressed="false">${t}</button>`).join('')}</div><div class="b"><p role="status"></p><button class="go">Créer la fiche</button></div>`),
      css: `${T}
.fix { padding: 20px 0; }
h2 { padding: 0 20px; font-size: 38px; line-height: 1; letter-spacing: -.03em; }
.s { position: relative; flex: none; display: flex; gap: 4px; margin: 10px 0 14px; padding: 4px 85px; overflow: auto hidden; scroll-snap-type: x mandatory; scrollbar-width: none; }
.s:focus-visible { outline-offset: -3px; }
.k { flex: 0 0 168px; text-align: center; scroll-snap-align: center; cursor: pointer; transition: scale 240ms var(--ease); }
.k b { display: block; font-size: 24px; letter-spacing: -.02em; }
.k .d { transition: rotate 500ms var(--ease); }
.k:not(.on) { scale: .74; }
.k:not(.on) .d { rotate: -70deg; }
.q { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 20px 0; }
.q button { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: 22px; font-weight: 600; transition: transform 200ms cubic-bezier(.3, 1.8, .5, 1); }
.q [aria-pressed=true] { background: var(--ink); color: var(--surface); transform: rotate(-3deg) scale(1.05); }
.b { margin-top: auto; padding: 0 20px; }
.b p { min-height: 2.8em; padding-top: 6px; }
.go { width: 100%; min-height: 52px; }`,
      js(root) {
        const s = root.querySelector('.s'), k = [...root.querySelectorAll('.k')], q = [...root.querySelectorAll('.q button')], e = root.querySelector('.b p'), go = root.querySelector('.go');
        let n = -1;
        const milieu = (x) => x.offsetLeft + x.offsetWidth / 2 - s.clientWidth / 2;
        const dit = () => { const c = q.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent); e.textContent = `Comme ${k[n].dataset.n}${c.length ? `, mais ${c.join(', ')}` : ''}.`; go.textContent = 'Créer la fiche'; };
        const vise = () => {
          const loin = k.map((x) => Math.abs(milieu(x) - s.scrollLeft)), i = loin.indexOf(Math.min(...loin));
          if (i === n) return;
          n = i;
          k.forEach((x, j) => x.classList.toggle('on', j === i));
          dit();
        };
        const va = (i) => s.scrollTo({ left: milieu(k[Math.max(0, Math.min(k.length - 1, i))]), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        s.addEventListener('scroll', vise, { passive: true });
        k.forEach((x, i) => x.addEventListener('click', () => va(i)));
        s.addEventListener('keydown', (v) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[v.key]; if (d) { v.preventDefault(); va(n + d); } });
        q.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); dit(); }));
        go.addEventListener('click', () => { go.textContent = 'Fiche créée, à relire'; });
        vise();
      },
    },
    {
      id: 'questions', name: 'Une question à la fois', idea: 'Trois questions en très grand, une par écran. La réponse monte et reste en haut comme un sommaire.',
      html: fix('<ol class="f"></ol><form><label for="ec-rep"></label><input id="ec-rep" autocomplete="off"><div class="r"><button type="button" class="av">Retour</button><button class="go">Suivant</button></div></form><p class="so">Déjà quelque part ? <button>Coller un lien</button></p>'),
      css: `${T}
.fix { padding: 22px 20px 8px; }
.f li { display: flex; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 16px; animation: monte 420ms cubic-bezier(.3, 0, .1, 1); }
.f span { flex: none; width: 56px; color: var(--muted); }
form { display: grid; gap: 14px; margin: auto 0; }
label { font-size: 40px; font-weight: 700; line-height: 1.02; letter-spacing: -.03em; text-wrap: balance; }
label.n { animation: entre 380ms cubic-bezier(.2, .9, .3, 1); }
input { width: 100%; height: 60px; padding: 0; border: 0; border-bottom: 3px solid var(--ink); background: none; font-size: 20px; }
input:focus { outline: 0; border-color: var(--accent); box-shadow: 0 3px 0 var(--accent); }
input::placeholder { color: var(--muted); opacity: 1; }
input[hidden] { display: none; }
.r { display: flex; justify-content: space-between; align-items: center; }
.av { min-width: 60px; text-decoration: underline 2px; text-underline-offset: 4px; }
.av[hidden] { display: block; visibility: hidden; }
.go { min-width: 150px; min-height: 52px; }
.so button { text-decoration: underline 2px; text-underline-offset: 4px; font-weight: 600; }
@keyframes entre { from { transform: translateY(50px); opacity: 0; } }
@keyframes monte { from { transform: translateY(170px) scale(1.4); transform-origin: 0 50%; opacity: .2; } }`,
      js(root) {
        const q = [['C’est quoi, cette tâche ?', 'Guide de Sacha', 'Plat'], ['Avec quoi ?', 'badge, portable, casque', 'Avec'], ['Comment tu fais ?', 'j’ouvre les accès, puis je présente', 'Geste']];
        const f = root.querySelector('.f'), form = root.querySelector('form'), l = root.querySelector('label'), i = root.querySelector('input'), av = root.querySelector('.av'), go = root.querySelector('.go'), so = root.querySelector('.so'), doc = root.ownerDocument;
        const rep = [];
        const pose = () => {
          const n = rep.length;
          l.textContent = n < 3 ? q[n][0] : 'Voilà, ta fiche est prête.';
          l.classList.remove('n');
          void l.offsetWidth;
          l.classList.add('n');
          i.hidden = n === 3;
          i.placeholder = n < 3 ? q[n][1] : '';
          av.hidden = !n;
          go.textContent = n < 2 ? 'Suivant' : n === 2 ? 'Finir' : 'Une autre';
          so.style.visibility = n ? 'hidden' : '';
        };
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (rep.length === 3) { rep.length = 0; f.replaceChildren(); } else {
            const li = doc.createElement('li'), s = doc.createElement('span'), b = doc.createElement('b');
            s.textContent = q[rep.length][2];
            b.textContent = i.value.trim() || q[rep.length][1];
            li.append(s, b);
            f.append(li);
            rep.push(b.textContent);
            i.value = '';
          }
          pose();
          (rep.length < 3 ? i : go).focus({ preventScroll: true });
        });
        av.addEventListener('click', () => { i.value = rep.pop(); f.lastElementChild.remove(); pose(); i.focus({ preventScroll: true }); });
        so.querySelector('button').addEventListener('click', () => { i.value = 'www.'; i.focus({ preventScroll: true }); });
        pose();
      },
    },
  ],
};

const alertes = {
  id: 'alertes', name: 'Alertes', size: 'm', trigger: 'réponds à chaque alerte jusqu’à vider la page',
  spec: 'Liste d’alertes avec « Accepter », « Refuser », « Relire », « Marquer comme vu ». État vide illustré.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une liste, les boutons sous chaque alerte, une image quand il n’y a plus rien.',
      html: tel(`<div class="p"><h2>Alertes</h2><ul>${[['Karim veut voir ta revue de projet.', 'Accepter', 'Refuser'], ['Léa propose moins de détails dans le guide.', 'Accepter', 'Refuser'], ['Deux quantités à relire dans le bilan.', 'Relire'], ['Le budget expire demain.', 'Marquer comme vu']].map(([t, ...b]) => `<li><p>${t}</p>${b.map((x) => `<button>${x}</button>`).join('')}</li>`).join('')}</ul><div class="v" hidden><div class="im">${plat('budget')}</div><p>Rien ne t’attend. Bonne journée.</p></div><p class="sr" role="status"></p></div>`),
      css: `${T}
.p { padding: 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
li { padding: 14px 0; border-bottom: 1px solid var(--line); }
li p { margin-bottom: 8px; font-size: 16px; }
li button { margin-right: 8px; padding: 0 14px; border: 1px solid var(--ink); border-radius: var(--r); }
li button:first-of-type { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.v { padding-top: 90px; text-align: center; font-size: 17px; }
.im { width: 130px; margin: 0 auto 16px; }`,
      js(root) {
        const s = root.querySelector('[role=status]');
        root.querySelectorAll('li button').forEach((b) => b.addEventListener('click', () => {
          s.textContent = `${b.textContent} : c’est noté.`;
          b.closest('li').remove();
          root.querySelector('.v').hidden = !!root.querySelector('li');
        }));
      },
    },
    {
      id: 'tableau-blanc', name: 'Au tableau blanc', idea: 'Des mots tenus par des aimants. Répondre décolle le papier, et le tableau se vide sous tes yeux.',
      html: fix(`<div class="po"><h2></h2>${[['Karim', 'veut voir ta revue', 'Oui', 'Non'], ['Léa', 'mettrait moins de détails dans le guide', 'D’accord', 'Non'], ['Bilan', 'deux quantités à relire', 'Relire'], ['Budget', 'à valider demain', 'Vu']].map(([n, t, ...b], i) => `<article class="n${i}"><i></i><b>${n}</b><p>${t}</p><div>${b.map((x) => `<button aria-label="${n} : ${x}">${x}</button>`).join('')}</div></article>`).join('')}<span class="pg"></span></div><button class="an" hidden>Recoller le dernier</button>`),
      css: `${T}
.po { position: relative; flex: 1; margin: 12px 12px 0; padding: 16px; border: 2px solid var(--ink); border-bottom-width: 6px; border-radius: 22px 22px 6px 6px; background: var(--sunken); overflow: hidden; }
h2 { font-size: 24px; letter-spacing: -.01em; }
article { position: absolute; width: 146px; height: 172px; padding: 24px 12px 8px; background: var(--surface); box-shadow: 0 2px 0 color-mix(in srgb, var(--ink) 30%, transparent); transform-origin: 50% 8px; transition: transform 560ms cubic-bezier(.6, -.2, .9, .5), visibility 560ms; }
article b { font-size: 19px; }
article p { font-size: 15px; line-height: 1.25; }
article div { position: absolute; left: 8px; right: 8px; bottom: 6px; display: flex; gap: 10px; }
article button { flex: 1; min-width: 44px; text-align: center; font-weight: 700; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
i { position: absolute; left: 50%; top: -9px; width: 24px; height: 24px; margin-left: -12px; border-radius: 50%; background: var(--accent); border: 2px solid var(--ink); }
.n0 { left: 6px; top: 76px; rotate: -3deg; }
.n1 { right: 5px; top: 96px; rotate: 2deg; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 44%, var(--surface)); }
.n2 { left: 14px; top: 286px; rotate: 2.5deg; background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
.n3 { right: 12px; top: 304px; rotate: -2deg; }
.n1 i, .n3 i { border-radius: 4px; background: var(--ink); }
.off { transform: translateY(560px) rotate(38deg); visibility: hidden; }
.pg { position: absolute; right: 0; top: 40%; width: 7px; height: 90px; border-radius: 4px 0 0 4px; background: var(--ink); }
.an { min-height: 52px; text-align: center; font-weight: 600; }
.an[hidden] { display: block; visibility: hidden; }`,
      js(root) {
        const h = root.querySelector('h2'), an = root.querySelector('.an'), pile = [];
        const dit = () => { const n = 4 - pile.length; h.textContent = n ? `${n} mot${n > 1 ? 's' : ''} au tableau` : 'Le tableau est vide'; an.hidden = !pile.length; };
        root.querySelectorAll('article button').forEach((b) => b.addEventListener('click', () => { const a = b.closest('article'); a.classList.add('off'); pile.push(a); dit(); }));
        an.addEventListener('click', () => { pile.pop().classList.remove('off'); dit(); });
        dit();
      },
    },
    {
      id: 'une', name: 'Une seule à l’écran', idea: 'Une question en très grand et deux moitiés d’écran pour répondre. Tout est réglé en quatre touches.',
      html: fix('<p class="c" role="status"></p><h2></h2><p class="s"></p><div class="d"><button></button><button></button></div>'),
      css: `${T}
.c { padding: 22px 22px 0; font-weight: 600; }
h2 { margin: auto 22px 10px; font-size: 40px; line-height: 1.04; letter-spacing: -.03em; text-wrap: balance; }
.s { min-height: 2.7em; margin: 0 22px auto; font-size: 17px; }
.n { animation: vient 300ms cubic-bezier(.2, .9, .3, 1); }
.d { display: flex; height: 170px; }
.d button { flex: 1; padding: 0 12px 18px; display: flex; align-items: flex-end; justify-content: center; font-size: 22px; font-weight: 700; transition: flex-grow 220ms cubic-bezier(.3, 1.4, .5, 1); }
.d button:first-child { background: var(--ink); color: var(--surface); }
.d button:last-child { background: var(--accent); color: var(--accent-ink); }
.d button:active { flex-grow: 2.2; }
.d button:focus-visible { outline: 3px solid currentColor; outline-offset: -9px; }
.d [hidden] { display: none; }
@keyframes vient { from { transform: translateX(60px); opacity: 0; } }`,
      js(root) {
        const q = [['Karim peut voir ta revue ?', 'Il ne verra que cette fiche.', 'Non', 'Oui'], ['Moins de détails dans le guide ?', 'Léa propose 1 ppage au lieu de 2.', 'Garder 2', 'Mettre 1'], ['Combien de postes dans le bilan ?', 'La page disait 20 ou 25 postes.', '20 postes', '25 postes'], ['Le budget expire demain.', 'Le bilan le clôturerait ce soir.', 'Tant pis', 'Bilan ce soir']];
        const c = root.querySelector('.c'), h = root.querySelector('h2'), s = root.querySelector('.s'), b = [...root.querySelectorAll('button')];
        let n = 0;
        const pose = () => {
          const x = q[n] || ['Plus rien à décider.', 'On te préviendra ici.', '', 'Revoir'];
          c.textContent = n < 4 ? `${n + 1} sur 4` : 'Fini';
          [h.textContent, s.textContent, b[0].textContent, b[1].textContent] = x;
          b[0].hidden = !x[2];
          [h, s].forEach((e) => { e.classList.remove('n'); void e.offsetWidth; e.classList.add('n'); });
        };
        b.forEach((x) => x.addEventListener('click', () => { n = n < 4 ? n + 1 : 0; pose(); }));
        pose();
      },
    },
    {
      id: 'taille', name: 'Du plus pressé', idea: 'La taille du texte dit l’urgence : ce qui expire ce soir est énorme, le reste attend en petit.',
      html: fix(`<div class="l">${[['Le budget, c’est demain', 'Dernier jour', ['Vu', 'Trouver une tâche']], ['Karim attend ta revue', 'Depuis hier', ['Refuser', 'Accepter']], ['Léa mettrait moins de détails', 'Cette semaine', ['Refuser', 'Accepter']], ['Deux quantités à relire', 'Quand tu veux', ['Plus tard', 'Relire']]].map(([t, q, b], i) => `<section class="t${i}"><button class="o" aria-expanded="${!i}"><small>${q}</small><b>${t}</b></button><div class="r"><div>${b.map((x) => `<button>${x}</button>`).join('')}</div></div></section>`).join('')}</div><p class="e" role="status"></p>`),
      css: `${T}
.fix { padding: 12px 20px; }
.l { flex: 1; }
section { border-bottom: 1.5px solid var(--ink); }
.o { display: grid; gap: 2px; width: 100%; padding: 14px 0; }
.o small { font-size: 14px; }
.o b { line-height: 1.02; letter-spacing: -.02em; transition: font-size 300ms var(--ease); }
.t0 b { font-size: 46px; letter-spacing: -.035em; }
.t1 b { font-size: 30px; }
.t2 b { font-size: 22px; }
.t3 b { font-size: 17px; letter-spacing: 0; }
.t0 small { color: var(--alert); font-weight: 700; }
.r { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 280ms cubic-bezier(.4, 0, .1, 1), visibility 280ms; }
.r > div { display: flex; gap: 8px; min-height: 0; overflow: hidden; }
.o[aria-expanded=true] + .r { grid-template-rows: 1fr; visibility: visible; }
.r button { flex: 1; margin-bottom: 14px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; text-align: center; }
.r button:last-child { background: var(--ink); color: var(--surface); }
.r button:focus-visible { outline-offset: -5px; }
.e { min-height: 1.4em; font-weight: 600; }`,
      js(root) {
        const l = root.querySelector('.l'), e = root.querySelector('.e');
        root.querySelectorAll('.o').forEach((o) => o.addEventListener('click', () => { const v = o.getAttribute('aria-expanded') !== 'true'; root.querySelectorAll('.o').forEach((x) => x.setAttribute('aria-expanded', x === o && v)); }));
        root.querySelectorAll('.r button').forEach((b) => b.addEventListener('click', () => {
          b.closest('section').remove();
          const s = [...l.children];
          s.forEach((x, i) => { x.className = `t${i}`; });
          if (s[0]) { s[0].querySelector('.o').setAttribute('aria-expanded', true); s[0].querySelector('.o').focus({ preventScroll: true }); }
          e.textContent = s.length ? `${b.textContent}, c’est noté.` : 'C’est tout. Rien ne presse.';
        }));
      },
    },
    {
      id: 'visages', name: 'Par personne', idea: 'On choisit un visage, on lit ce qu’il demande et on lui répond comme dans une conversation.',
      html: fix(`<div class="h" role="group" aria-label="Qui a écrit">${[['Léa', 2], ['Karim', 1], ['Stock', 1]].map(([n, k], i) => `<button aria-pressed="${!i}"><i>${n[0]}<em>${k}</em></i>${n}</button>`).join('')}</div><div class="f" aria-live="polite"></div>`),
      css: `${T}
.h { display: flex; gap: 6px; padding: 16px 14px 12px; border-bottom: 1.5px solid var(--ink); }
.h button { display: grid; justify-items: center; gap: 6px; width: 92px; }
.h i { position: relative; display: grid; place-items: center; width: 60px; height: 60px; border: 2px solid var(--ink); border-radius: 50%; font-style: normal; font-size: 24px; font-weight: 700; transition: border-radius 260ms cubic-bezier(.3, 1.6, .5, 1), background-color 160ms; }
.h [aria-pressed=true] { font-weight: 700; }
.h [aria-pressed=true] i { border-radius: 16px; background: var(--ink); color: var(--surface); }
em { position: absolute; right: -9px; top: -7px; display: grid; place-items: center; min-width: 25px; height: 25px; border-radius: 13px; background: var(--accent); color: var(--accent-ink); font-style: normal; font-size: 14px; }
em[hidden] { display: none; }
.f { flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 18px 16px; }
.q { align-self: flex-start; max-width: 250px; padding: 12px 15px; border-radius: 18px 18px 18px 4px; background: var(--sunken); font-size: 17px; animation: g 300ms cubic-bezier(.3, 1.3, .5, 1) both; transform-origin: 0 100%; }
.a { align-self: flex-end; max-width: 250px; padding: 12px 15px; border-radius: 18px 18px 4px 18px; background: var(--accent); color: var(--accent-ink); font-size: 17px; animation: g 300ms cubic-bezier(.3, 1.3, .5, 1) both; transform-origin: 100% 100%; }
.r { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 12px; }
.r button { padding: 0 16px; border: 1.5px solid var(--ink); border-radius: 22px; font-weight: 600; }
@keyframes g { from { transform: scale(.6); opacity: 0; } }`,
      js(root) {
        const doc = root.ownerDocument, f = root.querySelector('.f'), h = [...root.querySelectorAll('.h button')];
        const fil = [[{ t: 'Je mettrais une seule page dans le guide.', r: ['D’accord, une', 'Je garde deux'] }, { t: 'Tu me laisses modifier le bilan ?', r: ['Vas-y', 'Pas celui-là'] }], [{ t: 'Je peux voir ta revue de projet ?', r: ['Bien sûr', 'Pas encore'] }], [{ t: 'Le budget expire demain.', r: ['Vu', 'Trouve une tâche'] }]];
        let n = 0;
        const bulle = (c, t) => { const p = doc.createElement('p'); p.className = c; p.textContent = t; return p; };
        const choix = (x) => { const d = doc.createElement('div'); d.className = 'r'; x.r.forEach((t) => { const b = doc.createElement('button'); b.textContent = t; b.addEventListener('click', () => { x.dit = t; d.replaceWith(bulle('a', t)); compte(); h[n].focus({ preventScroll: true }); }); d.append(b); }); return d; };
        const compte = () => h.forEach((b, i) => { const k = fil[i].filter((x) => !x.dit).length, e = b.querySelector('em'); e.textContent = k; e.hidden = !k; b.setAttribute('aria-label', `${b.lastChild.data}, ${k} message${k > 1 ? 's' : ''}`); });
        const peint = () => f.replaceChildren(...fil[n].flatMap((x) => [bulle('q', x.t), x.dit ? bulle('a', x.dit) : choix(x)]));
        h.forEach((b, i) => b.addEventListener('click', () => { n = i; h.forEach((y, j) => y.setAttribute('aria-pressed', j === i)); peint(); }));
        compte();
        peint();
      },
    },
    {
      id: 'glisser', name: 'D’un geste', idea: 'On pousse la ligne à droite pour dire oui, à gauche pour dire non. Un simple toucher montre les deux boutons.',
      html: fix(`<h2>À trancher</h2><ul>${[['Karim', 'veut voir ta revue'], ['Léa', 'mettrait moins de détails'], ['Jeanne', 'rejoint le projet'], ['Paul', 'partage son retour']].map(([n, t]) => `<li><span class="oui">Oui</span><span class="non">Non</span><button class="g" aria-expanded="false"><b>${n}</b>${t}</button><div class="b"><button data-r="non">Non</button><button data-r="oui">Oui</button></div></li>`).join('')}</ul><p class="e" role="status">Pousse une ligne, ou touche-la.</p>`),
      css: `${T}
.fix { padding: 22px 0 0; }
h2 { padding: 0 20px 14px; font-size: 30px; letter-spacing: -.02em; }
ul { flex: 1; }
li { position: relative; display: grid; grid-template-rows: 84px 0fr; border-top: 1px solid var(--line); overflow: hidden; background: var(--sunken); transition: grid-template-rows 240ms var(--ease); }
li:last-child { border-bottom: 1px solid var(--line); }
li > span { position: absolute; top: 0; height: 84px; display: grid; align-content: center; width: 50%; padding: 0 22px; font-size: 22px; font-weight: 700; }
.oui { left: 0; background: var(--ok); color: var(--surface); }
.non { right: 0; background: var(--alert); color: var(--alert-ink); text-align: right; }
.g { position: relative; display: grid; align-content: center; width: 100%; height: 84px; padding: 0 20px; background: var(--surface); font-size: 16px; touch-action: pan-y; transform: translateX(var(--x, 0)); user-select: none; -webkit-user-select: none; }
.g:not([data-tire]) { transition: transform 260ms cubic-bezier(.3, 1.2, .5, 1); }
[data-sens=oui] { background: var(--ok); }
[data-sens=non] { background: var(--alert); }
[data-sens=oui] .non, [data-sens=non] .oui { visibility: hidden; }
.g:focus-visible { outline-offset: -4px; }
.g b { font-size: 20px; }
.b { display: flex; min-height: 0; overflow: hidden; visibility: hidden; background: var(--surface); }
.g[aria-expanded=true] + .b { visibility: visible; }
li:has([aria-expanded=true]) { grid-template-rows: 84px 56px; }
.b button { flex: 1; text-align: center; font-weight: 700; border-top: 1px solid var(--line); }
.b button + button { border-left: 1px solid var(--line); }
.b button:focus-visible { outline-offset: -4px; }
.e { padding: 14px 20px 18px; font-weight: 600; }`,
      js(root) {
        const e = root.querySelector('.e');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        root.querySelectorAll('li').forEach((li) => {
          const g = li.querySelector('.g'), nom = g.querySelector('b').textContent;
          let x0 = null, dx = 0, bouge = false;
          const repond = (oui) => {
            if (li.dataset.fini) return;
            li.dataset.fini = '1';
            li.dataset.sens = oui ? 'oui' : 'non';
            g.style.setProperty('--x', oui ? '100%' : '-100%');
            const reste = root.querySelectorAll('li:not([data-fini])').length;
            e.textContent = `${oui ? 'Oui' : 'Non'} à ${nom}. ${reste ? `Encore ${reste}.` : 'Tout est tranché.'}`;
            const a = li.animate([{ height: `${li.offsetHeight}px` }, { height: '0px' }], { duration: calme ? 1 : 200, delay: calme ? 0 : 200, easing: 'ease-in-out', fill: 'forwards' });
            a.onfinish = () => li.remove();
          };
          g.addEventListener('pointerdown', (v) => { x0 = v.clientX; dx = 0; bouge = false; });
          g.addEventListener('pointermove', (v) => {
            if (x0 === null) return;
            dx = v.clientX - x0;
            if (!bouge && Math.abs(dx) > 6) { bouge = true; g.setPointerCapture(v.pointerId); g.dataset.tire = ''; }
            if (bouge) { li.dataset.sens = dx > 0 ? 'oui' : 'non'; g.style.setProperty('--x', `${dx}px`); }
          });
          const lache = () => { if (x0 === null) return; x0 = null; delete g.dataset.tire; if (Math.abs(dx) > 90) repond(dx > 0); else g.style.setProperty('--x', '0px'); };
          g.addEventListener('pointerup', lache);
          g.addEventListener('pointercancel', () => { dx = 0; lache(); });
          g.addEventListener('click', () => { if (bouge) { bouge = false; return; } g.setAttribute('aria-expanded', g.getAttribute('aria-expanded') !== 'true'); });
          li.querySelectorAll('.b button').forEach((b) => b.addEventListener('click', () => repond(b.dataset.r === 'oui')));
        });
      },
    },
    {
      id: 'groupes', name: 'D’un seul coup', idea: 'Les alertes du même genre se règlent ensemble. Trois boutons au lieu de sept, et chaque groupe se résume en une ligne.',
      html: fix(`<h2><output>7</output> alertes, 3 décisions</h2>${[['3 personnes veulent voir une fiche', 'Karim, Jeanne, Paul', 'Accepter les 3', 'Acceptées'], ['2 quantités sont à relire', 'Bilan, charte d’équipe', 'Relire à la suite', 'Relues'], ['2 licences expirent bientôt', 'Design, visio', 'Les mettre au planning', 'Au planning']].map(([t, d, b, f], i) => `<section data-n="${[3, 2, 2][i]}"><h3>${t}</h3><p>${d}</p><button aria-pressed="false" data-f="${f}" data-b="${b}">${b}</button></section>`).join('')}<p class="e" role="status"></p>`),
      css: `${T}
.fix { padding: 24px 20px 16px; }
h2 { margin-bottom: 10px; font-size: 30px; line-height: 1.06; letter-spacing: -.025em; }
output { display: inline-block; min-width: .6em; font-variant-numeric: tabular-nums; }
section { padding: 16px 0; border-top: 1.5px solid var(--ink); }
h3 { font-size: 19px; line-height: 1.2; }
section p { height: 28px; padding-top: 3px; overflow: hidden; color: var(--muted); transition: height 260ms var(--ease); }
section button { position: relative; width: 100%; min-height: 50px; margin-top: 8px; padding: 0 16px; border-radius: var(--r); background: color-mix(in srgb, var(--accent) 24%, var(--surface)); font-weight: 700; overflow: hidden; }
/* The fill carries its own words, so the label is readable on both sides of the edge. */
section button::before { content: attr(data-t) / ""; position: absolute; inset: 0; display: flex; align-items: center; padding: 0 16px; background: var(--accent); color: var(--accent-ink); clip-path: inset(0 100% 0 0); transition: clip-path 340ms cubic-bezier(.5, 0, .1, 1); }
[aria-pressed=true]::before { clip-path: inset(0); }
section:has([aria-pressed=true]) p { height: 0; padding: 0; }
.e { margin-top: auto; min-height: 1.4em; font-weight: 600; }`,
      js(root) {
        const o = root.querySelector('output'), e = root.querySelector('.e');
        root.querySelectorAll('section button').forEach((b) => b.addEventListener('click', () => {
          const v = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', v);
          b.textContent = v ? `${b.dataset.f}. Défaire` : b.dataset.b;
          if (v) b.dataset.t = b.textContent;
          const n = [...root.querySelectorAll('section:not(:has([aria-pressed=true]))')].reduce((s, x) => s + +x.dataset.n, 0);
          o.textContent = n;
          e.textContent = n ? '' : 'Tout est réglé.';
        }));
      },
    },
    {
      id: 'avant-apres', name: 'On voit l’effet', idea: 'Au lieu d’une phrase, l’alerte montre ce qui changera dans ta fiche. On bascule, on compare, on garde.',
      html: fix(`<div class="h"><p>Léa propose</p><h2>Moins de détails dans le guide</h2></div><div class="z" data-v="ap"><div class="se" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="q"><b>4 pages</b><b>2 pages</b></p><div class="im">${plat('guide')}</div></div><fieldset><legend class="sr">Comparer</legend><label><input type="radio" name="ec-av" value="av">Avant</label><label><input type="radio" name="ec-av" value="ap" checked>Après</label></fieldset><div class="b"><button>Garder avant</button><button class="go">Garder après</button></div><p class="e" role="status">1 proposition sur 1</p>`),
      css: `${T}
.fix { padding: 22px 20px 14px; }
h2 { font-size: 30px; line-height: 1.06; letter-spacing: -.02em; }
.z { position: relative; flex: 1; margin: 16px -20px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); overflow: hidden; }
.im { position: absolute; left: 50%; bottom: 14px; width: 144px; margin-left: -72px; }
.se { position: absolute; left: 0; right: 0; top: 56px; display: flex; justify-content: center; gap: 14px; }
.se i { width: 40px; height: 52px; background: linear-gradient(var(--ink) 0 0) 7px 12px / 22px 3px no-repeat, linear-gradient(var(--ink) 0 0) 7px 22px / 22px 3px no-repeat, linear-gradient(var(--ink) 0 0) 7px 32px / 14px 3px no-repeat, var(--surface); border: 2px solid var(--ink); border-radius: 5px; rotate: 12deg; transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1), opacity 160ms; }
.se i:nth-child(2n) { rotate: -9deg; }
[data-v=ap] i:nth-child(n + 3) { transform: translateY(-90px) rotate(60deg); opacity: 0; transition: transform 300ms cubic-bezier(.6, 0, .9, .5), opacity 100ms 200ms; }
.q { position: absolute; left: 0; right: 0; top: 14px; height: 30px; overflow: hidden; text-align: center; font-size: 20px; line-height: 30px; }
.q b { display: block; transition: transform 300ms cubic-bezier(.4, 0, .1, 1); }
[data-v=ap] .q b { transform: translateY(-100%); }
fieldset { display: grid; grid-template-columns: 1fr 1fr; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
legend { position: absolute; }
label { display: grid; place-items: center; min-height: 48px; font-weight: 600; cursor: pointer; }
label:has(:checked) { background: var(--ink); color: var(--surface); }
label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -5px; }
input { position: absolute; opacity: 0; }
.b { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
.b button { min-height: 50px; text-align: center; font-weight: 600; }
.e { margin-top: 8px; }`,
      js(root) {
        const z = root.querySelector('.z'), e = root.querySelector('.e'), r = [...root.querySelectorAll('input')];
        const va = (v) => { z.dataset.v = v; r.forEach((x) => { x.checked = x.value === v; }); };
        r.forEach((x) => x.addEventListener('change', () => { va(x.value); e.textContent = '1 proposition sur 1'; }));
        root.querySelectorAll('.b button').forEach((b, i) => b.addEventListener('click', () => { va(i ? 'ap' : 'av'); e.textContent = i ? 'Ta fiche passe à 2 pages. Léa est prévenue.' : 'Ta fiche garde 4 pages. Léa est prévenue.'; }));
      },
    },
  ],
};

const profil = {
  id: 'profil', name: 'Profil', size: 'm', trigger: 'change le nom, le mode privé, puis essaie la suppression',
  spec: 'Prénom et nom, e-mail avec code de vérification, quota en jauges, mode confidentiel, zone de danger encadrée (mot à retaper).',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un formulaire de haut en bas, les jauges, puis la zone de danger encadrée.',
      html: tel('<div class="p"><h2>Profil</h2><label>Prénom et nom<input value="Camille Morel" autocomplete="off"></label><label>Adresse e-mail<input type="email" value="camille@exemple.fr" autocomplete="off"></label><button class="co">Envoyer un code</button><h3>Ce mois-ci</h3><p class="j"><span>Pages lues</span><span>12 sur 20</span></p><div class="ba"><i style="width:60%"></i></div><p class="j"><span>Photos</span><span>27 sur 30</span></p><div class="ba"><i style="width:90%"></i></div><label class="ca"><input type="checkbox">Mode confidentiel</label><section><h3>Supprimer le compte</h3><label>Tape SUPPRIMER<input class="su" autocomplete="off"></label><button class="ef" disabled>Supprimer</button></section><p class="e" role="status"></p></div>'),
      css: `${T}
.p { padding: 12px 20px; }
h2 { font-size: 24px; letter-spacing: -.015em; }
h3 { margin: 8px 0 0; font-size: 16px; }
label { display: block; margin-top: 4px; }
input:not([type=checkbox]) { display: block; width: 100%; height: 44px; margin-top: 4px; padding: 0 12px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); }
.co { margin-top: 6px; padding: 0 14px; border: 1px solid var(--ink); border-radius: var(--r); }
.j { display: flex; justify-content: space-between; margin-top: 3px; }
.ba { height: 6px; margin-top: 2px; background: var(--line); }
.ba i { display: block; height: 100%; background: var(--accent); }
.ca { display: flex; align-items: center; gap: 12px; min-height: 44px; }
[type=checkbox] { width: 20px; height: 20px; accent-color: var(--accent); }
section { margin-top: 0; padding: 0 14px 10px; border: 1.5px solid var(--alert); }
.ef { margin-top: 6px; padding: 0 16px; border-radius: var(--r); background: var(--alert); color: var(--alert-ink); }
.ef:disabled { opacity: .45; cursor: default; }
.e { min-height: 1.4em; padding-top: 2px; }`,
      js(root) {
        const e = root.querySelector('.e'), su = root.querySelector('.su'), ef = root.querySelector('.ef');
        root.querySelector('.co').addEventListener('click', () => { e.textContent = 'Code envoyé.'; });
        su.addEventListener('input', () => { ef.disabled = su.value.trim() !== 'SUPPRIMER'; });
        ef.addEventListener('click', () => { e.textContent = 'Compte supprimé.'; });
      },
    },
    {
      id: 'carte', name: 'Carte à deux faces', idea: 'Devant, ce que les autres voient de toi. On retourne la carte pour l’adresse, le code et le reste.',
      html: fix('<h2>Ta carte</h2><div class="s"><div class="k"><div class="fa"><span class="ro" aria-hidden="true">C</span><input class="n" aria-label="Ton nom" value="Camille" autocomplete="off"><p>41 fiches, 6 partagées</p><p>Travaille à quatre</p></div><div class="fa do" inert><h3>Rien que pour toi</h3><p><b>camille@exemple.fr</b>vérifiée</p><p><b>12 pages lues sur 20</b>remises à zéro le 1er</p><label><input type="checkbox" role="switch"><span>Carte introuvable</span></label></div></div></div><button class="go">Retourner la carte</button><button class="su">Supprimer mon compte</button><p class="e" role="status"></p>'),
      css: `${T}
.fix { padding: 22px 20px 12px; }
h2 { font-size: 30px; letter-spacing: -.02em; }
.s { flex: 1; margin: 16px 0; perspective: 900px; }
.k { position: relative; height: 100%; transform-style: preserve-3d; transition: transform 620ms cubic-bezier(.5, -.1, .2, 1.15); }
.k[data-dos] { transform: rotateY(180deg); }
.fa { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: flex-end; padding: 20px; border-radius: 18px; background: var(--accent); color: var(--accent-ink); backface-visibility: hidden; -webkit-backface-visibility: hidden; font-size: 17px; }
.ro { position: absolute; left: 14px; top: -8px; font-size: 190px; line-height: 1.1; font-weight: 700; letter-spacing: -.06em; }
.n { width: 100%; height: 56px; padding: 0; border: 0; border-bottom: 2px dashed currentColor; background: none; font-size: 34px; font-weight: 700; letter-spacing: -.02em; margin-bottom: 8px; }
.n:focus { outline: 0; border-bottom-style: solid; }
.do { transform: rotateY(180deg); justify-content: flex-start; gap: 16px; background: var(--ink); color: var(--surface); }
.do h3 { font-size: 24px; margin-bottom: 4px; }
.do b { display: block; }
.do label { display: flex; align-items: center; gap: 12px; min-height: 48px; margin-top: auto; font-weight: 600; cursor: pointer; }
.do [role=switch] { appearance: none; position: relative; width: 58px; height: 34px; margin: 0; border: 2px solid currentColor; border-radius: 17px; cursor: pointer; }
.do [role=switch]::after { content: ""; position: absolute; left: 4px; top: 4px; width: 22px; height: 22px; border-radius: 50%; background: currentColor; transition: transform 220ms cubic-bezier(.3, 1.5, .5, 1); }
.do [role=switch]:checked { background: var(--accent); }
.do [role=switch]:checked::after { transform: translateX(24px); }
.do :focus-visible { outline-color: currentColor; }
.su { text-align: center; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.e { min-height: 1.4em; text-align: center; }`,
      js(root) {
        const k = root.querySelector('.k'), [av, ar] = root.querySelectorAll('.fa'), n = root.querySelector('.n'), e = root.querySelector('.e'), su = root.querySelector('.su');
        root.querySelector('.go').addEventListener('click', () => { const d = k.toggleAttribute('data-dos'); av.inert = d; ar.inert = !d; });
        n.addEventListener('input', () => { root.querySelector('.ro').textContent = (n.value.trim()[0] || '?').toUpperCase(); });
        root.querySelector('[role=switch]').addEventListener('change', (v) => { e.textContent = v.target.checked ? 'Personne ne peut te chercher.' : 'Tes contacts peuvent te trouver.'; });
        su.addEventListener('click', () => { const sur = su.textContent.startsWith('Supprimer'); su.textContent = sur ? 'Finalement, je reste' : 'Supprimer mon compte'; e.textContent = sur ? 'On t’envoie un e-mail pour confirmer.' : 'Rien n’a été supprimé.'; });
      },
    },
    {
      id: 'lignes', name: 'Une ligne par chose', idea: 'Tout tient en cinq lignes : la réponse se lit sans ouvrir, et la ligne touchée devient le champ.',
      html: fix(`<h2>Camille</h2><div class="l">${[['Nom', 'Camille Morel'], ['E-mail', 'camille@exemple.fr'], ['Travaille avec', '4 personnes'], ['Évite', 'lundi, soirées']].map(([a, b]) => `<div class="r"><button aria-expanded="false"><span>${a}</span><b>${b}</b></button><form><input aria-label="${a}" value="${b}" autocomplete="off"><button>OK</button></form></div>`).join('')}<button class="pr" aria-pressed="false"><span>Mode privé</span><b>non</b></button></div><p class="e" role="status"></p><button class="fi">Fermer mon compte</button>`),
      css: `${T}
.fix { padding: 24px 20px 10px; }
h2 { margin-bottom: 14px; font-size: 44px; line-height: 1; letter-spacing: -.035em; }
.l { border-top: 2px solid var(--ink); }
.r { position: relative; height: 64px; border-bottom: 1px solid var(--line); overflow: hidden; }
.r > * { transition: transform 280ms cubic-bezier(.4, 0, .1, 1), visibility 280ms; }
.r > button, .pr { display: flex; justify-content: space-between; align-items: center; gap: 16px; width: 100%; height: 64px; font-size: 16px; }
.r > button:hover b, .pr:hover b { text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.r > button b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
:is(.r > button, .pr):focus-visible { outline-offset: -4px; }
form { position: absolute; inset: 0; display: flex; background: var(--ink); color: var(--surface); transform: translateY(100%); visibility: hidden; }
.r[data-on] form { transform: none; visibility: visible; }
.r[data-on] > button { transform: translateY(-100%); visibility: hidden; }
input { flex: 1; min-width: 0; padding: 0 14px; border: 0; background: none; font-size: 18px; }
input:focus { outline: 0; }
form button { width: 64px; background: var(--accent); color: var(--accent-ink); font-weight: 700; text-align: center; }
form button:focus-visible { outline-color: var(--accent-ink); outline-offset: -6px; }
.e { flex: 1; padding-top: 12px; font-weight: 600; }
.fi { align-self: flex-start; color: var(--alert); font-weight: 600; }`,
      js(root) {
        const e = root.querySelector('.e'), pr = root.querySelector('.pr'), fi = root.querySelector('.fi');
        root.querySelectorAll('.r').forEach((r) => {
          const o = r.querySelector('button'), b = r.querySelector('b'), i = r.querySelector('input');
          const ferme = () => { r.removeAttribute('data-on'); o.setAttribute('aria-expanded', false); };
          o.addEventListener('click', () => { root.querySelectorAll('.r[data-on]').forEach((x) => { x.removeAttribute('data-on'); x.querySelector('button').setAttribute('aria-expanded', false); }); r.setAttribute('data-on', ''); o.setAttribute('aria-expanded', true); i.value = b.textContent; i.focus({ preventScroll: true }); i.select(); });
          i.addEventListener('keydown', (v) => { if (v.key === 'Escape') { ferme(); o.focus({ preventScroll: true }); } });
          r.querySelector('form').addEventListener('submit', (v) => { v.preventDefault(); if (i.value.trim()) b.textContent = i.value.trim(); ferme(); e.textContent = i.getAttribute('aria-label') === 'E-mail' ? 'Un code part à cette adresse.' : 'C’est changé.'; o.focus({ preventScroll: true }); });
        });
        pr.addEventListener('click', () => { const v = pr.getAttribute('aria-pressed') !== 'true'; pr.setAttribute('aria-pressed', v); pr.querySelector('b').textContent = v ? 'oui' : 'non'; e.textContent = v ? 'Personne ne peut te trouver.' : 'Tes contacts peuvent te trouver.'; });
        fi.addEventListener('click', () => { const v = fi.textContent === 'Fermer mon compte'; fi.textContent = v ? 'Annuler la fermeture' : 'Fermer mon compte'; e.textContent = v ? 'Fermeture dans 7 jours. Tu peux changer d’avis.' : 'Ton compte reste ouvert.'; });
      },
    },
    {
      id: 'colonnes', name: 'Colonnes', idea: 'Ce qu’il te reste ce mois-ci se voit au niveau des colonnes. Celle qui se vide change de couleur.',
      html: fix(`<h2>Il te reste, Camille</h2><div class="b">${[['Pages', 8, 20], ['Photos', 3, 30], ['Dictées', 9, 10]].map(([t, r, m], i) => `<button data-r="${r}" data-m="${m}" aria-pressed="${!i}" style="--n:${r / m}"><i><em></em></i><b>${r}</b>${t}</button>`).join('')}</div><p class="e" role="status"></p><div class="p"><p><b>camille@exemple.fr</b><br>adresse vérifiée</p><button>Changer</button></div><div class="p"><p><b>Mode privé</b><br><span class="et">Tes contacts te trouvent</span></p><button aria-pressed="false">Activer</button></div><button class="su">Supprimer mon compte</button>`),
      css: `${T}
.fix { padding: 22px 20px 6px; }
h2 { font-size: 28px; letter-spacing: -.02em; }
.b { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 26px; }
.b button { display: grid; justify-items: center; text-align: center; }
.b b { margin-top: 8px; font-size: 30px; line-height: 1; letter-spacing: -.02em; }
.b i { position: relative; display: block; width: 100%; height: 138px; border: 3px solid var(--ink); border-radius: 12px 12px 18px 18px; background: var(--surface); }
.b i::before { content: ""; position: absolute; z-index: 1; left: 5px; right: 5px; top: -16px; height: 14px; border-radius: 4px; background: var(--ink); transition: transform 260ms cubic-bezier(.3, 1.6, .5, 1); }
.b [aria-pressed=true] i::before { transform: translateY(-9px) rotate(-5deg); }
em { position: absolute; inset: 4px; border-radius: 6px 6px 12px 12px; overflow: hidden; }
em::before { content: ""; position: absolute; inset: 0; background: var(--accent); transform: translateY(calc((1 - var(--n)) * 100%)); animation: verse 800ms cubic-bezier(.3, 1.2, .5, 1); }
[data-bas] em::before { background: var(--alert); }
.e { min-height: 3.6em; padding: 12px 0; font-size: 16px; }
.p { display: flex; justify-content: space-between; align-items: center; min-height: 66px; border-top: 1px solid var(--line); }
.p button { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; }
.p [aria-pressed=true] { background: var(--ink); color: var(--surface); }
.su { align-self: flex-start; margin-top: auto; color: var(--alert); font-weight: 600; }
@keyframes verse { from { transform: translateY(0); } }`,
      js(root) {
        const b = [...root.querySelectorAll('.b button')], e = root.querySelector('.e'), [ch, pr] = root.querySelectorAll('.p button'), su = root.querySelector('.su');
        const dit = ['Tu as lu 12 pages sur 20. Le compteur repart le 1er janvier.', '27 photos sur 30 déjà prises. Il en reste assez pour ce week-end.', 'Presque pas de dictées ce mois-ci : parle autant que tu veux.'];
        b.forEach((x, i) => { x.toggleAttribute('data-bas', x.dataset.r / x.dataset.m < 0.15); x.addEventListener('click', () => { b.forEach((y) => y.setAttribute('aria-pressed', y === x)); e.textContent = dit[i]; }); });
        e.textContent = dit[0];
        ch.addEventListener('click', () => { e.textContent = 'On t’envoie un code pour vérifier la nouvelle adresse.'; });
        pr.addEventListener('click', () => { const v = pr.getAttribute('aria-pressed') !== 'true'; pr.setAttribute('aria-pressed', v); pr.textContent = v ? 'Arrêter' : 'Activer'; root.querySelector('.et').textContent = v ? 'Personne ne te trouve' : 'Tes contacts te trouvent'; });
        su.addEventListener('click', () => { const v = su.textContent.startsWith('Supprimer'); su.textContent = v ? 'Annuler la suppression' : 'Supprimer mon compte'; e.textContent = v ? 'Un e-mail de confirmation est parti. Rien n’est encore effacé.' : 'Ton compte reste là.'; });
      },
    },
    {
      id: 'rideau', name: 'Rideau', idea: 'Le mode privé est la grande affaire de la page : on tire le rideau, et on voit ce que les autres ne voient plus.',
      html: fix('<div class="sc"><div class="vu"><b>Camille Morel</b><p>41 fiches, 6 partagées</p><p>Travaille à quatre, évite le lundi</p></div><div class="ri g" aria-hidden="true"></div><div class="ri d2" aria-hidden="true"></div></div><button class="ti" aria-pressed="false"><b>Tirer le rideau</b><span>Tes contacts peuvent te voir</span></button><div class="l"><button>Changer de nom ou d’adresse<b>›</b></button><button>Ce qu’il me reste ce mois-ci<b>›</b></button><button class="su">Partir et tout effacer<b>›</b></button></div><p class="e" role="status"></p>'),
      css: `${T}
.sc { position: relative; height: 270px; border-bottom: 2px solid var(--ink); background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); overflow: hidden; }
.vu { display: grid; align-content: center; height: 100%; padding: 0 44px; text-align: center; }
.vu b { font-size: 40px; line-height: 1; letter-spacing: -.03em; margin-bottom: 12px; }
.ri { position: absolute; top: 0; bottom: 0; width: 51%; background: repeating-linear-gradient(90deg, var(--accent) 0 18px, color-mix(in srgb, var(--accent) 82%, black) 18px 26px); transition: transform 560ms cubic-bezier(.5, 0, .1, 1); }
.g { left: 0; transform: scaleX(.17); transform-origin: 0 0; }
.d2 { right: 0; transform: scaleX(.17); transform-origin: 100% 0; }
.fix:has(.ti[aria-pressed=true]) .ri { transform: none; }
.ti { display: grid; align-content: center; min-height: 92px; padding: 0 20px; border-bottom: 2px solid var(--ink); transition: background-color 140ms, color 1ms 60ms; }
.ti b { font-size: 26px; letter-spacing: -.02em; }
.ti[aria-pressed=true] { background: var(--ink); color: var(--surface); }
.ti:focus-visible { outline-offset: -6px; }
.l { padding: 4px 20px; }
.l button { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 54px; border-bottom: 1px solid var(--line); font-size: 16px; }
.su { color: var(--alert); font-weight: 600; }
.e { padding: 8px 20px; }`,
      js(root) {
        const t = root.querySelector('.ti'), e = root.querySelector('.e'), vu = root.querySelector('.vu');
        t.addEventListener('click', () => { const v = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', v); vu.setAttribute('aria-hidden', v); t.children[0].textContent = v ? 'Ouvrir le rideau' : 'Tirer le rideau'; t.children[1].textContent = v ? 'Personne ne peut te trouver' : 'Tes contacts peuvent te voir'; });
        const dit = ['Camille Morel, camille@exemple.fr.', '8 pages, 3 photos et 9 dictées.', 'On te demandera de confirmer par e-mail.'];
        root.querySelectorAll('.l button').forEach((b, i) => b.addEventListener('click', () => { e.textContent = dit[i]; }));
      },
    },
    {
      id: 'deux-cotes', name: 'Dehors, dedans', idea: 'Deux moitiés : ce qui se voit de toi, ce qui reste à toi. On touche une chose, elle change de côté.',
      html: fix(`<section class="de"><h2>Se voit</h2><div></div></section><section class="da"><h2>Reste à toi</h2><div></div></section><div class="b"><p role="status">Touche une chose pour la changer de côté.</p><button>Tout rentrer</button></div>`),
      css: `${T}
section { flex: 1; padding: 18px 20px; }
.de { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); }
.da { background: var(--ink); color: var(--surface); }
h2 { font-size: 30px; letter-spacing: -.025em; }
section div { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
section button { position: relative; padding: 0 14px; border: 2px solid currentColor; border-radius: var(--r); font-size: 16px; font-weight: 600; }
.da button { border-style: dashed; }
.da button:focus-visible { outline-color: var(--surface); }
.b { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 76px; padding: 8px 20px; }
.b button { flex: none; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; }`,
      js(root) {
        const de = root.querySelector('.de div'), da = root.querySelector('.da div'), e = root.querySelector('.b p'), tout = root.querySelector('.b button');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const b = [['Camille', 1], ['41 fiches', 1], ['Tes notes', 0], ['camille@exemple.fr', 0], ['Ce que tu évites', 0], ['Ta ville', 1], ['Tes photos', 0]].map(([t, v]) => { const x = root.ownerDocument.createElement('button'); x.textContent = t; (v ? de : da).append(x); return x; });
        const ton = (d) => { const s = getComputedStyle(d.parentElement); return { color: s.color, backgroundColor: s.backgroundColor }; };
        const bouge = (faire) => {
          const a = b.map((x) => x.getBoundingClientRect()), avant = b.map((x) => x.parentElement);
          faire();
          tout.textContent = de.children.length ? 'Tout rentrer' : 'Sortir le nom';
          if (calme) return;
          b.forEach((x, i) => { const r = x.getBoundingClientRect(), dx = a[i].left - r.left, dy = a[i].top - r.top; if (!dx && !dy) return; const saute = avant[i] !== x.parentElement; if (!saute) { x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 240, easing: 'ease-in-out' }); return; }
            // It keeps the ink of the side it leaves until it crosses the border.
            const va = ton(avant[i]), la = ton(x.parentElement), mi = `translate(${dx / 2}px, ${dy / 2 - 26}px) rotate(-4deg)`; x.animate([{ ...va, zIndex: 1, transform: `translate(${dx}px, ${dy}px)` }, { ...va, zIndex: 1, transform: mi, offset: 0.5 }, { ...la, zIndex: 1, transform: mi, offset: 0.5 }, { ...la, zIndex: 1, transform: 'none' }], { duration: 400, easing: 'ease-in-out' }); });
        };
        b.forEach((x) => x.addEventListener('click', () => { const sort = x.parentElement === da; bouge(() => (sort ? de : da).append(x)); x.focus({ preventScroll: true }); e.textContent = sort ? `« ${x.textContent} » se voit.` : `« ${x.textContent} » reste à toi.`; }));
        tout.addEventListener('click', () => { const vide = !de.children.length; bouge(() => { if (vide) de.append(b[0]); else da.append(...de.children); }); e.textContent = vide ? 'Ton nom se voit.' : 'Mode privé : plus rien ne se voit.'; });
      },
    },
    {
      id: 'mois', name: 'Ton mois', idea: 'La page s’ouvre sur ce que tu as terminé, jour par jour. Les réglages passent après, en bas.',
      html: fix(`<h2><output>22</output> créneaux bouclés en décembre</h2><div class="m">${Array.from({ length: 31 }, (_, i) => { const v = [2, 0, 1, 1, 0, 2, 2, 1, 0, 1, 1, 0, 2, 2, 0, 1, 1, 1, 0, 2, 1, 1, 0][i]; return v === undefined ? `<span>${i + 1}</span>` : `<button data-v="${v}" style="--i:${i}" aria-label="${i + 1} décembre">${i + 1}</button>`; }).join('')}</div><p class="e" role="status">Touche un jour.</p><div class="q"><p><b>12</b> pages sur 20</p><p><b>27</b> photos sur 30</p></div><div class="r"><button>Nom et e-mail</button><button aria-pressed="false">Mode privé</button><button class="su">Partir</button></div>`),
      css: `${T}
.fix { padding: 22px 20px 0; }
h2 { font-size: 24px; line-height: 1.05; letter-spacing: -.02em; }
output { display: block; font-size: 88px; line-height: .9; letter-spacing: -.06em; }
.m { display: grid; grid-template-columns: repeat(7, 1fr); margin: 14px -10px 0; }
.m > * { display: grid; place-items: center; min-height: 44px; font-size: 14px; position: relative; isolation: isolate; }
.m button { text-align: center; }
.m span { color: var(--muted); }
.m button::before { content: ""; position: absolute; z-index: -1; width: 36px; height: 36px; border-radius: 50%; animation: pousse 320ms calc(var(--i) * 22ms) cubic-bezier(.3, 1.7, .5, 1) both; }
.m [data-v="1"]::before { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); }
.m [data-v="2"] { color: var(--accent-ink); font-weight: 700; }
.m [data-v="2"]::before { background: var(--accent); }
.m [aria-pressed=true]::after { content: ""; position: absolute; width: 40px; height: 40px; border: 2.5px solid var(--ink); border-radius: 50%; }
.e { min-height: 1.4em; margin: 8px 0; font-weight: 600; }
.q { display: grid; grid-template-columns: 1fr 1fr; margin-top: auto; padding: 8px 0; border-top: 1px solid var(--line); }
.q b { font-size: 20px; }
.r { display: flex; margin: 0 -20px; border-top: 1.5px solid var(--ink); }
.r button { flex: auto; min-height: 56px; padding: 0 8px; text-align: center; font-weight: 600; }
.r button + button { border-left: 1.5px solid var(--ink); }
.r button:focus-visible { outline-offset: -4px; }
.r [aria-pressed=true] { background: var(--ink); color: var(--surface); }
.su { color: var(--alert); }
@keyframes pousse { from { transform: scale(0); } }`,
      js(root) {
        const e = root.querySelector('.e'), j = [...root.querySelectorAll('.m button')], [nom, pr, su] = root.querySelectorAll('.r button');
        const dit = ['rien de bouclé, et c’est très bien.', 'un créneau bouclé.', 'deux créneaux bouclés.'];
        j.forEach((b, i) => b.addEventListener('click', () => { j.forEach((x) => x.setAttribute('aria-pressed', x === b)); e.textContent = `Le ${i + 1} : ${dit[b.dataset.v]}`; }));
        nom.addEventListener('click', () => { e.textContent = 'Camille Morel, camille@exemple.fr.'; });
        pr.addEventListener('click', () => { const v = pr.getAttribute('aria-pressed') !== 'true'; pr.setAttribute('aria-pressed', v); e.textContent = v ? 'Personne ne peut te trouver.' : 'Tes contacts peuvent te trouver.'; });
        su.addEventListener('click', () => { e.textContent = 'On te demandera de confirmer par e-mail.'; });
      },
    },
    {
      id: 'depart', name: 'Départ honnête', idea: 'Avant de partir, tu vois ce qui disparaît et tu peux l’emporter. On garde le doigt appuyé : jamais par erreur.',
      html: fix(`<h2>Partir ?</h2><p class="i">Voici ce qui s’efface avec ton compte.</p><ul>${[['41 fiches', 'fiches'], ['12 semaines de planning', 'plannings'], ['86 photos', 'photos']].map(([t]) => `<li><b>${t}</b><button aria-pressed="false">Emporter</button></li>`).join('')}</ul><p class="e" role="status">Rien n’est encore effacé.</p><button class="su"><span>Garder appuyé pour effacer</span></button><button class="re">Je reste</button>`),
      css: `${T}
.fix { padding: 26px 20px 12px; }
h2 { font-size: 52px; line-height: 1; letter-spacing: -.04em; }
.i { margin: 10px 0 16px; font-size: 17px; }
li { display: flex; justify-content: space-between; align-items: center; min-height: 72px; border-top: 1.5px solid var(--ink); font-size: 18px; transition: opacity 300ms, transform 420ms cubic-bezier(.6, 0, .9, .4); }
li:last-child { border-bottom: 1.5px solid var(--ink); }
li button { min-width: 116px; border: 1.5px solid var(--ink); border-radius: 22px; font-size: 15px; font-weight: 600; text-align: center; transition: background-color 160ms, color 160ms; }
li [aria-pressed=true] { background: var(--ok); border-color: var(--ok); color: var(--surface); }
.fini li { transform: translateX(-110%); }
.fini li:nth-child(2) { transition-delay: 90ms; }
.fini li:nth-child(3) { transition-delay: 180ms; }
.e { margin-top: auto; padding: 10px 0; font-weight: 600; }
.su { position: relative; min-height: 60px; border: 2px solid var(--alert); border-radius: var(--r); overflow: hidden; text-align: center; font-weight: 700; touch-action: none; user-select: none; -webkit-user-select: none; isolation: isolate; }
.su::before { content: ""; position: absolute; inset: 0; z-index: -1; background: color-mix(in srgb, var(--alert) 34%, var(--surface)); transform: scaleX(0); transform-origin: 0 50%; transition: transform 200ms; }
.su[data-tient]::before { transform: none; transition: transform 1800ms linear; }
.fini .su { visibility: hidden; }
.re { min-height: 54px; text-align: center; font-size: 17px; font-weight: 600; }`,
      js(root) {
        const f = root.querySelector('.fix'), su = root.querySelector('.su'), re = root.querySelector('.re'), e = root.querySelector('.e');
        let t;
        root.querySelectorAll('li button').forEach((b) => b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.textContent = v ? 'Dans ton fichier' : 'Emporter'; }));
        const tient = () => { if (su.hasAttribute('data-tient')) return; su.setAttribute('data-tient', ''); e.textContent = 'Encore un instant…'; t = setTimeout(() => { f.classList.add('fini'); su.removeAttribute('data-tient'); e.textContent = 'Effacé. Tu as 7 jours pour revenir.'; re.textContent = 'Tout récupérer'; re.focus({ preventScroll: true }); }, 1800); };
        const lache = () => { if (!su.hasAttribute('data-tient')) return; clearTimeout(t); su.removeAttribute('data-tient'); e.textContent = 'Rien n’est encore effacé.'; };
        su.addEventListener('pointerdown', tient);
        ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach((x) => su.addEventListener(x, lache));
        su.addEventListener('keydown', (v) => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); tient(); } });
        re.addEventListener('click', () => { lache(); f.classList.remove('fini'); re.textContent = 'Je reste'; e.textContent = 'Tout est là, rien n’a bougé.'; });
        return () => clearTimeout(t);
      },
    },
  ],
};

const editeur = {
  id: 'editeur', name: 'Éditeur', size: 'm', trigger: 'change une quantité, déplace une ligne, enregistre',
  spec: 'Titre, personnes, éléments en blocs (nom, quantité, unité, monter, descendre, retirer), « Ajouter », étapes, « Enregistrer », « Publier ».',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un bloc par élément avec tous ses champs et ses trois boutons.',
      html: tel(`<div class="p"><input class="ti" aria-label="Titre" value="Guide d’accueil"><h3>Éléments</h3><div class="l">${[['Badges', '5', ''], ['Temps d’accueil', '4', 'h']].map(([n, q, u]) => `<div class="k"><input aria-label="Nom" value="${n}"><div><input aria-label="Quantité" value="${q}"><input aria-label="Unité" value="${u}"><button aria-label="Monter">↑</button><button aria-label="Descendre">↓</button><button aria-label="Retirer">×</button></div></div>`).join('')}</div><button class="aj">Ajouter</button><h3>Étapes</h3><textarea aria-label="Étapes" rows="3">Ouvre les accès, puis présente l’équipe.</textarea><div class="b"><button class="go">Enregistrer</button><button class="aj">Publier</button></div><p class="e" role="status"></p></div>`),
      css: `${T}
.p { padding: 18px 20px; }
input, textarea { width: 100%; min-width: 0; min-height: 44px; padding: 8px 10px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); resize: none; }
.ti { font-size: 20px; font-weight: 700; }
h3 { margin: 14px 0 6px; font-size: 17px; }
.k { margin-bottom: 8px; padding: 10px; border: 1px solid var(--line); border-radius: var(--r); }
.k div { display: grid; grid-template-columns: 1fr 1fr 44px 44px 44px; gap: 4px; margin-top: 6px; }
.k button { text-align: center; font-size: 18px; }
.aj { padding: 0 16px; border: 1px solid var(--ink); border-radius: var(--r); }
.b { display: flex; gap: 8px; margin-top: 12px; }
.e { min-height: 1.4em; margin-top: 8px; }`,
      js(root) {
        const l = root.querySelector('.l'), e = root.querySelector('.e'), [aj, pu] = root.querySelectorAll('.aj'), modele = l.firstElementChild.cloneNode(true);
        l.addEventListener('click', (v) => { const b = v.target.closest('button'); if (!b) return; const k = b.closest('.k'), a = b.getAttribute('aria-label'); if (a === 'Retirer') k.remove(); if (a === 'Monter') k.previousElementSibling?.before(k); if (a === 'Descendre') k.nextElementSibling?.after(k); });
        aj.addEventListener('click', () => { const k = modele.cloneNode(true); k.querySelectorAll('input').forEach((i) => { i.value = ''; }); l.append(k); k.querySelector('input').focus({ preventScroll: true }); });
        root.querySelector('.go').addEventListener('click', () => { e.textContent = 'Enregistré.'; });
        pu.addEventListener('click', () => { e.textContent = 'Publié.'; });
      },
    },
    {
      id: 'feuille', name: 'Feuille libre', idea: 'On écrit comme dans un carnet, sans un seul champ. Les quantités se surlignent toutes seules : c’est compris.',
      html: fix('<div class="h"><p role="status"></p><button class="go">Garder</button></div><div class="f"><pre aria-hidden="true"></pre><textarea aria-label="La fiche" spellcheck="false">Guide d’accueil\n\n5 badges d’accès\n4 heures d’accueil\n2 ordinateurs\n1 casque audio\n\nOuvre les accès 5 jours avant.\nPrépare le reste.\nPrésente l’équipe en 15 min.</textarea></div>'),
      css: `${T}
.h { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; border-bottom: 1.5px solid var(--ink); }
.h p { font-weight: 600; }
.f { position: relative; flex: 1; }
pre, textarea { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 18px 20px; border: 0; background: none; font: inherit; font-size: 18px; line-height: 34px; letter-spacing: 0; white-space: pre-wrap; overflow-wrap: break-word; overflow: auto; resize: none; scrollbar-width: none; }
pre { color: transparent; pointer-events: none; overflow: hidden; }
textarea:focus { outline: 0; }
mark { color: transparent; border-radius: 4px; background: linear-gradient(color-mix(in srgb, var(--accent) 34%, var(--surface)) 0 0) 0 50% / 100% 26px no-repeat; }
mark.n { animation: trace 320ms var(--ease); }
.t { box-shadow: 0 3px 0 var(--ink); }
@keyframes trace { from { background-size: 0 26px; } }`,
      js(root) {
        const t = root.querySelector('textarea'), p = root.querySelector('pre'), e = root.querySelector('.h p'), doc = root.ownerDocument;
        let vus = new Set();
        const peint = () => {
          const ici = new Set();
          let el = 0, et = 0;
          p.replaceChildren(...t.value.split('\n').flatMap((l, i) => {
            const m = l.match(/^\d+([.,]\d+)?(\s?(h|min|j)\b)?/), d = l.match(/\d+\s?min/);
            const x = m || d;
            if (m) el++; else if (i && l.trim()) et++;
            if (!i) { const s = doc.createElement('span'); s.className = 't'; s.textContent = l; return [s, '\n']; }
            if (!x) return [`${l}\n`];
            const k = doc.createElement('mark');
            k.textContent = x[0];
            ici.add(x[0]);
            if (!vus.has(x[0])) k.className = 'n';
            return [l.slice(0, x.index), k, `${l.slice(x.index + x[0].length)}\n`];
          }));
          vus = ici;
          p.scrollTop = t.scrollTop;
          e.textContent = `${el} élément${el > 1 ? 's' : ''}, ${et} étape${et > 1 ? 's' : ''}`;
        };
        t.addEventListener('input', peint);
        t.addEventListener('scroll', () => { p.scrollTop = t.scrollTop; });
        root.querySelector('.go').addEventListener('click', (v) => { v.target.textContent = 'Gardé'; });
        t.addEventListener('input', () => { root.querySelector('.go').textContent = 'Garder'; });
        peint();
      },
    },
    {
      id: 'pave', name: 'Gros pavé', idea: 'De gros chiffres toujours sous le pouce : on touche une ligne, on tape la quantité, on passe à la suivante.',
      html: fix(`<div class="l">${[['Badges', '5', ''], ['Temps d’accueil', '4', 'h'], ['Portables', '2', ''], ['Casques', '2', '']].map(([n, q, u], i) => `<button aria-pressed="${!i}"><span>${n}</span><b>${q}</b><i>${u}</i></button>`).join('')}</div><div class="u" role="group" aria-label="Unité">${['h', 'min', 'j', 'lot', 'pièce'].map((u) => `<button>${u}</button>`).join('')}</div><div class="c" role="group" aria-label="Chiffres">${['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map((x) => `<button${x === '⌫' ? ' aria-label="Effacer"' : ''}>${x}</button>`).join('')}<button class="s">Ligne suivante</button></div>`),
      css: `${T}
.l { position: relative; flex: 1; }
.l::before { content: ""; position: absolute; inset: 0 0 auto; height: 62px; background: color-mix(in srgb, var(--accent) 20%, var(--surface)); transform: translateY(calc(var(--n, 0) * 62px)); transition: transform 160ms cubic-bezier(.3, 0, 0, 1); }
.l button { position: relative; display: flex; align-items: baseline; width: 100%; min-height: 62px; padding: 14px 20px 0; border-bottom: 1px solid var(--line); font-size: 17px; }
.l span { flex: 1; }
.l b { font-size: 26px; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.l i { width: 46px; padding-left: 6px; font-style: normal; }
.l button:focus-visible { outline-offset: -4px; }
.l [aria-pressed=true] b { font-size: 34px; border-right: 3px solid var(--accent); padding-right: 4px; animation: bat 1s steps(2, jump-none) infinite; }
.u { display: flex; background: var(--ink); color: var(--surface); }
.u button { flex: 1; min-height: 48px; text-align: center; font-weight: 600; }
.u button[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
.u button:focus-visible { outline-offset: -5px; }
.c { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: var(--line); }
.c button { min-height: 54px; background: var(--surface); font-size: 24px; font-weight: 600; text-align: center; transition: background-color 260ms; }
.c button:active { background: var(--accent); color: var(--accent-ink); transition: none; }
.c button:focus-visible { outline-offset: -5px; }
.c .s { grid-column: 1 / -1; background: var(--accent); color: var(--accent-ink); font-size: 17px; }
@keyframes bat { to { border-color: transparent; } }`,
      js(root) {
        const l = [...root.querySelectorAll('.l button')], u = [...root.querySelectorAll('.u button')];
        let n = 0, neuf = true;
        const va = (i) => { n = i; root.querySelector('.l').style.setProperty('--n', i); neuf = true; l.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); unite(); };
        const unite = () => u.forEach((x) => x.setAttribute('aria-pressed', x.textContent === (l[n].children[2].textContent || 'pièce')));
        l.forEach((x, i) => x.addEventListener('click', () => va(i)));
        u.forEach((x) => x.addEventListener('click', () => { l[n].children[2].textContent = x.textContent === 'pièce' ? '' : x.textContent; unite(); }));
        root.querySelectorAll('.c button').forEach((x) => x.addEventListener('click', () => {
          const b = l[n].children[1], c = x.textContent;
          if (x.matches('.s')) { va((n + 1) % l.length); return; }
          if (c === '⌫') b.textContent = b.textContent.slice(0, -1) || '0';
          else if (neuf || b.textContent === '0') b.textContent = c === ',' ? '0,' : c;
          else if (b.textContent.length < 5 && !(c === ',' && b.textContent.includes(','))) b.textContent += c;
          neuf = false;
        }));
        va(0);
      },
    },
    {
      id: 'planche', name: 'Planche', idea: 'On compose en posant du matériel sur la planche. Un toucher en ajoute, un autre bouton en retire : rien à taper.',
      html: fix(`<h2>Kit pour 4</h2><div class="pl">${[['badges', 'Badges', 2, 'lot'], ['portables', 'Portables', 1, ''], ['casques', 'Casques', 2, ''], ['cahiers', 'Cahiers', 0, ''], ['cables', 'Câbles', 0, 'sachet'], ['stylos', 'Stylos', 0, 'lot']].map(([d, n, q, u]) => `<div class="k" data-q="${q}" data-n="${n}"><button class="p" aria-label="Ajouter ${n}">${prod(d)}<b></b></button><span>${n}</span><button class="m" aria-label="Retirer ${n}">−</button></div>`).join('')}</div><p class="e" role="status"></p><button class="go">Enregistrer</button>`),
      css: `${T}
.fix { padding: 20px 14px 14px; }
h2 { padding: 0 6px; font-size: 28px; letter-spacing: -.02em; }
.pl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 14px 0; }
.k { display: grid; justify-items: center; align-content: start; padding: 6px 2px 0; border: 2px dashed var(--muted); border-radius: 14px; text-align: center; transition: background-color 200ms; }
.k span { min-height: 2.7em; padding-top: 2px; font-size: 14px; }
.p { position: relative; width: 84px; height: 84px; display: grid; place-items: center; }
.p .d { width: 68px; filter: grayscale(1); opacity: .4; transition: opacity 160ms; }
.k:not([data-q="0"]) { border: 2px solid transparent; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 34%, var(--surface)); }
.k:not([data-q="0"]) .d { filter: none; opacity: 1; }
.p.n .d { animation: tombe 340ms cubic-bezier(.3, 1.5, .5, 1); }
.p b { position: absolute; right: -4px; top: -2px; display: grid; place-items: center; min-width: 30px; height: 30px; border-radius: 15px; background: var(--ink); color: var(--surface); font-size: 16px; }
.m { width: 100%; font-size: 24px; text-align: center; }
[data-q="0"] :is(.m, b) { visibility: hidden; }
.e { min-height: 2.7em; padding: 0 6px; font-size: 16px; }
.go { margin-top: auto; }
@keyframes tombe { from { transform: translateY(-46px) rotate(-16deg); } }`,
      js(root) {
        const k = [...root.querySelectorAll('.k')], e = root.querySelector('.e'), go = root.querySelector('.go');
        const dit = () => { const l = k.filter((x) => +x.dataset.q); k.forEach((x) => { x.querySelector('b').textContent = x.dataset.q; }); e.textContent = l.length ? l.map((x) => `${x.dataset.q} × ${x.dataset.n.toLowerCase().slice(0, x.dataset.q === '1' ? -1 : undefined)}`).join(', ') : 'La planche est vide.'; go.textContent = 'Enregistrer'; };
        k.forEach((x) => {
          const p = x.querySelector('.p');
          p.addEventListener('click', () => { x.dataset.q = Math.min(9, +x.dataset.q + 1); p.classList.remove('n'); void p.offsetWidth; p.classList.add('n'); dit(); });
          x.querySelector('.m').addEventListener('click', () => { x.dataset.q = +x.dataset.q - 1; if (x.dataset.q === '0') p.focus({ preventScroll: true }); dit(); });
        });
        go.addEventListener('click', () => { go.textContent = 'Enregistré'; });
        dit();
      },
    },
    {
      id: 'crayon', name: 'Crayon rouge', idea: 'Tes changements s’écrivent comme une correction : l’ancien reste barré à côté du nouveau, et chacun s’annule seul.',
      html: fix(`<h2>Guide d’accueil</h2><ul>${[['Badges', '5|4|6'], ['Temps d’accueil', '4 h|3 h|une matinée'], ['Portables', '2|3|1'], ['Casques', '2 casques|3 casques|1 casque'], ['Réunion', '15 min|20 min|25 min']].map(([n, v]) => `<li data-v="${v}"><span>${n}</span><button></button><button class="an" aria-label="Annuler : ${n}">↶</button></li>`).join('')}</ul><p class="e" role="status"></p><button class="go">Recopier au propre</button>`),
      css: `${T}
.fix { padding: 24px 20px 18px; }
h2 { font-size: 30px; line-height: 1.05; letter-spacing: -.02em; margin-bottom: 12px; }
li { display: grid; grid-template-columns: 104px 1fr 44px; align-items: center; min-height: 66px; border-bottom: 1px solid var(--line); font-size: 16px; }
li button:not(.an) { position: relative; width: 100%; font-size: 18px; font-weight: 600; }
.an { text-align: center; font-size: 22px; visibility: hidden; }
[data-ch] .an { visibility: visible; }
s { position: relative; color: var(--muted); font-size: 15px; font-weight: 400; text-decoration: none; }
s::after { content: ""; position: absolute; left: -3px; right: -3px; top: 48%; height: 3px; border-radius: 2px; background: var(--alert); rotate: -3deg; animation: barre 200ms ease-out; transform-origin: 0 50%; }
em { display: block; width: fit-content; font-style: italic; color: var(--alert); font-size: 20px; line-height: 1.1; rotate: -1.5deg; animation: ecrit 320ms 140ms steps(9) both; }
.net em, .net s { animation: none; }
.e { margin-top: auto; padding: 10px 0; font-weight: 600; }
@keyframes barre { from { transform: scaleX(0); } }
@keyframes ecrit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(-4px -6px); } }`,
      js(root) {
        const li = [...root.querySelectorAll('li')], e = root.querySelector('.e'), doc = root.ownerDocument;
        const etat = li.map((x) => ({ v: x.dataset.v.split('|'), base: 0, n: 0 }));
        const peint = (i) => {
          const s = etat[i], b = li[i].querySelector('button'), ch = s.n !== s.base;
          li[i].toggleAttribute('data-ch', ch);
          if (ch) { const a = doc.createElement('s'), m = doc.createElement('em'); a.textContent = s.v[s.base]; m.textContent = s.v[s.n]; b.replaceChildren(a, m); } else b.textContent = s.v[s.n];
          b.setAttribute('aria-label', `${li[i].firstElementChild.textContent} : ${s.v[s.n]}. Changer`);
        };
        const dit = (t) => { const n = etat.filter((s) => s.n !== s.base).length; e.textContent = t || (n ? `${n} correction${n > 1 ? 's' : ''} au crayon.` : 'Touche une valeur pour la corriger.'); };
        li.forEach((x, i) => {
          const [b, an] = x.querySelectorAll('button');
          b.addEventListener('click', () => { etat[i].n = (etat[i].n + 1) % 3; peint(i); dit(); });
          an.addEventListener('click', () => { etat[i].n = etat[i].base; peint(i); dit(); b.focus({ preventScroll: true }); });
          peint(i);
        });
        root.querySelector('.go').addEventListener('click', () => { etat.forEach((s, i) => { s.base = s.n; peint(i); }); dit('C’est au propre.'); });
        dit();
      },
    },
    {
      id: 'cartes', name: 'Cartes à ranger', idea: 'Les étapes sont des cartes qu’on fait passer l’une devant l’autre. L’ordre se voit et se corrige du pouce.',
      html: fix(`<h2>L’ordre des étapes</h2><ol>${['Commander le matériel', 'Ouvrir les accès', 'Préparer le bureau', 'Présenter l’équipe'].map((t) => `<li><b></b><span>${t}</span><div><button aria-label="Monter : ${t}">↑</button><button aria-label="Descendre : ${t}">↓</button></div></li>`).join('')}</ol><p class="e" role="status"></p><form><input aria-label="Nouvelle étape" placeholder="Et ensuite ?" autocomplete="off"><button class="go">Poser</button></form>`),
      css: `${T}
.fix { padding: 22px 20px 16px; background: var(--sunken); }
h2 { font-size: 28px; letter-spacing: -.02em; margin-bottom: 14px; }
ol { flex: 1; overflow: auto; scrollbar-width: none; margin: 0 -20px; padding: 0 20px; }
li { position: relative; display: grid; grid-template-columns: 40px 1fr auto; align-items: center; min-height: 94px; margin-bottom: -6px; padding: 0 6px 0 14px; border: 1.5px solid var(--ink); border-radius: 12px; background: var(--surface); }
li:nth-child(even) { margin-left: 10px; margin-right: -10px; }
li b { font-size: 34px; letter-spacing: -.04em; }
li span { font-size: 17px; line-height: 1.25; }
li div { display: grid; }
li button { width: 46px; min-height: 45px; text-align: center; font-size: 20px; border-radius: 8px; }
li button:hover { background: var(--sunken); }
li button:disabled { opacity: .25; cursor: default; }
.e { min-height: 1.4em; margin: 14px 0 8px; font-weight: 600; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; height: 50px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 16px; }`,
      js(root) {
        const ol = root.querySelector('ol'), e = root.querySelector('.e'), i = root.querySelector('input');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const modele = ol.firstElementChild.cloneNode(true);
        const range = () => [...ol.children].forEach((x, n, l) => { x.querySelector('b').textContent = n + 1; const [h, b] = x.querySelectorAll('button'); h.disabled = !n; b.disabled = n === l.length - 1; });
        const passe = (x, d) => {
          const y = d < 0 ? x.previousElementSibling : x.nextElementSibling;
          if (!y) return;
          const a = [x, y].map((z) => z.getBoundingClientRect());
          if (d < 0) y.before(x); else y.after(x);
          range();
          e.textContent = `« ${x.querySelector('span').textContent} » passe en ${[...ol.children].indexOf(x) + 1}.`;
          const b = x.querySelectorAll('button')[d < 0 ? 0 : 1];
          (b.disabled ? x.querySelectorAll('button')[d < 0 ? 1 : 0] : b).focus({ preventScroll: true });
          if (calme) return;
          [x, y].forEach((z, k) => { const r = z.getBoundingClientRect(), dy = a[k].top - r.top, dx = a[k].left - r.left; z.style.zIndex = k ? 0 : 2; z.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${k ? -10 : 12}px, ${dy / 2}px) rotate(${k ? -2 : 3}deg)` }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }).onfinish = () => { z.style.zIndex = ''; }; });
        };
        ol.addEventListener('click', (v) => { const b = v.target.closest('button'); if (b) passe(b.closest('li'), b.previousElementSibling ? 1 : -1); });
        root.querySelector('form').addEventListener('submit', (v) => { v.preventDefault(); const t = i.value.trim(); if (!t) { i.focus(); return; } const x = modele.cloneNode(true); x.querySelector('span').textContent = t; x.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-label', `${n ? 'Descendre' : 'Monter'} : ${t}`)); ol.append(x); range(); ol.scrollTop = 1e4; i.value = ''; e.textContent = 'Étape posée à la fin.'; });
        range();
        e.textContent = 'Quatre étapes.';
      },
    },
    {
      id: 'doute', name: 'Seulement le doute', idea: 'La fiche est déjà remplie : on ne te montre que les trois points incertains, l’un après l’autre, à leur place.',
      html: fix(`<h2>Guide d’accueil</h2><p class="t">Pour <span data-i="0"></span>. Ouvre les accès, prépare 2 portables et les badges. Prévois <span data-i="1"></span> d’accueil, présente l’équipe en <span data-i="2"></span> sans te presser, puis fais signer la charte.</p><div class="z"><p role="status"></p><div class="r"></div></div>`),
      css: `${T}
.fix { padding: 24px 0 0; }
h2 { padding: 0 20px 12px; font-size: 28px; line-height: 1.06; letter-spacing: -.02em; }
.t { flex: 1; padding: 0 20px; font-size: 21px; line-height: 1.6; color: var(--muted); transition: color 300ms; }
.t span { padding: 2px 6px; border-radius: 5px; color: var(--ink); font-weight: 700; transition: background-color 240ms; }
.t span:not(.ok, .vu) { box-shadow: inset 0 -2px 0 var(--muted); }
.t .vu { background: oklch(from var(--warn) .85 .14 h); color: oklch(from var(--warn) .2 .04 h); animation: saute 360ms cubic-bezier(.3, 1.6, .5, 1); display: inline-block; line-height: 1.2; }
.fini .t { color: var(--ink); }
.z { min-height: 190px; padding: 18px 20px; background: var(--ink); color: var(--surface); }
.z p { font-size: 20px; font-weight: 700; line-height: 1.2; margin-bottom: 12px; }
.r { display: flex; flex-wrap: wrap; gap: 8px; }
.r button { min-height: 52px; padding: 0 18px; border: 2px solid currentColor; border-radius: var(--r); font-size: 18px; font-weight: 700; animation: monte 260ms calc(var(--i) * 60ms) var(--ease) both; }
.r button:focus-visible { outline-color: var(--surface); }
@keyframes saute { from { transform: scale(1.12); } }
@keyframes monte { from { transform: translateY(24px); opacity: 0; } }`,
      js(root) {
        const q = [['Pour combien ? La page disait deux choses.', ['4 personnes', '6 personnes']], ['Combien de temps d’accueil ?', ['4 h', '3 h', '2 h']], ['Le temps était mal écrit.', ['15 min', '45 min', '1 h']]];
        const f = root.querySelector('.fix'), s = [...root.querySelectorAll('.t span')], p = root.querySelector('.z p'), r = root.querySelector('.r'), doc = root.ownerDocument;
        let n = 0;
        const pose = (vise) => {
          s.forEach((x, i) => { x.className = i < n ? 'ok' : i === n ? 'vu' : ''; if (i >= n) x.textContent = q[i][1][0]; });
          f.classList.toggle('fini', n === 3);
          p.textContent = n < 3 ? q[n][0] : 'Tout est clair. La fiche est prête.';
          r.replaceChildren(...(n < 3 ? q[n][1] : ['Enregistrer', 'Revoir']).map((t, i) => {
            const b = doc.createElement('button');
            b.textContent = t;
            b.style.setProperty('--i', i);
            b.addEventListener('click', () => { if (n < 3) { s[n].textContent = t; n++; pose(true); } else if (i) { n = 0; pose(true); } else p.textContent = 'Enregistrée.'; });
            return b;
          }));
          if (vise) r.firstElementChild.focus({ preventScroll: true });
        };
        pose();
      },
    },
    {
      id: 'dans-etape', name: 'Accroché au geste', idea: 'Chaque élément s’accroche à l’étape où il sert. On prend en haut, on pose en bas, et la liste se fait seule.',
      html: fix(`<h2>Où va quoi ?</h2><div class="r" role="group" aria-label="Éléments à placer"></div><div class="l">${['Avant l’arrivée', 'Le premier matin', 'La première semaine', 'Au bout d’un mois'].map((t, i) => `<section><button class="s"><i>${i + 1}</i>${t}</button><div></div></section>`).join('')}</div><p class="e" role="status">Choisis un élément, puis son étape.</p>`),
      css: `${T}
.fix { padding: 20px 20px 12px; }
h2 { font-size: 28px; letter-spacing: -.02em; }
.r { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 7px; min-height: 102px; margin: 12px 0 14px; }
.x { padding: 0 13px; border: 1.5px solid var(--ink); border-radius: 22px; font-weight: 600; background: var(--surface); }
.x[aria-pressed=true] { background: var(--ink); color: var(--surface); translate: 0 5px; box-shadow: 0 -5px 0 var(--accent); }
.l { flex: 1; position: relative; }
.l::before { content: ""; position: absolute; left: 15px; top: 20px; bottom: 90px; width: 3px; background: var(--ink); }
section { position: relative; min-height: 88px; }
.s { display: flex; align-items: center; gap: 12px; width: 100%; font-size: 18px; font-weight: 700; }
i { display: grid; place-items: center; width: 33px; height: 33px; border-radius: 50%; background: var(--ink); color: var(--surface); font-style: normal; font-size: 16px; transition: scale 260ms cubic-bezier(.3, 1.7, .5, 1), background-color 160ms; }
.prend i { background: var(--accent); color: var(--accent-ink); scale: 1.18; }
section div { display: flex; flex-wrap: wrap; gap: 6px; padding-left: 45px; }
section .x { min-height: 44px; border-color: transparent; background: color-mix(in srgb, var(--accent) 22%, var(--surface)); padding: 0 11px; }
.e { min-height: 1.4em; font-weight: 600; }`,
      js(root) {
        const f = root.querySelector('.fix'), r = root.querySelector('.r'), e = root.querySelector('.e'), se = [...root.querySelectorAll('section')];
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let pris = null;
        const prend = (x) => { pris?.setAttribute('aria-pressed', false); pris = x; x?.setAttribute('aria-pressed', true); f.classList.toggle('prend', !!x); };
        const va = (x, ou) => { const a = x.getBoundingClientRect(); ou.append(x); if (calme) return; const b = x.getBoundingClientRect(); x.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3, 1.2, .4, 1)' }); };
        const pose = (n, main) => { if (!pris) { e.textContent = 'Choisis d’abord un élément.'; return; } const x = pris; prend(null); x.removeAttribute('aria-pressed'); va(x, se[n].lastElementChild); const k = r.children.length; e.textContent = k ? `Encore ${k} à placer.` : 'Tout a sa place.'; if (main) (r.firstElementChild || x).focus({ preventScroll: true }); };
        ['Badges', 'Portables', 'Casques', 'Cahiers', 'Câbles'].forEach((t) => { const x = root.ownerDocument.createElement('button'); x.className = 'x'; x.textContent = t; x.setAttribute('aria-pressed', false); x.addEventListener('click', () => { if (x.parentElement !== r) { va(x, r); x.setAttribute('aria-pressed', false); e.textContent = `${t} est à replacer.`; return; } prend(pris === x ? null : x); }); r.append(x); });
        se.forEach((s, n) => s.querySelector('.s').addEventListener('click', () => pose(n, true)));
        prend(r.firstElementChild);
        pose(0);
      },
    },
  ],
};

const studio = {
  id: 'studio', name: 'Studio', size: 'm', trigger: 'fais avancer une fiche, accepte un changement',
  spec: 'Quatre onglets : Fiches, Collections, Changements, Commentaires. Tableau des fiches avec statut, changements à accepter ou refuser.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Quatre onglets, des vues en pastilles et un tableau.',
      html: tel(`<div class="p"><h2>Studio</h2><div class="o" role="group" aria-label="Rubriques">${['Fiches', 'Collections', 'Changements', 'Avis'].map((t, i) => `<button aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="v" role="group" aria-label="Vue">${['Toutes', 'Brouillons', 'Publiées'].map((t, i) => `<button aria-pressed="${!i}">${t}</button>`).join('')}</div><table><thead><tr><th>Titre</th><th>Statut</th><th>Date</th></tr></thead><tbody>${[['Guide d’accueil', 'Publiée', '12 déc.'], ['Revue de projet', 'Brouillon', '14 déc.'], ['Synthèse annuelle', 'Publiée', '18 déc.'], ['Charte d’équipe', 'Brouillon', '20 déc.']].map((l) => `<tr>${l.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="e" role="status"></p></div>`),
      css: `${T}
.p { padding: 20px 16px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
.o { display: flex; margin: 10px 0 14px; border-bottom: 1px solid var(--line); }
.o button { flex: auto; font-size: 14px; }
.o [aria-pressed=true] { font-weight: 700; box-shadow: inset 0 -3px 0 var(--accent); }
.v { display: flex; gap: 6px; }
.v button { padding: 0 12px; border: 1px solid var(--muted); border-radius: 22px; }
.v [aria-pressed=true] { background: var(--ink); border-color: var(--ink); color: var(--surface); }
table { width: 100%; margin-top: 14px; border-collapse: collapse; }
th { text-align: left; font-size: 14px; color: var(--muted); font-weight: 500; }
td, th { padding: 12px 6px 12px 0; border-bottom: 1px solid var(--line); }
.e { padding-top: 12px; }`,
      js(root) {
        const e = root.querySelector('.e'), tr = [...root.querySelectorAll('tbody tr')], ta = root.querySelector('table'), v = root.querySelector('.v');
        const un = (g, f) => { const b = [...root.querySelectorAll(`${g} button`)]; b.forEach((x, i) => x.addEventListener('click', () => { b.forEach((y) => y.setAttribute('aria-pressed', y === x)); f(i); })); };
        un('.o', (i) => { ta.hidden = !!i; v.style.display = i ? 'none' : ''; e.textContent = ['', '3 collections.', '1 changement proposé.', '2 avis à lire.'][i]; });
        un('.v', (i) => tr.forEach((x) => { x.hidden = !!i && x.children[1].textContent !== ['', 'Brouillon', 'Publiée'][i]; }));
      },
    },
    {
      id: 'metro', name: 'Ligne de métro', idea: 'Chaque fiche roule de station en station jusqu’à la publication. On voit d’un coup laquelle est restée à quai.',
      html: fix(`<h2>En route</h2><div class="st" aria-hidden="true"><span>Brouillon</span><span>Relue</span><span>En ligne</span></div><div class="l">${[['Revue de projet', 0], ['Charte d’équipe', 0], ['Synthèse annuelle', 1], ['Guide d’accueil', 2]].map(([t, n]) => `<button data-t="${t}" data-n="${n}" style="--n:${n}"><b>${t}</b><span class="v"><i></i><i></i><i></i><em></em></span></button>`).join('')}</div><p class="e" role="status">Touche une fiche pour la faire avancer.</p>`),
      css: `${T}
.fix { padding: 24px 20px 18px; }
h2 { font-size: 34px; letter-spacing: -.03em; }
.st { display: flex; justify-content: space-between; margin: 14px 0 4px; font-size: 14px; }
.l { flex: 1; }
.l button { display: block; width: 100%; padding: 14px 0 16px; border-top: 1px solid var(--line); }
.l b { font-size: 18px; }
.v { position: relative; display: flex; justify-content: space-between; align-items: center; height: 34px; margin-top: 6px; }
.v::before { content: ""; position: absolute; left: 10px; right: 10px; height: 6px; background: linear-gradient(var(--accent) 0 0) 0 / calc(var(--n) * 50%) 100% no-repeat, var(--line); transition: background-size 380ms cubic-bezier(.5, 0, .2, 1); }
i { position: relative; width: 20px; height: 20px; border: 4px solid var(--ink); border-radius: 50%; background: var(--surface); }
em { position: absolute; left: 0; width: 46px; height: 28px; margin-left: -13px; border-radius: 9px 14px 14px 9px; background: var(--accent); border: 3px solid var(--surface); left: calc(10px + (100% - 20px) * var(--n) / 2 - 10px); transition: left 380ms cubic-bezier(.5, 0, .2, 1); }
em::before { content: ""; position: absolute; right: 6px; top: 6px; width: 9px; height: 9px; border-radius: 2px 4px 4px 2px; background: var(--accent-ink); }
[data-n="2"] em { margin-left: -13px; }
.e { min-height: 2.7em; padding-top: 12px; border-top: 1px solid var(--line); font-weight: 600; }`,
      js(root) {
        const e = root.querySelector('.e'), dit = ['redevient un brouillon', 'est relue', 'est en ligne'];
        root.querySelectorAll('.l button').forEach((b) => {
          const pose = () => { b.style.setProperty('--n', b.dataset.n); b.setAttribute('aria-label', `${b.dataset.t} : ${['brouillon', 'relue', 'en ligne'][b.dataset.n]}. Avancer`); };
          b.addEventListener('click', () => { b.dataset.n = (+b.dataset.n + 1) % 3; pose(); e.textContent = `${b.dataset.t} ${dit[b.dataset.n]}.`; });
          pose();
        });
      },
    },
    {
      id: 'chiffres', name: 'Quatre chiffres', idea: 'Quatre cases, quatre nombres énormes. Celle qu’on touche prend l’écran et le nombre se range dans un coin.',
      html: fix([['Fiches', ['Guide, en ligne', 'Bilan, en ligne', 'Revue, brouillon', 'Charte, brouillon']], ['Collections', ['Au quotidien', 'Pour les nouveaux', 'Sans réunion']], ['Changement', ['Léa : une page au lieu de deux']], ['Avis', ['Karim : parfait avec une annexe', 'Jeanne : j’ai doublé les exemples']]].map(([t, l], i) => `<section class="c${i}"><button class="t" aria-expanded="false"><b>${l.length}</b><span>${t}</span></button><ul inert>${l.map((x) => `<li>${x}</li>`).join('')}</ul></section>`).join('')),
      css: `${T}
.fix { display: block; }
section { position: absolute; inset: 0 50% 50% 0; overflow: hidden; transition: inset 420ms cubic-bezier(.5, 0, .1, 1); }
.c1 { inset: 0 0 50% 50%; }
.c2 { inset: 50% 50% 0 0; }
.c3 { inset: 50% 0 0 50%; }
.c0 { background: var(--accent); color: var(--accent-ink); }
.c1 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 46%, var(--surface)); }
.c2 { background: var(--ink); color: var(--surface); }
.c3 { background: color-mix(in srgb, var(--accent) 22%, var(--surface)); }
section[data-on] { inset: 0; z-index: 2; }
section[data-ap] { z-index: 1; }
.t { display: flex; flex-direction: column; justify-content: space-between; width: 100%; height: 310px; padding: 16px; transition: height 420ms cubic-bezier(.5, 0, .1, 1); }
.t:focus-visible { outline: 3px solid currentColor; outline-offset: -9px; }
.t b { font-size: 170px; line-height: .86; letter-spacing: -.06em; transform-origin: 0 0; transition: scale 420ms cubic-bezier(.5, 0, .1, 1), margin 420ms cubic-bezier(.5, 0, .1, 1); }
.t span { font-size: 22px; font-weight: 700; }
[data-on] .t { height: 150px; }
[data-on] .t b { scale: .42; margin-bottom: -90px; }
ul { padding: 0 16px; opacity: 0; transition: opacity 120ms; }
[data-on] ul { opacity: 1; transition: opacity 240ms 260ms; }
li { padding: 16px 0; border-top: 1.5px solid currentColor; font-size: 18px; line-height: 1.25; }`,
      js(root) {
        const s = [...root.querySelectorAll('section')];
        s.forEach((x) => {
          const t = x.querySelector('.t');
          t.addEventListener('click', () => {
            const v = x.toggleAttribute('data-on');
            t.setAttribute('aria-expanded', v);
            x.querySelector('ul').inert = !v;
            s.forEach((y) => { y.toggleAttribute('data-ap', y === x); if (y !== x) y.inert = v; });
          });
        });
      },
    },
    {
      id: 'etagere', name: 'Rayon de livres', idea: 'Tes collections sont des livres sur une étagère. On en tire un, il se tourne et montre ce qu’il contient.',
      html: fix(`<h2>Tes collections</h2><div class="r">${[['Au quotidien', 12, 'guide'], ['Pour les nouveaux', 8, 'budget'], ['Sans réunion', 6, 'charte'], ['Le trimestre', 9, 'revue'], ['Événements', 5, 'bilan']].map(([t, n, d], i) => `<button class="k k${i}" aria-pressed="false" data-n="${n}"><span>${t}</span><i>${plat(d)}</i></button>`).join('')}</div><div class="e" role="status"><b>Tire un livre</b><p>40 fiches rangées en cinq livres.</p></div>`),
      css: `${T}
.fix { padding: 24px 0 18px; }
h2 { padding: 0 20px; font-size: 30px; letter-spacing: -.02em; }
.r { display: flex; align-items: flex-end; gap: 4px; height: 370px; margin: 14px 16px 0; border-bottom: 8px solid var(--ink); perspective: 900px; }
.k { position: relative; flex: 0 1 58px; border-radius: 4px 4px 0 0; overflow: hidden; transition: flex-basis 460ms cubic-bezier(.4, 0, .1, 1), translate 300ms cubic-bezier(.3, 1.5, .5, 1); }
.k:hover { translate: 0 -8px; }
.k0 { height: 320px; background: var(--accent); color: var(--accent-ink); }
.k1 { height: 280px; background: oklch(from var(--warn) .82 .12 h); color: oklch(from var(--warn) .2 .04 h); }
.k2 { height: 344px; background: var(--ink); color: var(--surface); }
.k3 { height: 300px; background: color-mix(in srgb, var(--accent) 30%, var(--surface)); }
.k4 { height: 330px; background: color-mix(in srgb, var(--alert) 26%, var(--surface)); }
.k span { position: absolute; left: 0; bottom: 14px; width: 54px; writing-mode: vertical-rl; rotate: 180deg; line-height: 54px; font-size: 19px; font-weight: 700; white-space: nowrap; }
.k i { position: absolute; left: 45px; top: 20px; width: 72px; opacity: 0; transform: rotate(-90deg); transition: transform 560ms cubic-bezier(.3, 1.2, .5, 1), opacity 160ms; }
.r:has([aria-pressed=true]) .k { flex-basis: 48px; }
.r:has([aria-pressed=true]) .k[aria-pressed=true] { flex: 0 0 110px; }
.r:has([aria-pressed=true]) .k[aria-pressed=false] span { width: 100%; line-height: 44px; font-size: 16px; }
.k[aria-pressed=true] i { opacity: 1; transform: none; }
.k:focus-visible { outline-offset: -5px; outline-color: currentColor; }
.e { padding: 18px 20px 0; font-size: 16px; }
.e b { font-size: 24px; letter-spacing: -.01em; }`,
      js(root) {
        const k = [...root.querySelectorAll('.k')], [t, p] = root.querySelector('.e').children;
        const dedans = ['Guide, accès, matériel et neuf autres.', 'Budget, notes, agenda et cinq autres.', 'Charte, synthèse, lexique et trois autres.', 'Revue, objectifs, risques et six autres.', 'Bilan, salon et trois autres.'];
        k.forEach((x, i) => x.addEventListener('click', () => { const v = x.getAttribute('aria-pressed') !== 'true'; k.forEach((y) => y.setAttribute('aria-pressed', y === x && v)); t.textContent = v ? `${x.querySelector('span').textContent}, ${x.dataset.n} fiches` : 'Tire un livre'; p.textContent = v ? dedans[i] : '40 fiches rangées en cinq livres.'; }));
      },
    },
    {
      id: 'volet', name: 'Avant sous après', idea: 'Un changement proposé se compare en tirant un volet sur la fiche. On juge sur la page, pas sur une liste de champs.',
      html: fix(`<div class="h"><p>Léa propose</p><h2>Trois changements</h2></div><div class="z">${[['a', '4 personnes', '4 h d’accueil', '2 pages', '15 min'], ['n', '6 personnes', '6 h d’accueil', '2 pages', '20 min']].map(([c, ...l]) => `<div class="${c}"${c === 'a' ? ' aria-hidden="true"' : ''}><b>${c === 'a' ? 'Aujourd’hui' : 'Avec Léa'}</b><h3>Guide d’accueil</h3>${l.map((x) => `<p>${x}</p>`).join('')}</div>`).join('')}<i></i><input type="range" min="0" max="100" value="50" aria-label="Tirer le volet entre aujourd’hui et la proposition"></div><p class="e" role="status">Tire le trait pour comparer.</p><div class="b"><button>Refuser</button><button class="go">Accepter</button></div>`),
      css: `${T}
.fix { --x: 50%; padding: 22px 0 16px; }
.h { padding: 0 20px 14px; }
h2 { font-size: 30px; line-height: 1.05; letter-spacing: -.02em; }
.z { position: relative; flex: 1; overflow: hidden; border-block: 2px solid var(--ink); }
.z > div { position: absolute; inset: 0; padding: 18px 20px; font-size: 18px; line-height: 1.2; }
.z b { display: block; font-size: 15px; }
.z .n { text-align: right; }
.z h3 { max-width: 150px; margin: 12px 0 10px; font-size: 21px; line-height: 1.08; letter-spacing: -.02em; }
.n h3 { margin-left: auto; }
.z p { padding: 11px 0; border-top: 1.5px solid currentColor; }
.a { background: var(--surface); }
.n { background: var(--accent); color: var(--accent-ink); clip-path: inset(0 0 0 var(--x)); }
.pose .n { transition: clip-path 420ms cubic-bezier(.5, 0, .1, 1); }
.z i { position: absolute; top: 0; bottom: 0; left: var(--x); width: 4px; margin-left: -2px; background: var(--ink); pointer-events: none; }
.pose .z i { opacity: 0; transition: left 420ms cubic-bezier(.5, 0, .1, 1), opacity 120ms 300ms; }
.z i::after { content: "↔"; position: absolute; left: 50%; bottom: 14px; translate: -50% 0; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--ink); color: var(--surface); font-style: normal; font-size: 20px; }
.z:has(:focus-visible) i::after { outline: 3px solid var(--accent); outline-offset: 2px; }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
.e { padding: 12px 20px; font-weight: 600; }
.b { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 20px; }
.b button { min-height: 50px; text-align: center; font-weight: 600; border: 1.5px solid var(--ink); border-radius: var(--r); }
.b .go { border-color: var(--accent); }`,
      js(root) {
        const f = root.querySelector('.fix'), i = root.querySelector('input'), e = root.querySelector('.e');
        i.addEventListener('input', () => { f.classList.remove('pose'); f.style.setProperty('--x', `${i.value}%`); });
        root.querySelectorAll('.b button').forEach((b, n) => b.addEventListener('click', () => { f.classList.add('pose'); i.value = n ? 0 : 100; f.style.setProperty('--x', `${i.value}%`); e.textContent = n ? 'Accepté. La fiche est à jour.' : 'Refusé. Rien ne change.'; }));
      },
    },
    {
      id: 'une', name: 'Ta vitrine', idea: 'On compose la page que les gens verront : une fiche en grand, deux petites. Toucher une petite la passe à la une.',
      html: fix(`<div class="h"><h2>Chez Camille</h2><button class="go">Publier</button></div><div class="g">${[['guide', 'Guide d’accueil'], ['revue', 'Revue de projet'], ['synthese', 'Synthèse du soir']].map(([d, t], i) => `<button class="k p${i}" data-p="${i}"><i>${plat(d)}</i><b>${t}</b></button>`).join('')}</div><p class="m">En réserve</p><div class="re">${[['suivi', 'Suivi client'], ['notes', 'Notes de réunion'], ['bilan', 'Bilan trimestriel']].map(([d, t]) => `<button data-t="${t}" aria-label="Mettre en vitrine : ${t}">${plat(d)}<small>${t}</small></button>`).join('')}</div><p class="e" role="status">Touche une petite pour la mettre à la une.</p>`),
      css: `${T}
.fix { padding: 16px 16px 14px; }
.h { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
h2 { font-size: 26px; letter-spacing: -.02em; }
.g { position: relative; height: 340px; }
.k { position: absolute; padding: 12px; overflow: hidden; border-radius: 12px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); }
.k:nth-child(2) { background: color-mix(in srgb, var(--ok) 26%, var(--surface)); }
.k:nth-child(3) { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
.k { transition: inset 380ms cubic-bezier(.4, 0, .1, 1); }
.p0 { inset: 0 0 134px; z-index: 1; }
.p1 { inset: 234px calc(50% + 4px) 0 0; }
.p2 { inset: 234px 0 0 calc(50% + 4px); }
.k i { position: absolute; right: -14px; top: -14px; width: 84px; transition: width 380ms cubic-bezier(.4, 0, .1, 1), rotate 380ms; }
.p0 i { width: 172px; rotate: 40deg; }
.k b { position: absolute; left: 12px; right: 12px; bottom: 10px; font-size: 16px; line-height: 1.1; transition: font-size 380ms cubic-bezier(.4, 0, .1, 1); }
.p0 b { font-size: 30px; letter-spacing: -.025em; }
.m { margin: 12px 0 4px; }
.re { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.re button { display: grid; justify-items: center; align-content: start; gap: 2px; text-align: center; border-radius: var(--r); }
.re .d { width: 40px; height: 40px; }
.re small { font-size: 14px; line-height: 1.15; }
.re button:active { scale: .9; }
.e { margin-top: auto; font-weight: 600; }`,
      js(root) {
        const k = [...root.querySelectorAll('.k')], e = root.querySelector('.e'), go = root.querySelector('.go');
        const met = (x, p) => { x.className = `k p${p}`; x.dataset.p = p; };
        const nom = (x) => x.querySelector('b').textContent;
        k.forEach((x) => x.addEventListener('click', () => { const p = +x.dataset.p; if (!p) { e.textContent = 'Elle est déjà à la une.'; return; } met(k.find((y) => y.dataset.p === '0'), p); met(x, 0); e.textContent = `À la une : ${nom(x)}.`; go.textContent = 'Publier'; }));
        root.querySelectorAll('.re button').forEach((r) => r.addEventListener('click', () => {
          const x = k.find((y) => y.dataset.p === '2'), a = x.querySelector('.d'), b = r.querySelector('.d'), t = nom(x);
          r.prepend(a);
          x.querySelector('i').append(b);
          x.querySelector('b').textContent = r.dataset.t;
          e.textContent = `${r.dataset.t} remplace ${t}.`;
          r.dataset.t = t;
          r.querySelector('small').textContent = t;
          r.setAttribute('aria-label', `Mettre en vitrine : ${t}`);
          go.textContent = 'Publier';
        }));
        go.addEventListener('click', () => { go.textContent = 'En ligne'; e.textContent = 'Ta vitrine est à jour.'; });
      },
    },
    {
      id: 'classement', name: 'Tableau qui se trie', idea: 'Un vrai tableau dense, sans décor. Toucher un titre de colonne reclasse les lignes, et on les voit changer de place.',
      html: fix(`<h2>8 fiches</h2><table><thead><tr>${['Titre', 'Vues', 'Avis'].map((t, i) => `<th aria-sort="${i === 1 ? 'descending' : 'none'}"><button>${t}</button></th>`).join('')}</tr></thead><tbody>${[['Bilan', 412, 9], ['Guide', 388, 24], ['Revue', 290, 3], ['Charte', 154, 11], ['Retour', 96, 6], ['Budget', 71, 2], ['Suivi', 40, 0], ['Synthèse', 12, 1]].map(([t, v, a]) => `<tr style="--v:${v / 412}"><td><b>${t}</b></td><td>${v}</td><td>${a}</td></tr>`).join('')}</tbody></table><p class="e" role="status">Classé par vues.</p>`),
      css: `${T}
.fix { padding: 24px 20px 14px; }
h2 { font-size: 34px; letter-spacing: -.03em; margin-bottom: 8px; }
table { width: 100%; border-collapse: collapse; font-size: 17px; font-variant-numeric: tabular-nums; }
th { padding: 0; border-bottom: 2px solid var(--ink); text-align: left; font-weight: 400; }
th button { min-width: 48px; }
th button::after { content: "↓"; display: inline-block; margin-left: 5px; opacity: 0; transition: rotate 240ms var(--ease), opacity 140ms; }
th:not([aria-sort=none]) button { font-weight: 700; }
th:not([aria-sort=none]) button::after { opacity: 1; }
th[aria-sort=ascending] button::after { rotate: 180deg; }
:is(th, td):not(:first-child) { width: 74px; text-align: right; }
:is(th, td):not(:first-child) button { width: 100%; text-align: right; }
tbody tr { position: relative; background: var(--surface); }
td { height: 50px; padding: 0; border-bottom: 1px solid var(--line); }
td:first-child { background: linear-gradient(var(--accent) 0 0) 0 100% / calc(var(--v) * 100%) 4px no-repeat; }
.e { margin-top: auto; font-weight: 600; }`,
      js(root) {
        const th = [...root.querySelectorAll('th')], tb = root.querySelector('tbody'), e = root.querySelector('.e');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        th.forEach((h, c) => h.querySelector('button').addEventListener('click', () => {
          const s = h.getAttribute('aria-sort'), mont = s === 'none' ? !c : s === 'descending';
          th.forEach((x) => x.setAttribute('aria-sort', x === h ? (mont ? 'ascending' : 'descending') : 'none'));
          const tr = [...tb.rows], de = new Map(tr.map((r) => [r, r.getBoundingClientRect().top]));
          const val = (r) => r.cells[c].textContent;
          tr.sort((a, b) => (c ? val(a) - val(b) : val(a).localeCompare(val(b), 'fr')) * (mont ? 1 : -1));
          tb.append(...tr);
          if (!calme) tr.forEach((r, i) => { const dy = de.get(r) - r.getBoundingClientRect().top; r.style.zIndex = dy > 0 ? 1 : 0; if (dy) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 340, delay: i * 10, fill: 'backwards', easing: 'cubic-bezier(.4, 0, .1, 1)' }); });
          e.textContent = `Classé par ${['titre', 'vues', 'avis'][c]}, ${c ? (mont ? 'du plus petit au plus grand' : 'du plus grand au plus petit') : (mont ? 'de A à Z' : 'de Z à A')}.`;
        }));
      },
    },
    {
      id: 'planning', name: 'Semaine de sorties', idea: 'On décide quand chaque fiche paraît. On prend un brouillon, on le pose sur un jour, il s’y colle.',
      html: fix(`<h2>Qu’est-ce qui sort quand ?</h2><div class="j">${['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map((j) => `<button class="c" data-j="${j}"><span>${j}</span></button>`).join('')}</div><h3>Prêtes à sortir</h3><div class="r"></div><p class="e" role="status"></p>`),
      css: `${T}
.fix { padding: 22px 20px 14px; }
h2 { font-size: 28px; line-height: 1.06; letter-spacing: -.02em; }
.j { flex: 1; display: grid; grid-template-rows: repeat(7, 1fr); margin: 14px 0 12px; border-top: 1.5px solid var(--ink); }
.c { display: flex; align-items: center; gap: 12px; width: 100%; border-bottom: 1px solid var(--line); }
.c span { width: 34px; font-weight: 600; }
.c:hover { background: var(--sunken); }
.pris .c:not(:has(.f)) { background: repeating-linear-gradient(-45deg, transparent 0 9px, color-mix(in srgb, var(--accent) 16%, transparent) 9px 18px); }
.f { display: inline-grid; place-items: center; height: 40px; padding: 0 16px; border-radius: 6px; background: var(--accent); color: var(--accent-ink); font-weight: 700; }
h3 { font-size: 15px; }
.r { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 8px; min-height: 104px; padding-top: 8px; }
.r button { padding: 0 14px; border: 2px dashed var(--ink); border-radius: 6px; font-weight: 700; transition: rotate 200ms cubic-bezier(.3, 1.8, .5, 1), scale 200ms; }
.pris .c > span:first-child { padding: 4px 0; background: var(--surface); }
.r [aria-pressed=true] { border-style: solid; background: var(--ink); color: var(--surface); rotate: -3deg; scale: 1.06; }
.e { min-height: 1.4em; margin-top: 8px; font-weight: 600; }`,
      js(root) {
        const f = root.querySelector('.fix'), c = [...root.querySelectorAll('.c')], r = root.querySelector('.r'), e = root.querySelector('.e'), doc = root.ownerDocument;
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const jour = {};
        const libre = ['Revue de projet', 'Retour', 'Charte'];
        let pris = null;
        const colle = (x) => { if (!calme) x.animate([{ transform: 'translateY(30px) rotate(-7deg) scale(1.15)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3, 1.5, .5, 1)' }); };
        const peint = (neuf) => {
          f.classList.toggle('pris', !!pris);
          c.forEach((x) => { const t = jour[x.dataset.j]; x.querySelector('.f')?.remove(); if (t) { const s = doc.createElement('span'); s.className = 'f'; s.style.width = 'auto'; s.textContent = t; x.append(s); if (neuf === x) colle(s); } x.setAttribute('aria-label', `${x.dataset.j} : ${t || 'rien'}`); });
          r.replaceChildren(...libre.map((t) => { const b = doc.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', t === pris); b.addEventListener('click', () => { pris = pris === t ? null : t; e.textContent = pris ? `${t} : touche un jour.` : 'Prends une fiche.'; peint(); [...r.children].find((y) => y.textContent === t)?.focus({ preventScroll: true }); }); return b; }));
        };
        c.forEach((x) => x.addEventListener('click', () => {
          const j = x.dataset.j, la = jour[j];
          if (pris) { if (la) libre.push(la); jour[j] = pris; libre.splice(libre.indexOf(pris), 1); e.textContent = `${pris} sort ${j}.`; pris = null; peint(x); return; }
          if (la) { delete jour[j]; libre.push(la); e.textContent = `${la} retourne en réserve.`; peint(); } else e.textContent = 'Prends d’abord une fiche en bas.';
        }));
        jour.mar = 'Guide';
        jour.ven = 'Bilan';
        e.textContent = 'Prends une fiche, puis un jour.';
        peint();
      },
    },
  ],
};

export default { id: 'ecrans', label: 'Autres pages', items: [partage, nouvelle, editeur, alertes, profil, studio] };
