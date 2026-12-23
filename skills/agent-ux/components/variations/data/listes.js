// Accent as text: mixed with the ink, so it stays readable in light and dark whatever the accent.
const A = 'color-mix(in srgb, var(--accent) 60%, var(--ink))';
// Reduced motion, limited to the variation's own block: everything lands at once.
const calme = (s) => `
@media (prefers-reduced-motion: reduce) { ${s}, ${s}::before, ${s}::after, ${s} *, ${s} *::before, ${s} *::after { animation-duration: 1ms !important; animation-delay: 0s !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
const m = (c, n) => `color-mix(in srgb, var(--${c}) ${n}%, var(--surface))`;

// Dishes, drawn flat in role colours. scene() fills a 4:3 picture, rond() is the plate alone.
const f = (c, n = 100) => `style="fill:${n === 100 ? `var(--${c})` : m(c, n)}"`;
const s = (c, w, n = 100) => `style="fill:none;stroke:${n === 100 ? `var(--${c})` : m(c, n)};stroke-width:${w};stroke-linecap:round"`;
const cercles = (l, r, st) => l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" ${st}/>`).join('');
const feuille = (x, y, a) => `<path d="M${x - 8} ${y}q8-9 16 0-8 9-16 0z" transform="rotate(${a} ${x} ${y})" ${f('ok')}/>`;
const T7 = [[80, 36], [101, 48], [101, 72], [80, 84], [59, 72], [59, 48], [80, 60]];
const PLATS = {
  tarte: ['accent', `<circle cx="80" cy="60" r="48" ${f('warn', 60)}/><circle cx="80" cy="60" r="40" ${f('warn', 26)}/>${cercles(T7, 10, f('alert', 78))}${cercles(T7, 5, f('alert', 45))}${feuille(68, 57, 20)}${feuille(94, 78, -40)}${feuille(90, 40, 10)}`],
  soupe: ['warn', `<circle cx="80" cy="60" r="48" ${f('accent')}/><circle cx="80" cy="60" r="40" ${f('warn', 72)}/><path d="M56 62c4-22 38-26 46-6 6 16-14 28-26 20-9-6-3-19 7-16" ${s('surface', 5)}/>${cercles([[62, 82], [98, 82], [104, 70], [70, 36]], 3, f('ok'))}`],
  poisson: ['alert', `<circle cx="80" cy="60" r="48" ${f('surface')}/><circle cx="80" cy="60" r="47" ${s('line', 2)}/><path d="M46 58c12-20 42-20 58-2l16-13v30l-16-13c-16 20-46 18-58-2z" ${f('accent', 72)}/><path d="M64 45q9 13 0 27M78 44q8 14 0 28" ${s('surface', 2.5)}/><circle cx="55" cy="56" r="2.6" ${f('surface')}/>${cercles([[72, 90], [92, 86]], 9, f('warn', 62))}${cercles([[72, 90], [92, 86]], 6, f('warn', 28))}${feuille(98, 32, 30)}`],
  curry: ['ok', `<circle cx="80" cy="60" r="48" ${f('ink', 82)}/><circle cx="80" cy="60" r="41" ${f('warn', 66)}/>${cercles([[62, 44], [78, 38], [97, 46], [104, 63], [92, 80], [73, 84], [57, 72], [72, 60], [88, 62]], 6.5, f('warn', 28))}${feuille(80, 50, 30)}${feuille(64, 58, -50)}${feuille(96, 71, 80)}`],
  pates: ['accent', `<circle cx="80" cy="60" r="48" ${f('surface')}/><circle cx="80" cy="60" r="47" ${s('line', 2)}/><path d="M50 62c0-34 60-34 60 0s-52 32-52 4 44-24 44-2-36 20-36 2 28-14 28 0-20 10-20 0" ${s('warn', 5, 58)}/>${cercles([[62, 42], [100, 80], [78, 62]], 7, f('alert', 74))}${feuille(98, 46, 40)}${feuille(66, 80, -20)}`],
};
const rond = (n) => `<svg viewBox="30 10 100 100" aria-hidden="true" style="display:block;width:100%;height:100%">${PLATS[n][1]}</svg>`;
const scene = (n) => `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M0 0h160v120H0z" ${f(PLATS[n][0], 20)}/>${PLATS[n][1]}</svg>`;

const ING = [['400 g', 'courge'], ['2', 'poireaux'], ['20 cl', 'crème'], ['80 g', 'gruyère']];
const cases = (dans) => `<ul class="l">${ING.map(([q, n], i) => `<li style="--i:${i}"><label><input type="checkbox">${dans(q, n)}</label></li>`).join('')}</ul>`;
const L = `
.l { width: 100%; max-width: 420px; margin: 0; padding: 0; list-style: none; }
.l label { position: relative; display: flex; align-items: center; gap: 14px; min-height: 48px; cursor: pointer; }
.l input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.l label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -1px; }`;

const LIENS = [['9 articles à acheter', 'poireaux, crème, gruyère'], ['2 recettes à relire', 'gratin et curry'], ['Demande de Léa', 'plus de plats sans noix']];
const liens = (dans) => `<ul class="n">${LIENS.map(([t, d], i) => `<li><button style="--i:${i}">${dans(t, d, i)}</button></li>`).join('')}</ul>`;
const N = `
.n { position: relative; width: 100%; max-width: 420px; margin: 0; padding: 0; list-style: none; }
.n button { position: relative; width: 100%; min-height: 52px; border: 0; background: none; text-align: left; cursor: pointer; }`;

const STOCK = [['Crème fraîche', 'à finir jeudi'], ['Poireaux', '3 pièces'], ['Gruyère râpé', '80 g']];
const stock = (dans, d = 0) => `<div class="a"><ul data-liste data-d="${d}" tabindex="-1" aria-label="Chez moi">${STOCK.map(([n, q]) => `<li data-nom="${n}">${dans(n, q)}</li>`).join('')}</ul><p role="status"></p></div>`;
const S = `
.a { width: 100%; max-width: 440px; min-height: 210px; }
.a ul { margin: 0; padding: 0; list-style: none; outline: 0; }
.a small { display: block; font-size: 14px; color: var(--muted); }
.a p { margin: 10px 0 0; min-height: 21px; font-size: 14px; color: var(--muted); }
.a button { min-height: 44px; cursor: pointer; }`;
// Removes the row whose [data-x] is pressed: marks it data-part, lets the CSS play for data-d ms, then takes it out. Focus goes to a neighbour.
function retire(root) {
  const l = root.querySelector('[data-liste]'), st = root.querySelector('[role=status]'), timers = [];
  l.addEventListener('click', (e) => {
    const b = e.target.closest('[data-x]'), p = b?.closest('li');
    if (!p || p.hasAttribute('data-part')) return;
    p.setAttribute('data-part', '');
    const rest = [...l.querySelectorAll('li:not([data-part]) [data-x]')];
    st.textContent = rest.length ? `Retiré : ${p.dataset.nom}` : 'Plus rien ici';
    (rest.find((x) => b.compareDocumentPosition(x) & 4) || rest.at(-1) || l).focus({ preventScroll: true });
    timers.push(setTimeout(() => p.remove(), +l.dataset.d));
  });
  return () => timers.forEach(clearTimeout);
}

const TAB = [['Curry de pois chiches', 'Plat', '25', '6,20'], ['Soupe de courge', 'Entrée', '35', '4,10'], ['Tarte aux tomates', 'Plat', '50', '7,80'], ['Cabillaud au citron', 'Poisson', '20', '14,50']];
const TETES = ['Recette', 'Catégorie', 'Durée', 'Prix'];
const tableau = ({ tete = (t) => t, nom = (t) => t, val = (t) => t } = {}) => `<div class="t"><table role="table"><thead role="rowgroup"><tr role="row">${TETES.map((t, i) => `<th role="columnheader" scope="col">${tete(t, i)}</th>`).join('')}</tr></thead><tbody role="rowgroup">${TAB.map((r, i) => `<tr role="row" style="--i:${i}"><th role="rowheader" scope="row">${nom(r[0], i)}</th><td role="cell" data-l="Catégorie">${val(r[1], r)}</td><td role="cell" data-l="Durée" class="n">${val(`${r[2]} min`, r)}</td><td role="cell" data-l="Prix" class="n">${val(`${r[3]} €`, r)}</td></tr>`).join('')}</tbody></table></div>`;
// The corner of the block can be pulled, to see it switch to stacked blocks.
const T = `
.t { container-type: inline-size; width: 100%; min-width: 240px; max-width: 100%; overflow: auto; resize: horizontal; padding-bottom: 14px; }
.t table { width: 100%; border-collapse: collapse; font-size: 15px; }
.t th { text-align: left; font-weight: 600; }
.t .n, .t thead th:nth-child(n+3) { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }`;

const REP = [['Préparation', '20', 'min'], ['Repos', '30', 'min'], ['Cuisson', '35', 'min'], ['Prix', '8,40', '€']];
const INFOS = [['Personnes', '4'], ['Saison', 'automne'], ['Difficulté', 'facile'], ['Se garde', '3 jours'], ['Source', 'Mamie']];

const ETAPES = ['Brouillon', 'Relecture', 'Publiée'];
const etapes = (dans = (t) => `<span>${t}</span>`, avant = '', apres = '') => `<div class="c" style="--n:1">${avant}<ol>${ETAPES.map((t, i) => `<li data-e="${['fait', 'cours', 'avenir'][i]}" style="--i:${i}"><button${i === 1 ? ' aria-current="step"' : ''}>${dans(t, i)}</button></li>`).join('')}</ol>${apres}</div>`;
const C = `
.c { width: 100%; max-width: 440px; }
.c ol { margin: 0; padding: 0; list-style: none; }
.c button { min-height: 44px; border: 0; background: none; cursor: pointer; }`;
// Pressing a step makes it the current one: before it done, after it to come.
function avance(root) {
  const c = root.querySelector('.c'), li = [...root.querySelectorAll('li')], dit = root.querySelector('[data-dit]');
  li.forEach((x, n) => x.querySelector('button').addEventListener('click', () => {
    c.style.setProperty('--n', n);
    li.forEach((y, i) => {
      y.dataset.e = i < n ? 'fait' : i === n ? 'cours' : 'avenir';
      const b = y.querySelector('button');
      if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    if (dit) dit.textContent = `Étape ${n + 1} sur ${li.length}`;
  }));
}

const REGIME = ['Noix', 'Coriandre', 'Porc'];
const choix = `<div class="b">${REGIME.map((t, i) => `<label style="--i:${i}"><input type="checkbox"${i < 2 ? ' checked' : ''}> ${t}</label>`).join('')}</div>`;
const deplie = (dans, corps = choix) => `<div class="d"><button aria-expanded="false">${dans}</button><div class="p"><div>${corps}</div></div></div>`;
const D = `
.d { width: 100%; max-width: 420px; }
.d button { width: 100%; min-height: 48px; border: 0; background: none; font-weight: 600; text-align: left; cursor: pointer; }
.d .p { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 280ms var(--ease), visibility 280ms; }
.d [aria-expanded=true] + .p { grid-template-rows: 1fr; visibility: visible; }
.d .p > div { min-height: 0; overflow: hidden; }
.d label { display: flex; align-items: center; gap: 12px; min-height: 44px; cursor: pointer; }
.d input { width: 20px; height: 20px; margin: 0 0 0 4px; accent-color: var(--accent); }`;
// Buttons that open what follows them. With data-seul on the block, only one stays open.
function ouvre(root) {
  const all = [...root.querySelectorAll('[aria-expanded]')], seul = root.querySelector('[data-seul]');
  all.forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-expanded') !== 'true';
    if (seul) all.forEach((x) => x.setAttribute('aria-expanded', false));
    b.setAttribute('aria-expanded', on);
  }));
}

