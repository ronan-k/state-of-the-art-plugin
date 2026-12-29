// The people around you and your own settings: contacts, groups, preferences, sign-in. Same frame and drawings as dispositions.js.
// Nothing here is real: no e-mail leaves, no code is checked anywhere but in the card.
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

const heures = (v, attrs) => `<select class="hm" ${attrs}>${Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, '0')}:${i % 2 ? '30' : '00'}`).map((h) => `<option${h === v ? ' selected' : ''}>${h}</option>`).join('')}</select>`;
const B = `${T}
[hidden] { display: none !important; }
::placeholder { color: var(--muted); opacity: 1; }`;
const POINTE = '<svg class="fl" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.500l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const contacts = {
  id: 'contacts', name: 'Contacts', size: 'm', trigger: 'réponds à Paul, puis invite quelqu’un par son adresse',
  spec: 'Demandes reçues, contacts, demandes envoyées, personnes proposées ; ajout par e-mail ; lien d’invitation à copier.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Quatre listes l’une sous l’autre, puis l’ajout par e-mail et le lien.',
      html: tel(`<div class="p"><h2>Contacts</h2>${[['recue', 'Demandes reçues'], ['contact', 'Contacts'], ['envoyee', 'Demandes envoyées'], ['idee', 'Personnes proposées']].map(([k, t]) => `<h3>${t}</h3><ul data-k="${k}"></ul>`).join('')}<h3>Ajouter par e-mail</h3><form novalidate><input type="email" aria-label="Adresse e-mail" placeholder="Adresse e-mail" autocomplete="off"><button>Inviter</button></form><button class="go">Copier le lien d’invitation</button><p class="e" role="status"></p></div>`),
      css: `${B}
.p { padding: 12px 20px; }
h2 { font-size: 24px; letter-spacing: -.015em; }
h3 { margin: 6px 0 0; font-size: 15px; }
li { display: flex; align-items: center; gap: 8px; min-height: 45px; border-bottom: 1px solid var(--line); }
li span { flex: 1; }
li.v { color: var(--muted); }
li button, form button { padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); }
/* The drawn frame is smaller than the target, so stacked buttons stay apart. */
li button { position: relative; border: 0; }
li button::before { content: ""; position: absolute; inset: 4px 0; border: 1.5px solid var(--ink); border-radius: var(--r); }
form { display: flex; gap: 8px; margin-top: 6px; }
input { flex: 1; min-width: 0; height: 44px; padding: 0 10px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); }
.go { width: 100%; margin-top: 12px; }
.e { min-height: 1.4em; margin-top: 8px; }`,
      js(root) {
        const gens = [['Paul', 'recue'], ['Jeanne', 'contact'], ['Karim', 'contact'], ['Léa', 'contact'], ['Inès', 'envoyee'], ['Hugo', 'idee'], ['Nora', 'idee']];
        const actes = { recue: [['Refuser', '', 'Demande refusée.'], ['Accepter', 'contact', 'est dans tes contacts.']], contact: [['Retirer', '', 'n’est plus dans tes contacts.']], envoyee: [['Annuler', '', 'Demande annulée.']], idee: [['Ajouter', 'envoyee', 'a reçu ta demande.']] };
        const vide = { recue: 'Aucune demande.', contact: 'Aucun contact.', envoyee: 'Aucune demande en attente.', idee: 'Personne à proposer.' };
        const el = (t, x) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; return n; };
        const e = root.querySelector('.e'), i = root.querySelector('input');
        const peint = () => root.querySelectorAll('ul').forEach((u) => {
          const l = gens.filter((g) => g[1] === u.dataset.k);
          u.replaceChildren(...l.map((g) => {
            const li = el('li');
            li.append(el('span', g[0]), ...actes[g[1]].map(([t, va, dit]) => {
              const b = el('button', t);
              b.setAttribute('aria-label', `${t} : ${g[0]}`);
              b.addEventListener('click', () => { if (va) g[1] = va; else gens.splice(gens.indexOf(g), 1); e.textContent = /^Dem/.test(dit) ? dit : `${g[0]} ${dit}`; peint(); });
              return b;
            }));
            return li;
          }));
          if (!l.length) { const li = el('li', vide[u.dataset.k]); li.className = 'v'; u.append(li); }
        });
        root.querySelector('form').addEventListener('submit', (v) => {
          v.preventDefault();
          if (!/^\S+@\S+\.\S+$/.test(i.value.trim())) { e.textContent = 'Il manque la fin de l’adresse.'; i.focus(); return; }
          gens.push([i.value.trim(), 'envoyee']);
          e.textContent = 'Invitation envoyée.';
          i.value = '';
          peint();
        });
        root.querySelector('.go').addEventListener('click', () => { e.textContent = 'Lien copié.'; });
        peint();
      },
    },
    {
      id: 'un-champ', name: 'Un seul champ', idea: 'Le même champ cherche et invite. Tout le monde est dans une seule liste, avec sa réponse au bout de la ligne.',
      html: fix(`<h2>Ton équipe</h2><form novalidate><input aria-label="Un prénom ou une adresse e-mail" placeholder="Un prénom ou un e-mail" autocomplete="off"><button hidden>Inviter</button></form><p class="e" role="status"></p><ul></ul><button class="li">Copier mon lien d’invitation</button>`),
      css: `${B}
.fix { padding: 22px 0 0; }
h2 { padding: 0 20px; font-size: 28px; letter-spacing: -.02em; }
form { position: relative; margin: 14px 20px 0; border: 2px solid var(--ink); border-radius: var(--r); overflow: hidden; }
form:focus-within { outline: 3px solid var(--accent); outline-offset: 2px; }
input { width: 100%; height: 50px; padding: 0 14px; border: 0; background: none; font-size: 17px; }
input:focus { outline: 0; }
form button { position: absolute; right: 0; top: 0; bottom: 0; padding: 0 16px; background: var(--accent); color: var(--accent-ink); font-weight: 700; animation: entre 200ms var(--ease); }
.e { min-height: 1.4em; margin: 8px 20px; color: var(--muted); }
ul { flex: 1; overflow: auto; border-top: 1px solid var(--line); scrollbar-width: none; }
li { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 220ms var(--ease), opacity 160ms; }
li > div { position: relative; isolation: isolate; display: flex; align-items: center; gap: 8px; min-height: 0; padding: 0 20px; overflow: hidden; }
li > div::before { content: ""; height: 57px; margin-right: -8px; }
.vague { position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--accent) 34%, var(--surface)); transform-origin: 100% 0; }
li[data-off] { grid-template-rows: 0fr; opacity: 0; visibility: hidden; }
li span { flex: 1; min-width: 0; }
li b, li small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
li small { font-size: 14px; color: var(--muted); }
li button { flex: none; min-width: 44px; padding: 0 2px; font-weight: 600; text-decoration: underline 1.5px var(--muted); text-underline-offset: 5px; }
li .oui { padding: 0 14px; border-radius: var(--r); background: var(--ink); color: var(--surface); text-decoration: none; }
li button:focus-visible { outline-offset: -2px; }
.li { min-height: 58px; border-top: 1.5px solid var(--ink); text-align: center; font-weight: 600; }
.li:focus-visible { outline-offset: -5px; }
@keyframes entre { from { transform: translateX(100%); } }`,
      js(root) {
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const dit = { recue: 'te demande en contact', contact: 'dans tes contacts', envoyee: 'n’a pas encore répondu', idee: 'connaît Karim', non: 'écarté pour l’instant' };
        const actes = { recue: [['Non', 'non'], ['Oui', 'contact']], contact: [['Retirer', 'non']], envoyee: [['Annuler', 'non']], idee: [['Ajouter', 'envoyee']], non: [['Remettre', '']] };
        const u = root.querySelector('ul'), i = root.querySelector('input'), inv = root.querySelector('form button'), e = root.querySelector('.e');
        const ligne = (nom, k, tete) => {
          const li = el('li'), d = el('div'), s = el('span'), sm = el('small');
          let avant = k;
          li.dataset.n = nom.toLowerCase();
          s.append(el('b', nom), sm);
          const peint = (foc) => {
            sm.textContent = k === 'non' ? 'n’est plus dans la liste' : dit[k];
            d.replaceChildren(s, ...actes[k].map(([t, va]) => {
              const b = el('button', t, va === 'contact' ? 'oui' : '');
              b.setAttribute('aria-label', `${t} : ${nom}`);
              b.addEventListener('click', () => { const de = k; k = va || avant; avant = de; peint(true); vague(); e.textContent = `${nom} ${sm.textContent}.`; });
              return b;
            }));
            if (foc) d.querySelector('button:last-of-type').focus({ preventScroll: true });
          };
          peint();
          // The answer runs from the end of the line back to the name.
          const vague = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const i = el('i', '', 'vague'); d.prepend(i); i.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.5 }, { transform: 'none', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.4, 0, .2, 1)' }).onfinish = () => i.remove(); };
          li.append(d);
          if (tete) u.prepend(li); else u.append(li);
        };
        [['Paul', 'recue'], ['Hugo', 'idee'], ['Inès', 'envoyee'], ['Jeanne', 'contact'], ['Karim', 'contact'], ['Léa', 'contact'], ['Nora', 'idee']].forEach(([n, k]) => ligne(n, k));
        const cherche = () => {
          const q = i.value.trim().toLowerCase(), mail = /^\S+@\S+\.\S+$/.test(q);
          let n = 0;
          [...u.children].forEach((li) => { const la = li.dataset.n.includes(q); li.toggleAttribute('data-off', !la); n += la; });
          inv.hidden = !mail || n > 0;
          e.textContent = !q ? '' : n ? `${n} personne${n > 1 ? 's' : ''}` : mail ? 'Pas encore ici. Tu peux l’inviter.' : 'Personne à ce nom. Tape son e-mail en entier.';
        };
        i.addEventListener('input', cherche);
        root.querySelector('form').addEventListener('submit', (v) => {
          v.preventDefault();
          if (inv.hidden) return;
          const a = i.value.trim();
          ligne(a, 'envoyee', true);
          i.value = '';
          cherche();
          e.textContent = `Invitation envoyée à ${a}.`;
          i.focus({ preventScroll: true });
        });
        root.querySelector('.li').addEventListener('click', (v) => { v.currentTarget.textContent = 'Lien copié'; e.textContent = 'Colle-le dans un message à qui tu veux.'; });
      },
    },
    {
      id: 'moities', name: 'Deux moitiés', idea: 'Une pièce pour l’autre, une pièce pour toi. Quand vous avez dit oui tous les deux, elles s’emboîtent.',
      html: fix(`<h2>Qui est avec toi ?</h2><p class="e" role="status">La pièce de droite, c’est toi. Touche-la.</p><ul></ul><form novalidate><input type="email" aria-label="Adresse e-mail à inviter" placeholder="Son e-mail" autocomplete="off"><button>Inviter</button></form><button class="li">Copier mon lien</button>`),
      css: `${B}
.fix { padding: 20px 20px 6px; }
h2 { font-size: 28px; letter-spacing: -.02em; }
.e { min-height: 2.7em; margin: 4px 0 8px; }
ul { flex: 1; display: grid; align-content: start; gap: 6px; margin: 0 -4px; padding: 0 4px; overflow: hidden auto; scrollbar-width: none; }
li { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; height: 48px; }
li > * { position: relative; display: flex; align-items: center; min-width: 0; height: 48px; min-height: 0; padding: 0 14px; background: var(--c); transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1), background-color 200ms, color 200ms; }
li > * > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.eux { --c: color-mix(in srgb, var(--muted) 20%, var(--surface)); z-index: 1; border-radius: var(--r) 0 0 var(--r); font-weight: 700; font-size: 17px; }
.eux::after { content: ""; position: absolute; right: -11px; top: 13px; width: 22px; height: 22px; border-radius: 50%; background: var(--c); transition: background-color 200ms; }
.moi { --c: color-mix(in srgb, var(--muted) 20%, var(--surface)); padding-left: 20px; border-radius: 0 var(--r) var(--r) 0; font-weight: 600; font-size: 14px; line-height: 1.15; }
.moi::before { content: ""; position: absolute; left: -11px; top: 13px; width: 22px; height: 22px; border-radius: 50%; background: var(--surface); }
[data-eux] .eux { --c: var(--accent); color: var(--accent-ink); }
[data-moi] .moi { --c: var(--ink); color: var(--surface); }
[data-eux][data-moi] .eux { transform: translateX(14px); }
[data-eux][data-moi] .moi { transform: translateX(-14px); }
.moi:hover { text-decoration: underline 2px; text-underline-offset: 4px; }
form { display: flex; margin-top: 8px; border: 1.5px solid var(--ink); border-radius: var(--r); }
input { flex: 1; min-width: 0; height: 46px; padding: 0 12px; border: 0; background: none; }
form button { padding: 0 14px; font-weight: 700; }
.li { text-align: center; text-decoration: underline 1.5px; text-underline-offset: 4px; }`,
      js(root) {
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); if (c) n.className = c; const s = root.ownerDocument.createElement('span'); s.textContent = x || ''; n.append(s); return n; };
        const u = root.querySelector('ul'), e = root.querySelector('.e'), i = root.querySelector('input');
        const ajoute = (nom, eux, moi, tete) => {
          const li = root.ownerDocument.createElement('li'), a = el('div', nom, 'eux'), b = el('button', '', 'moi');
          const peint = () => {
            li.toggleAttribute('data-eux', eux);
            li.toggleAttribute('data-moi', moi);
            const t = eux && moi ? 'et toi' : eux ? 'dis-lui oui' : moi ? 'en attente' : 'proposer';
            b.firstChild.textContent = t;
            b.setAttribute('aria-pressed', moi);
            b.setAttribute('aria-label', `${nom} : ${t}`);
          };
          b.addEventListener('click', () => {
            moi = !moi;
            peint();
            e.textContent = eux && moi ? `${nom} et toi, c’est fait.` : moi ? `${nom} reçoit ta demande.` : eux ? `Tu as repris ta pièce. ${nom} n’est plus dans tes contacts.` : `Demande à ${nom} annulée.`;
          });
          peint();
          li.append(a, b);
          if (tete) { u.prepend(li); u.scrollTop = 0; } else u.append(li);
        };
        [['Paul', true, false], ['Léa', true, true], ['Karim', true, true], ['Jeanne', true, true], ['Inès', false, true], ['Hugo', false, false], ['Nora', false, false]].forEach((x) => ajoute(...x));
        root.querySelector('form').addEventListener('submit', (v) => {
          v.preventDefault();
          const a = i.value.trim();
          if (!/^\S+@\S+\.\S+$/.test(a)) { e.textContent = 'Il manque la fin de l’adresse.'; i.focus({ preventScroll: true }); return; }
          ajoute(a, false, true, true);
          e.textContent = `Ta pièce est posée. On attend celle de ${a}.`;
          i.value = '';
        });
        root.querySelector('.li').addEventListener('click', (v) => { v.currentTarget.textContent = 'Lien copié'; e.textContent = 'Qui ouvre ton lien pose sa pièce tout de suite.'; });
      },
    },
    {
      id: 'portraits', name: 'Portraits', idea: 'Une page de visages, sans boutons. On en touche un, le bas de l’écran monte avec tout ce qu’on peut faire.',
      html: fix(`<h2>Autour de toi</h2><div class="g"></div><p class="e" role="status"></p><section inert><button class="x" aria-label="Fermer">×</button><h3></h3><p class="q"></p><form novalidate hidden><input type="email" aria-label="Adresse e-mail" placeholder="Son e-mail" autocomplete="off"></form><div class="a"></div></section>`),
      css: `${B}
.fix { padding: 24px 20px 0; }
h2 { font-size: 28px; font-weight: 500; letter-spacing: -.02em; }
.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 6px; margin-top: 24px; }
.g button { display: grid; justify-items: center; gap: 6px; text-align: center; }
.g i { display: grid; place-items: center; width: 84px; height: 84px; border-radius: 50%; font-style: normal; font-size: 34px; font-weight: 500; transition: background-color 320ms, color 320ms, opacity 320ms, transform 320ms var(--ease); }
.g small { overflow: hidden; max-width: 96px; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; }
[data-k=contact] i { background: var(--accent); color: var(--accent-ink); }
[data-k=recue] i { background: var(--ink); color: var(--surface); }
[data-k=envoyee] i { border: 2px dashed var(--ink); }
[data-k=idee] i { background: color-mix(in srgb, var(--muted) 16%, var(--surface)); }
[data-k=plus] i { font-size: 40px; font-weight: 300; }
[data-k=recue] small { font-weight: 700; }
.ouvert .g button:not([aria-expanded=true]) i { opacity: .35; }
.g [aria-expanded=true] i { transform: scale(1.1); }
.e { margin-top: 18px; text-align: center; color: var(--muted); }
section { position: absolute; left: 0; right: 0; bottom: 0; min-height: 226px; padding: 22px 20px 20px; border-top: 1px solid var(--line); border-radius: 26px 26px 0 0; background: var(--sunken); transform: translateY(105%); visibility: hidden; transition: transform 360ms var(--ease), visibility 360ms; }
.ouvert section { transform: none; visibility: visible; transition: transform 360ms var(--ease); }
.x { position: absolute; right: 10px; top: 10px; width: 44px; text-align: center; font-size: 26px; }
h3 { padding-right: 44px; font-size: 26px; font-weight: 500; letter-spacing: -.015em; overflow-wrap: anywhere; }
.q { min-height: 2.7em; margin: 4px 0 14px; font-size: 16px; }
.a { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
.a button { min-height: 50px; padding: 0 8px; border-radius: 25px; background: var(--surface); text-align: center; font-weight: 600; }
.a .f { background: var(--ink); color: var(--surface); }
input { width: 100%; height: 50px; margin-bottom: 12px; padding: 0 18px; border: 1px solid var(--muted); border-radius: 25px; background: var(--surface); }`,
      js(root) {
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const f = root.querySelector('.fix'), g = root.querySelector('.g'), s = root.querySelector('section'), e = root.querySelector('.e'), h = root.querySelector('h3'), q = root.querySelector('.q'), a = root.querySelector('.a'), fo = root.querySelector('form'), i = root.querySelector('input');
        const gens = [['Paul', 'recue'], ['Léa', 'contact'], ['Karim', 'contact'], ['Jeanne', 'contact'], ['Inès', 'envoyee'], ['Hugo', 'idee'], ['Nora', 'idee']].map(([n, k]) => ({ n, k }));
        const dit = { recue: 'Aimerait voir sur quoi tu travailles. Vous êtes tous les deux dans Points du jeudi.', contact: 'Voit tes fiches partagées, et toi les siennes.', envoyee: 'N’a pas encore répondu à ta demande d’hier.', idee: 'Travaille souvent avec Karim. Tu le connais peut-être.' };
        const actes = { recue: [['Pas maintenant', ''], ['Accepter', 'contact', 1]], contact: [['Retirer', 'idee']], envoyee: [['Annuler la demande', 'idee']], idee: [['Proposer', 'envoyee', 1]] };
        let b = null;
        const ferme = () => { if (!b) return; f.classList.remove('ouvert'); s.inert = true; b.setAttribute('aria-expanded', false); b.focus({ preventScroll: true }); b = null; };
        const compte = () => { const c = gens.filter((x) => x.k === 'contact').length, r = gens.filter((x) => x.k === 'recue').length; e.textContent = `${c} contact${c > 1 ? 's' : ''}${r ? `, ${r} réponse attendue` : ''}`; };
        const bouton = (t, plein, fait) => { const x = el('button', t, plein ? 'f' : ''); x.addEventListener('click', fait); return x; };
        const ouvre = (x, p) => {
          b = x;
          g.querySelectorAll('button').forEach((y) => y.setAttribute('aria-expanded', y === x));
          fo.hidden = !!p;
          h.textContent = p ? p.n : 'Quelqu’un d’autre';
          q.textContent = p ? dit[p.k].replace('Tu le', p.n === 'Nora' ? 'Tu la' : 'Tu le') : 'Écris son adresse, ou copie ton lien pour le glisser dans un message.';
          a.replaceChildren(...(p ? actes[p.k].map(([t, va, plein]) => bouton(t, plein, () => { if (va) p.k = va; else gens.splice(gens.indexOf(p), 1); if (!va) { ferme(); x.remove(); g.lastChild.focus({ preventScroll: true }); } else { x.dataset.k = va; ferme(); } compte(); })) : [bouton('Copier mon lien', 0, (v) => { v.target.textContent = 'Lien copié'; }), bouton('Inviter', 1, () => fo.requestSubmit())]));
          s.inert = false;
          f.classList.add('ouvert');
          (p ? a.lastChild : i).focus({ preventScroll: true });
        };
        const visage = (p) => { const x = el('button'); x.dataset.k = p ? p.k : 'plus'; x.setAttribute('aria-expanded', false); const ro = el('i', p ? p.n[0].toUpperCase() : '+'); ro.setAttribute('aria-hidden', true); x.append(ro, el('small', p ? p.n : 'Inviter')); x.addEventListener('click', () => ouvre(x, p)); return x; };
        g.append(...gens.map(visage), visage(null));
        fo.addEventListener('submit', (v) => {
          v.preventDefault();
          const m = i.value.trim();
          if (!/^\S+@\S+\.\S+$/.test(m)) { q.textContent = 'Il manque la fin de l’adresse.'; i.focus({ preventScroll: true }); return; }
          const p = { n: m, k: 'envoyee' };
          gens.push(p);
          g.insertBefore(visage(p), g.lastChild);
          i.value = '';
          ferme();
          compte();
        });
        root.querySelector('.x').addEventListener('click', ferme);
        f.addEventListener('keydown', (v) => { if (v.key === 'Escape') ferme(); });
        compte();
      },
    },
    {
      id: 'repertoire', name: 'Répertoire', idea: 'Un vrai carnet d’adresses : une page par personne, avec son dossier. On prend un onglet, la page tourne.',
      html: fix(`<div class="c">${[['Hugo', 'idee', 'budget', 'hugo@exemple.fr', 'Suit le budget comme personne.'], ['Inès', 'envoyee', 'charte', 'ines@exemple.fr', 'Toujours une charte d’avance.'], ['Jeanne', 'contact', 'revue', 'jeanne@exemple.fr', 'Double toujours les vérifications.'], ['Karim', 'contact', 'notes', 'karim@exemple.fr', 'Disponible le jeudi soir.'], ['Léa', 'contact', 'guide', 'lea@exemple.fr', 'Écrit plus court que toi.'], ['Nora', 'idee', 'synthese', 'nora@exemple.fr', 'Bureau à côté de Karim.'], ['Paul', 'recue', 'bilan', 'paul@exemple.fr', 'Rencontré avec Karim.']].map(([n, k, d, m, t]) => `<section data-n="${n}" data-k="${k}" hidden><div class="im" aria-hidden="true">${n[0]}</div><h2>${n}</h2><p class="m">${m}</p><p>${t}</p><p class="et"></p><div class="a"></div></section>`).join('')}<section data-n="+" hidden><h2>À inviter</h2><form novalidate><label>Son e-mail<input type="email" autocomplete="off"></label><button class="go">Inviter</button></form><p class="et" role="status">On garde une page pour cette personne.</p><button class="li">Copier mon lien</button></section></div><nav aria-label="Pages du carnet">${['Hugo', 'Inès', 'Jeanne', 'Karim', 'Léa', 'Nora', 'Paul', '+'].map((n) => `<button data-n="${n}" aria-label="${n === '+' ? 'Ajouter' : n}">${n[0]}</button>`).join('')}</nav>`),
      css: `${B}
.fix { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); padding: 16px 0 16px 16px; flex-direction: row; }
.c { position: relative; flex: 1; perspective: 1300px; }
section { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 34px 18px 16px 34px; border: 1.5px solid var(--ink); background: repeating-linear-gradient(transparent 0 33px, var(--line) 33px 34px) 0 170px / 100% 238px no-repeat var(--surface); transform-origin: 0 50%; line-height: 34px; font-size: 16px; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
section::before { content: ""; position: absolute; left: 12px; top: 26px; bottom: 26px; width: 10px; background: radial-gradient(circle, var(--ink) 4.500px, transparent 5px) 0 0 / 10px 62px; }
.im { display: grid; place-items: center; flex: none; width: 102px; height: 102px; border-radius: 50%; background: color-mix(in srgb, var(--accent) 26%, var(--surface)); font-size: 46px; font-weight: 700; }
h2 { font-size: 42px; line-height: 68px; letter-spacing: -.03em; }
.m { color: var(--muted); }
.et { margin-top: auto; font-weight: 700; line-height: 1.3; }
.a { display: grid; grid-auto-flow: column; gap: 8px; margin-top: 10px; }
.a button, .li { min-height: 48px; padding: 0 6px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); text-align: center; font-weight: 600; line-height: 1.2; }
.a .f { background: var(--ink); color: var(--surface); }
nav { display: grid; align-content: space-between; width: 54px; }
nav button { width: 46px; height: 60px; margin-left: -1.5px; border: 1.5px solid var(--ink); border-left: 0; border-radius: 0 10px 10px 0; background: color-mix(in srgb, var(--accent) 12%, var(--surface)); text-align: center; font-size: 19px; font-weight: 700; transition: width 200ms var(--ease); }
nav [aria-current=true] { width: 54px; background: var(--surface); z-index: 1; }
nav [data-r] { text-decoration: underline 3px; text-underline-offset: 4px; }
label { display: block; }
section:last-child { background: var(--surface); }
input { display: block; width: 100%; height: 44px; padding: 0 2px; border: 0; border-bottom: 2px solid var(--ink); background: var(--surface); font-size: 18px; }
form .go { width: 100%; margin-top: 16px; line-height: 1.2; }
.li { margin-top: 12px; }
.va { z-index: 3; animation: va 460ms cubic-bezier(.5, 0, .7, .5) both; }
.vient { z-index: 3; animation: va 460ms cubic-bezier(.5, 0, .7, .5) reverse both; }
@keyframes va { to { transform: rotateY(-95deg); } }`,
      js(root) {
        const s = [...root.querySelectorAll('section')], o = [...root.querySelectorAll('nav button')], i = root.querySelector('input');
        const dit = { recue: 'te demande en contact.', contact: 'est dans tes contacts.', envoyee: 'n’a pas encore répondu.', idee: 'n’est pas encore dans tes contacts.' };
        const actes = { recue: [['Non', 'idee'], ['Accepter', 'contact']], contact: [['Retirer', 'idee']], envoyee: [['Annuler la demande', 'idee']], idee: [['Envoyer une demande', 'envoyee']] };
        let n = 6;
        const page = (p, foc) => {
          const k = p.dataset.k;
          if (!k) return;
          p.querySelector('.et').textContent = `${p.dataset.n} ${dit[k]}`;
          o[s.indexOf(p)].toggleAttribute('data-r', k === 'recue');
          p.querySelector('.a').replaceChildren(...actes[k].map(([t, va]) => { const b = root.ownerDocument.createElement('button'); b.textContent = t; b.className = va === 'idee' ? '' : 'f'; b.addEventListener('click', () => { p.dataset.k = va; page(p, true); }); return b; }));
          if (foc) { p.querySelector('.a button:last-child').focus({ preventScroll: true }); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) p.querySelector('.et').animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 300, easing: 'steps(12)' }); }
        };
        s.forEach((p) => { page(p); p.addEventListener('animationend', () => { if (p.classList.contains('va')) p.hidden = true; p.classList.remove('va', 'vient'); }); });
        const va = (k) => {
          if (k === n) return;
          s.forEach((p, j) => { p.classList.remove('va', 'vient'); p.hidden = j !== k && j !== n; p.inert = j !== k; });
          if (k > n) s[n].classList.add('va'); else { s[k].classList.add('vient'); const q = s[n]; s[k].addEventListener('animationend', () => { if (s[n] !== q) q.hidden = true; }, { once: true }); }
          n = k;
          o.forEach((b, j) => b.setAttribute('aria-current', j === k));
        };
        o.forEach((b, j) => b.addEventListener('click', () => va(j)));
        s[n].hidden = false;
        o[n].setAttribute('aria-current', true);
        const et = s[7].querySelector('.et');
        root.querySelector('form').addEventListener('submit', (v) => {
          v.preventDefault();
          if (!/^\S+@\S+\.\S+$/.test(i.value.trim())) { et.textContent = 'Il manque la fin de l’adresse.'; i.focus({ preventScroll: true }); return; }
          et.textContent = `Invitation partie chez ${i.value.trim()}.`;
          i.value = '';
        });
        root.querySelector('.li').addEventListener('click', (v) => { v.currentTarget.textContent = 'Lien copié'; });
      },
    },
    {
      id: 'languettes', name: 'Petite annonce', idea: 'Ton invitation est une affiche. On arrache une languette et on la donne : les trous disent qui est déjà venu.',
      html: fix(`<div class="af"><div class="im">${plat('guide')}</div><h2>Viens travailler avec moi</h2><p>Camille, 41 fiches à partager</p></div><div class="la"></div><p class="e" role="status"></p><div class="bas"><div class="r"><p><b>Paul</b> a pris une languette et attend ta réponse.</p><button class="non">Non</button><button class="oui">Oui</button></div><div class="r"><p><b>Hugo</b> et <b>Nora</b> travaillent avec Karim.</p><button class="hn">Leur en donner</button></div><form novalidate><input type="email" aria-label="Adresse e-mail" placeholder="Ou envoie-la par e-mail" autocomplete="off"><button>Envoyer</button></form></div>`),
      css: `${B}
