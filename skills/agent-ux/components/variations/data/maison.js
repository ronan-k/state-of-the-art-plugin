// The pages about what is at home and when it is eaten, laid out differently. Same frame and drawings as dispositions.js.
// Today is Wednesday 9 December. Seasons below are the French ones.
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
  colle: '<path class="dh" d="M15 17h18l-2 27H17z"/><path class="da" d="M18 10h12v7H18z"/><path class="de" d="M21 3h6v7h-6z"/><path class="dw" d="M18 24h12v11H18z"/>',
  craies: '<path class="dw" d="M11 6h6v18h-6zM31 8h6v16h-6z"/><path class="dj" d="M21 3h6v21h-6z"/><path class="dg" d="M6 20h36v24H6z"/><path class="de" d="M6 20h36v4H6z"/><path class="dw" d="M13 30h22v8H13z"/>',
  marqueur: '<path class="da" d="M9 18h11v27H9zM28 18h11v27H28z"/><path class="de" d="M10 6h9v12h-9zM29 6h9v12h-9z"/><path class="dw" d="M9 27h11v7H9zM28 27h11v7H28z"/>',
  cahier: '<path class="da" d="M11 4h29v40H11z"/><path class="dw" d="M18 12h16v9H18z"/><path class="de" d="M6 8h9v3H6zM6 16h9v3H6zM6 24h9v3H6zM6 32h9v3H6zM6 39h9v3H6z"/>',
  stylo: '<g transform="rotate(45 24 24)"><path class="dw" d="M20 8h8v28h-8z"/><path class="da" d="M20 3h8v13h-8z"/><path class="de" d="M20 36h8l-4 10zM28 5h4v17h-4z"/></g>',
  rame: '<path class="dw" d="M5 15l25-7 14 12-26 8z"/><path class="dk" d="M5 15v17l13 13V28z"/><path class="dh" d="M18 28l26-8v17l-26 8z"/><path class="de" d="M25 26l8-3v17l-8 3z"/>',
  encre: '<path class="de" d="M8 12h32v26H8z"/><path class="dg" d="M14 5h20v7H14zM16 38h16v6H16z"/><path class="dw" d="M13 18h22v14H13z"/><path class="da" d="M24 20q6 7 0 10-6-3 0-10z"/>',
  trombone: '<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M32 14v20a8 8 0 0 1-16 0V11a6 6 0 0 1 12 0v22a3 3 0 0 1-6 0V15"/>',
  crayon: '<path class="dg" d="M8 32L32 8l8 8-24 24z"/><path class="dh" d="M8 32l8 8-11 3z"/><path class="de" d="M32 8l3-3q2-2 4 0l4 4q2 2 0 4l-3 3z"/>',
};
const PLAT_F = { guide: 'doc', bilan: 'graphe', charte: 'dossier', budget: 'note', notes: 'bulle', revue: 'agenda', suivi: 'coche', synthese: 'doc' };
const plat = (id) => `<svg class="d" viewBox="0 0 48 48" aria-hidden="true">${FORMES[PLAT_F[id]]}</svg>`;
const PROD_F = { colle: 'colle', craie: 'craies', marqueurs: 'marqueur', cahiers: 'cahier', stylos: 'stylo', papier: 'rame', cartouche: 'encre', classeur: 'dossier', trombones: 'trombone', ruban: 'rouleau' };
const prod = (id) => `<svg class="d" viewBox="0 0 48 48" aria-hidden="true">${FORMES[PROD_F[id]]}</svg>`;

const C = `${T}
[hidden] { display: none !important; }`;
const JOURS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const LONGS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const TACHES = { p: ['notes', 'Notes de réunion'], s: ['charte', 'Charte d’équipe'], o: ['budget', 'Point budget'], g: ['bilan', 'Bilan trimestriel'], c: ['guide', 'Guide d’accueil'], f: ['suivi', 'Suivi client'], t: ['revue', 'Revue de projet'] };
// Three weeks of slots, one letter per day; '-' is a day with nothing planned.
const DATES = [[30, 1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11, 12, 13], [14, 15, 16, 17, 18, 19, 20]];
const SEM = ['psog-cf', 'sco-g-t', 'f-p---c'].map((w, s) => [...w].map((x, i) => ({ j: JOURS[i], l: LONGS[i], n: DATES[s][i], id: TACHES[x]?.[0], t: TACHES[x]?.[1] || '', midi: s === 1 ? ['Suite', 'Synthèse du mois', '', '', 'Suite', '', ''][i] : '' })));
const NOMS = ['Avant', 'Cette semaine', 'Après'];
// Subscription to an outside calendar: nothing yet, address ready, asking before removal.
const abo = (offre, creer) => `<div class="ab" data-etat="0"><div data-k="0"><p>${offre}</p><button data-va="1">${creer}</button></div><div data-k="1" hidden><code>atelier.fr/a/7k2m94</code><button data-copie>Copier</button><button data-va="2">Retirer</button></div><div data-k="2" hidden><p>Retirer l’adresse ? Ton agenda ne recevra plus tes créneaux.</p><button data-va="0">Oui, retirer</button><button data-va="1">Garder</button></div><p class="sr" role="status"></p></div>`;