export default {
  id: 'listes', label: 'Listes et données',
  items: [
    {
      id: 'ligne-cocher', name: 'Ligne à cocher', size: 'm',
      spec: 'Une case, une quantité en gras, un nom. La coche rebondit à 112 % en 240 ms ; le texte s’éteint en 260 ms et il est barré.',
      trigger: 'coche des lignes',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'La case rebondit, le texte s’éteint et se barre.',
          html: cases((q, n) => `<i></i><span><b>${q}</b> ${n}</span>`),
          css: `${L}
.l i { display: grid; place-items: center; width: 24px; height: 24px; border: 1.5px solid var(--ink); border-radius: 4px; font-style: normal; }
.l span { transition: color 260ms; }
.l :checked + i { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); animation: bond 240ms var(--ease); }
.l :checked + i::before { content: "✓"; font-weight: 700; line-height: 1; }
.l :checked ~ span { color: var(--muted); text-decoration: line-through; }
@keyframes bond { 50% { transform: scale(1.12); } }${calme('.l')}`,
        },
        {
          id: 'remplie', name: 'Ligne qui se remplit', idea: 'Toute la ligne est la case : elle se remplit de gauche à droite, facile à viser d’un pouce.',
          html: cases((q, n) => `<span>${n}</span><b>${q}</b>`),
          css: `${L}
.l li + li { margin-top: 4px; }
.l label { justify-content: space-between; min-height: 52px; padding: 0 16px; border-radius: var(--r); background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 0 / 0 100% var(--sunken); transition: background-size 320ms cubic-bezier(.7, 0, .2, 1); }
.l span { transition: color 1ms 200ms; } .l b { transition: color 1ms 120ms; }
.l label:active { transform: scale(.985); }
.l label:has(:checked) { background-size: 100% 100%; }
.l :checked ~ :is(span, b) { color: var(--accent-ink); }
.l :checked ~ span { transition-delay: 110ms; } .l :checked ~ b { transition-delay: 200ms; }
.l :checked ~ b::after { content: " ✓"; }
.l label:has(:focus-visible) { outline-offset: 2px; }${calme('.l')}`,
        },
        {
          id: 'descend', name: 'Passe en bas', idea: 'Ce qui est pris descend sous un trait : en haut, il ne reste que ce qu’il faut encore.',
          html: `<div class="l"><ul class="h">${ING.map(([q, n]) => `<li><label><input type="checkbox"><i></i><span><b>${q}</b> ${n}</span></label></li>`).join('')}</ul><p>Déjà pris : <b>0</b></p><ul class="f"></ul></div>`,
          css: `
.l { width: 100%; max-width: 420px; }
.l ul { margin: 0; padding: 0; list-style: none; }
.l p { margin: 8px 0 4px; padding-top: 8px; border-top: 2px solid var(--ink); font-size: 14px; }
.l label { position: relative; display: flex; align-items: center; gap: 14px; min-height: 44px; background: var(--surface); cursor: pointer; }
.l input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.l label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -1px; }
.l i { width: 20px; height: 20px; border: 2px solid var(--ink); border-radius: 50%; }
.l :checked + i { border: 6px solid var(--ok); }
.f span { color: var(--muted); }`,
          js(root) {
            const h = root.querySelector('.h'), bas = root.querySelector('.f'), n = root.querySelector('p b');
            const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const ordre = [...h.children];
            root.querySelector('.l').addEventListener('change', (e) => {
              const li = e.target.closest('li'), all = [...root.querySelectorAll('li, p')];
              const y = new Map(all.map((x) => [x, x.getBoundingClientRect().top]));
              if (e.target.checked) bas.prepend(li);
              else h.insertBefore(li, ordre.slice(ordre.indexOf(li) + 1).find((x) => x.parentNode === h) || null);
              n.textContent = bas.children.length;
              e.target.focus({ preventScroll: true });
              if (!calm) all.forEach((x) => { const d = y.get(x) - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: x === li ? 460 : 300, easing: 'cubic-bezier(.3, 1.1, .4, 1)' }); });
            });
          },
        },
        {
          id: 'quantite', name: 'La quantité est la case', idea: 'Le chiffre se retourne et devient la coche : une seule chose à lire et à toucher.',
          html: cases((q, n) => `<i><b>${q}</b><b aria-hidden="true">✓</b></i><span>${n}</span>`),
          css: `${L}
.l label { min-height: 56px; font-size: 18px; }
.l i { display: grid; flex: none; min-width: 66px; height: 46px; font-style: normal; perspective: 300px; }
.l i b { grid-area: 1 / 1; padding: 0 9px; white-space: nowrap; display: grid; place-items: center; border-radius: var(--r); font-size: 16px; backface-visibility: hidden; transition: transform 380ms cubic-bezier(.4, 1.3, .5, 1); }
.l i b:first-child { border: 1.5px solid var(--ink); background: var(--surface); }
.l i b:last-child { background: var(--ink); color: var(--surface); font-size: 22px; transform: rotateX(180deg); }
.l :checked + i b:first-child { transform: rotateX(-180deg); }
.l :checked + i b:last-child { transform: none; }
.l :checked ~ span { color: var(--muted); }${calme('.l')}`,
        },
        {
          id: 'tire', name: 'À tirer', idea: 'On tire la ligne vers la droite comme on fait glisser un article dans le panier ; un appui marche aussi.',
          html: cases((q, n) => `<span class="s"><b>${q}</b> ${n}</span>`),
          css: `${L}
.l li { border-bottom: 1px solid var(--line); overflow: hidden; }
.l label { --x: 6px; min-height: 52px; background: var(--ok); touch-action: pan-y; user-select: none; }
.l label::before { content: "✓"; position: absolute; left: 18px; color: var(--surface); font-size: 22px; font-weight: 700; }
.l input { z-index: 1; }
.l .s { position: relative; flex: 1; align-self: stretch; display: flex; align-items: center; gap: 8px; padding-left: 14px; background: var(--surface); transform: translateX(var(--x)); transition: transform 360ms cubic-bezier(.3, 1.5, .5, 1); }
.l [data-tient] .s { transition: none; }
.l :checked + .s { --x: 52px; color: var(--muted); }
.l [data-tient] :checked + .s { --x: inherit; }${calme('.l')}`,
          js(root) {
            const l = root.querySelector('.l');
            let p = null, x0 = 0, dx = 0, tire = false;
            l.addEventListener('pointerdown', (e) => { p = e.target.closest('label'); x0 = e.clientX; dx = 0; tire = false; });
            l.addEventListener('pointermove', (e) => {
              if (!p) return;
              dx = e.clientX - x0;
              if (!tire && Math.abs(dx) < 8) return;
              if (!tire) { tire = true; p.setAttribute('data-tient', ''); try { l.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } }
              const base = p.querySelector('input').checked ? 52 : 6;
              p.style.setProperty('--x', `${Math.max(0, Math.min(140, base + dx))}px`);
            });
            const lache = (e) => {
              if (!p) return;
              const i = p.querySelector('input');
              p.removeAttribute('data-tient');
              p.style.removeProperty('--x');
              if (tire && e.type === 'pointerup' && ((dx > 60 && !i.checked) || (dx < -30 && i.checked))) { i.checked = !i.checked; i.dispatchEvent(new Event('change', { bubbles: true })); }
              p = null;
            };
            l.addEventListener('pointerup', lache);
            l.addEventListener('pointercancel', lache);
            // The click that follows a drag must not toggle a second time.
            l.addEventListener('click', (e) => { if (tire) { e.preventDefault(); tire = false; } }, true);
          },
        },
        {
          id: 'reste', name: 'Ce qu’il reste', idea: 'Un grand chiffre compte à rebours et les lignes prises s’aplatissent : la liste fond sous les doigts.',
          html: `<div class="g"><p role="status"><b>4</b><span>à prendre</span></p>${cases((q, n) => `<span>${n}</span><b>${q}</b>`)}</div>`,
          css: `${L}
.g { display: grid; grid-template-columns: 92px 1fr; gap: 20px; width: 100%; max-width: 440px; min-height: 212px; align-items: start; }
.g p { margin: 0; }
.g p b { display: block; font-size: 84px; line-height: .9; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
.g p span { font-size: 15px; color: var(--muted); }
.g[data-fini] p b { color: var(--ok); }
.l label { justify-content: space-between; min-height: 0; height: 52px; border-bottom: 1.5px solid var(--ink); overflow: hidden; transition: height 300ms cubic-bezier(.7, 0, .2, 1), border-color 300ms, color 200ms; }
.l label:has(:checked) { height: 26px; border-color: var(--line); color: var(--muted); font-size: 14px; }
.l li:has(:checked) label::after { content: ""; position: absolute; inset: -9px 0; }${calme('.g')}`,
          js(root) {
            const g = root.querySelector('.g'), b = root.querySelector('p b'), t = root.querySelector('p span');
            const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            g.addEventListener('change', (e) => {
              const n = root.querySelectorAll('input:not(:checked)').length;
              b.textContent = n;
              t.textContent = n ? 'à prendre' : 'tout est pris';
              g.toggleAttribute('data-fini', !n);
              if (!calm) b.animate([{ transform: `translateY(${e.target.checked ? -18 : 18}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2, 1.4, .4, 1)' });
            });
          },
        },
        {
          id: 'carnet', name: 'Carnet', idea: 'Case et coche dessinées à la main, la coche déborde : c’est la liste de courses du frigo.',
          html: cases((q, n) => `<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M5 8q9-3 19-1 1 9 0 18-10 2-19 0-1-9 0-17z"/><path class="v" pathLength="1" d="M8 15q4 3 6 8Q20 9 33 1"/></svg><span>${n}, ${q}</span>`),
          css: `${L}
.l { padding: 0 0 0 14px; border-left: 1.5px solid ${m('alert', 55)}; }
.l li { border-bottom: 1px solid ${m('accent', 35)}; }
.l label { min-height: 46px; gap: 10px; }
.l svg { flex: none; width: 36px; height: 32px; overflow: visible; fill: none; stroke: var(--ink); stroke-width: 1.7; stroke-linejoin: round; }
.l .v { stroke: var(--accent); stroke-width: 3.6; stroke-dasharray: 1.05; stroke-dashoffset: 1.05; transition: stroke-dashoffset 300ms cubic-bezier(.5, 0, .2, 1); }
.l :checked + svg .v { stroke-dashoffset: 0; }
.l :checked ~ span { color: var(--muted); }${calme('.l')}`,
        },
        {
          id: 'poinconne', name: 'Poinçonnée', idea: 'On poinçonne la ligne comme un billet : le rond de papier tombe, le trou reste.',
          html: cases((q, n) => `<span><b>${q}</b> ${n}</span><i></i><em></em>`),
          css: `${L}
.l li + li { margin-top: 6px; }
.l label { justify-content: space-between; min-height: 50px; padding: 0 62px 0 16px; background: ${m('accent', 18)}; }
.l label::after { content: ""; position: absolute; right: 47px; top: 5px; bottom: 5px; border-left: 2px dashed ${m('accent', 55)}; }
.l i, .l em { position: absolute; right: 12px; top: calc(50% - 11px); width: 22px; height: 22px; border-radius: 50%; }
.l i { border: 1.5px dashed ${m('ink', 60)}; }
.l :checked + span + i { border: 0; background: var(--surface); box-shadow: inset 0 2px 0 ${m('ink', 45)}; }
.l em { background: ${m('accent', 40)}; opacity: 0; }
.l :checked ~ em { animation: tombe 520ms cubic-bezier(.5, 0, 1, .7); }
.l label:has(:checked) { animation: coup 120ms; }
.l :checked + span { color: var(--muted); }
@keyframes tombe { from { opacity: 1; } 70% { opacity: 1; } to { opacity: 0; transform: translate(12px, 74px) rotate(200deg) scale(.8, .3); } }
@keyframes coup { 50% { transform: translateY(2px); } }${calme('.l')}`,
        },
      ],
    },
    {
      id: 'ligne-chevron', name: 'Ligne avec chevron', size: 'm',
      spec: 'Une ligne de navigation avec › à droite. Au survol, le chevron avance de 3 px en 140 ms.',
      trigger: 'survole les lignes, ou Tab ; touche-les dans « Qui s’ouvre sur place »',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Le chevron avance d’un rien.',
          html: liens((t) => `<span>${t}</span><i aria-hidden="true">›</i>`),
          css: `${N}
.n li { border-bottom: 1px solid var(--line); }
.n button { display: flex; align-items: center; justify-content: space-between; padding: 0 6px; }
.n i { font-style: normal; font-size: 22px; transition: transform 140ms var(--ease); }
.n button:hover i, .n button:focus-visible i { transform: translateX(3px); }${calme('.n')}`,
        },
        {
          id: 'suit', name: 'Fond qui suit', idea: 'Un seul fond glisse d’une ligne à l’autre avec toi : on sent qu’on parcourt une même liste.',
          html: liens((t) => `${t}`).replace('<ul class="n">', '<ul class="n"><i aria-hidden="true"></i>'),
          css: `${N}
.n i { position: absolute; left: 0; right: 0; top: 0; height: 52px; border-radius: var(--r); background: var(--ink); opacity: 0; transform: translateY(var(--y, 0px)); transition: transform 280ms cubic-bezier(.3, 1.3, .5, 1), opacity 160ms; }
.n[data-la] i { opacity: 1; }
.n button { display: flex; align-items: center; justify-content: space-between; padding: 0 16px; transition: color 140ms; }
.n button::after { content: "→" / ""; }
.n [data-on] button { color: var(--surface); }${calme('.n')}`,
          js(root) {
            const n = root.querySelector('.n'), li = [...root.querySelectorAll('li')];
            const va = (x) => {
              li.forEach((y) => y.toggleAttribute('data-on', y === x));
              if (x) n.style.setProperty('--y', `${x.offsetTop}px`);
              n.toggleAttribute('data-la', !!x);
            };
            li.forEach((x) => { x.addEventListener('pointerenter', () => va(x)); x.addEventListener('focusin', () => va(x)); });
            n.addEventListener('pointerleave', () => va(null));
            n.addEventListener('focusout', (e) => { if (!n.contains(e.relatedTarget)) va(null); });
          },
        },
        {
          id: 'apercu', name: 'Avec aperçu', idea: 'La ligne s’entrouvre sur ce qu’elle contient : souvent, plus besoin d’y entrer.',
          html: liens((t, d) => `<b>${t}</b><span><small>${d}</small></span>`),
          css: `${N}
.n { min-height: 184px; }
.n li { border-top: 1.5px solid var(--ink); }
.n button { display: block; padding: 13px 0; }
.n b { font-weight: 600; }
.n span { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 260ms var(--ease); }
.n small { min-height: 0; overflow: hidden; font-size: 15px; color: var(--muted); }
.n button:hover span, .n button:focus-visible span { grid-template-rows: 1fr; }
@media (hover: none) { .n span { grid-template-rows: 1fr; } }${calme('.n')}`,
        },
        {
          id: 'fil', name: 'Au fil', idea: 'Les lignes sont des arrêts sur un même fil, qui se colore jusqu’à celle qu’on vise : un ordre à suivre.',
          html: liens((t) => `${t}`),
          css: `${N}
.n button { padding: 0 0 0 40px; }
.n button::before, .n button::after { content: ""; position: absolute; }
.n button::before { left: 13px; top: 0; width: 3px; height: 100%; background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 0 / 100% 0 var(--line); transition: background-size 180ms linear; }
.n li:first-child button::before { top: 50%; height: 50%; }
.n li:last-child button::before { height: 50%; }
.n button::after { left: 7px; top: calc(50% - 8px); width: 15px; height: 15px; border: 3px solid var(--muted); border-radius: 50%; background: var(--surface); transition: transform 240ms cubic-bezier(.3, 1.8, .5, 1), border-color 140ms, background-color 140ms; }
.n li:has(~ li button:hover) button::before, .n li:has(~ li button:focus-visible) button::before { background-size: 100% 100%; }
.n li:has(~ li button:hover) button::after, .n li:has(~ li button:focus-visible) button::after { border-color: var(--accent); }
.n button:hover::before, .n button:focus-visible::before { background-size: 100% 50%; }
.n button:hover::after, .n button:focus-visible::after { transform: scale(1.35); border-color: var(--accent); background: var(--accent); }${calme('.n')}`,
        },
        {
          id: 'porte', name: 'Porte', idea: 'Un battant de couleur s’ouvre à droite et dit « Voir » : l’action est écrite, pas suggérée.',
          html: liens((t) => `<span>${t}</span><i aria-hidden="true"><b>Voir</b></i>`),
          css: `${N}
.n li + li { margin-top: 6px; }
.n button { display: flex; align-items: stretch; padding: 0; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.n span { flex: 1; align-self: center; padding: 0 14px; }
.n i { display: grid; place-items: center; width: 14px; overflow: hidden; background: var(--accent); color: var(--accent-ink); font-style: normal; transition: width 260ms cubic-bezier(.3, 1.2, .4, 1); }
.n b { white-space: nowrap; font-weight: 600; opacity: 0; transition: opacity 120ms; }
.n button:hover i, .n button:focus-visible i { width: 76px; }
.n button:hover b, .n button:focus-visible b { opacity: 1; transition-delay: 100ms; }
.n button:active i { width: 100%; }${calme('.n')}`,
        },
        {
          id: 'grands', name: 'Grands mots', idea: 'Trois grands mots sans décor ; celui qu’on vise reste, les autres s’effacent. Un menu qui a de la voix.',
          html: `<ul class="n">${[['Achats', '9'], ['À relire', '2'], ['Demandes', '1']].map(([t, n]) => `<li><button aria-label="${t}, ${n}">${t}<sup>${n}</sup></button></li>`).join('')}</ul>`,
          css: `${N}
.n button { min-height: 56px; padding: 0; font-size: 38px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; transition: color 200ms, transform 320ms var(--ease); }
.n sup { margin-left: 6px; font-size: 16px; font-weight: 600; letter-spacing: 0; color: ${A}; vertical-align: 18px; line-height: 0; }
.n:has(button:hover) button:not(:hover) { color: ${m('muted', 60)}; }
.n button:hover, .n button:focus-visible { transform: translateX(14px); }${calme('.n')}`,
        },
        {
          id: 'dossiers', name: 'Dossiers', idea: 'Des fiches rangées l’une derrière l’autre : celle qu’on touche sort du bac.',
          html: liens((t, d) => `<b>${t}</b><small>${d}</small>`),
          css: `${N}
.n { padding-top: 14px; overflow: hidden; }
.n li + li { margin-top: -16px; }
.n button { display: block; min-height: 78px; padding: 12px 16px 26px; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: calc(var(--r) + 4px) calc(var(--r) + 4px) 0 0; background: var(--surface); transition: transform 240ms cubic-bezier(.3, 1.5, .5, 1); }
.n li:nth-child(2) button { background: var(--sunken); }
.n li:nth-child(3) button { background: ${m('accent', 20)}; }
.n b { display: block; font-weight: 600; }
.n small { font-size: 14px; color: ${m('ink', 75)}; }
.n button:hover, .n button:focus-visible { transform: translateY(-12px); }
.n button:focus-visible { outline-offset: -4px; }${calme('.n')}`,
        },
        {
          id: 'surplace', name: 'Qui s’ouvre sur place', idea: 'La ligne touchée monte et devient le titre de la page suivante : on ne perd jamais le fil.',
          html: `<div class="n">${LIENS.map(([t, d]) => `<section><button aria-expanded="false"><span>${t}</span><i aria-hidden="true">›</i></button><p>${d.replace(/^./, (c) => c.toUpperCase())}.</p></section>`).join('')}</div>`,
          css: `
.n { position: relative; width: 100%; max-width: 420px; height: 168px; overflow: hidden; }
.n section { position: absolute; left: 0; right: 0; top: 0; transform: translateY(var(--y)); transition: transform 380ms cubic-bezier(.6, 0, .1, 1), opacity 160ms, visibility 380ms; }
.n section:nth-child(1) { --y: 0px; }
.n section:nth-child(2) { --y: 56px; }
.n section:nth-child(3) { --y: 112px; }
.n button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 55px; padding: 0; border: 0; border-bottom: 2px solid transparent; background: var(--surface); font-size: 20px; font-weight: 650; text-align: left; cursor: pointer; }
.n button:focus-visible { outline-offset: -3px; }
.n span { transform-origin: 0 50%; transition: transform 380ms cubic-bezier(.6, 0, .1, 1); }
.n i { order: -1; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--sunken); font-style: normal; line-height: 1; transition: rotate 380ms cubic-bezier(.6, 0, .1, 1); }
.n p { margin: 0; padding: 14px 0 14px 44px; visibility: hidden; opacity: 0; transition: opacity 160ms; }
.n[data-ouvert] section { opacity: 0; visibility: hidden; }
.n[data-ouvert] section[data-la] { --y: 0px; opacity: 1; visibility: visible; }
.n [data-la] button { border-color: var(--ink); }
.n [data-la] span { transform: scale(1.15); }
.n [data-la] i { rotate: 90deg; }
.n [data-la] p { visibility: visible; opacity: 1; transition-delay: 260ms; }${calme('.n')}`,
          js(root) {
            const n = root.querySelector('.n');
            n.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const on = b.parentNode.toggleAttribute('data-la');
              n.toggleAttribute('data-ouvert', on);
              b.setAttribute('aria-expanded', on);
            });
          },
        },
      ],
    },
    {
      id: 'ligne-action', name: 'Ligne avec action', size: 'm',
      spec: 'Un nom, un détail, un bouton à droite (« Retirer »). Le bouton se rétracte à 97 % à l’appui.',
      trigger: 'utilise l’action de chaque ligne',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un bouton au contour sur chaque ligne.',
          html: stock((n, q) => `<span>${n}<small>${q}</small></span><button data-x aria-label="Retirer ${n}">Retirer</button>`, 0),
          css: `${S}
.a li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--line); }
.a button { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; transition: transform 140ms var(--ease); }
.a button:hover { background: var(--sunken); }
.a button:active { transform: scale(.97); }${calme('.a')}`,
          js: retire,
        },
        {
          id: 'tiroir', name: 'Tiroir', idea: 'Les actions sont rangées derrière la ligne : on la pousse, ou on touche « … ». La liste au repos est nette.',
          html: stock((n, q) => `<div class="o"><button data-r>Racheter</button><button data-x>Retirer</button></div><div class="s"><span>${n}<small>${q}</small></span><button class="p" aria-expanded="false" aria-label="Actions pour ${n}">…</button></div>`, 240),
          css: `${S}
.a li { position: relative; overflow: hidden; border-bottom: 1px solid var(--line); }
.o { position: absolute; inset: 0 0 0 auto; display: flex; visibility: hidden; transition: visibility 300ms; }
.o button { width: 88px; border: 0; background: var(--ink); color: var(--surface); font-weight: 600; }
.o [data-x] { background: var(--alert); color: var(--alert-ink); }
.o button:focus-visible { outline-color: currentColor; outline-offset: -5px; }
.s { position: relative; display: flex; align-items: center; justify-content: space-between; min-height: 60px; background: var(--surface); touch-action: pan-y; user-select: none; transform: translateX(var(--x, 0px)); transition: transform 300ms cubic-bezier(.2, 1.1, .3, 1); }
.p { width: 44px; border: 0; background: none; font-size: 22px; line-height: 1; }
[data-ouvert] .o { visibility: visible; }
[data-ouvert] .s { --x: -176px; }
[data-tient] .s { transition: none; }
[data-tient] .o { visibility: visible; }
.a [data-part] .s { --x: -100%; }
.a [data-part] { animation: ferme 140ms 120ms ease-in both; }
@keyframes ferme { from { max-height: 61px; } to { max-height: 0; border-color: transparent; } }${calme('.a')}`,
          js(root) {
            const l = root.querySelector('[data-liste]'), st = root.querySelector('[role=status]'), timers = [];
            const met = (li, on) => { [...l.children].forEach((x) => { const o = x === li && on; x.toggleAttribute('data-ouvert', o); x.querySelector('.p').setAttribute('aria-expanded', o); }); };
            let li = null, x0 = 0, dx = 0;
            l.addEventListener('pointerdown', (e) => { li = e.target.closest('button') ? null : e.target.closest('.s')?.parentNode; x0 = e.clientX; dx = 0; if (li) { li.setAttribute('data-tient', ''); try { l.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } } });
            l.addEventListener('pointermove', (e) => { if (!li) return; dx = e.clientX - x0; const base = li.hasAttribute('data-ouvert') ? -176 : 0; li.querySelector('.s').style.setProperty('--x', `${Math.min(0, Math.max(-200, base + dx))}px`); });
            const lache = () => { if (!li) return; const x = li, ouvert = x.hasAttribute('data-ouvert'); li = null; x.removeAttribute('data-tient'); x.querySelector('.s').style.removeProperty('--x'); if (Math.abs(dx) > 40) met(x, dx < 0); else if (ouvert) met(x, false); };
            l.addEventListener('pointerup', lache);
            l.addEventListener('pointercancel', () => { dx = 0; lache(); });
            l.addEventListener('click', (e) => {
              const b = e.target.closest('button'), x = b?.closest('li');
              if (!b || x.hasAttribute('data-part')) return;
              if (b.matches('.p')) { met(x, !x.hasAttribute('data-ouvert')); return; }
              const v = x.nextElementSibling || x.previousElementSibling;
              if (b.matches('[data-r]')) { met(x, false); st.textContent = `${x.dataset.nom} : ajouté aux achats`; x.querySelector('.p').focus({ preventScroll: true }); return; }
              x.setAttribute('data-part', '');
              st.textContent = `Retiré : ${x.dataset.nom}`;
              (v?.querySelector('.p') || l).focus({ preventScroll: true });
              timers.push(setTimeout(() => x.remove(), 270));
            });
            return () => timers.forEach(clearTimeout);
          },
        },
        {
          id: 'deuxtemps', name: 'En deux temps', idea: 'Une simple poubelle ; le premier appui l’élargit en question, le second répond. Pas de fenêtre, pas d’erreur.',
          html: stock((n, q) => `<span>${n}<small>${q}</small></span><button aria-label="Retirer ${n}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></i><i aria-hidden="true">Retirer ?</i></button>`),
          css: `${S}
.a li { display: flex; align-items: center; justify-content: space-between; padding: 8px 0; }
.a li + li { border-top: 1px solid var(--line); }
.a svg { width: 24px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.a button { position: relative; width: 48px; padding: 0; border: 0; border-radius: var(--r); background: var(--sunken); overflow: hidden; transition: width 260ms cubic-bezier(.3, 1.4, .5, 1), background-color 160ms, color 160ms; }
.a i { position: absolute; inset: 0; display: grid; place-items: center; font-style: normal; font-weight: 600; white-space: nowrap; transition: transform 220ms var(--ease); }
.a i + i { transform: translateY(100%); }
.a [data-sur] { width: 116px; background: var(--alert); color: var(--alert-ink); }
.a [data-sur] i { transform: translateY(-100%); }
.a [data-sur] i + i { transform: none; }${calme('.a')}`,
          js(root) {
            const l = root.querySelector('[data-liste]'), st = root.querySelector('[role=status]');
            let sur = null, timer;
            const non = () => { clearTimeout(timer); if (sur) { sur.removeAttribute('data-sur'); sur.setAttribute('aria-label', `Retirer ${sur.closest('li').dataset.nom}`); } sur = null; };
            l.addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const li = b.closest('li');
              if (b !== sur) { non(); sur = b; b.setAttribute('data-sur', ''); b.setAttribute('aria-label', `Vraiment retirer ${li.dataset.nom} ?`); st.textContent = `Appuie encore pour retirer : ${li.dataset.nom}`; timer = setTimeout(() => { non(); st.textContent = ''; }, 3500); return; }
              clearTimeout(timer); sur = null;
              const v = li.nextElementSibling || li.previousElementSibling;
              st.textContent = `Retiré : ${li.dataset.nom}`;
              li.remove();
              (v?.querySelector('button') || l).focus({ preventScroll: true });
            });
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'combien', name: 'Moins, plus', idea: 'On règle ce qu’il reste au lieu de tout retirer ; à zéro, la ligne passe en « fini ».',
          html: `<div class="a"><ul aria-label="Chez moi">${[['Œufs', 3], ['Poireaux', 2], ['Yaourts', 1]].map(([n, q]) => `<li data-nom="${n}"><span>${n}<small></small></span><div><button data-p="-1" aria-label="Un de moins : ${n}">−</button><b><i>${q}</i></b><button data-p="1" aria-label="Un de plus : ${n}">+</button></div></li>`).join('')}</ul><p role="status"></p></div>`,
          css: `${S}
.a li { display: flex; align-items: center; justify-content: space-between; min-height: 60px; border-bottom: 1px solid var(--line); }
.a div { display: flex; align-items: center; }
.a button { width: 44px; border: 1.5px solid var(--ink); border-radius: 50%; background: none; font-size: 20px; line-height: 1; }
.a button:active { transform: scale(.9); }
.a button:disabled { opacity: .4; cursor: not-allowed; }
.a b { width: 48px; height: 32px; overflow: hidden; text-align: center; font-size: 22px; line-height: 32px; font-variant-numeric: tabular-nums; }
.a i { display: block; font-style: normal; }
.a span { transition: color 200ms; }
.a [data-fini] span, .a [data-fini] b { color: var(--muted); }${calme('.a')}`,
          js(root) {
            const st = root.querySelector('[role=status]'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            root.querySelector('ul').addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const li = b.closest('li'), i = li.querySelector('i'), d = +b.dataset.p, n = Math.max(0, +i.textContent + d);
              i.textContent = n;
              li.toggleAttribute('data-fini', !n);
              li.querySelector('small').textContent = n ? '' : 'fini, à racheter';
              li.querySelector('[data-p="-1"]').disabled = !n;
              if (!n) li.querySelector('[data-p="1"]').focus({ preventScroll: true });
              st.textContent = `${li.dataset.nom} : ${n}`;
              if (!calm) i.animate([{ transform: `translateY(${d * 100}%)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, 1.3, .4, 1)' });
            });
          },
        },
        {
          id: 'maintien', name: 'Appui maintenu', idea: 'On garde le doigt jusqu’à ce que le bouton soit plein : sûr sans question, même avec les mains pleines.',
          html: stock((n, q) => `<span>${n}<small>${q}</small></span><button data-m aria-label="Maintenir pour retirer ${n}"><i>Maintenir</i></button>`),
          css: `${S}
.a li { display: flex; align-items: center; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--line); }
.a button { position: relative; padding: 0 16px; border: 1.5px solid var(--alert); border-radius: 22px; background: none; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
.a i { font-style: normal; font-weight: 600; color: var(--alert); }
.a button::before { content: "Maintenir" / ""; position: absolute; inset: 0; display: grid; place-items: center; background: var(--alert); color: var(--alert-ink); font-weight: 600; clip-path: inset(0 100% 0 0); transition: clip-path 220ms ease-out; }
.a [data-tient]::before { clip-path: inset(0); transition: clip-path 900ms linear; }
@media (prefers-reduced-motion: reduce) { .a [data-tient]::before { transition-timing-function: steps(4); } }`,
          js(root) {
            const l = root.querySelector('[data-liste]'), st = root.querySelector('[role=status]');
            let b = null, timer;
            const fin = () => { clearTimeout(timer); b?.removeAttribute('data-tient'); b = null; };
            const debut = (x) => {
              if (!x || b) return;
              b = x; b.setAttribute('data-tient', '');
              timer = setTimeout(() => {
                const li = b.closest('li'), v = li.nextElementSibling || li.previousElementSibling;
                st.textContent = `Retiré : ${li.dataset.nom}`;
                fin(); li.remove();
                (v?.querySelector('button') || l).focus({ preventScroll: true });
              }, 900);
            };
            l.addEventListener('pointerdown', (e) => debut(e.target.closest('[data-m]')));
            for (const t of ['pointerup', 'pointercancel', 'pointerout', 'keyup', 'focusout']) l.addEventListener(t, (e) => { if (t !== 'pointerout' || !b?.contains(e.relatedTarget)) fin(); });
            l.addEventListener('keydown', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; const x = e.target.closest('[data-m]'); if (!x) return; e.preventDefault(); if (!e.repeat) debut(x); });
            l.addEventListener('contextmenu', (e) => e.preventDefault());
            return () => clearTimeout(timer);
          },
        },
        {
          id: 'ensemble', name: 'Une barre pour toutes', idea: 'On désigne les lignes, puis une seule barre agit sur toutes : idéal pour ranger d’un coup.',
          html: `<div class="a"><ul aria-label="Chez moi">${STOCK.map(([n, q]) => `<li data-nom="${n}"><button aria-pressed="false"><span>${n}</span><small>${q}</small></button></li>`).join('')}</ul><div class="z"><b role="status"></b><button data-go>Retirer</button></div></div>`,
          css: `${S}
.a { position: relative; height: 232px; overflow: hidden; }
.a li + li { margin-top: 4px; }
.a li button { display: flex; gap: 12px; align-items: center; width: 100%; min-height: 52px; padding: 0 14px; border: 0; border-radius: var(--r); background: none; transition: background-color 140ms; }
.a li button::before { content: ""; width: 20px; height: 20px; border: 2px solid var(--muted); border-radius: 50%; transition: border 180ms cubic-bezier(.3, 1.6, .5, 1); }
.a li [aria-pressed=true]::before { border: 7px solid var(--accent); }
.a li small { margin-left: auto; }
.a li button:hover { background: var(--sunken); }
.a [aria-pressed=true], .a li [aria-pressed=true]:hover { background: ${m('accent', 22)}; font-weight: 600; }
.a li button:focus-visible { outline-offset: -3px; }
.z { position: absolute; inset: auto 0 0; display: flex; align-items: center; justify-content: space-between; padding: 6px 6px 6px 16px; border-radius: var(--r); background: var(--ink); color: var(--surface); transform: translateY(110%); visibility: hidden; transition: transform 300ms cubic-bezier(.3, 1.3, .5, 1), visibility 300ms; }
.z[data-la] { transform: none; visibility: visible; }
.z button { padding: 0 18px; border: 0; border-radius: var(--r); background: var(--surface); color: var(--ink); font-weight: 600; }${calme('.a')}`,
          js(root) {
            const u = root.querySelector('ul'), z = root.querySelector('.z'), b = z.querySelector('b');
            const maj = () => { const n = u.querySelectorAll('[aria-pressed=true]').length; z.toggleAttribute('data-la', n > 0); if (n) b.textContent = `${n} choisi${n > 1 ? 's' : ''}`; };
            u.addEventListener('click', (e) => { const x = e.target.closest('button'); if (x) { x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); maj(); } });
            z.querySelector('[data-go]').addEventListener('click', () => { u.querySelectorAll('[aria-pressed=true]').forEach((x) => x.closest('li').remove()); maj(); u.querySelector('button')?.focus({ preventScroll: true }); });
          },
        },
        {
          id: 'etat', name: 'Le bouton devient l’état', idea: 'Le bouton se vide et dit où en est la ligne ; on le touche encore pour revenir en arrière.',
          html: `<div class="a"><ul aria-label="Recettes">${[['Curry de pois chiches', '25 min'], ['Soupe de courge', '35 min'], ['Tarte aux tomates', '50 min']].map(([n, q]) => `<li><span>${n}<small>${q}</small></span><button aria-pressed="false" aria-label="${n} : ajouter à la semaine"><i>+</i><b>Ajouter</b></button></li>`).join('')}</ul></div>`,
          css: `${S}
.a li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 0; }
.a button { display: flex; align-items: center; justify-content: flex-end; gap: 8px; width: 132px; padding: 0 14px; border: 0; border-radius: 22px; background: linear-gradient(var(--accent), var(--accent)) no-repeat 100% 0 / 100% 100%; color: var(--accent-ink); font-weight: 600; transition: background-size 320ms var(--ease), color 200ms; }
.a i { font-style: normal; font-size: 20px; line-height: 1; transition: rotate 320ms cubic-bezier(.3, 1.6, .5, 1); }
.a b { flex: 1; font-weight: 600; text-align: left; white-space: nowrap; }
.a [aria-pressed=true] { background-size: 0 100%; color: var(--ink); }
.a [aria-pressed=true] i { rotate: 360deg; color: var(--ok); }${calme('.a')}`,
          js(root) {
            root.querySelector('ul').addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const on = b.getAttribute('aria-pressed') !== 'true';
              b.setAttribute('aria-pressed', on);
              b.querySelector('i').textContent = on ? '✓' : '+';
              b.querySelector('b').textContent = on ? 'Au menu' : 'Ajouter';
            });
          },
        },
        {
          id: 'repond', name: 'La ligne répond', idea: 'La ligne elle-même devient le message, avec « Annuler » à l’endroit exact où tu as appuyé.',
          html: stock((n, q) => `<div class="v"><span>${n}<small>${q}</small></span><button data-x>Retirer</button></div><div class="w"><span>${n} : retiré</span><button data-u>Annuler</button></div>`),
          css: `${S}
.a li { position: relative; height: 60px; overflow: hidden; border-bottom: 1px solid var(--line); transition: height 240ms cubic-bezier(.7, 0, .2, 1); }
.a li > div { display: flex; align-items: center; justify-content: space-between; height: 60px; transition: transform 300ms cubic-bezier(.6, 0, .1, 1), visibility 300ms; }
.a li button { min-width: 84px; padding: 0 6px; border: 0; background: none; font-weight: 600; text-decoration: underline 2px; text-underline-offset: 4px; }
.a li button:focus-visible { outline-offset: -4px; }
.w { position: relative; padding-left: 14px; background: var(--ink); color: var(--surface); visibility: hidden; }
.w::after { content: ""; position: absolute; left: 0; bottom: 0; width: 100%; height: 4px; background: var(--accent); transform-origin: 0 50%; }
.w button:focus-visible { outline-color: var(--surface); }
.a [data-part] > div { transform: translateY(-60px); }
.a [data-part] .v { visibility: hidden; }
.a [data-part] .w { visibility: visible; }
.a [data-part] .w::after { animation: vide 4s linear both; }
.a [data-ferme] { height: 0; border-color: transparent; }
@keyframes vide { to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .a li, .a li > div { transition: none; } .a [data-part] .w::after { animation-timing-function: steps(4); } }`,
          js(root) {
            const l = root.querySelector('[data-liste]'), st = root.querySelector('[role=status]'), t = new Map();
            l.addEventListener('click', (e) => {
              const b = e.target.closest('button'), li = b?.closest('li');
              if (!li || li.hasAttribute('data-ferme')) return;
              if (b.matches('[data-u]')) { clearTimeout(t.get(li)); li.removeAttribute('data-part'); li.querySelector('[data-x]').focus({ preventScroll: true }); st.textContent = `Remis : ${li.dataset.nom}`; return; }
              li.setAttribute('data-part', '');
              li.querySelector('[data-u]').focus({ preventScroll: true });
              st.textContent = '';
              t.set(li, setTimeout(() => {
                const v = li.nextElementSibling || li.previousElementSibling;
                if (li.contains(root.activeElement)) (v?.querySelector('button') || l).focus({ preventScroll: true });
                li.setAttribute('data-ferme', '');
                t.set(li, setTimeout(() => li.remove(), 250));
              }, 4000));
            });
            return () => t.forEach((x) => clearTimeout(x));
          },
        },
      ],
    },
    {
      id: 'tableau', name: 'Tableau', size: 'l',
      spec: 'En-têtes gris, chiffres alignés à droite. Sur téléphone, chaque ligne devient un bloc empilé.',
      trigger: 'tire le coin en bas à droite du tableau pour le rétrécir ; trie, ouvre ou choisis quand c’est possible',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un tableau simple, des blocs une fois étroit.',
          html: tableau(),
          css: `${T}
.t thead th { color: var(--muted); font-size: 14px; font-weight: 500; }
.t th, .t td { padding: 10px 8px; border-bottom: 1px solid var(--line); }
@container (max-width: 400px) {
  .t table, .t tbody, .t tr, .t tbody th, .t td { display: block; }
  .t thead { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
  .t tr { padding: 10px 0; border-bottom: 1px solid var(--line); }
  .t tbody th, .t td { padding: 3px 0; border: 0; }
  .t td { display: flex; justify-content: space-between; }
  .t td::before { content: attr(data-l); color: var(--muted); }
}`,
        },
        {
          id: 'tri', name: 'Qui se trie', idea: 'On touche un titre et les lignes se croisent jusqu’à leur nouvelle place : on suit la sienne des yeux.',
          html: tableau({ tete: (t, i) => `<button data-c="${i}">${t}<i aria-hidden="true"></i></button>` }),
          css: `${T}
.t th button { min-width: 44px; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; white-space: nowrap; }
.t i { display: inline-block; width: 9px; height: 7px; margin-left: 6px; background: var(--accent); clip-path: polygon(0 0, 100% 0, 50% 100%); opacity: 0; transition: rotate 260ms cubic-bezier(.3, 1.5, .5, 1), opacity 120ms; }
.t thead th { padding-right: 8px; }
.t thead th:nth-child(n+3) button { display: inline-flex; flex-direction: row-reverse; align-items: center; }
.t thead th:nth-child(n+3) i { margin: 0 6px 0 0; }
.t [aria-sort] i { opacity: 1; }
.t [aria-sort=ascending] i { rotate: 180deg; }
.t [aria-sort] button { text-decoration: underline 3px var(--accent); text-underline-offset: 7px; }
.t tbody th, .t td { padding: 12px 8px 12px 0; }
.t thead tr { border-bottom: 2px solid var(--ink); }
.t tbody tr { background: var(--surface); }
.t [data-tri="1"] td:nth-child(2), .t [data-tri="2"] td:nth-child(3), .t [data-tri="3"] td:nth-child(4) { font-weight: 700; }
@container (max-width: 400px) {
  .t table, .t thead, .t tbody, .t tbody th { display: block; }
  .t thead tr { display: flex; justify-content: space-between; }
  .t thead th { padding: 0; font-size: 14px; }
  .t tbody tr { display: flex; flex-wrap: wrap; gap: 0 14px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .t tbody th { flex: 1 0 100%; padding: 0; }
  .t td { padding: 0; }
  .t td:first-of-type { flex: 1; color: var(--muted); }
}`,
          js(root) {
            const body = root.querySelector('tbody'), th = [...root.querySelectorAll('thead th')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const val = (r, c) => { const t = r.children[c].textContent; return c > 1 ? parseFloat(t.replace(',', '.')) : t; };
            const trie = (c, bouge) => {
              const up = th[c].getAttribute('aria-sort') !== 'ascending', l = [...body.rows], y = l.map((r) => r.getBoundingClientRect().top);
              th.forEach((x) => x.removeAttribute('aria-sort'));
              th[c].setAttribute('aria-sort', up ? 'ascending' : 'descending');
              body.dataset.tri = c;
              const p = [...l].sort((a, d) => { const [v, w] = [val(a, c), val(d, c)]; return (typeof v === 'string' ? v.localeCompare(w, 'fr') : v - w) * (up ? 1 : -1); });
              body.append(...p);
              if (bouge && !calm) l.forEach((r, i) => { const d = y[i] - r.getBoundingClientRect().top; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 420, delay: p.indexOf(r) * 25, fill: 'backwards', easing: 'cubic-bezier(.5, 0, .1, 1)' }); });
            };
            root.querySelector('thead').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) trie(+b.dataset.c, true); });
            trie(2, false);
          },
        },
        {
          id: 'longueurs', name: 'Durées dessinées', idea: 'La durée est une barre derrière le nom : la plus rapide se voit sans comparer les chiffres.',
          html: `<div class="t"><ul>${TAB.map(([n, c, d, p], i) => `<li style="--v:${d * 2}%;--i:${i}"><b>${n}</b><span>${d} min</span><small>${c}</small><small>${p} €</small></li>`).join('')}</ul></div>`,
          css: `
.t { container-type: inline-size; width: 100%; min-width: 240px; max-width: 100%; overflow: auto; resize: horizontal; padding-bottom: 14px; }
.t ul { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.t li { position: relative; display: grid; grid-template-columns: 1fr auto; gap: 0 12px; padding: 9px 12px; font-variant-numeric: tabular-nums; }
.t li::before { content: ""; position: absolute; inset: 0 auto 0 0; width: var(--v); background: ${m('accent', 24)}; border-right: 3px solid var(--accent); animation: pousse 620ms calc(var(--i) * 90ms) cubic-bezier(.2, 1, .3, 1) both; }
.t li > * { position: relative; }
.t span { font-weight: 650; text-align: right; }
.t small { font-size: 14px; color: ${m('ink', 78)}; }
.t small:last-child { text-align: right; }
@keyframes pousse { from { width: 0; } }
@container (max-width: 400px) { .t li::before { border-right: 0; } }
@container (max-width: 255px) { .t li { grid-template-columns: 1fr; } .t span, .t small:last-child { text-align: left; } }${calme('.t')}`,
        },
        {
          id: 'gagnant', name: 'Le premier d’abord', idea: 'La meilleure idée en grand, les autres en petit dessous : un tableau qui donne déjà la réponse.',
          html: `<div class="t"><ol>${[TAB[3], TAB[0], TAB[1], TAB[2]].map(([n, c, d, p], i) => `<li style="--i:${i}"><b>${n}</b><small>${c}, ${p} €</small><strong>${d}<em> min</em></strong></li>`).join('')}</ol></div>`,
          css: `
.t { container-type: inline-size; width: 100%; min-width: 240px; max-width: 100%; overflow: auto; resize: horizontal; padding-bottom: 14px; }
.t ol { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 14px; margin: 0; padding: 0; list-style: none; font-variant-numeric: tabular-nums; }
.t li { display: flex; flex-direction: column; padding-top: 8px; border-top: 1.5px solid var(--ink); font-size: 15px; line-height: 1.3; animation: tombe 380ms calc(200ms + var(--i) * 70ms) cubic-bezier(.3, 1.3, .5, 1) both; }
.t small { font-size: 14px; color: var(--muted); }
.t strong { margin-top: auto; padding-top: 6px; font-size: 20px; }
.t em { font-size: 14px; font-style: normal; font-weight: 500; }
.t li:first-child { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr auto; padding: 16px; border: 0; background: var(--accent); color: var(--accent-ink); animation-delay: 0s; }
.t li:first-child b { font-size: 24px; line-height: 1.1; }
.t li:first-child small { grid-row: 2; color: inherit; font-size: 15px; }
.t li:first-child strong { grid-area: 1 / 2 / 3 / 3; margin: 0; padding: 0; font-size: 52px; line-height: 1; letter-spacing: -.04em; }
.t li:first-child em { letter-spacing: 0; }
@keyframes tombe { from { opacity: 0; transform: translateY(-14px); } }
@container (max-width: 400px) { .t ol { grid-template-columns: 1fr; gap: 10px; } .t li:not(:first-child) { display: grid; grid-template-columns: 1fr auto; } .t li:not(:first-child) strong { grid-area: 1 / 2 / 3 / 3; align-self: center; margin: 0; padding: 0; } }${calme('.t')}`,
        },
        {
          id: 'fixe', name: 'Nom qui reste', idea: 'Étroit, il ne se casse pas en blocs : le nom reste en place et les colonnes défilent d’un cran à la fois.',
          html: `<div class="t"><div class="v" tabindex="0" role="region" aria-label="Recettes, à faire défiler"><table><thead><tr><th scope="col">Recette</th>${['Durée', 'Prix', 'Personnes', 'Catégorie', 'Dernière fois'].map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody>${TAB.map(([n, c, d, p], i) => `<tr><th scope="row">${n}</th><td>${d} min</td><td>${p} €</td><td>${[4, 6, 4, 2][i]}</td><td>${c}</td><td>${['lundi', '12 nov.', 'en août', 'hier'][i]}</td></tr>`).join('')}</tbody></table></div></div>`,
          css: `
.t { width: 100%; min-width: 240px; max-width: 100%; overflow: hidden; resize: horizontal; padding-bottom: 14px; }
.v { overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: 136px; border: 1.5px solid var(--ink); border-radius: var(--r); }
.v:focus-visible { outline-offset: -3px; }
.t table { border-collapse: separate; border-spacing: 0; font-size: 15px; }
.t th { position: sticky; left: 0; z-index: 1; width: 136px; min-width: 136px; padding: 10px 12px; background: var(--surface); border-right: 1.5px solid var(--ink); text-align: left; font-weight: 600; line-height: 1.25; }
.t td { min-width: 104px; padding: 10px 12px; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; scroll-snap-align: start; }
.t thead th, .t thead td { background: var(--ink); color: var(--surface); font-weight: 600; }
.t tbody tr:nth-child(even) :is(th, td) { background: var(--sunken); }`,
        },
        {
          id: 'fiches', name: 'Fiches à feuilleter', idea: 'Large, une grille de fiches ; étroit, une pile qu’on feuillette du pouce, une recette à la fois.',
          html: `<div class="t"><ul tabindex="0" aria-label="Recettes, à feuilleter">${TAB.map(([n, c, d, p], i) => `<li><i>${rond(['curry', 'soupe', 'tarte', 'poisson'][i])}</i><b>${n}</b><small>${c}</small><span>${d} min</span><span>${p} €</span></li>`).join('')}</ul></div>`,
          css: `
.t { container-type: inline-size; width: 100%; min-width: 240px; max-width: 100%; overflow: hidden; resize: horizontal; padding-bottom: 14px; }
.t ul { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 0; padding: 0; list-style: none; }
.t li { display: grid; grid-template-columns: 1fr 1fr 58px; gap: 2px 10px; padding: 12px; border-radius: calc(var(--r) + 2px); background: var(--sunken); font-size: 15px; font-variant-numeric: tabular-nums; }
.t i { grid-area: 1 / 3 / 4 / 4; width: 58px; height: 58px; transition: rotate 700ms cubic-bezier(.2, 1, .3, 1); }
.t li:hover i { rotate: 90deg; }
.t b { grid-column: 1 / 3; line-height: 1.2; }
.t small { grid-column: 1 / 3; font-size: 14px; color: var(--muted); }
.t span { font-weight: 600; white-space: nowrap; }
@container (max-width: 400px) {
  .t ul { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; }
  .t li { flex: 0 0 82%; grid-template-columns: 1fr 1fr; padding: 16px; scroll-snap-align: center; }
  .t i { grid-area: 1 / 1 / 2 / 3; justify-self: center; width: 120px; height: 120px; margin-bottom: 8px; }
  .t b { font-size: 20px; }
}${calme('.t')}`,
        },
        {
          id: 'ouvrir', name: 'Lignes qui s’ouvrent', idea: 'Le nom et la durée suffisent pour choisir ; le reste s’ouvre sous la ligne. Pareil sur tous les écrans.',
          html: `<div class="t">${TAB.map(([n, c, d, p]) => `<section><button aria-expanded="false"><b>${n}</b><span>${d} min</span></button><div class="p"><dl><div><dt>Catégorie</dt><dd>${c}</dd></div><div><dt>Prix</dt><dd>${p} €</dd></div><div><dt>Pour</dt><dd>4 personnes</dd></div></dl></div></section>`).join('')}</div>`,
          css: `
.t { width: 100%; min-width: 240px; max-width: 100%; overflow: hidden; resize: horizontal; padding-bottom: 14px; }
.t section { border-bottom: 1.5px solid var(--line); transition: border-color 200ms; }
.t section:has([aria-expanded=true]) { border-color: var(--ink); }
.t button { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 48px; padding: 0 2px; border: 0; background: none; text-align: left; cursor: pointer; font-variant-numeric: tabular-nums; }
.t button:focus-visible { outline-offset: -3px; }
.t b { font-weight: 600; }
.t span { flex: none; transition: scale 260ms cubic-bezier(.3, 1.5, .5, 1); transform-origin: 100% 50%; }
.t [aria-expanded=true] span { scale: 1.4; font-weight: 700; }
.p { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 260ms var(--ease), visibility 260ms; }
.t [aria-expanded=true] + .p { grid-template-rows: 1fr; visibility: visible; }
.t dl { display: flex; flex-wrap: wrap; gap: 0 28px; min-height: 0; margin: 0; overflow: hidden; }
.t dl div { padding: 2px 0 14px; }
.t dt { font-size: 14px; color: var(--muted); }
.t dd { margin: 0; }${calme('.t')}`,
          js: ouvre,
        },
        {
          id: 'comparer', name: 'Face à face', idea: 'Les recettes côte à côte, un cadre glisse sur celle qu’on préfère ; étroit, il n’en montre qu’une.',
          html: `<div class="t"><div class="g" style="--c:0"><i aria-hidden="true"></i><span></span>${['Curry', 'Soupe', 'Tarte'].map((x, i) => `<button aria-pressed="${!i}" data-c="${i}">${x}</button>`).join('')}${[['Durée', '25 min', '35 min', '50 min'], ['Prix', '6,20 €', '4,10 €', '7,80 €'], ['À acheter', '2', '0', '4'], ['Se garde', '3 jours', '4 jours', '1 jour']].map(([k, ...v]) => `<b>${k}</b>${v.map((x, i) => `<span data-c="${i}"${i ? '' : ' data-on'}>${x}</span>`).join('')}`).join('')}</div></div>`,
          css: `
.t { container-type: inline-size; width: 100%; min-width: 240px; max-width: 100%; overflow: auto; resize: horizontal; padding: 2px 2px 14px; }
.g { --l: 92px; position: relative; display: grid; grid-template-columns: var(--l) repeat(3, 1fr); align-items: center; font-variant-numeric: tabular-nums; }
.g > * { min-height: 42px; display: grid; align-items: center; }
.g b { font-size: 14px; font-weight: 500; color: var(--muted); }
.g button { justify-content: center; min-height: 48px; border: 0; background: none; font-weight: 650; cursor: pointer; }
.g span { justify-content: center; transition: color 200ms; color: var(--muted); }
.g [data-on] { color: var(--ink); font-weight: 650; }
.g i { position: absolute; min-height: 0; top: 0; bottom: 0; left: var(--l); width: calc((100% - var(--l)) / 3); border: 2.5px solid var(--accent); border-radius: var(--r); transform: translateX(calc(var(--c) * 100%)); transition: transform 340ms cubic-bezier(.3, 1.3, .4, 1); pointer-events: none; }
@container (max-width: 360px) {
  .g { grid-template-columns: repeat(6, 1fr); }
  .g > span:not([data-c]), .g span[data-c]:not([data-on]) { display: none; }
  .g button { grid-column: span 2; }
  .g b { grid-column: span 3; }
  .g span { grid-column: span 3; justify-content: end; font-size: 20px; }
  .g i { left: 0; bottom: auto; height: 48px; width: calc(100% / 3); }
}${calme('.t')}`,
          js(root) {
            const g = root.querySelector('.g');
            g.addEventListener('click', (e) => {
              const c = e.target.closest('[data-c]')?.dataset.c;
              if (!c) return;
              g.style.setProperty('--c', c);
              g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === c));
              g.querySelectorAll('span[data-c]').forEach((x) => x.toggleAttribute('data-on', x.dataset.c === c));
            });
          },
        },
      ],
    },
    {
      id: 'reperes', name: 'Repères chiffrés', size: 'm',
      spec: 'Préparation, repos, cuisson, prix : un petit libellé au-dessus d’une grande valeur. Aucun mouvement.',
      trigger: 'Rejouer, ou les boutons quand il y en a',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Quatre valeurs sur une rangée.',
          html: `<dl class="r">${REP.map(([k, v, u]) => `<div><dt>${k}</dt><dd>${v} ${u}</dd></div>`).join('')}</dl>`,
          css: `
.r { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 14px 20px; width: 100%; margin: 0; }
.r dt { font-size: 14px; color: var(--muted); }
.r dd { margin: 0; font-size: 24px; font-weight: 650; font-variant-numeric: tabular-nums; }`,
        },
        {
          id: 'frise', name: 'Frise', idea: 'Le temps est une seule bande à l’échelle : on voit que les trois quarts se passent sans toi.',
          html: `<div class="r"><p><b>1 h 25</b><span>8,40 €</span></p><ol><li style="--v:20"><i></i>Préparation<b>20 min</b></li><li style="--v:30"><i></i>Repos<b>30 min</b></li><li style="--v:35"><i></i>Cuisson<b>35 min</b></li></ol></div>`,
          css: `
.r { width: 100%; font-variant-numeric: tabular-nums; }
.r p { display: flex; align-items: baseline; justify-content: space-between; margin: 0 0 10px; font-size: 18px; }
.r p b { font-size: 34px; line-height: 1; letter-spacing: -.02em; }
.r ol { display: flex; gap: 3px; margin: 0; padding: 0; list-style: none; }
.r li { flex: var(--v) 1 0; min-width: 78px; font-size: 14px; }
.r li b { display: block; }
.r i { display: block; height: 26px; margin-bottom: 6px; background: var(--accent); transform-origin: 0 50%; animation: file 300ms linear both; }
.r li:nth-child(2) i { background: repeating-linear-gradient(135deg, var(--muted) 0 2px, transparent 2px 7px); animation-delay: 300ms; }
.r li:nth-child(3) i { background: var(--ink); animation: file 420ms 600ms cubic-bezier(.2, .8, .3, 1) both; }
@keyframes file { from { transform: scaleX(0); } }${calme('.r')}`,
        },
        {
          id: 'cadrans', name: 'Cadrans', idea: 'Chaque durée est un quartier d’horloge : on lit le temps comme au mur de la cuisine.',
          html: `<div class="r">${[['Préparation', 20], ['Repos', 30], ['Cuisson', 35]].map(([k, v], i) => `<div style="--i:${i}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><circle class="v" cx="32" cy="32" r="13" pathLength="60" style="--v:${v}"/><path d="M32 2v5M62 32h-5M32 62v-5M2 32h5"/></svg><b>${v} min</b><span>${k}</span></div>`).join('')}<p>8,40 € pour quatre</p></div>`,
          css: `
.r { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; width: 100%; max-width: 400px; text-align: center; font-variant-numeric: tabular-nums; }
.r svg { display: block; width: 72px; margin: 0 auto 6px; fill: none; stroke: var(--ink); stroke-width: 2; }
.r .v { stroke: var(--accent); stroke-width: 26; stroke-dasharray: var(--v) 60; transform: rotate(-90deg); transform-origin: 50% 50%; animation: tourne 700ms calc(var(--i) * 160ms) cubic-bezier(.4, 0, .2, 1) both; }
.r b { display: block; font-size: 18px; }
.r span { font-size: 14px; color: var(--muted); }
.r p { grid-column: 1 / -1; margin: 4px 0 0; padding-top: 10px; border-top: 1px solid var(--line); }
@keyframes tourne { from { stroke-dasharray: 0 60; } }${calme('.r')}`,
        },
        {
          id: 'vraitemps', name: 'Ton temps à toi', idea: 'Il sépare le temps où tu travailles du temps où ça se fait seul : la vraie question du soir.',
          html: `<p class="r"><b>20 min</b> avec toi,<br><span>puis 65 min sans toi.</span><small>30 de repos, 35 de cuisson. Environ 8,40 €.</small></p>`,
          css: `
.r { width: 100%; margin: 0; font-size: 28px; line-height: 1.2; font-weight: 600; letter-spacing: -.015em; }
.r b { display: inline-block; padding: 0 8px; margin-left: -8px; background: var(--accent); color: var(--accent-ink); animation: serre 420ms cubic-bezier(.3, 1.4, .5, 1) both; transform-origin: 0 50%; }
.r span { color: var(--muted); animation: apres 500ms 380ms var(--ease) both; display: inline-block; }
.r small { display: block; margin-top: 12px; font-size: 15px; font-weight: 400; letter-spacing: 0; }
@keyframes serre { from { transform: scaleX(0); } }
@keyframes apres { from { opacity: 0; transform: translateX(-24px); } }${calme('.r')}`,
        },
        {
          id: 'rouleaux', name: 'Compteur à rouleaux', idea: 'Les chiffres tournent et s’arrêtent un à un, comme un minuteur mécanique : le nombre se remarque.',
          html: `<dl class="r">${REP.map(([k, v, u]) => `<div><dt>${k}</dt><dd aria-label="${v} ${u}"><span aria-hidden="true">${[...v].map((c, i) => (c === ',' ? '<em>,</em>' : `<b><i style="--d:${c};--i:${i}">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].join('<br>')}</i></b>`)).join('')}</span><small aria-hidden="true">${u}</small></dd></div>`).join('')}</dl>`,
          css: `
.r { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 14px; width: 100%; max-width: 340px; margin: 0; }
.r dt { margin-bottom: 4px; font-size: 14px; }
.r dd { display: flex; align-items: end; gap: 6px; margin: 0; }
.r span { display: flex; gap: 2px; font-size: 28px; font-weight: 700; line-height: 42px; font-variant-numeric: tabular-nums; }
.r b { width: 27px; height: 42px; overflow: hidden; border-radius: 3px; background: var(--ink); color: var(--surface); text-align: center; }
.r i { display: block; font-style: normal; transform: translateY(calc(var(--d) * -42px)); animation: roule calc(600ms + var(--i) * 260ms) cubic-bezier(.2, .9, .3, 1.04) both; }
.r em { font-style: normal; }
.r small { font-size: 15px; }
@keyframes roule { from { transform: translateY(-378px); } }${calme('.r')}`,
        },
        {
          id: 'heure', name: 'À table à…', idea: 'Au lieu de durées, des heures : on règle quand on commence et tout se recale.',
          html: `<div class="r"><div class="h"><button data-d="-15" aria-label="Commencer 15 minutes plus tôt">−</button><p>Si je commence à <b>19:00</b></p><button data-d="15" aria-label="Commencer 15 minutes plus tard">+</button></div><ol><li><b data-m="20"></b> au repos</li><li><b data-m="50"></b> au four</li><li><b data-m="85"></b> à table</li></ol><small>8,40 € pour quatre</small></div>`,
          css: `
.r { width: 100%; max-width: 420px; font-variant-numeric: tabular-nums; }
.h { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.h p { margin: 0; text-align: center; }
.r button { width: 44px; height: 44px; border: 1.5px solid var(--ink); border-radius: 50%; background: none; font-size: 20px; line-height: 1; cursor: pointer; }
.r button:active { transform: scale(.9); }
.r ol { display: flex; justify-content: space-between; margin: 14px 0 10px; padding: 12px 0 0; list-style: none; border-top: 2px solid var(--ink); }
.r li { position: relative; font-size: 15px; }
.r li::before { content: ""; position: absolute; left: 0; top: -19px; width: 12px; height: 12px; border-radius: 50%; background: var(--ink); }
.r li b { display: block; font-size: 22px; }
.r li:last-child { color: ${A}; font-weight: 600; }
.r li:last-child::before { background: var(--accent); }
.r li:last-child b { font-size: 32px; line-height: 1; }
.r small { font-size: 14px; color: var(--muted); }`,
          js(root) {
            const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, h = (t) => `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`;
            let t = 19 * 60;
            const maj = (d) => {
              root.querySelector('.h b').textContent = h(t);
              root.querySelectorAll('[data-m]').forEach((b, i) => {
                b.textContent = h(t + +b.dataset.m);
                if (d && !calm) b.animate([{ transform: `translateX(${d > 0 ? -14 : 14}px)` }, { transform: 'none' }], { duration: 260, delay: i * 50, fill: 'backwards', easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
              });
            };
            root.querySelector('.h').addEventListener('click', (e) => { const d = +e.target.closest('button')?.dataset.d; if (d) { t = Math.max(6 * 60, Math.min(22 * 60, t + d)); maj(d); } });
            maj(0);
          },
        },
        {
          id: 'colonnes', name: 'Colonnes', idea: 'La hauteur dit la durée, le prix a sa propre place : la plus longue étape saute aux yeux.',
          html: `<div class="r">${[['Préparation', 20], ['Repos', 30], ['Cuisson', 35]].map(([k, v], i) => `<div style="--v:${v};--i:${i}"><b>${v}</b><i></i><span>${k}</span></div>`).join('')}<p><b>8,40 €</b>pour quatre</p></div>`,
          css: `
.r { display: grid; grid-template-columns: repeat(3, minmax(0, 88px)) 1fr; gap: 8px; align-items: end; width: 100%; font-variant-numeric: tabular-nums; }
.r div { display: flex; flex-direction: column; font-size: 14px; }
.r div b { font-size: 20px; line-height: 1.2; animation: porte 520ms calc(var(--i) * 80ms) cubic-bezier(.3, 1.45, .5, 1) both; }
.r i { height: calc(var(--v) * 3px); background: var(--accent); transform-origin: 50% 100%; animation: leve 520ms calc(var(--i) * 80ms) cubic-bezier(.3, 1.45, .5, 1) both; }
.r div:nth-child(2) i { background: ${m('accent', 35)}; }
.r span { padding-top: 6px; border-top: 2px solid var(--ink); }
.r p { margin: 0; text-align: right; font-size: 14px; line-height: 1.25; color: var(--muted); }
.r p b { display: block; font-size: 19px; white-space: nowrap; color: var(--ink); }
@keyframes leve { from { transform: scaleY(0); } }
@keyframes porte { from { transform: translateY(calc(var(--v) * 3px)); } }${calme('.r')}`,
        },
        {
          id: 'unseul', name: 'Un seul en grand', idea: 'Un chiffre énorme, lisible du plan de travail ; on touche un mot pour changer de valeur.',
          html: `<div class="r"><p aria-live="polite"><span><b>20</b> min</span></p><div>${REP.map(([k, v, u], i) => `<button aria-pressed="${!i}" data-v="${v}" data-u="${u}">${k}</button>`).join('')}</div></div>`,
          css: `
.r { width: 100%; }
.r p { height: 96px; margin: 0; overflow: hidden; font-size: 24px; font-weight: 600; }
.r span { display: block; }
.r b { font-size: 96px; line-height: 96px; font-weight: 750; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
.r div { display: flex; flex-wrap: wrap; gap: 0 18px; }
.r button { min-height: 44px; min-width: 44px; padding: 0; border: 0; background: none; text-align: left; font-size: 15px; color: var(--muted); cursor: pointer; }
.r button:hover { color: var(--ink); }
.r [aria-pressed=true] { color: var(--ink); font-weight: 650; text-decoration: underline 3px var(--accent); text-underline-offset: 7px; }`,
          js(root) {
            const t = root.querySelector('span'), l = [...root.querySelectorAll('button')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let la = 0;
            l.forEach((b, i) => b.addEventListener('click', () => {
              if (i === la) return;
              const bas = i > la;
              la = i;
              l.forEach((x) => x.setAttribute('aria-pressed', x === b));
              t.querySelector('b').textContent = b.dataset.v;
              t.lastChild.textContent = ` ${b.dataset.u}`;
              if (!calm) t.animate([{ transform: `translateY(${bas ? 100 : -100}%)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2, 1.1, .3, 1)' });
            }));
          },
        },
      ],
    },
    {
      id: 'terme-valeur', name: 'Liste terme et valeur', size: 'm',
      spec: 'Le terme en gris à gauche, la valeur à droite, un filet entre les lignes. Aucun mouvement.',
      trigger: 'Rejouer, ou touche les valeurs',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Deux colonnes et des filets.',
          html: `<dl class="v">${INFOS.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
          css: `
.v { width: 100%; max-width: 420px; margin: 0; }
.v div { display: flex; justify-content: space-between; padding: 9px 0; border-bottom: 1px solid var(--line); }
.v dt { color: var(--muted); }
.v dd { margin: 0; }`,
        },
        {
          id: 'axe', name: 'Sur un axe', idea: 'Valeurs et termes se rejoignent de part et d’autre d’un axe : plus de vide à traverser des yeux.',
          html: `<dl class="v">${[['personnes', '4'], ['jours au frais', '3'], ['de difficulté', 'peu'], ['saison', 'automne'], ['source', 'Mamie']].map(([k, v], i) => `<div style="--i:${i}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
          css: `
.v { position: relative; width: 100%; max-width: 380px; margin: 0; }
.v::before { content: ""; position: absolute; left: 50%; top: 4px; bottom: 4px; width: 2px; background: var(--accent); transform-origin: 50% 0; animation: axe 520ms var(--ease) both; }
.v div { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: baseline; padding: 4px 0; }
.v dt { order: 2; color: var(--muted); animation: d 320ms calc(120ms + var(--i) * 60ms) var(--ease) both; }
.v dd { margin: 0; text-align: right; font-size: 21px; font-weight: 700; animation: g 320ms calc(120ms + var(--i) * 60ms) var(--ease) both; }
@keyframes axe { from { transform: scaleY(0); } }
@keyframes g { from { transform: translateX(13px); opacity: 0; } }
@keyframes d { from { transform: translateX(-13px); opacity: 0; } }${calme('.v')}`,
        },
        {
          id: 'carreaux', name: 'Carreaux', idea: 'Un damier de carreaux de cuisine : chaque information a sa case, on y revient sans relire.',
          html: `<dl class="v">${[...INFOS, ['Four', '190°']].map(([k, v], i) => `<div style="--i:${(i % 3) + Math.floor(i / 3)}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
          css: `
.v { display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; max-width: 420px; margin: 0; border: 1.5px solid var(--ink); perspective: 700px; }
.v div { display: flex; flex-direction: column; justify-content: space-between; min-height: 88px; padding: 9px 10px; animation: pose 420ms calc(var(--i) * 80ms) cubic-bezier(.3, 1.2, .5, 1) both; }
.v div:nth-child(odd) { background: ${m('accent', 20)}; }
.v dt { font-size: 14px; }
.v dd { margin: 0; font-size: 19px; font-weight: 700; }
@keyframes pose { from { transform: rotateX(-90deg); opacity: 0; } }${calme('.v')}`,
        },
        {
          id: 'surplace', name: 'À changer sur place', idea: 'On touche la valeur et on la corrige là : plus besoin d’ouvrir l’éditeur pour un détail.',
          html: `<div class="v">${INFOS.map(([k, v]) => `<div><span>${k}</span><button aria-label="Changer ${k.toLowerCase()} : ${v}" data-k="${k}">${v}</button></div>`).join('')}</div>`,
          css: `
.v { width: 100%; max-width: 420px; }
.v div { display: grid; grid-template-columns: 110px 1fr; align-items: center; min-height: 46px; }
.v span { color: var(--muted); }
.v button, .v input { width: 100%; height: 44px; padding: 0 10px; border: 0; border-bottom: 1.5px dashed var(--muted); border-radius: 0; background: none; font-weight: 600; text-align: left; }
.v button { cursor: text; }
.v button:hover { background: var(--sunken); }
.v input { border: 2px solid var(--accent); border-radius: var(--r); outline: 0; animation: ouvre 160ms var(--ease); }
.v [data-ecrit] { animation: encre 1.4s ease-out; }
@keyframes ouvre { from { padding-left: 2px; border-color: transparent; } }
@keyframes encre { from { background: ${m('accent', 45)}; } }${calme('.v')}`,
          js(root) {
            root.querySelector('.v').addEventListener('click', (e) => {
              const b = e.target.closest('button');
              if (!b) return;
              const i = b.ownerDocument.createElement('input');
              i.value = b.textContent;
              i.setAttribute('aria-label', b.dataset.k);
              let fini = false;
              const ferme = (garde, focus) => {
                if (fini) return;
                fini = true;
                const v = i.value.trim(), neuf = garde && v && v !== b.textContent;
                if (neuf) { b.textContent = v; b.setAttribute('aria-label', `Changer ${b.dataset.k.toLowerCase()} : ${v}`); }
                b.toggleAttribute('data-ecrit', !!neuf);
                i.replaceWith(b);
                if (focus) b.focus({ preventScroll: true });
              };
              i.addEventListener('keydown', (k) => { if (k.key === 'Enter') ferme(true, true); if (k.key === 'Escape') ferme(false, true); });
              i.addEventListener('blur', () => ferme(true, false));
              b.replaceWith(i);
              i.focus({ preventScroll: true });
              i.select();
            });
          },
        },
        {
          id: 'signes', name: 'Dessins au trait', idea: 'Un petit dessin remplace le terme : on reconnaît avant de lire, même dans une autre langue.',
          html: `<dl class="v">${[['Personnes', '4', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-9 15-9 16 0'], ['Saison', 'automne', 'M12 21V10M12 13C4 13 4 5 5 3c8 0 8 6 7 10zM12 16c7 0 8-5 7-8-6 0-7 4-7 8z'], ['Se garde', '3 jours', 'M6 2h12v20H6zM6 10h12M9 5v2M9 13v4'], ['Four', '190°', 'M3 4h18v17H3zM3 9h18M7 6.500h2M12 6.500h2M7 13h10v5H7z']].map(([k, v, d], i) => `<div style="--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${d}"/></svg><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl>`,
          css: `
.v { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; width: 100%; max-width: 440px; margin: 0; text-align: center; }
.v svg { width: 40px; height: 40px; fill: none; stroke: ${A}; stroke-width: 1.6; stroke-linejoin: round; }
.v path { stroke-dasharray: 1; animation: trace 900ms calc(var(--i) * 140ms) ease-in-out both; }
.v dd { margin: 4px 0 0; font-weight: 650; }
.v dt { font-size: 13px; color: var(--muted); }
@keyframes trace { from { stroke-dashoffset: 1; } }${calme('.v')}`,
        },
        {
          id: 'bande', name: 'Une bande', idea: 'Tout tient sur une seule ligne qui défile sous le titre : la fiche commence plus haut.',
          html: `<dl class="v" tabindex="0" aria-label="Informations, à faire défiler">${[...INFOS, ['Four', '190°'], ['Note', '4 sur 5']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
          css: `
.v { display: flex; width: 100%; margin: 0; overflow-x: auto; scroll-snap-type: x proximity; border-block: 1.5px solid var(--ink); animation: file 700ms cubic-bezier(.1, .9, .2, 1) both; }
.v:focus-visible { outline-offset: -3px; }
.v div { flex: none; padding: 10px 18px; scroll-snap-align: start; }
.v div + div { border-left: 1px solid var(--line); }
.v dt { font-size: 14px; color: var(--muted); }
.v dd { margin: 0; font-weight: 650; white-space: nowrap; }
@keyframes file { from { text-indent: 90px; opacity: 0; } }${calme('.v')}`,
        },
        {
          id: 'encore', name: 'L’essentiel d’abord', idea: 'Deux valeurs en grand, le reste derrière « 3 de plus » : on n’affiche que ce qui sert ce soir.',
          html: `<div class="v"><dl class="g">${INFOS.slice(0, 2).map(([k, v]) => `<div><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl><button aria-expanded="false"><span>3 de plus</span></button><div class="p"><dl>${INFOS.slice(2).map(([k, v], i) => `<div style="--i:${i}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>`,
          css: `
.v { width: 100%; max-width: 420px; }
.v dl { margin: 0; }
.v dd { margin: 0; }
.v dt { color: var(--muted); font-size: 15px; }
.g { display: grid; grid-template-columns: 1fr 2fr; }
.g dd { font-size: 40px; line-height: 1; font-weight: 700; letter-spacing: -.03em; }
.v button { min-height: 44px; margin-top: 8px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline 2px; text-underline-offset: 4px; cursor: pointer; }
.v [aria-expanded=true] span { font-size: 0; }
.v [aria-expanded=true] span::after { content: "Réduire"; font-size: 16px; }
.p { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 280ms var(--ease), visibility 280ms; }
.p dl { min-height: 0; overflow: hidden; }
.p div { display: flex; gap: 10px; padding: 5px 0; opacity: 0; transform: translateX(-16px); transition: opacity 200ms calc(var(--i) * 50ms), transform 280ms calc(var(--i) * 50ms) var(--ease); }
.p dt { width: 90px; }
.v [aria-expanded=true] + .p { grid-template-rows: 1fr; visibility: visible; }
.v [aria-expanded=true] + .p div { opacity: 1; transform: none; }${calme('.v')}`,
          js: ouvre,
        },
        {
          id: 'echelles', name: 'Chacune son échelle', idea: 'Chaque valeur est placée sur sa mesure : « facile » ou « trois jours » veut enfin dire quelque chose.',
          html: `<dl class="v">${[['Difficulté', 'facile', 3, 0, 1], ['Saison', 'sept. à nov.', 12, 8, 3], ['Se garde', '3 jours', 7, 0, 3], ['Personnes', '4', 8, 0, 4]].map(([k, v, n, a, l], i) => `<div style="--i:${i}"><dt>${k}</dt><dd>${v}</dd><i aria-hidden="true">${Array.from({ length: n }, (_, j) => `<b${j >= a && j < a + l ? ` class="o" style="--j:${j - a}"` : ''}></b>`).join('')}</i></div>`).join('')}</dl>`,
          css: `
.v { display: grid; gap: 14px; width: 100%; max-width: 420px; margin: 0; }
.v div { display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; }
.v dt { color: var(--muted); }
.v dd { margin: 0; font-weight: 650; }
.v i { grid-column: 1 / -1; display: flex; gap: 3px; }
.v b { position: relative; flex: 1; height: 12px; background: var(--sunken); border: 1px solid var(--line); overflow: hidden; }
.v .o { border-color: var(--accent); }
.v .o::after { content: ""; position: absolute; inset: 0; background: var(--accent); animation: allume 140ms calc(150ms + var(--i) * 110ms + var(--j) * 90ms) steps(2) both; }
@keyframes allume { from { opacity: 0; } }${calme('.v')}`,
        },
      ],
    },
    {
      id: 'carte-recette', name: 'Carte de recette', size: 'm',
      spec: 'Image 4:3, titre, détails. Au survol, la carte monte de 2 px et son contour prend l’accent, en 140 ms.',
      trigger: 'survole ou touche la carte',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'L’image au-dessus, le texte dessous, une montée discrète.',
          html: `<article class="k"><div>${scene('tarte')}</div><h3><button>Tarte aux tomates</button></h3><p>50 min, 7,80 €</p></article>`,
          css: `
.k { position: relative; width: min(100%, 270px); border: 1.5px solid var(--line); border-radius: var(--r); overflow: hidden; background: var(--surface); transition: transform 140ms var(--ease), border-color 140ms; }
.k div { aspect-ratio: 4 / 3; }
.k h3 { margin: 12px 14px 2px; font-size: 18px; }
.k button { padding: 0; border: 0; background: none; text-align: left; font-weight: 650; cursor: pointer; }
.k button::after { content: ""; position: absolute; inset: 0; }
.k button:focus-visible { outline: 0; }
.k:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
.k p { margin: 0 14px 14px; font-size: 15px; color: var(--muted); }
.k:hover { transform: translateY(-2px); border-color: var(--accent); }${calme('.k')}`,
        },
        {
          id: 'deborde', name: 'Assiette qui dépasse', idea: 'Le plat sort du cadre et tourne quand on approche : l’assiette compte plus que la boîte.',
          html: `<article class="k"><div>${rond('curry')}</div><h3><button>Curry de pois chiches</button></h3><p>25 min</p></article>`,
          css: `
.k { position: relative; width: min(100%, 270px); margin-top: 60px; padding: 104px 18px 18px; border-radius: calc(var(--r) + 6px); background: var(--sunken); text-align: center; }
.k div { position: absolute; left: calc(50% - 78px); top: -60px; width: 156px; height: 156px; transition: transform 700ms cubic-bezier(.2, 1.2, .3, 1); }
.k h3 { margin: 0 0 2px; font-size: 20px; line-height: 1.15; }
.k button { padding: 0; border: 0; background: none; font-weight: 700; cursor: pointer; }
.k button::after { content: ""; position: absolute; inset: -60px 0 0; }
.k button:focus-visible { outline: 0; }
.k:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
.k p { margin: 0; color: var(--muted); }
.k:hover div, .k:has(:focus-visible) div { transform: rotate(120deg) scale(1.06); }
.k:active div { transform: rotate(140deg) scale(.96); }${calme('.k')}`,
        },
        {
          id: 'allongee', name: 'Allongée', idea: 'Une carte basse : six tiennent sur un écran de téléphone. L’image s’élargit sous le doigt.',
          html: `<div class="k">${[['soupe', 'Soupe de courge', '35 min, 4,10 €'], ['poisson', 'Cabillaud au citron', '20 min, 14,50 €']].map(([d, t, p]) => `<button><i>${scene(d)}</i><span><b>${t}</b><small>${p}</small></span></button>`).join('')}</div>`,
          css: `
.k { display: grid; gap: 10px; width: 100%; max-width: 420px; }
.k button { display: flex; align-items: stretch; height: 92px; padding: 0; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); text-align: left; overflow: hidden; cursor: pointer; }
.k i { flex: none; width: 92px; transition: width 320ms cubic-bezier(.3, 1.2, .4, 1); }
.k span { align-self: center; padding: 0 14px; }
.k b { display: block; font-size: 17px; line-height: 1.2; }
.k small { font-size: 14px; color: var(--muted); }
.k button:hover i, .k button:focus-visible i { width: 134px; }${calme('.k')}`,
        },
        {
          id: 'pleincadre', name: 'Plein cadre', idea: 'L’image prend tout ; une languette porte le nom et se lève sur les détails.',
          html: `<button class="k">${scene('poisson')}<span><b>Cabillaud au citron</b><small><i>20 min, pour deux. Il manque le poisson.</i></small></span></button>`,
          css: `
.k { position: relative; display: block; width: min(100%, 300px); height: 250px; padding: 0; border: 0; border-radius: var(--r); background: var(--sunken); overflow: hidden; text-align: left; cursor: pointer; }
.k > svg { transition: transform 500ms var(--ease); }
.k span { position: absolute; left: 0; bottom: 0; right: 26px; padding: 12px 14px; background: var(--ink); color: var(--surface); }
.k b { display: block; font-size: 19px; line-height: 1.2; }
.k small { display: grid; grid-template-rows: 0fr; font-size: 15px; transition: grid-template-rows 300ms cubic-bezier(.2, 1, .3, 1); }
.k i { min-height: 0; overflow: hidden; font-style: normal; }
.k:hover small, .k:focus-visible small { grid-template-rows: 1fr; }
.k:hover > svg, .k:focus-visible > svg { transform: translateY(-16px); }
@media (hover: none) { .k small { grid-template-rows: 1fr; } }${calme('.k')}`,
        },
        {
          id: 'bristol', name: 'Fiche bristol', idea: 'Une vraie fiche de cuisine : on la retourne pour lire les ingrédients sans quitter la liste.',
          html: `<button class="k" aria-pressed="false"><span class="r"><b>Tarte aux tomates</b><i>${rond('tarte')}</i><small>50 min, pour 4</small></span><span class="v" aria-hidden="true"><b>Il te faut</b><small>1 pâte brisée</small><small>6 tomates</small><small>2 cuillères de moutarde</small><small>basilic</small></span></button>`,
          css: `
.k { position: relative; display: block; width: min(100%, 300px); height: 196px; padding: 0; border: 0; background: none; text-align: left; cursor: pointer; perspective: 900px; }
.k > span { position: absolute; inset: 0; padding: 8px 16px; border: 1px solid var(--line); background: repeating-linear-gradient(var(--surface) 0 30px, ${m('accent', 35)} 30px 31px) 0 6px; backface-visibility: hidden; transition: transform 560ms cubic-bezier(.4, 1.2, .5, 1); line-height: 31px; }
.k b { display: block; font-size: 19px; line-height: 31px; }
.k small { display: block; font-size: 16px; line-height: 31px; }
.k i { position: absolute; right: 14px; bottom: 14px; width: 92px; height: 92px; }
.k .v { transform: rotateY(180deg); }
.k[aria-pressed=true] .r { transform: rotateY(-180deg); }
.k[aria-pressed=true] .v { transform: none; }${calme('.k')}`,
          js(root) {
            const k = root.querySelector('.k');
            k.addEventListener('click', () => {
              const on = k.getAttribute('aria-pressed') !== 'true';
              k.setAttribute('aria-pressed', on);
              root.querySelector('.r').setAttribute('aria-hidden', on);
              root.querySelector('.v').setAttribute('aria-hidden', !on);
            });
          },
        },
        {
          id: 'titre', name: 'Le titre d’abord', idea: 'Le nom en très grand, le plat glissé dans la ligne comme un mot ; il y saute sur place quand on approche. Parfait quand les photos manquent.',
          html: `<button class="k"><b>Pâtes <i>${rond('pates')}</i> aux tomates</b><small>15 min</small></button>`,
          css: `
.k { display: block; width: 100%; padding: 12px 0; border: 0; border-block: 2px solid var(--ink); background: none; text-align: left; cursor: pointer; }
.k b { display: block; font-size: 44px; line-height: 1.08; letter-spacing: -.03em; }
.k i { display: inline-block; width: 50px; height: 50px; margin: 0 2px; vertical-align: -11px; transition: width 260ms cubic-bezier(.3, 1.2, .4, 1); }
.k small { display: block; margin-top: 6px; font-size: 16px; color: var(--muted); }
.k:hover i, .k:focus-visible i { width: 66px; animation: saute 400ms ease-out; }
@keyframes saute { 0% { transform: none; } 12% { transform: scale(1.1, .86); } 45% { transform: translateY(-14px) scale(.96, 1.05); animation-timing-function: ease-in; } 72% { transform: translateY(2px) scale(1.12, .84); } 88% { transform: translateY(-2px); } 100% { transform: none; } }
.k:active b { letter-spacing: -.035em; }${calme('.k')}`,
        },
        {
          id: 'paquet', name: 'Paquet d’idées', idea: 'Trois idées en paquet : « Une autre » passe la première dessous. On choisit au lieu de parcourir.',
          html: `<div class="k"><ul>${[['tarte', 'Tarte aux tomates', '50 min'], ['curry', 'Curry de pois chiches', '25 min'], ['soupe', 'Soupe de courge', '35 min']].map(([d, t, p], i) => `<li style="--p:${i}"${i ? ' inert' : ''}><div>${scene(d)}</div><b>${t}</b><small>${p}</small></li>`).join('')}</ul><button>Une autre</button></div>`,
          css: `
.k { width: min(100%, 250px); }
.k ul { position: relative; height: 232px; margin: 0 0 12px; padding: 0; list-style: none; }
.k li { position: absolute; inset: 0 0 22px; z-index: calc(3 - var(--p)); padding: 8px 8px 12px; border: 1.5px solid var(--ink); background: var(--surface); transform: translateY(calc(var(--p) * 10px)) scale(calc(1 - var(--p) * .05)); transform-origin: 50% 100%; transition: transform 380ms cubic-bezier(.3, 1.2, .4, 1); }
.k li div { height: 136px; margin-bottom: 8px; }
.k b, .k small { display: block; padding: 0 4px; line-height: 1.3; }
.k small { font-size: 14px; color: var(--muted); }
.k button { width: 100%; min-height: 44px; border: 0; border-radius: var(--r); background: var(--ink); color: var(--surface); font-weight: 600; cursor: pointer; }`,
          js(root) {
            const u = root.querySelector('ul'), b = root.querySelector('button'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const range = () => [...u.children].forEach((x, i) => { x.style.setProperty('--p', i); x.inert = i > 0; });
            let a = null, fin = null;
            b.addEventListener('click', () => {
              // A quick second press: put the leaving card away now, then send the next one.
              if (a) { a.onfinish = null; a.cancel(); fin(); }
              const x = u.firstElementChild;
              fin = () => { a = null; u.append(x); range(); };
              if (calm) { fin(); return; }
              a = x.animate([{ transform: 'none' }, { transform: 'translate(70%, -10px) rotate(12deg)' }], { duration: 200, easing: 'cubic-bezier(.4, 0, .9, .6)' });
              a.onfinish = fin;
            });
            return () => a?.cancel();
          },
        },
        {
          id: 'eclatee', name: 'Vue éclatée', idea: 'On touche la tarte et ses couches se séparent, chacune avec son nom : la recette se comprend d’un regard.',
          html: `<button class="k" aria-expanded="false"><svg viewBox="0 0 300 220" aria-hidden="true">
<g class="c" style="--y:62px"><ellipse cx="112" cy="126" rx="88" ry="32" ${f('warn', 48)}/><ellipse cx="112" cy="118" rx="88" ry="32" ${f('warn', 66)}/><ellipse cx="112" cy="118" rx="76" ry="26" ${f('warn', 34)}/><text x="214" y="123">pâte</text></g>
<g class="c" style="--y:18px"><ellipse cx="112" cy="115" rx="74" ry="25" ${f('warn', 14)}/><ellipse cx="112" cy="115" rx="73" ry="24" ${s('warn', 1.5, 50)}/><text x="214" y="120">crème</text></g>
<g class="c" style="--y:-26px">${[[70, 110], [112, 98], [154, 110], [86, 126], [138, 126], [112, 113]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="19" ry="8" ${f('alert', 78)}/><ellipse cx="${x}" cy="${y}" rx="9" ry="3.500" ${f('alert', 45)}/>`).join('')}<text x="214" y="117">tomates</text></g>
<g class="c" style="--y:-68px">${feuille(92, 105, 10)}${feuille(128, 106, -30)}${feuille(110, 118, 40)}<text x="214" y="115">basilic</text></g></svg><b>Tarte aux tomates</b></button>`,
          css: `
.k { display: block; width: min(100%, 340px); padding: 0 0 10px; border: 0; background: none; cursor: pointer; }
.k svg { display: block; width: 100%; overflow: visible; }
.k .c { transition: transform 520ms cubic-bezier(.3, 1.35, .4, 1); }
.k text { fill: var(--ink); font-size: 17px; font-weight: 600; opacity: 0; transition: opacity 160ms; }
.k b { font-size: 20px; }
.k:hover .c { transform: translateY(calc(var(--y) * .18)); }
.k[aria-expanded=true] .c { transform: translateY(var(--y)); }
.k[aria-expanded=true] text { opacity: 1; transition-delay: 240ms; }${calme('.k')}`,
          js: ouvre,
        },
      ],
    },
    {
      id: 'couverture', name: 'Couverture de collection', size: 's',
      spec: 'Une image, le nom de la collection et le nombre de fiches.',
      trigger: 'survole ou touche la couverture',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Une image, un nom, un nombre.',
          html: `<button class="o"><i>${scene('soupe')}</i><b>Soupes d’hiver</b><small>12 recettes</small></button>`,
          css: `
.o { display: block; width: min(100%, 220px); padding: 0 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: none; text-align: left; overflow: hidden; cursor: pointer; transition: transform 140ms var(--ease), border-color 140ms; }
.o i { display: block; aspect-ratio: 4 / 3; margin-bottom: 10px; }
.o b, .o small { display: block; padding: 0 12px; }
.o small { font-size: 14px; color: var(--muted); }
.o:hover { transform: translateY(-2px); border-color: var(--accent); }${calme('.o')}`,
        },
        {
          id: 'livre', name: 'Livre', idea: 'Un livre de cuisine dont la couverture s’entrouvre sur le nombre de pages.',
          html: `<button class="o" aria-label="Soupes d’hiver, 12 recettes"><span class="p">12<small>recettes</small></span><span class="c"><b>Soupes d’hiver</b><i>${rond('soupe')}</i></span></button>`,
          css: `
.o { position: relative; width: 150px; height: 200px; padding: 0; border: 0; background: none; cursor: pointer; perspective: 800px; }
.o > span { position: absolute; inset: 0; border-radius: 2px 6px 6px 2px; }
.p { display: grid; align-content: center; justify-items: end; padding-right: 14px; border: 1.5px solid var(--ink); background: repeating-linear-gradient(90deg, var(--line) 0 1px, var(--surface) 1px 3px) no-repeat 100% 0 / 9px 100% var(--surface); font-size: 30px; font-weight: 700; line-height: 1; }
.p small { font-size: 13px; font-weight: 500; }
.c { display: flex; flex-direction: column; justify-content: space-between; padding: 14px 12px 14px 20px; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 72%, black) 9px, var(--accent) 0); color: var(--accent-ink); text-align: left; transform-origin: 0 50%; transition: transform 520ms cubic-bezier(.3, 1.1, .4, 1); }
.c b { font-size: 20px; line-height: 1.1; }
.c i { align-self: flex-end; width: 84px; height: 84px; }
.o:hover .c, .o:focus-visible .c { transform: rotateY(-66deg); }
@media (hover: none) { .o .c { transform: rotateY(-24deg); } }${calme('.o')}`,
        },
        {
          id: 'eventail', name: 'Éventail', idea: 'Trois fiches en pile qui s’ouvrent en éventail : on aperçoit ce qu’il y a dedans.',
          html: `<button class="o"><span><i>${scene('poisson')}</i><i>${scene('curry')}</i><i>${scene('soupe')}</i></span><b>Vite fait</b><small>12 recettes</small></button>`,
          css: `
.o { width: min(100%, 250px); padding: 14px 0 0; border: 0; background: none; cursor: pointer; }
.o span { position: relative; display: block; height: 142px; }
.o i { position: absolute; left: calc(50% - 56px); top: 0; width: 112px; height: 132px; border: 5px solid var(--surface); outline: 1.5px solid var(--ink); transform-origin: 50% 130%; transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1); }
.o i:nth-child(1) { transform: rotate(-3deg); }
.o i:nth-child(2) { transform: rotate(3deg); }
.o:hover i:nth-child(1), .o:focus-visible i:nth-child(1) { transform: rotate(-19deg); }
.o:hover i:nth-child(2), .o:focus-visible i:nth-child(2) { transform: rotate(19deg); }
.o b, .o small { display: block; }
.o small { font-size: 14px; color: var(--muted); }
@media (hover: none) { .o i:nth-child(1) { transform: rotate(-12deg); } .o i:nth-child(2) { transform: rotate(12deg); } }${calme('.o')}`,
        },
        {
          id: 'mosaique', name: 'Mosaïque', idea: 'Quatre cases, dont une pour le reste : le nombre devient une image parmi les autres.',
          html: `<button class="o"><span><i>${scene('pates')}</i><i>${scene('tarte')}</i><i>${scene('curry')}</i><em>+9</em></span><b>Pour la semaine</b></button>`,
          css: `
.o { width: min(100%, 200px); padding: 0; border: 0; background: none; text-align: left; cursor: pointer; }
.o span { display: grid; grid-template: 1fr 1fr / 1fr 1fr; gap: 0; height: 200px; margin-bottom: 8px; background: var(--ink); border: 0 solid var(--ink); overflow: hidden; border-radius: var(--r); transition: gap 260ms var(--ease), border-width 260ms var(--ease); }
.o i, .o em { min-width: 0; min-height: 0; overflow: hidden; }
.o em { display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); font-size: 30px; font-style: normal; font-weight: 700; transition: font-size 260ms cubic-bezier(.3, 1.6, .5, 1); }
.o b { font-size: 17px; }
.o:hover span, .o:focus-visible span { gap: 6px; border-width: 6px; }
.o:hover em, .o:focus-visible em { font-size: 40px; }${calme('.o')}`,
        },
        {
          id: 'etagere', name: 'Sur l’étagère', idea: 'Toutes les collections de dos, comme des livres ; celle qu’on vise tourne et montre sa couverture.',
          html: `<div class="o">${[['Soupes', '12', 'soupe'], ['Vite fait', '9', 'poisson'], ['Tartes', '7', 'tarte'], ['Épicé', '5', 'curry']].map(([t, n, d], i) => `<button aria-pressed="${!i}" aria-label="${t}, ${n} recettes"><b>${t}</b><i>${rond(d)}</i><small>${n}</small></button>`).join('')}</div>`,
          css: `
.o { display: flex; align-items: flex-end; gap: 3px; width: min(100%, 290px); border-bottom: 6px solid var(--ink); }
.o button { position: relative; flex: 0 0 46px; height: 176px; padding: 0; border: 0; border-radius: 3px 3px 0 0; background: var(--accent); color: var(--accent-ink); overflow: hidden; cursor: pointer; transition: flex-basis 380ms cubic-bezier(.3, 1.15, .4, 1); }
.o button:nth-child(2) { height: 160px; background: var(--ink); color: var(--surface); }
.o button:nth-child(3) { background: ${m('warn', 40)}; color: var(--ink); }
.o button:nth-child(4) { height: 168px; background: ${m('ok', 32)}; color: var(--ink); }
.o button:focus-visible { outline-color: currentColor; outline-offset: -5px; }
.o b { position: absolute; left: 11px; top: 14px; writing-mode: vertical-rl; font-size: 17px; line-height: 1.3; }
.o small { position: absolute; left: 11px; bottom: 10px; width: 24px; font-size: 15px; font-weight: 600; text-align: center; }
.o i { position: absolute; left: 48px; top: calc(50% - 41px); width: 82px; height: 82px; rotate: -60deg; transition: rotate 380ms cubic-bezier(.3, 1.15, .4, 1); }
.o [aria-pressed=true] { flex-basis: 138px; }
.o [aria-pressed=true] i { rotate: 0deg; }${calme('.o')}`,
          js(root) {
            const l = [...root.querySelectorAll('button')], va = (b) => l.forEach((x) => x.setAttribute('aria-pressed', x === b));
            l.forEach((b) => { b.addEventListener('click', () => va(b)); b.addEventListener('focus', () => va(b)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') va(b); }); });
          },
        },
        {
          id: 'boite', name: 'Boîte à fiches', idea: 'Une boîte dont les fiches se soulèvent quand on approche : ranger devient un geste concret.',
          html: `<button class="o"><i>Velouté</i><i>Minestrone</i><i>Soupe de courge</i><span><b>Soupes d’hiver</b><small>12 fiches</small></span></button>`,
          css: `
.o { position: relative; width: 210px; height: 196px; padding: 0; border: 0; background: none; text-align: left; overflow: hidden; cursor: pointer; }
.o i { position: absolute; left: calc(18px - var(--k) * 6px); right: calc(18px - var(--k) * 6px); top: calc(26px + var(--k) * 23px); height: 110px; padding: 3px 10px; border: 1.5px solid var(--ink); border-radius: 4px 4px 0 0; background: var(--surface); font-size: 13px; line-height: 1.3; font-style: normal; transition: transform 300ms cubic-bezier(.3, 1.6, .5, 1); }
.o i:nth-child(1) { --k: 0; transition-delay: 80ms; }
.o i:nth-child(2) { --k: 1; transition-delay: 40ms; }
.o i:nth-child(3) { --k: 2; }
.o span { position: absolute; inset: 98px 0 0; padding: 18px 16px; background: var(--accent); color: var(--accent-ink); border-radius: 0 0 var(--r) var(--r); }
.o b, .o small { display: block; }
.o b { font-size: 19px; line-height: 1.2; }
.o small { font-size: 14px; }
.o:hover i:nth-child(1), .o:focus-visible i:nth-child(1) { transform: translateY(-22px); }
.o:hover i:nth-child(2), .o:focus-visible i:nth-child(2) { transform: translateY(-16px); }
.o:hover i:nth-child(3), .o:focus-visible i:nth-child(3) { transform: translateY(-9px); }${calme('.o')}`,
        },
        {
          id: 'chiffre', name: 'Grand chiffre', idea: 'Aucune image à trouver : le nombre fait l’affiche, puis cède la place aux trois premiers titres.',
          html: `<button class="o"><b>Soupes d’hiver</b><span><strong aria-label="12 recettes">12</strong><small>Velouté de poireaux<br>Minestrone<br>Soupe de courge</small></span></button>`,
          css: `
.o { display: flex; flex-direction: column; justify-content: space-between; width: min(100%, 210px); height: 210px; padding: 14px; border: 0; background: ${m('warn', 30)}; text-align: left; overflow: hidden; cursor: pointer; }
.o b { font-size: 18px; }
.o span { position: relative; display: block; height: 124px; }
.o strong { position: absolute; left: -6px; bottom: -14px; font-size: 150px; line-height: 1; letter-spacing: -.07em; transform-origin: 0 100%; transition: transform 360ms cubic-bezier(.6, 0, .1, 1); }
.o small { position: absolute; left: 0; bottom: 0; font-size: 15px; line-height: 1.5; transform: translateY(130%); transition: transform 360ms cubic-bezier(.6, 0, .1, 1); }
.o:hover strong, .o:focus-visible strong { transform: translateY(-84px) scale(.3); }
.o:hover small, .o:focus-visible small { transform: none; }${calme('.o')}`,
        },
        {
          id: 'bocal', name: 'Bocal', idea: 'Un bocal qui se remplit : une fiche de plus, une boule de plus. La collection se voit grandir.',
          html: `<button class="o" aria-label="Mettre une recette de plus dans Goûters"><svg viewBox="0 0 140 170" aria-hidden="true"><g></g><path class="v" d="M30 24h80v10c14 6 18 14 18 26v88c0 12-6 18-18 18H30c-12 0-18-6-18-18V60c0-12 4-20 18-26z"/><path class="t" d="M26 8h88v16H26z"/></svg><b>Goûters</b><small role="status">7 recettes</small></button>`,
          css: `
.o { width: 170px; padding: 0; border: 0; background: none; cursor: pointer; }
.o svg { display: block; width: 132px; margin: 0 auto 6px; overflow: visible; }
.o .v { fill: none; stroke: var(--ink); stroke-width: 3; stroke-linejoin: round; }
.o .t { fill: var(--accent); transform-origin: 26px 24px; transition: transform 260ms cubic-bezier(.3, 1.5, .5, 1); }
.o:hover .t, .o:focus-visible .t { transform: rotate(-14deg); }
.o b, .o small { display: block; }
.o small { font-size: 14px; color: var(--muted); }`,
          js(root) {
            const o = root.querySelector('.o'), g = root.querySelector('g'), t = root.querySelector('small'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const teintes = ['--alert', '--warn', '--ok', '--accent'];
            let n = 0;
            const pose = (i, wait) => {
              const r = Math.floor(i / 7) * 2 + (i % 7 > 3 ? 1 : 0), k = i % 7 > 3 ? i % 7 - 4 : i % 7;
              const c = g.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'circle');
              c.setAttribute('cx', (r % 2 ? 42 : 28) + k * 28);
              c.setAttribute('cy', 150 - r * 24);
              c.setAttribute('r', 13);
              c.style.fill = `color-mix(in srgb, var(${teintes[(i * 3 + r) % 4]}) 62%, var(--surface))`;
              g.append(c);
              if (calm) return;
              // In through the neck, then down to its place.
              const at = (x, y) => `translate(${x - c.getAttribute('cx')}px, ${y - c.getAttribute('cy')}px)`;
              c.animate([{ transform: at(84, -22), opacity: 0, easing: 'ease-in' }, { transform: at(78, -10), opacity: 1, offset: .12, easing: 'ease-in' }, { transform: at(70, 44), offset: .4, easing: 'cubic-bezier(.4, .3, .9, .8)' }, { transform: 'none', offset: .75 }, { transform: 'translateY(-7px)', offset: .87 }, { transform: 'none' }], { duration: 480, delay: wait, fill: 'backwards' });
              root.querySelector('.t').animate([{}, { transform: 'rotate(-38deg)', offset: .1 }, { transform: 'rotate(-38deg)', offset: .45 }, {}], { duration: 480, delay: wait });
            };
            while (n < 7) pose(n, n++ * 90);
            o.addEventListener('click', () => {
              if (n === 14) { g.replaceChildren(); n = 0; }
              pose(n++, 0);
              t.textContent = `${n} recette${n > 1 ? 's' : ''}`;
            });
          },
        },
      ],
    },
    {
      id: 'chevrons', name: 'Étapes en chevrons', size: 'm',
      spec: 'Trois états : faite, en cours, à venir. Elles montrent l’avancement d’une fiche.',
      trigger: 'touche une étape pour en faire l’étape en cours',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Des flèches emboîtées, pleine pour l’étape en cours.',
          html: etapes(),
          css: `${C}
.c ol { display: flex; }
.c li { flex: 1; }
.c button { width: 100%; padding: 0 6px 0 16px; font-size: 14px; background: var(--sunken); color: var(--muted); clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%); }
.c li + li { margin-left: -8px; }
.c li:first-child button { padding-left: 6px; clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%); }
.c [data-e=fait] button { background: ${m('accent', 24)}; color: var(--ink); }
.c [data-e=cours] button { background: var(--accent); color: var(--accent-ink); font-weight: 600; }
.c button:focus-visible { outline-color: currentColor; outline-offset: -6px; }`,
          js: avance,
        },
        {
          id: 'ligne', name: 'Ligne de métro', idea: 'Des stations sur une ligne qui se remplit : le chemin fait et le chemin restant ont la même mesure.',
          html: etapes((t) => `<i></i><span>${t}</span>`),
          css: `${C}
.c ol { position: relative; display: flex; justify-content: space-between; }
.c ol::before, .c ol::after { content: ""; position: absolute; left: 40px; right: 40px; top: 16px; height: 6px; background: var(--line); }
.c ol::after { background: var(--accent); transform: scaleX(calc(var(--n) / 2)); transform-origin: 0 50%; transition: transform 320ms cubic-bezier(.4, 0, .2, 1); }
.c li { position: relative; z-index: 1; }
.c button { width: 80px; padding: 8px 0 0; font-size: 14px; }
.c i { display: block; width: 22px; height: 22px; margin: 0 auto 6px; border: 4px solid var(--line); border-radius: 50%; background: var(--surface); transition: border-color 100ms 200ms, transform 260ms 200ms cubic-bezier(.3, 1.8, .5, 1); }
.c [data-e=fait] i, .c [data-e=cours] i { border-color: var(--accent); }
.c [data-e=cours] i { transform: scale(1.4); }
.c [data-e=cours] span { font-weight: 700; }
.c [data-e=avenir] span { color: var(--muted); }${calme('.c')}`,
          js: avance,
        },
        {
          id: 'escalier', name: 'Escalier', idea: 'On monte vers la publication : un pion saute de marche en marche.',
          html: etapes((t) => `<span>${t}</span>`, '<i aria-hidden="true"></i>'),
          css: `${C}
.c { position: relative; padding-top: 40px; }
.c ol { display: flex; align-items: flex-end; height: 128px; }
.c li { flex: 1; }
.c button { display: grid; align-items: start; width: 100%; height: calc(48px + var(--i) * 34px); padding: 10px 0 0 12px; border-top: 4px solid var(--line); background: var(--sunken); text-align: left; font-size: 15px; transition: border-color 200ms 160ms; }
.c [data-e=fait] button, .c [data-e=cours] button { border-color: var(--accent); }
.c [data-e=cours] button { font-weight: 700; }
.c [data-e=avenir] button { color: var(--muted); }
.c button:focus-visible { outline-offset: -4px; }
.c > i { position: absolute; left: calc((var(--n) + .5) * 100% / 3 - 13px); bottom: calc(48px + var(--n) * 34px); width: 26px; height: 26px; border-radius: 50%; background: var(--ink); transition: left 380ms linear, bottom 380ms cubic-bezier(.3, 2.1, .5, 1); }${calme('.c')}`,
          js: avance,
        },
        {
          id: 'accordeon', name: 'Une seule ouverte', idea: 'Les étapes finies et à venir se réduisent à un chiffre : toute la place va à celle du moment.',
          html: etapes((t, i) => `<b>${i + 1}</b><span>${t}</span>`),
          css: `${C}
.c ol { display: flex; gap: 6px; }
.c li { flex: 0 1 52px; min-width: 0; transition: flex-grow 360ms cubic-bezier(.3, 1.2, .4, 1); }
.c [data-e=cours] { flex-grow: 1; }
.c button { display: flex; align-items: center; width: 100%; min-height: 56px; padding: 0 0 0 20px; border-radius: var(--r); background: var(--sunken); overflow: hidden; transition: background-color 200ms, color 200ms; }
.c b { font-size: 19px; }
.c span { padding-left: 14px; white-space: nowrap; opacity: 0; transition: opacity 140ms; }
.c [data-e=fait] button { background: ${m('accent', 26)}; }
.c [data-e=cours] button { background: var(--ink); color: var(--surface); }
.c [data-e=cours] span { opacity: 1; font-weight: 600; transition-delay: 160ms; }${calme('.c')}`,
          js: avance,
        },
        {
          id: 'jauge', name: 'Jauge à crans', idea: 'La position écrite en toutes lettres et une barre à trois crans qui claquent un par un : le plus sobre, à mettre partout.',
          html: etapes((t) => `${t}`, '<p data-dit role="status">Étape 2 sur 3</p>'),
          css: `${C}
.c p { margin: 0 0 8px; font-size: 20px; font-weight: 650; }
.c ol { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.c button { position: relative; width: 100%; padding: 14px 0 0; font-size: 14px; text-align: left; color: var(--muted); }
.c button::before, .c button::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 8px; background: var(--line); }
.c button::after { background: var(--accent); opacity: 0; transform-origin: 50% 0; }
.c [data-e=fait] button::after, .c [data-e=cours] button::after { opacity: 1; animation: cran 170ms cubic-bezier(.3, 0, .3, 1.6) calc(var(--i) * 45ms) backwards; }
@keyframes cran { 0% { opacity: 0; transform: scaleY(1); } 1% { opacity: 1; transform: scaleY(2.4); } 100% { transform: none; } }
.c [data-e=cours] button { color: var(--ink); font-weight: 650; }${calme('.c')}`,
          js: avance,
        },
        {
          id: 'part', name: 'Parts de tarte', idea: 'Une tarte en trois parts : chaque étape finie en pose une. On voit d’un coup d’œil ce qu’il manque.',
          html: etapes((t) => `${t}`, `<svg viewBox="-54 -54 108 108" aria-hidden="true">${[0, 1, 2].map((i) => `<g class="q${i}" transform="rotate(${i * 120})"><path d="M0 0V-50A50 50 0 0 1 43.3 25z"/><circle cx="22" cy="-13" r="8"/><circle cx="12" cy="-32" r="5"/></g>`).join('')}</svg>`),
          css: `${C}
.c { display: flex; align-items: center; gap: 24px; }
.c svg { flex: none; width: 132px; overflow: visible; }
.c path { fill: var(--sunken); stroke: var(--surface); stroke-width: 3; }
.c circle { fill: none; }
.c g > * { transition: fill 160ms, transform 380ms cubic-bezier(.3, 1.6, .5, 1); transform: translate(5px, -3px); }
.c:has(li:nth-child(1):not([data-e=avenir])) .q0 > *, .c:has(li:nth-child(2):not([data-e=avenir])) .q1 > *, .c:has(li:nth-child(3):not([data-e=avenir])) .q2 > * { transform: none; }
.c:has(li:nth-child(1):not([data-e=avenir])) .q0 path, .c:has(li:nth-child(2):not([data-e=avenir])) .q1 path, .c:has(li:nth-child(3):not([data-e=avenir])) .q2 path { fill: ${m('warn', 55)}; }
.c:has(li:nth-child(1):not([data-e=avenir])) .q0 circle, .c:has(li:nth-child(2):not([data-e=avenir])) .q1 circle, .c:has(li:nth-child(3):not([data-e=avenir])) .q2 circle { fill: ${m('alert', 78)}; }
.c button { padding: 0; font-size: 18px; color: var(--muted); }
.c [data-e=fait] button::after { content: " ✓"; color: var(--ok); }
.c [data-e=fait] button { color: var(--ink); }
.c [data-e=cours] button { color: var(--ink); font-size: 24px; font-weight: 700; }${calme('.c')}`,
          js: avance,
        },
        {
          id: 'journal', name: 'Journal', idea: 'À la verticale, chaque étape dit qui et quand : l’avancement devient l’histoire de la fiche.',
          html: etapes((t, i) => `<b>${t}</b><small><u>${['Écrite par toi, lundi', 'Léa relit, depuis hier', 'Visible par tes proches'][i]}</u></small>`),
          css: `${C}
.c li { position: relative; padding-left: 34px; }
.c li::before { content: ""; position: absolute; left: 4px; top: 16px; width: 14px; height: 14px; border: 2px solid var(--muted); rotate: 45deg; transition: background-color 200ms, border-color 200ms; }
.c li:has(+ li)::after { content: ""; position: absolute; left: 10px; top: 36px; bottom: -11px; width: 2px; background: var(--line); }
.c li:has(+ li) { padding-bottom: 6px; }
.c button { display: block; width: 100%; padding: 10px 0 0; text-align: left; }
.c b { font-weight: 550; }
.c small { display: grid; grid-template-rows: 0fr; font-size: 14px; color: var(--muted); transition: grid-template-rows 280ms var(--ease); }
.c u { min-height: 0; overflow: hidden; text-decoration: none; }
.c [data-e=fait]::before { background: var(--ok); border-color: var(--ok); }
.c [data-e=cours]::before { background: var(--accent); border-color: var(--accent); }
.c [data-e=cours] b { font-size: 20px; font-weight: 700; }
.c [data-e=cours] small { grid-template-rows: 1fr; }
.c [data-e=avenir] b { color: var(--muted); }${calme('.c')}`,
          js: avance,
        },
        {
          id: 'relais', name: 'Relais', idea: 'Trois mots, un seul cache plein qui s’étire de l’un à l’autre : le passage de main se voit.',
          html: etapes((t) => `${t}`, '<i aria-hidden="true"></i>'),
          css: `${C}
.c { position: relative; border: 1.5px solid var(--ink); border-radius: 26px; }
.c ol { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); }
.c button { width: 100%; min-height: 48px; padding: 0; border-radius: 24px; font-size: 15px; transition: color 1ms 200ms; }
.c [data-e=avenir] button { color: var(--muted); }
.c [data-e=fait] button { text-decoration: line-through; }
.c [data-e=cours] button { color: var(--accent-ink); font-weight: 650; transition-delay: 100ms; }
.c > i { position: absolute; top: 3px; bottom: 3px; left: calc(var(--n) * 100% / 3 + 3px); right: calc((2 - var(--n)) * 100% / 3 + 3px); border-radius: 24px; background: var(--accent); transition: left 360ms cubic-bezier(.7, 0, .2, 1), right 200ms cubic-bezier(.3, 0, .2, 1); }${calme('.c')}`,
          js: avance,
        },
      ],
    },
    {
      id: 'depliable', name: 'Bloc dépliable', size: 'm',
      spec: 'Un titre précédé d’un triangle ▸ qui bascule quand le bloc s’ouvre.',
      trigger: 'ouvre et ferme le bloc',
      variants: [
        {
          id: 'actuel', name: 'Comme décrit', idea: 'Un triangle, un titre, le contenu dessous.',
          html: `<details class="d"><summary>Ce que j’évite</summary>${choix}</details>`,
          css: `