.fix { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 30%, var(--surface)); }
.af { position: relative; margin: 18px 16px 0; padding: 22px 16px 24px; border: 1.5px solid var(--ink); border-bottom: 0; background: var(--surface); }
.im { float: right; width: 92px; margin: -4px -4px 0 8px; }
h2 { font-size: 36px; line-height: 1; letter-spacing: -.035em; }
.af p { margin-top: 10px; }
.la { display: grid; grid-template-columns: repeat(6, 1fr); height: 150px; margin: 0 16px; }
.la > div { position: relative; }
.la button { position: absolute; inset: 0; width: 100%; text-align: center; }
.tr { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; border: 1.5px dashed var(--muted); border-top: 1.5px solid var(--ink); margin-left: -.75px; font-size: 13px; }
.tr > span { padding-top: 10px; }
.bo { z-index: 1; border: 1.5px solid var(--ink); border-top: 1.5px dashed var(--ink); margin-left: -.75px; background: var(--surface); font-weight: 700; transform-origin: 80% 0; transition: transform 200ms; }
.bo > span { writing-mode: vertical-rl; }
.bo:hover { transform: rotate(3deg); }
.pend { transform: translateY(16px) rotate(6deg); background: var(--sunken); font-weight: 400; }
.part { pointer-events: none; animation: tombe 620ms cubic-bezier(.5, 0, .8, .6) both; }
.e { min-height: 4.4em; padding: 26px 16px 0; font-weight: 600; }
.bas { margin-top: auto; padding: 0 16px 12px; border-top: 1.5px solid var(--ink); background: var(--surface); }
.r { display: flex; align-items: center; gap: 8px; min-height: 64px; border-bottom: 1px solid var(--line); }
.r p { flex: 1; line-height: 1.25; }
.r button, form button { flex: none; min-width: 48px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); text-align: center; font-weight: 600; }
.oui { background: var(--ink); color: var(--surface); }
form { display: flex; gap: 8px; padding-top: 10px; }
input { flex: 1; min-width: 0; height: 44px; padding: 0 2px; border: 0; border-bottom: 1.5px solid var(--ink); background: none; }
@keyframes tombe { 25% { transform: rotate(-9deg) translateY(6px); } to { transform: rotate(34deg) translate(40px, 330px); opacity: 0; } }`,
      js(root) {
        const la = root.querySelector('.la'), e = root.querySelector('.e'), [paul, prop] = root.querySelectorAll('.r'), i = root.querySelector('input');
        const l = [['Léa', 1], ['Karim', 1], ['Jeanne', 1], ['Inès', 2], ['', 0], ['', 0]];
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); if (c) n.className = c; const s = root.ownerDocument.createElement('span'); s.textContent = x; n.append(s); return n; };
        const peint = (k) => {
          const [nom, etat] = l[k], d = la.children[k], b = el('button', etat ? nom : 'Mon lien', etat === 1 ? 'tr' : `bo${etat === 2 ? ' pend' : ''}`);
          b.setAttribute('aria-label', etat === 1 ? `${nom}, dans tes contacts` : etat === 2 ? `${nom}, pas encore de réponse` : 'Détacher une languette');
          b.addEventListener('click', () => {
            if (etat === 1) { e.textContent = nom === 'Donnée' ? 'Celle-ci est donnée. Son nom s’écrira ici.' : `${nom} est dans tes contacts.`; if (nom !== 'Donnée') action('Retirer', () => { l[k] = ['', 0]; peint(k); e.textContent = `${nom} n’est plus dans tes contacts.`; }); return; }
            if (etat === 2) { e.textContent = `${nom} n’a pas encore répondu.`; action('Reprendre la languette', () => { l[k] = ['', 0]; peint(k); e.textContent = 'Demande annulée.'; }); return; }
            donne(k, 'Donnée');
            e.textContent = 'Lien copié. Donne-le à qui tu veux.';
          });
          d.replaceChildren(b);
          return b;
        };
        const action = (t, fait) => { const b = root.ownerDocument.createElement('button'); b.textContent = t; b.style.cssText = 'text-decoration:underline 2px;text-underline-offset:4px;font-weight:700;margin-left:8px'; b.addEventListener('click', fait); e.append(b); };
        const donne = (k, nom, etat = 1) => {
          const feuille = la.children[k].firstChild;
          feuille.classList.add('part');
          feuille.setAttribute('aria-hidden', true);
          feuille.tabIndex = -1;
          l[k] = [nom, etat];
          peint(k).focus({ preventScroll: true });
          la.children[k].append(feuille);
          feuille.addEventListener('animationend', () => feuille.remove());
        };
        const libre = () => { let k = l.findIndex((x) => !x[1]); if (k < 0) { k = l.findIndex((x) => x[0] === 'Donnée'); } return k < 0 ? 5 : k; };
        l.forEach((x, k) => { la.append(root.ownerDocument.createElement('div')); peint(k); });
        root.querySelector('.oui').addEventListener('click', () => { donne(libre(), 'Paul'); paul.hidden = true; e.textContent = 'Paul est dans tes contacts.'; });
        root.querySelector('.non').addEventListener('click', () => { paul.hidden = true; e.textContent = 'Paul ne saura pas que tu as dit non.'; i.focus({ preventScroll: true }); });
        root.querySelector('.hn').addEventListener('click', () => { prop.hidden = true; e.textContent = 'Hugo et Nora ont reçu ton invitation.'; i.focus({ preventScroll: true }); });
        root.querySelector('form').addEventListener('submit', (v) => {
          v.preventDefault();
          const m = i.value.trim();
          if (!/^\S+@\S+\.\S+$/.test(m)) { e.textContent = 'Il manque la fin de l’adresse.'; i.focus({ preventScroll: true }); return; }
          donne(libre(), m.split('@')[0], 2);
          e.textContent = `Languette envoyée à ${m}.`;
          i.value = '';
        });
      },
    },
    {
      id: 'en-commun', name: 'En commun', idea: 'Chaque personne est mesurée en réunions partagées. Avant de répondre à Paul, tu sais déjà ce qui vous relie.',
      html: fix(`<h2>Vos réunions en commun</h2><fieldset><legend class="sr">Ranger par</legend>${[['nombre', 'Le plus'], ['date', 'Récent'], ['regler', 'À régler']].map(([v, t], i) => `<label><input type="radio" name="co-tri" value="${v}"${i ? '' : ' checked'}>${t}</label>`).join('')}</fieldset><ul>${[['Léa', 12, 1, 'contact', 'Guide, bilan, charte. Hier soir.'], ['Karim', 8, 6, 'contact', 'Notes de réunion, revue. Jeudi dernier.'], ['Paul', 5, 6, 'recue', 'Cinq jeudis chez Karim. Le dernier il y a 6 jours.'], ['Jeanne', 4, 20, 'contact', 'Revue de projet. Il y a 20 jours.'], ['Inès', 2, 13, 'envoyee', 'Deux jeudis avec Karim.'], ['Hugo', 1, 41, 'idee', 'Une seule fois, en novembre.']].map(([n, c, j, k, d]) => `<li data-n="${n}" data-c="${c}" data-j="${j}" data-k="${k}"><button class="t" aria-expanded="false"><b>${n}</b><span class="ba" aria-hidden="true"><i style="--l:${c / 12}"></i></span><em>${c}</em>${POINTE}</button><div class="dd"><div><p>${d}</p><div class="a"></div></div></div></li>`).join('')}</ul><div class="bas"><form novalidate><input type="email" aria-label="Adresse e-mail" placeholder="Son e-mail" autocomplete="off"><button>Envoyer</button></form><button class="li">Copier mon lien</button><p class="e" role="status"></p></div>`),
      css: `${B}
.fix { padding: 20px 20px 8px; }
h2 { font-size: 25px; letter-spacing: -.02em; }
fieldset { display: flex; gap: 18px; margin: 4px 0 6px; }
label { display: grid; place-items: center; min-width: 44px; min-height: 44px; border-bottom: 3px solid transparent; color: var(--muted); cursor: pointer; }
label:has(:checked) { border-color: var(--accent); color: var(--ink); font-weight: 600; }
label:has(:focus-visible) { outline: 3px solid var(--accent); }
[type=radio] { position: absolute; opacity: 0; }
ul { flex: 1; margin: 0 -20px; padding: 0 20px; overflow: auto; scrollbar-width: none; }
li { border-bottom: 1px solid var(--line); background: var(--surface); }
.t { display: grid; grid-template-columns: 64px 1fr 24px 20px; align-items: center; gap: 8px; width: 100%; min-height: 50px; }
.t:focus-visible { outline-offset: -3px; }
.t b { font-size: 16px; }
.t em { font-style: normal; font-size: 19px; font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; }
.ba { height: 16px; }
.ba i { display: block; width: calc(var(--l) * 100%); height: 100%; background: var(--accent); transform-origin: 0 0; animation: long 520ms var(--ease); }
.la .ba i { animation: none; }
[data-k=recue] .ba i { background: var(--ink); }
[data-k=envoyee] .ba i, [data-k=idee] .ba i { background: none; border: 2px solid var(--ink); }
.fl { width: 20px; transition: rotate 220ms var(--ease); }
[aria-expanded=true] .fl { rotate: 180deg; }
.dd { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 240ms var(--ease), visibility 240ms; }
[aria-expanded=true] + .dd { grid-template-rows: 1fr; visibility: visible; }
.dd > div { min-height: 0; overflow: hidden; }
.a { display: flex; gap: 8px; padding: 8px 4px 12px; margin-left: -4px; }
.a button { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; }
.a .f { background: var(--ink); color: var(--surface); }
.bas { display: grid; grid-template-columns: 1fr auto; gap: 0 14px; padding-top: 8px; }
form { display: flex; border-bottom: 1.5px solid var(--ink); }
[type=email] { flex: 1; width: 40px; min-width: 0; height: 44px; padding: 0; border: 0; background: none; }
form button { min-width: 44px; font-weight: 700; }
.li { font-weight: 700; }
.e { grid-column: 1 / -1; min-height: 1.4em; padding-top: 6px; }
@keyframes long { from { transform: scaleX(0); } }`,
      js(root) {
        const u = root.querySelector('ul'), e = root.querySelector('.e'), i = root.querySelector('[type=email]');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const actes = { recue: [['Refuser', 'idee', 'ne verra pas tes fiches.'], ['Accepter', 'contact', 'est dans tes contacts.']], contact: [['Retirer', 'idee', 'n’est plus dans tes contacts.']], envoyee: [['Annuler la demande', 'idee', 'ne verra plus ta demande.']], idee: [['Demander en contact', 'envoyee', 'a reçu ta demande.']] };
        const pose = (li, foc) => {
          li.querySelector('.a').replaceChildren(...actes[li.dataset.k].map(([t, va, dit]) => { const b = root.ownerDocument.createElement('button'); b.textContent = t; b.className = va === 'idee' ? '' : 'f'; b.addEventListener('click', () => { li.dataset.k = va; if (!calme) li.querySelector('.ba i').animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 340, easing: 'cubic-bezier(.4, 0, .1, 1)' }); e.textContent = `${li.dataset.n} ${dit}`; pose(li, true); }); return b; }));
          if (foc) li.querySelector('.a button:last-child').focus({ preventScroll: true });
        };
        const ouvre = (li, oui) => u.querySelectorAll('.t').forEach((t) => t.setAttribute('aria-expanded', oui && t.parentElement === li));
        const branche = (li) => { pose(li); const t = li.querySelector('.t'); t.addEventListener('click', () => ouvre(li, t.getAttribute('aria-expanded') !== 'true')); };
        [...u.children].forEach(branche);
        // The bars grow on arrival only: a line put elsewhere in the list keeps its bar.
        u.addEventListener('animationend', () => u.classList.add('la'), { once: true });
        const cle = { nombre: (x) => -x.dataset.c, date: (x) => +x.dataset.j, regler: (x) => ['recue', 'envoyee', 'idee', 'contact'].indexOf(x.dataset.k) * 100 - x.dataset.c };
        const range = (k) => {
          const l = [...u.children], de = l.map((x) => x.getBoundingClientRect().top);
          u.append(...[...l].sort((a, b) => cle[k](a) - cle[k](b)));
          if (calme) return;
          l.forEach((x, j) => { const d = de[j] - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.4, 0, .1, 1)' }); });
        };
        root.querySelectorAll('[type=radio]').forEach((r) => r.addEventListener('change', () => { ouvre(null, false); range(r.value); u.scrollTop = 0; }));
        root.querySelector('form').addEventListener('submit', (v) => {
          v.preventDefault();
          const m = i.value.trim();
          if (!/^\S+@\S+\.\S+$/.test(m)) { e.textContent = 'Il manque la fin de l’adresse.'; i.focus({ preventScroll: true }); return; }
          const li = u.lastElementChild.cloneNode(true), nom = m.split('@')[0];
          Object.assign(li.dataset, { n: nom, c: 0, j: 999, k: 'envoyee' });
          li.querySelector('b').textContent = nom.length > 7 ? `${nom.slice(0, 6)}…` : nom;
          li.querySelector('em').textContent = 0;
          li.querySelector('.ba i').style.setProperty('--l', 0.03);
          li.querySelector('.dd p').textContent = `${m}. Pas encore de réunion ensemble.`;
          branche(li);
          u.append(li);
          u.scrollTop = u.scrollHeight;
          e.textContent = `Invitation envoyée à ${nom}.`;
          i.value = '';
        });
        root.querySelector('.li').addEventListener('click', () => { e.textContent = 'Lien copié.'; });
      },
    },
    {
      id: 'un-par-un', name: 'Oui ou non', idea: 'Un prénom énorme et deux moitiés d’écran. Chaque oui va se ranger dans la rangée du haut, puis c’est fini.',
      html: fix('<div class="h"><div class="ro"></div></div><div class="m"><p class="k"></p><h2></h2><p class="q"></p><form novalidate hidden><input type="email" aria-label="Adresse e-mail" placeholder="Son e-mail" autocomplete="off"><button>Inviter</button></form></div><p class="e" role="status"></p><div class="dd"><button class="non">Non</button><button class="oui">Oui</button></div>'),
      css: `${B}
.h { padding: 14px 16px 12px; background: var(--ink); color: var(--surface); }
.ro { display: flex; gap: 6px; height: 44px; overflow: auto hidden; scrollbar-width: none; }
.ro button { flex: none; width: 44px; height: 44px; border-radius: 50%; background: var(--surface); color: var(--ink); text-align: center; font-size: 19px; font-weight: 700; }
.ro .n { animation: frappe 160ms cubic-bezier(.2, 0, .6, 1); }
.ro .att { background: none; color: var(--surface); border: 2px dashed currentColor; }
.ro :focus-visible { outline-color: var(--surface); outline-offset: -5px; }
.ro button:focus-visible:not(.att) { outline-color: var(--accent); }
.m { flex: 1; padding: 26px 18px 0; overflow: hidden; }
.k { font-weight: 700; }
h2 { margin: 6px 0 14px; font-size: 92px; line-height: .95; letter-spacing: -.06em; }
.fin h2 { font-size: 56px; }
.q { font-size: 21px; line-height: 1.25; max-width: 270px; }
.m[data-va] > * { animation: tape 130ms cubic-bezier(.1, .8, .3, 1); }
form { display: flex; margin-top: 18px; }
input { flex: 1; min-width: 0; height: 56px; padding: 0 12px; border: 3px solid var(--ink); background: var(--surface); }
form button { padding: 0 14px; background: var(--ink); color: var(--surface); font-weight: 700; }
.e { min-height: 1.4em; padding: 0 18px 12px; font-weight: 600; }
.dd { display: grid; grid-template-columns: 1fr 1fr; height: 136px; }
.dd button { padding: 0 18px 16px; display: flex; align-items: flex-end; font-size: 34px; font-weight: 700; letter-spacing: -.03em; line-height: 1; }
.dd button:active { padding-bottom: 6px; }
.dd button:focus-visible { outline-color: currentColor; outline-offset: -9px; }
.non { background: color-mix(in srgb, var(--muted) 22%, var(--surface)); }
.oui { background: var(--accent); color: var(--accent-ink); }
.fin .dd button { font-size: 24px; }
@keyframes tape { from { transform: translateX(46px); } }
@keyframes frappe { from { transform: scale(1.6); } }`,
      js(root) {
        const f = root.querySelector('.fix'), ro = root.querySelector('.ro'), m = root.querySelector('.m'), k = root.querySelector('.k'), h = root.querySelector('h2'), q = root.querySelector('.q'), e = root.querySelector('.e'), fo = root.querySelector('form'), i = root.querySelector('input'), non = root.querySelector('.non'), oui = root.querySelector('.oui');
        const file = [['Paul', 'veut voir tes fiches. Tu l’as croisé cinq fois avec Karim.', 'Te demande'], ['Hugo', 'travaille avec Karim. Tu lui proposes ?', 'Suggestion'], ['Nora', 'a son bureau à côté de Karim. Tu lui proposes ?', 'Suggestion']];
        let n = 0, dernier = null;
        const rond = (nom, att, neuf) => { const b = root.ownerDocument.createElement('button'); b.textContent = nom[0].toUpperCase(); b.className = `${att ? 'att' : ''}${neuf ? ' n' : ''}`; b.setAttribute('aria-label', nom); b.addEventListener('click', () => { e.textContent = att ? `${nom} n’a pas encore répondu.` : `${nom} est dans tes contacts.`; }); ro.prepend(b); return b; };
        [['Inès', 1], ['Jeanne'], ['Karim'], ['Léa']].forEach(([x, a]) => rond(x, a));
        const peint = () => {
          const p = file[n], fin = !p;
          f.classList.toggle('fin', fin);
          k.textContent = fin ? 'Personne n’attend' : `${p[2]}, ${n + 1} sur ${file.length}`;
          h.textContent = fin ? 'C’est réglé.' : p[0];
          q.textContent = fin ? 'Il manque quelqu’un ?' : p[1];
          fo.hidden = !fin;
          non.textContent = fin ? 'Revenir au dernier' : 'Non';
          oui.textContent = fin ? 'Copier mon lien' : 'Oui';
          m.removeAttribute('data-va');
          void m.offsetWidth;
          m.setAttribute('data-va', '');
        };
        const repond = (v) => { const p = file[n]; dernier = v ? rond(p[0], n > 0, true) : null; e.textContent = v ? (n ? `Demande envoyée à ${p[0]}.` : `${p[0]} est dans tes contacts.`) : `${p[0]}, c’est non.`; n++; peint(); };
        oui.addEventListener('click', () => { if (n < file.length) repond(true); else e.textContent = 'Lien copié.'; });
        non.addEventListener('click', () => { if (n < file.length) { repond(false); return; } if (dernier) dernier.remove(); dernier = null; n--; e.textContent = ''; peint(); });
        fo.addEventListener('submit', (v) => {
          v.preventDefault();
          const a = i.value.trim();
          if (!/^\S+@\S+\.\S+$/.test(a)) { e.textContent = 'Il manque la fin de l’adresse.'; i.focus({ preventScroll: true }); return; }
          rond(a, true, true);
          e.textContent = `Invitation envoyée à ${a}.`;
          i.value = '';
        });
        peint();
        m.removeAttribute('data-va');
      },
    },
  ],
};

const groupes = {
  id: 'groupes', name: 'Groupes', size: 'm', trigger: 'invite quelqu’un, change un nom, puis essaie de supprimer',
  spec: 'Création d’un groupe, cartes de groupe avec membres, inviter, renommer, supprimer ou quitter avec confirmation.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Le formulaire de création, puis une carte par groupe avec ses trois boutons.',
      html: tel('<div class="p"><h2>Groupes</h2><form class="cr" novalidate><label>Nouveau groupe<input autocomplete="off" placeholder="Nom du groupe"></label><button>Créer</button></form><p class="e" role="status"></p><div class="l"></div></div>'),
      css: `${B}