const calendrier = {
  id: 'calendrier', name: 'Calendrier', size: 'm', trigger: 'change de semaine, puis crée et retire l’adresse d’agenda',
  spec: '« Avant / Cette semaine / Après », sept jours avec les créneaux validés, « Rien de prévu ». Abonnement à un agenda externe : créer une adresse, la copier, la retirer avec confirmation.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Trois boutons pour la semaine, sept jours, puis le bloc d’abonnement.',
      html: tel(`<div class="p"><h2>Calendrier</h2><div class="sg" role="group" aria-label="Semaine">${NOMS.map((t, i) => `<button aria-pressed="${i === 1}">${t}</button>`).join('')}</div>${SEM.map((w, s) => `<ol${s === 1 ? '' : ' hidden'}>${w.map((d) => `<li><b>${d.j} ${d.n}</b><span>${[d.midi, d.t].filter(Boolean).join(' · ') || '<i>Rien de prévu</i>'}</span></li>`).join('')}</ol>`).join('')}<h3>Dans ton agenda</h3>${abo('Tes créneaux s’affichent dans l’agenda de ton téléphone.', 'Créer une adresse')}</div>`),
      css: `${C}
.p { padding: 18px 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
.sg { display: grid; grid-template-columns: 1fr 1.4fr 1fr; margin: 12px 0 6px; border: 1px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.sg button { text-align: center; }
.sg button:focus-visible { outline-offset: -4px; }
.sg [aria-pressed=true] { background: var(--ink); color: var(--surface); }
li { display: grid; grid-template-columns: 74px 1fr; padding: 8px 0; border-bottom: 1px solid var(--line); }
li i { font-style: normal; color: var(--muted); }
h3 { margin: 14px 0 6px; font-size: 17px; }
.ab { padding: 12px 14px; border: 1px solid var(--line); border-radius: var(--r); }
.ab code { display: block; padding: 10px; background: var(--sunken); font-size: 14px; }
.ab button { margin: 10px 8px 0 0; padding: 0 14px; border: 1px solid var(--ink); border-radius: var(--r); }`,
      js(root) {
        const s = [...root.querySelectorAll('.sg button')], o = [...root.querySelectorAll('ol')];
        s.forEach((b, i) => b.addEventListener('click', () => { s.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); o.forEach((x, k) => { x.hidden = k !== i; }); }));
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
      },
    },
    {
      id: 'fil', name: 'Un seul fil', idea: 'Plus de bouton de semaine : tout se suit et on fait défiler. Un bouton ramène toujours à aujourd’hui.',
      html: fix(`<div class="h"><h2>Décembre</h2><button class="re" hidden>Aujourd’hui</button></div><div class="l" tabindex="0" aria-label="Trois semaines de créneaux">${SEM.map((w, s) => `<section><h3>${['La semaine dernière', 'Cette semaine', 'La semaine prochaine'][s]}</h3><ol>${w.map((d, i) => `<li class="${s < 1 || (s === 1 && i < 2) ? 'pa' : ''}${s === 1 && i === 2 ? 'au' : ''}${d.t ? '' : ' ri'}"${s === 1 && i === 2 ? ' aria-current="date"' : ''}><b>${d.n}</b><span><small>${d.l}${s === 1 && i === 2 ? ', ce soir' : ''}</small>${d.t || 'Rien de prévu'}</span></li>`).join('')}</ol></section>`).join('')}</div>${abo('Tes créneaux dans ton agenda', 'Créer l’adresse')}`),
      css: `${C}
.h { display: flex; justify-content: space-between; align-items: center; min-height: 52px; padding: 0 20px; }
h2 { font-size: 28px; letter-spacing: -.02em; }
.re { padding: 0 14px; border-radius: 22px; background: var(--ink); color: var(--surface); font-weight: 600; animation: re 220ms var(--ease); }
.re::before { content: "↓ "; }
.re.haut::before { content: "↑ "; }
.l { position: relative; flex: 1; min-height: 0; overflow: auto; scrollbar-width: none; }
.l:focus-visible { outline-offset: -3px; }
h3 { position: sticky; top: 0; z-index: 1; padding: 7px 20px; background: var(--sunken); font-size: 14px; }
li { display: grid; grid-template-columns: 50px 1fr; align-items: center; min-height: 62px; padding: 0 20px; font-size: 17px; font-weight: 600; }
li + li { border-top: 1px solid var(--line); }
li b { font-size: 26px; font-variant-numeric: tabular-nums; letter-spacing: -.03em; }
li small { display: block; font-size: 14px; font-weight: 400; }
.pa, .ri { color: var(--muted); font-weight: 400; }
.ri { min-height: 44px; font-size: 15px; }
.ri b { font-size: 18px; font-weight: 500; }
.au { min-height: 106px; background: var(--accent); color: var(--accent-ink); font-size: 25px; line-height: 1.08; letter-spacing: -.02em; }
.au b { font-size: 40px; }
.au { grid-template-columns: 66px 1fr; }
.au small { margin-bottom: 4px; letter-spacing: 0; }
.ab { padding: 2px 20px; border-top: 1.5px solid var(--ink); }
.ab > div { display: flex; align-items: center; gap: 14px; min-height: 48px; }
.ab p, .ab code { flex: 1; font-size: 14px; }
.ab code { overflow-wrap: anywhere; }
.ab button { min-width: 44px; font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
@keyframes re { from { opacity: 0; transform: translateY(8px); } }`,
      js(root) {
        const l = root.querySelector('.l'), au = root.querySelector('.au'), re = root.querySelector('.re');
        const cible = () => au.previousElementSibling.offsetTop - root.querySelector('h3').offsetHeight;
        const voit = () => { const d = l.scrollTop - cible(); re.hidden = Math.abs(d) < 170; re.classList.toggle('haut', d > 0); };
        l.scrollTop = cible();
        l.addEventListener('scroll', voit);
        re.addEventListener('click', () => { l.scrollTo({ top: cible(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); l.focus({ preventScroll: true }); });
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
      },
    },
    {
      id: 'mur', name: 'Calendrier du mur', idea: 'Le mois entier avec les tâches dessinées. On voit les répétitions et les blancs sans lire un mot.',
      html: fix(`<h2>Décembre</h2><div class="g"><div class="d7" aria-hidden="true">${[...'LMMJVSD'].map((x) => `<span>${x}</span>`).join('')}</div>${[...SEM, ...[21, 28].map((n) => LONGS.map((l, i) => ({ l, n: n + i > 31 ? n + i - 31 : n + i, t: '' })))].map((w, s) => `<div class="w${s === 1 ? ' ici' : ''}">${w.map((d, i) => { const hors = (!s && !i) || (s === 4 && i > 3); return `<button${hors ? ' class="ho"' : ''} aria-pressed="${s === 1 && i === 2}" aria-label="${d.l} ${d.n}${hors ? (s ? ' janvier' : ' novembre') : ''}, ${d.t || 'rien de prévu'}" data-l="${d.l} ${d.n}" data-t="${d.t}"><i>${d.n}</i>${d.id ? plat(d.id) : ''}</button>`; }).join('')}</div>`).join('')}</div><div class="de"><div class="im"></div><p aria-live="polite"><small></small><b></b></p></div>${abo('Aussi dans ton agenda ?', 'Créer l’adresse')}`),
      css: `${C}
.fix { padding: 14px 4px 8px; }
h2 { padding: 0 12px 8px; font-size: 32px; letter-spacing: -.03em; }
.d7, .w { display: grid; grid-template-columns: repeat(7, 1fr); }
.d7 { font-size: 13px; text-align: center; padding-bottom: 4px; }
.w { border-top: 1px solid var(--ink); }
.ici { background: color-mix(in srgb, var(--accent) 14%, var(--surface)); }
.w button { position: relative; display: grid; grid-template-rows: 19px 1fr; justify-items: center; height: 59px; padding: 2px 0 0; }
.w i { font-style: normal; font-size: 13px; font-variant-numeric: tabular-nums; }
.w .d { width: 33px; transition: transform 260ms cubic-bezier(.3, 1.6, .5, 1); }
.w button:hover .d { transform: scale(1.12); }
.w .ho { color: var(--muted); }
.w [aria-pressed=true] { background: var(--ink); color: var(--surface); }
.w [aria-pressed=true] .d { transform: scale(1.18) translateY(1px); }
.w button:focus-visible { z-index: 1; outline-offset: -2px; }
.de { flex: 1; display: flex; align-items: center; gap: 14px; padding: 0 14px; border-top: 1px solid var(--ink); }
.im { width: 72px; flex: none; }
.im:empty { height: 72px; border: 2px dashed var(--muted); border-radius: 50%; }
.im .d { animation: pose 320ms cubic-bezier(.3, 1.5, .5, 1); }
.de small, .de b { display: block; }
.de small { font-size: 15px; }
.de b { font-size: 21px; line-height: 1.12; letter-spacing: -.015em; }
.ab { padding: 4px 14px 0; border-top: 1px solid var(--line); }
.ab > div { display: flex; align-items: center; gap: 14px; min-height: 48px; }
.ab p, .ab code { flex: 1; font-size: 14px; line-height: 1.25; }
.ab code { overflow-wrap: anywhere; }
.ab button { font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; min-width: 44px; }
@keyframes pose { from { transform: translateY(-26px) rotate(-50deg); opacity: 0; } }`,
      js(root) {
        const b = [...root.querySelectorAll('.w button')], im = root.querySelector('.im'), sm = root.querySelector('.de small'), t = root.querySelector('.de b');
        const va = (x) => {
          b.forEach((y) => { y.setAttribute('aria-pressed', y === x); y.tabIndex = y === x ? 0 : -1; });
          const d = x.querySelector('.d');
          im.replaceChildren(...(d ? [d.cloneNode(true)] : []));
          sm.textContent = x.dataset.l + (x.classList.contains('ho') ? (b.indexOf(x) ? ' janvier' : ' novembre') : '');
          t.textContent = x.dataset.t || 'Rien de prévu';
        };
        b.forEach((x, i) => {
          x.addEventListener('click', () => va(x));
          x.addEventListener('keydown', (e) => { const n = b[i + ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key] || 0)]; if (n && n !== x) { e.preventDefault(); va(n); n.focus({ preventScroll: true }); } });
        });
        va(b[9]);
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
      },
    },
    {
      id: 'trous', name: 'Les soirs libres', idea: 'Ce qui est réglé se fait tout petit, ce qui manque prend la place. On touche un vide, il se remplit et se referme.',
      html: fix(`<div class="h"><h2 aria-live="polite"></h2></div>${SEM.map((w, s) => `<ol${s === 1 ? '' : ' hidden'}>${w.map((d) => `<li${d.t ? '' : ' class="v"'}>${d.t ? '<p>' : '<button aria-expanded="false">'}<b>${d.l}</b><span>${d.t || 'Rien de prévu'}</span>${d.t ? '</p>' : `</button><div class="c">${[['revue', 'Revue'], ['synthese', 'Synthèse'], ['suivi', 'Suivi']].map(([k, t]) => `<button data-t="${{ revue: 'Revue de projet', synthese: 'Synthèse du mois', suivi: 'Suivi client' }[k]}" tabindex="-1">${plat(k)}${t}</button>`).join('')}</div>`}</li>`).join('')}</ol>`).join('')}<div class="n"><button>‹ <span></span></button><button><span></span> ›</button></div>${abo('', 'Envoyer dans mon agenda')}`),
      css: `${C}
.h { padding: 18px 20px 10px; }
h2 { font-size: 36px; line-height: 1; letter-spacing: -.035em; }
ol { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 0 12px; }
li { position: relative; flex: 0 0 34px; overflow: hidden; transition: flex-grow 380ms cubic-bezier(.4, 0, .1, 1), flex-basis 380ms cubic-bezier(.4, 0, .1, 1), background-color 200ms, color 1ms 80ms; }
li > button, li > p { display: flex; align-items: center; gap: 8px; width: 100%; height: 100%; padding: 0 8px; }
li > :is(button, p) b { width: 82px; font-weight: 500; font-size: 14px; }
li > :is(button, p) span { font-weight: 600; }
.v { flex: 1 1 60px; margin: 3px 0; border: 2px dashed var(--ink); border-radius: 14px; animation: gonfle 360ms cubic-bezier(.3, 1.15, .4, 1); }
.v > button { flex-direction: column; justify-content: center; align-items: flex-start; gap: 0; padding: 0 14px; }
.v > button b { width: auto; font-size: 27px; font-weight: 700; line-height: 1.05; letter-spacing: -.02em; }
.v > button span { font-weight: 400; }
.v > button:focus-visible { outline-offset: -5px; border-radius: 12px; }
.c { position: absolute; inset: 0; display: flex; color: var(--ink); background: color-mix(in srgb, var(--accent) 18%, var(--surface)); transform: translateX(101%); visibility: hidden; transition: transform 320ms cubic-bezier(.2, .9, .3, 1), visibility 320ms; }
.c button { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; min-height: 0; font-size: 14px; font-weight: 600; }
.c button:focus-visible { outline-offset: -5px; }
.c .d { width: min(56px, 60%); flex: 0 1 auto; min-height: 0; }
[aria-expanded=true] + .c { transform: none; visibility: visible; transition: transform 320ms cubic-bezier(.2, .9, .3, 1); }
.o { flex: 0 0 44px; margin: 0; border: 0; border-radius: 6px; background: var(--accent); color: var(--accent-ink); }
.n { display: flex; justify-content: space-between; padding: 6px 20px 0; font-weight: 600; }
.n button:disabled { visibility: hidden; }
.ab { padding: 4px 20px 12px; }
.ab > div { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; min-height: 48px; }
.ab p { flex-basis: 100%; font-size: 14px; }
.ab p:empty { display: none; }
.ab code { flex: 1; font-size: 14px; }
.ab button { min-width: 44px; font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
@keyframes gonfle { from { flex-grow: 0; flex-basis: 34px; } }`,
      js(root) {
        const o = [...root.querySelectorAll('ol')], h = root.querySelector('h2'), n = [...root.querySelectorAll('.n button')];
        const noms = ['Semaine d’avant', 'Cette semaine', 'Semaine d’après'];
        let s = 1;
        const compte = () => { const k = o[s].querySelectorAll('.v').length; h.textContent = k ? `${k} soir${k > 1 ? 's' : ''} libre${k > 1 ? 's' : ''}` : 'Tout est prévu'; };
        const peint = () => { o.forEach((x, i) => { x.hidden = i !== s; }); n.forEach((b, i) => { const v = noms[s + (i ? 1 : -1)]; b.disabled = !v; b.querySelector('span').textContent = v || ''; }); compte(); };
        n.forEach((b, i) => b.addEventListener('click', () => { s += i ? 1 : -1; peint(); }));
        root.querySelectorAll('.v').forEach((li) => {
          const b = li.firstElementChild, c = [...li.querySelectorAll('.c button')];
          const ouvre = (v) => { b.setAttribute('aria-expanded', v); c.forEach((x) => { x.tabIndex = v ? 0 : -1; }); };
          b.addEventListener('click', () => {
            if (li.classList.contains('o')) { li.className = 'v'; b.lastElementChild.textContent = 'Rien de prévu'; compte(); return; }
            root.querySelectorAll('[aria-expanded=true]').forEach((x) => x.setAttribute('aria-expanded', false));
            ouvre(true);
            c[0].focus({ preventScroll: true });
          });
          c.forEach((x) => x.addEventListener('click', () => { ouvre(false); li.className = 'o'; b.lastElementChild.textContent = x.dataset.t; b.focus({ preventScroll: true }); compte(); }));
          li.addEventListener('keydown', (e) => { if (e.key === 'Escape') { ouvre(false); b.focus({ preventScroll: true }); } });
        });
        peint();
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
      },
    },
    {
      id: 'journee', name: 'Avec ta journée', idea: 'Le créneau se voit au milieu de tes rendez-vous. On crée l’adresse et on regarde les tâches entrer dans l’agenda.',
      html: fix(`<div class="h"><button aria-label="Semaine d’avant">‹</button><h2 aria-live="polite"></h2><button aria-label="Semaine d’après">›</button></div><div class="j" role="group" aria-label="Jour">${[...'LMMJVSD'].map((x) => `<button>${x}<b></b></button>`).join('')}</div><div class="t"><ul class="hr" aria-hidden="true">${[12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map((x) => `<li>${x} h</li>`).join('')}</ul><div class="ev"></div></div>${abo('Tes créneaux ne sont pas encore dans ton agenda.', 'Les y mettre')}`),
      css: `${C}
.h { display: flex; align-items: center; padding: 8px 6px 0; }
.h h2 { flex: 1; text-align: center; font-size: 19px; }
.h button { width: 44px; font-size: 26px; text-align: center; }
.h button:disabled { opacity: .3; cursor: default; }
.j { display: grid; grid-template-columns: repeat(7, 1fr); padding: 0 4px 8px; border-bottom: 1.5px solid var(--ink); }
.j button { display: grid; justify-items: center; align-content: center; height: 56px; font-size: 13px; }
.j b { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; font-size: 17px; }
.j [aria-pressed=true] b { background: var(--ink); color: var(--surface); }
.t { position: relative; flex: 1; min-height: 0; margin-top: 10px; }
.hr li { height: 38px; padding-left: 14px; font-size: 13px; line-height: 1; color: var(--muted); }
.hr li::after { content: ""; position: absolute; left: 58px; right: 0; height: 1px; margin-top: 6px; background: var(--line); }
.ev { position: absolute; inset: 6px 14px 0 62px; }
.ev div { position: absolute; left: 0; right: 0; display: flex; flex-direction: column; justify-content: center; padding: 0 12px; border-radius: 5px; font-size: 14px; line-height: 1.2; }
.rv { background: var(--sunken); border: 1px solid var(--line); }
.re { border: 2px dashed var(--ink); background: var(--surface); font-weight: 600; left: 34px; transition: left 460ms calc(var(--i) * 110ms) cubic-bezier(.3, 1.4, .5, 1), background-color 200ms calc(var(--i) * 110ms + 160ms), color 1ms calc(var(--i) * 110ms + 240ms); }
.re b { font-size: 17px; line-height: 1.1; }
.dans .re { left: 0; border-style: solid; border-color: var(--accent); background: var(--accent); color: var(--accent-ink); }
.ab { padding: 10px 16px 12px; border-top: 1.5px solid var(--ink); }
.ab > div { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 10px; min-height: 52px; }
.ab p, .ab code { font-size: 14px; line-height: 1.25; }
.ab code { overflow-wrap: anywhere; }
.ab button { min-width: 44px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; }
.ab [data-k="0"] button { background: var(--ink); color: var(--surface); }
.ab [data-k="2"] p { grid-column: 1 / -1; }
.ab [data-k="2"] { grid-template-columns: 1fr 1fr; text-align: center; }`,
      js(root) {
        const noms = ['Semaine du 30 novembre', 'Semaine du 7 décembre', 'Semaine du 14 décembre'], n0 = [30, 7, 14];
        const soir = [['Notes de réunion', 'Charte d’équipe', 'Point budget', 'Bilan trimestriel', '', 'Guide d’accueil', 'Suivi client'], ['Charte d’équipe', 'Guide d’accueil', 'Point budget', '', 'Bilan trimestriel', '', 'Revue de projet'], ['Suivi client', '', 'Notes de réunion', '', '', '', 'Guide d’accueil']];
        const midi = ['Suite', 'Synthèse du mois', '', '', 'Suite', '', ''];
        const rdv = [[[14, 1, 'Dentiste']], [[17.5, 1, 'Café avec Karim']], [[14, 1.5, 'Judo de Jeanne'], [17, 1, 'Appel avec Sacha']], [[18, 2.5, 'Concert de Léa']], [[16, 1, 'Point d’équipe']], [[15, 3, 'Fête de fin d’année']], [[14, 2, 'Balade']]];
        const doc = root.ownerDocument, ev = root.querySelector('.ev'), h = root.querySelector('h2'), f = [...root.querySelectorAll('.h button')], j = [...root.querySelectorAll('.j button')], ab0 = root.querySelector('.ab');
        let s = 1, d = 2;
        const bloc = (c, de, du, t, q) => { const x = doc.createElement('div'); x.className = c; x.style.top = `${(de - 12) * 38}px`; x.style.height = `${du * 38 - 2}px`; const b = doc.createElement(c === 're' ? 'b' : 'span'); b.textContent = t; x.append(b, q || ''); return x; };
        const peint = (sens) => {
          h.textContent = noms[s];
          f[0].disabled = !s;
          f[1].disabled = s === 2;
          j.forEach((b, i) => { const n = n0[s] + i; b.lastElementChild.textContent = n > 30 && !s ? n - 30 : n; b.setAttribute('aria-pressed', i === d); });
          const rep = [s === 1 && midi[d] && [12.25, 1, midi[d], ''], [19.25, 1.6, soir[s][d] || 'Rien de prévu', soir[s][d] ? 'pour 4, à 19 h 15' : '']].filter(Boolean);
          const tard = rdv[d][0][0] === 18 ? [[20.6, 1, rep.at(-1)[2], '']] : rep.slice(-1);
          const tous = [...rep.slice(0, -1), ...tard].map((r, i) => { const x = bloc('re', ...r); x.style.setProperty('--i', i); if (r[2] === 'Rien de prévu') x.className = 'rv'; return x; });
          ev.replaceChildren(...rdv[d].map((r) => bloc('rv', ...r)), ...tous);
          // The day comes in from its side of the week; the hours stay put.
          if (sens && !matchMedia('(prefers-reduced-motion: reduce)').matches) ev.animate([{ transform: `translateX(${sens * 100}%)`, clipPath: sens > 0 ? 'inset(0 -60px 0 0)' : 'inset(0 -60px 0 100%)' }, { transform: 'none', clipPath: 'inset(0 -60px 0 0)' }], { duration: 300, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        };
        f.forEach((b, i) => b.addEventListener('click', () => { s += i ? 1 : -1; peint(i ? 1 : -1); }));
        j.forEach((b, i) => b.addEventListener('click', () => { const sens = Math.sign(i - d); d = i; peint(sens); }));
        peint();
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
        ab0.addEventListener('click', () => ev.classList.toggle('dans', ab0.dataset.etat !== '0'));
      },
    },
    {
      id: 'gare', name: 'Tableau de gare', idea: 'Un grand tableau d’affichage lisible depuis la table. On change de semaine et toutes les lettres tournent.',
      html: fix(`<div class="ta"><div class="ti"><h2>Créneaux</h2><span>mercredi 9</span></div><ol>${JOURS.map((x) => `<li><b>${x.slice(0, 3)}<small></small></b><span class="sr"></span><span class="ca" aria-hidden="true">${'<i></i>'.repeat(21)}</span></li>`).join('')}</ol></div><div class="q" role="group" aria-label="Semaine">${NOMS.map((t, i) => `<button aria-pressed="${i === 1}">${t}</button>`).join('')}</div>${abo('Suis ce tableau depuis ton agenda.', 'Créer l’adresse')}`),
      css: `${C}
.ta { padding: 14px 10px 12px; background: oklch(from var(--ink) .2 .008 h); color: oklch(from var(--ink) .96 .004 h); }
.ti { display: flex; justify-content: space-between; align-items: baseline; padding: 0 2px 10px; }
h2 { font-size: 26px; letter-spacing: -.01em; }
.ti span { font-size: 15px; }
li { display: grid; grid-template-columns: 38px 1fr; align-items: center; height: 53px; border-top: 1px solid oklch(from var(--ink) .4 .008 h); }
li b { font-size: 13px; line-height: 1.15; font-weight: 500; }
li small { display: block; font-size: 17px; font-weight: 700; }
.ca { display: grid; grid-template-columns: repeat(21, 1fr); gap: 1px; }
.ca i { display: grid; place-items: center; height: 29px; border-radius: 2px; background: linear-gradient(oklch(from var(--ink) .33 .008 h) 49%, oklch(from var(--ink) .14 .008 h) 49% 52%, oklch(from var(--ink) .29 .008 h) 52%); font: 700 14px/1 ui-monospace, monospace; }
.ca i.f { animation: bat 80ms steps(3) infinite; }
.ri i { color: oklch(from var(--warn) .85 .13 h); }
li[aria-current] b { color: oklch(from var(--warn) .85 .13 h); }
.q { display: grid; grid-template-columns: 1fr 1.4fr 1fr; gap: 6px; padding: 12px 10px 0; }
.q button { min-height: 52px; border: 1.5px solid var(--ink); border-radius: 4px; text-align: center; font-weight: 700; box-shadow: 0 4px 0 var(--ink); transition: transform 80ms, box-shadow 80ms; }
.q [aria-pressed=true], .q button:active { transform: translateY(4px); box-shadow: 0 0 0 var(--ink); }
.q [aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
.ab { margin-top: auto; padding: 0 14px 12px; }
.ab > div { display: flex; align-items: center; gap: 14px; min-height: 52px; }
.ab p, .ab code { flex: 1; font-size: 14px; line-height: 1.25; }
.ab code { overflow-wrap: anywhere; }
.ab button { min-width: 44px; font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
@keyframes bat { from { transform: scaleY(1); } to { transform: scaleY(.3); } }`,
      js(root) {
        const n0 = [30, 7, 14], sem = [['Notes de réunion', 'Charte d’équipe', 'Point budget', 'Bilan trimestriel', '', 'Guide d’accueil', 'Suivi client'], ['Charte d’équipe', 'Guide d’accueil', 'Point budget', '', 'Bilan trimestriel', '', 'Revue de projet'], ['Suivi client', '', 'Notes de réunion', '', '', '', 'Guide d’accueil']];
        const li = [...root.querySelectorAll('li')], q = [...root.querySelectorAll('.q button')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches, abc = 'AEIRSTLNOUCDPMÉ';
        let h = 0;
        const va = (s, vite) => {
          clearInterval(h);
          q.forEach((b, i) => b.setAttribute('aria-pressed', i === s));
          const but = li.map((l, r) => {
            const t = sem[s][r] || 'Rien de prévu', n = n0[s] + r;
            l.querySelector('small').textContent = !s && n > 30 ? n - 30 : n;
            l.querySelector('.sr').textContent = t;
            l.classList.toggle('ri', !sem[s][r]);
            if (s === 1 && r === 2) l.setAttribute('aria-current', 'date'); else l.removeAttribute('aria-current');
            return [...t.toUpperCase().padEnd(21)].map((c, k) => ({ i: l.querySelectorAll('i')[k], c, fin: vite ? 0 : 3 + r * 2 + (k >> 1) }));
          }).flat().filter((x) => x.i.textContent !== x.c);
          let t = 0;
          const pas = () => {
            but.forEach((x) => { if (t > x.fin) return; const bon = t === x.fin; x.i.textContent = bon ? x.c : abc[Math.floor(Math.random() * abc.length)]; x.i.classList.toggle('f', !bon); });
            if (++t > 30) clearInterval(h);
          };
          pas();
          if (!vite) h = setInterval(pas, 30);
        };
        q.forEach((b, i) => b.addEventListener('click', () => va(i, calme)));
        va(1, calme);
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
        return () => clearInterval(h);
      },
    },
    {
      id: 'presents', name: 'Qui est là', idea: 'Une colonne par personne. On retire le jeton de l’absent et le nombre de présents suit tout seul.',
      html: fix(`<div class="h"><h2><output></output> présents</h2><div class="s"><button aria-label="Semaine d’avant">‹</button><span aria-live="polite"></span><button aria-label="Semaine d’après">›</button></div></div><div class="n" aria-hidden="true"><span></span>${['Toi', 'Léa', 'Karim', 'Jeanne'].map((x) => `<b>${x}</b>`).join('')}</div>${SEM.map((w, s) => `<ol${s === 1 ? '' : ' hidden'}>${w.map((d, i) => `<li${s === 1 && i === 2 ? ' aria-current="date"' : ''}><p><small>${d.l} ${d.n}</small>${d.t ? `<b>${d.t}</b>` : '<span>Rien de prévu</span>'}</p>${['Toi', 'Léa', 'Karim', 'Jeanne'].map((x, k) => `<button aria-label="${x}, ${d.l.toLowerCase()} ${d.n}" aria-pressed="${!!d.t && !((i === 1 && k === 3) || (i === 4 && k === 2) || (i === 6 && !s && k === 1))}"${d.t ? '' : ' disabled'}><i></i></button>`).join('')}</li>`).join('')}</ol>`).join('')}${abo('Chacun peut suivre les créneaux dans son agenda.', 'Créer l’adresse')}`),
      css: `${C}
.h { display: flex; align-items: center; justify-content: space-between; padding: 12px 6px 4px 16px; }
h2 { font-size: 22px; letter-spacing: -.02em; white-space: nowrap; }
output { display: inline-block; font-variant-numeric: tabular-nums; }
.bouge { animation: saute 260ms cubic-bezier(.3, 1.6, .5, 1); }
.s { display: flex; align-items: center; font-size: 14px; white-space: nowrap; }
.s button { width: 44px; flex: none; font-size: 24px; text-align: center; }
.s button:disabled { opacity: .3; cursor: default; }
.n, li { display: grid; grid-template-columns: 1fr repeat(4, 46px); align-items: center; padding: 0 8px 0 16px; }
.n { padding-bottom: 4px; font-size: 13px; text-align: center; }
.n b { font-weight: 600; }
ol { flex: 1; display: grid; grid-auto-rows: 1fr; border-block: 1.5px solid var(--ink); }
li + li { border-top: 1px solid var(--line); }
li[aria-current] { background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
li p { font-size: 15px; line-height: 1.15; }
li small { display: block; font-size: 13px; }
li p span { color: var(--muted); }
li button { display: grid; place-items: center; height: 48px; }
li i { position: relative; width: 32px; height: 32px; border: 1.5px dashed var(--muted); border-radius: 50%; }
li i::before { content: ""; position: absolute; inset: -2.5px; border-radius: 50%; background: radial-gradient(var(--surface) 0 8px, var(--ink) 8.5px 9.5px, var(--accent) 10px); transform: scale(0) rotate(-90deg); transition: transform 300ms cubic-bezier(.3, 1.6, .5, 1); }
[aria-pressed=true] i { border-color: transparent; }
[aria-pressed=true] i::before { transform: none; }
.sert [aria-pressed=true] i::before { animation: sert 280ms calc(var(--c, 0) * 50ms) cubic-bezier(.3, 1.6, .5, 1) backwards; }
li :nth-child(3) { --c: 1; }
li :nth-child(4) { --c: 2; }
li :nth-child(5) { --c: 3; }
li button:disabled { cursor: default; visibility: hidden; }
.ab { padding: 6px 16px 10px; }
.ab > div { display: flex; align-items: center; gap: 14px; min-height: 48px; }
.ab p, .ab code { flex: 1; font-size: 14px; line-height: 1.25; }
.ab code { overflow-wrap: anywhere; }
.ab button { min-width: 44px; font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
@keyframes sert { from { transform: scale(0) rotate(-90deg); } }
@keyframes saute { 40% { transform: translateY(-7px); } }`,
      js(root) {
        const o = [...root.querySelectorAll('ol')], n = root.querySelector('output'), f = [...root.querySelectorAll('.s button')], nom = root.querySelector('.s span');
        let s = 1;
        const compte = () => { n.textContent = o[s].querySelectorAll('[aria-pressed=true]').length; n.classList.remove('bouge'); void n.offsetWidth; n.classList.add('bouge'); };
        const peint = () => { o.forEach((x, i) => { x.hidden = i !== s; }); nom.textContent = ['Avant', 'Cette semaine', 'Après'][s]; f[0].disabled = !s; f[1].disabled = s === 2; compte(); };
        f.forEach((b, i) => b.addEventListener('click', () => { o[s].classList.remove('sert'); s += i ? 1 : -1; o[s].classList.add('sert'); peint(); }));
        root.querySelectorAll('li button').forEach((b) => b.addEventListener('click', () => { o[s].classList.remove('sert'); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); compte(); }));
        peint();
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
      },
    },
    {
      id: 'depliant', name: 'Dépliant', idea: 'Une feuille pliée en trois. On ouvre le pli voulu, les deux autres restent en vue, et l’adresse se détache en bas.',
      html: fix(`<div class="z">${SEM.map((w, s) => `<section${s === 1 ? ' class="ou"' : ''}><button class="pl" aria-expanded="${s === 1}"><span>${NOMS[s]}</span></button><div class="in"><h2>${['30 nov. au 6', '7 au 13', '14 au 20'][s]}</h2><ol>${w.map((d, i) => `<li${s === 1 && i === 2 ? ' aria-current="date"' : ''}><small>${d.l}</small>${d.t ? `<b>${d.t}</b>` : '<span>Rien de prévu</span>'}</li>`).join('')}</ol></div></section>`).join('')}</div>${abo('Garde la semaine dans ton agenda.', 'Détacher l’adresse')}`),
      css: `${C}
.fix { padding: 22px 12px 14px; background: var(--sunken); }
.z { container-type: inline-size; flex: 1; min-height: 0; display: flex; filter: drop-shadow(0 2px 0 color-mix(in srgb, var(--ink) 30%, transparent)); }
section { position: relative; flex: 0 0 46px; overflow: hidden; background: var(--surface); transition: flex-basis 380ms cubic-bezier(.5, 0, .1, 1), transform 380ms cubic-bezier(.5, 0, .1, 1), background-color 380ms; }
section:not(.ou) { background: color-mix(in srgb, var(--ink) 11%, var(--surface)); transform: skewY(7deg); }
section:not(.ou):nth-child(2n), section:nth-child(3):not(.ou) { transform: skewY(-7deg); }
.ou + section:not(.ou) { background: color-mix(in srgb, var(--ink) 18%, var(--surface)); }
.ou { flex-basis: calc(100% - 92px); }
.pl { position: absolute; inset: 0; z-index: 1; display: grid; place-items: center; width: 100%; }
.pl span { writing-mode: vertical-rl; rotate: 180deg; font-size: 20px; font-weight: 700; white-space: nowrap; transition: opacity 160ms 200ms; }
.pl:focus-visible { outline-offset: -5px; }
.ou .pl { visibility: hidden; }
.ou .pl span { opacity: 0; transition: none; }
.in { display: flex; flex-direction: column; width: calc(100cqw - 92px); height: 100%; padding: 16px; visibility: hidden; transition: visibility 0s 200ms; }
.ou .in { visibility: visible; transition: none; }
h2 { font-size: 26px; letter-spacing: -.02em; }
ol { flex: 1; display: grid; grid-auto-rows: 1fr; margin-top: 8px; }
li { display: grid; align-content: center; border-top: 1px solid var(--line); line-height: 1.2; }
li small { font-size: 14px; }
li b { font-size: 16px; }
li span { color: var(--muted); }
li[aria-current] { margin: 0 -16px; padding: 0 16px; background: var(--accent); color: var(--accent-ink); }
.ab { position: relative; height: 104px; margin-top: 22px; border-top: 3px dotted var(--muted); }
.ab > div { display: flex; flex-wrap: wrap; align-items: center; align-content: center; gap: 2px 18px; height: 100px; padding: 0 14px; background: var(--surface); }
.ab > div p, .ab code { flex: 1 0 100%; font-size: 15px; }
.ab button { font-weight: 700; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.ab [data-k="1"], .ab [data-k="2"] { transform: translateY(6px) rotate(-1.5deg); }
.ab [data-k="1"] { animation: tire 420ms cubic-bezier(.3, 1.5, .5, 1); }
@keyframes tire { from { transform: none; } 45% { transform: translateY(16px) rotate(4deg); } }`,
      js(root) {
        const s = [...root.querySelectorAll('section')];
        s.forEach((x) => x.firstElementChild.addEventListener('click', () => {
          s.forEach((y) => { y.classList.toggle('ou', y === x); y.firstElementChild.setAttribute('aria-expanded', y === x); });
          const h = x.querySelector('h2');
          h.tabIndex = -1;
          setTimeout(() => h.focus({ preventScroll: true }), 80); // it is still hidden at this instant when motion is reduced
        }));
        const ab = root.querySelector('.ab'), etat = ab.querySelector('[role=status]');
        ab.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          if ('copie' in b.dataset) { navigator.clipboard?.writeText(ab.querySelector('code').textContent).catch(() => {}); b.textContent = 'Copiée'; etat.textContent = 'Adresse copiée.'; return; }
          const k = b.dataset.va;
          ab.dataset.etat = k;
          ab.querySelectorAll('[data-k]').forEach((d) => { d.hidden = d.dataset.k !== k; });
          ab.querySelector('[data-copie]').textContent = 'Copier';
          etat.textContent = ['Adresse retirée.', 'Adresse prête.', 'Confirme pour retirer.'][k];
          ab.querySelector(`[data-k="${k}"] button`).focus({ preventScroll: true });
        });
      },
    },
  ],
};

// name, quantity, unit, days left, limit in words, drawing
const STOCK = [['Colle', 2, 'tubes', 1, 'demain', 'colle'], ['Craie', 1, 'boîte', 2, 'vendredi', 'craie'], ['Marqueurs', 4, '', 4, 'dimanche', 'marqueurs'], ['Cahiers', 6, '', 9, '18 décembre', 'cahiers'], ['Stylos', 2, '', 12, '21 décembre', 'stylos'], ['Papier', 200, 'feuilles', 24, '2 janvier', 'papier'], ['Cartouche', 1, 'pièce', 40, '18 janvier', 'cartouche'], ['Classeur', 5, 'pièces', 400, 'l’an prochain', 'classeur'], ['Trombones', 2, 'boîtes', 700, 'dans deux ans', 'trombones'], ['Ruban adhésif', 4, 'rouleaux', 500, 'l’an prochain', 'ruban']];
const q = (s) => `${s[1]}${s[2] ? ` ${s[2]}` : ''}`;