.d { width: 100%; max-width: 420px; }
.d summary { display: flex; align-items: center; gap: 10px; min-height: 48px; font-weight: 600; list-style: none; cursor: pointer; }
.d summary::-webkit-details-marker { display: none; }
.d summary::before { content: "▸"; }
.d[open] summary::before { rotate: 90deg; }
.d label { display: flex; align-items: center; gap: 12px; min-height: 44px; padding-left: 20px; cursor: pointer; }
.d input { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); }`,
        },
        {
          id: 'resume', name: 'Qui se résume', idea: 'Fermé, il dit déjà ce qu’il contient, et la phrase suit tes choix : on l’ouvre deux fois moins.',
          html: deplie('<span>Ce que j’évite</span><small></small>'),
          css: `${D}
.d { border-block: 1.5px solid var(--ink); }
.d button { padding: 10px 0; }
.d button:focus-visible { outline-offset: -3px; }
.d small { display: block; font-size: 15px; font-weight: 400; color: var(--muted); transition: color 200ms; }
.d [aria-expanded=true] small { color: ${A}; }${calme('.d')}`,
          js(root) {
            const b = root.querySelector('button'), t = root.querySelector('small'), l = [...root.querySelectorAll('label')];
            const dit = () => { const c = l.filter((x) => x.querySelector('input').checked).map((x) => x.textContent.trim().toLowerCase()); t.textContent = c.length ? c.join(', ').replace(/, ([^,]*)$/, ' et $1') : 'rien, je mange de tout'; };
            b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'));
            root.querySelector('.p').addEventListener('change', dit);
            dit();
          },
        },
        {
          id: 'papier', name: 'Papier plié', idea: 'Le contenu se déplie en deux volets, comme une notice : on voit la feuille s’ouvrir.',
          html: deplie('Ce que j’évite<i aria-hidden="true"></i>', `<div class="q"><section>Noix<br>Coriandre</section><section>Porc<br>Gluten le soir</section></div>`),
          css: `${D}