.p { padding: 18px 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; margin-bottom: 10px; }
form { display: flex; align-items: flex-end; gap: 8px; }
label { flex: 1; min-width: 0; }
input { display: block; width: 100%; min-width: 0; height: 44px; padding: 0 10px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); }
button { padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); }
.e { min-height: 1.4em; margin: 8px 0; }
section { margin-bottom: 14px; padding: 14px; border: 1px solid var(--line); border-radius: var(--r); }
h3 { font-size: 18px; }
section p { margin: 4px 0 10px; color: var(--muted); }
.a { display: flex; flex-wrap: wrap; gap: 8px; }
.su { border-color: var(--alert); color: var(--alert); }
.sur { border-color: var(--alert); background: var(--alert); color: var(--alert-ink); }
.a .qu { flex-basis: 100%; margin: 0; color: var(--ink); }`,
      js(root) {
        const l = root.querySelector('.l'), e = root.querySelector('.e');
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const bouton = (t, fait, c) => { const b = el('button', t, c); b.type = 'button'; b.addEventListener('click', fait); return b; };
        const carte = (nom, gens, chef) => {
          const s = el('section'), h = el('h3', nom), p = el('p'), a = el('div', '', 'a');
          const dit = () => { p.textContent = [...gens, 'toi'].join(', '); };
          const repos = () => a.replaceChildren(bouton('Inviter', () => champ('Prénom ou e-mail', '', (v) => { gens.push(v); dit(); e.textContent = `${v} reçoit une invitation pour « ${h.textContent} ».`; })), ...(chef ? [bouton('Renommer', () => champ('Nouveau nom', h.textContent, (v) => { h.textContent = v; e.textContent = 'Nom changé.'; }))] : []), bouton(chef ? 'Supprimer' : 'Quitter', () => {
            const oui = bouton(chef ? 'Supprimer' : 'Quitter', () => { s.remove(); e.textContent = chef ? 'Groupe supprimé.' : 'Tu as quitté le groupe.'; }, 'sur');
            a.replaceChildren(el('p', chef ? `Supprimer ${h.textContent} pour tout le monde ?` : `Quitter ${h.textContent} ?`, 'qu'), oui, bouton('Garder', repos));
            a.lastChild.focus({ preventScroll: true });
          }, 'su'));
          const champ = (t, v, fait) => {
            const f = el('form'), i = el('input');
            i.setAttribute('aria-label', t);
            i.placeholder = t;
            i.value = v;
            f.append(i, el('button', 'OK'));
            f.addEventListener('submit', (x) => { x.preventDefault(); if (i.value.trim()) fait(i.value.trim()); repos(); a.firstChild.focus({ preventScroll: true }); });
            a.replaceChildren(f);
            i.focus({ preventScroll: true });
          };
          dit();
          repos();
          s.append(h, p, a);
          return s;
        };
        l.append(carte('Projet', ['Léa', 'Jeanne', 'Sacha'], true), carte('Points du jeudi', ['Karim', 'Paul', 'Inès'], false));
        root.querySelector('.cr').addEventListener('submit', (v) => { v.preventDefault(); const i = v.target.querySelector('input'), n = i.value.trim(); if (!n) { e.textContent = 'Donne-lui un nom.'; i.focus(); return; } l.prepend(carte(n, [], true)); i.value = ''; e.textContent = `« ${n} » est créé.`; });
      },
    },
    {
      id: 'en-ligne', name: 'Une ligne par groupe', idea: 'Repliés, tes groupes tiennent en une ligne chacun. Dépliés, le nom se corrige sur place et les prénoms se touchent.',
      html: fix('<h2>Groupes</h2><p class="e" role="status">Touche une ligne pour l’ouvrir.</p><div class="l"></div><form class="cr" novalidate><input aria-label="Nom du nouveau groupe" placeholder="Nouveau groupe" autocomplete="off"><button>Créer</button></form>'),
      css: `${B}
.fix { padding: 22px 0 0; }
h2 { padding: 0 20px; font-size: 32px; letter-spacing: -.025em; }
.e { min-height: 2.7em; padding: 4px 20px 0; color: var(--muted); }
.l { flex: 1; overflow: auto; border-top: 1.5px solid var(--ink); scrollbar-width: none; }
section { border-bottom: 1px solid var(--line); transition: background-color 200ms; }
section[data-on] { background: var(--sunken); }
.t { display: grid; grid-template-columns: 1fr 20px; align-items: center; gap: 0 12px; width: 100%; min-height: 72px; padding: 8px 20px; }
.t:focus-visible { outline-offset: -4px; }
.t b { font-size: 18px; }
.t span { grid-row: 2; font-size: 15px; color: var(--muted); }
.fl { grid-row: 1 / 3; grid-column: 2; width: 20px; transition: rotate 240ms var(--ease); }
[data-on] .fl { rotate: 180deg; }
.dd { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 280ms var(--ease), visibility 280ms; }
[data-on] .dd { grid-template-rows: 1fr; visibility: visible; }
.dd > div { min-height: 0; padding: 0 20px; overflow: hidden; }
.dd label { display: block; padding-top: 4px; font-size: 14px; }
.dd input { display: block; width: 100%; height: 44px; padding: 0; border: 0; border-bottom: 1.5px solid var(--ink); border-radius: 0; background: none; font-size: 18px; font-weight: 600; }
.dd input:focus-visible { outline: 0; border-bottom: 3px solid var(--accent); }
.q { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 6px; }
.q button { padding: 0 14px; border: 1.5px dashed var(--muted); border-radius: 22px; font-weight: 600; }
.q [aria-pressed=true] { border: 1.5px solid var(--ink); background: var(--ink); color: var(--surface); }
.q button::before { content: "+ "; }
.q [aria-pressed=true]::before { content: "✓ "; }
.a { display: flex; align-items: center; gap: 16px; min-height: 56px; }
.a p { flex: 1; font-weight: 600; }
.a button { min-width: 44px; font-weight: 600; }
.a button:focus-visible { outline-offset: -3px; }
.su { color: var(--alert); }
.sur { padding: 0 14px; border-radius: var(--r); background: var(--alert); color: var(--alert-ink); }
.cr { display: flex; border-top: 1.5px solid var(--ink); }
.cr input { flex: 1; min-width: 0; height: 60px; padding: 0 20px; border: 0; background: none; font-size: 17px; }
.cr :focus-visible { outline-offset: -5px; }
.cr button { padding: 0 20px; background: var(--accent); color: var(--accent-ink); font-weight: 700; }`,
      js(root) {
        const l = root.querySelector('.l'), e = root.querySelector('.e'), tous = ['Léa', 'Jeanne', 'Sacha', 'Karim', 'Paul', 'Inès'];
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const bouton = (t, fait, c) => { const b = el('button', t, c); b.addEventListener('click', fait); return b; };
        const ouvre = (s) => l.querySelectorAll('section').forEach((x) => { x.toggleAttribute('data-on', x === s); x.querySelector('.t').setAttribute('aria-expanded', x === s); });
        const groupe = (nom, gens, chef) => {
          const s = el('section'), t = el('button', '', 't'), b = el('b', nom), sp = el('span'), d = el('div', '', 'dd'), di = el('div'), q = el('div', '', 'q'), a = el('div', '', 'a');
          const dit = () => { sp.textContent = gens.length ? `${gens.join(', ')} et toi` : 'Toi, pour l’instant'; };
          const fl = root.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg'), pa = root.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'path');
          fl.setAttribute('viewBox', '0 0 20 20');
          fl.setAttribute('class', 'fl');
          fl.setAttribute('aria-hidden', true);
          Object.entries({ d: 'M5 7.500l5 5 5-5', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round' }).forEach(([k, v]) => pa.setAttribute(k, v));
          fl.append(pa);
          t.append(b, sp, fl);
          t.addEventListener('click', () => ouvre(s.hasAttribute('data-on') ? null : s));
          if (chef) { const la = el('label', 'Nom'), i = el('input'); i.value = nom; i.autocomplete = 'off'; i.addEventListener('input', () => { b.textContent = i.value.trim() || 'Sans nom'; }); la.append(i); di.append(la); }
          tous.forEach((n) => { const c = bouton(n, () => { const la = gens.includes(n); if (la && !chef) { e.textContent = `Seul Karim peut retirer ${n}.`; return; } if (la) gens.splice(gens.indexOf(n), 1); else gens.push(n); c.setAttribute('aria-pressed', !la); dit(); e.textContent = la ? `${n} n’est plus dans ${b.textContent}.` : `${n} reçoit une invitation.`; }); c.setAttribute('aria-pressed', gens.includes(n)); q.append(c); });
          const verbe = chef ? 'Supprimer' : 'Quitter';
          const repos = () => a.replaceChildren(bouton(`${verbe} ce groupe`, () => {
            a.replaceChildren(el('p', chef ? 'Pour tout le monde ?' : 'Tu es sûr ?'), bouton('Non', () => { repos(); a.firstChild.focus({ preventScroll: true }); }), bouton(verbe, () => { const v = s.nextElementSibling || s.previousElementSibling; s.remove(); e.textContent = chef ? `« ${b.textContent} » n’existe plus.` : `Tu n’es plus dans ${b.textContent}.`; (v ? v.querySelector('.t') : root.querySelector('.cr input')).focus({ preventScroll: true }); }, 'sur'));
            a.children[1].focus({ preventScroll: true });
          }, 'su'));
          repos();
          dit();
          di.append(q, a);
          d.append(di);
          s.append(t, d);
          return s;
        };
        l.append(groupe('Projet', ['Léa', 'Jeanne', 'Sacha'], true), groupe('Points du jeudi', ['Karim', 'Paul', 'Inès'], false));
        ouvre(null);
        root.querySelector('.cr').addEventListener('submit', (v) => { v.preventDefault(); const i = v.target.querySelector('input'), n = i.value.trim(); if (!n) { e.textContent = 'Donne-lui un nom.'; i.focus({ preventScroll: true }); return; } const s = groupe(n, [], true); l.append(s); void s.offsetHeight; ouvre(s); l.scrollTop = l.scrollHeight; i.value = ''; e.textContent = `« ${n} » est créé. Qui en fait partie ?`; });
      },
    },
    {
      id: 'tables', name: 'Tables rondes', idea: 'Chaque groupe est une table de réunion vue d’en haut. On touche la chaise vide, quelqu’un s’assoit et les autres se poussent.',
      html: fix('<div class="z"><div class="ta"><input aria-label="Nom du groupe" autocomplete="off" maxlength="16"><span></span></div><div class="ch"></div></div><p class="e" role="status"></p><div class="ac"></div><div class="v"></div>'),
      css: `${B}