const inventaire = {
  id: 'inventaire', name: 'Inventaire', size: 'm', trigger: 'touche un article, retire-le, ajoutes-en un',
  spec: 'Liste avec quantité, date et « date proche » (barre à gauche), « Retirer », « Que faire avec ça ? » et ses résultats, formulaire d’ajout avec date et type de date.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'La liste avec ses dates, les idées de tâches, puis le formulaire.',
      html: tel(`<div class="p"><h2>Inventaire</h2><p class="m">Ce qu’il faut finir d’abord.</p><ul>${STOCK.slice(0, 3).map((s) => `<li${s[3] < 3 ? ' class="pr"' : ''}><p><b>${s[0]}</b>, ${q(s)}<small>${s[4]}${s[3] < 3 ? ' · date proche' : ''}</small></p><button aria-label="Retirer ${s[0]}">Retirer</button></li>`).join('')}</ul><button class="go">Que faire avec ça ?</button><div class="re" aria-live="polite"></div><h3>Ajouter</h3><form novalidate><div class="l3"><label>Nom<input name="n"></label><label>Quantité<input name="q" inputmode="decimal"></label><label>Unité<select name="u"><option value="">pièce</option><option>boîte</option><option>paquet</option></select></label></div><label>Date<input name="d" inputmode="numeric" placeholder="jj/mm/aaaa" value="14/12/2026"></label><fieldset><legend>Type de date</legend><label><input type="radio" name="t" checked>Limite</label><label><input type="radio" name="t">De préférence</label></fieldset><div class="bt"><button class="bo">Ajouter</button><button class="bo" type="button">Photo</button><button class="bo" type="button">Code</button></div><p role="status"></p></form></div>`),
      css: `${C}
.p { padding: 18px 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
.m { margin: 2px 0 6px; color: var(--muted); }
li { display: flex; align-items: center; justify-content: space-between; min-height: 46px; padding-left: 12px; border-bottom: 1px solid var(--line); border-left: 3px solid transparent; }
li small { display: block; font-size: 14px; color: var(--muted); }
.pr { border-left-color: var(--warn); }
.ha { animation: ha 1600ms; }
li button { text-decoration: underline; text-underline-offset: 4px; }
.go { width: 100%; margin-top: 10px; }
.re p { margin-top: 8px; padding: 12px; border: 1px solid var(--line); border-radius: var(--r); animation: pu 280ms calc(var(--i) * 70ms) var(--ease) both; }
.re b { display: block; }
h3 { margin: 12px 0 4px; font-size: 17px; }
form { display: grid; gap: 6px; }
.l3 { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 8px; }
.bt { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 8px; }
form label { display: grid; gap: 4px; font-size: 14px; }
input:not([type=radio]), select { width: 100%; min-height: 44px; padding: 0 10px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); font-size: 16px; }
fieldset { display: flex; flex-wrap: wrap; gap: 0 16px; } legend { font-size: 14px; } fieldset label { display: flex; align-items: center; gap: 8px; min-height: 44px; } fieldset input { width: 20px; height: 20px; accent-color: var(--accent); }
.bo { border: 1px solid var(--ink); border-radius: var(--r); text-align: center; }
@keyframes pu { from { opacity: 0; transform: translateY(10px); } }
@keyframes ha { 20% { background: color-mix(in srgb, var(--accent) 26%, transparent); } }`,
      js(root) {
        const ul = root.querySelector('ul'), f = root.querySelector('form'), re = root.querySelector('.re'), e = root.querySelector('[role=status]');
        ul.addEventListener('click', (v) => { const b = v.target.closest('button'); if (b) { e.textContent = `${b.closest('li').querySelector('b').textContent} : retiré.`; b.closest('li').remove(); } });
        root.querySelector('.go').addEventListener('click', () => { re.innerHTML = [['Bilan trimestriel', 'Utilise la colle. 55 min'], ['Point budget', 'Utilise la craie. 12 min']].map(([t, s], i) => `<p style="--i:${i}"><b>${t}</b>${s}</p>`).join(''); });
        root.querySelectorAll('[type=button]').forEach((b) => b.addEventListener('click', () => { e.textContent = 'La caméra s’ouvrirait ici.'; }));
        f.addEventListener('submit', (v) => {
          v.preventDefault();
          const n = f.n.value.trim();
          if (!n) { e.textContent = 'Il manque le nom.'; f.n.focus(); return; }
          const li = ul.ownerDocument.createElement('li');
          li.className = 'ha';
          li.innerHTML = '<p><b></b><span></span><small></small></p><button>Retirer</button>';
          li.querySelector('b').textContent = n;
          li.querySelector('span').textContent = `, ${f.q.value || 1} ${f.u.value}`;
          li.querySelector('small').textContent = f.d.value.split('/').slice(0, 2).join('/');
          li.querySelector('button').setAttribute('aria-label', `Retirer ${n}`);
          ul.append(li);
          li.scrollIntoView({ block: 'nearest' });
          e.textContent = `${n} : ajouté.`;
          f.n.value = '';
          f.q.value = '';
        });
      },
    },
    {
      id: 'porte', name: 'Porte ouverte', idea: 'On voit ses étagères comme elles sont. Ce qui presse est devant, à hauteur des yeux ; on prend ce qu’on veut utiliser.',
      html: fix(`<div class="fr"><div class="in">${[['À finir', [0, 1, 2]], ['En réserve', [3, 5, 4]], ['Armoire', [6, 7, 8, 9]]].map(([t, l], k) => `<section class="e${k}"><h3>${t}</h3><div>${l.map((i) => `<button aria-pressed="false" data-n="${STOCK[i][0]}" data-q="${q(STOCK[i])}" data-d="${STOCK[i][4]}">${prod(STOCK[i][5])}<span>${STOCK[i][0].replace('Ruban adhésif', 'Ruban')}</span></button>`).join('')}</div></section>`).join('')}</div><div class="po" aria-hidden="true"><i></i></div></div><div class="ba" aria-live="polite"><p class="t"></p><div class="b"><button class="x"></button><button class="go"></button></div><form hidden novalidate><input name="n" aria-label="Quoi" placeholder="Quoi ?"><input name="q" aria-label="Combien" placeholder="Combien"><button class="go">Poser</button></form></div>`),
      css: `${C}
.fr { position: relative; flex: 1; perspective: 900px; background: var(--ink); overflow: hidden; }
.in { position: absolute; inset: 8px 8px 0; display: grid; grid-template-rows: 1fr 1fr 1fr; background: color-mix(in srgb, var(--accent) 24%, var(--surface)); border-radius: 12px 12px 0 0; overflow: hidden; }
.po { position: absolute; inset: 0; background: var(--accent); transform-origin: 0 50%; transform: rotateY(-100deg); visibility: hidden; animation: ouvre 760ms 200ms cubic-bezier(.5, 0, .2, 1) backwards; }
.po i { position: absolute; right: 16px; top: 38%; width: 8px; height: 110px; border-radius: 4px; background: var(--accent-ink); }
section { position: relative; border-bottom: 5px solid var(--ink); }
.e2 { border: 0; background: var(--surface); }
h3 { position: absolute; left: 12px; top: 8px; font-size: 14px; }
.e0 h3 { color: var(--alert); }
section div { position: absolute; inset: 0 6px; display: flex; align-items: flex-end; justify-content: space-around; }
section button { flex: 1; display: grid; justify-items: center; min-width: 0; padding: 0 0 5px; font-size: 13px; text-align: center; transition: transform 240ms cubic-bezier(.3, 1.6, .5, 1), opacity 200ms; }
section .d { width: 80px; }
.e2 .d { width: 60px; }
section button span { margin-top: 3px; padding: 1px 6px; white-space: nowrap; }
[aria-pressed=true] { transform: translateY(-14px); }
[aria-pressed=true] span { background: var(--ink); color: var(--surface); border-radius: 3px; font-weight: 600; }
.part { transform: translateY(60px) scale(.4) !important; opacity: 0; }
.ba { height: 148px; padding: 14px 16px; border-top: 2px solid var(--ink); background: var(--surface); }
.t { min-height: 48px; font-size: 18px; line-height: 1.25; font-weight: 600; }
.b { display: grid; grid-template-columns: auto 1fr; gap: 8px; margin-top: 8px; }
.x { padding: 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; text-align: center; }
form { display: grid; grid-template-columns: 1fr 92px; gap: 8px; }
form .go { grid-column: 1 / -1; }
input { width: 100%; min-height: 48px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 16px; }
.vi { display: grid; place-items: center; width: 60px; height: 60px; border: 2px solid var(--ink); border-radius: 8px 8px 14px 14px; background: var(--surface); font-size: 26px; font-weight: 700; animation: pose 340ms cubic-bezier(.3, 1.5, .5, 1); }
@keyframes ouvre { from { transform: none; visibility: visible; } to { transform: rotateY(-100deg); visibility: visible; } }
@keyframes pose { from { transform: translateY(-50px); opacity: 0; } }`,
      js(root) {
        const t = root.querySelector('.t'), x = root.querySelector('.x'), go = root.querySelector('.b .go'), b = root.querySelector('.b'), f = root.querySelector('form'), inn = root.querySelector('.in');
        const pris = () => [...inn.querySelectorAll('[aria-pressed=true]')];
        const minus = (s) => s[0].toLowerCase() + s.slice(1);
        let parti = [];
        const dit = (m) => {
          const p = pris();
          f.hidden = true;
          b.hidden = t.hidden = false;
          t.textContent = m || (p.length === 1 ? `${p[0].dataset.n}, ${p[0].dataset.q}. À finir ${p[0].dataset.d}.` : p.length ? `${p.length} produits en main.` : 'La colle, c’est demain. Prends ce que tu veux finir.');
          x.textContent = p.length ? 'Retirer' : parti.length ? 'Remettre' : 'Ajouter';
          go.textContent = p.length ? 'Que faire avec ça ?' : 'Ce qui presse';
        };
        inn.addEventListener('click', (v) => { const s = v.target.closest('button'); if (!s) return; parti = []; s.setAttribute('aria-pressed', s.getAttribute('aria-pressed') !== 'true'); dit(); });
        go.addEventListener('click', () => {
          const p = pris().map((y) => y.dataset.n);
          parti = [];
          if (!p.length) { root.querySelectorAll('.e0 button:not([hidden])').forEach((y) => y.setAttribute('aria-pressed', true)); dit(); return; }
          const tache = p.includes('Marqueurs') ? 'Revue de projet' : p.includes('Cartouche') || p.includes('Papier') || p.includes('Colle') ? 'Bilan trimestriel' : p.includes('Craie') && p.includes('Cahiers') ? 'Point budget' : p.some((n) => /Classeur|Trombones|Ruban|Craie/.test(n)) ? 'Guide d’accueil' : p.includes('Stylos') ? 'Notes de réunion' : p.includes('Cahiers') ? 'Point budget' : `Un rangement, avec ${minus(p[0])}`;
          dit(`${tache}. Ça passe avec ce que tu as pris.`);
        });
        x.addEventListener('click', () => {
          const p = pris();
          if (p.length) {
            parti = p;
            p.forEach((y) => { y.setAttribute('aria-pressed', false); y.classList.add('part'); y.tabIndex = -1; });
            dit(p.length > 1 ? `${p.length} produits retirés.` : `${p[0].dataset.n}, c’est retiré.`);
          } else if (parti.length) { parti.forEach((y) => { y.classList.remove('part'); y.tabIndex = 0; }); parti = []; dit(); } else { b.hidden = t.hidden = true; f.hidden = false; f.n.focus({ preventScroll: true }); }
        });
        f.addEventListener('submit', (v) => {
          v.preventDefault();
          const n = f.n.value.trim();
          if (!n) { f.n.focus(); return; }
          const s = inn.querySelector('.e1 button').cloneNode();
          Object.assign(s.dataset, { n, q: f.q.value || '1', d: 'dans la semaine' });
          s.setAttribute('aria-pressed', false);
          s.innerHTML = '<i class="vi" style="font-style:normal"></i><span></span>';
          s.firstChild.textContent = n[0].toUpperCase();
          s.lastChild.textContent = n.slice(0, 11);
          const el = inn.querySelector('.e1 div');
          el.append(s);
          f.reset();
          dit(`${n}, c’est sur l’étagère.`);
        });
        dit();
      },
    },
    {
      id: 'jours', name: 'Jours restants', idea: 'Un chiffre et une barre par produit, le plus pressé en haut. On sait en une seconde quoi utiliser ce soir.',
      html: fix(`<div class="h"><h2>À finir</h2><button class="aj" aria-expanded="false">+ Ajouter</button></div><form hidden novalidate><input name="n" aria-label="Nom" placeholder="Nom"><label>Jours<input name="j" type="number" min="1" max="60" value="5" inputmode="numeric"></label><button class="go">OK</button></form><ul>${STOCK.slice(0, 7).map((s, i) => `<li class="${s[3] < 3 ? 'pr' : ''}" style="--l:${Math.round(100 * Math.sqrt(s[3] / 40))}%;--i:${i}"><button class="o" aria-expanded="false"><b>${s[3]}</b><span>${s[0]}<small>${q(s)}</small></span></button><div class="a"><div><button class="re">Retirer</button><button class="qf" data-t="${['Bilan trimestriel', 'Point budget', 'Revue de projet', 'Revue de projet', 'Notes de réunion', 'Bilan trimestriel', 'Bilan trimestriel'][i]}">Que faire avec ça ?</button></div></div></li>`).join('')}</ul><p class="e"><span role="status">Le chiffre, c’est le nombre de jours.</span><button hidden>Remettre</button></p>`),
      css: `${C}
.h { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px 8px; }
h2 { font-size: 30px; letter-spacing: -.025em; }
.aj { font-weight: 600; }
form { display: flex; gap: 8px; padding: 0 20px 10px; }
form label { display: flex; align-items: center; gap: 6px; font-size: 14px; }
input { width: 100%; min-width: 0; min-height: 46px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 16px; }
label input { width: 58px; }
ul { flex: 1; overflow: auto; scrollbar-width: none; border-top: 1.5px solid var(--ink); }
li { border-bottom: 1px solid var(--line); --c: color-mix(in srgb, var(--accent) 26%, var(--surface)); }
.pr { --c: var(--alert); }
.o { position: relative; display: grid; grid-template-columns: 62px 1fr; align-items: center; width: 100%; height: 62px; padding: 0 20px; }
.o:focus-visible { outline-offset: -4px; }
.o b { font-size: 34px; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.pr b { color: var(--alert); }
.o span { font-size: 17px; font-weight: 600; padding-bottom: 8px; }
.o small { font-size: 15px; font-weight: 400; margin-left: 8px; }
.o::after { content: ""; position: absolute; left: 82px; right: 20px; bottom: 11px; height: 7px; background: var(--c); clip-path: inset(0 calc(100% - var(--l)) 0 0); animation: tend 620ms calc(var(--i) * 45ms + 120ms) cubic-bezier(.2, .8, .2, 1) backwards; transition: clip-path 300ms; }
.a { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 240ms var(--ease), visibility 240ms; }
.a > div { display: flex; gap: 8px; min-height: 0; overflow: hidden; padding: 0 20px 0 82px; }
.a button { margin-bottom: 12px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); font-size: 14px; font-weight: 600; white-space: nowrap; }
.a button:focus-visible { outline-offset: -4px; }
.a .qf { background: var(--ink); color: var(--surface); }
[aria-expanded=true] + .a { grid-template-rows: 1fr; visibility: visible; }
.e { display: flex; justify-content: space-between; align-items: center; min-height: 58px; padding: 0 20px; border-top: 1.5px solid var(--ink); font-weight: 600; }
.e button { text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.part { overflow: hidden; pointer-events: none; }
.part .o::after { clip-path: inset(0 100% 0 0); animation: vide 160ms ease-in; }
@keyframes vide { from { clip-path: inset(0 calc(100% - var(--l)) 0 0); } }
@keyframes tend { from { clip-path: inset(0 100% 0 0); } }`,
      js(root) {
        const ul = root.querySelector('ul'), e = root.querySelector('[role=status]'), an = root.querySelector('.e button'), f = root.querySelector('form'), aj = root.querySelector('.aj');
        let ote = null;
        // A copy runs its bar down to nothing, then closes: the eye sees which line left.
        const part = (li) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null; const g = li.cloneNode(true), h = li.offsetHeight; g.className += ' part'; g.inert = true; g.setAttribute('aria-hidden', true); setTimeout(() => g.remove(), 340); g.animate([{ height: `${h}px` }, { height: '0px' }], { duration: 200, delay: 140, fill: 'both', easing: 'cubic-bezier(.4, 0, .2, 1)' }); return g; };
        const dit = (m, a = null) => { e.textContent = m; ote = a; an.hidden = !a; };
        const ouvre = (o) => ul.querySelectorAll('.o').forEach((x) => x.setAttribute('aria-expanded', x === o && o.getAttribute('aria-expanded') !== 'true'));
        ul.addEventListener('click', (v) => {
          const b = v.target.closest('button'), li = b?.closest('li');
          if (!b) return;
          const nom = li.querySelector('span').firstChild.data;
          if (b.matches('.o')) ouvre(b);
          if (b.matches('.qf')) dit(b.dataset.t === '' ? 'Pas d’idée pour l’instant.' : `${b.dataset.t}, avec ${nom.toLowerCase()}.`);
          if (b.matches('.re')) { const suite = li.nextElementSibling, g = part(li); ouvre(null); li.remove(); if (g) ul.insertBefore(g, suite); dit(`${nom}, c’est retiré.`, () => { g?.remove(); ul.insertBefore(li, suite); li.firstElementChild.focus({ preventScroll: true }); }); (suite || ul.lastElementChild)?.firstElementChild.focus({ preventScroll: true }); }
        });
        an.addEventListener('click', () => { ote(); dit('Remis à sa place.'); });
        aj.addEventListener('click', () => { f.hidden = !f.hidden; aj.setAttribute('aria-expanded', !f.hidden); if (!f.hidden) f.n.focus({ preventScroll: true }); });
        f.addEventListener('submit', (v) => {
          v.preventDefault();
          const n = f.n.value.trim(), j = Math.min(60, Math.max(1, Math.round(+f.j.value) || 1));
          if (!n) { dit('Il manque le nom.'); f.n.focus(); return; }
          const li = ul.ownerDocument.createElement('li');
          li.className = j < 3 ? 'pr' : '';
          li.style.cssText = `--l:${Math.min(100, Math.round(100 * Math.sqrt(j / 40)))}%;--i:0`;
          li.innerHTML = '<button class="o" aria-expanded="false"><b></b><span></span></button><div class="a"><div><button class="re">Retirer</button><button class="qf" data-t="">Que faire avec ça ?</button></div></div>';
          li.querySelector('b').textContent = j;
          li.querySelector('span').textContent = n;
          ul.insertBefore(li, [...ul.children].find((x) => +x.querySelector('b').textContent > j) || null);
          li.scrollIntoView({ block: 'nearest' });
          dit(`${n}, rangé à sa place.`);
          f.reset();
          f.hidden = true;
          aj.setAttribute('aria-expanded', false);
          aj.focus({ preventScroll: true });
        });
      },
    },
    {
      id: 'niveau', name: 'Ce qu’il en reste', idea: 'Chaque ligne est pleine comme la boîte. On la tire vers la gauche à mesure qu’on s’en sert, sans taper un chiffre.',
      html: fix(`<h2>Chez toi</h2><ul>${STOCK.filter((s) => ['Colle', 'Papier', 'Classeur', 'Cahiers', 'Ruban adhésif', 'Marqueurs', 'Cartouche'].includes(s[0])).map((s, i) => { const [m, p] = { Colle: [2, 1], Papier: [300, 10], Classeur: [10, 1], Cahiers: [6, 1], 'Ruban adhésif': [4, 1], Marqueurs: [4, 1], Cartouche: [2, 1] }[s[0]]; return `<li${s[3] < 3 ? ' class="pr"' : ''}><i style="--k:${s[1] / m}"></i><p><b>${s[0]}</b><small>${s[3] < 5 ? s[4] : ''}</small><output>${q(s)}</output></p><input type="range" min="0" max="${m}" step="${p}" value="${s[1]}" data-u="${s[2]}" aria-label="Il reste de ${s[0]}"></li>`; }).join('')}</ul><form novalidate><input name="n" aria-label="Ajouter un produit" placeholder="Ajouter une boîte pleine"><button aria-label="Ajouter">+</button></form><div class="b"><p role="status">Tire une ligne pour dire ce qu’il reste.</p><button class="go">Que faire avec ça ?</button></div>`),
      css: `${C}
h2 { padding: 14px 20px 10px; font-size: 30px; letter-spacing: -.025em; }
ul { flex: 1; min-height: 0; overflow: auto; scrollbar-width: none; }
li { position: relative; height: 53px; border-top: 1px solid var(--surface); background: var(--sunken); overflow: hidden; transition: height 260ms var(--ease); }
li i { position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 34%, var(--surface)); transform: scaleX(var(--k)); transform-origin: 0 50%; border-right: 5px solid var(--accent); }
.pr i { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 62%, var(--surface)); border-color: var(--warn); }
li p { position: absolute; inset: 0; display: flex; align-items: center; gap: 10px; padding: 0 20px; pointer-events: none; }
li b { font-size: 18px; transition: opacity 200ms; }
li small { flex: 1; font-size: 14px; }
output { padding: 3px 8px; border-radius: 4px; background: var(--surface); font-size: 17px; font-weight: 600; font-variant-numeric: tabular-nums; }
li input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
li:has(:focus-visible) { outline: 3px solid var(--ink); outline-offset: -3px; }
.vi b { text-decoration: line-through 2px; }
form { display: flex; margin: 0; border-block: 1.5px solid var(--ink); }
form input { flex: 1; min-width: 0; height: 52px; padding: 0 20px; border: 0; background: var(--surface); font-size: 17px; }
form input:focus-visible { outline-offset: -3px; }
form button { width: 60px; font-size: 28px; text-align: center; border-left: 1.5px solid var(--ink); }
.b { padding: 10px 20px 16px; }
.b p { min-height: 2.7em; font-weight: 600; }
.b .go { width: 100%; margin-top: 6px; }`,
      js(root) {
        const ul = root.querySelector('ul'), e = root.querySelector('[role=status]'), f = root.querySelector('form');
        const nom = (li) => li.querySelector('b').textContent;
        ul.addEventListener('input', (v) => {
          const r = v.target, li = r.closest('li'), n = +r.value;
          li.querySelector('i').style.setProperty('--k', n / r.max);
          li.querySelector('output').textContent = n ? `${String(Math.round(n * 10) / 10).replace('.', ',')} ${r.dataset.u}`.trim() : 'fini';
          li.classList.toggle('vi', !n);
          e.textContent = n ? 'Tire une ligne pour dire ce qu’il reste.' : `${nom(li)}, c’est fini. C’est noté dans tes achats.`;
        });
        root.querySelector('.go').addEventListener('click', () => {
          const a = [...ul.children].filter((li) => +li.querySelector('input').value).map(nom);
          const g = [['Bilan trimestriel', ['Cartouche', 'Colle', 'Papier']], ['Revue de projet', ['Marqueurs', 'Cahiers', 'Colle']], ['Archivage', ['Classeur', 'Ruban adhésif']]].find((x) => x[1].every((n) => a.includes(n)));
          e.textContent = g ? `${g[0]} : tu as ${g[1].join(', ').toLowerCase()}.` : 'Il manque trop de choses. Regarde tes achats.';
        });
        f.addEventListener('submit', (v) => {
          v.preventDefault();
          const n = f.n.value.trim();
          if (!n) { f.n.focus(); return; }
          const li = ul.firstElementChild.cloneNode(true), r = li.querySelector('input');
          li.className = '';
          li.querySelector('b').textContent = n;
          li.querySelector('small').textContent = '';
          Object.assign(r, { min: 0, max: 4, step: 1 });
          r.value = 4;
          r.dataset.u = 'unités';
          r.setAttribute('aria-label', `Il reste de ${n}`);
          li.querySelector('i').style.setProperty('--k', 1);
          li.querySelector('output').textContent = '4 unités';
          ul.prepend(li);
          ul.scrollTop = 0;
          li.animate([{ height: '0px' }, { height: '53px' }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 260, easing: 'ease-out' });
          f.reset();
          e.textContent = `${n}, une boîte pleine.`;
        });
      },
    },
    {
      id: 'tache', name: 'La tâche d’abord', idea: 'On feuillette les tâches possibles et on voit ce qu’elles prennent dans le stock. On lance, l’inventaire se met à jour seul.',
      html: fix(`<div class="s"><button aria-label="Tâche précédente">‹</button><div class="im">${['bilan', 'revue', 'budget', 'guide'].map((d) => `<div hidden>${plat(d)}</div>`).join('')}</div><button aria-label="Tâche suivante">›</button></div><h2 aria-live="polite"></h2><p class="m"></p><button class="go"></button><div class="st"><h3></h3><div class="j">${STOCK.map((s) => `<button data-n="${s[0]}" aria-label="${s[0]}, ${q(s)}, retirer">${s[0]}<small>${s[3] < 5 ? s[4] : q(s)}</small></button>`).join('')}<form novalidate><input aria-label="Ajouter un produit" placeholder="+ ajouter"></form></div></div>`),
      css: `${C}
.fix { padding: 12px 0 0; text-align: center; }
.s { display: grid; grid-template-columns: 52px 1fr 52px; align-items: center; }
.s button { height: 100px; font-size: 34px; text-align: center; }
.im { position: relative; width: 168px; height: 168px; margin: 0 auto; }
.im > div { animation: roule 420ms cubic-bezier(.2, .9, .3, 1.1); }
h2 { margin-top: 8px; font-size: 27px; line-height: 1.1; letter-spacing: -.025em; }
.m { min-height: 24px; }
.go { width: 210px; margin: 8px auto 14px; }
.st { flex: 1; min-height: 0; overflow: auto; scrollbar-width: none; padding: 12px 14px; background: var(--sunken); text-align: left; }
h3 { padding: 0 4px 8px; font-size: 15px; }
.st:has(.vole) { overflow: visible; }
.j { display: flex; flex-wrap: wrap; gap: 6px; }
.j button { position: relative; padding: 5px 11px; border: 1.5px solid var(--line); border-radius: 8px; background: var(--surface); font-weight: 600; line-height: 1.15; transition: background-color 180ms, color 1ms 70ms, transform 420ms cubic-bezier(.6, -.2, .8, .4), opacity 160ms 260ms; }
.j small { display: block; font-size: 13px; font-weight: 400; }
.j .sert { background: var(--ink); border-color: var(--ink); color: var(--surface); transform: translateY(-3px); }
.j .vole { transform: translate(var(--x), var(--y)) scale(.3); opacity: 0; }
.j input { width: 118px; height: 48px; padding: 0 11px; border: 1.5px dashed var(--ink); border-radius: 8px; background: none; font-size: 15px; }
@keyframes roule { from { transform: translateX(var(--de, 80px)) rotate(var(--ro, 120deg)); opacity: 0; } }`,
      js(root) {
        const P = [['Bilan trimestriel', '55 min', ['Colle', 'Papier', 'Cartouche']], ['Revue de projet', '50 min', ['Colle', 'Marqueurs', 'Cahiers']], ['Point budget', '12 min', ['Craie', 'Cahiers']], ['Guide d’accueil', '35 min', ['Trombones', 'Ruban adhésif', 'Classeur', 'Craie']]];
        const im = root.querySelector('.im'), h = root.querySelector('h2'), m = root.querySelector('.m'), go = root.querySelector('.go'), h3 = root.querySelector('h3'), j = root.querySelector('.j'), f = root.querySelector('form');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const la = () => [...j.querySelectorAll('button:not([hidden])')];
        let n = 0, defait = null, h0 = 0;
        const compte = () => { const k = la().length; h3.textContent = `${k} produit${k > 1 ? 's' : ''} chez toi`; };
        const peint = () => {
          const [t, d, l] = P[n], a = la().map((b) => b.dataset.n), manque = l.filter((x) => !a.includes(x));
          defait = null;
          [...im.children].forEach((x, i) => { x.hidden = i !== n; });
          h.textContent = t;
          m.textContent = manque.length ? `${d}, il manque : ${manque.join(', ').toLowerCase()}` : `${d}, tu as tout`;
          go.textContent = manque.length ? 'Ajouter aux achats' : 'Je m’y mets';
          j.querySelectorAll('button').forEach((b) => b.classList.toggle('sert', l.includes(b.dataset.n)));
          compte();
        };
        const tourne = (k) => { im.style.setProperty('--de', `${k * 90}px`); im.style.setProperty('--ro', `${k * 120}deg`); n = (n + k + P.length) % P.length; peint(); };
        root.querySelectorAll('.s > button').forEach((b, i) => b.addEventListener('click', () => tourne(i ? 1 : -1)));
        go.addEventListener('click', () => {
          if (defait) { clearTimeout(h0); defait.forEach((b) => { b.hidden = false; b.classList.remove('vole'); }); peint(); return; }
          if (go.textContent !== 'Je m’y mets') { go.textContent = 'C’est dans tes achats'; return; }
          const s = la().filter((b) => b.matches('.sert')), c = im.getBoundingClientRect();
          s.forEach((b) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', `${c.x + c.width / 2 - r.x - r.width / 2}px`); b.style.setProperty('--y', `${c.y + c.height / 2 - r.y - r.height / 2}px`); b.classList.add('vole'); });
          defait = s;
          m.textContent = `${s.length} produits utilisés.`;
          go.textContent = 'Annuler';
          h0 = setTimeout(() => { s.forEach((b) => { b.hidden = true; }); compte(); }, calme ? 0 : 440);
        });
        j.addEventListener('click', (v) => { const b = v.target.closest('button'); if (!b || defait) return; b.hidden = true; peint(); m.textContent = `${b.dataset.n}, retiré.`; go.textContent = 'Annuler'; defait = [b]; });
        f.addEventListener('submit', (v) => {
          v.preventDefault();
          const i = f.firstElementChild, t = i.value.trim();
          if (!t) return;
          const deja = [...j.querySelectorAll('button[hidden]')].find((b) => b.dataset.n.toLowerCase() === t.toLowerCase());
          if (deja) { deja.hidden = false; deja.classList.remove('vole'); } else { const b = j.ownerDocument.createElement('button'); b.dataset.n = t; b.textContent = t; b.append(Object.assign(j.ownerDocument.createElement('small'), { textContent: 'à l’instant' })); b.setAttribute('aria-label', `${t}, retirer`); j.insertBefore(b, f); }
          i.value = '';
          peint();
        });
        peint();
        return () => clearTimeout(h0);
      },
    },
    {
      id: 'ecrire', name: 'Écris, c’est rangé', idea: 'Un paragraphe et un seul champ. On écrit « 3 toners samedi » : le nom, la quantité et la date sont compris.',
      html: fix(`<h2>Au bureau</h2><p class="tx">${STOCK.map((s) => `<button data-j="${s[3]}"${s[3] < 3 ? ' class="pr"' : ''} aria-label="Retirer ${s[0]}, ${q(s)}">${s[0].toLowerCase()} <small>${s[3] < 13 ? s[4] : q(s)}</small></button>`).join(' ')}</p><p class="e"><span role="status">Touche un mot quand c’est fini.</span><button>Que faire avec ça ?</button></p><form novalidate><div class="c" aria-hidden="true"><span></span><span></span><span></span></div><div class="l"><input aria-label="Ajouter, par exemple 3 toners samedi" placeholder="3 toners samedi" autocomplete="off"><button aria-label="Ranger">↵</button></div></form>`),
      css: `${C}
.fix { padding: 18px 20px 0; }
h2 { font-size: 17px; }
.tx { flex: 1; min-height: 0; overflow: auto; scrollbar-width: none; margin-top: 6px; }
.tx button { min-width: 44px; margin-right: 4px; font-size: 25px; line-height: 1; font-weight: 600; letter-spacing: -.02em; padding: 0 2px; background: linear-gradient(currentColor, currentColor) 0 55% / 0 2px no-repeat; transition: background-size 240ms cubic-bezier(.5, 0, .2, 1), opacity 200ms 200ms; }
.tx small { font-size: 14px; font-weight: 400; letter-spacing: 0; }
.tx .pr { color: var(--alert); font-size: 34px; }
.tx .fini { background-size: 100% 2px; opacity: 0; }
.tx .neuf { animation: ecrit 520ms steps(12) both; }
.e { display: flex; justify-content: space-between; align-items: center; gap: 14px; min-height: 60px; font-size: 14px; }
.e button { flex: none; font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
form { margin: 0 -20px; padding: 10px 14px 14px; background: var(--ink); color: var(--surface); }
.c { display: flex; gap: 6px; height: 28px; margin-bottom: 8px; }
.c span { padding: 0 10px; border: 1.5px dashed currentColor; border-radius: 14px; font-size: 14px; line-height: 24px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: background-color 140ms, color 140ms; }
.c .ok { background: var(--surface); border-style: solid; border-color: var(--surface); color: var(--ink); font-weight: 600; }
.l { display: flex; }
input { flex: 1; min-width: 0; height: 54px; padding: 0 14px; border: 0; border-radius: var(--r) 0 0 var(--r); background: var(--surface); color: var(--ink); font-size: 19px; }
.l button { width: 58px; background: var(--accent); color: var(--accent-ink); border-radius: 0 var(--r) var(--r) 0; font-size: 24px; text-align: center; }
@keyframes ecrit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }`,
      js(root) {
        const tx = root.querySelector('.tx'), e = root.querySelector('[role=status]'), qf = root.querySelector('.e button'), f = root.querySelector('form'), i = f.querySelector('input'), c = [...root.querySelectorAll('.c span')];
        const jours = { demain: 1, jeudi: 1, vendredi: 2, samedi: 3, dimanche: 4, lundi: 5, mardi: 6, mercredi: 7 };
        let ote = null, idee = 0;
        const lit = () => {
          let s = i.value.trim().toLowerCase();
          const d = s.match(/(?:\s|^)(?:avant |pour )?(demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/);
          if (d) s = s.slice(0, d.index).trim();
          const n = s.match(/^(\d+(?:,\d+)?)\s*(tubes?|feuilles?|boîtes?|rouleaux?)?(?=\s)\s*(?:de |d’|d')?/) || s.match(/\s(\d+(?:,\d+)?)\s*(tubes?|feuilles?|boîtes?|rouleaux?)?$/);
          if (n) s = s.replace(n[0], '').trim();
          return { nom: s, q: n ? `${n[1]} ${n[2] || ''}`.trim() : '', d: d ? d[1] : '' };
        };
        const montre = () => { const r = lit(); [[r.nom, 'quoi'], [r.q, 'combien'], [r.d, 'avant quand']].forEach(([v, t], k) => { c[k].textContent = v || t; c[k].classList.toggle('ok', !!v); }); };
        i.addEventListener('input', montre);
        tx.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b || b.matches('.fini')) return;
          b.classList.add('fini');
          b.disabled = true;
          const h = setTimeout(() => { b.hidden = true; }, 420);
          ote = () => { clearTimeout(h); b.hidden = b.disabled = false; void b.offsetWidth; b.classList.remove('fini'); b.focus({ preventScroll: true }); };
          e.textContent = `Fini : ${b.firstChild.data.trim()}.`;
          qf.textContent = 'Remettre';
        });
        qf.addEventListener('click', () => {
          if (ote) { ote(); ote = null; e.textContent = 'Remis.'; } else e.textContent = ['Un bilan finit la colle.', 'Un point budget finit la craie.', 'Une revue finit les marqueurs.'][idee++ % 3];
          qf.textContent = ote ? 'Remettre' : idee ? 'Une autre idée' : 'Que faire avec ça ?';
        });
        f.addEventListener('submit', (v) => {
          v.preventDefault();
          const r = lit();
          if (!r.nom) { e.textContent = 'Écris au moins le nom.'; i.focus(); return; }
          const b = tx.ownerDocument.createElement('button'), j = jours[r.d] || 30;
          b.dataset.j = j;
          b.className = `neuf${j < 3 ? ' pr' : ''}`;
          b.append(`${r.nom} `, Object.assign(tx.ownerDocument.createElement('small'), { textContent: r.d || r.q }));
          b.setAttribute('aria-label', `Retirer ${r.nom}`);
          const ap = [...tx.children].find((x) => +x.dataset.j > j) || null;
          tx.insertBefore(b, ap);
          tx.insertBefore(tx.ownerDocument.createTextNode(' '), ap);
          b.scrollIntoView({ block: 'nearest' });
          ote = null;
          e.textContent = `Rangé : ${r.nom}.`;
          qf.textContent = 'Que faire avec ça ?';
          i.value = '';
          montre();
        });
        montre();
      },
    },
    {
      id: 'tour', name: 'Le tour du stock', idea: 'Une fois par semaine, on répond « fini », « un peu » ou « oui ». Dix produits, dix touches, l’inventaire est juste.',
      html: fix(`<div class="ba" aria-hidden="true">${STOCK.map(() => '<i></i>').join('')}</div><div class="q"><div class="im">${STOCK.map((s) => `<div hidden>${prod(s[5])}</div>`).join('')}</div><h2 aria-live="polite"></h2><p></p></div><div class="b"><button data-k="0">Fini</button><button data-k="1">Un peu</button><button data-k="2">Oui</button></div><div class="fi" hidden><h2 tabindex="-1"></h2><p class="r"></p><p class="r"></p><button class="go">Que faire avec ça ?</button><p class="id" aria-live="polite"></p><form novalidate><input aria-label="Oublié quelque chose" placeholder="Oublié quelque chose ?"><button>Ajouter</button></form><button class="re">Refaire le tour</button></div>`),
      css: `${C}
.ba { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; padding: 16px 16px 0; }
.ba i { height: 8px; background: var(--line); transition: background-color 160ms; }
.ba .k0 { background: var(--alert); } .ba .k1 { background: oklch(from var(--warn) .76 .15 h); } .ba .k2 { background: var(--ok); }
.ba .la { background: var(--ink); }
.q { flex: 1; display: grid; justify-items: center; align-content: center; text-align: center; }
.im { width: 236px; height: 236px; margin-bottom: 18px; padding: 34px; border-radius: 50%; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 45%, var(--surface)); }
.im > div { animation: pose 300ms cubic-bezier(.3, 1.4, .5, 1); }
.im .s0 { animation: tombe 300ms cubic-bezier(.6, 0, .9, .5) forwards; }
.im .s1 { animation: baisse 300ms ease-in forwards; }
.im .s2 { animation: range 300ms cubic-bezier(.5, 0, .9, .6) forwards; }
h2 { font-size: 34px; line-height: 1.05; letter-spacing: -.03em; }
.q p { min-height: 24px; margin-top: 6px; font-size: 17px; }
.b { display: grid; grid-template-columns: repeat(3, 1fr); height: 132px; }
.b button { font-size: 21px; font-weight: 700; text-align: center; border-top: 2px solid var(--ink); }
.b button + button { border-left: 2px solid var(--ink); }
.b [data-k="2"] { background: var(--accent); color: var(--accent-ink); }
.b button:active { padding-top: 10px; }
.b button:focus-visible { outline: 3px solid currentColor; outline-offset: -8px; }
.fi { flex: 1; display: flex; flex-direction: column; padding: 30px 20px 14px; }
.fi h2 { margin-bottom: 14px; }
.fi h2:focus { outline: 0; }
.r { padding: 12px 0; border-top: 1.5px solid var(--ink); font-size: 17px; }
.fi .go { margin-top: 8px; }
.id { min-height: 62px; padding-top: 12px; font-size: 18px; font-weight: 600; }
form { display: flex; margin-top: auto; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
form input { flex: 1; min-width: 0; height: 50px; padding: 0 12px; border: 0; background: var(--surface); font-size: 16px; }
form :focus-visible { outline-offset: -4px; }
form button { padding: 0 14px; background: var(--ink); color: var(--surface); font-weight: 600; }
.re { margin-top: 8px; text-align: center; font-weight: 600; }
@keyframes pose { from { transform: translateX(120px) rotate(16deg); opacity: 0; } }
@keyframes tombe { to { transform: translate(-90px, 190px) rotate(-80deg); opacity: 0; } }
@keyframes baisse { to { transform: scale(1, .35) translateY(140px); opacity: 0; } }
@keyframes range { to { transform: translate(90px, 240px) scale(.3); opacity: 0; } }`,
      js(root) {
        const S = [['La colle', '2 tubes, à finir demain'], ['La craie', '1 boîte, à finir vendredi'], ['Les marqueurs', '4, à finir dimanche'], ['Les cahiers', '6, jusqu’au 18 décembre'], ['Les stylos', '2, jusqu’au 21 décembre'], ['Le papier', '200 feuilles, jusqu’au 2 janvier'], ['La cartouche', '1 pièce, jusqu’au 18 janvier'], ['Le classeur', '5 pièces'], ['Les trombones', '2 boîtes'], ['Le ruban adhésif', '4 rouleaux']];
        const im = [...root.querySelectorAll('.im > div')], ba = [...root.querySelectorAll('.ba i')], q = root.querySelector('.q'), h = q.querySelector('h2'), p = q.querySelector('p'), b = root.querySelector('.b'), fi = root.querySelector('.fi'), r = [...root.querySelectorAll('.r')], id = root.querySelector('.id'), f = root.querySelector('form');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let n = 0, rep = [], t = 0;
        const pose = () => {
          const fin = n === S.length;
          im.forEach((x, i) => { x.hidden = i !== n; x.className = ''; });
          ba.forEach((x, i) => { x.className = i < n ? `k${rep[i]}` : i === n ? 'la' : ''; });
          q.hidden = b.hidden = fin;
          fi.hidden = !fin;
          if (!fin) { h.textContent = `${S[n][0]}\u00a0?`; p.textContent = S[n][1]; return; }
          const x = (k) => S.filter((_, i) => rep[i] === k).map((s) => s[0].replace(/^(La|Le|Les) /, '').toLowerCase());
          fi.querySelector('h2').textContent = `${rep.filter(Boolean).length} produits chez toi`;
          r[0].textContent = x(0).length ? `À racheter : ${x(0).join(', ')}.` : 'Rien à racheter.';
          r[1].textContent = x(1).length ? `Bientôt fini : ${x(1).join(', ')}.` : 'Rien n’est presque fini.';
          id.textContent = '';
          fi.querySelector('h2').focus({ preventScroll: true });
        };
        b.addEventListener('click', (v) => {
          const x = v.target.closest('button');
          if (!x) return;
          // A quick thumb does not wait: the next answer finishes the exit under way.
          if (t) { clearTimeout(t); t = 0; pose(); if (n === S.length) return; }
          rep[n] = +x.dataset.k;
          im[n].className = `s${x.dataset.k}`;
          n++;
          t = setTimeout(() => { t = 0; pose(); }, calme ? 0 : 290);
        });
        fi.querySelector('.go').addEventListener('click', () => { id.textContent = rep[0] && rep[6] && rep[5] ? 'Bilan trimestriel. Il finit la colle.' : rep[3] ? 'Point budget, en 12 minutes.' : rep[8] && rep[7] ? 'Guide d’accueil, avec le classeur.' : 'Il ne reste pas grand-chose. Passe par tes achats.'; });
        f.addEventListener('submit', (v) => { v.preventDefault(); const i = f.firstElementChild, x = i.value.trim(); if (!x) { i.focus(); return; } S.push([x, '']); rep.push(2); n = S.length; fi.querySelector('h2').textContent = `${rep.filter(Boolean).length} produits chez toi`; id.textContent = `${x}, c’est ajouté.`; i.value = ''; });
        fi.querySelector('.re').addEventListener('click', () => { S.length = 10; n = 0; rep = []; pose(); b.lastElementChild.focus({ preventScroll: true }); });
        pose();
        return () => clearTimeout(t);
      },
    },
    {
      id: 'cible', name: 'Vers le centre', idea: 'Au milieu, aujourd’hui. Plus un produit s’en approche, plus il presse : on avance les jours du doigt et on voit venir.',
      html: fix(`<h2 aria-live="polite"></h2><div class="c"><i class="r1"></i><i class="r2"></i><i class="r3"></i><span class="a1" aria-hidden="true">1 semaine</span><span class="a2" aria-hidden="true">1 mois</span><b class="mi" aria-hidden="true"></b>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const s = STOCK[i], a = [270, 54, 198, 126, 342, 18, 90, 162, 234, 306][i]; return `<button aria-pressed="false" data-j="${s[3]}" data-n="${s[0]}" data-q="${q(s)}" aria-label="${s[0]}, ${s[4]}" style="--a:${a}deg">${prod(s[5])}</button>`; }).join('')}</div><label><span>Aujourd’hui</span><input type="range" min="0" max="14" value="0" aria-label="Avancer dans le temps, en jours"></label><div class="b"><p role="status"></p><button class="re"></button><button class="go">Que faire avec ça ?</button></div>`),
      css: `${C}
.fix { padding: 14px 0 14px; }
h2 { min-height: 56px; padding: 0 20px; font-size: 25px; line-height: 1.1; letter-spacing: -.025em; }
.c { position: relative; flex: none; width: 100%; height: 320px; }
.c i { position: absolute; left: 50%; top: 50%; translate: -50% -50%; border-radius: 50%; }
.r1 { width: 92px; height: 92px; background: color-mix(in srgb, var(--alert) 26%, var(--surface)); }
.r2 { width: 172px; height: 172px; border: 1.5px solid var(--ink); }
.r3 { width: 268px; height: 268px; border: 1.5px dashed var(--muted); }
.c span { position: absolute; left: 50%; translate: -50% -50%; padding: 0 5px; background: var(--surface); font-size: 13px; }
.c .a1 { top: 246px; left: calc(50% + 5px); } .a2 { top: 26px; }
.mi { position: absolute; left: 50%; top: 50%; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: var(--ink); }
.c button { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px; display: grid; place-items: center; border-radius: 50%; background: color-mix(in srgb, var(--ink) 13%, var(--surface)); transform: rotate(var(--a)) translateX(var(--r)) rotate(calc(-1 * var(--a))) scale(1); transition: transform 520ms cubic-bezier(.3, 1.1, .4, 1), background-color 160ms, opacity 200ms; }
.c .d { width: 34px; }
.c [aria-pressed=true] { background: var(--ink); z-index: 1; }
.c .passe { background: color-mix(in srgb, var(--alert) 30%, var(--surface)); box-shadow: 0 0 0 3px var(--alert); }
.c .ote { opacity: 0; visibility: hidden; transform: rotate(var(--a)) translateX(0) rotate(calc(-1 * var(--a))) scale(.3); transition: transform 320ms cubic-bezier(.5, 0, .8, .5), opacity 100ms 220ms, visibility 320ms; }
label { display: grid; grid-template-columns: 112px 1fr; align-items: center; min-height: 48px; padding: 0 20px; font-weight: 600; }
input { width: 100%; height: 44px; margin: 0; accent-color: var(--ink); cursor: grab; }
.b { display: grid; grid-template-columns: auto 1fr; gap: 8px; padding: 0 20px; }
.b p { grid-column: 1 / -1; min-height: 42px; display: grid; align-items: center; }
.re { padding: 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; text-align: center; }`,
      js(root) {
        const b = [...root.querySelectorAll('.c button')], h = root.querySelector('h2'), e = root.querySelector('[role=status]'), i = root.querySelector('input'), l = root.querySelector('label span'), re = root.querySelector('.re'), go = root.querySelector('.go');
        const pos = ['', 'Demain', 'Vendredi', 'Samedi', 'Dimanche'];
        let la = b[0];
        const reste = (x) => +x.dataset.j - +i.value;
        const dit = () => {
          const r = reste(la), ote = la.matches('.ote');
          b.forEach((x) => x.setAttribute('aria-pressed', x === la && !ote));
          e.textContent = ote ? `${la.dataset.n}, c’est retiré.` : `${la.dataset.n}, ${la.dataset.q}. ${r < 0 ? 'La date est passée.' : r === 0 ? 'Dernier jour.' : r === 1 ? 'Encore 1 jour.' : r > 99 ? 'Rien ne presse.' : `Encore ${r} jours.`}`;
          re.textContent = ote ? 'Remettre' : 'Retirer';
          go.disabled = ote;
        };
        const peint = () => {
          const n = +i.value;
          b.forEach((x) => { const d = Math.max(0, reste(x)); x.style.setProperty('--r', `${Math.round(42 + 92 * Math.min(1, Math.sqrt(d / 30)))}px`); x.classList.toggle('passe', reste(x) < 0 && !x.matches('.ote')); });
          l.textContent = n ? pos[n] || `Dans ${n} jours` : 'Aujourd’hui';
          const p = b.filter((x) => !x.matches('.ote') && reste(x) < 0).length, v = b.filter((x) => !x.matches('.ote') && reste(x) >= 0 && reste(x) < 3).length;
          h.textContent = p ? `${p} produit${p > 1 ? 's' : ''} perdu${p > 1 ? 's' : ''} si on ne fait rien` : v ? `${v} produit${v > 1 ? 's' : ''} à finir vite` : 'Rien ne presse';
          dit();
        };
        b.forEach((x) => x.addEventListener('click', () => { la = x; dit(); }));
        i.addEventListener('input', peint);
        re.addEventListener('click', () => { la.classList.toggle('ote'); peint(); });
        go.addEventListener('click', () => { e.textContent = { Colle: 'Bilan trimestriel : il finit la colle.', Craie: 'Point budget, en 12 minutes.', Marqueurs: 'Revue de projet : elle finit les quatre.', Cahiers: 'Point budget, en 12 minutes.', Stylos: 'Notes de réunion, en 18 minutes.', Papier: 'Bilan trimestriel, avec tout le papier.', Cartouche: 'Bilan trimestriel, en 55 minutes.' }[la.dataset.n] || 'Guide d’accueil, en 35 minutes.'; });
        peint();
      },
    },
  ],
};