.d button { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; background: var(--accent); color: var(--accent-ink); }
.d i::before { content: "Déplier" / ""; font-style: normal; font-weight: 500; text-decoration: underline; text-underline-offset: 4px; }
.d [aria-expanded=true] i::before { content: "Replier" / ""; }
.d .p, .d .p > div { transition-duration: 420ms; }
.q { perspective: 700px; }
.q section { padding: 14px 16px; background: var(--sunken); line-height: 1.9; transform-origin: 50% 0; transition: transform 420ms cubic-bezier(.4, 0, .2, 1), filter 420ms; }
.q section + section { border-top: 1px dashed var(--muted); transform-origin: 50% 0; }
.d [aria-expanded=false] + .p section { transform: rotateX(-88deg); filter: brightness(.7); }
.d [aria-expanded=false] + .p section + section { transform: translateY(-88px) rotateX(88deg); }${calme('.d')}`,
          js: ouvre,
        },
        {
          id: 'coulisse', name: 'Tiroir sous le titre', idea: 'Le contenu sort de sous le titre d’un bloc et pousse la suite : solide, sans fondu.',
          html: `<div class="g">${deplie('<span>Ce que j’évite</span><i aria-hidden="true"></i>')}<p>Envies</p></div>`,
          css: `${D}
.g { width: 100%; max-width: 420px; }
.g > p { margin: 0; padding: 12px 16px; border: 1.5px solid var(--ink); border-top: 0; font-weight: 600; }
.d button { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; border: 1.5px solid var(--ink); background: var(--surface); }
.d i { width: 34px; height: 8px; border: 1.5px solid var(--ink); border-radius: 4px; transition: transform 300ms cubic-bezier(.7, 0, .2, 1), background-color 200ms; }
.d [aria-expanded=true] i { transform: translateY(8px); background: var(--ink); }
.d .p { transition: grid-template-rows 320ms cubic-bezier(.7, 0, .2, 1), visibility 320ms; }
.d .p > div { display: flex; flex-direction: column; justify-content: flex-end; border: solid var(--ink); border-width: 0 1.5px; background: var(--sunken); }
.d .b { flex: none; padding: 6px 12px; border-bottom: 1.5px solid var(--ink); }${calme('.g')}`,
          js: ouvre,
        },
        {
          id: 'coupe', name: 'Qui se fend', idea: 'Le bloc se coupe en deux et le contenu apparaît dans la fente : l’ouverture part du mot touché.',
          html: `<div class="d"><button aria-expanded="false"><span data-t="Ce que j’évite">Ce que j’évite</span></button><div class="p"><div>${choix}</div></div><i aria-hidden="true"><span>Ce que j’évite</span></i></div>`,
          css: `${D}