.fix { background: color-mix(in srgb, var(--accent) 14%, var(--surface)); }
.z { position: relative; flex: none; height: 356px; }
.ta { position: absolute; left: 50%; top: 178px; width: 196px; height: 196px; margin: -98px; display: grid; place-content: center; border: 2px solid var(--ink); border-radius: 50%; background: var(--surface); text-align: center; transition: scale 260ms cubic-bezier(.3, 1.5, .5, 1); }
.ta input { width: 172px; height: 48px; padding: 0; border: 0; border-radius: var(--r); background: none; text-align: center; font-size: 23px; font-weight: 700; letter-spacing: -.02em; }
.ch button { position: absolute; left: 50%; top: 178px; width: 62px; height: 62px; margin: -31px; border: 2px solid var(--ink); border-radius: 50%; background: var(--ink); color: var(--surface); text-align: center; font-size: 14px; font-weight: 700; transform: rotate(var(--a)) translateY(-134px) rotate(calc(var(--a) * -1)); transition: transform 520ms cubic-bezier(.3, 1.35, .5, 1), opacity 160ms; }
.ch .toi { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.ch .li { border-style: dashed; background: none; color: var(--ink); font-size: 28px; font-weight: 400; }
.ch .sort { transform: rotate(var(--a)) translateY(-240px) rotate(calc(var(--a) * -1)); opacity: 0; pointer-events: none; }
.e { min-height: 1.4em; padding: 0 20px; text-align: center; font-weight: 600; }
.ac { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 8px; flex: 1; padding: 4px 16px; }
.ac button { padding: 0 14px; border: 2px solid var(--ink); border-radius: 22px; background: var(--surface); font-weight: 600; }
.ac .sur { border-color: var(--alert); background: var(--alert); color: var(--alert-ink); }
.v { display: flex; border-top: 2px solid var(--ink); background: var(--surface); }
.v button { flex: 1; min-width: 0; min-height: 62px; padding: 0 6px; text-align: center; font-weight: 600; line-height: 1.15; overflow-wrap: anywhere; }
.v button + button { border-left: 2px solid var(--ink); }
.v button:last-child { flex: none; width: 58px; font-size: 26px; font-weight: 400; }
.v [aria-pressed=true] { background: var(--ink); color: var(--surface); }
.v button:focus-visible { outline-offset: -6px; }
.v [aria-pressed=true]:focus-visible { outline-color: var(--surface); }`,
      js(root) {
        const ta = root.querySelector('.ta'), nom = ta.querySelector('input'), ns = ta.querySelector('span'), ch = root.querySelector('.ch'), e = root.querySelector('.e'), ac = root.querySelector('.ac'), v = root.querySelector('.v');
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const bouton = (t, fait, c) => { const b = el('button', t, c); b.addEventListener('click', fait); return b; };
        const tous = ['Léa', 'Jeanne', 'Sacha', 'Karim', 'Paul', 'Inès'];
        let g = [{ n: 'Projet', chef: true, l: ['Léa', 'Jeanne', 'Sacha'] }, { n: 'Jeudis', chef: false, l: ['Karim', 'Paul', 'Inès'] }], s = g[0];
        const place = () => { const b = [...ch.children].filter((x) => !x.classList.contains('sort')); b.forEach((x, i) => x.style.setProperty('--a', `${180 + (360 / b.length) * i}deg`)); ns.textContent = `${s.l.length + 1} place${s.l.length ? 's' : ''}`; };
        const chaise = (n, a) => { const b = bouton(n, () => { e.textContent = s.chef ? `${n} est avec vous.` : `Seul Karim peut faire lever ${n}.`; ac.replaceChildren(...(s.chef ? [bouton(`Faire lever ${n}`, () => { s.l.splice(s.l.indexOf(n), 1); b.classList.add('sort'); b.tabIndex = -1; b.setAttribute('aria-hidden', true); setTimeout(() => b.remove(), 520); place(); e.textContent = `${n} a quitté la réunion.`; repos(); ac.firstChild.focus({ preventScroll: true }); })] : []), bouton('Fermer', () => { repos(); b.focus({ preventScroll: true }); })); }); if (a) b.style.setProperty('--a', a); return b; };
        const repos = () => {
          ac.replaceChildren(bouton(s.chef ? 'Fermer la réunion' : 'Quitter la réunion', () => {
            e.textContent = s.chef ? `Supprimer ${s.n} pour tout le monde ?` : `Quitter ${s.n} ?`;
            ac.replaceChildren(bouton('Non', () => { e.textContent = 'Personne ne bouge.'; repos(); }), bouton(s.chef ? 'Oui, supprimer' : 'Oui, quitter', () => { const mort = s; g = g.filter((x) => x !== mort); if (!g.length) g = [{ n: 'Ma réunion', chef: true, l: [] }]; va(g[0]); e.textContent = mort.chef ? `« ${mort.n} » n’existe plus.` : `Tu as quitté ${mort.n}.`; }, 'sur'));
            ac.firstChild.focus({ preventScroll: true });
          }));
        };
        const invite = (b) => {
          const reste = tous.filter((n) => !s.l.includes(n));
          e.textContent = reste.length ? 'Qui s’assoit ici ?' : 'Tout le monde est déjà là.';
          ac.replaceChildren(...reste.slice(0, 5).map((n) => bouton(n, () => { s.l.push(n); const c = chaise(n, b.style.getPropertyValue('--a')); ch.insertBefore(c, b); void c.offsetWidth; place(); e.textContent = `${n} a sa place.`; repos(); b.focus({ preventScroll: true }); })), ...(reste.length ? [] : [bouton('Fermer', repos)]));
        };
        const va = (x) => {
          s = x;
          nom.value = x.n;
          nom.readOnly = !x.chef;
          const li = bouton('+', () => invite(li), 'li');
          li.setAttribute('aria-label', 'Inviter quelqu’un');
          const toi = bouton('Toi', () => { e.textContent = 'Ta place.'; }, 'toi');
          ch.replaceChildren(toi, ...x.l.map((n) => chaise(n)), li);
          [...ch.children].forEach((b) => b.style.setProperty('--a', '180deg'));
          void ch.offsetWidth;
          place();
          e.textContent = x.l.length ? 'La chaise vide attend quelqu’un.' : 'Nouvelle table. Donne-lui un nom.';
          v.replaceChildren(...g.map((y) => { const b = bouton(y.n, () => va(y)); b.setAttribute('aria-pressed', y === s); return b; }), bouton('+', () => { if (g.length > 3) { e.textContent = 'Quatre tables, c’est déjà beaucoup.'; return; } const y = { n: 'Ma réunion', chef: true, l: [] }; g.push(y); va(y); nom.focus({ preventScroll: true }); nom.select(); }));
          v.lastChild.setAttribute('aria-label', 'Nouveau groupe');
          repos();
        };
        nom.addEventListener('input', () => { s.n = nom.value.trim() || 'Sans nom'; v.children[g.indexOf(s)].textContent = s.n; });
        nom.addEventListener('focus', () => { if (nom.readOnly) e.textContent = 'Seul Karim peut changer ce nom.'; });
        va(s);
      },
    },
    {
      id: 'classeur', name: 'Classeur', idea: 'Chaque groupe est une chemise cartonnée. On tire un onglet, les autres s’abaissent, et la liste est écrite dessus.',
      html: fix('<h2>Le classeur</h2><p class="e" role="status"></p><div class="k"></div>'),
      css: `${B}
.fix { padding: 18px 14px 0; background: color-mix(in srgb, var(--ink) 14%, var(--surface)); }
h2 { padding: 0 6px; font-size: 25px; letter-spacing: -.02em; }
.e { min-height: 1.4em; padding: 2px 6px 10px; }
.k { position: relative; flex: 1; }
section { --f: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 38%, var(--surface)); position: absolute; left: 0; right: 0; top: 0; height: 500px; transform: translateY(var(--y)); transition: transform 420ms cubic-bezier(.5, 0, .1, 1); }
section[data-c="1"] { --f: color-mix(in srgb, var(--accent) 26%, var(--surface)); }
section[data-c="2"] { --f: color-mix(in srgb, var(--muted) 24%, var(--surface)); }
.o { position: relative; z-index: 1; display: block; width: 132px; height: 46px; margin-left: calc(var(--x) * 1px); padding: 0 12px; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: 10px 10px 0 0; background: var(--f); font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.o:focus-visible { outline-offset: -5px; }
.c { height: 460px; margin-top: -1.5px; padding: 48px 16px 16px; border: 1.5px solid var(--ink); background: var(--f); transition: padding 420ms cubic-bezier(.5, 0, .1, 1); }
[aria-expanded=true] + .c { padding-top: 12px; }
.pa { padding: 6px 14px 10px; border: 1px solid var(--ink); background: var(--surface); }
.pa input { display: block; width: 100%; height: 44px; padding: 0; border: 0; border-radius: 0; background: none; }
.pa .n { font-size: 25px; font-weight: 700; letter-spacing: -.02em; }
li { display: flex; align-items: center; justify-content: space-between; min-height: 44px; border-top: 1px solid var(--line); }
li span { position: relative; }
li span::after { content: ""; position: absolute; left: -4px; right: -4px; top: 52%; height: 2.500px; background: var(--ink); rotate: -2deg; transform: scaleX(0); transform-origin: 0 50%; transition: transform 240ms cubic-bezier(.6, 0, .3, 1); }
.raye span::after { transform: none; }
li button { min-width: 44px; font-size: 14px; text-align: right; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.pa form { border-top: 1px solid var(--line); }
.a { display: flex; align-items: center; gap: 10px; min-height: 48px; margin-top: 6px; font-weight: 600; }
.a p { flex: 1; }
.a button { padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
.a .sur { border-color: var(--alert); background: var(--alert); color: var(--alert-ink); }
.jete { transform: translate(115%, var(--y)) rotate(12deg); }
.pa .go { width: 100%; margin: 6px 0 4px; }`,
      js(root) {
        const k = root.querySelector('.k'), e = root.querySelector('.e');
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const bouton = (t, fait, c) => { const b = el('button', t, c); b.type = 'button'; b.addEventListener('click', fait); return b; };
        const minuteurs = [];
        let s, teinte = 0;
        const range = () => {
          const l = [...k.children].filter((x) => !x.classList.contains('jete')), n = l.indexOf(s), h = k.clientHeight || 520;
          l.forEach((x, i) => { const la = x === s; x.style.setProperty('--y', `${i <= n ? i * 45 : h - (l.length - i) * 52}px`); x.style.setProperty('--x', (i % 3) * 78); x.style.zIndex = i; x.querySelector('.o').setAttribute('aria-expanded', la); x.querySelector('.c').inert = !la; });
        };
        const tire = (x) => { s = x; range(); };
        const chemise = (nom, gens, chef) => {
          const x = el('section'), o = bouton(nom, () => tire(x), 'o'), c = el('div', '', 'c'), pa = el('div', '', 'pa'), ul = el('ul'), f = el('form'), i = el('input'), a = el('div', '', 'a');
          const n = el('input', '', 'n');
          x.dataset.c = teinte++ % 3;
          n.value = nom;
          n.readOnly = !chef;
          n.autocomplete = 'off';
          n.setAttribute('aria-label', 'Nom du groupe');
          n.addEventListener('input', () => { o.textContent = n.value.trim() || 'Sans nom'; });
          const ligne = (p) => { const li = el('li'), sp = el('span', p); li.append(sp); if (chef) { const b = bouton('rayer', () => { const v = li.classList.toggle('raye'); b.textContent = v ? 'remettre' : 'rayer'; b.setAttribute('aria-label', `${b.textContent} ${p}`); e.textContent = v ? `${p} n’est plus dans ${o.textContent}.` : `${p} est de retour.`; }); b.setAttribute('aria-label', `rayer ${p}`); li.append(b); } ul.append(li); };
          gens.forEach(ligne);
          i.placeholder = 'Écris un prénom à inviter';
          i.autocomplete = 'off';
          i.setAttribute('aria-label', 'Prénom à inviter');
          f.append(i);
          f.addEventListener('submit', (v) => { v.preventDefault(); const p = i.value.trim(); if (!p) return; if (ul.children.length > 3) { e.textContent = 'La feuille est pleine.'; return; } ligne(p); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ul.lastChild.firstChild.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -6px)' }], { duration: 280, easing: 'steps(8)' }); i.value = ''; e.textContent = `${p} reçoit une invitation.`; });
          const verbe = chef ? 'Jeter' : 'Quitter';
          const repos = () => a.replaceChildren(bouton(chef ? 'Jeter cette chemise' : 'Quitter ce groupe', () => {
            a.replaceChildren(el('p', chef ? 'Jeter pour tous ?' : 'Vraiment ?'), bouton('Garder', () => { repos(); a.firstChild.focus({ preventScroll: true }); }), bouton(verbe, () => { x.classList.add('jete'); x.inert = true; minuteurs.push(setTimeout(() => x.remove(), 440)); tire([...k.children].filter((y) => !y.classList.contains('jete'))[0]); e.textContent = chef ? `« ${o.textContent} » n’existe plus.` : `Tu as quitté ${o.textContent}.`; s.querySelector('.o').focus({ preventScroll: true }); }, 'sur'));
            a.children[1].focus({ preventScroll: true });
          }));
          repos();
          pa.append(n, ul, f);
          c.append(pa, a);
          x.append(o, c);
          return x;
        };
        const neuve = el('section'), c = el('div', '', 'c'), pa = el('div', '', 'pa'), f = el('form'), i = el('input', '', 'n');
        i.placeholder = 'Nom sur l’onglet';
        i.autocomplete = 'off';
        i.setAttribute('aria-label', 'Nom du nouveau groupe');
        f.append(i, el('button', 'Créer la chemise', 'go'));
        f.addEventListener('submit', (v) => { v.preventDefault(); const n = i.value.trim(); if (!n) { e.textContent = 'Écris un nom sur l’onglet.'; i.focus({ preventScroll: true }); return; } if (k.children.length > 3) { e.textContent = 'Le classeur est plein.'; return; } const x = chemise(n, [], true); k.insertBefore(x, neuve); i.value = ''; tire(x); x.querySelector('form input').focus({ preventScroll: true }); e.textContent = `« ${n} » est créé. Qui en fait partie ?`; });
        pa.append(f);
        c.append(pa);
        neuve.dataset.c = 2;
        neuve.append(bouton('+ Nouveau', () => { tire(neuve); i.focus({ preventScroll: true }); }, 'o'), c);
        const un = chemise('Projet', ['Léa', 'Jeanne', 'Sacha'], true);
        k.append(un, chemise('Le jeudi', ['Karim', 'Paul', 'Inès'], false), neuve);
        tire(un);
        e.textContent = 'Tire un onglet.';
        return () => minuteurs.forEach(clearTimeout);
      },
    },
    {
      id: 'croise', name: 'Tableau croisé', idea: 'Les personnes en lignes, les groupes en colonnes. Qui est où se lit d’un coup, et inviter, c’est cocher une case.',
      html: fix('<h2>Qui est où</h2><table><thead><tr></tr></thead><tbody></tbody></table><form class="ad" novalidate><input aria-label="Ajouter une personne" placeholder="Prénom ou e-mail" autocomplete="off"><button>Ajouter</button></form><div class="b"><p class="e" role="status"></p><div class="a"></div></div>'),
      css: `${B}
.fix { padding: 20px 0 0; }
h2 { padding: 0 16px 8px; font-size: 26px; letter-spacing: -.02em; }
table { border-collapse: collapse; table-layout: fixed; width: 100%; }
th { padding: 0; text-align: left; font-weight: 600; }
thead th:first-child { width: 78px; }
thead button { width: 100%; height: 56px; padding: 0 2px; text-align: center; font-weight: 700; font-size: 14px; letter-spacing: -.03em; line-height: 1.1; overflow: hidden; overflow-wrap: anywhere; }
thead th:last-child { width: 52px; }
thead [aria-pressed=true] { background: var(--ink); color: var(--surface); }
thead button:focus-visible, tbody button:focus-visible { outline-offset: -4px; }
tbody th { padding-left: 16px; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
tbody tr { border-top: 1px solid var(--line); }
td { padding: 0; }
td.on { background: color-mix(in srgb, var(--accent) 12%, transparent); }
td button { display: grid; place-items: center; width: 100%; height: 45px; }
td button::before { content: ""; width: 24px; height: 24px; border: 1.5px solid var(--muted); border-radius: 5px; transition: background-color 120ms, border-color 120ms; }
td [aria-pressed=true]::before { border-color: var(--accent); background: var(--accent); }
td button::after { content: ""; position: absolute; width: 7px; height: 13px; margin-top: -4px; border: solid var(--accent-ink); border-width: 0 3px 3px 0; rotate: 45deg; scale: 0; transition: scale 200ms cubic-bezier(.3, 1.7, .5, 1); }
td [aria-pressed=true]::after { scale: 1; }
td:last-child { text-align: center; color: var(--muted); font-size: 14px; font-variant-numeric: tabular-nums; }
.ad { display: flex; border-block: 1px solid var(--line); }
.ad input { flex: 1; min-width: 0; height: 48px; padding: 0 16px; border: 0; background: none; }
.ad button { padding: 0 16px; font-weight: 700; }
.ad :focus-visible { outline-offset: -4px; }
.b { display: flex; flex-direction: column; flex: 1; padding: 12px 16px; background: var(--sunken); }
.e { min-height: 1.4em; }
.a { display: flex; gap: 8px; margin-top: auto; }
.a input { flex: 1; min-width: 0; height: 46px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-weight: 600; }
.a button { flex: none; min-height: 46px; padding: 0 13px; border: 1.5px solid var(--ink); border-radius: var(--r); font-weight: 600; }
.a .su { border-color: var(--alert); color: var(--alert); }
.a .sur { border-color: var(--alert); background: var(--alert); color: var(--alert-ink); }`,
      js(root) {
        const tr = root.querySelector('thead tr'), tb = root.querySelector('tbody'), e = root.querySelector('.e'), a = root.querySelector('.a');
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const bouton = (t, fait, c) => { const b = el('button', t, c); b.type = 'button'; b.addEventListener('click', fait); return b; };
        const gens = ['Léa', 'Jeanne', 'Sacha', 'Karim', 'Paul', 'Inès'];
        let g = [{ n: 'Projet', chef: true, l: new Set(['Léa', 'Jeanne', 'Sacha']) }, { n: 'Points du jeudi', chef: false, l: new Set(['Karim', 'Paul', 'Inès']) }], s = g[0];
        const compte = (x) => { const n = x.l.size; e.textContent = n ? `${x.n} : ${n} personne${n > 1 ? 's' : ''} et toi.` : `${x.n} : toi, pour l’instant. Coche des cases.`; };
        const outils = () => {
          if (!s) { a.replaceChildren(); return; }
          const verbe = s.chef ? 'Supprimer' : 'Quitter';
          const su = bouton(verbe, () => {
            e.textContent = s.chef ? `Supprimer ${s.n} pour tout le monde ?` : `Quitter ${s.n} ?`;
            a.replaceChildren(bouton('Garder', () => { outils(); compte(s); }), bouton(`Oui, ${verbe.toLowerCase()}`, () => { const m = s; g = g.filter((x) => x !== m); s = g[0]; peint(); e.textContent = m.chef ? `« ${m.n} » n’existe plus.` : `Tu as quitté ${m.n}.`; tr.querySelector('button').focus({ preventScroll: true }); }, 'sur'));
            a.firstChild.focus({ preventScroll: true });
          }, 'su');
          if (s.chef) { const i = el('input'); i.value = s.n; i.maxLength = 18; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Nom du groupe'); i.addEventListener('input', () => { s.n = i.value.trim() || 'Sans nom'; tr.querySelector('[aria-pressed=true]').textContent = s.n; }); a.replaceChildren(i, su); } else a.replaceChildren(su);
        };
        const peint = () => {
          const plus = bouton('+', () => { if (g.length > 2) { e.textContent = 'Trois groupes, le tableau est plein.'; return; } s = { n: 'Nouveau', chef: true, l: new Set() }; g.push(s); peint(); compte(s); const i = a.querySelector('input'); i.focus({ preventScroll: true }); i.select(); });
          plus.style.fontSize = '24px';
          plus.setAttribute('aria-label', 'Nouveau groupe');
          const th = (x) => { const t = el('th'); t.scope = 'col'; t.append(x); return t; };
          const vide = el('th');
          vide.append(el('span', 'Prénom', 'sr'));
          tr.replaceChildren(vide, ...g.map((x) => { const b = bouton(x.n, () => { s = x; peint(); compte(x); tr.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', x === s); return th(b); }), th(plus));
          tb.replaceChildren(...gens.map((n) => {
            const r = el('tr'), t = el('th', n), f = el('td');
            t.scope = 'row';
            const total = () => { f.textContent = g.filter((x) => x.l.has(n)).length || '–'; };
            total();
            r.append(t, ...g.map((x) => { const d = el('td', '', x === s ? 'on' : ''), b = bouton('', () => { const la = x.l.has(n); if (la && !x.chef) { e.textContent = `Seul Karim peut retirer ${n} du jeudi.`; return; } if (la) x.l.delete(n); else x.l.add(n); b.setAttribute('aria-pressed', !la); total(); e.textContent = la ? `${n} n’est plus dans ${x.n}.` : `${n} reçoit une invitation pour « ${x.n} ».`; }); b.setAttribute('aria-pressed', x.l.has(n)); b.setAttribute('aria-label', `${n}, ${x.n}`); d.append(b); return d; }), f);
            return r;
          }));
          outils();
        };
        root.querySelector('.ad').addEventListener('submit', (v) => { v.preventDefault(); const i = v.target.querySelector('input'), n = i.value.trim().split('@')[0]; if (!n) { i.focus({ preventScroll: true }); return; } if (gens.length > 6) { e.textContent = 'Sept personnes, le tableau est plein.'; return; } gens.push(n); if (s) s.l.add(n); i.value = ''; peint(); e.textContent = s ? `${n} reçoit une invitation pour « ${s.n} ».` : `${n} est dans le tableau.`; });
        peint();
        compte(s);
      },
    },
    {
      id: 'croisement', name: 'Cercles croisés', idea: 'Deux groupes se chevauchent, et au milieu il y a ceux des deux. On touche un prénom, il change de zone.',
      html: fix('<div class="z"><div class="c c0"></div><div class="c c1"></div><button class="t t0"></button><button class="t t1"></button><div class="q q0"></div><div class="q q2"></div><div class="q q1"></div></div><div class="ho"><span>Dehors</span><div class="q q3"></div></div><div class="b"><p class="e" role="status"></p><div class="a"></div></div>'),
      css: `${B}
.z { position: relative; flex: none; height: 414px; }
.c { position: absolute; left: 50%; width: 264px; height: 264px; margin-left: -132px; border: 2px solid var(--ink); border-radius: 50%; transition: background-color 200ms, scale 360ms cubic-bezier(.3, 1.5, .5, 1); }
.c0 { top: 8px; background: color-mix(in srgb, var(--accent) 34%, transparent); }
.c1 { top: 142px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, transparent); }
.c.vide { background: none; border-style: dashed; scale: .94; }
.t { position: absolute; left: 50%; translate: -50% 0; max-width: 176px; padding: 0 10px; font-size: 19px; font-weight: 700; letter-spacing: -.01em; white-space: nowrap; text-decoration: underline 2px; text-underline-offset: 5px; }
.t0 { top: 16px; }
.t1 { top: 358px; }
.q { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 6px; }
.z .q { position: absolute; left: 50%; translate: -50% 0; }
.q0 { top: 72px; width: 210px; height: 76px; align-content: flex-start; }
.q2 { top: 150px; width: 190px; height: 122px; }
.q1 { top: 268px; width: 210px; height: 76px; align-content: flex-end; }
.q button { min-height: 36px; padding: 0 12px; border-radius: 18px; background: var(--ink); color: var(--surface); font-weight: 600; font-size: 14px; position: relative; }
.q button::before { content: ""; position: absolute; inset: -4px -2px; }
.ho { display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 4px 16px; border-top: 2px dashed var(--ink); }
.ho .q { justify-content: flex-start; }
.ho button { background: var(--surface); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
.b { flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding: 9px 16px 12px; background: var(--ink); color: var(--surface); }
.b :focus-visible { outline-color: var(--surface); }
.e { min-height: 1.4em; font-weight: 600; }
.a { display: flex; flex-wrap: wrap; gap: 6px 8px; }
.a button { flex: auto; padding: 0 10px; border: 1.5px solid currentColor; border-radius: var(--r); font-weight: 600; text-align: center; }
.a input { flex: 1 0 100%; min-width: 0; height: 44px; padding: 0 10px; border: 1.5px solid currentColor; border-radius: var(--r); background: none; font-weight: 600; }
.a .sur { background: var(--alert); color: var(--alert-ink); border-color: var(--alert); }`,
      js(root) {
        const c = root.querySelectorAll('.c'), t = root.querySelectorAll('.t'), z = [0, 1, 2, 3].map((n) => root.querySelector(`.q${n}`)), e = root.querySelector('.e'), a = root.querySelector('.a');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const bouton = (x, fait, k) => { const b = root.ownerDocument.createElement('button'); b.textContent = x; if (k) b.className = k; b.addEventListener('click', fait); return b; };
        let g = [{ n: 'Projet', chef: true, l: new Set(['Léa', 'Jeanne', 'Sacha']) }, { n: 'Points du jeudi', chef: true, l: new Set(['Léa', 'Karim', 'Paul']) }], vue = [g[0], g[1]];
        const zone = (n) => { const [x, y] = vue.map((v) => !!v && v.l.has(n)); return x && y ? 2 : x ? 0 : y ? 1 : 3; };
        const ou = () => [`dans ${vue[0]?.n}`, `dans ${vue[1]?.n}`, 'dans les deux', 'dehors'];
        const p = ['Léa', 'Jeanne', 'Sacha', 'Karim', 'Paul', 'Inès'].map((n) => {
          const b = bouton(n, () => {
            let k = zone(n);
            const suite = [2, 3, 1, 0];
            do { k = suite[k]; } while ((!vue[0] && (k === 0 || k === 2)) || (!vue[1] && (k === 1 || k === 2)));
            vue.forEach((v, i) => { if (!v) return; if (k === 2 || k === i) v.l.add(n); else v.l.delete(n); });
            bouge(b);
            e.textContent = `${n} est ${ou()[k]}.`;
          });
          return b;
        });
        const bouge = (qui) => {
          const de = p.map((x) => (x.isConnected ? x.getBoundingClientRect() : null)), foc = root.activeElement;
          p.forEach((x) => { z[zone(x.textContent)].append(x); x.setAttribute('aria-label', `${x.textContent}, ${ou()[zone(x.textContent)]}`); });
          if (p.includes(foc)) foc.focus({ preventScroll: true });
          vue.forEach((v, i) => { c[i].classList.toggle('vide', !v); t[i].textContent = v ? v.n : 'Créer un groupe'; });
          if (calme) return;
          p.forEach((x, i) => { if (!de[i]) return; const r = x.getBoundingClientRect(), dx = de[i].left - r.left, dy = de[i].top - r.top; if (dx || dy) x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: x === qui ? 460 : 260, easing: x === qui ? 'cubic-bezier(.3, 1.4, .5, 1)' : 'ease-out' }); });
        };
        const repos = () => a.replaceChildren(bouton('Un groupe de ceux du milieu', () => {
          const l = [...(vue[0]?.l || [])].filter((n) => vue[1]?.l.has(n));
          if (!l.length) { e.textContent = 'Personne au milieu pour l’instant.'; return; }
          const x = { n: l.length > 2 ? 'Le noyau' : l.join(' et '), chef: true, l: new Set(l) };
          g.push(x);
          vue[1] = x;
          bouge();
          e.textContent = `${x.n} : nouveau groupe créé.`;
          edite(1);
        }));
        const edite = (i) => {
          if (!vue[i]) { const x = { n: 'Nouveau groupe', l: new Set() }; g.push(x); vue[i] = x; bouge(); }
          const v = vue[i], n = root.ownerDocument.createElement('input');
          n.value = v.n;
          n.maxLength = 16;
          n.autocomplete = 'off';
          n.setAttribute('aria-label', 'Nom du groupe');
          n.addEventListener('input', () => { v.n = n.value.trim() || 'Sans nom'; t[i].textContent = v.n; });
          n.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === 'Escape') { repos(); t[i].focus({ preventScroll: true }); } });
          const autre = g.find((x) => !vue.includes(x));
          a.replaceChildren(n, ...(autre ? [bouton('Autre', () => { g.push(g.splice(g.indexOf(v), 1)[0]); vue[i] = g.find((x) => !vue.includes(x)); bouge(); e.textContent = `Tu compares avec ${vue[i].n}.`; repos(); })] : []), bouton('Supprimer', () => {
            e.textContent = `Supprimer ${v.n} pour tout le monde ?`;
            a.replaceChildren(bouton('Garder', () => { repos(); e.textContent = 'Rien n’a bougé.'; }), bouton('Oui, supprimer', () => { g = g.filter((x) => x !== v); vue[i] = g.find((x) => !vue.includes(x)) || null; bouge(); e.textContent = `« ${v.n} » n’existe plus.`; repos(); }, 'sur'));
            a.firstChild.focus({ preventScroll: true });
          }));
          n.focus({ preventScroll: true });
          n.select();
        };
        t.forEach((b, i) => b.addEventListener('click', () => { edite(i); e.textContent = `${vue[i].l.size} personne${vue[i].l.size > 1 ? 's' : ''} et toi. Change le nom si tu veux.`; }));
        bouge();
        repos();
        e.textContent = 'Touche un prénom pour le déplacer.';
      },
    },
    {
      id: 'prochain', name: 'Prochaine réunion', idea: 'Un groupe sert à se réunir : la page montre quand, quoi et qui n’a pas répondu. Les réglages passent derrière.',
      html: fix(`<h2>Vos prochaines réunions</h2><div class="l">${[['Projet', 'Lundi', 'bilan', 'Bilan trimestriel', ['Léa', 'Jeanne', 'Sacha'], 'Sacha', 1], ['Points du jeudi', 'Le 31', 'notes', 'Notes de Karim', ['Karim', 'Paul', 'Inès'], 'Inès', 0]].map(([n, j, d, t, g, m, c]) => `<section data-chef="${c}" data-m="${m}" data-g="${g}"><div class="im">${plat(d)}</div><div class="tx"><h3>${j}</h3><p class="n">${n}</p><p>${t}</p></div><p class="r"></p><div class="a"></div></section>`).join('')}</div><p class="e" role="status"></p><form class="cr" novalidate><input aria-label="Nom du nouveau groupe" placeholder="Un nouveau groupe" autocomplete="off"><button>Créer</button></form>`),
      css: `${B}
.fix { padding: 20px 0 0; }
h2 { padding: 0 20px 12px; font-size: 25px; letter-spacing: -.02em; }
.l { flex: 1; overflow: auto; scrollbar-width: none; }
section { display: grid; grid-template-columns: 92px 1fr; gap: 0 16px; padding: 14px 20px 12px; border-top: 1.5px solid var(--ink); }
.im { align-self: center; width: 92px; }
.vi .im { display: grid; place-items: center; height: 92px; border: 2px dashed var(--muted); border-radius: 50%; }
.tx { align-self: center; min-width: 0; }
h3 { font-size: 34px; line-height: 1; letter-spacing: -.035em; }
.n { margin-top: 4px; font-weight: 700; overflow-wrap: anywhere; }
.r { grid-column: 1 / -1; min-height: 2.7em; padding-top: 10px; }
.a { grid-column: 1 / -1; display: flex; gap: 8px; min-height: 52px; padding: 8px 0 0; }
.a > * { animation: entre 220ms var(--ease); }
.a button { flex: auto; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); text-align: center; font-weight: 600; }
.a .f { background: var(--ink); color: var(--surface); }
.a input { flex: 1; min-width: 0; height: 44px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
.a .ic { flex: none; width: 48px; font-size: 20px; }
.a .su { border-color: var(--alert); color: var(--alert); }
.a .sur { border-color: var(--alert); background: var(--alert); color: var(--alert-ink); }
.e { min-height: 1.4em; padding: 8px 20px; font-weight: 600; }
.cr { display: flex; border-top: 1.5px solid var(--ink); }
.cr input { flex: 1; min-width: 0; height: 56px; padding: 0 20px; border: 0; background: none; font-size: 16px; }
.cr button { padding: 0 20px; font-weight: 700; }
.cr :focus-visible { outline-offset: -5px; }
@keyframes entre { from { opacity: 0; transform: translateY(8px); } }`,
      js(root) {
        const l = root.querySelector('.l'), e = root.querySelector('.e');
        const el = (t, x, c) => { const n = root.ownerDocument.createElement(t); n.textContent = x || ''; if (c) n.className = c; return n; };
        const bouton = (t, fait, c) => { const b = el('button', t, c); b.type = 'button'; b.addEventListener('click', fait); return b; };
        const liste = (x) => (x.length > 1 ? `${x.slice(0, -1).join(', ')} et ${x.at(-1)}` : x[0]);
        const branche = (s) => {
          const chef = s.dataset.chef === '1', g = s.dataset.g ? s.dataset.g.split(',') : [], n = s.querySelector('.n'), r = s.querySelector('.r'), a = s.querySelector('.a');
          let manque = s.dataset.m, relance = false;
          const dit = () => { const la = g.filter((x) => x !== manque); r.textContent = g.length ? `${liste([...la, 'toi'])}. ${manque ? `${manque} n’a pas répondu${relance ? ', relance envoyée' : ''}.` : 'Tout le monde vient.'}` : 'Toi, pour l’instant. Invite les autres.'; };
          const repos = (foc) => {
            const p = bouton('⋯', regle, 'ic');
            p.setAttribute('aria-label', `Régler ${n.textContent}`);
            a.replaceChildren(...(manque ? [bouton(relance ? 'Relance envoyée' : `Relancer ${manque}`, () => { relance = true; dit(); e.textContent = `${manque} reçoit un petit rappel.`; repos(true); }, relance ? '' : 'f')] : []), bouton('Inviter', () => champ('Prénom ou e-mail', '', (v) => { g.push(v); manque = v; relance = false; dit(); e.textContent = `${v} reçoit une invitation.`; }), g.length ? '' : 'f'), p);
            if (foc) a.firstChild.focus({ preventScroll: true });
          };
          const champ = (t, v, fait) => { const i = el('input'); i.value = v; i.placeholder = t; i.autocomplete = 'off'; i.setAttribute('aria-label', t); const ok = () => { if (i.value.trim()) fait(i.value.trim()); repos(true); }; i.addEventListener('keydown', (k) => { if (k.key === 'Enter') ok(); if (k.key === 'Escape') repos(true); }); const b = bouton('OK', ok, 'f'); b.style.flex = 'none'; b.style.minWidth = '56px'; a.replaceChildren(i, b); i.focus({ preventScroll: true }); i.select(); };
          const regle = () => {
            const verbe = chef ? 'Supprimer' : 'Quitter';
            const f = bouton('×', () => repos(true), 'ic');
            f.setAttribute('aria-label', 'Revenir à la réunion');
            a.replaceChildren(...(chef ? [bouton('Renommer', () => champ('Nom du groupe', n.textContent, (v) => { n.textContent = v; e.textContent = 'Nom changé.'; }))] : []), bouton(verbe, () => { r.textContent = chef ? `Supprimer ${n.textContent} ? La réunion est annulée pour tout le monde.` : `Quitter ${n.textContent} ? Tu ne viens plus à la réunion.`; a.replaceChildren(bouton('Garder', () => { dit(); repos(true); }), bouton(`Oui, ${verbe.toLowerCase()}`, () => { s.remove(); e.textContent = chef ? `« ${n.textContent} » n’existe plus.` : `Tu as quitté ${n.textContent}.`; root.querySelector('.cr input').focus({ preventScroll: true }); }, 'sur')); a.firstChild.focus({ preventScroll: true }); }, 'su'), f);
            a.firstChild.focus({ preventScroll: true });
          };
          dit();
          repos();
        };
        l.querySelectorAll('section').forEach(branche);
        root.querySelector('.cr').addEventListener('submit', (v) => {
          v.preventDefault();
          const i = v.target.querySelector('input'), n = i.value.trim();
          if (!n) { e.textContent = 'Donne-lui un nom.'; i.focus({ preventScroll: true }); return; }
          const s = el('section', '', 'vi'), im = el('div', '?', 'im'), tx = el('div', '', 'tx');
          im.setAttribute('aria-hidden', true);
          tx.append(el('h3', 'Quand ?'), el('p', n, 'n'), el('p', 'Aucune réunion prévue'));
          s.dataset.chef = 1;
          s.append(im, tx, el('p', '', 'r'), el('div', '', 'a'));
          branche(s);
          l.prepend(s);
          l.scrollTop = 0;
          i.value = '';
          e.textContent = `« ${n} » est créé.`;
        });
      },
    },
    {
      id: 'les-gens', name: 'Les gens d’abord', idea: 'On touche les visages, le groupe se forme et trouve son nom tout seul. S’il existe déjà, la page le reconnaît.',
      html: fix(`<h2>Avec qui ?</h2><div class="g">${['Léa', 'Jeanne', 'Sacha', 'Karim', 'Paul', 'Inès'].map((n) => `<button aria-pressed="false" data-n="${n}"><i aria-hidden="true">${n[0]}</i>${n}</button>`).join('')}</div><div class="f"><p class="k"></p><input aria-label="Nom du groupe" autocomplete="off" maxlength="22"><div class="a"></div></div><div class="dd"><h3>Tes groupes</h3><div class="l"></div></div>`),
      css: `${B}
.fix { padding: 24px 20px 14px; }
h2 { font-size: 34px; font-weight: 500; letter-spacing: -.03em; }
.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px 4px; margin-top: 18px; }
.g button { display: grid; justify-items: center; gap: 4px; text-align: center; }
.g i { display: grid; place-items: center; width: 68px; height: 68px; border-radius: 50%; background: color-mix(in srgb, var(--muted) 16%, var(--surface)); font-style: normal; font-size: 27px; font-weight: 500; transition: background-color 320ms, color 1ms 110ms, transform 320ms var(--ease), box-shadow 320ms; }
.g [aria-pressed=true] i { background: var(--accent); color: var(--accent-ink); transform: translateY(-5px); box-shadow: 0 0 0 4px var(--surface), 0 0 0 6px var(--ink); }
.f { margin-top: 20px; padding: 14px 0 0; border-top: 1px solid var(--line); min-height: 158px; }
.k { min-height: 1.4em; color: var(--muted); }
.f input { display: block; width: 100%; height: 50px; padding: 0; border: 0; background: none; font-size: 26px; font-weight: 500; letter-spacing: -.02em; text-overflow: ellipsis; }
.a { display: flex; gap: 8px; margin-top: 8px; }
.a button { flex: 1; min-height: 50px; padding: 0 10px; border-radius: 25px; background: var(--sunken); text-align: center; font-weight: 600; }
.a .p { background: var(--ink); color: var(--surface); }
.a .su { color: var(--alert); }
.a .sur { background: var(--alert); color: var(--alert-ink); }
.dd { margin-top: auto; }
h3 { font-size: 15px; font-weight: 500; color: var(--muted); }
.l { display: flex; gap: 8px; margin: 4px -20px -4px; padding: 4px 20px; overflow: auto; scrollbar-width: none; }
.l button { flex: none; padding: 0 16px; border: 1px solid var(--muted); border-radius: 22px; }
.l [aria-pressed=true] { border-color: var(--ink); background: var(--ink); color: var(--surface); }`,
      js(root) {
        const v = [...root.querySelectorAll('.g button')], k = root.querySelector('.k'), nom = root.querySelector('.f input'), a = root.querySelector('.a'), l = root.querySelector('.l');
        const bouton = (t, fait, c) => { const b = root.ownerDocument.createElement('button'); b.textContent = t; if (c) b.className = c; b.addEventListener('click', fait); return b; };
        const liste = (x) => (x.length > 1 ? `${x.slice(0, -1).join(', ')} et ${x.at(-1)}` : x[0] || '');
        const cle = (x) => [...x].sort().join();
        let g = [{ n: 'Projet', chef: true, l: ['Léa', 'Jeanne', 'Sacha'] }, { n: 'Points du jeudi', chef: false, l: ['Karim', 'Paul', 'Inès'] }], edite = null, dernier = '';
        const pris = () => v.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.n);
        const met = (x) => v.forEach((b) => b.setAttribute('aria-pressed', x.includes(b.dataset.n)));
        const fin = (t) => { edite = null; met([]); peint(); k.textContent = t; };
        const peint = () => {
          const p = pris(), x = edite || g.find((y) => cle(y.l) === cle(p));
          nom.hidden = !p.length && !x;
          nom.readOnly = !!x && !x.chef;
          nom.value = x ? x.n : liste(p);
          l.replaceChildren(...g.map((y) => { const b = bouton(y.n, () => { edite = null; met(x === y ? [] : y.l); peint(); l.children[g.indexOf(y)].focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', x === y); return b; }));
          if (!p.length && !edite) { k.textContent = 'Touche une ou plusieurs personnes.'; a.replaceChildren(); return; }
          if (!x) {
            k.textContent = p.length > 1 ? `${p.length} personnes et toi. On l’appelle comme ça ?` : 'Une personne et toi. On l’appelle comme ça ?';
            a.replaceChildren(bouton('Former ce groupe', () => { const y = { n: nom.value.trim() || liste(p), chef: true, l: p }; g.unshift(y); dernier = y.n; peint(); k.textContent = `« ${dernier} » est créé.`; l.scrollLeft = 0; l.firstChild.focus({ preventScroll: true }); }, 'p'));
            return;
          }
          if (edite) { k.textContent = 'Touche qui tu veux ajouter ou retirer.'; a.replaceChildren(bouton('C’est bon', () => { const avant = x.l.length; x.l = p; edite = null; peint(); k.textContent = p.length > avant ? 'Les invitations sont parties.' : 'Groupe mis à jour.'; a.firstChild?.focus({ preventScroll: true }); }, 'p')); return; }
          k.textContent = x.chef ? 'Ce groupe existe déjà. Touche son nom pour le changer.' : 'Le groupe de Karim. Tu en fais partie.';
          const verbe = x.chef ? 'Supprimer' : 'Quitter';
          a.replaceChildren(...(x.chef ? [bouton('Inviter, retirer', () => { edite = x; peint(); v[0].focus({ preventScroll: true }); })] : []), bouton(verbe, () => {
            k.textContent = x.chef ? `Supprimer ${x.n} pour tout le monde ?` : `Quitter ${x.n} ?`;
            a.replaceChildren(bouton('Garder', () => { peint(); a.lastChild.focus({ preventScroll: true }); }), bouton(`Oui, ${verbe.toLowerCase()}`, () => { g = g.filter((y) => y !== x); fin(x.chef ? `« ${x.n} » n’existe plus.` : `Tu as quitté ${x.n}.`); v[0].focus({ preventScroll: true }); }, 'sur'));
            a.firstChild.focus({ preventScroll: true });
          }, 'su'));
        };
        v.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); peint(); }));
        nom.addEventListener('input', () => { const p = pris(), x = edite || g.find((y) => cle(y.l) === cle(p)); if (x) { x.n = nom.value.trim() || 'Sans nom'; l.children[g.indexOf(x)].textContent = x.n; } });
        peint();
      },
    },
  ],
};

const PAGES = ['Aujourd’hui', 'Semaine', 'Bibliothèque', 'Commandes'];
const LANGUES = ['Français', 'English'];
const MAGASINS = ['Papeterie', 'Grossiste', 'En ligne'];
const UNITES = ['Heures', 'Jours'];
const JOURS = ['Chaque jour', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const jours = (k) => JOURS.map((j, i) => `<option${i === k ? ' selected' : ''}>${j}</option>`).join('');

const preferences = {
  id: 'preferences', name: 'Préférences', size: 'm', trigger: 'change la langue, les unités, puis l’heure d’un rappel',
  spec: 'Groupes de boutons radio : page de départ, langue, fournisseur, unités. Cases de rappels avec heure et jour. Mentions « Bientôt ».',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Quatre groupes de boutons radio, puis les rappels à cocher.',
      html: tel(`<div class="p"><h2>Préférences</h2>${[['Page de départ', PAGES], ['Langue', [...LANGUES, 'Español']], ['Fournisseur', MAGASINS], ['Unités', ['Heures et minutes', 'Jours et demi-journées']]].map(([t, o], g) => `<fieldset><legend>${t}</legend>${o.map((x, i) => `<label><input type="radio" name="co-p${g}"${i ? '' : ' checked'}${x === 'Español' ? ' disabled' : ''}>${x}${x === 'Español' ? '<small>Bientôt</small>' : ''}</label>`).join('')}</fieldset>`).join('')}<fieldset><legend>Rappels</legend>${[['Commander les fournitures', 6, '10:00', 1], ['Préparer le point', 0, '18:00', 0]].map(([t, j, h, c]) => `<label><input type="checkbox"${c ? ' checked' : ''}>${t}</label><div class="r"><select aria-label="Jour : ${t}"${c ? '' : ' disabled'}>${jours(j)}</select>${heures(h, `aria-label="Heure : ${t}"${c ? '' : ' disabled'}`)}</div>`).join('')}<label><input type="checkbox" disabled>Par SMS<small>Bientôt</small></label></fieldset><p class="e" role="status"></p></div>`),
      css: `${B}
.p { padding: 18px 20px; }
h2 { font-size: 28px; letter-spacing: -.015em; }
fieldset { margin-top: 18px; }
legend { padding: 0; font-weight: 700; font-size: 17px; }
label { display: flex; align-items: center; gap: 12px; min-height: 44px; border-bottom: 1px solid var(--line); cursor: pointer; }
label input { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); }
label:has(:disabled) { color: var(--muted); cursor: default; }
small { margin-left: auto; font-size: 14px; }
.r { display: flex; gap: 8px; padding: 8px 0 10px 32px; }
select { flex: 1; min-width: 0; height: 44px; padding: 0 8px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); }
select:disabled { opacity: .5; }
.e { min-height: 1.4em; margin-top: 10px; }`,
      js(root) {
        const e = root.querySelector('.e');
        root.querySelector('.p').addEventListener('change', (v) => {
          if (v.target.type === 'checkbox') v.target.closest('label').nextElementSibling.querySelectorAll('select, input').forEach((x) => { x.disabled = !v.target.checked; });
          e.textContent = 'Enregistré.';
        });
      },
    },
    {
      id: 'sans-ouvrir', name: 'Tout sous les yeux', idea: 'Toutes les réponses possibles tiennent sur un écran, sans rien ouvrir. Un trait glisse sous le mot choisi.',
      html: fix(`<h2>Préférences</h2>${[['Page de départ', PAGES], ['Langue', [...LANGUES, 'Español']], ['Fournisseur', MAGASINS], ['Unités', UNITES]].map(([t, o], g) => `<fieldset><legend>${t}</legend>${o.map((x, i) => `<label><input type="radio" name="co-s${g}"${i ? '' : ' checked'}${x === 'Español' ? ' disabled' : ''}><span>${x}${x === 'Español' ? ', bientôt' : ''}</span></label>`).join('')}<i aria-hidden="true"></i></fieldset>`).join('')}<fieldset class="ra"><legend>Rappels</legend>${[['Commandes', 6, '10:00', 1], ['Point', 0, '18:00', 0]].map(([t, j, h, c]) => `<div class="r"><label><input type="checkbox" role="switch" aria-label="Rappel : ${t}"${c ? ' checked' : ''}><b>${t}</b></label><select aria-label="Jour : ${t}">${jours(j)}</select>${heures(h, `aria-label="Heure : ${t}"`)}</div>`).join('')}</fieldset><p class="e" role="status">Tout s’enregistre au fur et à mesure.</p>`),
      css: `${B}
.fix { padding: 20px 18px 12px; }
h2 { font-size: 27px; letter-spacing: -.02em; margin-bottom: 4px; }
fieldset { position: relative; display: flex; flex-wrap: wrap; justify-content: space-between; min-width: 0; border-bottom: 1px solid var(--line); }
fieldset:not(.ra):not(:nth-of-type(1)) { justify-content: flex-start; gap: 0 22px; }
legend { float: left; width: 100%; padding: 9px 0 0; font-size: 14px; color: var(--muted); }
label { display: grid; place-items: center; min-width: 44px; min-height: 44px; cursor: pointer; }
fieldset > label { font-size: 14px; letter-spacing: -.02em; }
fieldset:first-of-type > label { letter-spacing: -.04em; }
label:has(:checked) { font-weight: 600; }
label:has(:disabled) { color: var(--muted); cursor: default; }
label:has(:focus-visible) { outline: 3px solid var(--accent); }
[type=radio] { position: absolute; opacity: 0; }
fieldset > i { position: absolute; left: 0; bottom: -1px; width: 100px; height: 4px; background: var(--accent); transform-origin: 0 0; transform: translateX(var(--x, 0)) scaleX(var(--l, .5)); transition: transform 300ms var(--ease); }
.ra { border: 0; }
.r { display: grid; grid-template-columns: 1fr 108px 60px; align-items: center; gap: 3px; width: 100%; min-height: 54px; }
.r label { display: flex; justify-content: start; gap: 6px; font-size: 14px; font-weight: 400; }
[role=switch] { appearance: none; position: relative; flex: none; width: 40px; height: 24px; margin: 0; border: 2px solid var(--ink); border-radius: 12px; cursor: pointer; transition: background-color 160ms; }
[role=switch]::after { content: ""; position: absolute; left: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--ink); transition: transform 200ms var(--ease), background-color 160ms; }
[role=switch]:checked { background: var(--ink); }
[role=switch]:checked::after { transform: translateX(16px); background: var(--surface); }
select { min-width: 0; width: 100%; height: 44px; padding: 0 2px; border: 0; border-bottom: 1.5px solid var(--ink); border-radius: 0; background: var(--surface); font-size: 14px; letter-spacing: -.02em; }
.r:has([role=switch]:not(:checked))  select { border-color: var(--line); color: var(--muted); }
.e { margin-top: auto; }`,
      js(root) {
        const e = root.querySelector('.e'), f = [...root.querySelectorAll('fieldset:not(.ra)')];
        const pose = (x) => { const s = x.querySelector(':checked + span'), a = s.getBoundingClientRect(), b = x.getBoundingClientRect(), k = x.querySelector('i'); k.style.setProperty('--x', `${a.left - b.left}px`); k.style.setProperty('--l', a.width / 100); };
        f.forEach((x) => { pose(x); x.addEventListener('change', (v) => { pose(x); e.textContent = `${x.querySelector('legend').textContent} : ${v.target.nextElementSibling.textContent}.`; }); });
        root.querySelectorAll('.r').forEach((r) => {
          const c = r.querySelector('[role=switch]'), s = r.querySelector('select'), h = r.querySelector('.hm'), n = r.querySelector('b').textContent;
          r.addEventListener('change', (v) => { if (v.target !== c) c.checked = true; e.textContent = c.checked ? `${n} : ${s.value.toLowerCase()} à ${h.value}.` : `${n} : plus de rappel.`; });
        });
        const o = new ResizeObserver(() => f.forEach(pose));
        o.observe(f[0]);
        return () => o.disconnect();
      },
    },
    {
      id: 'apercu', name: 'On voit l’effet', idea: 'Un petit écran en haut montre ce que chaque réglage change vraiment : les mots, les quantités, le rappel.',
      html: fix(`<div class="ec"><div class="no"><b></b><span></span></div><h2></h2><div class="ca"><div class="im">${plat('guide')}</div><p class="q1"></p><p class="q2"></p></div><p class="ma"></p><div class="on" aria-hidden="true"><span></span><span></span><span></span><span></span></div></div><div class="l">${['Il s’ouvre sur', 'Il parle', 'Tu commandes via', 'Il compte en'].map((t) => `<button class="s"><span>${t}</span><b></b></button>`).join('')}<div class="r"><label><input type="checkbox" checked>Rappel</label><select aria-label="Jour du rappel">${jours(6)}</select>${heures('10:00', 'aria-label="Heure du rappel"')}</div><p class="so">Bientôt : le rappel par SMS</p></div>`),
      css: `${B}