// What the photo shows: name, quantity, how sure (2 sure, 1 likely, 0 unsure), drawing, then place and size in the picture.
const VU = [['Cahiers', '6', 2, 'cahiers', 12, 62, 66], ['Colle', '2 tubes', 2, 'colle', 90, 54, 66], ['Papier', '200 feuilles', 2, 'papier', 162, 66, 66], ['Marqueurs', '4', 2, 'marqueurs', 16, 152, 82], ['Stylos', '2', 1, 'stylos', 208, 178, 62], ['Craie', '1 boîte', 1, 'craie', 110, 156, 82], ['Gomme', '1 lot', 0, 'pot', 238, 68, 52]];
const dessin = (id) => (id === 'pot' ? '<path class="dh" d="M10 16h28v24q0 4-4 4H14q-4 0-4-4z"/><path class="de" d="M9 7h30v9H9z"/><path class="dw" d="M14 23h20v13H14z"/>' : prod(id).replace(/^<svg[^>]*>|<\/svg>$/g, ''));
const vue = (l, plus = '') => `<svg class="d sc" viewBox="0 0 300 250" aria-hidden="true"><path class="mu" d="M0 0h300v250H0z"/><path class="de" d="M0 118h300v5H0zM0 232h300v5H0z"/>${l.map(([, , , d, x, y, s], i) => `<g class="o" data-i="${i}" transform="translate(${x} ${y}) scale(${(s / 48).toFixed(3)})"><g>${dessin(d)}</g></g>`).join('')}${plus}</svg>`;
const SC = `.sc { aspect-ratio: 6 / 5; }
.mu { fill: color-mix(in srgb, var(--accent) 24%, var(--surface)); }`;
const vign = (d) => `<svg class="d" viewBox="0 0 48 48" aria-hidden="true">${dessin(d)}</svg>`;
const SUR = ['incertain', 'probable', 'sûr'];
const PLACARD = [['Classeur', '5 pièces', 2, 'classeur', 14, 54, 66], ['Trombones', '2 boîtes', 2, 'trombones', 96, 56, 64], ['Ruban adhésif', '4 rouleaux', 2, 'ruban', 178, 56, 64], ['Cartouche', '1 pièce', 2, 'cartouche', 100, 152, 84]];
const TABLE = [['Stylos', '2', 2, 'stylos', 40, 168, 66], ['Craie', '1 boîte', 1, 'craie', 160, 154, 80]];