.d { position: relative; }
.d button { display: block; height: 30px; min-height: 30px; padding: 0; overflow: visible; }
.d button::after { content: ""; position: absolute; z-index: 1; left: 0; right: 0; top: 0; height: 60px; background: linear-gradient(var(--surface) 0 0) no-repeat 100% 50% / 72px 2px; }
.d [aria-expanded=true]::after { height: 44px; background: none; }
.d button > span, .d > i > span { display: block; height: 60px; padding: 0 18px; background: var(--ink); color: var(--surface); font-size: 24px; line-height: 60px; font-style: normal; font-weight: 700; }
.d button > span { clip-path: inset(0 0 30px); }
.d > i { display: block; height: 30px; overflow: hidden; }
.d > i > span { margin-top: -30px; }
.d .p { transition: grid-template-rows 340ms cubic-bezier(.3, 1.2, .4, 1), visibility 340ms; }
.d .b { padding: 14px 14px 6px; }${calme('.d')}`,
          js: ouvre,
        },
        {
          id: 'plus', name: 'Plus, moins', idea: 'Un grand + dont la barre se couche pour faire − ; les lignes arrivent l’une après l’autre. Simple et vif.',
          html: deplie('<span>Ce que j’évite</span><i aria-hidden="true"></i>'),
          css: `${D}