.fix { background: color-mix(in srgb, var(--accent) 18%, var(--surface)); }
.ec { position: relative; flex: none; height: 312px; margin: 16px 16px 0; padding: 66px 16px 0; border: 2.500px solid var(--ink); border-bottom: 0; border-radius: 26px 26px 0 0; background: var(--surface); overflow: hidden; }
.no { position: absolute; left: 10px; right: 10px; top: 10px; display: grid; align-content: center; height: 48px; padding: 0 12px; border-radius: 12px; background: var(--ink); color: var(--surface); font-size: 14px; line-height: 1.2; transition: transform 340ms cubic-bezier(.3, 1.3, .5, 1); }
.no[data-off] { transform: translateY(-70px); }
.ec h2 { font-size: 29px; letter-spacing: -.03em; }
.ca { display: grid; grid-template-columns: 74px 1fr; align-content: center; gap: 2px 12px; margin-top: 8px; }
.im { grid-row: 1 / 3; align-self: center; }
.ca p { align-self: end; font-size: 15px; line-height: 1.2; }
.ca p + p { align-self: start; }
.ma { margin-top: 10px; font-size: 15px; }
.on { position: absolute; left: 0; right: 0; bottom: 0; display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; padding: 0 16px 4px; border-top: 1px solid var(--line); font-size: 13px; line-height: 26px; text-align: center; color: var(--muted); }
.on .ic { color: var(--ink); font-weight: 700; box-shadow: inset 0 3px var(--accent); }
.flou { animation: marque 900ms ease-out; }
.l { flex: 1; position: relative; padding: 4px 20px 0; border-top: 2.500px solid var(--ink); background: var(--surface); }
.s { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 46px; border-bottom: 1px solid var(--line); }
.s b { font-size: 17px; text-decoration: underline 2px var(--accent); text-underline-offset: 5px; }
.s:active b { translate: -4px 0; }
.r { display: grid; grid-template-columns: 1fr 112px 68px; align-items: center; gap: 8px; min-height: 52px; }
.r label { display: flex; align-items: center; gap: 8px; min-height: 44px; }
[type=checkbox] { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); }
select { min-width: 0; height: 44px; padding: 0; border: 0; background: var(--surface); font-weight: 700; }
.so { font-size: 14px; color: var(--muted); }
@keyframes marque { from, 35% { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 38%, transparent); } }`,
      js(root) {
        const $ = (s) => root.querySelector(s);
        const o = [['Aujourd’hui', 'Semaine', 'Bibliothèque', 'Commandes'], ['français', 'anglais'], ['papeterie', 'grossiste', 'site en ligne'], ['heures', 'jours']], n = [0, 0, 0, 0];
        const mots = [{ p: o[0], q: [['16 heures de travail', '4 heures de relecture'], ['2 jours de travail', 'une demi-journée de relecture']], m: ['À la papeterie : 8 €', 'Chez le grossiste : 11 €', 'En ligne : 9 €'], t: 'Ta liste est prête', a: 'à' }, { p: ['Today', 'Week', 'Library', 'Orders'], q: [['16 hours of work', '4 hours of review'], ['2 days of work', 'half a day of review']], m: ['Stationer: €8', 'Wholesaler: €11', 'Online: €9'], t: 'Your list is ready', a: 'at' }];
        const jours = ['Every day', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const b = [...root.querySelectorAll('.s b')], on = [...root.querySelectorAll('.on span')], s = $('select'), h = $('.hm'), c = $('[type=checkbox]');
        const met = (x, t, doux) => { if (x.textContent === t) return; x.textContent = t; if (doux) return; x.classList.remove('flou'); void x.offsetWidth; x.classList.add('flou'); };
        const peint = (doux) => {
          const w = mots[n[1]];
          b.forEach((x, i) => { x.textContent = o[i][n[i]]; });
          met($('h2'), w.p[n[0]], doux);
          on.forEach((x, i) => { x.textContent = w.p[i]; x.className = i === n[0] ? 'ic' : ''; });
          met($('.q1'), w.q[n[3]][0], doux);
          met($('.q2'), w.q[n[3]][1], doux);
          met($('.ma'), w.m[n[2]], doux);
          $('.no b').textContent = w.t;
          $('.no span').textContent = `${n[1] ? jours[s.selectedIndex] : s.value} ${w.a} ${h.value}`;
          $('.no').toggleAttribute('data-off', !c.checked);
        };
        root.querySelectorAll('.s').forEach((x, i) => x.addEventListener('click', () => { n[i] = (n[i] + 1) % o[i].length; peint(); }));
        [s, h].forEach((x) => x.addEventListener('input', () => { c.checked = true; peint(); }));
        c.addEventListener('change', () => peint());
        peint(true);
      },
    },
    {
      id: 'semaine', name: 'Semaine de rappels', idea: 'Les rappels sont la vraie affaire de la page : on les pose dans la semaine, au jour et à l’heure voulus.',
      html: fix(`<h2>Quand te prévenir ?</h2><fieldset><legend class="sr">Rappel à poser</legend>${['Commandes', 'Point'].map((t, i) => `<label><input type="radio" name="co-quoi" value="${i}"${i ? '' : ' checked'}><i class="m${i}" aria-hidden="true"></i>${t}</label>`).join('')}</fieldset><div class="g"><span></span>${[8, 10, 12, 18, 20].map((h) => `<span>${h} h</span>`).join('')}${JOURS.slice(1).map((j) => `<b><span aria-hidden="true">${j.slice(0, 3)}</span></b>${[8, 10, 12, 18, 20].map((h) => `<button data-j="${j.toLowerCase()}" data-h="${h}"></button>`).join('')}`).join('')}</div><p class="e" role="status"></p><div class="c">${['S’ouvre sur', 'Parle', 'Achète au', 'Compte en'].map((t) => `<button><span>${t}</span><b></b></button>`).join('')}</div>`),
      css: `${B}