const photo = {
  id: 'photo', name: 'Photo', size: 'm', trigger: 'corrige ce qui a été vu, range le tout, puis recommence',
  spec: '« Prendre une photo », « Choisir un fichier », statut de lecture avec barre, liste à cocher (sûr, probable, incertain), champ pour ajouter, « Chercher », « Mettre dans l’inventaire », « Recommencer ».',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Deux boutons, une barre de lecture, puis une liste à cocher.',
      html: tel(`<div class="p"><h2>Photo</h2><div class="r"><button class="go">Prendre une photo</button><button class="bo">Choisir un fichier</button></div><p class="e" role="status"></p><div class="ba"><i></i></div><div class="su"><ul>${VU.map(([n, k, s]) => `<li><label><input type="checkbox"${s ? ' checked' : ''}><span>${n}, ${k}</span><small>${SUR[s]}</small></label></li>`).join('')}</ul><form novalidate><input name="n" aria-label="Ajouter un produit" placeholder="Ajouter un produit"><button class="bo">Ajouter</button></form><button class="go in">Mettre dans l’inventaire</button><div class="r"><button class="bo ch">Chercher</button><button class="bo re">Recommencer</button></div></div></div>`),
      css: `${C}
.p { padding: 12px 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
.r { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
.r .go { padding: 0 8px; }
.bo { min-height: 46px; padding: 0 12px; border: 1px solid var(--ink); border-radius: var(--r); text-align: center; }
.e { min-height: 20px; margin-top: 8px; color: var(--muted); }
.ba { height: 4px; margin-top: 6px; background: var(--sunken); overflow: hidden; }
.ba i { display: block; width: 35%; height: 100%; background: var(--accent); animation: ba 900ms linear infinite; }
.fi .ba { display: none; }
.p:not(.fi) .su { display: none; }
li { border-bottom: 1px solid var(--line); }
label { display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; }
label span { flex: 1; }
label small { font-size: 14px; color: var(--muted); }
label input { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); }
form { display: flex; gap: 8px; margin: 8px 0; }
form input { flex: 1; min-width: 0; padding: 0 10px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); font-size: 16px; }
.in { width: 100%; }
@keyframes ba { from { transform: translateX(-100%); } to { transform: translateX(290%); } }`,
      js(root) {
        const p = root.querySelector('.p'), e = root.querySelector('.e'), ul = root.querySelector('ul'), f = root.querySelector('form'), de = ul.innerHTML;
        let t = 0;
        const lit = () => { clearTimeout(t); ul.innerHTML = de; p.classList.remove('fi'); e.textContent = 'Lecture de la photo…'; t = setTimeout(() => { p.classList.add('fi'); e.textContent = '7 produits vus. Décoche ce qui est faux.'; }, 1100); };
        root.querySelectorAll('.p > .r button').forEach((b) => b.addEventListener('click', lit));
        root.querySelector('.re').addEventListener('click', lit);
        root.querySelector('.in').addEventListener('click', () => { e.textContent = `${ul.querySelectorAll(':checked').length} produits rangés dans l’inventaire.`; e.scrollIntoView({ block: 'nearest' }); });
        root.querySelector('.ch').addEventListener('click', () => { e.textContent = 'Bilan trimestriel, revue de projet : 2 fiches trouvées.'; e.scrollIntoView({ block: 'nearest' }); });
        f.addEventListener('submit', (v) => {
          v.preventDefault();
          const n = f.n.value.trim();
          if (!n) { f.n.focus(); return; }
          const li = ul.lastElementChild.cloneNode(true);
          li.querySelector('span').textContent = n;
          li.querySelector('small').textContent = 'ajouté';
          li.querySelector('input').checked = true;
          ul.append(li);
          f.reset();
        });
        lit();
        return () => clearTimeout(t);
      },
    },
    {
      id: 'sur-image', name: 'Sur la photo', idea: 'Les noms se posent sur les produits eux-mêmes. On touche une étiquette fausse, elle se raye : pas de liste à relire.',
      html: fix(`<div class="z">${vue(VU)}<i class="ra"></i>${VU.map(([n, , s, , x, y, w], i) => `<button class="k k${s}" aria-pressed="${!!s}" style="left:${((x + w / 2 - (i === 2 ? 9 : i === 6 ? 6 : 0)) / 3).toFixed(1)}%;top:${((y + [-2, -8, -4, -2, 2, -4, -4][i]) / 2.5).toFixed(1)}%;--i:${i}">${s ? n : `${n} ?`}</button>`).join('')}</div><div class="b"><p role="status"></p><form novalidate><input name="n" aria-label="Ajouter ce qui manque" placeholder="Il manque quelque chose ?"><button aria-label="Ajouter">+</button></form><p class="aj"></p><button class="go"></button><div class="r"><button class="ch">Chercher une tâche</button><button class="re">Recommencer</button></div></div>`),
      css: `${C}
${SC}
.z { position: relative; flex: none; width: 100%; overflow: hidden; }
.ra { position: absolute; left: 0; right: 0; top: -4px; height: 4px; background: var(--accent); visibility: hidden; }
.lit .ra { animation: ra 1000ms cubic-bezier(.5, 0, .5, 1) both; }
.lit::after { content: ""; position: absolute; inset: 0; background: var(--surface); animation: fl 260ms both; pointer-events: none; }
.k { position: absolute; translate: -50% -50%; padding: 0; background: none; }
.k { min-width: 44px; font-size: 14px; font-weight: 600; white-space: nowrap; color: var(--surface); isolation: isolate; padding: 0 10px; text-align: center; transition: color 1ms 60ms; }
.k::before { content: ""; position: absolute; z-index: -1; inset: 8px 0; border-radius: 14px; background: var(--ink); border: 1.5px solid var(--ink); transition: background-color 160ms; }
.k0 { font-size: 13px; padding: 0 4px; }
.k[aria-pressed=false] { color: var(--ink); text-decoration: line-through; }
.k[aria-pressed=false]::before { background: var(--surface); border-style: dashed; }
.k0[aria-pressed=false] { text-decoration: none; }
.lit .k { animation: po 340ms calc(var(--i) * 90ms + 420ms) cubic-bezier(.3, 1.7, .5, 1) both; }
.off .k { display: none; }
.range .o g { transition: transform 420ms cubic-bezier(.6, -.2, .8, .5); transform: translateY(200px); }
.range .k { opacity: 0; transition: opacity 120ms; pointer-events: none; }
.b { flex: 1; display: flex; flex-direction: column; padding: 14px 20px 8px; }
.b [role=status] { font-size: 19px; font-weight: 600; line-height: 1.2; }
form { display: flex; margin-top: 10px; border-bottom: 1.5px solid var(--ink); }
form input { flex: 1; min-width: 0; height: 46px; padding: 0; border: 0; background: none; font-size: 16px; }
form button { width: 44px; font-size: 26px; text-align: center; }
.aj { min-height: 28px; padding-top: 6px; font-size: 14px; }
.b .go { margin-top: auto; min-height: 54px; padding: 0 6px; }
.r { display: flex; justify-content: space-between; margin-top: 4px; font-weight: 600; }
@keyframes ra { from { top: -4px; visibility: visible; } to { top: 100%; visibility: visible; } }
@keyframes fl { to { opacity: 0; } }
@keyframes po { from { transform: translateY(-16px) scale(.4); opacity: 0; } }`,
      js(root) {
        const z = root.querySelector('.z'), k = [...root.querySelectorAll('.k')], e = root.querySelector('[role=status]'), go = root.querySelector('.go'), f = root.querySelector('form'), aj = root.querySelector('.aj'), re = root.querySelector('.re'), ch = root.querySelector('.ch');
        let plus = [], t = 0, etat = 'vu';
        const total = () => k.filter((b) => b.getAttribute('aria-pressed') === 'true').length + plus.length;
        const peint = () => {
          const pret = etat === 'pret', fini = etat === 'fini';
          z.classList.toggle('off', pret);
          z.classList.toggle('range', fini);
          e.textContent = pret ? 'Cadre une étagère.' : fini ? `${total()} produits rangés chez toi.` : 'Touche une étiquette fausse.';
          go.textContent = pret ? 'Prendre la photo' : fini ? 'Prendre une autre photo' : `Mettre ${total()} produits dans l’inventaire`;
          go.disabled = etat === 'vu' && !total();
          f.hidden = pret || fini;
          aj.textContent = plus.length && etat === 'vu' ? `En plus : ${plus.join(', ')}.` : '';
          re.textContent = pret ? 'Choisir un fichier' : 'Recommencer';
          ch.hidden = pret;
        };
        const lit = () => { etat = 'vu'; plus = []; k.forEach((b) => b.setAttribute('aria-pressed', !b.matches('.k0'))); peint(); z.classList.remove('lit'); void z.offsetWidth; z.classList.add('lit'); clearTimeout(t); t = setTimeout(() => z.classList.remove('lit'), 1500); };
        k.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); if (b.matches('.k0')) b.textContent = b.getAttribute('aria-pressed') === 'true' ? 'Gomme' : 'Gomme ?'; peint(); }));
        go.addEventListener('click', () => { if (etat === 'pret') lit(); else { etat = etat === 'vu' ? 'fini' : 'pret'; peint(); } });
        re.addEventListener('click', () => { if (etat === 'pret') lit(); else { etat = 'pret'; peint(); } });
        ch.addEventListener('click', () => { e.textContent = 'Revue de projet : tu as tout.'; });
        f.addEventListener('submit', (v) => { v.preventDefault(); const n = f.n.value.trim(); if (n) plus.push(n.toLowerCase()); f.reset(); peint(); });
        lit();
        return () => clearTimeout(t);
      },
    },
    {
      id: 'doute', name: 'Deux questions', idea: 'Ce qui est sûr est déjà pris. La photo s’approche de ce qui ne l’est pas et te demande, une chose après l’autre.',
      html: fix(`<div class="z"><div class="v">${vue(VU)}</div></div><div class="b"><p class="n"></p><h2 aria-live="polite"></h2><div class="r"></div></div>`),
      css: `${C}
${SC}
.z { flex: none; height: 300px; overflow: hidden; border-bottom: 2px solid var(--ink); background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
.v { width: 100%; transform-origin: 0 0; transition: transform 500ms cubic-bezier(.5, 0, .1, 1); }
.v .o { transition: opacity 400ms; }
.v[data-o] .o { opacity: .22; }
.v .o.la { opacity: 1; }
.b { flex: 1; display: flex; flex-direction: column; padding: 16px 20px 16px; }
.n { min-height: 20px; font-size: 15px; }
h2 { margin-top: 2px; text-wrap: balance; font-size: 31px; line-height: 1.05; letter-spacing: -.03em; }
.r { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: auto; }
.r button { min-height: 54px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); font-size: 17px; font-weight: 600; text-align: center; }
.r .go { grid-column: 1 / -1; border-color: var(--accent); }
.r form { grid-column: 1 / -1; display: flex; gap: 8px; }
.r input { flex: 1; min-width: 0; height: 54px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 17px; }
.l { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0 14px; }
.r .l button { min-height: 44px; padding: 0; border: 0; font-size: 16px; }
.l [aria-pressed=true] { text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.r .l [aria-pressed=false] { text-decoration: line-through; font-weight: 400; }`,
      js(root) {
        const doc = root.ownerDocument, v = root.querySelector('.v'), h = root.querySelector('h2'), n = root.querySelector('.n'), r = root.querySelector('.r'), o = [...root.querySelectorAll('.o')];
        const Q = [[5, 151, 197, 'C’est de la craie\u00a0?', ['Craie', 'Feutre']], [6, 264, 94, 'Et ce pot, c’est quoi\u00a0?', ['Gomme', 'Punaises']]];
        let noms = [], k = 0;
        const btn = (t, f, c = '') => { const b = doc.createElement('button'); b.textContent = t; b.className = c; b.addEventListener('click', f); return b; };
        const zoom = (q) => {
          o.forEach((x, i) => x.classList.toggle('la', !!q && i === q[0]));
          if (!q) { delete v.dataset.o; v.style.transform = ''; return; }
          v.dataset.o = '';
          const u = v.offsetWidth / 300, s = 2.5;
          v.style.transform = `translate(${v.offsetWidth / 2 - q[1] * u * s}px, ${150 - q[2] * u * s}px) scale(${s})`;
        };
        const repond = (t) => { if (t) noms.push(t); k++; pose(); r.querySelector('button')?.focus({ preventScroll: true }); };
        const autre = () => {
          const f = doc.createElement('form'), i = doc.createElement('input');
          f.noValidate = true;
          i.setAttribute('aria-label', 'Nom du produit');
          i.placeholder = 'Écris son nom';
          f.append(i, btn('OK', () => {}));
          f.addEventListener('submit', (e) => { e.preventDefault(); repond(i.value.trim()); });
          r.replaceChildren(f);
          i.focus({ preventScroll: true });
        };
        const fini = (l) => { zoom(null); n.textContent = 'C’est rangé.'; h.textContent = `${l} produits de plus chez toi`; r.replaceChildren(btn('Chercher une tâche avec', () => { n.textContent = 'Revue de projet : tu as tout.'; }, 'go'), btn('Autre photo', depart)); };
        const bilan = () => {
          zoom(null);
          n.textContent = 'Touche un nom pour l’enlever.';
          const l = doc.createElement('div'), go = btn('', () => fini(l.querySelectorAll('[aria-pressed=true]').length), 'go');
          l.className = 'l';
          const compte = () => { const c = l.querySelectorAll('[aria-pressed=true]').length; h.textContent = `${c} produits, c’est bon\u00a0?`; go.textContent = 'Mettre dans l’inventaire'; go.disabled = !c; };
          l.append(...noms.map((t) => { const b = btn(t, () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); compte(); }); b.setAttribute('aria-pressed', true); return b; }));
          r.replaceChildren(l, go);
          compte();
        };
        const pose = () => {
          const q = Q[k];
          if (!q) { bilan(); return; }
          zoom(q);
          n.textContent = k ? 'Dernière question' : '5 produits sûrs, 2 questions';
          h.textContent = q[3];
          r.replaceChildren(...q[4].map((t, i) => btn(i || k ? t : 'Oui', () => repond(t))), btn('Autre chose', autre), btn('Laisse tomber', () => repond('')));
        };
        const lance = () => { noms = ['Cahiers', 'Colle', 'Papier', 'Marqueurs', 'Stylos']; k = 0; pose(); };
        function depart() { zoom(null); n.textContent = 'Ouvre le stock et cadre large.'; h.textContent = 'Une photo suffit'; r.replaceChildren(btn('Prendre une photo', lance, 'go'), btn('Choisir un fichier', lance)); r.firstChild.focus({ preventScroll: true }); }
        lance();
      },
    },
    {
      id: 'autocollants', name: 'Autocollants', idea: 'Chaque produit se décolle de la photo et vient se ranger en bas. Ce qui n’est pas à toi, on le recolle.',
      html: fix(`<div class="z">${vue(VU)}<button class="de0"><i></i><span class="sr">Prendre la photo</span></button></div><div class="g">${VU.map(([n, k, s, d, x, y, w], i) => `<button aria-pressed="true" data-x="${x + w / 2}" data-y="${y + w / 2}" data-w="${w}" style="--i:${i}" class="s${s}"><span class="im">${vign(d)}</span><b>${n}${s ? '' : ' ?'}</b><span class="sr">, ${k}</span></button>`).join('')}<form novalidate><input maxlength="12" aria-label="Ajouter un produit" placeholder="+ autre"></form></div><div class="b"><button class="re">Recommencer</button><button class="go"></button></div><p class="e" role="status"></p>`),
      css: `${C}
${SC}
.z { position: relative; flex: none; width: 286px; margin: 12px auto 0; border: 7px solid var(--ink); border-radius: 8px; }
.z .o { transition: opacity 200ms; }
.z .o.pris { opacity: .14; }
.de0 { position: absolute; left: 50%; bottom: 10px; width: 64px; height: 64px; margin-left: -32px; border: 4px solid var(--ink); border-radius: 50%; background: var(--surface); visibility: hidden; }
.de0 i { display: block; width: 44px; height: 44px; margin: auto; border-radius: 50%; background: var(--accent); }
.pret .de0 { visibility: visible; }
.g { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 1fr 1fr; gap: 4px; padding: 14px 10px 4px; }
.g button { display: grid; justify-items: center; align-content: center; font-size: 13px; text-align: center; }
.g b { font-weight: 600; white-space: nowrap; }
.im { display: block; width: 58px; height: 58px; padding: 5px; border-radius: 14px; background: color-mix(in srgb, var(--accent) 24%, var(--surface)); border: 2px solid var(--ink); transition: transform 560ms calc(var(--i) * 80ms) cubic-bezier(.4, 1.3, .5, 1), border-color 200ms; }
.s1 .im { rotate: -3deg; } .s0 .im { rotate: 6deg; border-style: dashed; }
.g button:hover .im { translate: 0 -3px; }
.colle [aria-pressed] .im, .g [aria-pressed=false] .im { transform: translate(var(--x), var(--y)) scale(var(--s)); opacity: 0; }
.g [aria-pressed=false] .im { transition: transform 420ms cubic-bezier(.5, 0, .2, 1), opacity 100ms 360ms; }
.g [aria-pressed=false] { box-shadow: inset 0 0 0 1.5px var(--line); border-radius: 12px; }
.colle b { visibility: hidden; }
.g form { place-self: center; margin-bottom: 17px; }
.g input { width: 62px; height: 58px; padding: 0; border: 1.5px dashed var(--ink); border-radius: 14px; background: none; font-size: 13px; text-align: center; }
.b { display: grid; grid-template-columns: auto 1fr; gap: 14px; padding: 0 16px; }
.b .re { font-weight: 600; }
.pret .g, .pret .b { visibility: hidden; }
.e { min-height: 40px; padding: 8px 16px; font-size: 14px; }`,
      js(root) {
        const fx = root.querySelector('.fix'), z = root.querySelector('.z'), g = root.querySelector('.g'), b = [...g.querySelectorAll('button')], o = [...root.querySelectorAll('.o')], go = root.querySelector('.go'), e = root.querySelector('.e'), f = root.querySelector('form');
        let t = 0, plus = 0;
        // Where each sticker comes from, measured on the picture at its real size.
        const vise = () => { const s = z.querySelector('svg').getBoundingClientRect(), u = s.width / 300; b.forEach((x) => { const im = x.querySelector('.im'), r = x.getBoundingClientRect(), top = r.top + im.offsetTop - x.offsetTop; im.style.setProperty('--x', `${s.left + x.dataset.x * u - r.left - r.width / 2}px`); im.style.setProperty('--y', `${s.top + x.dataset.y * u - top - 29}px`); im.style.setProperty('--s', (x.dataset.w * u) / 58); }); };
        const compte = () => { const n = b.filter((x) => x.getAttribute('aria-pressed') === 'true').length + plus; o.forEach((x, i) => x.classList.toggle('pris', !g.matches('.colle') && b[i].getAttribute('aria-pressed') === 'true')); go.textContent = `Ranger les ${n}`; go.disabled = !n; };
        const decolle = () => { clearTimeout(t); fx.classList.remove('pret'); f.reset(); plus = 0; b.forEach((x) => x.setAttribute('aria-pressed', true)); g.classList.add('colle'); vise(); compte(); e.textContent = 'Touche un autocollant pour le recoller.'; t = setTimeout(() => { g.classList.remove('colle'); compte(); }, 500); };
        b.forEach((x) => x.addEventListener('click', () => { vise(); const v = x.getAttribute('aria-pressed') !== 'true'; x.setAttribute('aria-pressed', v); compte(); e.textContent = v ? 'Repris.' : `${x.querySelector('b').textContent.replace(' ?', '')} : recollé sur la photo.`; }));
        const pret = () => { clearTimeout(t); fx.classList.add('pret'); b.forEach((x) => x.setAttribute('aria-pressed', false)); compte(); };
        root.querySelector('.re').addEventListener('click', () => { pret(); e.textContent = 'Cadre, puis touche le rond.'; setTimeout(() => root.querySelector('.de0').focus({ preventScroll: true }), 80); });
        root.querySelector('.de0').addEventListener('click', decolle);
        go.addEventListener('click', () => { const n = go.textContent.match(/\d+/)[0], fin = () => { pret(); setTimeout(() => root.querySelector('.de0').focus({ preventScroll: true }), 80); };
          clearTimeout(t);
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) fin(); else {
            const a = b.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x, i) => x.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(90px) scale(.5)', opacity: 0 }], { duration: 220, delay: i * 18, fill: 'forwards', easing: 'cubic-bezier(.5, 0, .9, .6)' }));
            t = setTimeout(() => { fin(); a.forEach((x) => x.cancel()); }, 340);
          } e.textContent = `${n} produits rangés. Une autre étagère ?`; });
        f.addEventListener('submit', (v) => { v.preventDefault(); const i = f.firstElementChild, n = i.value.trim(); plus = n ? 1 : 0; compte(); e.textContent = n ? `${n}, c’est ajouté.` : ''; });
        decolle();
        return () => clearTimeout(t);
      },
    },
    {
      id: 'seuil', name: 'Jusqu’où tu me crois', idea: 'Du plus sûr au moins sûr, une seule ligne à placer. Au-dessus ça entre chez toi, en dessous ça reste dehors.',
      html: fix(`<div class="h"><div class="mi">${vue(VU)}</div><div><h2>7 produits vus</h2><button class="re">Autre photo</button></div></div><div class="l"><ol>${VU.map(([n, k, s], i) => `<li><button><b>${n}</b> ${k}<span>${['pas sûr', 'je crois', 'sûr'][s]}</span></button></li>`).join('')}</ol><div class="x" role="slider" tabindex="0" aria-label="Limite de confiance" aria-valuemin="0" aria-valuemax="7" aria-orientation="vertical"><i>↕</i></div></div><p class="e" role="status"></p><div class="b"><button class="go"></button><button class="ch">Chercher une tâche avec</button></div>`),
      css: `${C}
${SC}
.h { display: grid; grid-template-columns: 138px 1fr; gap: 14px; align-items: center; padding: 14px 16px 12px; }
.mi { border: 2px solid var(--ink); }
.mi .o { transition: opacity 200ms; }
.mi .no { opacity: .16; }
h2 { font-size: 24px; line-height: 1.05; letter-spacing: -.025em; }
.re, .ch { font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.l { position: relative; --p: 46px; }
.lu ol { animation: lu 700ms steps(7) both; }
li button { display: block; width: 100%; height: var(--p); padding: 0 16px; font-size: 16px; transition: opacity 200ms, background-color 200ms; background: color-mix(in srgb, var(--accent) 22%, var(--surface)); }
li button:focus-visible { outline-offset: -4px; }
li b { font-size: 18px; margin-right: 4px; }
li span { float: right; font-size: 14px; line-height: 26px; margin-right: 54px; }
.dh0 button { background: var(--surface); text-decoration: line-through; color: var(--muted); }
.x { position: absolute; left: 0; right: 0; top: 0; height: 44px; margin-top: -22px; transform: translateY(calc(var(--n) * var(--p))); cursor: ns-resize; touch-action: none; pointer-events: none; outline: 0; }
.x:not([data-tire]) { transition: transform 260ms cubic-bezier(.3, 1.5, .5, 1); }
.x::before { content: ""; position: absolute; left: 0; right: 0; top: 20px; height: 4px; background: var(--ink); }
.x i { position: absolute; right: 8px; top: 0; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--ink); color: var(--surface); font-style: normal; font-size: 20px; pointer-events: auto; }
.x:focus-visible i { outline: 3px solid var(--accent); outline-offset: 2px; }
.e { min-height: 44px; padding: 24px 16px 0; font-size: 15px; }
.b { display: grid; margin-top: auto; padding: 0 16px 8px; text-align: center; }
.ch { text-align: center; }
@keyframes lu { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }`,
      js(root) {
        const l = root.querySelector('.l'), x = root.querySelector('.x'), li = [...root.querySelectorAll('li')], o = [...root.querySelectorAll('.o')], go = root.querySelector('.go'), e = root.querySelector('.e'), nom = (i) => li[i].querySelector('b').textContent;
        let n = 6, y0 = null;
        const va = (k) => {
          n = Math.min(7, Math.max(0, k));
          x.style.setProperty('--n', n);
          x.setAttribute('aria-valuenow', n);
          x.setAttribute('aria-valuetext', `${n} produits gardés`);
          li.forEach((y, i) => { y.className = i < n ? '' : 'dh0'; o[i].classList.toggle('no', i >= n); });
          go.textContent = n ? `Mettre ${n > 1 ? `les ${n}` : 'celui-là'} dans l’inventaire` : 'Rien à mettre';
          go.disabled = !n;
          e.textContent = n === 7 ? 'Tout entre, même le pot.' : n ? `${nom(n)}${n < 6 ? ' et la suite restent' : ' reste'} dehors.` : 'Rien n’entre.';
        };
        const lit = () => { va(6); l.classList.remove('lu'); void l.offsetWidth; l.classList.add('lu'); };
        li.forEach((y, i) => y.firstElementChild.addEventListener('click', () => va(i < n ? i : i + 1)));
        x.addEventListener('pointerdown', (v) => { y0 = v.clientY - n * 46; x.dataset.tire = ''; x.setPointerCapture(v.pointerId); });
        x.addEventListener('pointermove', (v) => { if (y0 !== null) va(Math.round((v.clientY - y0) / 46)); });
        const lache = () => { y0 = null; delete x.dataset.tire; };
        x.addEventListener('pointerup', lache);
        x.addEventListener('pointercancel', lache);
        x.addEventListener('keydown', (v) => { const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1, Home: -7, End: 7 }[v.key]; if (d) { v.preventDefault(); va(n + d); } });
        go.addEventListener('click', () => { e.textContent = `C’est rangé : ${n} de plus chez toi.`; go.textContent = 'Rangé'; go.disabled = true; });
        root.querySelector('.ch').addEventListener('click', () => { e.textContent = n > 3 ? 'Revue de projet : tu as tout.' : 'Point budget, avec tes cahiers.'; });
        root.querySelector('.re').addEventListener('click', lit);
        lit();
      },
    },
    {
      id: 'pellicule', name: 'Trois photos d’affilée', idea: 'Le déclencheur ne quitte pas le pouce : stock, armoire, bureau. Les doublons ne comptent qu’une fois.',
      html: fix(`<div class="v">${[VU, PLACARD, TABLE].map((l, i) => `<div${i ? ' hidden' : ''}>${vue(l)}</div>`).join('')}<p></p></div><div class="f" aria-label="Photos prises" role="group">${'<button disabled></button>'.repeat(3)}</div><div class="n"><output>0</output><p role="status"></p></div><div class="d0"><button class="fc">Choisir un fichier</button><button class="cl" aria-label="Prendre une photo"><i></i></button><button class="ok" disabled>Ranger</button></div>`),
      css: `${C}
${SC}
.v { position: relative; flex: none; background: var(--ink); }
.v > div { animation: en 300ms var(--ease); }
.v p { position: absolute; left: 12px; top: 10px; padding: 3px 10px; border-radius: 13px; background: var(--ink); color: var(--surface); font-weight: 600; }
.v.fl::after { content: ""; position: absolute; inset: 0; background: var(--surface); animation: fl 300ms both; }
.f { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 14px 10px; background: var(--ink); background-image: radial-gradient(circle, var(--surface) 2.5px, transparent 3px), radial-gradient(circle, var(--surface) 2.5px, transparent 3px); background-size: 14px 14px; background-position: 0 0, 0 100%; background-repeat: repeat-x; }
.f button { height: 86px; background: color-mix(in srgb, var(--surface) 16%, var(--ink)); overflow: hidden; }
.f button:disabled { cursor: default; }
.f button svg { animation: ch 420ms cubic-bezier(.3, 1.2, .4, 1); transform-origin: 50% 0; }
.f button:focus-visible { outline: 3px solid var(--surface); }
.n { flex: 1; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 14px; padding: 0 18px; }
.n output { font-size: 58px; font-weight: 700; line-height: 1; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
.n p { font-size: 15px; line-height: 1.25; }
.d0 { display: grid; grid-template-columns: 1fr 74px 1fr; align-items: center; gap: 10px; padding: 0 16px 14px; }
.fc { font-size: 14px; line-height: 1.2; }
.cl { width: 74px; height: 74px; border: 5px solid var(--ink); border-radius: 50%; }
.cl i { display: block; width: 54px; height: 54px; margin: auto; border-radius: 50%; background: var(--accent); transition: transform 110ms; }
.cl:active i { transform: scale(.8); }
.cl:disabled { opacity: .35; cursor: default; }
.ok { height: 50px; font-size: 14px; border-radius: var(--r); background: var(--ink); color: var(--surface); font-weight: 600; text-align: center; }
.ok:disabled { background: var(--sunken); color: var(--muted); cursor: default; }
@keyframes en { from { transform: translateX(50px); opacity: 0; } }
@keyframes fl { to { opacity: 0; } }
@keyframes ch { from { transform: translateY(-210px) scale(3); } }`,
      js(root) {
        const L = [['Cahiers', 'Colle', 'Papier', 'Marqueurs', 'Stylos', 'Craie', 'Gomme'], ['Classeur', 'Trombones', 'Ruban adhésif', 'Cartouche'], ['Stylos', 'Craie']], ou = ['Le stock', 'L’armoire', 'Le bureau'];
        const v = root.querySelector('.v'), vues = [...v.querySelectorAll('div')], leg = v.querySelector('p'), f = [...root.querySelectorAll('.f button')], n = root.querySelector('output'), e = root.querySelector('[role=status]'), cl = root.querySelector('.cl'), ok = root.querySelector('.ok'), fc = root.querySelector('.fc');
        const pris = new Set();
        let t = 0, fini = false;
        const vus = () => new Set([...pris].flatMap((i) => L[i]));
        const suite = () => [0, 1, 2].find((i) => !pris.has(i));
        const peint = (m) => {
          const s = suite();
          vues.forEach((x, i) => { x.hidden = i !== (s ?? 2); });
          leg.textContent = s === undefined ? 'Tout est pris' : ou[s];
          cl.disabled = fc.disabled = s === undefined;
          ok.disabled = !pris.size;
          ok.textContent = fini ? 'Recommencer' : 'Ranger';
          n.textContent = vus().size;
          f.forEach((b, i) => { b.disabled = !pris.has(i) || fini; if (!pris.has(i)) b.replaceChildren(); b.setAttribute('aria-label', pris.has(i) ? `${ou[i]}, jeter cette photo` : 'Emplacement vide'); });
          e.textContent = m || 'Vise et appuie. Tu peux en prendre trois.';
        };
        const prend = () => {
          const s = suite();
          if (s === undefined) return;
          const avant = vus(), neufs = L[s].filter((x) => !avant.has(x)), dbl = L[s].filter((x) => avant.has(x));
          f[s].replaceChildren(vues[s].firstElementChild.cloneNode(true));
          pris.add(s);
          v.classList.remove('fl'); void v.offsetWidth; v.classList.add('fl');
          peint(neufs.length ? `${neufs.slice(0, neufs.length > 4 ? 3 : 4).map((x, i) => (i ? x.toLowerCase() : x)).join(', ')}${neufs.length > 4 ? ` et ${neufs.length - 3} autres` : ''}.` : `${dbl.join(' et ')} : déjà vus, rien en double.`);
        };
        cl.addEventListener('click', prend);
        fc.addEventListener('click', prend);
        f.forEach((b, i) => b.addEventListener('click', () => { pris.delete(i); peint(`${ou[i]} : photo jetée.`); cl.focus({ preventScroll: true }); }));
        ok.addEventListener('click', () => { if (fini) { fini = false; pris.clear(); peint(); return; } fini = true; const k = vus().size; peint(`${k} produits rangés dans l’inventaire.`); cl.disabled = fc.disabled = true; });
        peint();
        t = setTimeout(prend, 700);
        cl.addEventListener('pointerdown', () => clearTimeout(t));
        return () => clearTimeout(t);
      },
    },
    {
      id: 'legende', name: 'La légende', idea: 'La photo se raconte en trois phrases. On touche le mot qui sonne faux et on le corrige sur place.',
      html: fix(`<div class="po"><div class="im">${vue(VU)}</div></div><p class="tx">Je vois ${[['6 cahiers', '12 cahiers', '4 cahiers'], ['de la colle', 'du scotch'], ['du papier', 'du carton'], ['4 marqueurs', '3 marqueurs']].map((m) => `<button data-m="${m.join('|')}">${m[0]}</button>`).join(', ')} et <button data-m="2 stylos|des stylos verts">2 stylos</button>. Peut-être <button class="pe" data-m="de la craie|du feutre">de la craie</button>. Et <button class="no" data-m="un pot|de la gomme|des punaises">un pot</button> que je ne reconnais pas.</p><div class="ch" role="group" aria-label="Corriger"></div><div class="b"><button class="re">Refaire</button><button class="go">Mettre dans l’inventaire</button></div><p class="e" role="status"></p>`),
      css: `${C}
${SC}
.fix { padding: 14px 18px 8px; }
.po { align-self: center; width: 208px; padding: 9px 9px 26px; background: var(--surface); border: 1.5px solid var(--ink); rotate: -2.5deg; }
.im { background: var(--ink); }
.dev .po { animation: so 460ms cubic-bezier(.2, .9, .3, 1); }
.dev .im svg { animation: dev 1300ms 240ms both; }
.tx { flex: 1; margin-top: 14px; font-size: 20px; line-height: 32px; letter-spacing: -.01em; }
.tx button { display: inline-block; min-width: 44px; min-height: 44px; margin: -6px 0; padding: 0 1px; font-weight: 700; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; letter-spacing: inherit; }
.tx .pe { text-decoration-style: dashed; } .tx .no { text-decoration: underline wavy 1.5px var(--alert); }
.tx .ot { font-weight: 400; text-decoration: line-through 2px; }
.tx .la { background: var(--ink); color: var(--surface); text-decoration: none; border-radius: 4px; }
.dev .tx { animation: ecrit 1100ms 700ms steps(6) both; }
.ch { display: flex; flex-wrap: wrap; align-content: flex-end; gap: 6px; height: 96px; }
.ch button { flex: none; padding: 0 13px; border: 1.5px solid var(--ink); border-radius: 23px; font-weight: 600; white-space: nowrap; animation: mo 200ms var(--ease) both; }
.ch button:focus-visible { outline-offset: -4px; }
.ch input { width: 118px; min-height: 44px; flex: none; padding: 0 12px; border: 1.5px dashed var(--ink); border-radius: 23px; background: none; font-size: 15px; }
.b { display: grid; grid-template-columns: auto 1fr; gap: 14px; margin-top: 8px; }
.b .re { font-weight: 600; }
.b .go { padding: 0 8px; }
.e { min-height: 28px; padding-top: 6px; font-size: 14px; }
@keyframes so { from { transform: translateY(-190px); } }
@keyframes dev { from { opacity: 0; } }
@keyframes ecrit { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes mo { from { transform: translateY(12px); opacity: 0; } }`,
      js(root) {
        const doc = root.ownerDocument, fx = root.querySelector('.fix'), tx = root.querySelector('.tx'), m = [...tx.querySelectorAll('button')], ch = root.querySelector('.ch'), e = root.querySelector('.e'), go = root.querySelector('.go');
        let t = 0;
        const dit = () => { const n = m.filter((b) => !b.matches('.ot') && b.textContent !== 'un pot').length; go.disabled = !n; e.textContent = `${n} produits prêts. Le pot sans nom reste dehors.`; if (!m.some((b) => b.textContent === 'un pot' && !b.matches('.ot'))) e.textContent = `${n} produits prêts.`; };
        const ferme = () => { m.forEach((b) => b.classList.remove('la')); ch.replaceChildren(); };
        const ouvre = (b) => {
          ferme();
          b.classList.add('la');
          const fin = (x) => { if (x) { b.textContent = x; b.classList.remove('ot'); b.classList.toggle('no', x === 'un pot'); } ferme(); dit(); b.focus({ preventScroll: true }); };
          const btn = (x, f) => { const y = doc.createElement('button'); y.textContent = x; y.addEventListener('click', f); return y; };
          const i = doc.createElement('input');
          i.placeholder = 'autre';
          i.setAttribute('aria-label', 'Écrire autre chose');
          i.addEventListener('keydown', (v) => { if (v.key === 'Enter') fin(i.value.trim()); if (v.key === 'Escape') fin(''); });
          ch.append(...b.dataset.m.split('|').filter((x) => x !== b.textContent || b.matches('.ot')).map((x) => btn(x, () => fin(x))), ...(b.matches('.ot') ? [] : [btn('Enlever', () => { b.classList.add('ot'); fin(''); })]), i);
        };
        m.forEach((b) => b.addEventListener('click', () => (b.matches('.la') ? ferme() : ouvre(b))));
        const lit = () => { clearTimeout(t); ferme(); m.forEach((b) => { b.textContent = b.dataset.m.split('|')[0]; b.classList.remove('ot'); }); m.at(-1).classList.add('no'); fx.classList.remove('dev'); void fx.offsetWidth; fx.classList.add('dev'); t = setTimeout(() => fx.classList.remove('dev'), 1900); dit(); };
        root.querySelector('.re').addEventListener('click', lit);
        go.addEventListener('click', () => { const n = e.textContent.match(/^\d+/)?.[0]; ferme(); if (n) e.textContent = `C’est rangé : ${n} produits.`; go.disabled = true; });
        lit();
        return () => clearTimeout(t);
      },
    },
    {
      id: 'difference', name: 'Depuis dimanche', idea: 'La nouvelle photo se compare à la dernière. On ne te montre que ce qui est arrivé et ce qui a disparu.',
      html: fix((() => {
        const L = [['Cahiers', '6', 'r', 'cahiers', 12, 62, 66], ['Colle', '2 tubes', 'n', 'colle', 90, 54, 66], ['Papier', '200 feuilles', 'r', 'papier', 162, 66, 66], ['Marqueurs', '4', 'n', 'marqueurs', 20, 152, 82], ['Cartouche', '1 pièce', 'p', 'cartouche', 110, 152, 82], ['Ruban adhésif', '4 rouleaux', 'p', 'ruban', 234, 66, 54], ['Stylos', '2', 'n', 'stylos', 212, 176, 62]];
        const li = (c, s) => L.filter((x) => x[2] === c).map((x) => `<li><label><input type="checkbox" data-i="${L.indexOf(x)}" checked><i aria-hidden="true">${s}</i><b>${x[0]}</b><span>${x[1]}</span></label></li>`).join('');
        return `<div class="z" data-v="ap">${vue(L).replace(/data-i="(\d)"/g, (m, i) => `data-i="${i}" data-c="${L[i][2]}"`)}<i class="vo"></i></div><fieldset><legend class="sr">Quelle photo</legend><label><input type="radio" name="ma-v" value="av">Dimanche</label><label><input type="radio" name="ma-v" value="ap" checked>Aujourd’hui</label></fieldset><div class="l"><section><h3>Arrivés</h3><ul>${li('n', '+')}</ul></section><section><h3>Partis</h3><ul>${li('p', '−')}</ul></section></div><button class="go"></button><div class="r"><button class="re">Reprendre la photo</button><p role="status"></p></div>`;
      })()),
      css: `${C}
${SC}
.z { position: relative; flex: none; height: 256px; overflow: hidden; }
.o > g { transition: transform 420ms cubic-bezier(.3, 1.4, .5, 1), opacity 240ms; transform-origin: 24px 44px; }
[data-v=ap] [data-c=r] > g { opacity: .3; }
[data-v=ap] [data-c=p] > g, [data-v=av] [data-c=n] > g { transform: scale(.2); opacity: 0; }
.o.non > g { opacity: .3 !important; }
.vo { position: absolute; inset: 0 auto 0 0; width: 5px; background: var(--ink); visibility: hidden; }
.lit .vo { animation: vo 800ms cubic-bezier(.5, 0, .3, 1); }
fieldset { display: grid; grid-template-columns: 1fr 1fr; border-block: 1.5px solid var(--ink); }
legend { position: absolute; }
fieldset label { display: grid; place-items: center; min-height: 46px; font-weight: 600; cursor: pointer; }
fieldset label:has(:checked) { background: var(--ink); color: var(--surface); }
fieldset label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -5px; }
fieldset input { position: absolute; opacity: 0; }
.l { flex: 1; display: grid; grid-template-columns: 1fr 1fr; }
section { padding: 12px 6px 0 16px; }
section + section { border-left: 1px solid var(--line); }
h3 { font-size: 15px; font-weight: 500; }
li label { display: grid; grid-template-columns: 22px 1fr; align-content: center; min-height: 47px; line-height: 1.12; cursor: pointer; }
li input { position: absolute; opacity: 0; }
li i { grid-row: span 2; font-style: normal; font-size: 24px; font-weight: 700; line-height: 34px; }
li b { font-size: 17px; }
li span { font-size: 14px; }
li label:has(input:not(:checked)) b { text-decoration: line-through 2px; font-weight: 400; }
li label:has(input:not(:checked)) i { visibility: hidden; }
li label:has(:focus-visible) { outline: 3px solid var(--accent); }
.go { margin: 0 16px; }
.r { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 50px; padding: 0 16px; font-size: 14px; }
.re { flex: none; font-weight: 600; }
.r p { text-align: right; line-height: 1.2; }
@keyframes vo { from { left: 0; visibility: visible; } to { left: 100%; visibility: visible; } }`,
      js(root) {
        const z = root.querySelector('.z'), go = root.querySelector('.go'), e = root.querySelector('[role=status]'), c = [...root.querySelectorAll('[type=checkbox]')], r = [...root.querySelectorAll('[type=radio]')];
        let t = [];
        const va = (v) => { z.dataset.v = v; r.forEach((x) => { x.checked = x.value === v; }); };
        const compte = () => {
          const n = c.filter((x) => x.checked).length;
          c.forEach((x) => root.querySelector(`.o[data-i="${x.dataset.i}"]`).classList.toggle('non', !x.checked && x.closest('section').matches(':first-child')));
          go.disabled = !n;
          go.textContent = n ? `Noter ${n > 1 ? `les ${n} changements` : 'ce changement'}` : 'Rien n’a changé';
        };
        const lit = () => {
          t.forEach(clearTimeout);
          c.forEach((x) => { x.checked = true; });
          e.textContent = '';
          va('av');
          z.classList.remove('lit'); void z.offsetWidth; z.classList.add('lit');
          t = [setTimeout(() => va('ap'), 520), setTimeout(() => z.classList.remove('lit'), 900)];
          compte();
        };
        r.forEach((x) => x.addEventListener('change', () => { t.forEach(clearTimeout); va(x.value); }));
        c.forEach((x) => x.addEventListener('change', () => { e.textContent = ''; compte(); }));
        go.addEventListener('click', () => { const a = c.slice(0, 3).filter((x) => x.checked).length, p = c.slice(3).filter((x) => x.checked).length; e.textContent = `Inventaire à jour : ${a} de plus, ${p} de moins.`; go.disabled = true; go.textContent = 'C’est noté'; });
        root.querySelector('.re').addEventListener('click', lit);
        lit();
        return () => t.forEach(clearTimeout);
      },
    },
  ],
};