.d { border-top: 3px solid var(--ink); }
.d button { display: flex; align-items: center; justify-content: space-between; min-height: 58px; padding: 0; font-size: 21px; }
.d i { position: relative; width: 26px; height: 26px; }
.d i::before, .d i::after { content: ""; position: absolute; left: 0; top: 11px; width: 26px; height: 4px; background: var(--accent); transition: rotate 300ms cubic-bezier(.3, 1.6, .5, 1); }
.d i::after { rotate: 90deg; }
.d [aria-expanded=true] i::after { rotate: 0deg; }
.d [aria-expanded=true] i::before { rotate: 180deg; }
.d label { border-top: 1px solid var(--line); opacity: 0; transform: translateY(12px); transition: opacity 160ms, transform 160ms; }
.d [aria-expanded=true] + .p label { opacity: 1; transform: none; transition: opacity 240ms calc(80ms + var(--i) * 60ms), transform 300ms calc(80ms + var(--i) * 60ms) var(--ease); }${calme('.d')}`,
          js: ouvre,
        },
        {
          id: 'grandit', name: 'La pastille grandit', idea: 'Une petite pastille qui s’agrandit jusqu’à devenir le panneau : fermé, il ne prend presque rien.',
          html: `<div class="g"><div class="d"><button aria-expanded="false">J’évite 2 choses</button><div class="p"><div>${choix}</div></div></div></div>`,
          css: `${D}