.fix { padding: 16px 16px 0; }
h2 { font-size: 25px; letter-spacing: -.02em; }
fieldset { display: flex; gap: 8px; margin: 8px 0 2px; }
label { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px; border: 1.5px solid var(--line); border-radius: var(--r); font-weight: 600; cursor: pointer; }
label:has(:checked) { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
[type=radio] { position: absolute; opacity: 0; }
i { width: 16px; height: 16px; background: var(--accent); border-radius: 50%; }
.m1 { background: var(--ink); border-radius: 2px; }
.g { display: grid; grid-template-columns: 34px repeat(5, 1fr); align-items: center; }
.g > span { padding: 4px 0; text-align: center; font-size: 14px; color: var(--muted); }
.g b { font-size: 14px; font-weight: 600; text-transform: capitalize; }
.g button { position: relative; width: 100%; height: 44px; border: solid var(--line); border-width: 1px 0 0 1px; }
.g button:nth-of-type(5n) { border-right-width: 1px; }
.g button:nth-of-type(n + 31) { border-bottom-width: 1px; }
.g button:hover { background: var(--sunken); }
.g button:focus-visible { outline-offset: -3px; z-index: 1; }
.g i { position: absolute; left: 50%; top: 50%; width: 20px; height: 20px; margin: -10px; animation: pose 220ms cubic-bezier(.3, 1.6, .5, 1); }
.g i + i, .g i:has(+ i) { margin-left: -20px; width: 17px; height: 17px; }
.g i + i { margin-left: 3px; }
.e { min-height: 2.7em; padding: 7px 0 0; }
.c { display: grid; grid-template-columns: 1fr 1fr; margin: auto -16px 0; border-top: 1.5px solid var(--ink); }
.c button { min-height: 50px; padding: 4px 16px; line-height: 1.2; }
.c button:nth-child(odd) { border-right: 1px solid var(--line); }
.c button:nth-child(-n + 2) { border-bottom: 1px solid var(--line); }
.c button:focus-visible { outline-offset: -4px; }
.c span { display: block; font-size: 14px; color: var(--muted); }
@keyframes pose { from { transform: scale(0); } }`,
      js(root) {
        const e = root.querySelector('.e'), g = [...root.querySelectorAll('.g button')], nom = ['Commandes', 'Point'];
        const pris = new Map(g.map((b) => [b, new Set()]));
        const nomme = (b) => b.setAttribute('aria-label', `${b.dataset.j}, ${b.dataset.h} h${[...pris.get(b)].map((k) => `, ${nom[k]}`).join('')}`);
        const pose = (b, k) => { const s = pris.get(b); if (s.has(k)) { s.delete(k); b.querySelector(`.m${k}`).remove(); } else { s.add(k); const i = root.ownerDocument.createElement('i'); i.className = `m${k}`; b.append(i); } nomme(b); return s.has(k); };
        g.forEach((b) => { nomme(b); b.addEventListener('click', () => { const k = +root.querySelector(':checked').value, la = pose(b, k), n = g.filter((x) => pris.get(x).has(k)).length; e.textContent = la ? `${nom[k]} : rappel le ${b.dataset.j} à ${b.dataset.h} h.` : n ? `Rappel retiré. Il en reste ${n} pour ${k ? 'le point' : 'les commandes'}.` : `Plus aucun rappel pour ${k ? 'le point' : 'les commandes'}.`; }); });
        const cherche = (j, h) => g.find((b) => b.dataset.j === j && +b.dataset.h === h);
        pose(cherche('samedi', 10), 0);
        ['lundi', 'mardi', 'jeudi'].forEach((j) => pose(cherche(j, 18), 1));
        e.textContent = 'Touche une case pour poser ou retirer. Par SMS : bientôt.';
        const o = [['Aujourd’hui', 'Semaine', 'Bibliothèque', 'Commandes'], ['français', 'English'], ['papeterie', 'grossiste', 'site en ligne'], ['heures', 'jours']];
        root.querySelectorAll('.c button').forEach((b, i) => { let n = 0; const x = b.querySelector('b'); x.textContent = o[i][0]; b.addEventListener('click', () => { n = (n + 1) % o[i].length; x.textContent = o[i][n]; }); });
      },
    },
    {
      id: 'pupitre', name: 'Pupitre', idea: 'Quatre gros boutons à tourner comme sur un pupitre, et un minuteur pour les rappels.',
      html: fix(`<div class="fo"><p class="h" role="status"><span class="j"></span><b></b><span class="n"></span></p><div class="co"><button class="pr">Commandes</button><button class="jo">Jour</button><button class="mo" aria-label="Une demi-heure plus tôt">−</button><button class="pl" aria-label="Une demi-heure plus tard">+</button><button class="ma" aria-pressed="true">Marche</button></div></div><div class="f">${[['Départ', 4], ['Langue', 2], ['Fournisseur', 3], ['Mesures', 2]].map(([t, n], g) => `<div><span>${t}</span><button data-g="${g}">${Array.from({ length: n }, (_, i) => `<i style="--a:${n === 2 ? i * 120 - 60 : (i / (n - 1)) * 216 - 108}deg"></i>`).join('')}<em></em></button><b></b></div>`).join('')}</div><p class="so">Bientôt : le rappel par SMS</p>`),
      css: `${B}
.fix { background: color-mix(in srgb, var(--muted) 18%, var(--surface)); }
.fo { padding: 14px 16px 14px; border-bottom: 2px solid var(--ink); }
.h { display: grid; grid-template-columns: 1fr 1fr; align-items: center; height: 104px; padding: 10px 16px; border-radius: 8px; background: var(--ink); color: var(--surface); font-size: 16px; font-weight: 600; }
.h b { grid-row: 1 / 3; grid-column: 2; text-align: right; font: 700 46px/1 ui-monospace, monospace; letter-spacing: -.05em; }
.h .j { align-self: end; }
.h .n { align-self: start; }
.h[data-off] b { opacity: .62; }
.co { display: grid; grid-template-columns: 1.9fr .9fr 44px 44px 1.1fr; gap: 4px; margin-top: 10px; }
.co button { min-width: 0; padding: 0; letter-spacing: -.02em; min-height: 46px; border: 2px solid var(--ink); border-radius: 8px; background: var(--surface); text-align: center; font-weight: 600; font-size: 13px; letter-spacing: -.04em; box-shadow: 0 3px 0 var(--ink); transition: transform 80ms, box-shadow 80ms; }
.co button:active, .co [aria-pressed=true] { transform: translateY(3px); box-shadow: none; }
.co [aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
.co .mo, .co .pl { font-size: 24px; }
.f { flex: 1; display: grid; grid-template-columns: 1fr 1fr; align-content: space-evenly; padding: 0 10px; }
.f > div { display: grid; justify-items: center; gap: 6px 0; }
.f > div > span { font-size: 14px; }
.f > div > b { margin-top: -4px; font-size: 18px; letter-spacing: -.01em; }
.f button { position: relative; width: 128px; height: 116px; border-radius: 50%; }
.f i { position: absolute; left: 50%; top: 58px; width: 10px; height: 10px; margin: -5px; border: 2px solid var(--ink); border-radius: 50%; transform: rotate(var(--a)) translateY(-53px); }
.f i.on { background: var(--ink); }
em { position: absolute; left: 50%; top: 58px; width: 84px; height: 84px; margin: -42px; border: 2px solid var(--ink); border-radius: 50%; background: var(--surface); box-shadow: 0 5px 0 var(--ink); }
em::before { content: ""; position: absolute; left: 50%; top: -3px; width: 24px; height: 86px; margin-left: -12px; border: 2px solid var(--ink); border-radius: 12px; background: linear-gradient(var(--accent) 0 34px, var(--surface) 34px); transform: rotate(var(--t, 0deg)); transition: transform 420ms cubic-bezier(.3, 1.8, .5, 1); }
.f button:active em { transform: translateY(3px); box-shadow: 0 2px 0 var(--ink); }
.so { padding-bottom: 8px; text-align: center; font-size: 14px; }`,
      js(root) {
        const o = [['Aujourd’hui', 'Semaine', 'Bibliothèque', 'Commandes'], ['Français', 'English'], ['Papeterie', 'Grossiste', 'En ligne'], ['Heures', 'Jours']], quoi = ['Page de départ', 'Langue', 'Fournisseur', 'Mesures'];
        root.querySelectorAll('.f button').forEach((b, g) => {
          const i = [...b.querySelectorAll('i')], t = b.nextElementSibling;
          let n = 0;
          const va = (k) => { n = (k + i.length) % i.length; b.style.setProperty('--t', i[n].style.getPropertyValue('--a')); i.forEach((x, j) => { x.className = j === n ? 'on' : ''; }); t.textContent = o[g][n]; b.setAttribute('aria-label', `${quoi[g]} : ${o[g][n]}. Tourner`); };
          b.addEventListener('click', () => va(n + 1));
          b.addEventListener('keydown', (v) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[v.key]; if (d) { v.preventDefault(); va(n + d); } });
          va(0);
        });
        const h = root.querySelector('.h'), j = ['Chaque jour', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
        const p = [{ t: 'Commandes', j: 6, m: 600, on: true }, { t: 'Point', j: 0, m: 1080, on: false }];
        let k = 0;
        const peint = () => {
          const x = p[k];
          h.children[0].textContent = j[x.j];
          h.children[1].textContent = `${String(Math.floor(x.m / 60)).padStart(2, '0')}:${String(x.m % 60).padStart(2, '0')}`;
          h.children[2].textContent = x.on ? x.t : `${x.t}, arrêt`;
          h.toggleAttribute('data-off', !x.on);
          root.querySelector('.pr').textContent = x.t;
          root.querySelector('.ma').setAttribute('aria-pressed', x.on);
          root.querySelector('.ma').textContent = x.on ? 'Marche' : 'Arrêt';
        };
        const sur = (c, f) => root.querySelector(c).addEventListener('click', () => { f(p[k]); peint(); });
        sur('.pr', () => { k = 1 - k; });
        sur('.jo', (x) => { x.j = (x.j + 1) % 8; x.on = true; });
        sur('.mo', (x) => { x.m = (x.m + 1410) % 1440; x.on = true; });
        sur('.pl', (x) => { x.m = (x.m + 30) % 1440; x.on = true; });
        sur('.ma', (x) => { x.on = !x.on; });
        root.querySelector('.pr').setAttribute('aria-label', 'Changer de rappel');
        peint();
      },
    },
    {
      id: 'une-question', name: 'Cinq questions', idea: 'Une question par écran, des réponses hautes comme la main. On répond, ça avance tout seul, et c’est réglé.',
      html: fix('<div class="av" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h2></h2><div class="r"></div><button class="re">Question précédente</button>'),
      css: `${B}
.av { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3px; }
.av i { height: 10px; background: var(--line); }
.av .on { background: var(--ink); }
h2 { padding: 16px 18px 14px; min-height: 100px; font-size: 32px; line-height: 1.05; letter-spacing: -.035em; }
.r { flex: 1; display: grid; grid-auto-rows: 1fr; gap: 3px; min-height: 0; }
.r button { display: flex; align-items: center; justify-content: space-between; padding: 0 18px; background: color-mix(in srgb, var(--accent) 24%, var(--surface)); font-size: 25px; font-weight: 700; letter-spacing: -.02em; }
.r button:hover { background: color-mix(in srgb, var(--accent) 36%, var(--surface)); }
.r button:focus-visible { outline-color: var(--ink); outline-offset: -6px; }
.r .ici, .r .ici:hover { background: var(--accent); color: var(--accent-ink); }
.r .ici:focus-visible { outline-color: var(--accent-ink); }
.r button:disabled { background: var(--sunken); color: var(--muted); cursor: default; }
.r small { font-size: 15px; font-weight: 600; letter-spacing: 0; }
.r[data-va] > * { animation: tape 120ms cubic-bezier(.1, .8, .3, 1) both; }
.fin { grid-auto-rows: auto; align-content: start; }
.fin button { min-height: 60px; font-size: 19px; }
.fin .h { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; }
.fin :is(select) { width: 100%; min-width: 0; height: 60px; padding: 0 14px; border: 0; border-radius: 0; background: var(--ink); color: var(--surface); font-size: 18px; font-weight: 700; }
.fin select:focus-visible { outline-color: var(--surface); outline-offset: -5px; }
.re { min-height: 54px; padding: 0 18px; font-weight: 600; }
.re:disabled { visibility: hidden; }
.re:focus-visible { outline-offset: -5px; }
@keyframes tape { from { transform: translateX(60px); } }`,
      js(root) {
        const av = [...root.querySelectorAll('.av i')], h = root.querySelector('h2'), r = root.querySelector('.r'), re = root.querySelector('.re');
        const q = [['Tu veux tomber sur quoi en ouvrant ?', ['Aujourd’hui', 'Semaine', 'Bibliothèque', 'Commandes'], 'Ouvre sur'], ['On se parle en quelle langue ?', ['Français', 'English', 'Español'], 'Langue'], ['Tu commandes où ?', ['Papeterie', 'Grossiste', 'En ligne'], 'Fournisseur'], ['Tu mesures comment ?', ['Heures', 'Jours'], 'Mesures'], ['On te rappelle les commandes ?', ['Le samedi', 'Le dimanche', 'Non merci'], 'Rappel']];
        const rep = [0, 0, 0, 0, 0], jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
        let n = 0, max = 0, heure = '10:00', jour = 5;
        const el = (t, x) => { const k = root.ownerDocument.createElement(t); k.textContent = x || ''; return k; };
        const peint = (foc) => {
          const fin = n > 4;
          av.forEach((x, i) => { x.className = i < n || (!fin && i === n) ? 'on' : ''; });
          r.classList.toggle('fin', fin);
          h.textContent = fin ? 'C’est réglé.' : q[n][0];
          re.disabled = !n;
          re.textContent = fin ? 'Tout reprendre' : 'Question précédente';
          if (fin) {
            const s = el('select'), t = el('select'), d = el('div');
            jours.forEach((j, i) => { const o = el('option', j); o.selected = i === jour; s.append(o); });
            s.setAttribute('aria-label', 'Jour du rappel');
            s.addEventListener('change', () => { jour = s.selectedIndex; });
            for (let i = 0; i < 48; i++) { const o = el('option', `${String(i >> 1).padStart(2, '0')}:${i % 2 ? '30' : '00'}`); o.selected = o.textContent === heure; t.append(o); }
            t.setAttribute('aria-label', 'Heure du rappel');
            t.addEventListener('change', () => { heure = t.value; });
            d.className = 'h';
            d.append(s, t);
            r.replaceChildren(...q.map((x, i) => { const b = el('button'); b.append(el('small', x[2]), el('span', i === 4 && rep[4] < 2 ? 'Oui' : x[1][rep[i]])); b.addEventListener('click', () => { n = i; peint(true); }); return b; }), ...(rep[4] < 2 ? [d] : []));
          } else {
            r.replaceChildren(...q[n][1].map((t, i) => {
              const b = el('button', t);
              if (t === 'Español') { b.disabled = true; b.append(el('small', 'Bientôt')); }
              if (n < max && rep[n] === i) b.className = 'ici';
              b.addEventListener('click', () => { rep[n] = i; if (n === 4) jour = 5 + (i % 2); const revient = max > 4; n = revient ? 5 : n + 1; max = Math.max(max, n); peint(true); });
              return b;
            }));
          }
          r.removeAttribute('data-va');
          if (!foc) return;
          void r.offsetWidth;
          r.setAttribute('data-va', '');
          r.querySelector('button').focus({ preventScroll: true });
        };
        re.addEventListener('click', () => { if (n > 4) { n = 0; max = 0; } else n--; peint(true); });
        peint();
      },
    },
    {
      id: 'journee', name: 'Du matin au soir', idea: 'Chaque réglage est rangé au moment de la journée où il sert. La page descend du matin clair au soir sombre.',
      html: fix('<h2 class="sr">Préférences</h2><section><b class="t">Le matin</b><p>Tu ouvres sur <button data-g="0"></button>, en <button data-g="1"></button>.</p></section><section><b class="t"><button class="mn" aria-label="Rappel des commandes une demi-heure plus tôt">−</button><time></time><button class="pn" aria-label="Rappel des commandes une demi-heure plus tard">+</button></b><p>Le <button data-g="2"></button>, on te rappelle les commandes au <button data-g="3"></button>.</p></section><section><b class="t"><button class="mn" aria-label="Rappel du point une demi-heure plus tôt">−</button><time></time><button class="pn" aria-label="Rappel du point une demi-heure plus tard">+</button></b><p>Tu travailles, tout est en <button data-g="4"></button>. Un rappel avant ? <button data-g="5"></button></p></section><section><b class="t">La nuit</b><p>Rien ne sonne. Bientôt : un mot du soir pour préparer demain.</p></section>'),
      css: `${B}
section { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 10px 22px; }
section:nth-of-type(1) { background: color-mix(in srgb, oklch(from var(--warn) .9 .08 h) 26%, var(--surface)); }
section:nth-of-type(2) { background: var(--surface); }
section:nth-of-type(3) { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
section:nth-of-type(4) { flex: .72; background: oklch(from var(--accent) .17 .02 h); color: oklch(from var(--accent) .95 .01 h); }
.t { display: flex; align-items: center; min-height: 44px; font-size: 32px; font-weight: 500; letter-spacing: -.03em; line-height: 1; font-variant-numeric: tabular-nums; }
.t button { width: 44px; text-align: center; font-size: 26px; font-weight: 400; }
.t .mn { margin-left: -14px; }
time { display: inline-block; min-width: 96px; text-align: center; }
p { font-size: 18px; line-height: 1.5; }
p button { display: inline-block; position: relative; min-height: 0; line-height: 1.2; font-weight: 600; }
p button::before { content: ""; position: absolute; inset: -11px -4px; }
p button span { display: inline-block; text-decoration: underline 2px; text-underline-offset: 5px; animation: vient 380ms var(--ease); }
[data-off] time { opacity: .6; text-decoration: line-through 2px; }
@keyframes vient { from { opacity: 0; transform: translateY(6px); } }`,
      js(root) {
        const o = [['Aujourd’hui', 'Semaine', 'Bibliothèque', 'Commandes'], ['français', 'anglais'], ['samedi', 'dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], ['papeterie', 'grossiste', 'site en ligne'], ['heures', 'jours'], ['Oui', 'Non']], n = [0, 0, 0, 0, 0, 0];
        const s = [...root.querySelectorAll('section')], quoi = ['Page de départ', 'Langue', 'Jour des commandes', 'Fournisseur', 'Unités', 'Rappel du point'];
        root.querySelectorAll('[data-g]').forEach((b) => {
          const g = +b.dataset.g;
          const met = () => { const x = root.ownerDocument.createElement('span'); x.textContent = o[g][n[g]]; b.replaceChildren(x); b.setAttribute('aria-label', `${quoi[g]} : ${o[g][n[g]]}. Changer`); if (g === 5) s[2].toggleAttribute('data-off', !!n[5]); };
          b.addEventListener('click', () => { n[g] = (n[g] + 1) % o[g].length; met(); });
          met();
        });
        const borne = [[0, 480, 960, 600], [0, 990, 1260, 1080]];
        [s[1], s[2]].forEach((x, i) => {
          let m = borne[i][3];
          const t = x.querySelector('time'), dit = () => { t.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
          const va = (d) => { m = Math.min(borne[i][2], Math.max(borne[i][1], m + d)); dit(); };
          x.querySelector('.mn').addEventListener('click', () => va(-30));
          x.querySelector('.pn').addEventListener('click', () => va(30));
          t.setAttribute('role', 'status');
          dit();
        });
      },
    },
    {
      id: 'formulaire', name: 'Rayer l’inutile', idea: 'Un vrai papier à remplir : on touche ce qu’on garde, le stylo raye le reste, et un coup de tampon enregistre.',
      html: fix(`<div class="pa"><h2>Mes préférences</h2><p class="i">Rayer les mentions inutiles</p>${[['J’ouvre l’app sur', PAGES], ['Je lis en', [...LANGUES, 'Español, bientôt']], ['Je commande via', ['papeterie', 'grossiste', 'site en ligne']], ['Je mesure en', ['heures', 'jours']]].map(([t, o], g) => `<fieldset><legend>${t}</legend>${o.map((x, i) => `<label style="--r:${[-2, 1.5, -1, 2][(i + g) % 4]}deg"><input type="radio" name="co-f${g}"${i ? '' : ' checked'}${/bientôt/.test(x) ? ' disabled' : ''}><span>${x}</span></label>`).join('')}</fieldset>`).join('')}<fieldset class="ra"><legend>Me rappeler</legend>${[['commandes', 6, '10:00', 1], ['point', 0, '18:00', 0]].map(([t, j, h, c]) => `<div class="r"><label><input type="checkbox"${c ? ' checked' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 4.500c4 6 9 10 14.500 15.500"/><path pathLength="1" d="M19.500 3.500C14 9 9 13 4 20.500"/></svg>${t}</label><select aria-label="Jour, ${t}">${jours(j)}</select>${heures(h, `aria-label="Heure, ${t}"`)}</div>`).join('')}</fieldset><p class="ta" aria-hidden="true">Enregistré<br>23 déc.</p></div><button class="go">Tamponner</button><p class="sr" role="status"></p>`),
      css: `${B}
.fix { padding: 14px; background: color-mix(in srgb, var(--ink) 14%, var(--surface)); }
.pa { position: relative; flex: 1; padding: 14px 12px 0; border: 1px solid var(--ink); background: var(--surface); }
h2 { font: 700 25px/1.1 Georgia, serif; }
.i { padding: 2px 0 6px; font-style: italic; border-bottom: 3px double var(--ink); }
fieldset { display: flex; flex-wrap: wrap; column-gap: 11px; min-width: 0; padding: 6px 0 0; border-bottom: 1px solid var(--line); }
legend { float: left; width: 100%; padding: 0; font-size: 14px; color: var(--muted); }
label { position: relative; display: grid; place-items: center; min-width: 44px; min-height: 44px; font: 15px/1 Georgia, serif; cursor: pointer; }
label span { position: relative; }
label span::after { content: ""; position: absolute; left: -4px; right: -4px; top: 52%; height: 2.500px; border-radius: 2px; background: var(--ink); transform: rotate(var(--r)) scaleX(1); transform-origin: 0 50%; transition: transform 260ms cubic-bezier(.6, 0, .3, 1); }
:checked + span::after { transform: rotate(var(--r)) scaleX(0); }
:checked + span { font-weight: 700; }
label:has(:disabled) { color: var(--muted); cursor: default; }
label:has(:focus-visible) { outline: 3px solid var(--accent); }
label input { position: absolute; opacity: 0; }
.ra { border: 0; }
.r { display: grid; grid-template-columns: 1fr 104px 62px; align-items: center; gap: 5px; width: 100%; min-height: 46px; }
.r label { display: flex; justify-content: start; gap: 8px; font-size: 16px; }
svg { flex: none; width: 24px; height: 24px; border: 1.5px solid var(--ink); overflow: visible; }
path { fill: none; stroke: var(--ink); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1.1; stroke-dashoffset: 1.1; transition: stroke-dashoffset 160ms; }
path + path { transition-delay: 130ms; }
:checked + svg path { stroke-dashoffset: 0; }
:not(:checked) + svg path { stroke-opacity: 0; }
select { width: 100%; min-width: 0; height: 44px; padding: 0; border: 0; border-bottom: 2px dotted var(--ink); border-radius: 0; background: var(--surface); font: 15px Georgia, serif; }
.ta { position: absolute; right: 14px; bottom: 138px; padding: 7px 10px; border: 3px solid var(--alert); border-radius: 6px; color: var(--alert); text-align: center; font-weight: 700; line-height: 1.1; rotate: 8deg; opacity: 0; scale: 1.8; }
.ok .ta { opacity: 1; scale: 1; transition: scale 170ms cubic-bezier(.6, 0, 1, .7), opacity 60ms; }
.ok .pa { animation: choc 140ms 160ms; }
.go { min-height: 50px; margin-top: 12px; }
.ok .go { background: var(--surface); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
@keyframes choc { 40% { transform: translateY(3px) rotate(.3deg); } }`,
      js(root) {
        const f = root.querySelector('.fix'), go = root.querySelector('.go'), e = root.querySelector('[role=status]');
        const net = () => { f.classList.remove('ok'); go.textContent = 'Tamponner'; };
        f.addEventListener('input', net);
        root.querySelectorAll('.r').forEach((r) => r.addEventListener('input', (v) => { if (v.target.type !== 'checkbox') r.querySelector('[type=checkbox]').checked = true; }));
        go.addEventListener('click', () => { const v = f.classList.toggle('ok'); go.textContent = v ? 'C’est enregistré' : 'Tamponner'; e.textContent = v ? 'Préférences enregistrées.' : ''; });
      },
    },
  ],
};

// The code that works in every sign-in card. It is written on the card: there is no mailbox behind it.
const ESSAI = '<p class="es">Pour l’essai, le code est <b>417 293</b></p>';
const LEGAL = '<footer><button type="button">Conditions</button><button type="button">Confidentialité</button></footer>';
const PIED = `footer { display: flex; justify-content: center; gap: 20px; }
footer button { min-width: 44px; font-size: 14px; color: var(--muted); }
.es { font-size: 14px; }`;

const connexion = {
  id: 'connexion', name: 'Connexion', size: 'm', trigger: 'écris une adresse, tape un mauvais code, puis 417 293',
  spec: 'Titre, champ e-mail, « Recevoir un code ». Puis champ code, « Confirmer », « Nouveau code » avec décompte, « Changer d’adresse ». Pied légal.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'L’adresse, puis le code, sur deux écrans. Aucune image.',
      html: fix(`<h2>Connexion</h2><form class="f1" novalidate><label>Adresse e-mail<input type="email" autocomplete="off"></label><button class="go">Recevoir un code</button></form><form class="f2" novalidate hidden><label>Code reçu par e-mail<input inputmode="numeric" maxlength="7" autocomplete="off"></label><button class="go">Confirmer</button><button type="button" class="nv" disabled></button><button type="button" class="ch">Changer d’adresse</button>${ESSAI}</form><p class="e" role="status"></p>${LEGAL}`),
      css: `${B}
.fix { padding: 28px 20px 8px; }
h2 { font-size: 30px; letter-spacing: -.02em; margin-bottom: 20px; }
form { display: grid; gap: 12px; }
input { display: block; width: 100%; height: 48px; margin-top: 4px; padding: 0 12px; border: 1px solid var(--muted); border-radius: var(--r); background: var(--surface); }
.f2 input { letter-spacing: .3em; font-size: 20px; }
.nv, .ch { border: 1.5px solid var(--ink); border-radius: var(--r); text-align: center; }
.nv:disabled { opacity: .55; cursor: not-allowed; }
.ch { border: 0; text-decoration: underline 2px; text-underline-offset: 4px; }
.e { flex: 1; padding-top: 12px; }
${PIED}`,
      js(root) {
        const [f1, f2] = root.querySelectorAll('form'), [m, c] = root.querySelectorAll('input'), nv = root.querySelector('.nv'), e = root.querySelector('.e'), h = root.querySelector('h2');
        let t;
        const compte = () => { let n = 30; clearInterval(t); nv.disabled = true; nv.textContent = `Nouveau code dans ${n} s`; t = setInterval(() => { n--; nv.disabled = n > 0; nv.textContent = n > 0 ? `Nouveau code dans ${n} s` : 'Nouveau code'; if (!n) clearInterval(t); }, 1000); };
        f1.addEventListener('submit', (v) => { v.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) { e.textContent = 'Il manque la fin de l’adresse.'; m.focus(); return; } f1.hidden = true; f2.hidden = false; e.textContent = `Code envoyé à ${m.value.trim()}.`; c.value = ''; c.focus({ preventScroll: true }); compte(); });
        f2.addEventListener('submit', (v) => { v.preventDefault(); if (c.value.replace(/\D/g, '') !== '417293') { e.textContent = 'Ce code n’est pas le bon.'; c.select(); return; } clearInterval(t); f2.hidden = true; h.textContent = 'Bonjour Camille'; e.textContent = 'Tu es connectée.'; });
        nv.addEventListener('click', () => { e.textContent = 'Nouveau code envoyé.'; compte(); });
        root.querySelector('.ch').addEventListener('click', () => { clearInterval(t); f2.hidden = true; f1.hidden = false; e.textContent = ''; m.focus({ preventScroll: true }); });
        root.querySelectorAll('footer button').forEach((b) => b.addEventListener('click', () => { e.textContent = `« ${b.textContent} » s’ouvrirait ici.`; }));
        return () => clearInterval(t);
      },
    },
    {
      id: 'meme-champ', name: 'Le champ reste', idea: 'Un seul champ du début à la fin. L’adresse monte d’un cran, le code prend sa place et part tout seul au sixième chiffre.',
      html: fix(`<h2>Entre, on t’attend</h2><div class="z"><button class="ad" type="button"><b></b><span>Changer</span></button><form novalidate><input class="m" type="email" aria-label="Adresse e-mail" placeholder="Ton e-mail" autocomplete="off"><input class="c" inputmode="numeric" maxlength="7" aria-label="Code à six chiffres" placeholder="000 000" autocomplete="off"><button aria-label="Continuer"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12h14M13 6l6 6-6 6"/></svg></button></form></div><p class="e" role="status">On t’envoie un code. Pas de mot de passe.</p><div class="su" hidden><button class="nv" type="button"></button>${ESSAI}</div>${LEGAL}`),
      css: `${B}
.fix { padding: 96px 20px 8px; }
h2 { font-size: 34px; line-height: 1.05; letter-spacing: -.03em; }
.z { position: relative; margin-top: 74px; }
.ad { position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; align-items: center; gap: 12px; height: 48px; visibility: hidden; opacity: 0; transform: translate(14px, 8px); transition: transform 380ms var(--ease), opacity 120ms, visibility 380ms; }
.ad b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ad span { text-decoration: underline 1.5px; text-underline-offset: 4px; }
form { position: relative; display: flex; height: 62px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); overflow: hidden; }
form:focus-within { outline: 3px solid var(--accent); outline-offset: 2px; }
input { position: absolute; left: 0; top: 0; width: calc(100% - 58px); height: 58px; padding: 0 14px; border: 0; background: none; font-size: 18px; transition: transform 380ms var(--ease), visibility 380ms; }
input:focus { outline: 0; }
.c { font-size: 27px; font-weight: 600; letter-spacing: .06em; transform: translateY(100%); visibility: hidden; font-variant-numeric: tabular-nums; }
form button { margin-left: auto; width: 58px; background: var(--accent); color: var(--accent-ink); display: grid; place-items: center; }
form button:focus-visible { outline-color: var(--accent-ink); outline-offset: -7px; }
svg { width: 26px; fill: none; stroke: currentColor; stroke-width: 2.500; stroke-linecap: round; stroke-linejoin: round; }
[data-e="2"] .ad, [data-e="3"] .ad { visibility: visible; opacity: 1; transform: translateY(-54px); }
[data-e="2"] .m, [data-e="3"] .m { transform: translateY(-100%); visibility: hidden; }
[data-e="2"] .c, [data-e="3"] .c { transform: none; visibility: visible; }
[data-e="3"] form { border-color: var(--ok); }
[data-e="3"] form button { background: var(--ok); color: var(--surface); }
[data-e="3"] .ad span { visibility: hidden; }
.non form { border-color: var(--alert); animation: non 280ms; }
.e { min-height: 2.7em; margin-top: 12px; }
.non .e { color: var(--alert); font-weight: 600; }
.nv { font-weight: 600; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.nv:disabled { color: var(--muted); text-decoration: none; cursor: default; }
footer { margin-top: auto; }
${PIED}
@keyframes non { 25% { transform: translateX(-7px); } 60% { transform: translateX(5px); } }`,
      js(root) {
        const f = root.querySelector('.fix'), fo = root.querySelector('form'), m = root.querySelector('.m'), c = root.querySelector('.c'), e = root.querySelector('.e'), nv = root.querySelector('.nv'), su = root.querySelector('.su'), tr = root.querySelector('svg path');
        const fleche = tr.getAttribute('d');
        let t;
        f.dataset.e = 1;
        const compte = () => { let n = 30; clearInterval(t); const dit = () => { nv.disabled = n > 0; nv.textContent = n > 0 ? `Nouveau code dans ${n} s` : 'Envoyer un nouveau code'; }; dit(); t = setInterval(() => { n--; dit(); if (!n) clearInterval(t); }, 1000); };
        const rate = (x) => { f.classList.remove('non'); void f.offsetWidth; f.classList.add('non'); e.textContent = x; };
        const juge = () => {
          if (c.value.replace(/\D/g, '') !== '417293') { rate('Ce n’est pas le bon code. Reprends le dernier e-mail reçu.'); c.select(); return; }
          clearInterval(t);
          f.dataset.e = 3;
          c.readOnly = true;
          su.hidden = true;
          tr.setAttribute('d', 'M5 12.500l5 5 9-11');
          e.textContent = 'Bonjour Camille. Ce soir, le guide t’attend.';
        };
        fo.addEventListener('submit', (v) => {
          v.preventDefault();
          if (f.dataset.e === '3') return;
          if (f.dataset.e === '2') { juge(); return; }
          if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) { rate('Il manque la fin de l’adresse.'); m.focus({ preventScroll: true }); return; }
          f.classList.remove('non');
          root.querySelector('.ad b').textContent = m.value.trim();
          f.dataset.e = 2;
          su.hidden = false;
          c.value = '';
          compte();
          e.textContent = 'Le code vient de partir. Il fonctionne dix minutes.';
          setTimeout(() => c.focus({ preventScroll: true }), 30);
        });
        m.addEventListener('input', () => f.classList.remove('non'));
        c.addEventListener('input', () => { f.classList.remove('non'); const x = c.value.replace(/\D/g, '').slice(0, 6); c.value = x.length > 3 ? `${x.slice(0, 3)} ${x.slice(3)}` : x; if (x.length === 6) juge(); });
        root.querySelector('.ad').addEventListener('click', () => { if (f.dataset.e === '3') return; clearInterval(t); f.classList.remove('non'); f.dataset.e = 1; su.hidden = true; e.textContent = 'On t’envoie un code. Pas de mot de passe.'; setTimeout(() => m.focus({ preventScroll: true }), 30); });
        nv.addEventListener('click', () => { e.textContent = 'Un nouveau code est parti. L’ancien ne marche plus.'; c.value = ''; c.focus({ preventScroll: true }); compte(); });
        root.querySelectorAll('footer button').forEach((b) => b.addEventListener('click', () => { e.textContent = `« ${b.textContent} » s’ouvrirait ici.`; }));
        return () => clearInterval(t);
      },
    },
    {
      id: 'pave', name: 'Gros chiffres', idea: 'Les six chiffres remplissent le haut de l’écran, un pavé remplit le bas. Aucun petit champ à viser.',
      html: fix(`<form class="f1" novalidate><h2>Ton adresse ?</h2><input type="email" aria-label="Adresse e-mail" placeholder="toi@exemple.fr" autocomplete="off"><p class="e1" role="status"></p><div class="fi">${['@gmail.com', '@orange.fr', '@free.fr'].map((x) => `<button type="button">${x}</button>`).join('')}</div><button class="go">Recevoir un code</button>${LEGAL}</form><div class="f2" hidden><p class="n" aria-hidden="true">${'<span></span>'.repeat(6)}</p><p class="e" role="status"></p>${ESSAI}<div class="s"><button class="ch">Changer d’adresse</button><button class="nv"></button></div><div class="k">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<button>${x}</button>`).join('')}<button class="v" aria-label="Tout effacer">C</button><button>0</button><button class="r" aria-label="Effacer le dernier chiffre">←</button></div></div>`),
      css: `${B}
.f1 { display: flex; flex-direction: column; height: 100%; }
.f1 h2 { padding: 40px 18px 14px; font-size: 44px; line-height: 1; letter-spacing: -.045em; }
.f1 input { height: 72px; padding: 0 18px; border: 0; border-radius: 0; background: var(--ink); color: var(--surface); font-size: 21px; font-weight: 600; }
.f1 input:focus-visible { outline-color: var(--accent-ink); outline-offset: -6px; }
.f1 input::placeholder { color: color-mix(in srgb, var(--surface) 72%, var(--ink)); font-weight: 400; }
.e1 { min-height: 2.6em; padding: 10px 18px; font-weight: 600; }
.fi { display: grid; grid-template-columns: 1.2fr 1.2fr 1fr; gap: 3px; }
.fi button { min-height: 60px; padding: 0 4px; background: color-mix(in srgb, var(--muted) 20%, var(--surface)); text-align: center; font-weight: 700; font-size: 14px; }
.fi button:active, .k button:active { background: var(--ink); color: var(--surface); }
.f1 .go { min-height: 104px; margin-top: auto; border-radius: 0; font-size: 27px; letter-spacing: -.02em; text-align: left; }
.f1 .go:focus-visible { outline-color: var(--accent-ink); outline-offset: -8px; }
footer { padding: 2px 0; }
.f2 { display: flex; flex-direction: column; height: 100%; outline: 0; }
.n { display: grid; grid-template-columns: repeat(6, 1fr); gap: 3px; height: 116px; background: var(--surface); }
.n span { display: grid; place-items: center; background: var(--ink); color: var(--surface); font-size: 58px; font-weight: 700; line-height: 1; }
.n span:nth-child(3) { margin-right: 5px; }
.n .p { animation: frappe 90ms steps(2); }
.non .n span { background: var(--alert); color: var(--alert-ink); }
.oui .n span { background: var(--accent); color: var(--accent-ink); }
.e { min-height: 2.8em; padding: 10px 18px 0; font-weight: 700; }
.es { padding: 4px 18px 0; }
.s { display: flex; justify-content: space-between; margin-top: auto; padding: 0 18px; }
.s button { min-width: 44px; font-size: 14px; font-weight: 600; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.s button:disabled { color: var(--muted); text-decoration: none; cursor: default; font-variant-numeric: tabular-nums; }
.k { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; padding-top: 3px; }
.k button { height: 80px; background: color-mix(in srgb, var(--accent) 18%, var(--surface)); text-align: center; font-size: 34px; font-weight: 700; letter-spacing: -.03em; }
.k .v, .k .r { background: color-mix(in srgb, var(--muted) 22%, var(--surface)); }
.k button:focus-visible { outline-offset: -5px; outline-color: var(--ink); }
.oui .k button { opacity: .3; }
.oui .es, .oui .s { visibility: hidden; }
${PIED}
@keyframes frappe { from { transform: translateY(-14px); } }`,
      js(root) {
        const f1 = root.querySelector('.f1'), f2 = root.querySelector('.f2'), m = root.querySelector('input'), e1 = root.querySelector('.e1'), e = root.querySelector('.e'), n = [...root.querySelectorAll('.n span')], nv = root.querySelector('.nv');
        let t, code = '';
        const calme = 'On t’envoie six chiffres.';
        e1.textContent = calme;
        const compte = () => { let s = 30; clearInterval(t); const dit = () => { nv.disabled = s > 0; nv.textContent = s > 0 ? `Nouveau code, ${s} s` : 'Nouveau code'; }; dit(); t = setInterval(() => { s--; dit(); if (!s) clearInterval(t); }, 1000); };
        const peint = () => n.forEach((x, i) => { const c = code[i] || ''; if (c && x.textContent !== c) { x.classList.remove('p'); void x.offsetWidth; x.classList.add('p'); } x.textContent = c; });
        const tape = (x) => {
          if (f2.classList.contains('oui')) return;
          if (f2.classList.contains('non')) { f2.classList.remove('non'); code = ''; e.textContent = 'On recommence.'; }
          if (x === '←') code = code.slice(0, -1); else if (x === 'C') code = ''; else if (code.length < 6) code += x;
          peint();
          if (/\d/.test(x) && code.length < 6) e.textContent = `Encore ${6 - code.length} chiffre${code.length < 5 ? 's' : ''}.`;
          if (code.length < 6) return;
          const bon = code === '417293';
          f2.classList.add(bon ? 'oui' : 'non');
          e.textContent = bon ? 'C’est ouvert. Bonjour Camille.' : 'Mauvais code. Tape-le encore.';
          if (bon) clearInterval(t);
        };
        root.querySelectorAll('.fi button').forEach((b) => b.addEventListener('click', () => { m.value = m.value.split('@')[0] + b.textContent; if (m.value[0] === '@') { m.focus({ preventScroll: true }); e1.textContent = 'Il manque le début.'; } else e1.textContent = calme; }));
        f1.addEventListener('submit', (v) => { v.preventDefault(); if (!/^[^\s@]+@\S+\.\S+$/.test(m.value.trim())) { e1.textContent = 'L’adresse n’est pas complète.'; m.focus({ preventScroll: true }); return; } f1.hidden = true; f2.hidden = false; code = ''; peint(); compte(); e.textContent = `Parti chez ${m.value.trim()}.`; root.querySelector('.k button').focus({ preventScroll: true }); });
        root.querySelectorAll('.k button').forEach((b) => b.addEventListener('click', () => tape(b.textContent)));
        f2.addEventListener('keydown', (v) => { if (/^\d$/.test(v.key)) tape(v.key); else if (v.key === 'Backspace') tape('←'); });
        root.querySelector('.ch').addEventListener('click', () => { clearInterval(t); f2.classList.remove('non'); f2.hidden = true; f1.hidden = false; m.focus({ preventScroll: true }); });
        nv.addEventListener('click', () => { f2.classList.remove('non'); code = ''; peint(); compte(); e.textContent = 'Nouveau code parti.'; });
        root.querySelectorAll('footer button').forEach((b) => b.addEventListener('click', () => { e1.textContent = `« ${b.textContent} » s’ouvrirait ici.`; }));
        return () => clearInterval(t);
      },
    },
    {
      id: 'verrous', name: 'Six verrous', idea: 'L’atelier est derrière la porte. Chaque chiffre tire un verrou ; le bon code ouvre, un mauvais les referme tous.',
      html: fix(`<div class="mu"><div class="in"><div class="im">${plat('guide')}</div><b>Bonjour Camille</b><span>Le guide t’attend</span></div><div class="po"><div class="pa"></div><div class="pa"></div><div class="ve">${'<i><b></b></i>'.repeat(6)}</div><span class="pg"></span></div></div><div class="b"><form class="f1" novalidate><label>Qui est là ?<input type="email" placeholder="Ton e-mail" autocomplete="off"></label><button class="go">Frapper</button></form><form class="f2" novalidate hidden><label>Six chiffres, six verrous<input inputmode="numeric" maxlength="6" autocomplete="off"></label><button type="button" class="nv"></button></form><p class="e" role="status"></p><div class="ps" hidden>${ESSAI}<button type="button" class="ch">Changer d’adresse</button></div>${LEGAL}</div>`),
      css: `${B}
.mu { position: relative; flex: none; height: 352px; overflow: hidden; padding: 22px 0 0; background: color-mix(in srgb, var(--accent) 22%, var(--surface)); border-bottom: 3px solid var(--ink); perspective: 900px; }
.in, .po { position: absolute; left: 50%; bottom: 0; width: 206px; height: 318px; margin-left: -103px; border: 3px solid var(--ink); border-bottom: 0; }
.in { display: grid; justify-items: center; align-content: center; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 46%, var(--surface)); text-align: center; }
.im { width: 118px; margin-bottom: 12px; }
.in b { font-size: 20px; }
.po { background: var(--accent); transform-origin: 0 50%; transition: transform 620ms 120ms cubic-bezier(.5, 0, .2, 1); }
.pa { position: absolute; left: 20px; right: 52px; height: 126px; border: 3px solid color-mix(in srgb, var(--accent) 55%, var(--ink)); }
.pa:nth-child(1) { top: 20px; }
.pa:nth-child(2) { bottom: 20px; }
.pg { position: absolute; left: 9px; top: 148px; width: 0; height: 0; }
.ve { position: absolute; right: -30px; top: 16px; display: grid; gap: 10px; }
.ve i { position: relative; display: block; width: 74px; height: 38px; border: 2.500px solid var(--ink); border-radius: 5px; background: var(--surface); font-style: normal; overflow: hidden; }
.ve i::after { content: ""; position: absolute; right: 7px; top: 15px; width: 14px; height: 12px; border-radius: 2px; background: var(--ink); box-shadow: 0 -5px 0 -4px var(--ink); }
.ve i b::before { content: ""; position: absolute; right: 9px; top: 5px; width: 6px; height: 8px; border: 2.500px solid var(--ink); border-bottom: 0; border-radius: 6px 6px 0 0; }
.ve i::before { content: ""; position: absolute; left: 6px; width: 34px; top: 50%; height: 8px; margin-top: -4px; border-radius: 4px; background: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); transition: transform 260ms cubic-bezier(.3, 1.5, .5, 1); }
.ve .on::before { transform: translateX(-44px); }
.ve .on::after { opacity: .0; }
.ve .on b::before { opacity: 0; }
.ve b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 22px; color: transparent; transition: color 120ms 100ms; }
.ve .on b { color: var(--ink); }
.non .po { animation: secoue 340ms; }
.ouvre .po { transform: rotateY(-104deg); }
.ouvre .ve { opacity: 0; transition: opacity 200ms 300ms; }
.b { flex: 1; display: flex; flex-direction: column; padding: 12px 20px 2px; }
form { display: flex; align-items: flex-end; gap: 8px; }
label { flex: 1; min-width: 0; font-weight: 700; }
input { display: block; width: 100%; height: 48px; margin-top: 6px; padding: 0 12px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); }
.f2 input { font-size: 22px; font-weight: 700; letter-spacing: .28em; }
.nv { flex: none; width: 104px; min-height: 48px; font-size: 14px; line-height: 1.2; font-weight: 600; text-decoration: underline 1.5px; text-underline-offset: 3px; }
.nv:disabled { color: var(--muted); text-decoration: none; cursor: default; }
.e { min-height: 2.7em; padding-top: 8px; }
.ps { display: grid; justify-items: start; }
.ch { min-width: 44px; font-size: 14px; text-decoration: underline 1.5px; text-underline-offset: 4px; }
footer { margin-top: auto; }
${PIED}
@keyframes secoue { 20% { transform: translateX(-6px); } 50% { transform: translateX(5px); } 75% { transform: translateX(-3px); } }`,
      js(root) {
        const f = root.querySelector('.fix'), [f1, f2] = root.querySelectorAll('form'), [m, c] = root.querySelectorAll('input'), e = root.querySelector('.e'), nv = root.querySelector('.nv'), v6 = [...root.querySelectorAll('.ve i')], ps = root.querySelector('.ps'), dedans = root.querySelector('.in');
        let t, r;
        dedans.setAttribute('aria-hidden', true);
        e.textContent = 'On te glisse un code par e-mail.';
        const compte = () => { let s = 30; clearInterval(t); const dit = () => { nv.disabled = s > 0; nv.textContent = s > 0 ? `Nouveau code dans ${s} s` : 'Nouveau code'; }; dit(); t = setInterval(() => { s--; dit(); if (!s) clearInterval(t); }, 1000); };
        const peint = () => v6.forEach((x, i) => { x.classList.toggle('on', i < c.value.length); x.firstChild.textContent = c.value[i] || x.firstChild.textContent; });
        f1.addEventListener('submit', (v) => { v.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) { e.textContent = 'Il manque la fin de l’adresse.'; m.focus({ preventScroll: true }); return; } f1.hidden = true; f2.hidden = false; ps.hidden = false; c.value = ''; peint(); compte(); e.textContent = `Le code est chez ${m.value.trim()}.`; c.focus({ preventScroll: true }); });
        f2.addEventListener('submit', (v) => { v.preventDefault(); if (c.value.length < 6) e.textContent = `Il reste ${6 - c.value.length} verrou${c.value.length < 5 ? 'x' : ''}.`; });
        c.addEventListener('input', () => {
          c.value = c.value.replace(/\D/g, '').slice(0, 6);
          clearTimeout(r);
          f.classList.remove('non');
          peint();
          if (c.value.length < 6) return;
          if (c.value === '417293') { clearInterval(t); c.blur(); f.classList.add('ouvre'); f2.hidden = true; ps.hidden = true; dedans.removeAttribute('aria-hidden'); e.textContent = 'C’est ouvert, entre.'; return; }
          r = setTimeout(() => { f.classList.add('non'); c.value = ''; peint(); e.textContent = 'Mauvais code, les verrous se referment. Essaie encore.'; }, 320);
        });
        nv.addEventListener('click', () => { c.value = ''; peint(); compte(); e.textContent = 'Un nouveau code est parti.'; c.focus({ preventScroll: true }); });
        root.querySelector('.ch').addEventListener('click', () => { clearInterval(t); clearTimeout(r); c.value = ''; peint(); f2.hidden = true; ps.hidden = true; f1.hidden = false; e.textContent = 'On te glisse un code par e-mail.'; m.focus({ preventScroll: true }); });
        root.querySelectorAll('footer button').forEach((b) => b.addEventListener('click', () => { e.textContent = `« ${b.textContent} » s’ouvrirait ici.`; }));
        return () => { clearInterval(t); clearTimeout(r); };
      },
    },
    {
      id: 'carte-postale', name: 'Carte postale', idea: 'On écrit son adresse sur la carte, le tampon l’envoie. Le code se met dans les cases du code postal.',
      html: fix(`<h2>Un mot pour entrer</h2><div class="ca"><div class="ti"><div class="im">${plat('revue')}</div></div><svg class="ob" viewBox="0 0 120 70" aria-hidden="true"><circle cx="36" cy="35" r="29"/><circle cx="36" cy="35" r="20"/><path d="M66 18q9-7 18 0t18 0 18 0M66 30q9-7 18 0t18 0 18 0M66 42q9-7 18 0t18 0 18 0M66 54q9-7 18 0t18 0 18 0"/><text x="36" y="39" text-anchor="middle">23 DÉC</text></svg><p class="mo">Cher atelier,<br>c’est moi.</p><form novalidate><label class="la">Mon adresse<input class="m" type="email" placeholder="toi@exemple.fr" autocomplete="off"></label><label class="lc">Mon code<span class="cs" aria-hidden="true">${'<i></i>'.repeat(6)}</span><input class="c" inputmode="numeric" maxlength="6" autocomplete="off" disabled></label></form></div><p class="e" role="status"></p><button class="go"></button><div class="s" hidden>${ESSAI}<div><button class="nv"></button><button class="ch">Changer d’adresse</button></div></div>${LEGAL}`),
      css: `${B}