const PRIM = { budget: 'graphe', formation: 'doc', collecte: 'boite', veille: 'note', cloture: 'coche', recrutement: 'bulle', enquete: 'crayon', salon: 'agenda', campagne: 'dossier', tournee: 'rouleau', audit: 'doc' };
const prim = (id) => `<svg class="d" viewBox="0 0 48 48" aria-hidden="true">${FORMES[PRIM[id]]}</svg>`;
// Team highlights, months counted from September: name, drawing, first and last month, level in December and in January (3 full, 2 starting, 1 ending, 0 none), which note to open.
const TEMPS = [['Budget', 'budget', 0, 7, 3, 3, 'Revue de projet'], ['Formation', 'formation', 1, 7, 3, 3, 'Guide des formateurs'], ['Collecte', 'collecte', 0, 6, 3, 3, 'Synthèse de collecte'], ['Veille', 'veille', 2, 5, 3, 3, 'Synthèse de collecte'], ['Clôture', 'cloture', 2, 5, 3, 3, 'En fin de mois, telle quelle'], ['Recrutement', 'recrutement', 2, 6, 3, 3, 'Au point du matin'], ['Enquête', 'enquete', 0, 7, 3, 3, 'Questions à relire'], ['Salon', 'salon', 2, 6, 2, 3, 'Synthèse du salon'], ['Campagne', 'campagne', 0, 3, 1, 0, 'Bilan de campagne'], ['Tournée', 'tournee', 1, 3, 1, 0, 'Dans le bilan de campagne'], ['Audit', 'audit', 4, 8, 0, 2, 'En début de mois, avec la veille']];
const NIV = ['', 'Se termine', 'Démarre', 'Bat son plein'];
const MOIS = ['septembre', 'octobre', 'novembre', 'décembre', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août'];
const de = (m) => `${/^[ao]/.test(m) ? 'D’' : 'De '}${m}`;
const duree = (s) => `${de(MOIS[s[2]])} à ${MOIS[s[3]]}`;
const donnees = (s) => `data-n="${s[0]}" data-a="${s[4]}" data-b="${s[5]}" data-d="${duree(s)}" data-r="${s[6]}"`;

const saisonnalite = {
  id: 'temps-forts', name: 'Temps forts', size: 'm', trigger: 'touche un produit, puis passe de décembre à janvier',
  spec: 'Mois courant et suivant, deux listes en colonnes (nom et niveau d’activité), chaque ligne cliquable, sources en fin de page. Surlignage de l’élément désigné.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Deux colonnes, décembre et janvier, avec le niveau sous chaque nom.',
      html: tel(`<div class="p"><h2>En cours</h2><p class="e" role="status">Touche un sujet pour voir une fiche.</p><div class="c">${[4, 5].map((k) => `<section><h3>${k === 4 ? 'Décembre' : 'Janvier'}</h3><ul>${TEMPS.filter((s) => s[k]).map((s) => `<li><button${s[0] === 'Budget' && k === 4 ? ' class="la"' : ''} data-n="${s[0]}" data-r="${s[6]}"><b>${s[0]}</b><small>${NIV[s[k]]}</small></button></li>`).join('')}</ul></section>`).join('')}</div><p class="so">Source : calendrier de l’équipe.</p></div>`),
      css: `${C}
.p { padding: 12px 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
.e { min-height: 20px; color: var(--muted); }
.c { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 8px; }
h3 { padding-bottom: 6px; border-bottom: 1.5px solid var(--ink); font-size: 17px; }
li button { display: block; width: 100%; min-height: 44px; line-height: 1.2; border-bottom: 1px solid var(--line); }
li b { display: block; font-weight: 600; }
li small { font-size: 14px; color: var(--muted); }
li button:hover b { text-decoration: underline; }
.la { animation: la 1800ms 300ms; }
.so { margin-top: 10px; font-size: 14px; color: var(--muted); }
@keyframes la { 15%, 60% { background: color-mix(in srgb, var(--accent) 28%, transparent); } }`,
      js(root) {
        const e = root.querySelector('.e'), b = [...root.querySelectorAll('button')];
        b.forEach((x) => x.addEventListener('click', () => { b.forEach((y) => y.classList.remove('la')); void x.offsetWidth; x.classList.add('la'); e.textContent = `${x.dataset.n} : ${x.dataset.r.toLowerCase()}.`; root.querySelector('.tel').scrollTo({ top: 0 }); }));
      },
    },
    {
      id: 'roue', name: 'Roue de l’année', idea: 'Un disque de douze mois qu’on fait tourner sous un repère. Chaque anneau est un sujet : on voit quand il arrive et quand il part.',
      html: fix(`<div class="w" role="slider" tabindex="0" aria-label="Mois" aria-valuemin="0" aria-valuemax="11"><svg class="ro" viewBox="-160 -160 320 320" aria-hidden="true">${MOIS.map((m, i) => `<g transform="rotate(${i * 30})"><path class="tr" d="M0-60V-138" transform="rotate(15)"/><text y="-145" text-anchor="middle">${m.slice(0, m[0] === 'j' && m[1] === 'u' ? 5 : 3)}</text></g>`).join('')}${TEMPS.map((s, i) => { const r = 135 - i * 7, p = (a) => `${(r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(1)}`, a = s[2] * 30 - 13, b = s[3] * 30 + 13; return `<path class="ar" data-i="${i}" d="M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}"/>`; }).join('')}</svg><i></i><b></b></div><div class="t"><button aria-label="Mois d’avant">‹</button><h2 aria-live="polite"></h2><button aria-label="Mois d’après">›</button></div><div class="l">${TEMPS.map((s, i) => `<button aria-pressed="false" data-i="${i}" data-de="${s[2]}" data-a="${s[3]}" data-d="${duree(s)}" data-r="${s[6]}">${s[0]}</button>`).join('')}</div><p class="e" role="status"></p>`),
      css: `${C}
.w { position: relative; flex: none; width: min(326px, 100% - 8px); aspect-ratio: 1; margin: 8px auto 0; border-radius: 50%; touch-action: none; cursor: grab; user-select: none; -webkit-user-select: none; }
.w:focus-visible { outline-offset: -2px; }
.ro { display: block; width: 100%; height: 100%; transform: rotate(calc(var(--m) * -30deg)); }
.w:not([data-tire]) .ro { transition: transform 620ms cubic-bezier(.3, 1.25, .4, 1); }
.ro text { font-size: 13px; font-weight: 600; fill: var(--ink); }
.tr { stroke: var(--line); }
.ar { fill: none; stroke: color-mix(in srgb, var(--ink) 20%, var(--surface)); stroke-width: 5; transition: stroke 260ms, stroke-width 160ms; }
.ar.on { stroke: var(--accent); }
.ar.la { stroke: var(--ink); stroke-width: 7; }
.w i { position: absolute; left: 50%; top: 24px; width: 3px; height: 82px; margin-left: -1.5px; background: var(--alert); }
.w b { position: absolute; left: 50%; top: 50%; translate: -50% -50%; font-size: 40px; letter-spacing: -.04em; }
.t { display: grid; grid-template-columns: 52px 1fr 52px; align-items: center; padding: 0 10px; text-align: center; }
.t button { font-size: 30px; text-align: center; }
h2 { font-size: 22px; letter-spacing: -.02em; }
.l { flex: 1; display: flex; flex-wrap: wrap; align-content: flex-start; justify-content: center; gap: 0 16px; padding: 0 16px; }
.l button { font-size: 16px; font-weight: 600; }
.l button::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: 6px; border-radius: 50%; background: var(--accent); }
.l [aria-pressed=true] { text-decoration: underline 2px; text-underline-offset: 5px; }
.l [aria-pressed=true]::before { background: var(--ink); }
.e { min-height: 50px; padding: 4px 20px 12px; font-size: 14px; text-align: center; }`,
      js(root) {
        const noms = ['septembre', 'octobre', 'novembre', 'décembre', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août'];
        const w = root.querySelector('.w'), c = w.querySelector('b'), h = root.querySelector('h2'), b = [...root.querySelectorAll('.l button')], ar = [...root.querySelectorAll('.ar')], mois = [...root.querySelectorAll('.ro text')], e = root.querySelector('.e');
        let m = 3, la = null, a0 = 0, m0 = 0, tire = false;
        // m keeps counting past a year so the disc never spins back.
        const va = (n, libre) => {
          m = n;
          w.style.setProperty('--m', m);
          // Labels on the lower half turn over, so no month is read upside down.
          mois.forEach((x, i) => { const a = ((((i - m) * 30) % 360) + 360) % 360; x.setAttribute('transform', a > 90 && a < 270 ? 'rotate(180 0 -149.5)' : ''); });
          if (libre) return;
          const k = ((Math.round(m) % 12) + 12) % 12, v = b.filter((x) => { const on = +x.dataset.de <= k && k <= +x.dataset.a; x.hidden = !on; ar[x.dataset.i].classList.toggle('on', on); return on; });
          if (la && la.hidden) la = null;
          b.forEach((x) => { x.setAttribute('aria-pressed', x === la); ar[x.dataset.i].classList.toggle('la', x === la); });
          c.textContent = v.length;
          h.textContent = noms[k][0].toUpperCase() + noms[k].slice(1);
          w.setAttribute('aria-valuenow', k);
          w.setAttribute('aria-valuetext', `${noms[k]}, ${v.length} produits`);
          e.textContent = la ? `${la.dataset.d}. ${la.dataset.r}.` : v.length ? 'Touche un nom pour suivre son anneau.' : 'Aucun des produits de cette page. Ils reviennent en septembre.';
        };
        root.querySelectorAll('.t button').forEach((x, i) => x.addEventListener('click', () => va(Math.round(m) + (i ? 1 : -1))));
        b.forEach((x) => x.addEventListener('click', () => { la = la === x ? null : x; va(m); }));
        w.addEventListener('keydown', (v) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[v.key]; if (d) { v.preventDefault(); va(Math.round(m) + d); } });
        const angle = (v) => { const r = w.getBoundingClientRect(); return Math.atan2(v.clientY - r.y - r.height / 2, v.clientX - r.x - r.width / 2) * 6 / Math.PI; };
        w.addEventListener('pointerdown', (v) => { tire = true; a0 = angle(v); m0 = m; w.dataset.tire = ''; w.setPointerCapture(v.pointerId); });
        w.addEventListener('pointermove', (v) => { if (!tire) return; const a = angle(v); let d = a - a0; if (d > 6) d -= 12; if (d < -6) d += 12; a0 = a; m0 -= d; va(m0, true); });
        const lache = () => { if (!tire) return; tire = false; delete w.dataset.tire; va(Math.round(m)); };
        w.addEventListener('pointerup', lache);
        w.addEventListener('pointercancel', lache);
        va(3);
      },
    },
    {
      id: 'frise', name: 'Jusqu’à quand', idea: 'Une ligne par sujet, un trait qui court sur l’année. Le plus près de finir est en haut : on sait par quoi commencer.',
      html: fix(`<div class="h"><h2>En cours</h2><div class="sg" role="group" aria-label="Mois"><button aria-pressed="true">Décembre</button><button aria-pressed="false">Janvier</button></div></div><div class="g"><i class="ba" aria-hidden="true"></i><p class="mo" aria-hidden="true"><span></span>${[...'SONDJFMAMJJA'].map((x) => `<b>${x}</b>`).join('')}</p><ul>${[...TEMPS].sort((a, b) => a[3] - b[3] || a[2] - b[2]).map((s, i) => `<li><button aria-expanded="false" ${donnees(s)} style="--d:${s[2]};--l:${s[3] - s[2] + 1};--i:${i}"><span>${s[0]}</span><i></i></button><div class="a"><p></p></div></li>`).join('')}</ul></div>`),
      css: `${C}
.h { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px 8px 16px; }
h2 { font-size: 23px; letter-spacing: -.025em; }
.sg { display: grid; grid-template-columns: 96px 80px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.sg button { text-align: center; font-weight: 600; }
.sg button:focus-visible { outline-offset: -5px; }
.sg [aria-pressed=true] { background: var(--ink); color: var(--surface); }
.g { position: relative; flex: 1; min-height: 0; overflow: auto; scrollbar-width: none; --w: 16px; }
.g > ul { position: relative; }
.ba { position: absolute; left: calc(118px + var(--m, 3) * var(--w)); top: 0; width: var(--w); height: 100%; min-height: 500px; background: color-mix(in srgb, var(--accent) 24%, var(--surface)); transition: left 380ms cubic-bezier(.3, 1.3, .4, 1); }
.mo { position: relative; display: grid; grid-template-columns: 118px repeat(12, var(--w)); height: 24px; font-size: 13px; line-height: 24px; text-align: center; }
.mo b { font-weight: 600; }
li { border-top: 1px solid var(--line); }
li button { position: relative; display: block; width: 100%; height: 44px; padding-left: 16px; }
li button:focus-visible { outline-offset: -3px; }
li button span { font-size: 15px; font-weight: 600; }
li button i { position: absolute; left: calc(118px + var(--d) * var(--w)); top: 15px; width: calc(var(--l) * var(--w)); height: 14px; border-radius: 7px; background: var(--accent); transform-origin: 0 50%; animation: court 560ms calc(var(--i) * 40ms) cubic-bezier(.2, .8, .2, 1) backwards; transition: background-color 200ms; }
.fin i { background: var(--alert) !important; }
.non span { color: var(--muted); font-weight: 400 !important; }
.non i { background: none !important; border: 1.5px solid var(--muted); }
.a { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 220ms var(--ease), visibility 220ms; }
.a p { min-height: 0; padding: 0 16px; overflow: hidden; background: var(--surface); font-size: 14px; line-height: 21px; }
.a p::after { content: ""; display: block; height: 8px; }
[aria-expanded=true] + .a { grid-template-rows: 1fr; visibility: visible; }
@keyframes court { from { transform: scaleX(0); } }`,
      js(root) {
        const g = root.querySelector('.g'), s = [...root.querySelectorAll('.sg button')], b = [...root.querySelectorAll('li button')];
        const niv = ['En pause', 'Dernières semaines', 'Ça commence', 'Temps fort'];
        const va = (k) => {
          s.forEach((x, i) => x.setAttribute('aria-pressed', i === k));
          g.style.setProperty('--m', 3 + k);
          b.forEach((x) => { const n = +(k ? x.dataset.b : x.dataset.a); x.className = n ? (n === 1 ? 'fin' : '') : 'non'; x.nextElementSibling.firstElementChild.textContent = `${niv[n]}. ${x.dataset.d}. ${x.dataset.r}.`; x.setAttribute('aria-label', `${x.dataset.n}, ${niv[n].toLowerCase()}`); });
        };
        s.forEach((x, i) => x.addEventListener('click', () => va(i)));
        b.forEach((x) => x.addEventListener('click', () => { const v = x.getAttribute('aria-expanded') !== 'true'; b.forEach((y) => y.setAttribute('aria-expanded', y === x && v)); }));
        va(0);
      },
    },
    {
      id: 'guichet', name: 'Le comptoir', idea: 'Les sujets du mois, posés sur le comptoir. On remplit son plateau et on repart avec une idée de fiche.',
      html: fix(`<div class="st"><button class="m" aria-label="Passer en janvier"><b></b></button></div><div class="g">${TEMPS.map((s) => `<button aria-pressed="false" ${donnees(s)}><span class="im">${prim(s[1])}</span><b>${s[0]}</b><small></small></button>`).join('')}</div><div class="p"><div class="v" aria-hidden="true"></div><p role="status"></p><button class="vi" hidden>Vider</button></div>`),
      css: `${C}
.st { position: relative; z-index: 1; height: 74px; flex: none; }
.st::before { content: ""; position: absolute; inset: 0 0 auto; height: var(--h, 74px); background: repeating-linear-gradient(90deg, var(--accent) 0 34px, var(--surface) 34px 68px); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 12px), 95% 100%, 90% calc(100% - 12px), 85% 100%, 80% calc(100% - 12px), 75% 100%, 70% calc(100% - 12px), 65% 100%, 60% calc(100% - 12px), 55% 100%, 50% calc(100% - 12px), 45% 100%, 40% calc(100% - 12px), 35% 100%, 30% calc(100% - 12px), 25% 100%, 20% calc(100% - 12px), 15% 100%, 10% calc(100% - 12px), 5% 100%, 0 calc(100% - 12px)); transition: height 340ms cubic-bezier(.6, 0, .2, 1); }
.st.bas::before { height: 456px; }
.m { position: absolute; z-index: 1; left: 50%; top: 9px; translate: -50% 0; padding: 0 18px; border: 2px solid var(--ink); border-radius: 4px; background: var(--surface); font-size: 18px; white-space: nowrap; }
.m::after { content: " ›"; }
.g { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: 1fr; gap: 6px; padding: 4px 8px 8px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 30%, var(--surface)); }
.g button { position: relative; display: grid; justify-items: center; align-content: end; gap: 0; padding: 0 2px 4px; border: 2px solid var(--ink); border-top: 0; border-radius: 0 0 5px 5px; font-size: 14px; line-height: 1.15; text-align: center; background: linear-gradient(transparent 36%, var(--surface) 36%); }
.g .im { width: 46px; transition: transform 300ms cubic-bezier(.3, 1.6, .5, 1), opacity 160ms; }
.g button:hover .im { transform: translateY(-5px) rotate(-7deg); }
.g [aria-pressed=true] .im { transform: translateY(40px) scale(.3); opacity: 0; transition: transform 260ms cubic-bezier(.6, -.3, .9, .5), opacity 100ms 160ms; }
.g small { font-size: 13px; }
.g .q2 small, .g .q1 small { font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 3px; }
.g .q1 small { text-decoration-color: var(--alert); }
.p { position: relative; display: flex; align-items: center; gap: 12px; height: 112px; flex: none; padding: 0 14px; border-top: 3px solid var(--ink); }
.v { position: relative; flex: none; display: flex; align-items: flex-end; justify-content: center; width: 112px; height: 88px; padding-bottom: 24px; }
.v::after { content: ""; position: absolute; left: 0; right: 0; bottom: 8px; height: 18px; border: 2px solid var(--ink); border-radius: 3px 3px 12px 12px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 60%, var(--surface)); }
.v:empty::before { content: "Ton plateau"; align-self: flex-end; font-size: 13px; line-height: 2; }
.v .d { flex: none; width: 40px; margin: 0 -7px; animation: tombe 380ms 160ms cubic-bezier(.4, 1.5, .6, 1) backwards; }
.p p { flex: 1; font-size: 15px; line-height: 1.25; font-weight: 600; }
.vi { font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; min-width: 44px; }
@keyframes tombe { from { transform: translateY(-70px) rotate(40deg); opacity: 0; } }`,
      js(root) {
        const st = root.querySelector('.st'), m = root.querySelector('.m'), b = [...root.querySelectorAll('.g button')], v = root.querySelector('.v'), e = root.querySelector('[role=status]'), vi = root.querySelector('.vi');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let k = 0, t = 0;
        const mots = ['', 'se termine', 'démarre', 'en cours'];
        const plateau = () => {
          const p = b.filter((x) => x.getAttribute('aria-pressed') === 'true');
          b.forEach((x) => { const d = [...v.children].find((y) => y.dataset.n === x.dataset.n), on = p.includes(x); if (on && !d) { const c = x.querySelector('.d').cloneNode(true); c.dataset.n = x.dataset.n; v.append(c); } if (!on) d?.remove(); });
          vi.hidden = !p.length;
          e.textContent = p.length ? `${p.at(-1).dataset.r}.` : 'Touche ce qui t’intéresse.';
        };
        const pose = () => {
          m.firstElementChild.textContent = k ? 'En janvier' : 'En décembre';
          m.setAttribute('aria-label', k ? 'En janvier, revenir à décembre' : 'En décembre, passer en janvier');
          b.forEach((x) => { const n = +(k ? x.dataset.b : x.dataset.a); x.hidden = !n; x.className = `q${n}`; x.querySelector('small').textContent = mots[n]; if (!n) x.setAttribute('aria-pressed', false); });
          plateau();
        };
        m.addEventListener('click', () => { k = 1 - k; clearTimeout(t); st.classList.add('bas'); t = setTimeout(() => { pose(); st.classList.remove('bas'); }, calme ? 0 : 360); });
        b.forEach((x) => x.addEventListener('click', () => { const on = x.getAttribute('aria-pressed') !== 'true'; if (on && v.children.length === 4) { e.textContent = 'Le plateau est plein. Vide-le ou retire un sujet.'; return; } x.setAttribute('aria-pressed', on); if (on) { v.append(Object.assign(x.querySelector('.d').cloneNode(true))); v.lastChild.dataset.n = x.dataset.n; } plateau(); if (on) e.textContent = `${x.dataset.r}.`; }));
        vi.addEventListener('click', () => { b.forEach((x) => x.setAttribute('aria-pressed', false)); plateau(); b.find((x) => !x.hidden).focus({ preventScroll: true }); });
        pose();
        return () => clearTimeout(t);
      },
    },
    {
      id: 'vite', name: 'Avant qu’il parte', idea: 'La taille du mot dit s’il faut se dépêcher. Énorme, c’est bientôt fini ; petit, tu as tout l’hiver.',
      html: fix(`<div class="h"><h2 aria-live="polite"></h2><button class="m"></button></div><div class="w">${[1, 2, 3].map((n) => `<section data-n="${n}"><h3>${['', 'Dernières semaines', 'Ça commence', 'Tranquille, tout le mois'][n]}</h3><div></div></section>`).join('')}</div><p class="e" role="status"></p><div class="re" hidden>${TEMPS.map((s) => `<button ${donnees(s)}>${s[0]}</button>`).join('')}</div>`),
      css: `${C}
.fix { padding: 14px 20px 0; }
.h { display: flex; justify-content: space-between; align-items: center; }
h2 { font-size: 17px; }
.m { font-weight: 600; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.w { flex: 1; overflow: hidden; }
section { padding: 10px 0 8px; border-top: 1.5px solid var(--ink); }
section:not(:has(button)) { display: none; }
h3 { font-size: 14px; font-weight: 500; }
section div { display: flex; flex-wrap: wrap; gap: 0 14px; }
section button { min-width: 44px; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; transition: letter-spacing 200ms; }
section button:hover { letter-spacing: 0; }
[data-n="1"] button { width: 100%; min-height: 60px; font-size: 57px; line-height: 1; letter-spacing: -.05em; }
[data-n="1"] h3 { color: var(--alert); font-weight: 700; }
[data-n="2"] button { font-size: 38px; line-height: 1.1; letter-spacing: -.04em; }
[data-n="3"] button { font-size: 21px; }
.la { text-decoration: underline 3px var(--accent); text-underline-offset: 4px; }
.e { min-height: 76px; margin: 0 -20px; padding: 14px 20px; background: var(--ink); color: var(--surface); font-size: 16px; line-height: 1.3; }`,
      js(root) {
        const h = root.querySelector('h2'), m = root.querySelector('.m'), b = [...root.querySelectorAll('.re button')], re = root.querySelector('.re'), s = [...root.querySelectorAll('section div')], e = root.querySelector('.e');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let k = 0, la = b[8];
        // A word whose season is over leaves by the side, at the size it had.
        const part = (x, a) => { const f = root.querySelector('.fix'), F = f.getBoundingClientRect(), g = x.cloneNode(true); g.inert = true; g.setAttribute('aria-hidden', true); Object.assign(g.style, a.police, { position: 'absolute', left: `${a.x - F.x - f.clientLeft}px`, top: `${a.y - F.y - f.clientTop}px`, height: `${a.height}px`, fontWeight: 700, whiteSpace: 'nowrap', pointerEvents: 'none' }); f.append(g); g.animate([{ transform: 'none' }, { transform: 'translateX(-360px)' }], { duration: 260, easing: 'cubic-bezier(.5, 0, .9, .6)' }).onfinish = () => g.remove(); };
        // A word that changes group grows or shrinks from where it stood.
        const pose = (anime) => {
          const av = new Map(b.map((x) => { const { fontSize, letterSpacing, lineHeight } = getComputedStyle(x); return [x, Object.assign(x.getBoundingClientRect(), { police: { fontSize, letterSpacing, lineHeight } })]; }));
          b.forEach((x) => { const n = +(k ? x.dataset.b : x.dataset.a); (n ? s[n - 1] : re).append(x); });
          h.textContent = k ? 'En janvier' : 'En décembre';
          m.textContent = k ? 'Décembre' : 'Et en janvier ?';
          if (anime && !calme) root.querySelectorAll('h3').forEach((x) => x.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], 360));
          if (anime && !calme) b.forEach((x, i) => { const a = av.get(x), z = x.getBoundingClientRect(); if (!z.width) { if (a.width) part(x, a); return; } x.animate(a.width ? [{ transformOrigin: '0 0', transform: `translate(${a.x - z.x}px, ${a.y - z.y}px) scale(${a.height / z.height})` }, { transformOrigin: '0 0', transform: 'none' }] : [{ transformOrigin: '0 0', opacity: 0, transform: 'scale(.4)' }, { transformOrigin: '0 0', opacity: 1, transform: 'none' }], { duration: 360, delay: 90 + i * 6, easing: 'cubic-bezier(.3, 1.1, .3, 1)', fill: 'backwards' }); });
          if (la.parentElement === re) la = root.querySelector('section button');
          dit();
        };
        const dit = () => { b.forEach((x) => x.classList.toggle('la', x === la)); e.textContent = `${la.dataset.n}. ${la.dataset.d}. ${la.dataset.r}.`; };
        b.forEach((x) => x.addEventListener('click', () => { la = x; dit(); }));
        m.addEventListener('click', () => { k = 1 - k; pose(true); });
        pose(false);
      },
    },
    {
      id: 'fils', name: 'D’un mois à l’autre', idea: 'Un fil relie décembre à janvier. Celui qui s’arrête, c’est le sujet qui s’en va ; celui qui commence, le nouveau.',
      html: fix((() => {
        const g = [...TEMPS].filter((s) => s[4]).sort((a, b) => b[4] - a[4] || a[3] - b[3]), d = [...TEMPS].filter((s) => s[5]).sort((a, b) => b[5] - a[5] || a[3] - b[3]);
        const y = (i) => 22 + i * 46;
        const fils = g.map((s, i) => { const j = d.indexOf(s); return `<path data-n="${s[0]}"${j < 0 ? ' class="fi"' : ''} pathLength="1" d="${j < 0 ? `M0 ${y(i)}h34` : `M0 ${y(i)}C50 ${y(i)} 50 ${y(j)} 100 ${y(j)}`}"/>${j < 0 ? `<circle cx="38" cy="${y(i)}" r="4"/>` : ''}`; }).join('') + d.filter((s) => !s[4]).map((s) => `<path data-n="${s[0]}" pathLength="1" d="M66 ${y(d.indexOf(s))}h34"/><circle class="ne" cx="62" cy="${y(d.indexOf(s))}" r="4"/>`).join('');
        const col = (l, k) => `<ul>${l.map((s) => `<li><button data-n="${s[0]}" data-d="${duree(s)}" data-r="${s[6]}" aria-label="${s[0]}, ${NIV[s[k]].toLowerCase()} en ${k === 4 ? 'décembre' : 'janvier'}"><b>${s[0]}</b>${s[k] < 3 ? `<small>${s[k] === 1 ? 'fin' : 'début'}</small>` : ''}</button></li>`).join('')}</ul>`;
        return `<div class="h"><h2>Décembre</h2><h2>Janvier</h2></div><div class="c">${col(g, 4)}<svg viewBox="0 0 100 460" preserveAspectRatio="none" aria-hidden="true">${fils}</svg>${col(d, 5)}</div><p class="e" role="status">Deux s’en vont, un arrive.</p>`;
      })()),
      css: `${C}
.h { display: flex; justify-content: space-between; padding: 12px 14px 6px; }
h2 { font-size: 22px; letter-spacing: -.02em; }
.c { display: grid; grid-template-columns: 112px 1fr 118px; height: 460px; padding: 0 14px; }
li { height: 46px; }
li button { display: flex; flex-direction: column; justify-content: center; width: 100%; height: 44px; line-height: 1.1; }
li b { font-size: 15px; font-weight: 600; }
li small { font-size: 13px; }
ul:last-child button { padding-left: 8px; }
svg { width: 100%; height: 460px; overflow: visible; }
path { fill: none; stroke: color-mix(in srgb, var(--accent) 60%, var(--surface)); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1; vector-effect: none; animation: file 800ms cubic-bezier(.5, 0, .2, 1) backwards; transition: stroke 160ms, stroke-width 160ms; }
path:nth-of-type(2n) { animation-delay: 120ms; }
path:nth-of-type(3n) { animation-delay: 220ms; }
.fi { stroke: var(--alert); }
circle { fill: var(--alert); animation: pt 200ms 700ms backwards; transform-box: fill-box; transform-origin: 50% 50%; }
.ne { fill: var(--accent); }
.tri path:not(.la) { stroke: var(--line); }
path.la { stroke-width: 6; stroke: var(--ink); }
.tri button:not(.la) { color: var(--muted); }
button.la b { text-decoration: underline 2px var(--accent); text-underline-offset: 4px; }
.e { flex: 1; margin-top: 8px; padding: 12px 14px; border-top: 1.5px solid var(--ink); font-size: 16px; font-weight: 600; line-height: 1.3; }
@keyframes file { from { stroke-dashoffset: 1; } }
@keyframes pt { from { transform: scale(0); } }`,
      js(root) {
        const c = root.querySelector('.c'), e = root.querySelector('.e'), t = [...c.querySelectorAll('button, path')];
        let la = '';
        c.addEventListener('click', (v) => {
          const b = v.target.closest('button');
          if (!b) return;
          la = la === b.dataset.n ? '' : b.dataset.n;
          c.classList.toggle('tri', !!la);
          t.forEach((x) => x.classList.toggle('la', x.dataset.n === la));
          e.textContent = la ? `${b.dataset.d}. ${b.dataset.r}.` : 'Deux s’en vont, un arrive.';
        });
      },
    },
    {
      id: 'tes-taches', name: 'Tes tâches d’abord', idea: 'Tes fiches, triées selon le calendrier. Quand un sujet s’arrête, un bouton le remplace et la tâche remonte.',
      html: fix(`<div class="h"><h2 aria-live="polite"></h2><div class="sg" role="group" aria-label="Mois"><button aria-pressed="true">Déc.</button><button aria-pressed="false">Janv.</button></div></div><ul>${[['revue', 'Revue de projet', 'Budget', 2, 2], ['synthese', 'Synthèse de collecte', 'Collecte, veille, salon', 2, 2], ['notes', 'Notes de réunion', 'Recrutement', 2, 2], ['guide', 'Guide d’accueil', 'Utile toute l’année', 2, 2], ['bilan', 'Bilan de campagne', 'Campagne, dernières semaines', 1, 0, 'Passer à la formation', 'Guide des formateurs', 'Formation'], ['budget', 'Point partenaires', 'Partenaires, au printemps', 0, 0, 'Passer au budget', 'Point budget', 'Budget']].map(([d, t, s, a, b, x, y, z]) => `<li data-a="${a}" data-b="${b}" data-t="${t}" data-s="${s}"${x ? ` data-x="${x}" data-y="${y}" data-z="${z}"` : ''}><div class="im">${plat(d)}</div><p><b></b><span></span></p>${x ? '<button class="ec"></button>' : ''}</li>`).join('')}</ul><p class="e" role="status"></p>`),
      css: `${C}
.h { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 16px 10px; }
h2 { font-size: 24px; line-height: 1.05; letter-spacing: -.025em; }
.sg { flex: none; display: grid; grid-template-columns: 62px 62px; border: 1.5px solid var(--ink); border-radius: 23px; overflow: hidden; }
.sg button { text-align: center; font-weight: 600; font-size: 14px; }
.sg button:focus-visible { outline-offset: -5px; }
.sg [aria-pressed=true] { background: var(--ink); color: var(--surface); }
ul { flex: 1; min-height: 0; overflow: auto; scrollbar-width: none; border-top: 1.5px solid var(--ink); }
li { position: relative; display: grid; grid-template-columns: 64px 1fr; align-items: center; gap: 0 14px; min-height: 67px; padding: 3px 16px; border-bottom: 1px solid var(--line); background: var(--surface); }
.im { position: relative; width: 56px; transition: opacity 260ms, transform 300ms var(--ease); }
li p b { display: block; font-size: 18px; line-height: 1.15; letter-spacing: -.01em; }
li p span { font-size: 14px; }
.n1 span { font-weight: 600; text-decoration: underline 2px var(--alert); text-underline-offset: 4px; }
.n0 { background: var(--sunken); }
.n0 .im { opacity: .35; transform: scale(.8); }
.n0 p b { font-weight: 500; }
.ec { grid-column: 2; justify-self: start; margin: 4px 0 6px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-weight: 600; font-size: 14px; }
.ch p b { animation: ch 340ms var(--ease); }
.e { min-height: 48px; padding: 12px 16px; font-size: 14px; border-top: 1.5px solid var(--ink); }
@keyframes ch { from { transform: translateX(24px); opacity: 0; } }`,
      js(root) {
        const ul = root.querySelector('ul'), li = [...ul.children], s = [...root.querySelectorAll('.sg button')], h = root.querySelector('h2'), e = root.querySelector('.e');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let k = 0;
        const niv = (x) => (x.dataset.fait ? 2 : +(k ? x.dataset.b : x.dataset.a));
        const pose = (m, garde) => {
          const av = new Map(li.map((x) => [x, x.getBoundingClientRect().top]));
          li.forEach((x) => {
            const n = niv(x), f = x.dataset.fait, ec = x.querySelector('.ec');
            x.classList.remove('n0', 'n1', 'n2');
            x.classList.add(`n${n}`);
            x.querySelector('b').textContent = f ? x.dataset.y : x.dataset.t;
            x.querySelector('span').textContent = f ? x.dataset.z : !n && x.dataset.s.startsWith('Campagne') ? 'Campagne, terminée jusqu’en septembre' : x.dataset.s;
            if (ec) { ec.hidden = !f && n > 0; ec.textContent = f ? 'Reprendre l’original' : x.dataset.x; }
          });
          const r = [...li].sort((a, b) => niv(b) - niv(a) || li.indexOf(a) - li.indexOf(b));
          if (r.some((x, i) => x !== ul.children[i])) ul.append(...r);
          li.forEach((x) => { const d = av.get(x) - x.getBoundingClientRect().top; if (d && !calme) x.animate([{ transform: `translateY(${d}px)`, zIndex: 1 }, { transform: 'none', zIndex: 1 }], { duration: 460, easing: 'cubic-bezier(.3, 1.1, .3, 1)' }); });
          const n = li.filter((x) => niv(x)).length;
          h.textContent = n === 6 ? 'Tout est d’actualité' : `${n} tâches sur 6 d’actualité`;
          e.textContent = m || (k ? 'En janvier, la campagne s’arrête.' : 'La campagne vit ses dernières semaines.');
          garde?.focus({ preventScroll: true });
        };
        s.forEach((b, i) => b.addEventListener('click', () => { k = i; s.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); pose(); }));
        li.forEach((x) => x.querySelector('.ec')?.addEventListener('click', (v) => {
          const f = !x.dataset.fait;
          if (f) x.dataset.fait = '1'; else delete x.dataset.fait;
          x.classList.remove('ch'); void x.offsetWidth; x.classList.add('ch');
          pose(f ? `${x.dataset.y} : ta fiche est adaptée.` : `${x.dataset.t} : comme avant.`, v.currentTarget.hidden ? s[k] : v.currentTarget);
        }));
        pose();
      },
    },
    {
      id: 'meuble', name: 'Meuble en coupe', idea: 'Au-dessus ce qui est affiché, dessous ce qui dort dans les tiroirs. On tire, ça sort ; en janvier tout se couvre de blanc.',
      html: fix(`<div class="j"><i class="co" aria-hidden="true"></i><i class="pl" style="top:122px" aria-hidden="true"></i><i class="pl" style="top:222px" aria-hidden="true"></i><i class="ti" style="left:8px" aria-hidden="true"></i><i class="ti" style="left:calc(50% + 4px)" aria-hidden="true"></i><i class="pl" style="top:326px" aria-hidden="true"></i><i class="ne" aria-hidden="true"></i>${[[0, 128, 242, 'so'], [1, 45, 366, 'ra'], [2, 211, 366, 'ra'], [3, 14, 242, 'so'], [4, 14, 42, 'ar'], [5, 128, 42, 'ar'], [6, 242, 42, 'ar'], [7, 60, 142, 'ar'], [8, 242, 242, 'so'], [9, 196, 142, 'ar'], [10, 196, 142, 'ar']].map(([i, x, y, c]) => `<button class="${c}" aria-pressed="false" ${donnees(TEMPS[i])} style="left:${(x / 3.38).toFixed(1)}%;top:${y}px"><span class="im">${prim(TEMPS[i][1])}</span><b>${TEMPS[i][0]}</b></button>`).join('')}</div><div class="p"><p role="status"></p><button class="go"></button></div>`),
      css: `${C}
.j { position: relative; flex: 1; overflow: hidden; border: 12px solid color-mix(in srgb, oklch(from var(--warn) .55 .1 h) 80%, var(--surface)); border-bottom-width: 20px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 16%, var(--surface)); }
.co { position: absolute; left: 0; right: 0; top: 0; height: 22px; background: var(--ok); border-bottom: 4px solid var(--ink); transition: background-color 400ms; }
.pl { position: absolute; left: 0; right: 0; height: 10px; background: color-mix(in srgb, oklch(from var(--warn) .55 .1 h) 80%, var(--surface)); border-top: 3px solid var(--ink); }
.ti { position: absolute; top: 344px; bottom: 6px; width: calc(50% - 12px); border: 3px solid var(--ink); border-radius: 4px; background: color-mix(in srgb, oklch(from var(--warn) .62 .1 h) 42%, var(--surface)); }
.ti::after { content: ""; position: absolute; left: 50%; bottom: 16px; width: 44px; height: 10px; margin-left: -22px; border-radius: 5px; background: var(--ink); }
.ne { position: absolute; z-index: 1; left: 0; right: 0; top: 312px; height: 16px; border-radius: 9px 14px 0 0; background: var(--surface); border-top: 3px solid var(--ink); transform: scaleY(0); transform-origin: 50% 100%; transition: transform 500ms 200ms var(--ease); }
.jan .ne { transform: none; }
.jan .co { background: var(--surface); }
.j button { position: absolute; display: grid; justify-items: center; width: 82px; font-size: 14px; line-height: 1.2; text-align: center; }
.j b { font-weight: 600; white-space: nowrap; }
.im { width: 52px; transition: transform 420ms cubic-bezier(.3, 1.5, .5, 1); }
.j button:hover .im { transform: translateY(-4px); }
.j [aria-pressed=true] b { background: var(--ink); color: var(--surface); padding: 0 6px; border-radius: 3px; }
.j [aria-pressed=true] .im { transform: translateY(-8px) scale(1.18); }
.j .hors { opacity: 0; visibility: hidden; transform: translateY(70px) rotate(24deg); transition: transform 280ms cubic-bezier(.6, 0, .9, .5), opacity 110ms 160ms, visibility 280ms; }
.j button:not(.hors) { transition: transform 340ms 230ms var(--ease), opacity 180ms 230ms; }
.p { flex: none; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 14px; height: 104px; padding: 0 16px; border-top: 2px solid var(--ink); }
.p p { font-size: 15px; line-height: 1.3; }
.p p b { display: block; font-size: 19px; line-height: 1.15; }`,
      js(root) {
        const j = root.querySelector('.j'), b = [...j.querySelectorAll('button')], e = root.querySelector('[role=status]'), go = root.querySelector('.go'), niv = ['', 'dernières semaines', 'ça commence', 'temps fort'];
        let k = 0, la = b[0];
        const pose = () => {
          j.classList.toggle('jan', !!k);
          const n = (x) => +(k ? x.dataset.b : x.dataset.a);
          b.forEach((x) => x.classList.toggle('hors', !n(x)));
          if (la && !n(la)) la = null;
          b.forEach((x) => x.setAttribute('aria-pressed', x === la));
          go.textContent = k ? 'Décembre' : 'Janvier ›';
          const t = root.ownerDocument.createElement('b');
          t.textContent = la ? `${la.dataset.n}, ${niv[n(la)]}` : k ? 'En janvier' : 'En décembre';
          e.replaceChildren(t, la ? `${la.dataset.r}.` : k ? 'La campagne et la tournée sont terminées.' : 'Touche un sujet pour le sortir.');
        };
        b.forEach((x) => x.addEventListener('click', () => { la = la === x ? null : x; pose(); }));
        go.addEventListener('click', () => { k = 1 - k; pose(); });
        pose();
      },
    },
  ],
};

export default { id: 'maison', label: 'Pages : au bureau', items: [calendrier, inventaire, photo, saisonnalite] };