.g { width: 100%; max-width: 380px; min-height: 196px; }
.d { width: 158px; border-radius: 24px; background: var(--accent); color: var(--accent-ink); overflow: hidden; transition: width 340ms cubic-bezier(.3, 1.25, .4, 1), border-radius 340ms; }
.d:has([aria-expanded=true]) { width: 100%; border-radius: calc(var(--r) + 4px); }
.d button { padding: 0 18px; white-space: nowrap; }
.d button:focus-visible { outline-color: currentColor; outline-offset: -5px; }
.d .p { transition: grid-template-rows 340ms cubic-bezier(.3, 1.1, .4, 1), visibility 340ms; }
.d .b { padding: 0 14px 10px; }
.d input { accent-color: var(--ink); }${calme('.g')}`,
          js(root) {
            const b = root.querySelector('button'), l = [...root.querySelectorAll('input')];
            b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'));
            root.querySelector('.p').addEventListener('change', () => { const n = l.filter((x) => x.checked).length; b.textContent = n ? `J’évite ${n} chose${n > 1 ? 's' : ''}` : 'Je mange de tout'; });
          },
        },
        {
          id: 'unseul', name: 'Un seul à la fois', idea: 'Ouvrir l’un ferme l’autre, la hauteur passe de l’un à l’autre : la page ne s’allonge jamais.',
          html: `<div class="d" data-seul>${[['Ce que j’évite', 'Noix, coriandre et porc. Vérifié dans chaque recette proposée.'], ['Envies', 'Des soupes, un plat épicé, quelque chose au four dimanche.'], ['Budget', 'Entre 60 et 75 € pour quatre, sans compter le petit déjeuner.']].map(([t, x], i) => `<section><button aria-expanded="${!i}"><span>${t}</span></button><div class="p"><div><p>${x}</p></div></div></section>`).join('')}</div>`,
          css: `${D}
.d section { transition: background-color 280ms; border-bottom: 1px solid var(--line); }
.d section:has([aria-expanded=true]) { background: var(--sunken); }
.d button { padding: 0 16px; }
.d button:focus-visible { outline-offset: -3px; }
.d button span { display: inline-block; transform-origin: 0 50%; transition: transform 280ms var(--ease); }
.d [aria-expanded=true] span { transform: scale(1.2); }
.d .p p { height: 74px; margin: 0; padding: 0 16px 14px; line-height: 1.45; }
.d .p { transition: grid-template-rows 280ms cubic-bezier(.6, 0, .2, 1), visibility 280ms; }${calme('.d')}`,
          js: ouvre,
        },
      ],
    },
  ],
};