.fix { padding: 22px 16px 4px; background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
h2 { font-size: 30px; letter-spacing: -.03em; margin-bottom: 16px; }
.ca { position: relative; height: 270px; padding: 16px; border: 1.5px solid var(--ink); background: var(--surface); transition: transform 420ms cubic-bezier(.3, 1.3, .5, 1); }
.ti { position: absolute; right: 14px; top: 14px; width: 74px; padding: 7px; border: 2px dashed var(--ink); background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 34%, var(--surface)); }
.ob { position: absolute; right: 34px; top: 22px; width: 142px; fill: none; stroke: var(--ink); stroke-width: 2.200; opacity: 0; transform: rotate(-9deg) scale(1.7); }
.ob text { fill: var(--ink); stroke: none; font-size: 11px; font-weight: 700; }
.envoi .ob { opacity: 1; transform: rotate(-9deg); transition: transform 150ms cubic-bezier(.6, 0, 1, .7), opacity 50ms; }
.envoi .ca { animation: choc 160ms 140ms; }
.mo { font: italic 20px/1.3 Georgia, serif; }
form { position: absolute; left: 16px; right: 16px; bottom: 14px; }
label { display: block; font-size: 14px; }
.m { display: block; width: 100%; height: 44px; padding: 0; border: 0; border-bottom: 1.5px solid var(--ink); border-radius: 0; background: none; font: 19px Georgia, serif; }
.m:focus-visible { outline: 0; border-bottom-width: 3px; }
.lc { position: relative; margin-top: 12px; transition: opacity 200ms; }
.lc:has(:disabled) { color: var(--muted); }
.cs { display: grid; grid-template-columns: repeat(6, 38px); gap: 5px; margin-top: 4px; }
.cs i { display: grid; place-items: center; height: 46px; border: 2px solid var(--alert); font: 700 25px Georgia, serif; }
.lc:has(:disabled) .cs i { border-color: var(--line); }
.cs .ici { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
.c { position: absolute; left: 0; bottom: 0; width: 253px; height: 46px; padding: 0; border: 0; opacity: 0; }
.lc:has(:focus-visible) .cs { outline: 3px solid var(--accent); outline-offset: 3px; }
.non .cs i { animation: non 240ms; }
.fini .ca { transform: rotate(-3deg) translateY(-6px); }
.fini .cs i { border-color: var(--ok); }
.e { min-height: 62px; padding: 12px 0 0; font-weight: 600; }
.s > div { display: flex; justify-content: space-between; gap: 10px; }
.s button { min-width: 44px; font-size: 14px; font-weight: 600; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.s button:disabled { text-decoration: none; cursor: default; font-weight: 400; }
footer { margin-top: auto; }
${PIED}
footer button { color: var(--ink); }
@keyframes choc { 40% { transform: translateY(3px) rotate(.5deg); } }
@keyframes non { 30% { transform: translateX(-4px); } 70% { transform: translateX(4px); } }`,
      js(root) {
        const f = root.querySelector('.fix'), fo = root.querySelector('form'), m = root.querySelector('.m'), c = root.querySelector('.c'), i = [...root.querySelectorAll('.cs i')], e = root.querySelector('.e'), go = root.querySelector('.go'), s = root.querySelector('.s'), nv = root.querySelector('.nv');
        let t;
        go.textContent = 'Tamponner et envoyer';
        e.textContent = 'La réponse arrive par e-mail, avec six chiffres.';
        const compte = () => { let n = 30; clearInterval(t); const dit = () => { nv.disabled = n > 0; nv.textContent = n > 0 ? `Nouveau code dans ${n} s` : 'Nouveau code'; }; dit(); t = setInterval(() => { n--; dit(); if (!n) clearInterval(t); }, 1000); };
        const peint = () => i.forEach((x, k) => { x.textContent = c.value[k] || ''; x.className = !c.disabled && !c.readOnly && k === c.value.length ? 'ici' : ''; });
        const envoie = () => {
          if (!c.disabled) return;
          if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) { e.textContent = 'La carte n’arrivera pas : il manque la fin de l’adresse.'; m.focus({ preventScroll: true }); return; }
          f.classList.add('envoi');
          m.readOnly = true;
          c.disabled = false;
          c.value = '';
          go.hidden = true;
          s.hidden = false;
          compte();
          peint();
          e.textContent = 'Partie. Recopie les six chiffres de la réponse.';
          c.focus({ preventScroll: true });
        };
        go.addEventListener('click', envoie);
        m.addEventListener('keydown', (v) => { if (v.key === 'Enter') { v.preventDefault(); envoie(); } });
        fo.addEventListener('submit', (v) => { v.preventDefault(); if (c.disabled) envoie(); else if (c.value.length < 6) e.textContent = `Il manque ${6 - c.value.length} chiffre${c.value.length < 5 ? 's' : ''}.`; });
        c.addEventListener('input', () => {
          c.value = c.value.replace(/\D/g, '').slice(0, 6);
          f.classList.remove('non');
          peint();
          if (c.value.length < 6) return;
          if (c.value !== '417293') { f.classList.add('non'); c.value = ''; e.textContent = 'Retour à l’envoyeur : ce n’est pas le bon code.'; setTimeout(peint, 240); return; }
          clearInterval(t);
          c.readOnly = true;
          peint();
          f.classList.add('fini');
          s.hidden = true;
          e.textContent = 'Bien reçue. Bonjour Camille, entre.';
        });
        nv.addEventListener('click', () => { c.value = ''; peint(); compte(); e.textContent = 'Un nouveau code est en route.'; c.focus({ preventScroll: true }); });
        root.querySelector('.ch').addEventListener('click', () => { clearInterval(t); f.classList.remove('envoi', 'non'); m.readOnly = false; c.value = ''; c.disabled = true; go.hidden = false; s.hidden = true; peint(); e.textContent = 'Corrige l’adresse, on tamponne après.'; m.focus({ preventScroll: true }); });
        root.querySelectorAll('footer button').forEach((b) => b.addEventListener('click', () => { e.textContent = `« ${b.textContent} » s’ouvrirait ici.`; }));
        return () => clearInterval(t);
      },
    },
    {
      id: 'bonsoir', name: 'Bonsoir', idea: 'La page te parle, une phrase à la fois. Ta réponse pâlit et monte, la question suivante se pose à sa place.',
      html: fix(`<div class="f" role="log"></div><form novalidate><input aria-label="Ton adresse e-mail" placeholder="toi@exemple.fr" autocomplete="off"><button>Voilà</button></form><div class="s" hidden><button class="nv"></button><button class="ch">Changer d’adresse</button></div><div class="ps" hidden>${ESSAI}</div>${LEGAL}`),
      css: `${B}
.fix { padding: 20px 24px 6px; background: color-mix(in srgb, var(--accent) 9%, var(--surface)); }
.f { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: 14px; min-height: 0; overflow: hidden; padding-bottom: 18px; }
.f p { flex: none; font-size: 32px; line-height: 1.15; font-weight: 400; letter-spacing: -.025em; overflow-wrap: anywhere; animation: pose 560ms 160ms var(--ease) backwards; transition: font-size 600ms var(--ease), color 600ms; }
.f p:not(:last-child) { font-size: 18px; color: var(--muted); letter-spacing: 0; }
.f .toi { padding-left: 32px; font-style: italic; }
form { display: flex; align-items: center; border-bottom: 1px solid var(--ink); transition: opacity 500ms; }
form:focus-within { box-shadow: 0 2px var(--ink); }
input { flex: 1; min-width: 0; height: 58px; padding: 0; border: 0; background: none; font-size: 21px; }
input:focus { outline: 0; }
.co input { letter-spacing: .24em; font-size: 26px; }
form button { min-width: 58px; min-height: 48px; font-size: 17px; text-align: right; font-weight: 600; }
.fini form { opacity: 0; visibility: hidden; }
.s { display: flex; justify-content: space-between; padding-top: 6px; }
.s button { min-width: 44px; font-size: 15px; }
.s button:not(:disabled) { text-decoration: underline 1px; text-underline-offset: 5px; }
.s button:disabled { color: var(--muted); cursor: default; }
footer { margin-top: 26px; }
${PIED}
@keyframes pose { from { opacity: 0; transform: translateY(18px); } }`,
      js(root) {
        const f = root.querySelector('.fix'), l = root.querySelector('.f'), fo = root.querySelector('form'), i = root.querySelector('input'), s = root.querySelector('.s'), ps = root.querySelector('.ps'), nv = root.querySelector('.nv');
        let t, d, code = false;
        const dit = (x, moi) => { const av = [...l.children].map((q) => [q, q.getBoundingClientRect().top]), p = root.ownerDocument.createElement('p'); p.textContent = x; if (moi) p.className = 'toi'; l.append(p); while (l.children.length > 6) l.firstChild.remove(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) av.forEach(([q, y]) => { const dy = y - q.getBoundingClientRect().top; if (dy && q.isConnected) q.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2, .7, .2, 1)' }); }); };
        const ensuite = (x) => { clearTimeout(d); d = setTimeout(() => dit(x), 420); };
        const compte = () => { let n = 30; clearInterval(t); const e = () => { nv.disabled = n > 0; nv.textContent = n > 0 ? `Un autre dans ${n} s` : 'Envoie-m’en un autre'; }; e(); t = setInterval(() => { n--; e(); if (!n) clearInterval(t); }, 1000); };
        const etape = (c) => { code = c; f.classList.toggle('co', c); s.hidden = ps.hidden = !c; i.value = ''; i.inputMode = c ? 'numeric' : 'email'; i.maxLength = c ? 7 : 80; i.placeholder = c ? '' : 'toi@exemple.fr'; i.setAttribute('aria-label', c ? 'Code à six chiffres' : 'Ton adresse e-mail'); };
        dit('Bonsoir. À quelle adresse je t’écris ?');
        etape(false);
        fo.addEventListener('submit', (v) => {
          v.preventDefault();
          const x = i.value.trim();
          if (!x) { i.focus({ preventScroll: true }); return; }
          dit(x, true);
          if (!code) {
            if (!/^\S+@\S+\.\S+$/.test(x)) { ensuite('Il manque la fin, je crois.'); return; }
            etape(true);
            compte();
            ensuite('C’est parti. Quel code as-tu reçu ?');
            i.focus({ preventScroll: true });
            return;
          }
          i.value = '';
          if (x.replace(/\D/g, '') !== '417293') { ensuite('Ce n’est pas celui-là. Prends ton temps.'); return; }
          clearInterval(t);
          s.hidden = ps.hidden = true;
          i.disabled = true;
          f.classList.add('fini');
          ensuite('C’est bien toi. Installe-toi, Camille.');
        });
        nv.addEventListener('click', () => { compte(); ensuite('Je t’en ai renvoyé un. Oublie l’autre.'); i.focus({ preventScroll: true }); });
        root.querySelector('.ch').addEventListener('click', () => { clearInterval(t); etape(false); ensuite('D’accord. Quelle adresse, alors ?'); i.focus({ preventScroll: true }); });
        root.querySelectorAll('footer button').forEach((b) => b.addEventListener('click', () => ensuite(`« ${b.textContent} » s’ouvrirait ici.`)));
        return () => { clearInterval(t); clearTimeout(d); };
      },
    },
    {
      id: 'trois-temps', name: 'Trois temps', idea: 'Tout le chemin est visible dès l’arrivée : où tu en es, combien de temps le code vit, combien d’essais il reste.',
      html: fix(`<h2>Connexion</h2><p class="so">Trois étapes, moins d’une minute.</p><ol><li data-on><b class="no">1</b><h3>Ton adresse</h3><p class="r">Elle sert seulement à te reconnaître.</p><div class="dd"><form novalidate><input class="m" type="email" aria-label="Adresse e-mail" autocomplete="off"><button class="go">Envoyer</button></form></div></li><li><b class="no">2</b><h3>Le code</h3><p class="r">Six chiffres, valables 10 minutes.</p><div class="dd"><form novalidate><input class="c" inputmode="numeric" maxlength="7" aria-label="Code à six chiffres" autocomplete="off"><button class="go">Vérifier</button></form><dl><div><dt>Valable encore</dt><dd class="v"></dd></div><div><dt>Essais restants</dt><dd class="x"></dd></div></dl><div class="s"><button class="nv"></button><button class="ch">Changer d’adresse</button></div>${ESSAI}</div></li><li><b class="no">3</b><h3>Ton atelier</h3><p class="r">Tu restes connectée 30 jours.</p></li></ol><p class="e" role="status"></p>${LEGAL}`),
      css: `${B}
.fix { padding: 22px 20px 4px; }
h2 { font-size: 28px; letter-spacing: -.02em; }
.so { color: var(--muted); }
ol { margin-top: 18px; }
li { position: relative; padding: 0 0 18px 48px; }
li::before { content: ""; position: absolute; left: 15px; top: 34px; bottom: -2px; width: 3px; background: var(--line); }
li::after { content: ""; position: absolute; left: 15px; top: 34px; bottom: -2px; width: 3px; background: var(--accent); transform: scaleY(0); transform-origin: 0 0; transition: transform 420ms var(--ease); }
li:last-child::before, li:last-child::after { display: none; }
.no { position: absolute; z-index: 1; left: 0; top: 0; display: grid; place-items: center; width: 33px; height: 33px; border: 2px solid var(--muted); border-radius: 50%; background: var(--surface); transition: background-color 200ms, color 200ms, border-color 200ms; }
[data-on] .no { border-color: var(--ink); background: var(--ink); color: var(--surface); }
[data-ok] .no { border-color: var(--accent); background: var(--accent); color: var(--accent-ink); }
[data-ok]::after { transform: none; }
h3 { padding-top: 4px; font-size: 18px; }
.r { font-size: 15px; color: var(--muted); overflow-wrap: anywhere; }
[data-ok] .r { color: var(--ink); font-weight: 600; }
.dd { display: none; padding-top: 10px; }
[data-on] .dd { display: block; animation: entre 260ms var(--ease); }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; height: 48px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
.c { font-size: 21px; font-weight: 600; letter-spacing: .1em; }
.go { padding: 0 14px; }
dl { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 12px 0 2px; }
dt { font-size: 14px; }
dd { font-size: 24px; font-weight: 700; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.bas { color: var(--alert); }
.s { display: grid; justify-items: start; }
.s button { font-weight: 600; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.s button:disabled { color: var(--muted); font-weight: 400; text-decoration: none; cursor: default; }
.e { min-height: 1.4em; font-weight: 600; }
footer { margin-top: auto; }
${PIED}
@keyframes entre { from { opacity: 0; transform: translateY(-8px); } }`,
      js(root) {
        const l = [...root.querySelectorAll('li')], [f1, f2] = root.querySelectorAll('form'), m = root.querySelector('.m'), c = root.querySelector('.c'), e = root.querySelector('.e'), v = root.querySelector('.v'), x = root.querySelector('.x'), nv = root.querySelector('.nv');
        const r = l.map((y) => y.querySelector('.r')), go = f2.querySelector('.go');
        let t, essais = 3;
        const va = (n) => l.forEach((y, i) => { y.toggleAttribute('data-on', i === n); y.toggleAttribute('data-ok', i < n || n > 1); y.querySelector('.no').textContent = i < n || n > 1 ? '✓' : i + 1; if (i === n) y.setAttribute('aria-current', 'step'); else y.removeAttribute('aria-current'); });
        const code = () => {
          let vie = 600, n = 30;
          essais = 3;
          clearInterval(t);
          c.disabled = go.disabled = false;
          c.value = '';
          const dit = () => { v.textContent = `${Math.floor(vie / 60)}:${String(vie % 60).padStart(2, '0')}`; x.textContent = essais; x.classList.toggle('bas', essais < 2); nv.disabled = n > 0; nv.textContent = n > 0 ? `Nouveau code dans ${n} s` : 'Recevoir un nouveau code'; };
          dit();
          t = setInterval(() => { vie = Math.max(0, vie - 1); n = Math.max(0, n - 1); dit(); }, 1000);
        };
        f1.addEventListener('submit', (y) => { y.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) { e.textContent = 'Il manque la fin de l’adresse.'; m.focus({ preventScroll: true }); return; } r[0].textContent = m.value.trim(); e.textContent = 'Code envoyé.'; va(1); code(); c.focus({ preventScroll: true }); });
        f2.addEventListener('submit', (y) => {
          y.preventDefault();
          const k = c.value.replace(/\D/g, '');
          if (k.length < 6) { e.textContent = `Il manque ${6 - k.length} chiffre${k.length < 5 ? 's' : ''}.`; c.focus({ preventScroll: true }); return; }
          if (k !== '417293') {
            essais--;
            if (!matchMedia('(prefers-reduced-motion: reduce)').matches) x.animate([{ transform: 'translateY(-70%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.3, 1.5, .5, 1)' });
            x.textContent = essais;
            x.classList.toggle('bas', essais < 2);
            e.textContent = essais ? 'Ce n’est pas ce code.' : 'Trois erreurs : demande un nouveau code.';
            if (essais) c.select(); else c.disabled = go.disabled = true;
            return;
          }
          clearInterval(t);
          r[1].textContent = 'Vérifié.';
          r[2].textContent = 'Bonjour Camille. Prochaine demande dans 30 jours.';
          va(2);
          e.textContent = '';
        });
        nv.addEventListener('click', () => { code(); e.textContent = 'Nouveau code envoyé.'; c.focus({ preventScroll: true }); });
        root.querySelector('.ch').addEventListener('click', () => { clearInterval(t); r[0].textContent = 'Elle sert seulement à te reconnaître.'; va(0); e.textContent = ''; m.focus({ preventScroll: true }); });
        root.querySelectorAll('footer button').forEach((b) => b.addEventListener('click', () => { e.textContent = `« ${b.textContent} » s’ouvrirait ici.`; }));
        return () => clearInterval(t);
      },
    },
    {
      id: 'qui-est-la', name: 'Qui est là ?', idea: 'Sur la tablette du bureau, on touche son prénom et le code part. L’adresse ne s’écrit que la première fois.',
      html: fix(`<div class="l"><h2>Qui est là ?</h2>${[['Camille', 'c…@exemple.fr'], ['Léa', 'l…@exemple.fr'], ['Jeanne', 'j…@exemple.fr']].map(([n, a]) => `<button class="q" data-n="${n}" data-a="${a}" aria-expanded="false"><b>${n}</b><span>${a}</span></button>`).join('')}<button class="q au" data-n="" aria-expanded="false"><b>Quelqu’un d’autre</b><span>avec son e-mail</span></button></div><div class="dd"><form class="f1" novalidate hidden><input type="email" aria-label="Adresse e-mail" placeholder="Ton e-mail" autocomplete="off"><button>Recevoir un code</button></form><form class="f2" novalidate hidden><input inputmode="numeric" maxlength="6" aria-label="Code à six chiffres" placeholder="Code" autocomplete="off"><button>Entrer</button></form><p class="e" role="status"></p><div class="s" hidden><button class="nv"></button><button class="ch">Changer</button></div>${ESSAI}</div>${LEGAL}`),
      css: `${B}
.fix { background: var(--surface); }
.l { flex: none; }
h2 { height: 76px; padding: 26px 20px 0; font-size: 29px; line-height: 1.1; letter-spacing: -.025em; }
.q { position: relative; display: grid; align-content: center; width: 100%; height: 88px; padding: 0 20px; border-top: 1.5px solid var(--ink); background: color-mix(in srgb, var(--accent) calc(34% - var(--k, 0) * 12%), var(--surface)); transition: transform 340ms cubic-bezier(.4, 0, .1, 1), opacity 160ms, visibility 340ms, height 320ms cubic-bezier(.4, 0, .1, 1); }
.q:nth-of-type(2) { --k: 1; }
.q:nth-of-type(3) { --k: 2; }
.q b { font-size: 32px; line-height: 1.05; letter-spacing: -.035em; }
.q span { font-size: 15px; }
.au { height: 72px; border-bottom: 1.5px solid var(--ink); background: var(--surface); }
.au b { font-size: 20px; letter-spacing: -.01em; }
.q:hover b { text-decoration: underline 3px; text-underline-offset: 4px; }
.q:focus-visible { outline-color: var(--ink); outline-offset: -6px; }
.pris .q:not([aria-expanded=true]) { opacity: 0; visibility: hidden; }
.pris [aria-expanded=true] { transform: translateY(var(--h)); z-index: 1; border-bottom: 1.5px solid var(--ink); }
.dd { position: absolute; left: 0; right: 0; top: 184px; padding: 0 20px; visibility: hidden; opacity: 0; transform: translateY(24px); }
.pris .dd { visibility: visible; opacity: 1; transform: none; transition: opacity 240ms 200ms, transform 340ms 160ms var(--ease), top 320ms cubic-bezier(.4, 0, .1, 1); }
form { display: grid; gap: 10px; }
input { width: 100%; height: 60px; padding: 0 14px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 18px; }
.f2 input { font-size: 28px; font-weight: 700; letter-spacing: .2em; }
.f2 input::placeholder { letter-spacing: 0; font-weight: 400; font-size: 20px; }
form button { min-height: 56px; border-radius: var(--r); background: var(--ink); color: var(--surface); text-align: center; font-size: 17px; font-weight: 700; }
.e { min-height: 2.8em; margin: 12px 0 4px; font-size: 16px; }
.s { display: flex; justify-content: space-between; }
.s button { min-width: 44px; font-weight: 600; text-decoration: underline 1.5px; text-underline-offset: 4px; }
.s button:disabled { color: var(--muted); font-weight: 400; text-decoration: none; cursor: default; }
.es { margin-top: 8px; }
.ok .es { display: none; }
footer { margin-top: auto; padding-bottom: 4px; }
.ok [aria-expanded=true] { height: 180px; }
.ok .dd { top: 276px; }
${PIED}`,
      js(root) {
        const f = root.querySelector('.fix'), q = [...root.querySelectorAll('.q')], [f1, f2] = root.querySelectorAll('form'), m = f1.querySelector('input'), c = f2.querySelector('input'), e = root.querySelector('.e'), s = root.querySelector('.s'), nv = root.querySelector('.nv'), h = root.querySelector('h2'), es = root.querySelector('.es');
        let t, qui = '', b = null;
        const compte = () => { let n = 30; clearInterval(t); const dit = () => { nv.disabled = n > 0; nv.textContent = n > 0 ? `Nouveau code dans ${n} s` : 'Nouveau code'; }; dit(); t = setInterval(() => { n--; dit(); if (!n) clearInterval(t); }, 1000); };
        const envoie = (a) => { f1.hidden = true; f2.hidden = false; es.hidden = false; nv.hidden = false; c.value = ''; compte(); e.textContent = `Un code est parti chez ${a}.`; c.focus({ preventScroll: true }); };
        const revient = () => { clearInterval(t); f.classList.remove('pris', 'ok'); q.forEach((x) => x.setAttribute('aria-expanded', false)); h.textContent = 'Qui est là ?'; if (b) b.focus({ preventScroll: true }); b = null; };
        q.forEach((x) => x.addEventListener('click', () => {
          if (b) { revient(); return; }
          b = x;
          qui = x.dataset.n;
          x.style.setProperty('--h', `${q[0].offsetTop - x.offsetTop}px`);
          x.setAttribute('aria-expanded', true);
          f.classList.add('pris');
          s.hidden = false;
          if (qui) { h.textContent = `C’est toi, ${qui} ?`; envoie(x.dataset.a); return; }
          h.textContent = 'Première fois ?';
          f1.hidden = false;
          f2.hidden = true;
          es.hidden = true;
          nv.hidden = true;
          e.textContent = 'La prochaine fois, ton prénom sera dans la liste.';
          m.focus({ preventScroll: true });
        }));
        f1.addEventListener('submit', (v) => { v.preventDefault(); const a = m.value.trim(); if (!/^\S+@\S+\.\S+$/.test(a)) { e.textContent = 'Il manque la fin de l’adresse.'; m.focus({ preventScroll: true }); return; } envoie(a); });
        f2.addEventListener('submit', (v) => {
          v.preventDefault();
          if (c.value.replace(/\D/g, '') !== '417293') { e.textContent = 'Ce code ne marche pas. Regarde le dernier e-mail.'; c.select(); return; }
          clearInterval(t);
          f2.hidden = true;
          s.hidden = true;
          f.classList.add('ok');
          h.textContent = 'C’est ouvert';
          e.textContent = qui ? `Bonjour ${qui}. Ce soir, le guide t’attend.` : 'Bienvenue. Ce soir, le guide t’attend.';
        });
        nv.addEventListener('click', () => { compte(); c.value = ''; e.textContent = 'Un nouveau code est parti.'; c.focus({ preventScroll: true }); });
        root.querySelector('.ch').addEventListener('click', revient);
        root.querySelectorAll('footer button').forEach((x) => x.addEventListener('click', () => { (b ? e : h).textContent = `« ${x.textContent} » s’ouvrirait ici.`; }));
        return () => clearInterval(t);
      },
    },
  ],
};

export default { id: 'compte', label: 'Pages : équipe et compte', items: [contacts, groupes, preferences, connexion] };
