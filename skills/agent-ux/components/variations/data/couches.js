// Layers and navigation. The strings and functions below are pasted whole into each variant, so an exported variant stands alone.
const SPR = 'linear(0, .36 8%, .9 18%, 1.12 27%, 1.1 35%, .98 48%, .97 56%, 1.004 74%, 1)';
const RM = `
@media (prefers-reduced-motion: reduce) { .box, .box *, .box ::before, .box ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; transition-delay: 0ms !important; } }`;
const BASE = `
.box { position: relative; width: 100%; height: 330px; overflow: hidden; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); font-size: 15px; line-height: 1.35; }
.box p, .box ul, .box h4 { margin: 0; padding: 0; list-style: none; }
.box h4 { font-size: 18px; line-height: 1.2; }
.k { min-height: 44px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-weight: 600; cursor: pointer; }
.k:hover { background: var(--sunken); }
.k:active { transform: scale(.97); }
.plein { border-color: var(--accent); background: var(--accent); color: var(--accent-ink); }
.plein:hover { background: color-mix(in srgb, var(--accent) 88%, black); }
.f { flex: none; width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--r); background: none; font-size: 22px; line-height: 1; cursor: pointer; }
.f:hover { background: color-mix(in srgb, var(--ink) 9%, transparent); }
[hidden] { display: none !important; }`;
const VOILE = `
.voile { position: absolute; inset: 0; background: color-mix(in srgb, black 48%, transparent); opacity: 0; pointer-events: none; transition: opacity 220ms; }
.box[data-on] .voile { opacity: 1; pointer-events: auto; }`;
const svg = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  jour: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'),
  semaine: svg('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
  biblio: svg('<path d="M5 4h4v16H5zM9 4h4v16H9zM14.5 5l3.8-1 3.2 15-3.8 1z"/>'),
  achats: svg('<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>'),
  loupe: svg('<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>'),
  cloche: svg('<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10.5 21h3"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  texte: svg('<path d="M5 6h14M5 11h14M5 16h9"/>'),
  lien: svg('<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>'),
  micro: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  page: svg('<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>'),
};

/* Opens and closes a layer: trigger .ouvre, layer .p, anything .f or .voile closes, Escape closes. */
const couche = (root) => {
  const box = root.querySelector('.box'), t = root.querySelector('.ouvre'), p = root.querySelector('.p');
  const fond = root.querySelector('.voile') && root.querySelector('.fond');
  const z = root.querySelector('[data-inerte]') || p;
  const set = (on, focus = true) => {
    box.toggleAttribute('data-on', on);
    t.setAttribute('aria-expanded', on);
    if (!p.hasAttribute('data-garde')) z.inert = !on;
    if (fond) fond.inert = on;
    if (focus) (on ? z.querySelector('input:checked, input, button, a') || p : t).focus({ preventScroll: true });
  };
  set(false, false);
  const timer = setTimeout(() => set(true, false), 350);
  t.addEventListener('click', () => { clearTimeout(timer); set(!box.hasAttribute('data-on')); });
  box.addEventListener('click', (e) => {
    const pose = e.target.closest('[data-pose]'), dit = e.target.closest('[data-dit]'), lieu = e.target.closest('.i');
    if (pose) root.querySelector('.valeur').textContent = pose.dataset.pose;
    if (dit) dit.textContent = dit.dataset.dit;
    if (lieu) root.querySelectorAll('.i').forEach((x) => (x === lieu ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
    if (pose || e.target.closest('button, .voile')?.matches('.f, .voile')) set(false);
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.hasAttribute('data-on')) { e.stopPropagation(); set(false); } });
  return () => clearTimeout(timer);
};

/* Menu: same opening, plus arrow keys and a spoken result. */
const menu = (root) => {
  const box = root.querySelector('.box'), t = root.querySelector('.ouvre'), p = root.querySelector('.p');
  const o = [...root.querySelectorAll('.o')], dit = root.querySelector('.dit');
  const set = (on, focus = true) => {
    box.toggleAttribute('data-on', on);
    t.setAttribute('aria-expanded', on);
    p.inert = !on;
    if (focus) (on ? o.find((x) => x.dataset.choisi === '') || o[0] : t).focus({ preventScroll: true });
  };
  set(false, false);
  const timer = setTimeout(() => set(true, false), 350);
  t.addEventListener('click', () => { clearTimeout(timer); set(!box.hasAttribute('data-on')); });
  o.forEach((x, i) => x.addEventListener('click', () => {
    o.forEach((y) => delete y.dataset.choisi);
    x.dataset.choisi = '';
    p.style.setProperty('--s', i);
    dit.textContent = x.dataset.nom;
    set(false);
  }));
  box.addEventListener('keydown', (e) => {
    if (!box.hasAttribute('data-on')) return;
    const i = o.indexOf(root.activeElement), n = o.length;
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i < 0 ? n - 1 : i - 1, ArrowLeft: i < 0 ? n - 1 : i - 1, Home: 0, End: n - 1 }[e.key];
    if (e.key === 'Escape') { e.stopPropagation(); set(false); } else if (to !== undefined) { e.preventDefault(); o[(to + n) % n].focus(); }
  });
  box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) set(false, false); });
  return () => clearTimeout(timer);
};

/* Search palette: opens, filters, arrows move, Enter chooses. */
const palette = (root) => {
  const box = root.querySelector('.box'), t = root.querySelector('.ouvre'), p = root.querySelector('.p'), q = root.querySelector('.q');
  const all = [...root.querySelectorAll('.o')], rien = root.querySelector('.rien'), dit = root.querySelector('.dit');
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const cols = +(p.dataset.cols || 1);
  let at = 0;
  const seen = () => all.filter((x) => !x.hidden);
  const paint = () => {
    const v = seen();
    at = v.length ? (at + v.length) % v.length : 0;
    all.forEach((x) => x.setAttribute('aria-selected', x === v[at]));
    if (v[at]) q.setAttribute('aria-activedescendant', v[at].id); else q.removeAttribute('aria-activedescendant');
    p.style.setProperty('--n', at);
    // Only the list scrolls, never the page around it.
    const l = v[at]?.offsetParent && [...p.querySelectorAll('*'), p].find((x) => x.contains(v[at]) && x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(x).overflowY));
    if (l) { const a = v[at].getBoundingClientRect(), b = l.getBoundingClientRect(); l.scrollTop += Math.min(0, a.top - b.top) + Math.max(0, a.bottom - b.bottom); }
    rien.hidden = !!v.length;
    const vue = root.querySelector('.vue'), suite = root.querySelector('.suite');
    if (vue) vue.innerHTML = v[at] ? `<b>${v[at].dataset.nom}</b><span>${v[at].dataset.plus}</span>` : '';
    if (suite) suite.textContent = q.value && v[at] && plain(v[at].dataset.nom).startsWith(plain(q.value)) ? q.value + v[at].dataset.nom.slice(q.value.length) : '';
  };
  const filter = () => { all.forEach((x) => { x.hidden = !plain(x.textContent).includes(plain(q.value.trim())); }); at = 0; paint(); };
  const set = (on, focus = true) => {
    box.toggleAttribute('data-on', on);
    t.setAttribute('aria-expanded', on);
    p.inert = !on;
    if (on) { q.value = ''; filter(); }
    if (focus) (on ? q : t).focus({ preventScroll: true });
  };
  const take = (x) => { if (!x) return; dit.textContent = `Ouvert : ${x.dataset.nom}`; set(false); };
  set(false, false);
  const timer = setTimeout(() => set(true, false), 350);
  t.addEventListener('click', () => { clearTimeout(timer); set(!box.hasAttribute('data-on')); });
  q.addEventListener('input', filter);
  box.addEventListener('click', (e) => {
    const o = e.target.closest('.o');
    if (o) take(o); else if (e.target.closest('.tout')) { q.value = ''; filter(); q.focus(); } else if (e.target.closest('button, .voile')?.matches('.f, .voile')) set(false);
  });
  box.addEventListener('keydown', (e) => {
    const on = box.hasAttribute('data-on');
    if (!on) { if (e.key === '/') { e.preventDefault(); set(true); } return; }
    const step = { ArrowDown: cols, ArrowUp: -cols, ...(cols > 1 && { ArrowRight: 1, ArrowLeft: -1 }) }[e.key];
    if (e.key === 'Escape') { e.stopPropagation(); set(false); }
    else if (step) { e.preventDefault(); at += step; paint(); }
    else if (e.key === 'Enter' && e.target === q) { e.preventDefault(); take(seen()[at]); }
    else if (e.key === 'Tab' && root.querySelector('.suite')?.textContent && !e.shiftKey) { e.preventDefault(); q.value = seen()[at].dataset.nom; filter(); }
  });
  return () => clearTimeout(timer);
};

/* ---------- En-tête ---------- */
const JOURS = [['Lundi', 'Point d’équipe'], ['Mardi', 'Atelier produit'], ['Mercredi', 'Revue des tickets'], ['Jeudi', 'Entretiens clients'], ['Vendredi', 'Démo du projet'], ['Samedi', 'Astreinte légère'], ['Dimanche', 'Bilan de sprint']];
const LISTE = `<ul class="c">${JOURS.map(([j, r]) => `<li data-j="${j}"><small>${j}</small><b>${r}</b></li>`).join('')}</ul>`;
const LCSS = `
.c li { height: 78px; padding: 16px 14px; border-top: 1px solid var(--line); }
.c small { display: block; font-size: 14px; color: var(--muted); }
.s { position: absolute; inset: 0; overflow: auto; }`;
const ICB = `
.ic { position: relative; flex: none; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--r); background: none; cursor: pointer; }
.ic:hover { background: color-mix(in srgb, var(--ink) 9%, transparent); }
.ic i { position: absolute; top: 2px; right: 1px; min-width: 20px; height: 20px; border-radius: 10px; background: var(--alert); color: var(--alert-ink); font: 700 13px/20px system-ui; text-align: center; }`;
const loupe = `<button class="ic" aria-label="Chercher">${IC.loupe}</button>`;
const plus = `<button class="ic" aria-label="Nouveau">${IC.plus}</button>`;
const alertes = `<button class="ic" aria-label="Alertes, 3 nouvelles">${IC.cloche}<i aria-hidden="true">3</i></button>`;
const compte = `<button class="ic lea" aria-label="Compte de Léa Dumas"><span>LD</span></button>`;
const LEA = `
.lea span { display: grid; place-items: center; width: 36px; height: 36px; border: 1.5px solid var(--ink); border-radius: 50%; font-size: 13px; font-weight: 600; }`;
const scroller = (e) => `<div class="box">${e}<div class="s" tabindex="0" role="region" aria-label="Semaine, page qui défile">${LISTE}</div></div>`;

const entete = {
  id: 'en-tete', name: 'En-tête collant', size: 'm',
  spec: 'En haut : nom, section, recherche, nouveau, alertes et compte. Il reste en place quand la page défile.',
  trigger: 'fais défiler la page dans la carte, vers le bas puis vers le haut',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Tout reste visible, toujours au même endroit.',
      html: `<div class="box s1" tabindex="0" role="region" aria-label="Semaine, page qui défile"><div class="e"><b>Équipe<small>Semaine</small></b>${loupe}${plus}${alertes}${compte}</div>${LISTE}</div>`,
      css: `${BASE}${LCSS}${ICB}${LEA}
.s1 { overflow: auto; }
.e { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; height: 57px; padding: 0 6px 0 14px; background: var(--surface); border-bottom: 1px solid var(--line); }
.e b { flex: 1; line-height: 1.1; }
.e b small { display: block; font-size: 13px; font-weight: 400; color: var(--muted); }
.c li:first-child { border: 0; }`,
    },
    {
      id: 'retrecit', name: 'Grand puis petit', idea: 'Un grand titre à l’arrivée, qui rétrécit sous le doigt pour rendre la place aux créneaux.',
      html: scroller(`<div class="e"><h4>Ta semaine</h4>${loupe}${plus}</div>`),
      css: `${BASE}${LCSS}${ICB}
.s { padding-top: 124px; }
.e { --p: 0; position: absolute; z-index: 1; inset: 0 0 auto; height: calc(124px - 68px * var(--p)); display: flex; justify-content: flex-end; padding: 6px; background: var(--surface); border-bottom: calc(3px - 2px * var(--p)) solid var(--ink); }
.e h4 { position: absolute; left: 14px; bottom: calc(14px + 2px * var(--p)); font-size: 38px; line-height: 1; letter-spacing: -.02em; transform: scale(calc(1 - .47 * var(--p))); transform-origin: 0 100%; white-space: nowrap; }`,
      js(root) {
        const s = root.querySelector('.s'), e = root.querySelector('.e');
        s.addEventListener('scroll', () => e.style.setProperty('--p', Math.min(1, Math.max(0, s.scrollTop / 68))));
      },
    },
    {
      id: 'cache', name: 'Se retire', idea: 'Disparaît d’un coup quand tu descends, revient dès que tu remontes.',
      html: scroller(`<div class="e"><b>Semaine</b>${loupe}${alertes}${compte}</div>`),
      css: `${BASE}${LCSS}${ICB}${LEA}
.s { padding-top: 56px; }
.e { position: absolute; z-index: 1; inset: 0 0 auto; display: flex; align-items: center; height: 56px; padding: 0 6px 0 14px; background: var(--ink); color: var(--surface); transition: transform 130ms cubic-bezier(.3, 0, .9, .6); }
.e b { flex: 1; font-size: 18px; }
.e .lea span { border-color: currentColor; }
.e .ic:hover { background: color-mix(in srgb, var(--surface) 18%, transparent); }
.e:not(:focus-within)[data-cache] { transform: translateY(-101%); }${RM}`,
      js(root) {
        const s = root.querySelector('.s'), e = root.querySelector('.e');
        let last = 0;
        s.addEventListener('scroll', () => {
          const y = s.scrollTop;
          if (Math.abs(y - last) < 6) return;
          e.toggleAttribute('data-cache', y > last && y > 56);
          last = y;
        });
      },
    },
    {
      id: 'ilot', name: 'Îlot', idea: 'Flotte au-dessus de la page et se réduit au titre. Un appui le rouvre.',
      html: scroller(`<div class="e"><button class="n" aria-expanded="true">Semaine</button><span class="a">${loupe}${plus}${alertes}</span></div>`),
      css: `${BASE}${LCSS}${ICB}
.s { padding-top: 72px; }
.e { position: absolute; z-index: 1; top: 10px; left: 50%; display: flex; width: 264px; height: 52px; padding: 4px; border-radius: 26px; background: var(--ink); color: var(--surface); transform: translateX(-50%); overflow: hidden; transition: width 620ms ${SPR}; }
.n { flex: 1 0 108px; min-height: 44px; border: 0; border-radius: 22px; background: none; font-weight: 600; cursor: pointer; }
.a { display: flex; transition: opacity 140ms; }
.a .ic { border-radius: 50%; }
.a .ic:hover { background: color-mix(in srgb, var(--surface) 18%, transparent); }
.e[data-petit] { width: 116px; }
.e[data-petit] .a { opacity: 0; }
.e :focus-visible { outline-color: var(--surface); outline-offset: -4px; }${RM}`,
      js(root) {
        const s = root.querySelector('.s'), e = root.querySelector('.e'), n = root.querySelector('.n'), a = root.querySelector('.a');
        const set = (small) => { e.toggleAttribute('data-petit', small); a.inert = small; n.setAttribute('aria-expanded', !small); };
        let from = 0;
        s.addEventListener('scroll', () => { if (s.scrollTop < 20) set(false); else if (Math.abs(s.scrollTop - from) > 24) { set(true); from = s.scrollTop; } });
        n.addEventListener('click', () => { from = s.scrollTop; set(!e.hasAttribute('data-petit')); });
        e.addEventListener('keydown', (k) => { if (k.key === 'Escape') { set(true); n.focus(); } });
      },
    },
    {
      id: 'jour-en-cours', name: 'Jour en cours', idea: 'L’en-tête dit le jour que tu regardes ; le nom tourne comme un compteur.',
      html: scroller(`<div class="e"><span class="r"><b>Lundi</b></span><span class="num" aria-hidden="true">1<small>/7</small></span></div>`),
      css: `${BASE}${LCSS}
.s { padding-top: 64px; scroll-padding-top: 64px; }
.e { position: absolute; z-index: 1; inset: 0 0 auto; display: flex; align-items: center; justify-content: space-between; height: 64px; padding: 0 14px; background: var(--accent); color: var(--accent-ink); }
.r { height: 40px; overflow: hidden; flex: 1; }
.r b { display: block; font-size: 32px; line-height: 40px; letter-spacing: -.02em; }
.num { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
.num small { font-size: 14px; font-weight: 500; }`,
      js(root) {
        const s = root.querySelector('.s'), b = root.querySelector('.r b'), num = root.querySelector('.num').firstChild;
        const li = [...root.querySelectorAll('li')], calm = matchMedia('(prefers-reduced-motion: reduce)');
        let now = 0;
        s.addEventListener('scroll', () => {
          const end = s.scrollTop + s.clientHeight >= s.scrollHeight - 2;
          const i = end ? li.length - 1 : Math.min(li.length - 1, Math.floor((s.scrollTop + 30) / li[0].offsetHeight));
          if (i === now) return;
          const d = i > now ? 1 : -1;
          now = i; b.textContent = li[i].dataset.j; num.data = i + 1;
          if (!calm.matches) b.animate([{ transform: `translateY(${d * 40}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2, .9, .2, 1)' });
        });
      },
    },
    {
      id: 'ruban', name: 'Ruban de jours', idea: 'La barre est la semaine : elle se remplit en défilant, et chaque jour se touche.',
      html: scroller(`<div class="e" role="group" aria-label="Aller à un jour">${JOURS.map(([j], i) => `<button style="--i:${i}" aria-label="${j}">${j[0]}</button>`).join('')}</div>`),
      css: `${BASE}${LCSS}
.s { padding-top: 52px; }
.c::after { content: ""; display: block; height: 190px; }
.e { --p: 0; position: absolute; z-index: 1; inset: 0 0 auto; display: grid; grid-template-columns: repeat(7, 1fr); height: 52px; background: linear-gradient(var(--ink) 0 0) 0 100% / calc(var(--p) * 100%) 6px no-repeat, var(--sunken); }
.e button { min-width: 0; padding: 0 0 4px; border: 0; border-right: 1px solid var(--line); background: none; font-weight: 600; cursor: pointer; }
.e button[aria-current] { font-size: 21px; font-weight: 800; }
.e :focus-visible { outline-offset: -4px; }`,
      js(root) {
        const s = root.querySelector('.s'), e = root.querySelector('.e'), b = [...e.children], h = 78;
        const paint = () => {
          const i = Math.min(6, Math.round(s.scrollTop / h));
          e.style.setProperty('--p', Math.min(1, (s.scrollTop / h + 1) / 7));
          b.forEach((x, k) => (k === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')));
        };
        b.forEach((x, k) => x.addEventListener('click', () => s.scrollTo({ top: k * h, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
        s.addEventListener('scroll', paint);
        paint();
      },
    },
    {
      id: 'en-bas', name: 'Sous le pouce', idea: 'La barre descend en bas de l’écran ; en lecture il n’en reste qu’un gros bouton +.',
      html: scroller(`<div class="e"><span class="a"><b>Semaine</b>${loupe}${alertes}</span><button class="g" aria-label="Nouveau">${IC.plus}</button></div>`),
      css: `${BASE}${LCSS}${ICB}
.s { padding-bottom: 72px; }
.c li:first-child { border: 0; }
.e { position: absolute; z-index: 1; inset: auto 0 0; height: 64px; }
.a { position: absolute; inset: 0; display: flex; align-items: center; padding: 0 78px 0 14px; background: var(--surface); border-top: 2px solid var(--ink); transition: transform 380ms cubic-bezier(.6, 0, .2, 1); }
.a b { flex: 1; }
.g { position: absolute; right: 12px; bottom: 8px; display: grid; place-items: center; width: 56px; height: 48px; border: 0; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); cursor: pointer; transition: height 380ms cubic-bezier(.6, 0, .2, 1), border-radius 380ms; }
.e[data-lit] .a { transform: translateY(100%); }
.e[data-lit] .g { height: 56px; border-radius: 28px; }${RM}`,
      js(root) {
        const s = root.querySelector('.s'), e = root.querySelector('.e'), a = root.querySelector('.a');
        let last = 0;
        s.addEventListener('scroll', () => {
          if (Math.abs(s.scrollTop - last) < 6) return;
          const down = s.scrollTop > last && s.scrollTop > 20;
          e.toggleAttribute('data-lit', down); a.inert = down; last = s.scrollTop;
        });
      },
    },
    {
      id: 'deux-etages', name: 'Deux étages', idea: 'Le nom part avec la page, seule la recherche reste : le plus utile, le moins haut.',
      html: `<div class="box s1" tabindex="0" role="region" aria-label="Semaine, page qui défile"><div class="n"><b>Équipe</b>${alertes}${compte}</div><label class="e">${IC.loupe}<input type="search" placeholder="Une fiche, un article" aria-label="Chercher"><kbd>/</kbd></label>${LISTE}</div>`,
      css: `${BASE}${LCSS}${ICB}${LEA}
.s1 { overflow: auto; }
.n { display: flex; align-items: center; height: 60px; padding: 0 8px 0 14px; }
.n b { flex: 1; font-size: 22px; }
.e { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 14px; background: var(--sunken); border-block: 1px solid var(--line); }
.e:focus-within { box-shadow: inset 0 0 0 2px var(--accent); }
.e input { flex: 1; min-width: 0; height: 44px; border: 0; outline: 0; background: none; }
.e input::placeholder { color: var(--muted); opacity: 1; }
.e kbd { min-width: 26px; padding: 2px 0; border: 1px solid var(--muted); border-radius: 4px; font: inherit; font-size: 14px; text-align: center; }
.c li:first-child { border: 0; }`,
    },
  ],
};

/* ---------- Rail ---------- */
const LIEUX = [['jour', 'Aujourd’hui'], ['semaine', 'Semaine'], ['biblio', 'Bibliothèque'], ['achats', 'Fournitures']];
const nav = LIEUX.map(([i, l], n) => `<button class="i" style="--i:${n}"${n === 1 ? ' aria-current="page"' : ''}>${IC[i]}<span>${l}</span></button>`).join('');
const NAVCSS = `
.i { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 0 14px; border: 0; background: none; text-align: left; white-space: nowrap; cursor: pointer; }
.i svg { flex: none; }
.i:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); }
.i[aria-current] { font-weight: 700; }`;
const SEM = JOURS.slice(0, 4).map(([j, r]) => `<li><small>${j}</small>${r}</li>`).join('');
const page = (btn = '<button class="k ouvre">Menu</button>') => `<div class="fond">${btn}<h4>Ta semaine</h4><ul class="sem">${SEM}</ul></div>`;
const PCSS = `
.fond { position: absolute; inset: 0; padding: 12px 14px; background: var(--surface); }
.fond h4 { margin: 14px 0 6px; font-size: 22px; }
.sem li { padding: 8px 0; border-top: 1px solid var(--line); }
.sem small { display: inline-block; width: 76px; font-size: 14px; color: var(--muted); }`;
const rail = {
  id: 'rail', name: 'Rail latéral repliable', size: 'm',
  spec: 'Les quatre lieux de l’app sur le côté. Il glisse depuis le bord en 220 ms, avec un voile.',
  trigger: 'ouvre et ferme avec le bouton, ou Échap',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Glisse depuis le bord gauche, la page s’assombrit derrière.',
      html: `<div class="box">${page()}<div class="voile"></div><nav class="p" tabindex="-1" aria-label="Lieux"><button class="f" aria-label="Fermer">×</button>${nav}</nav></div>`,
      css: `${BASE}${PCSS}${VOILE}${NAVCSS}
.p { position: absolute; inset: 0 auto 0 0; width: 210px; padding: 8px 0; background: var(--surface); border-right: 1px solid var(--line); transform: translateX(-101%); transition: transform 220ms var(--ease); }
.box[data-on] .p { transform: none; }
.p .f { margin-left: 6px; }
.i[aria-current] { background: var(--sunken); }${RM}`,
      js: couche,
    },
    {
      id: 'etroit', name: 'Étroit ou large', idea: 'Ne disparaît jamais : replié, il garde les icônes et la page se réajuste.',
      html: `<div class="box"><nav class="p" data-garde tabindex="-1" aria-label="Lieux"><button class="i2 ouvre" aria-label="Déplier le menu"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>${nav}</nav>${page('')}</div>`,
      css: `${BASE}${PCSS}${NAVCSS}
.box { display: flex; }
.p { flex: none; width: 52px; padding: 6px 0; background: var(--sunken); overflow: hidden; transition: width 260ms cubic-bezier(.4, 0, .1, 1); }
.box[data-on] .p { width: 172px; }
.fond { position: relative; inset: auto; flex: 1; min-width: 0; }
.sem li { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sem small { display: block; }
.i2 { display: grid; place-items: center; width: 52px; height: 48px; padding: 0; border: 0; background: none; cursor: pointer; }
.i2 svg { transition: transform 260ms cubic-bezier(.4, 0, .1, 1); }
.box[data-on] .i2 svg { transform: scaleX(-1); }
.i span { opacity: 0; transition: opacity 120ms; }
.box[data-on] .i span { opacity: 1; transition-delay: 120ms; }
.i[aria-current] { background: var(--ink); color: var(--surface); }
.p :focus-visible { outline-offset: -4px; }${RM}`,
      js: couche,
    },
    {
      id: 'dessous', name: 'Sous la page', idea: 'La page se pousse et découvre le menu posé dessous, comme une porte lourde.',
      html: `<div class="box"><nav class="p" tabindex="-1" aria-label="Lieux">${nav}</nav>${page()}</div>`,
      css: `${BASE}${PCSS}${NAVCSS}
.box { background: var(--ink); perspective: 900px; }
.p { position: absolute; inset: 0 auto 0 0; width: 176px; padding: 62px 0; color: var(--surface); }
.i { min-height: 50px; font-size: 16px; }
.i:hover { background: color-mix(in srgb, var(--surface) 16%, transparent); }
.i[aria-current] { text-decoration: underline 3px; text-underline-offset: 6px; }
.p :focus-visible { outline-color: var(--surface); outline-offset: -4px; }
.fond { transform-origin: 100% 50%; transition: transform 460ms cubic-bezier(.7, 0, .15, 1), border-radius 460ms; }
.box[data-on] .fond { transform: translateX(178px) rotateY(-16deg); border-radius: var(--r); }${RM}`,
      js: couche,
    },
    {
      id: 'intercalaires', name: 'Intercalaires', idea: 'Des onglets de classeur dépassent du bord et sortent un à un.',
      html: `<div class="box">${page()}<nav class="p" tabindex="-1" aria-label="Lieux">${nav}</nav></div>`,
      css: `${BASE}${PCSS}${NAVCSS}
.fond { padding-left: 58px; transition: padding-left 170ms; }
.box[data-on] .fond { padding-left: 190px; }
.sem small { display: block; width: auto; }
.p { position: absolute; left: 0; bottom: 14px; display: grid; gap: 6px; }
.i { width: 178px; border: 1.5px solid var(--ink); border-left: 0; border-radius: 0 14px 14px 0; background: var(--surface); justify-content: space-between; flex-direction: row-reverse; padding-right: 10px; transform: translateX(-136px); transition: transform 170ms steps(5, end) calc(var(--i) * 60ms); }
.i:hover { background: var(--sunken); }
.i[aria-current] { background: var(--accent); color: var(--accent-ink); }
.box[data-on] .i { transform: none; }${RM}`,
      js: couche,
    },
    {
      id: 'poignee', name: 'Poignée', idea: 'Se tire du doigt et suit la main ; lâché à mi-chemin, il finit seul.',
      html: `<div class="box">${page('')}<nav class="p" tabindex="-1" aria-label="Lieux"><div class="z">${nav}</div><button class="h" aria-label="Tirer le menu" aria-expanded="false"><i></i></button></nav></div>`,
      css: `${BASE}${PCSS}${NAVCSS}
.fond { padding-left: 48px; }
.p { --x: 0; position: absolute; inset: 0 auto 0 -200px; width: 200px; background: var(--sunken); border-right: 2px solid var(--ink); transform: translateX(calc(var(--x) * 200px)); transition: transform 240ms cubic-bezier(.4, 0, .2, 1); }
.p:has(.h[aria-expanded=true]) { transition: transform 420ms ${SPR}; }
.box .p[data-tire] { transition: none; }
.p::before { content: ""; position: absolute; inset: 0 100% 0 -40px; background: inherit; }
.z { padding: 60px 0 0; }
.h { position: absolute; left: 100%; top: 50%; display: grid; place-items: center; width: 44px; height: 96px; margin-top: -48px; padding: 0 12px 0 0; border: 0; background: none; cursor: grab; touch-action: none; }
.h i { width: 24px; height: 84px; border-radius: 0 12px 12px 0; background: linear-gradient(90deg, transparent 9px, var(--surface) 0 11px, transparent 0 14px, var(--surface) 0 16px, transparent 0) 0 50% / 100% 30px no-repeat, var(--ink); }${RM}`,
      js(root) {
        const box = root.querySelector('.box'), p = root.querySelector('.p'), h = root.querySelector('.h'), z = root.querySelector('.z');
        let on = false, x0 = null, moved = 0;
        const set = (v) => { on = v; p.style.setProperty('--x', +v); h.setAttribute('aria-expanded', v); z.inert = !v; };
        set(false);
        const timer = setTimeout(() => set(true), 350);
        h.addEventListener('pointerdown', (e) => { clearTimeout(timer); x0 = e.clientX; moved = 0; h.setPointerCapture(e.pointerId); });
        h.addEventListener('pointermove', (e) => {
          if (x0 === null) return;
          moved = e.clientX - x0;
          if (Math.abs(moved) < 4) return;
          p.dataset.tire = '';
          p.style.setProperty('--x', Math.min(1.04, Math.max(0, on + moved / 200)));
        });
        const end = () => { if (x0 === null) return; x0 = null; delete p.dataset.tire; if (Math.abs(moved) >= 4) set(on ? moved > -60 : moved > 60); };
        h.addEventListener('pointerup', end);
        h.addEventListener('pointercancel', end);
        h.addEventListener('click', () => { clearTimeout(timer); if (Math.abs(moved) < 4) set(!on); moved = 0; });
        z.addEventListener('click', (e) => { const i = e.target.closest('.i'); if (i) root.querySelectorAll('.i').forEach((y) => (y === i ? y.setAttribute('aria-current', 'page') : y.removeAttribute('aria-current'))); });
        box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && on) { set(false); h.focus(); } });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'capsule', name: 'Capsule', idea: 'Un rond posé dans le coin s’étire en colonne d’icônes, puis se remet en boule.',
      html: `<div class="box">${page('')}<div class="cap"><button class="ouvre" aria-label="Menu"><i></i></button><nav class="p" tabindex="-1" aria-label="Lieux">${nav}</nav></div></div>`,
      css: `${BASE}${PCSS}${NAVCSS}
.fond { padding-left: 84px; }
.sem li { padding-left: 76px; text-indent: -76px; }
.sem small { text-indent: 0; }
.cap { position: absolute; left: 14px; top: 14px; width: 56px; height: 56px; border-radius: 28px; background: var(--accent); color: var(--accent-ink); overflow: hidden; transition: height 240ms cubic-bezier(.4, 0, .2, 1); }
.box[data-on] .cap { height: 268px; transition: height 560ms ${SPR}; }
.ouvre { display: grid; place-items: center; width: 56px; height: 56px; padding: 0; border: 0; background: none; cursor: pointer; }
.ouvre i, .ouvre i::after { display: block; width: 20px; height: 2.5px; background: currentColor; transition: transform 240ms var(--ease); }
.ouvre i { box-shadow: 0 -7px 0 currentColor; }
.ouvre i::after { content: ""; transform: translateY(7px); }
.box[data-on] .ouvre i { transform: rotate(45deg); box-shadow: none; }
.box[data-on] .ouvre i::after { transform: rotate(-90deg); }
.i { width: 44px; min-height: 44px; margin: 0 6px 6px; padding: 0; justify-content: center; border-radius: 50%; }
.i span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.i[aria-current] { background: var(--accent-ink); color: var(--accent); }
.cap :focus-visible { outline-color: var(--accent-ink); outline-offset: -5px; }${RM}`,
      js: couche,
    },
    {
      id: 'eventail', name: 'Éventail', idea: 'Les lieux se déploient en arc autour du coin, tous à la même distance du pouce.',
      html: `<div class="box">${page('')}<div class="voile"></div><nav class="p" tabindex="-1" aria-label="Lieux">${nav}</nav><button class="ouvre" aria-label="Menu">${IC.plus}</button></div>`,
      css: `${BASE}${PCSS}${NAVCSS}
.fond { padding-top: 74px; }
.voile { position: absolute; left: 0; top: 0; pointer-events: none; width: 600px; height: 600px; margin: -300px 0 0 -300px; border-radius: 50%; background: var(--sunken); border: 2px solid var(--ink); transform: scale(.08); opacity: 0; transition: transform 260ms cubic-bezier(.5, 0, .7, .4), opacity 40ms 220ms; }
.box[data-on] .voile { opacity: 1; transform: none; pointer-events: auto; transition: transform 380ms var(--ease), opacity 40ms; }
.ouvre { position: absolute; left: 10px; top: 10px; display: grid; place-items: center; width: 52px; height: 52px; padding: 0; border: 0; border-radius: 50%; background: var(--ink); color: var(--surface); cursor: pointer; transition: transform 380ms var(--ease); }
.box[data-on] .ouvre { transform: rotate(135deg); }
.i { --a: calc(var(--i) * 26deg + 3deg); position: absolute; left: 0; top: 0; flex-direction: column; justify-content: center; gap: 3px; width: 88px; min-height: 58px; padding: 0; border-radius: var(--r); font-size: 14px; opacity: 0; transform: rotate(-70deg) translate(190px); transform-origin: 0 0; transition: transform 240ms ease-in, opacity 90ms 60ms; }
.box[data-on] .i { opacity: 1; transition: transform 460ms cubic-bezier(.2, 1.3, .4, 1) calc(var(--i) * 35ms), opacity 120ms calc(110ms + var(--i) * 45ms); transform: translate(calc(cos(var(--a)) * 196px - 26px), calc(sin(var(--a)) * 206px - 4px)); }
.i[aria-current] svg { stroke-width: 2.8; }${RM}`,
      js: couche,
    },
    {
      id: 'paravent', name: 'Paravent', idea: 'Se déplie en deux pans comme un carton : on voit d’où il vient et où il se range.',
      html: `<div class="box">${page()}<nav class="p" tabindex="-1" aria-label="Lieux"><div class="v a">${LIEUX.map(([i, l], n) => `<button class="i"${n === 1 ? ' aria-current="page"' : ''} aria-label="${l}">${IC[i]}</button>`).join('')}</div><div class="v b" aria-hidden="true">${LIEUX.map(([, l]) => `<span>${l}</span>`).join('')}</div></nav></div>`,
      css: `${BASE}${PCSS}${NAVCSS}
.p { position: absolute; inset: 0 auto 0 0; perspective: 700px; pointer-events: none; }
.v { position: absolute; top: 0; height: 330px; padding-top: 66px; background: var(--sunken); backface-visibility: hidden; transition: transform 420ms cubic-bezier(.3, 0, .2, 1); }
.a { left: 0; width: 64px; border-right: 1px dashed var(--muted); transform-origin: 0 50%; transform: rotateY(-91deg); transition-delay: 180ms; pointer-events: auto; }
.b { left: 64px; width: 126px; border-right: 1.5px solid var(--ink); transform-origin: 0 50%; transform: rotateY(-179deg); }
.b span { display: flex; align-items: center; height: 52px; padding-left: 12px; }
.i { min-height: 52px; justify-content: center; }
.i[aria-current] { color: var(--surface); background: var(--ink); }
.box[data-on] .a { transform: none; transition-delay: 0ms; }
.box[data-on] .b { transform: none; transition-delay: 200ms; }
.box:has(.fond .ouvre) .fond .ouvre { position: relative; }
.box[data-on] .fond { padding-left: 206px; }
.fond { transition: padding 420ms cubic-bezier(.3, 0, .2, 1); }
.box[data-on] .sem small { display: block; }${RM}`,
      js: couche,
    },
  ],
};

/* ---------- Tiroir ---------- */
const ING = [['Badges', '6'], ['Projecteur', '1'], ['Feutres', '12'], ['Carnets', '8']];
const ing = `<ul class="g">${ING.map(([n, q], i) => `<li style="--i:${i}"><label><input type="checkbox"><span>${n}</span><b>${q}</b></label></li>`).join('')}</ul>`;
const GCSS = `
.g label { display: flex; align-items: center; gap: 10px; min-height: 44px; border-top: 1px solid var(--line); cursor: pointer; }
.g li:first-child label { border: 0; }
.g span { flex: 1; }
.g input { width: 20px; height: 20px; margin: 0; accent-color: var(--ink); }
.g label:has(:checked) span { text-decoration: line-through; color: var(--muted); }
.t { display: flex; align-items: center; justify-content: space-between; }`;
const etape = (btn = '<button class="k ouvre">Éléments</button>') => `<div class="fond"><small>Étape 2 sur 6</small><p class="gd">Installe le projecteur et teste le son avant la séance.</p>${btn}</div>`;
const ECSS = `
.fond { position: absolute; inset: 0; padding: 18px 16px; background: var(--surface); }
.fond small { font-size: 14px; color: var(--muted); }
.fond .gd { margin: 6px 0 16px; font-size: 22px; line-height: 1.25; font-weight: 600; }`;
const tiroir = {
  id: 'tiroir', name: 'Tiroir', size: 'm',
  spec: 'Les éléments pendant la préparation. Il glisse depuis le bord en 220 ms, avec un voile.',
  trigger: 'ouvre avec « Éléments », coche une ligne, ferme avec Échap',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Descend du haut de l’écran sur un voile.',
      html: `<div class="box">${etape()}<div class="voile"></div><div class="p" role="dialog" aria-label="Éléments" tabindex="-1"><div class="t"><h4>Éléments</h4><button class="f" aria-label="Fermer">×</button></div>${ing}</div></div>`,
      css: `${BASE}${ECSS}${VOILE}${GCSS}
.p { position: absolute; inset: 0 0 auto; padding: 8px 14px 10px; background: var(--surface); border-bottom: 1px solid var(--line); transform: translateY(-101%); transition: transform 220ms var(--ease); }
.box[data-on] .p { transform: none; }${RM}`,
      js: couche,
    },
    {
      id: 'trois-hauteurs', name: 'Trois hauteurs', idea: 'Monte du bas et s’arrête où tu veux : un aperçu, la moitié, tout.',
      html: `<div class="box">${etape('')}<div class="p" role="region" aria-label="Éléments"><button class="h" aria-label="Éléments : changer la hauteur"><i></i><b>4 éléments</b></button><div class="z">${ing}</div></div></div>`,
      css: `${BASE}${ECSS}${GCSS}
.p { --y: 330px; position: absolute; inset: 0 0 auto; height: 330px; background: var(--sunken); border-top: 1px solid var(--muted); border-radius: 20px 20px 0 0; transform: translateY(var(--y)); transition: transform 440ms cubic-bezier(.2, .9, .25, 1.06); }
.p[data-tire] { transition: none; }
.h { display: grid; justify-items: center; align-content: center; gap: 8px; width: 100%; height: 60px; border: 0; border-radius: 20px 20px 0 0; background: none; cursor: grab; touch-action: none; }
.h i { width: 44px; height: 5px; border-radius: 3px; background: var(--muted); }
.h:focus-visible { outline-offset: -5px; }
.z { padding: 0 16px; }${RM}`,
      js(root) {
        const p = root.querySelector('.p'), h = root.querySelector('.h'), z = root.querySelector('.z'), stops = [270, 176, 62];
        let n = 0, y0 = null, moved = 0;
        const set = (k) => { n = k; p.style.setProperty('--y', `${stops[k]}px`); h.setAttribute('aria-expanded', k > 0); z.inert = k === 0; };
        set(0);
        const timer = setTimeout(() => set(1), 500);
        h.addEventListener('pointerdown', (e) => { clearTimeout(timer); y0 = e.clientY; moved = 0; h.setPointerCapture(e.pointerId); });
        h.addEventListener('pointermove', (e) => {
          if (y0 === null) return;
          moved = e.clientY - y0;
          if (Math.abs(moved) < 4) return;
          p.dataset.tire = '';
          p.style.setProperty('--y', `${Math.min(280, Math.max(50, stops[n] + moved))}px`);
        });
        const end = () => {
          if (y0 === null) return;
          y0 = null; delete p.dataset.tire;
          if (Math.abs(moved) < 4) return;
          const y = stops[n] + moved * 1.2;
          set(stops.reduce((b, s, k) => (Math.abs(s - y) < Math.abs(stops[b] - y) ? k : b), 0));
        };
        h.addEventListener('pointerup', end);
        h.addEventListener('pointercancel', end);
        h.addEventListener('click', () => { clearTimeout(timer); if (Math.abs(moved) < 4) set((n + 1) % 3); moved = 0; });
        p.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') { set(0); h.focus(); }
          if (e.target === h && e.key === 'ArrowUp') { e.preventDefault(); set(Math.min(2, n + 1)); }
          if (e.target === h && e.key === 'ArrowDown') { e.preventDefault(); set(Math.max(0, n - 1)); }
        });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'ticket', name: 'Ticket', idea: 'S’imprime ligne par ligne depuis le haut, comme un ticket de caisse.',
      html: `<div class="box">${etape()}<div class="p" role="dialog" aria-label="Éléments" tabindex="-1"><div class="t"><h4>À sortir</h4><button class="f" aria-label="Fermer">×</button></div>${ing}</div></div>`,
      css: `${BASE}${ECSS}${GCSS}
.p { position: absolute; top: 0; right: 14px; width: 212px; padding: 6px 14px 22px; background: var(--ink); color: var(--surface); clip-path: polygon(0 0, 100% 0, 100% 96%, 93.75% 100%, 87.5% 96%, 81.25% 100%, 75% 96%, 68.75% 100%, 62.5% 96%, 56.25% 100%, 50% 96%, 43.75% 100%, 37.5% 96%, 31.25% 100%, 25% 96%, 18.75% 100%, 12.5% 96%, 6.25% 100%, 0 96%); transform: translateY(-101%); transition: transform 160ms ease-in; }
.box[data-on] .p { transform: none; transition: transform 640ms steps(7, end); }
.g label { border-top: 1px dashed color-mix(in srgb, var(--surface) 50%, transparent); font-variant-numeric: tabular-nums; }
.g input { accent-color: var(--surface); }
.g label:has(:checked) span { color: inherit; opacity: .75; }
.p :focus-visible { outline-color: var(--surface); outline-offset: -3px; }${RM}`,
      js: couche,
    },
    {
      id: 'a-cote', name: 'À côté', idea: 'Pas de voile : l’étape se serre à gauche et reste lisible pendant que tu coches.',
      html: `<div class="box">${etape()}<div class="p" role="region" aria-label="Éléments" tabindex="-1">${ing}<button class="f mot">Fermer</button></div></div>`,
      css: `${BASE}${ECSS}${GCSS}
.fond { right: 0; left: 0; transition: right 340ms cubic-bezier(.45, 0, .15, 1); }
.fond .gd { font-size: 19px; }
.box[data-on] .fond { right: 158px; }
.p { position: absolute; inset: 0 0 0 auto; width: 158px; padding: 10px 12px; border-left: 1.5px solid var(--ink); transform: translateX(101%); transition: transform 340ms cubic-bezier(.45, 0, .15, 1); }
.box[data-on] .p { transform: none; }
.g label { font-size: 14px; min-height: 52px; gap: 8px; }
.mot { width: 100%; margin-top: 10px; border: 1.5px solid var(--ink); font-size: 15px; font-weight: 600; }
.box[data-on] .ouvre { visibility: hidden; }${RM}`,
      js: couche,
    },
    {
      id: 'meuble', name: 'Vrai tiroir', idea: 'Une façade avec sa poignée : on la tire, elle pèse, et le contenu ballotte à l’arrêt.',
      html: `<div class="box">${etape('')}<div class="p"><button class="ouvre"><i></i>Éléments</button><div class="z" data-inerte>${ing}</div></div></div>`,
      css: `${BASE}${ECSS}${GCSS}
.box { height: 380px; }
.fond .gd { font-size: 18px; }
.p { position: absolute; inset: auto 8px 0; height: 254px; transform: translateY(192px); transition: transform 520ms cubic-bezier(.6, 0, .25, 1.12); }
.box[data-on] .p { transform: none; }
.ouvre { position: relative; z-index: 1; display: grid; justify-items: center; align-content: center; gap: 7px; width: 100%; height: 62px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--accent); color: var(--accent-ink); font-weight: 700; cursor: pointer; }
.ouvre i { width: 76px; height: 8px; border-radius: 4px; background: var(--accent-ink); }
.z { height: 192px; margin: 0 10px; padding: 6px 12px; border: 2px solid var(--ink); border-block: 0; background: var(--sunken); overflow: hidden; }
.box[data-on] .g li { animation: b 620ms 260ms ease-out both; }
@keyframes b { 0% { transform: translateY(14px); } 35% { transform: translateY(-7px); } 65% { transform: translateY(3px); } 100% { transform: none; } }${RM}`,
      js: couche,
    },
    {
      id: 'trois-tiroirs', name: 'Trois fiches', idea: 'Éléments, outils et notes empilés comme des fiches : on relève celle qu’on veut.',
      html: `<div class="box">${etape('')}${[['Éléments', '6 badges, 1 projecteur, 12 feutres, 8 carnets.'], ['Outils', 'Un paperboard, une rallonge, un adaptateur vidéo.'], ['Mes notes', 'La dernière fois, dix minutes de plus pour les questions.']].map(([t, x], i) => `<section class="p" style="--j:${i}"><button class="o" aria-expanded="false">${t}</button><p>${x}</p></section>`).join('')}</div>`,
      css: `${BASE}${ECSS}
.fond .gd { font-size: 19px; }
.box { height: 380px; }
.p { position: absolute; left: calc(var(--j) * 6px); right: calc(12px - var(--j) * 6px); top: calc(236px + var(--j) * 48px); height: 200px; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: 12px 12px 0 0; background: var(--surface); transition: transform 300ms cubic-bezier(.3, 1.5, .5, 1); }
.p:nth-of-type(2) { background: var(--sunken); }
.p[data-haut] { transform: translateY(-112px); }
.p .o { width: 100%; height: 48px; padding: 0 16px; border: 0; border-radius: 12px 12px 0 0; background: none; font-weight: 700; text-align: left; cursor: pointer; }
.p .o[aria-expanded=true] { background: var(--accent); color: var(--accent-ink); }
.p .o:focus-visible { outline-offset: -5px; }
.p p { padding: 14px 16px; }${RM}`,
      js(root) {
        const box = root.querySelector('.box'), o = [...root.querySelectorAll('.o')];
        let n = -1;
        const set = (k) => { n = k; o.forEach((b, i) => { b.setAttribute('aria-expanded', i === k); b.parentElement.toggleAttribute('data-haut', i <= k); b.nextElementSibling.inert = i !== k; }); };
        set(-1);
        const timer = setTimeout(() => set(0), 400);
        o.forEach((b, i) => b.addEventListener('click', () => { clearTimeout(timer); set(i === n ? -1 : i); }));
        box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && n >= 0) { const b = o[n]; set(-1); b.focus(); } });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'battants', name: 'Deux battants', idea: 'Deux portes de placard se referment net : ce qu’on distribue à gauche, ce qu’on branche à droite.',
      html: `<div class="box">${etape()}<div class="p" role="dialog" aria-label="Éléments et outils" tabindex="-1"><div class="v a"><h4>Éléments</h4><p>Badges<br>Projecteur<br>Feutres<br>Carnets</p></div><div class="v b"><h4>Outils</h4><p>Paperboard<br>Rallonge<br>Adaptateur</p></div><button class="f">×<span>Fermer</span></button></div></div>`,
      css: `${BASE}${ECSS}
.p { position: absolute; inset: 0; }
.v { position: absolute; top: 0; bottom: 0; width: 50%; padding: 22px 16px; background: var(--ink); color: var(--surface); transition: transform 170ms cubic-bezier(.5, 0, 1, .8); }
.v h4 { margin-bottom: 14px; }
.v p { font-size: 16px; line-height: 2; }
.a { left: 0; border-right: 1px solid var(--surface); transform: translateX(-101%); }
.b { right: 0; border-left: 1px solid var(--surface); transform: translateX(101%); }
.box[data-on] .v { transform: none; }
.p .f { position: absolute; left: 50%; bottom: 16px; width: 60px; height: 60px; margin-left: -30px; border-radius: 50%; background: var(--surface); transform: scale(0); transition: transform 80ms; }
.box[data-on] .f { transform: none; transition: transform 160ms 170ms cubic-bezier(.2, 1.6, .5, 1); }
.f span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }${RM}`,
      js: couche,
    },
    {
      id: 'bande', name: 'Bande basse', idea: 'Les éléments arrivent de la droite comme sur un tapis roulant ; l’étape reste entière au-dessus.',
      html: `<div class="box">${etape()}<div class="p" role="region" aria-label="Éléments" tabindex="-1"><div class="r">${ING.map(([n, q], i) => `<label style="--i:${i}"><input type="checkbox"><b>${n}</b><span>${q}</span></label>`).join('')}</div></div></div>`,
      css: `${BASE}${ECSS}
.p { position: absolute; inset: auto 0 0; background: var(--sunken); clip-path: inset(0 0 0 100%); transition: clip-path 260ms cubic-bezier(.5, 0, .8, .5); }
.box[data-on] .p { clip-path: inset(0); transition: clip-path 260ms cubic-bezier(.2, .7, .3, 1); }
.box[data-on] .r label { transform: none; transition: transform 420ms cubic-bezier(.2, .8, .3, 1) calc(var(--i) * 70ms), opacity 300ms; }
.r { display: flex; gap: 10px; padding: 14px; overflow-x: auto; }
.r label { position: relative; flex: none; display: grid; align-content: center; width: 98px; height: 72px; padding: 0 12px; border-radius: var(--r); background: var(--surface); cursor: pointer; transform: translateX(380px); transition: transform 260ms cubic-bezier(.5, 0, .8, .5), opacity 300ms; }
.r span { font-size: 14px; color: var(--muted); }
.r input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; appearance: none; border: 1px solid var(--muted); border-radius: inherit; cursor: pointer; }
.r :checked { border: 2.5px solid var(--ink); }
.r label:has(:checked) b { text-decoration: line-through 2px; }${RM}`,
      js: couche,
    },
  ],
};

/* ---------- Fenêtre ---------- */
const NIV = ['Moi seul', 'Mes contacts', 'Tout le monde'];
const radios = `<div class="q" role="radiogroup" aria-label="Qui peut voir">${NIV.map((n, i) => `<label><input type="radio" name="qui"${i === 1 ? ' checked' : ''}> ${n}</label>`).join('')}</div>`;
const FCSS = `
.q label { display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; }
.q input { width: 20px; height: 20px; margin: 0; accent-color: var(--ink); }
.t { display: flex; align-items: center; justify-content: space-between; }
.p .k { width: 100%; margin-top: 8px; }`;
const fiche = (b = '<button class="k ouvre">Partager</button>') => `<div class="fond"><div class="t">${b}</div><h4>Guide d’accueil</h4><p class="valeur">Visible par mes contacts</p><p class="x">Pour 4 personnes. Préparation 20 min, relecture 40 min.</p><p class="x">Présente l’équipe et les outils. Garde dix minutes pour les questions, puis ouvre les accès.</p></div>`;
const FFCSS = `
.box { height: 350px; }
.fond { position: absolute; inset: 0; padding: 12px 16px; background: var(--surface); }
.fond .t { display: flex; justify-content: flex-end; }
.fond h4 { margin: 14px 0 4px; font-size: 26px; }
.valeur { color: var(--muted); }
.fond .x { margin-top: 12px; }`;
const dedans = `<div class="t"><h4>Partager</h4><button class="f" aria-label="Fermer">×</button></div>${radios}<button class="k" data-dit="Lien copié">Copier le lien</button>`;
const dlg = (x = dedans) => `<div class="p" role="dialog" aria-label="Partager" tabindex="-1">${x}</div>`;
const fenetre = {
  id: 'fenetre', name: 'Fenêtre centrée', size: 'm',
  spec: 'Le partage d’une fiche : titre, fermer, niveaux en boutons radio, copier le lien. Au centre, sur un voile sombre.',
  trigger: 'ouvre avec « Partager », ferme avec Échap ou à côté',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Apparaît en fondu au milieu, la page s’assombrit.',
      html: `<div class="box">${fiche()}<div class="voile"></div>${dlg()}</div>`,
      css: `${BASE}${FFCSS}${VOILE}${FCSS}
.voile { transition-duration: 160ms; }
.p { position: absolute; left: 50%; top: 50%; width: 256px; margin-left: -128px; padding: 8px 14px 14px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); translate: 0 -50%; opacity: 0; transition: opacity 160ms; }
.box[data-on] .p { opacity: 1; }${RM}`,
      js: couche,
    },
    {
      id: 'du-bouton', name: 'Sort du bouton', idea: 'Le bouton s’agrandit et devient la fenêtre : on sait d’où elle vient et où elle retourne.',
      html: `<div class="box">${fiche('<button class="k plein ouvre">Partager</button>')}<div class="voile"></div>${dlg()}</div>`,
      css: `${BASE}${FFCSS}${VOILE}${FCSS}
.voile { background: color-mix(in srgb, var(--surface) 78%, transparent); }
.p { position: absolute; right: 16px; top: 12px; width: 256px; padding: 8px 14px 14px; border: 2px solid var(--accent); border-radius: var(--r); background: var(--surface); clip-path: inset(0 0 calc(100% - 44px) calc(100% - 96px) round var(--r)); opacity: 0; transition: clip-path 260ms cubic-bezier(.5, 0, .2, 1), opacity 60ms 200ms; }
.p::before { content: ""; position: absolute; inset: 0; background: var(--accent); pointer-events: none; transition: opacity 200ms; }
.box[data-on] .p { clip-path: inset(0 round var(--r)); opacity: 1; transition: clip-path 460ms cubic-bezier(.3, 1.25, .4, 1), opacity 1ms; }
.box[data-on] .p::before { opacity: 0; }${RM}`,
      js: couche,
    },
    {
      id: 'pancarte', name: 'Pancarte', idea: 'Accrochée à deux ficelles, elle tombe, se balance et s’immobilise.',
      html: `<div class="box">${fiche()}<div class="voile"></div>${dlg()}</div>`,
      css: `${BASE}${FFCSS}${VOILE}${FCSS}
.p { position: absolute; left: 50%; top: 58px; width: 250px; margin-left: -125px; padding: 8px 14px 14px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); transform-origin: 50% -60px; translate: 0 -370px; transition: translate 240ms ease-in; }
.p::before { content: ""; position: absolute; left: 34px; right: 34px; bottom: 100%; height: 60px; border: solid color-mix(in srgb, var(--surface) 80%, var(--ink)); border-width: 0 2px; }
.box[data-on] .p { translate: 0 0; transition: translate 280ms cubic-bezier(.5, 0, 1, .7); animation: s 760ms 280ms ease-in-out; }
@keyframes s { 0%, 100% { rotate: 0deg; } 20% { rotate: 5deg; } 45% { rotate: -3.4deg; } 68% { rotate: 1.6deg; } 86% { rotate: -.6deg; } }${RM}`,
      js: couche,
    },
    {
      id: 'enveloppe', name: 'Enveloppe', idea: 'La feuille monte d’une enveloppe : on comprend tout de suite que ça va partir chez quelqu’un.',
      html: `<div class="box">${fiche()}<div class="voile"></div><div class="dos"></div>${dlg()}<div class="dev"></div></div>`,
      css: `${BASE}${FFCSS}${VOILE}${FCSS}
.dos, .dev { position: absolute; left: 50%; bottom: 0; width: 280px; margin-left: -140px; pointer-events: none; transform: translateY(150px); transition: transform 300ms cubic-bezier(.4, 0, .2, 1); }
.dos { height: 130px; background: color-mix(in srgb, var(--accent) 62%, black); }
.dev { height: 112px; background: var(--accent); clip-path: polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%); }
.p { position: absolute; left: 50%; bottom: 14px; width: 252px; margin-left: -126px; padding: 6px 14px 88px; background: var(--surface); transform: translateY(350px); transition: transform 260ms ease-in; }
.box[data-on] :is(.dos, .dev) { transform: none; }
.box[data-on] .p { transform: none; transition: transform 620ms 220ms cubic-bezier(.2, .8, .2, 1); }
.box:not([data-on]) :is(.dos, .dev) { transition-delay: 160ms; }${RM}`,
      js: couche,
    },
    {
      id: 'entrouverte', name: 'Entrouverte', idea: 'La page s’ouvre en deux et la question est au milieu : rien ne recouvre rien.',
      html: `<div class="box">${dlg(`<div class="t"><h4>Qui peut la voir ?</h4><button class="f" aria-label="Fermer">×</button></div>${radios}`)}<div class="m haut">${fiche()}</div><div class="m bas" aria-hidden="true" inert>${fiche('<span class="k">Partager</span>')}</div></div>`,
      css: `${BASE}${FFCSS}${FCSS}
.fond h4 { margin-top: 2px; }
.fond .x + .x { position: absolute; inset: 190px 16px auto; margin: 0; }
.p { position: absolute; inset: 76px 0; padding: 10px 16px; background: var(--sunken); }
.m { position: absolute; inset: 0; pointer-events: none; transition: transform 230ms cubic-bezier(.7, 0, .1, 1); }
.haut { clip-path: inset(0 0 50%); }
.haut .fond { pointer-events: auto; border-bottom: 0; }
.bas { clip-path: inset(50% 0 0); }
.haut::after, .bas::after { content: ""; position: absolute; left: 0; right: 0; height: 2px; top: calc(50% - 2px); background: var(--ink); opacity: 0; }
.bas::after { top: 50%; }
.box[data-on] .m::after { opacity: 1; }
.box[data-on] .haut { transform: translateY(-99px); }
.box[data-on] .bas { transform: translateY(99px); }
.box[data-on] .haut .fond { pointer-events: none; }${RM}`,
      js: couche,
    },
    {
      id: 'question', name: 'Une seule question', idea: 'Pas de bouton à valider : une bande traverse l’écran et chaque réponse suffit.',
      html: `<div class="box">${fiche()}<div class="voile"></div>${dlg(`<h4>Qui peut voir cette fiche ?</h4><div class="rep"><button data-pose="Visible par moi seul">Moi</button><button data-pose="Visible par mes contacts">Mes contacts</button><button data-pose="Visible par tout le monde">Tous</button></div>`)}</div>`,
      css: `${BASE}${FFCSS}${VOILE}
.p { position: absolute; inset: 84px 0 auto; padding: 24px 16px 18px; background: var(--ink); color: var(--surface); clip-path: inset(50% 0 50% 0); transition: clip-path 180ms ease-in; }
.p h4 { font-size: 26px; letter-spacing: -.01em; margin-bottom: 18px; }
.rep { display: grid; grid-template-columns: 1fr 1.7fr 1fr; gap: 8px; }
.rep button { min-height: 52px; padding: 0 6px; border: 1.5px solid var(--surface); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.rep button:hover { background: var(--surface); color: var(--ink); }
.p :focus-visible { outline-color: var(--surface); }
.box[data-on] .p { clip-path: inset(0); animation: o 460ms cubic-bezier(.6, 0, .1, 1); }
@keyframes o { 0% { clip-path: inset(49.4% 100% 49.4% 0); } 45% { clip-path: inset(49.4% 0 49.4% 0); } 100% { clip-path: inset(0); } }${RM}`,
      js: couche,
    },
    {
      id: 'deux-temps', name: 'En deux temps', idea: 'La question d’abord, seule ; les réponses se déroulent dessous, puis l’envoi : la fenêtre change de taille.',
      html: `<div class="box">${fiche()}<div class="voile"></div>${dlg(`<div class="rang"><div class="pas"><h4>Avec qui ?</h4><button class="ch" data-q="Léa et Karim">Léa et Karim</button><button class="ch" data-q="La direction">La direction</button><button class="ch" data-q="Mes contacts">Mes contacts</button></div><div class="pas"><button class="ret">← Avec qui</button><h4 class="qui">La direction</h4><button class="k plein env">Envoyer</button></div></div>`)}</div>`,
      css: `${BASE}${FFCSS}${VOILE}
.p { position: absolute; left: 50%; top: 50%; width: 270px; height: 236px; margin-left: -135px; border-radius: calc(var(--r) * 2); background: var(--surface); translate: 0 -50%; overflow: hidden; opacity: 0; transition: opacity 60ms 160ms, height 200ms cubic-bezier(.5, 0, .3, 1); }
.box:not([data-on]) .p { height: 60px; }
.box[data-on] .p { opacity: 1; transition: opacity 60ms, height 420ms var(--d, 170ms) cubic-bezier(.3, 1.3, .4, 1); }
.p[data-pas="2"] { height: 184px; }
.rang { display: flex; width: 540px; transition: transform 360ms cubic-bezier(.5, 0, .1, 1); }
.p[data-pas="2"] .rang { transform: translateX(-270px); }
.pas { width: 270px; padding: 18px; }
.pas h4 { font-size: 22px; margin-bottom: 10px; }
.ch, .ret { display: block; min-height: 50px; width: 100%; padding: 0; border: 0; border-top: 1px solid var(--line); background: none; text-align: left; cursor: pointer; }
.ch::after { content: "›"; float: right; font-size: 20px; line-height: 1; transition: transform 140ms; }
.ch:hover::after { transform: translateX(4px); }
.ret { min-height: 44px; border: 0; }
.env { width: 100%; }${RM}`,
      js(root) {
        const box = root.querySelector('.box'), t = root.querySelector('.ouvre'), p = root.querySelector('.p'), fond = root.querySelector('.fond');
        const [a, b] = root.querySelectorAll('.pas'), qui = root.querySelector('.qui'), env = root.querySelector('.env');
        let later;
        const step = (n, focus) => { p.style.setProperty('--d', n === 2 || p.dataset.pas === '2' ? '0ms' : '170ms'); p.dataset.pas = n; a.inert = n !== 1; b.inert = n !== 2; if (focus) (n === 1 ? a : b).querySelector('button').focus({ preventScroll: true }); };
        const set = (on, focus = true) => {
          clearTimeout(later);
          box.toggleAttribute('data-on', on); t.setAttribute('aria-expanded', on); p.inert = !on; fond.inert = on;
          if (on) { env.textContent = 'Envoyer'; p.dataset.pas = 1; step(1, focus); } else if (focus) t.focus();
        };
        set(false, false);
        later = setTimeout(() => set(true, false), 350);
        t.addEventListener('click', () => set(true));
        a.addEventListener('click', (e) => { const c = e.target.closest('.ch'); if (c) { qui.textContent = c.dataset.q; step(2, true); } });
        root.querySelector('.ret').addEventListener('click', () => step(1, true));
        env.addEventListener('click', () => { env.textContent = 'Envoyée'; clearTimeout(later); later = setTimeout(() => { root.querySelector('.valeur').textContent = `Partagée avec ${qui.textContent}`; set(false); }, 700); });
        root.querySelector('.voile').addEventListener('click', () => set(false));
        box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.hasAttribute('data-on')) { e.stopPropagation(); if (p.dataset.pas === '2') step(1, true); else set(false); } });
        return () => clearTimeout(later);
      },
    },
    {
      id: 'tracee', name: 'Tracée', idea: 'Un trait dessine le cadre, puis le contenu s’y pose. La page pâlit, sans voile noir.',
      html: `<div class="box">${fiche()}<div class="voile"></div>${dlg(`<svg class="tr" aria-hidden="true"><rect x="1.5" y="1.5" width="265" height="245" pathLength="1"/></svg><div class="d">${dedans}</div>`)}</div>`,
      css: `${BASE}${FFCSS}${VOILE}${FCSS}
.voile { background: color-mix(in srgb, var(--surface) 80%, transparent); transition-duration: 420ms; }
.p { position: absolute; left: 50%; top: 50%; width: 268px; height: 248px; margin-left: -134px; translate: 0 -50%; }
.tr { position: absolute; inset: 0; width: 100%; height: 100%; }
.tr rect { fill: var(--surface); fill-opacity: 0; stroke: var(--ink); stroke-width: 3; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 260ms ease-in, fill-opacity 160ms; }
.box:not([data-on]) .tr { opacity: 0; transition: opacity 1ms 260ms; }
.box[data-on] .tr rect { stroke-dashoffset: 0; fill-opacity: 1; transition: stroke-dashoffset 480ms cubic-bezier(.5, 0, .2, 1), fill-opacity 200ms 280ms; }
.d { position: relative; padding: 10px 16px; opacity: 0; transition: opacity 100ms; }
.box[data-on] .d { opacity: 1; transition: opacity 200ms 340ms; }${RM}`,
      js: couche,
    },
  ],
};

/* ---------- Palette ---------- */
const RES = [['Guide d’accueil', 'Fiche', '1 h, pour 4 personnes'], ['Guide des outils', 'Fiche', '1 h 20, pour 6 personnes'], ['Mardi matin', 'Planning', 'Guide d’accueil, prévu pour 4'], ['Guides imprimés', 'Fournitures', '10 exemplaires, en stock'], ['Commande du samedi', 'Fournitures', '12 articles, 4 cochés'], ['Guider une démo', 'Fiche', '45 min, pour 6 personnes']];
const opt = ([n, k, plusd], i) => `<li class="o" role="option" id="o${i}" data-nom="${n}" data-plus="${plusd}"><b>${n}</b><small>${k}</small></li>`;
const opts = RES.map(opt).join('');
const champ = (ph = 'Fiche, jour, article') => `<input class="q" type="text" role="combobox" aria-expanded="true" aria-controls="res" aria-autocomplete="list" aria-label="Chercher partout" placeholder="${ph}" autocomplete="off" spellcheck="false">`;
const liste = (x = opts) => `<ul class="res" id="res" role="listbox" aria-label="Résultats">${x}</ul><p class="rien" role="status" hidden>Aucun résultat</p>`;
const barre = '<button class="ouvre bar"><span>Chercher</span><kbd>/</kbd></button>';
const cherche = (b = barre) => `<div class="fond">${b}<h4>Ta semaine</h4><p class="dit" role="status">Rien d’ouvert</p><ul class="sem">${SEM}</ul></div>`;
const PALCSS = `${PCSS}
.box { height: 360px; }
.bar { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 46px; padding: 0 12px; border: 1.5px solid var(--muted); border-radius: var(--r); background: var(--surface); color: var(--muted); text-align: left; cursor: text; }
kbd { min-width: 26px; padding: 1px 0; border: 1px solid var(--muted); border-radius: 4px; font: inherit; font-size: 14px; text-align: center; }
.dit { margin-bottom: 8px !important; color: var(--muted); }
.q { width: 100%; height: 48px; padding: 0 14px; border: 0; outline: 0; background: none; font-size: 17px; }
.q::placeholder { color: var(--muted); opacity: 1; }
.o { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; padding: 0 14px; cursor: pointer; }
.o b { font-weight: 500; }
.o small { font-size: 14px; color: var(--muted); }
.rien { padding: 16px 14px !important; }`;
const palet = {
  id: 'palette', name: 'Palette de recherche', size: 'm',
  spec: 'S’ouvre par le champ d’en-tête ou « / » : voile, champ, résultats avec indice à droite, « Voir tous les résultats ».',
  trigger: 'ouvre, tape « guide », flèches, Entrée ; Échap ferme',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une fenêtre au milieu, la liste sous le champ.',
      html: `<div class="box">${cherche()}<div class="voile"></div><div class="p" role="dialog" aria-label="Recherche rapide">${champ()}${liste()}<button class="tout">Voir tous les résultats</button></div></div>`,
      css: `${BASE}${PALCSS}${VOILE}
.voile { transition-duration: 160ms; }
.p { position: absolute; inset: 22px 14px auto; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); opacity: 0; transition: opacity 160ms; }
.box[data-on] .p { opacity: 1; }
.res { max-height: 176px; overflow: auto; border-block: 1px solid var(--line); }
.o[aria-selected=true] { background: var(--sunken); }
.tout { width: 100%; min-height: 46px; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }${RM}`,
      js: palette,
    },
    {
      id: 'champ-deplie', name: 'Le champ s’ouvre', idea: 'Pas de fenêtre : le champ où tu as cliqué s’allonge vers le bas, sans déplacer ton regard.',
      html: `<div class="box">${cherche()}<div class="p" role="dialog" aria-label="Recherche rapide">${champ()}${liste()}</div></div>`,
      css: `${BASE}${PALCSS}
.p { position: absolute; inset: 12px 14px auto; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); clip-path: inset(0 0 calc(100% - 46px) 0 round var(--r)); opacity: 0; transition: clip-path 240ms cubic-bezier(.5, 0, .2, 1), opacity 80ms 180ms; }
.box[data-on] .p { clip-path: inset(0 round var(--r)); opacity: 1; transition: clip-path 420ms cubic-bezier(.2, .9, .2, 1), opacity 1ms; }
.q { height: 44px; padding: 0 10px; }
.res { max-height: 266px; overflow: auto; border-top: 2px solid var(--ink); }
.o { padding: 0 10px; }
.o[aria-selected=true] { background: var(--ink); color: var(--surface); }
.o[aria-selected=true] small { color: inherit; }${RM}`,
      js: palette,
    },
    {
      id: 'en-grand', name: 'En très grand', idea: 'Tout l’écran, un mot énorme : on lit ce qu’on tape à deux mètres du bureau.',
      html: `<div class="box">${cherche()}<div class="p" role="dialog" aria-label="Recherche rapide">${champ('guide…')}${liste()}<button class="f" aria-label="Fermer">×</button></div></div>`,
      css: `${BASE}${PALCSS}
.p { position: absolute; inset: 0; padding: 16px; background: var(--accent); color: var(--accent-ink); clip-path: inset(0 0 100% 0); transition: clip-path 120ms steps(3, jump-start); }
.box[data-on] .p { clip-path: inset(0); }
.q { height: 68px; padding: 0 44px 0 0; font-size: 46px; font-weight: 800; letter-spacing: -.03em; caret-color: currentColor; border-bottom: 4px solid currentColor; }
.q::placeholder { color: inherit; opacity: .6; }
.res { height: 240px; margin-top: 10px !important; overflow: hidden; }
.o { min-height: 46px; padding: 0; justify-content: flex-start; font-size: 22px; }
.o b { font-weight: 600; }
.o small { display: none; }
.o[aria-selected=true]::before { content: "→"; font-weight: 700; }
.p .f { position: absolute; right: 8px; top: 24px; font-size: 28px; }
.p :focus-visible { outline-color: currentColor; }
.p .q:focus-visible { outline: 0; }${RM}`,
      js: palette,
    },
    {
      id: 'apercu', name: 'Avec aperçu', idea: 'La fiche s’affiche à côté pendant que tu descends la liste : on vérifie sans ouvrir.',
      html: `<div class="box">${cherche()}<div class="voile"></div><div class="p" role="dialog" aria-label="Recherche rapide">${champ()}<div class="deux"><div class="g">${liste()}</div><div class="vue"></div></div></div></div>`,
      css: `${BASE}${PALCSS}${VOILE}
.p { position: absolute; inset: auto 0 0; height: 306px; border-top: 2px solid var(--ink); background: var(--surface); transform: translateY(101%); transition: transform 340ms cubic-bezier(.3, 0, .1, 1); }
.box[data-on] .p { transform: none; }
.deux { display: grid; grid-template-columns: 1fr 118px; height: 256px; border-top: 1px solid var(--line); }
.g { min-width: 0; }
.res { height: 256px; overflow: auto; }
.o { min-height: 46px; }
.o b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.o small { display: none; }
.o[aria-selected=true] { background: var(--sunken); }
.o[aria-selected=true] b { font-weight: 700; }
.vue { display: grid; align-content: start; gap: 8px; padding: 14px 12px; background: var(--sunken); font-size: 14px; }
.vue > * { animation: v 260ms var(--ease); }
.vue b { font-size: 18px; line-height: 1.15; }
@keyframes v { from { opacity: 0; transform: translateX(-8px); } }${RM}`,
      js: palette,
    },
    {
      id: 'tuiles', name: 'En tuiles', idea: 'Six réponses en carreaux, à viser du pouce ; elles sautent en place.',
      html: `<div class="box">${cherche()}<div class="voile"></div><div class="p" data-cols="2" role="dialog" aria-label="Recherche rapide">${champ()}${liste(RES.map((r, i) => opt(r, i).replace('class="o"', `class="o" style="--i:${i}"`)).join(''))}</div></div>`,
      css: `${BASE}${PALCSS}${VOILE}
.voile { background: var(--sunken); }
.p { position: absolute; inset: 12px 12px auto; }
.q { border: 2px solid var(--ink); border-radius: 24px; background: var(--surface); padding: 0 18px; opacity: 0; transition: opacity 100ms; }
.box[data-on] .q { opacity: 1; }
.res { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px !important; }
.o { flex-direction: column-reverse; align-items: flex-start; justify-content: center; gap: 2px; min-height: 84px; padding: 0 12px; border: 2px solid transparent; border-radius: calc(var(--r) + 4px); background: var(--surface); line-height: 1.2; opacity: 0; transform: scale(.6); transition: transform 130ms ease-in, opacity 70ms 60ms; }
.o b { font-weight: 700; }
.o[aria-selected=true] { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, var(--surface)); }
.box[data-on] .o { opacity: 1; transform: none; transition: none; animation: t 420ms ${SPR} calc(var(--i) * 40ms) backwards; }
@keyframes t { from { opacity: 0; transform: scale(.6); } 8% { opacity: 1; } }
.rien { border-radius: var(--r); background: var(--surface); margin-top: 8px !important; }${RM}`,
      js: palette,
    },
    {
      id: 'ligne', name: 'Qui complète', idea: 'Une ligne en bas finit ton mot à ta place ; Tab accepte, Entrée ouvre.',
      html: `<div class="box">${cherche()}<div class="p" role="dialog" aria-label="Recherche rapide">${liste()}<div class="lg"><span aria-hidden="true">›</span><span class="dq"><span class="suite" aria-hidden="true"></span>${champ('gui, com, mar…')}</span><kbd>Tab</kbd></div></div></div>`,
      css: `${BASE}${PALCSS}
.p { position: absolute; inset: auto 0 0; background: var(--ink); color: var(--surface); transform: translateY(101%); transition: transform 140ms steps(4, end); }
.box[data-on] .p { transform: none; }
.lg { display: flex; align-items: center; gap: 10px; height: 56px; padding: 0 14px; border-top: 1px solid color-mix(in srgb, var(--surface) 40%, transparent); font-size: 17px; }
.dq { position: relative; flex: 1; }
.suite { position: absolute; left: 0; top: 0; line-height: 48px; white-space: nowrap; opacity: .66; pointer-events: none; }
.q { position: relative; padding: 0; }
.q::placeholder { color: inherit; opacity: .7; }
.lg kbd { padding: 2px 8px; border-color: currentColor; }
.res { display: flex; flex-direction: column-reverse; max-height: 132px; overflow: hidden; }
.o { flex: none; }
.o small { color: inherit; opacity: .8; }
.o[aria-selected=true] { background: var(--surface); color: var(--ink); }${RM}`,
      js: palette,
    },
    {
      id: 'rouleau', name: 'Rouleau', idea: 'Le choix reste au centre, c’est la liste qui tourne : l’œil ne bouge pas.',
      html: `<div class="box">${cherche()}<div class="voile"></div><div class="p" role="dialog" aria-label="Recherche rapide">${champ()}<div class="fen">${liste()}</div></div></div>`,
      css: `${BASE}${PALCSS}${VOILE}
.p { --n: 0; position: absolute; inset: 30px 14px auto; border-radius: calc(var(--r) * 2); background: var(--surface); overflow: hidden; transform: perspective(700px) rotateX(-80deg); transform-origin: 50% 0; opacity: 0; transition: transform 300ms cubic-bezier(.5, 0, .8, .4), opacity 120ms 160ms; }
.box[data-on] .p { transform: perspective(700px); opacity: 1; transition: transform 560ms cubic-bezier(.2, 1.2, .4, 1), opacity 80ms; }
.q { border-bottom: 1px solid var(--line); }
.fen { position: relative; height: 240px; overflow: hidden; }
.fen::before { content: ""; position: absolute; inset: 96px 8px auto; height: 48px; border-radius: var(--r); background: var(--accent); }
.res { position: relative; padding: 96px 8px !important; transform: translateY(calc(var(--n) * -48px)); transition: transform 380ms cubic-bezier(.3, 1.25, .5, 1); }
.o { height: 48px; transition: color 200ms; }
.o[aria-selected=true] { color: var(--accent-ink); }
.o[aria-selected=true] b { font-weight: 700; }
.o[aria-selected=true] small { color: inherit; }
.rien { position: absolute; inset: 96px 8px auto; color: var(--accent-ink); }${RM}`,
      js: palette,
    },
    {
      id: 'tout-visible', name: 'Tout reste là', idea: 'Une page passe d’un bord à l’autre, puis plus rien ne saute : chaque réponse garde sa place, les autres pâlissent.',
      html: `<div class="box">${cherche()}<div class="p" role="dialog" aria-label="Recherche rapide">${champ()}<div class="res" id="res" role="listbox" aria-label="Résultats">${['Fiche', 'Planning', 'Fournitures'].map((k) => `<div role="group" aria-label="${k}"><h5>${k === 'Fiche' ? 'Fiches' : k}</h5>${RES.map((r, i) => (r[1] === k ? opt(r, i).replaceAll('li', 'div').replace(/<small>.*<\/small>/, '') : '')).join('')}</div>`).join('')}</div><p class="rien" role="status" hidden>Aucun résultat</p><button class="f" aria-label="Fermer">×</button></div></div>`,
      css: `${BASE}${PALCSS}
.p { position: absolute; inset: 0; padding: 6px 0; background: var(--surface); clip-path: inset(0 100% 0 0); transition: clip-path 280ms cubic-bezier(.5, 0, .2, 1); }
.box[data-on] .p { clip-path: inset(0); }
.p::after { content: ""; position: absolute; inset: 0 0 0 auto; width: 100%; border-right: 3px solid var(--ink); translate: -100% 0; pointer-events: none; transition: translate 280ms cubic-bezier(.5, 0, .2, 1); }
.box[data-on] .p::after { translate: 3px 0; }
.q { border-bottom: 1px solid var(--ink); padding-right: 52px; }
.p .f { position: absolute; right: 4px; top: 8px; }
.res > div { display: grid; grid-template-columns: 82px 1fr; padding: 6px 0; border-bottom: 1px solid var(--line); }
h5 { grid-row: span 3; margin: 0; padding: 12px 0 0 14px; font-size: 14px; font-weight: 400; color: var(--muted); }
.o { grid-column: 2; padding: 0 8px; border-radius: var(--r); transition: opacity 360ms; }
.o[hidden] { display: flex !important; opacity: .28; pointer-events: none; }
.o[aria-selected=true] b { text-decoration: underline 3px var(--accent); text-underline-offset: 5px; }
.rien { padding: 10px 14px !important; }${RM}`,
      js: palette,
    },
  ],
};

/* ---------- Menu ---------- */
const NEU = [['texte', 'Texte', 'Coller une fiche écrite'], ['lien', 'Lien', 'Lire une page du web'], ['micro', 'Dictée', 'La raconter à voix haute'], ['page', 'Page vide', 'Tout écrire soi-même']];
const mi = NEU.map(([i, n], k) => `<button class="o" role="menuitem" data-nom="${n}" style="--i:${k}">${IC[i]}<span>${n}</span></button>`).join('');
const etabli = (b = '<button class="k ouvre" aria-haspopup="menu">+ Nouveau</button>') => `<div class="fond"><h4>Mes fiches</h4><p>Dernier ajout : <b class="dit" role="status">aucun</b></p></div><div class="anc">${b}`;
const mbox = (b, inner = mi) => `<div class="box">${etabli(b)}<div class="p" role="menu" aria-label="Nouveau" tabindex="-1">${inner}</div></div></div>`;
const MCSS = `
.box { height: 330px; }
.fond { padding: 14px 16px; }
.fond p { margin-top: 4px; color: var(--muted); }
.fond .dit { color: var(--ink); }
.anc { position: absolute; left: 16px; top: 74px; }
.o { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 44px; padding: 0 14px; border: 0; background: none; text-align: left; white-space: nowrap; cursor: pointer; }
.o svg { flex: none; }`;
const menud = {
  id: 'menu', name: 'Menu déroulant', size: 'm',
  spec: 'Le menu de « + Nouveau » : texte, lien, dictée, page vide.',
  trigger: 'ouvre, flèches, Entrée ; Échap ferme',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une liste bordée sous le bouton, en fondu.',
      html: mbox(),
      css: `${BASE}${MCSS}
.p { position: absolute; left: 0; top: 48px; width: 190px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); opacity: 0; transition: opacity 160ms; }
.box[data-on] .p { opacity: 1; }
.o:hover { background: var(--sunken); }${RM}`,
      js: menu,
    },
    {
      id: 'plie', name: 'Plié en quatre', idea: 'Se déplie rabat après rabat, comme une carte routière.',
      html: mbox(undefined, NEU.reduceRight((inner, [i, n]) => `<div class="v"><button class="o" role="menuitem" data-nom="${n}">${IC[i]}<span>${n}</span></button>${inner}</div>`, '')),
      css: `${BASE}${MCSS}
.p { position: absolute; left: 0; top: 48px; width: 200px; perspective: 600px; }
.v { position: relative; transform-origin: 50% 0; transform-style: preserve-3d; transform: rotateX(-91deg); visibility: hidden; transition: transform 80ms ease-in 150ms, visibility 1ms 230ms; }
.v .v { transform: rotateX(-180deg); transition-delay: 100ms, 160ms; }
.v .v .v { transition-delay: 50ms, 110ms; }
.v .v .v .v { transition-delay: 0ms, 60ms; }
.box[data-on] .v { transform: none; visibility: visible; transition: transform 170ms cubic-bezier(.3, 0, .3, 1.3), visibility 1ms; }
.box[data-on] .v .v { transition-delay: 85ms; }
.box[data-on] .v .v .v { transition-delay: 170ms; }
.box[data-on] .v .v .v .v { transition-delay: 255ms; }
.o { height: 46px; background: var(--sunken); border-bottom: 1px dashed var(--muted); backface-visibility: hidden; }
.v .v > .o { background: color-mix(in srgb, var(--sunken) 94%, var(--ink)); }
.v .v .v > .o { background: var(--sunken); }
.v .v .v .v > .o { background: color-mix(in srgb, var(--sunken) 94%, var(--ink)); border: 0; }
.o:hover { text-decoration: underline 2px; text-underline-offset: 4px; }${RM}`,
      js: menu,
    },
    {
      id: 'grossit', name: 'Le bouton grossit', idea: 'Le bouton lui-même gonfle et contient les choix : une seule forme, jamais deux.',
      html: `<div class="box">${etabli('<div class="bl"><button class="ouvre" aria-haspopup="menu"><span>Nouveau</span><i></i></button>')}<div class="p" role="menu" aria-label="Nouveau" tabindex="-1">${mi}</div></div></div></div>`,
      css: `${BASE}${MCSS}
.box { height: 350px; }
.bl { width: 134px; height: 48px; border-radius: 24px; background: var(--accent); color: var(--accent-ink); overflow: hidden; transition: width 220ms cubic-bezier(.4, 0, .2, 1), height 220ms cubic-bezier(.4, 0, .2, 1); }
.box[data-on] .bl { width: 214px; height: 236px; transition: width 460ms ${SPR}, height 460ms ${SPR}; }
.ouvre { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 48px; padding: 0 18px; border: 0; background: none; font-weight: 700; cursor: pointer; }
.ouvre i { width: 16px; height: 16px; background: linear-gradient(currentColor 0 0) 50% / 100% 2.5px no-repeat, linear-gradient(currentColor 0 0) 50% / 2.5px 100% no-repeat; transition: transform 380ms var(--ease); }
.box[data-on] .ouvre i { transform: rotate(135deg); }
.p { width: 214px; padding: 0 8px; opacity: 0; transition: opacity 100ms; }
.box[data-on] .p { opacity: 1; transition: opacity 180ms 100ms; }
.o { padding: 0 10px; border-radius: 22px; }
.o:hover { background: color-mix(in srgb, var(--accent-ink) 20%, transparent); }
.bl :focus-visible { outline-color: var(--accent-ink); outline-offset: -4px; }${RM}`,
      js: menu,
    },
    {
      id: 'jetons', name: 'Jetons', idea: 'Chaque choix est un jeton séparé qui claque en place l’un après l’autre.',
      html: mbox(),
      css: `${BASE}${MCSS}
.anc .ouvre { background: var(--ink); color: var(--surface); border-radius: 22px; }
.p { position: absolute; left: 0; top: 50px; display: grid; gap: 5px; justify-items: start; }
.o { width: auto; min-height: 40px; height: 44px; padding: 0 16px 0 12px; border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); font-weight: 600; opacity: 0; transform: translateY(calc((var(--i) + 1) * -48px)); transition: transform 90ms ease-in, opacity 90ms; }
.box[data-on] .o { opacity: 1; transform: none; transition: transform 150ms cubic-bezier(.1, .9, .3, 1) calc(var(--i) * 45ms), opacity 1ms calc(var(--i) * 45ms); }
.o:hover { background: var(--ink); color: var(--surface); }${RM}`,
      js: menu,
    },
    {
      id: 'boussole', name: 'Boussole', idea: 'Un choix par direction autour du doigt : au bout de deux fois, le geste se fait sans lire.',
      html: mbox(`<button class="ouvre" aria-haspopup="menu" aria-label="Nouveau">${IC.plus}</button>`),
      css: `${BASE}${MCSS}
.box { height: 330px; }
.anc { left: 50%; top: 196px; }
.ouvre { position: absolute; left: -30px; top: -30px; z-index: 1; display: grid; place-items: center; width: 60px; height: 60px; padding: 0; border: 0; border-radius: 50%; background: var(--accent); color: var(--accent-ink); cursor: pointer; transition: transform 420ms ${SPR}; }
.box[data-on] .ouvre { transform: rotate(45deg) scale(.8); }
.p { position: absolute; left: 0; top: 0; }
.o { --x: 0; --y: 0; position: absolute; left: -44px; top: -38px; flex-direction: column; justify-content: center; gap: 2px; width: 88px; height: 76px; padding: 0; border: 1.5px solid var(--ink); border-radius: 38px; background: var(--surface); font-size: 14px; font-weight: 600; transform: rotate(-120deg) scale(.2); opacity: 0; transition: transform 200ms ease-in, opacity 120ms; }
.o:nth-child(1) { --y: -84px; } .o:nth-child(2) { --x: 96px; } .o:nth-child(3) { --y: 84px; } .o:nth-child(4) { --x: -96px; }
.box[data-on] .o { opacity: 1; transform: translate(var(--x), var(--y)); transition: transform 480ms cubic-bezier(.2, 1.2, .3, 1), opacity 100ms; }
.o:hover { background: var(--ink); color: var(--surface); }${RM}`,
      js: menu,
    },
    {
      id: 'en-ligne', name: 'Sur la même ligne', idea: 'S’ouvre de côté dans la barre : rien ne recouvre la liste en dessous.',
      html: mbox(`<button class="k ouvre" aria-haspopup="menu" aria-label="Nouveau">${IC.plus}</button>`),
      css: `${BASE}${MCSS}
.anc { right: 16px; display: flex; }
.ouvre { flex: none; display: grid; place-items: center; width: 52px; height: 60px; padding: 0; border-radius: var(--r) 0 0 var(--r); background: var(--ink); color: var(--surface); }
.ouvre:hover { background: var(--ink); }
.ouvre svg { transition: transform 120ms; }
.box[data-on] .ouvre svg { transform: rotate(45deg); }
.p { flex: 1; display: grid; grid-template-columns: repeat(4, auto); border: 1.5px solid var(--ink); border-left: 0; border-radius: 0 var(--r) var(--r) 0; clip-path: inset(0 100% 0 0); transition: clip-path 120ms linear; }
.box[data-on] .p { clip-path: inset(-4px); transition: clip-path 160ms linear; }
.o { flex-direction: column; justify-content: center; gap: 2px; height: 57px; padding: 0; font-size: 13px; }
.o + .o { border-left: 1px solid var(--line); }
.o:hover { background: var(--sunken); }${RM}`,
      js: menu,
    },
    {
      id: 'explique', name: 'Qui explique', idea: 'Une phrase sous chaque mot. Une teinte descend la liste en la découvrant, puis suit le choix visé.',
      html: mbox(undefined, `<i class="m"></i>${NEU.map(([i, n, d]) => `<button class="o" role="menuitem" data-nom="${n}">${IC[i]}<span><b>${n}</b><small>${d}</small></span></button>`).join('')}`),
      css: `${BASE}${MCSS}
.box { height: 370px; }
.p { --h: 0; position: absolute; left: 0; top: 52px; width: 264px; padding: 6px; border: 1.5px solid var(--ink); border-radius: calc(var(--r) + 4px); background: var(--surface); clip-path: inset(0 0 100% 0); transition: clip-path 180ms ease-in; }
.box[data-on] .p { clip-path: inset(0); transition: clip-path 240ms linear; }
.box[data-on] .m { animation: descend 480ms; }
@keyframes descend { 0% { translate: 0 -56px; animation-timing-function: linear; } 50% { translate: 0 168px; animation-timing-function: cubic-bezier(.4, 0, .1, 1); } 100% { translate: 0 0; } }
.m { position: absolute; inset: 6px 6px auto; height: 56px; border-radius: var(--r); background: color-mix(in srgb, var(--accent) 16%, transparent); transform: translateY(calc(var(--h) * 56px)); transition: transform 320ms var(--ease); }
.p:has(.o:nth-of-type(2):is(:hover, :focus)) { --h: 1; }
.p:has(.o:nth-of-type(3):is(:hover, :focus)) { --h: 2; }
.p:has(.o:nth-of-type(4):is(:hover, :focus)) { --h: 3; }
.o { position: relative; height: 56px; padding: 0 10px; border-radius: var(--r); }
.o b, .o small { display: block; }
.o small { font-size: 14px; color: var(--muted); }
.o:focus-visible { outline-offset: -3px; }${RM}`,
      js: menu,
    },
    {
      id: 'sous-le-doigt', name: 'Sous le doigt', idea: 'S’ouvre avec ton dernier choix déjà sous le doigt : deux appuis au même endroit suffisent.',
      html: mbox('<button class="k ouvre" aria-haspopup="menu">Dernier choix ⇅</button>').replace('data-nom="Dictée"', 'data-nom="Dictée" data-choisi').replace('class="p"', 'class="p" style="--s:2"'),
      css: `${BASE}${MCSS}
.anc { top: 176px; }
.ouvre { width: 190px; height: 48px; text-align: left; }
.p { position: absolute; left: -6px; top: calc(var(--s) * -48px - 4px); width: 202px; padding: 4px 0; border-radius: calc(var(--r) + 4px); background: var(--ink); color: var(--surface); clip-path: inset(calc(var(--s) * 48px + 4px) 0 calc((3 - var(--s)) * 48px + 4px) round var(--r)); opacity: 0; transition: clip-path 140ms, opacity 20ms 120ms; }
.box[data-on] .p { clip-path: inset(0 round calc(var(--r) + 4px)); opacity: 1; transition: clip-path 260ms cubic-bezier(.2, .8, .2, 1), opacity 1ms; }
.o { height: 48px; }
.o[data-choisi]::after { content: "✓"; margin-left: auto; font-weight: 700; }
.o:hover, .o:focus { background: var(--surface); color: var(--ink); }
.o:focus-visible { outline: 0; }${RM}`,
      js: menu,
    },
  ],
};

/* ---------- Panneau flottant ---------- */
const IDE = [['Point rapide', '20 min'], ['Démo aux clients', '10 min'], ['Séance d’idées', '35 min']];
const idees = IDE.map(([n, d], i) => `<button class="o" data-pose="${n}" style="--i:${i}"><b>${n}</b><small>${d}</small></button>`).join('');
const planning = (apres = '') => `<div class="fond"><div class="l"><small>Lundi</small><b>Point d’équipe</b></div><div class="l moi"><small>Mardi</small><b class="valeur">Atelier produit</b><button class="k ouvre">Changer</button></div>${apres}<div class="l"><small>Mercredi</small><b>Revue des tickets</b></div><div class="l"><small>Jeudi</small><b>Entretiens clients</b></div><div class="l"><small>Vendredi</small><b>Démo du projet</b></div></div>`;
const LPCSS = `
.fond { position: absolute; inset: 0; }
.l { position: relative; display: grid; align-content: center; height: 62px; padding: 0 100px 0 14px; border-bottom: 1px solid var(--line); }
.l small { font-size: 14px; color: var(--muted); }
.l .k { position: absolute; right: 10px; top: 9px; padding: 0 10px; }
.o { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 46px; padding: 0 12px; border: 0; background: none; text-align: left; cursor: pointer; }
.o b { font-weight: 600; }
.o small { font-size: 14px; color: var(--muted); white-space: nowrap; }
.o:hover { background: var(--sunken); }`;
const pan = (x = `<h4>Mardi, plutôt…</h4>${idees}`) => `<div class="p" role="dialog" aria-label="Changer le créneau de mardi" tabindex="-1">${x}</div>`;
const panneau = {
  id: 'panneau', name: 'Panneau flottant', size: 'm',
  spec: '« Changer » un créneau ouvre un panneau avec des idées, en fondu de 160 ms.',
  trigger: 'ouvre avec « Changer », choisis une idée, Échap ferme',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un panneau bordé sous la ligne, en fondu.',
      html: `<div class="box">${planning()}${pan()}</div>`,
      css: `${BASE}${LPCSS}
.p { position: absolute; right: 10px; top: 122px; width: 250px; padding: 12px 0 4px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); opacity: 0; transition: opacity 160ms; }
.box[data-on] .p { opacity: 1; }
.p h4 { padding: 0 12px 6px !important; }${RM}`,
      js: couche,
    },
    {
      id: 'bulle', name: 'Bulle', idea: 'Sort de la pointe qui touche le bouton : on voit de quel jour on parle.',
      html: `<div class="box">${planning()}${pan()}</div>`,
      css: `${BASE}${LPCSS}
.box { height: 352px; }
.p { position: absolute; right: 10px; top: 132px; width: 252px; padding: 14px 8px 8px; border-radius: 18px; background: var(--ink); color: var(--surface); transform-origin: calc(100% - 42px) -12px; transform: scale(0); transition: transform 140ms ease-in; }
.p::before { content: ""; position: absolute; right: 30px; bottom: calc(100% - 1px); width: 26px; height: 14px; background: var(--ink); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.box[data-on] .p { transform: none; transition: transform 560ms ${SPR}; }
.p h4 { padding: 0 12px 6px !important; }
.o { border-radius: 12px; }
.o small { color: inherit; }
.o:hover { background: color-mix(in srgb, var(--surface) 18%, transparent); }
.p :focus-visible { outline-color: var(--surface); outline-offset: -3px; }${RM}`,
      js: couche,
    },
    {
      id: 'dans-la-liste', name: 'Dans la liste', idea: 'Les jours s’écartent pour lui faire place : rien n’est jamais caché.',
      html: `<div class="box">${planning(`<div class="p" role="region" aria-label="Changer le créneau de mardi" tabindex="-1"><div class="z">${idees}</div></div>`)}</div>`,
      css: `${BASE}${LPCSS}
.p { display: grid; grid-template-rows: 0fr; background: var(--sunken); transition: grid-template-rows 320ms cubic-bezier(.4, 0, .1, 1); }
.box[data-on] .p { grid-template-rows: 1fr; }
.z { min-height: 0; overflow: hidden; }
.o { padding: 0 14px 0 28px; opacity: 0; transition: opacity 200ms; }
.box[data-on] .o { opacity: 1; transition: opacity 200ms 80ms; }
.o + .o { border-top: 1px solid var(--line); }
.o:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); }
.o:focus-visible { outline-offset: -4px; }${RM}`,
      js: couche,
    },
    {
      id: 'etiquette', name: 'Étiquette', idea: 'Une étiquette en papier pend sous le jour et finit de se balancer toute seule.',
      html: `<div class="box">${planning()}${pan(`<i class="fil"></i><div class="pap"><h4>Plutôt…</h4>${idees}</div>`)}</div>`,
      css: `${BASE}${LPCSS}
.p { position: absolute; left: 22px; top: 122px; width: 226px; transform-origin: 26px 0; opacity: 0; transform: rotate(-1.5deg); rotate: -44deg; transition: rotate 170ms ease-in, opacity 90ms 80ms; }
.box[data-on] .p { opacity: 1; rotate: 0deg; animation: h 1200ms ease-in-out; transition: none; }
@keyframes h { 0% { transform: rotate(-44deg); animation-timing-function: ease-in; } 22% { transform: rotate(13deg); } 42% { transform: rotate(-10deg); } 62% { transform: rotate(4deg); } 82% { transform: rotate(-3.5deg); } 100% { transform: rotate(-1.5deg); } }
.fil { position: absolute; left: 25px; top: 0; width: 2px; height: 28px; background: var(--ink); }
.pap { margin-top: 14px; padding: 12px 0 6px; background: color-mix(in srgb, var(--accent) 16%, var(--surface)); clip-path: polygon(26px 0, 100% 0, 100% 100%, 0 100%, 0 26px); }
.pap h4 { padding-left: 46px !important; }
.o:hover { background: color-mix(in srgb, var(--accent) 22%, transparent); }
.o small { color: var(--ink); }
.o:focus-visible { outline-offset: -4px; }${RM}`,
      js: couche,
    },
    {
      id: 'aimante', name: 'À déplacer', idea: 'Sa barre se détache du bouton et tombe dans un coin, comme aimantée. On peut la tirer vers un autre.',
      html: `<div class="box">${planning()}${pan(`<button class="h" aria-label="Déplacer le panneau, flèches du clavier"><i></i>Mardi</button><button class="f" aria-label="Fermer">×</button>${idees}`)}</div>`,
      css: `${BASE}${LPCSS}
.p { --x: 0px; --y: 0px; position: absolute; left: 0; top: 0; width: 240px; border: 2px solid var(--ink); border-radius: calc(var(--r) + 4px); background: var(--surface); translate: var(--x) var(--y); clip-path: inset(0 0 calc(100% - 46px) 0 round calc(var(--r) + 4px)); opacity: 0; transition: translate 220ms cubic-bezier(.5, 0, .3, 1), clip-path 140ms ease-in, opacity 60ms 170ms; }
.box[data-on] .p { clip-path: inset(0 round calc(var(--r) + 4px)); opacity: 1; transition: translate 420ms cubic-bezier(.45, 0, .3, 1.3), clip-path 220ms 200ms cubic-bezier(.3, 0, .2, 1), opacity 60ms, scale 160ms; }
.box .p[data-tire] { scale: 1.03; transition: scale 160ms; }
.h { display: flex; align-items: center; gap: 10px; width: calc(100% - 44px); height: 44px; padding: 0 12px; border: 0; background: none; font-weight: 700; cursor: grab; touch-action: none; }
.h i { width: 14px; height: 18px; background: radial-gradient(circle, var(--ink) 1.6px, transparent 2px) 0 0 / 7px 6px; }
.p .f { position: absolute; right: 0; top: 0; }
.o { border-top: 1px solid var(--line); }${RM}`,
      js(root) {
        const box = root.querySelector('.box'), t = root.querySelector('.ouvre'), p = root.querySelector('.p'), h = root.querySelector('.h');
        let cx = 1, cy = 1, from = null;
        const place = () => { if (!box.hasAttribute('data-on')) { p.style.setProperty('--x', `${box.clientWidth - p.offsetWidth - 10}px`); p.style.setProperty('--y', '71px'); return; } p.style.setProperty('--x', `${cx ? box.clientWidth - p.offsetWidth - 8 : 8}px`); p.style.setProperty('--y', `${cy ? box.clientHeight - p.offsetHeight - 8 : 8}px`); };
        const set = (on, focus = true) => { box.toggleAttribute('data-on', on); t.setAttribute('aria-expanded', on); p.inert = !on; place(); if (focus) (on ? h : t).focus({ preventScroll: true }); };
        set(false, false);
        const timer = setTimeout(() => set(true, false), 350);
        const ro = new ResizeObserver(place);
        ro.observe(box);
        t.addEventListener('click', () => { clearTimeout(timer); set(!box.hasAttribute('data-on')); });
        h.addEventListener('pointerdown', (e) => { const b = box.getBoundingClientRect(), r = p.getBoundingClientRect(); from = { x: e.clientX - r.left + b.left, y: e.clientY - r.top + b.top }; h.setPointerCapture(e.pointerId); p.dataset.tire = ''; });
        h.addEventListener('pointermove', (e) => { if (!from) return; p.style.setProperty('--x', `${e.clientX - from.x}px`); p.style.setProperty('--y', `${e.clientY - from.y}px`); });
        const end = () => {
          if (!from) return;
          from = null; delete p.dataset.tire;
          const b = box.getBoundingClientRect(), r = p.getBoundingClientRect();
          cx = +(r.left + r.width / 2 > b.left + b.width / 2); cy = +(r.top + r.height / 2 > b.top + b.height / 2);
          place();
        };
        h.addEventListener('pointerup', end);
        h.addEventListener('pointercancel', end);
        h.addEventListener('keydown', (e) => {
          const k = { ArrowLeft: [0, cy], ArrowRight: [1, cy], ArrowUp: [cx, 0], ArrowDown: [cx, 1] }[e.key];
          if (k) { e.preventDefault(); [cx, cy] = k; place(); }
        });
        box.addEventListener('click', (e) => { const o = e.target.closest('.o'); if (o) root.querySelector('.valeur').textContent = o.dataset.pose; if (o || e.target.closest('button')?.matches('.f')) set(false); });
        box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.hasAttribute('data-on')) { e.stopPropagation(); set(false); } });
        return () => { clearTimeout(timer); ro.disconnect(); };
      },
    },
    {
      id: 'relie', name: 'Relié d’un trait', idea: 'Un trait part du jour et dessine le chemin jusqu’aux idées, rangées en bas.',
      html: `<div class="box">${planning()}<i class="tr"></i>${pan(idees)}</div>`,
      css: `${BASE}${LPCSS}
.fond { padding-left: 22px; transition: opacity 300ms; }
.box[data-on] .l:not(.moi) { opacity: .65; }
.box[data-on] .l:not(.moi) small { color: var(--ink); }
.l { transition: opacity 300ms; }
.tr { position: absolute; left: 6px; top: 93px; width: 27px; height: 156px; border: 2.5px solid var(--ink); border-right: 0; pointer-events: none; clip-path: inset(0 0 100% 100%); transition: clip-path 200ms ease-in; }
.box[data-on] .tr { clip-path: inset(0); animation: l 420ms linear; }
@keyframes l { 0% { clip-path: inset(0 0 97% 100%); } 20% { clip-path: inset(0 0 97% 0); } 80% { clip-path: inset(0 0 2.5% 0); } 100% { clip-path: inset(0); } }
.p { position: absolute; left: 32px; right: 10px; top: 178px; border: 2.5px solid var(--ink); background: var(--surface); clip-path: inset(0 100% 0 0); transition: clip-path 160ms ease-in; }
.box[data-on] .p { clip-path: inset(-6px); transition: clip-path 300ms 360ms cubic-bezier(.3, 0, .2, 1); }
.o + .o { border-top: 1px solid var(--line); }${RM}`,
      js: couche,
    },
    {
      id: 'paquet', name: 'Paquet de cartes', idea: 'Une idée à la fois : on prend, ou on envoie la carte sous le paquet.',
      html: `<div class="box">${planning()}${pan(`<div class="pq">${IDE.map(([n, d]) => `<div class="ct"><small>${d}</small><b>${n}</b></div>`).join('')}</div><div class="act"><button class="k non">Une autre</button><button class="k plein oui">Prendre</button></div>`)}</div>`,
      css: `${BASE}${LPCSS}
.p { position: absolute; inset: 126px 0 0; padding: 14px 18px; background: var(--sunken); border-top: 2px solid var(--ink); transform: translateY(101%); transition: transform 420ms cubic-bezier(.7, 0, .2, 1); }
.box[data-on] .p { transform: none; }
.pq { position: relative; height: 108px; margin-bottom: 14px; }
.ct { --k: 0; position: absolute; inset: 0 10px 12px 0; display: grid; align-content: center; padding: 0 16px; border: 1.5px solid var(--ink); border-radius: calc(var(--r) + 4px); background: var(--surface); transform: translate(calc(var(--k) * 5px), calc(var(--k) * 6px)); z-index: calc(3 - var(--k)); transition: transform 300ms cubic-bezier(.3, 0, .2, 1); }
.ct b { font-size: 22px; line-height: 1.2; }
.ct small { font-size: 14px; color: var(--muted); }
.act { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }${RM}`,
      js(root) {
        const box = root.querySelector('.box'), t = root.querySelector('.ouvre'), p = root.querySelector('.p');
        let ct = [...root.querySelectorAll('.ct')], busy = false;
        const calm = matchMedia('(prefers-reduced-motion: reduce)');
        const stack = () => ct.forEach((c, k) => { c.style.setProperty('--k', k); c.ariaHidden = k > 0 ? 'true' : null; });
        const set = (on, focus = true) => { box.toggleAttribute('data-on', on); t.setAttribute('aria-expanded', on); p.inert = !on; if (focus) (on ? p.querySelector('.oui') : t).focus({ preventScroll: true }); };
        stack(); set(false, false);
        const timer = setTimeout(() => set(true, false), 350);
        t.addEventListener('click', () => { clearTimeout(timer); set(!box.hasAttribute('data-on')); });
        root.querySelector('.non').addEventListener('click', async () => {
          if (busy) return;
          busy = true;
          const top = ct[0];
          if (!calm.matches) await top.animate([{ transform: 'none' }, { transform: 'translate(-112%, 6px) rotate(-9deg)' }], { duration: 260, easing: 'cubic-bezier(.5, 0, .8, .5)' }).finished;
          ct = [...ct.slice(1), top];
          stack(); busy = false;
        });
        root.querySelector('.oui').addEventListener('click', () => { root.querySelector('.valeur').textContent = ct[0].querySelector('b').textContent; set(false); });
        box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.hasAttribute('data-on')) { e.stopPropagation(); set(false); } });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'reglette', name: 'Réglette', idea: 'La ligne laisse place aux trois idées, au même endroit : le choix le plus court possible.',
      html: `<div class="box">${planning()}${pan(`${[['Point', 'Point rapide'], ['Démo', 'Démo aux clients'], ['Idées', 'Séance d’idées']].map(([c, n]) => `<button class="o" data-pose="${n}" aria-label="${n}">${c}</button>`).join('')}<button class="f" aria-label="Fermer">×</button>`)}</div>`,
      css: `${BASE}${LPCSS}
.p { position: absolute; inset: 62px 0 auto; display: grid; grid-template-columns: 1fr 1fr 1fr 48px; height: 62px; background: var(--accent); color: var(--accent-ink); clip-path: inset(0 0 0 100%); transition: clip-path 110ms steps(3, end); }
.box[data-on] .p { clip-path: inset(0); transition: clip-path 180ms steps(4, end); }
.o { justify-content: center; height: 62px; padding: 0 4px; border-right: 1px solid color-mix(in srgb, var(--accent-ink) 50%, transparent); font-weight: 700; font-size: 17px; }
.o:hover, .p .f:hover { background: color-mix(in srgb, var(--accent-ink) 20%, transparent); }
.p .f { width: 48px; height: 62px; border-radius: 0; }
.p :focus-visible { outline-color: var(--accent-ink); outline-offset: -5px; }${RM}`,
      js: couche,
    },
  ],
};

/* ---------- Bandeau ---------- */
const accueil = '<div class="fond"><h4>Demain, guide d’accueil</h4><p>40 min de lecture, pour 4 personnes.</p><button class="k ouvre">Revoir le bandeau</button></div>';
const BCSS = `
.box { height: 280px; }
.fond { position: absolute; inset: 74px 0 0; padding: 14px 16px; }
.fond h4 { font-size: 24px; }
.fond p { margin: 6px 0 16px; color: var(--muted); }`;
const ban = (x) => `<div class="p" role="region" aria-label="Bienvenue" tabindex="-1">${x}</div>`;
const bandeau = {
  id: 'bandeau', name: 'Bandeau de haut de page', size: 'm',
  spec: 'Un bandeau de bienvenue en haut, avec « Fermer ».',
  trigger: 'ferme le bandeau, puis « Revoir le bandeau »',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une bande en haut de page, un mot pour la fermer.',
      html: `<div class="box">${ban('<p>Bienvenue, Léa. Commence par choisir tes créneaux.</p><button class="f mot">Fermer</button>')}${accueil}</div>`,
      css: `${BASE}${BCSS}
.p { display: flex; align-items: center; gap: 10px; padding: 10px 6px 10px 16px; background: var(--sunken); border-bottom: 1px solid var(--line); }
.p p { flex: 1; }
.mot { width: auto; padding: 0 10px; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.box:not([data-on]) .p { display: none; }`,
      js: couche,
    },
    {
      id: 'pousse', name: 'Qui pousse', idea: 'Lourd : il descend, bouscule toute la page, et elle remonte quand il part.',
      html: `<div class="box"><div class="tout">${ban('<b>Bienvenue, Léa</b><button class="f" aria-label="Fermer">×</button><p>Choisis trois créneaux, la liste de fournitures se fait toute seule.</p>')}${accueil}</div></div>`,
      css: `${BASE}${BCSS}
.tout { position: absolute; inset: 0; transform: translateY(-112px); transition: transform 300ms cubic-bezier(.6, 0, .2, 1); }
.box[data-on] .tout { transform: none; animation: d 620ms; }
@keyframes d { 0% { transform: translateY(-112px); animation-timing-function: cubic-bezier(.6, 0, 1, .6); } 52% { transform: translateY(12px); animation-timing-function: ease-out; } 76% { transform: translateY(-4px); } 100% { transform: none; } }
.tout::before { content: ""; position: absolute; inset: -40px 0 auto; height: 40px; background: var(--accent); }
.p { position: relative; height: 112px; padding: 16px; background: var(--accent); color: var(--accent-ink); }
.p b { font-size: 22px; }
.p p { margin-top: 4px; padding-right: 20px; }
.p .f { position: absolute; right: 6px; top: 6px; }
.p :focus-visible { outline-color: var(--accent-ink); }
.fond { inset: 112px 0 auto; }${RM}`,
      js: couche,
    },
    {
      id: 'depeche', name: 'Dépêche', idea: 'Une seule ligne inversée qui s’écrit par saccades : lue en deux secondes.',
      html: `<div class="box">${ban('<p>Léa, il manque 3 créneaux</p><button class="f" aria-label="Fermer">×</button>')}${accueil}</div>`,
      css: `${BASE}${BCSS}
.p { display: flex; align-items: center; height: 46px; padding: 0 2px 0 16px; background: var(--ink); color: var(--surface); clip-path: inset(0 0 100%); transition: clip-path 100ms steps(2, end); }
.box[data-on] .p { clip-path: inset(0); }
.p p { flex: 1; font-weight: 600; font-size: 17px; }
.box[data-on] .p p { animation: w 760ms 120ms steps(22, end) backwards; }
@keyframes w { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.p :focus-visible { outline-color: var(--surface); outline-offset: -4px; }${RM}`,
      js: couche,
    },
    {
      id: 'languette', name: 'Laisse une trace', idea: 'Fermé, il se réduit à une petite languette : le message n’est jamais perdu.',
      html: `<div class="box"><div class="fond"><h4>Demain, guide d’accueil</h4><p>40 min de lecture, pour 4 personnes.</p></div><div class="gl">${ban('<p><b>Bienvenue, Léa.</b> Tes créneaux de la semaine t’attendent.</p>')}<button class="ouvre"><span class="a">Bienvenue</span><span class="b">Ranger</span></button></div></div>`,
      css: `${BASE}${BCSS}
.fond { inset: 124px 0 auto; }
.gl { position: absolute; inset: 0 14px auto; transform: translateY(-78px); transition: transform 640ms ${SPR}; }
.box[data-on] .gl { transform: none; }
.p { height: 78px; display: grid; align-content: center; padding: 0 16px; background: color-mix(in srgb, var(--accent) 18%, var(--surface)); }
.ouvre { display: block; min-width: 116px; height: 44px; margin: 0 auto; padding: 0 18px; border: 0; border-radius: 0 0 22px 22px; background: color-mix(in srgb, var(--accent) 18%, var(--surface)); font-weight: 600; cursor: pointer; }
.gl::before { content: ""; position: absolute; inset: -40px 0 auto; height: 40px; background: color-mix(in srgb, var(--accent) 18%, var(--surface)); }
.b, .box[data-on] .a { display: none; }
.box[data-on] .b { display: inline; }${RM}`,
      js: couche,
    },
    {
      id: 'trois-pas', name: 'Trois pas', idea: 'Un chemin se trace d’un pas à l’autre ; on coche, et quand tout est fait le bandeau s’en va de lui-même.',
      html: `<div class="box">${ban(`<div class="r">${['Choisir', 'Commander', 'Inviter'].map((x, i) => `<label style="--i:${i}"><input type="checkbox"><i></i>${x}</label>`).join('')}</div><button class="f" aria-label="Fermer">×</button>`)}${accueil}</div>`,
      css: `${BASE}${BCSS}
.p { display: flex; align-items: center; padding: 8px 2px 8px 10px; border-bottom: 2px solid var(--ink); clip-path: inset(0 0 100% 0); transition: clip-path 200ms ease-in; }
.box[data-on] .p { clip-path: inset(0); transition: none; }
.box[data-on] .r i { animation: pas 220ms calc(var(--i) * 190ms) cubic-bezier(.3, 1.7, .5, 1) backwards; }
.box[data-on] .r label { animation: dit 160ms calc(var(--i) * 190ms) backwards; }
.box[data-on] .r label::before { animation: file 150ms calc(var(--i) * 190ms - 110ms) linear backwards; }
@keyframes pas { from { transform: scale(0); } }
@keyframes dit { from { color: transparent; } }
@keyframes file { from { transform: scaleX(0); } }
.r { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.r label { position: relative; display: grid; justify-items: center; gap: 5px; min-height: 54px; font-size: 14px; font-weight: 600; cursor: pointer; }
.r label + label::before { content: ""; position: absolute; right: calc(50% + 17px); width: calc(100% - 30px); top: 13px; height: 2px; background: var(--muted); transform-origin: 0 50%; }
.r input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.r i { display: grid; place-items: center; width: 28px; height: 28px; border: 2px solid var(--ink); border-radius: 50%; }
.r i::after { content: ""; width: 12px; height: 6px; border: solid var(--accent-ink); border-width: 0 0 3px 3px; transform: translateY(-2px) rotate(-45deg) scale(0); transition: transform 200ms cubic-bezier(.2, 1.8, .5, 1); }
.r :checked + i { background: var(--accent); border-color: var(--accent); }
.r :checked + i::after { transform: translateY(-2px) rotate(-45deg); }
.r :focus-visible + i { outline: 3px solid var(--accent); outline-offset: 2px; }${RM}`,
      js(root) {
        const box = root.querySelector('.box'), t = root.querySelector('.ouvre'), p = root.querySelector('.p'), c = [...root.querySelectorAll('input')];
        let timer;
        const set = (on, focus = true) => { clearTimeout(timer); box.toggleAttribute('data-on', on); t.setAttribute('aria-expanded', on); p.inert = !on; if (on) c.forEach((x, i) => { x.checked = i === 0; }); if (focus) (on ? c[1] : t).focus({ preventScroll: true }); };
        set(false, false);
        timer = setTimeout(() => set(true, false), 350);
        t.addEventListener('click', () => set(!box.hasAttribute('data-on')));
        root.querySelector('.f').addEventListener('click', () => set(false));
        p.addEventListener('change', () => { clearTimeout(timer); if (c.every((x) => x.checked)) timer = setTimeout(() => set(false), 700); });
        box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.hasAttribute('data-on')) { e.stopPropagation(); set(false); } });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'store', name: 'Store', idea: 'Un store se déroule ; on tire le cordon et il remonte en s’enroulant.',
      html: `<div class="box">${accueil}${ban('<div class="to"><p>Bienvenue, Léa.</p><small>Choisis tes créneaux, on fait la liste.</small></div><button class="f" aria-label="Remonter le store"><i></i></button>')}</div>`,
      css: `${BASE}${BCSS}
.fond { inset: 130px 0 auto; }
.p { position: absolute; inset: 0 0 auto; transform: translateY(-104px); transition: transform 340ms cubic-bezier(.5, -.5, .3, 1); }
.box[data-on] .p { transform: none; transition: transform 700ms cubic-bezier(.3, .1, .2, 1); }
.to { height: 104px; padding: 30px 16px 0; background: repeating-linear-gradient(var(--sunken) 0 28px, color-mix(in srgb, var(--ink) 16%, var(--sunken)) 28px 30px); border-bottom: 8px solid var(--ink); }
.to p { font-size: 20px; line-height: 30px; font-weight: 700; }
.to small { display: block; font-size: 15px; line-height: 30px; }
.p .f { position: absolute; right: 22px; top: 100%; height: 56px; transition: transform 120ms; }
.p .f:hover { background: none; transform: translateY(5px); }
.f i { display: block; width: 2px; height: 32px; margin: 0 auto; background: var(--ink); position: absolute; left: 21px; top: 0; }
.f i::after { content: ""; position: absolute; left: -7px; top: 100%; width: 16px; height: 16px; border-radius: 50%; background: var(--accent); border: 2px solid var(--ink); }${RM}`,
      js: couche,
    },
    {
      id: 'en-bas', name: 'Sous le pouce', idea: 'Il monte du bas, avec deux grands boutons : la page reste entière et la réponse est à portée de main.',
      html: `<div class="box">${accueil}${ban('<b>Bienvenue, Léa</b><p>Choisis trois créneaux, la liste suit.</p><div class="r"><button class="f">Plus tard</button><button class="f oui">Choisir</button></div>')}</div>`,
      css: `${BASE}${BCSS}
.fond { inset: 0 0 auto; }
.fond p { margin-bottom: 14px; }
.p { position: absolute; inset: auto 0 0; padding: 16px; background: var(--ink); color: var(--surface); transform: translateY(101%); transition: transform 260ms cubic-bezier(.5, 0, .9, .5); }
.box[data-on] .p { transform: none; transition: transform 520ms ${SPR}; }
.p::after { content: ""; position: absolute; inset: 100% 0 auto; height: 40px; background: var(--ink); }
.p b { font-size: 20px; line-height: 1.2; }
.r { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
.r .f { width: 100%; height: 48px; border: 1.5px solid var(--surface); font-size: 16px; font-weight: 600; }
.r .f:hover { background: color-mix(in srgb, var(--surface) 16%, transparent); }
.r .oui, .r .oui:hover { background: var(--surface); color: var(--ink); }
.p :focus-visible { outline-color: var(--surface); }${RM}`,
      js: couche,
    },
    {
      id: 'phrase', name: 'Une phrase', idea: 'Pas de bande : une grande phrase qui fait partie de la page, et un trait qui la souligne.',
      html: `<div class="box"><div class="fl">${ban('<div class="z"><p>Bonjour Léa. <span>On prépare ta semaine ?</span></p><button class="f mot">Plus tard</button></div>')}${accueil}</div></div>`,
      css: `${BASE}${BCSS}
.p { display: grid; grid-template-rows: 0fr; padding: 0 16px; opacity: 0; transition: grid-template-rows 320ms cubic-bezier(.4, 0, .1, 1), opacity 160ms; }
.box[data-on] .p { grid-template-rows: 1fr; opacity: 1; transition: grid-template-rows 420ms cubic-bezier(.4, 0, .1, 1), opacity 400ms 160ms; }
.z { min-height: 0; overflow: hidden; }
.p p { padding-top: 16px; font-size: 28px; line-height: 1.25; letter-spacing: -.015em; font-weight: 300; }
.p span { font-weight: 700; background: linear-gradient(var(--accent) 0 0) 0 96% / 0 4px no-repeat; transition: background-size 200ms; }
.box[data-on] .p span { background-size: 100% 4px; transition: background-size 600ms 420ms cubic-bezier(.5, 0, .1, 1); }
.mot { width: auto; font-size: 15px; color: var(--muted); text-decoration: underline; text-underline-offset: 3px; }
.fond { position: relative; inset: auto; }
.fond h4 { font-size: 19px; }${RM}`,
      js: couche,
    },
  ],
};

/* ---------- Pied ---------- */
const LEG = ['Conditions', 'Confidentialité', 'Contact', 'Signaler'];
const lien = (n) => `<button class="a">${n}</button>`;
const LK = `
.a { min-height: 44px; padding: 0; border: 0; background: none; text-align: left; cursor: pointer; }
.a:hover { text-decoration: underline 2px; text-underline-offset: 4px; }`;
const fin = '<div class="fin"><b>Bilan de sprint</b><p>Dimanche, pour 4 personnes.</p></div>';
const FINCSS = `
.box { height: 300px; }
.fin { padding: 18px 16px; }
.fin b { font-size: 20px; }
.fin p { margin-top: 4px; color: var(--muted); }`;
const descend = (root) => {
  const s = root.querySelector('.s'), t = root.querySelector('.ouvre'), box = root.querySelector('.box'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const low = () => s.scrollTop > (s.scrollHeight - s.clientHeight) * 0.6;
  const paint = () => { const on = low(); box.toggleAttribute('data-on', on); t.textContent = on ? 'Remonter' : 'Aller en bas'; };
  const go = (on) => s.scrollTo({ top: on ? s.scrollHeight : 0, behavior: calm.matches ? 'auto' : 'smooth' });
  s.addEventListener('scroll', paint);
  t.addEventListener('click', () => { clearTimeout(timer); go(!low()); });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { go(false); t.focus({ preventScroll: true }); } });
  const timer = setTimeout(() => go(true), 700);
  return () => clearTimeout(timer);
};
const pied = {
  id: 'pied', name: 'Pied de page', size: 'm',
  spec: 'En bas de chaque page, les liens légaux. Aucun mouvement décrit.',
  trigger: 'touche le bouton de la carte, ou survole les liens',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un filet et les liens légaux, rien d’autre.',
      html: `<div class="box">${fin}<div class="pi">${LEG.map(lien).join('')}</div></div>`,
      css: `${BASE}${FINCSS}${LK}
.pi { position: absolute; inset: auto 0 0; display: flex; flex-wrap: wrap; gap: 0 18px; padding: 8px 16px; border-top: 1px solid var(--line); font-size: 14px; color: var(--muted); }`,
    },
    {
      id: 'rangees', name: 'Rangées à ouvrir', idea: 'Trois sujets fermés, un seul ouvert à la fois : tout y est sans tout montrer.',
      html: `<div class="box"><div class="fin"><b>Bilan de sprint</b></div><div class="pi">${[['L’app', ['Nouveautés', 'Installer']], ['Aide', ['Contact', 'Signaler']], ['Règles', ['Conditions', 'Confidentialité']]].map(([t, l]) => `<section><button class="o" aria-expanded="false">${t}<i></i></button><div class="v"><div>${l.map(lien).join('')}</div></div></section>`).join('')}</div></div>`,
      css: `${BASE}${FINCSS}${LK}
.pi { position: absolute; inset: auto 0 0; padding: 0 16px 8px; background: var(--sunken); border-top: 3px solid var(--ink); }
section + section { border-top: 1px solid var(--line); }
.o { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 54px; padding: 0; border: 0; background: none; font-size: 17px; font-weight: 700; cursor: pointer; }
.o i { width: 14px; height: 14px; background: linear-gradient(currentColor 0 0) 50% / 100% 2px no-repeat, linear-gradient(currentColor 0 0) 50% / 2px 100% no-repeat; transition: transform 260ms var(--ease); }
.o[aria-expanded=true] i { transform: rotate(45deg); }
.v { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 260ms cubic-bezier(.4, 0, .1, 1); }
.o[aria-expanded=true] + .v { grid-template-rows: 1fr; }
.v > div { min-height: 0; overflow: hidden; display: flex; gap: 22px; }${RM}`,
      js(root) {
        const o = [...root.querySelectorAll('.o')];
        const set = (k) => o.forEach((b, i) => { b.setAttribute('aria-expanded', i === k); b.nextElementSibling.inert = i !== k; });
        set(-1);
        const timer = setTimeout(() => set(1), 500);
        o.forEach((b, i) => b.addEventListener('click', () => { clearTimeout(timer); set(b.getAttribute('aria-expanded') === 'true' ? -1 : i); }));
        root.querySelector('.box').addEventListener('keydown', (e) => { if (e.key === 'Escape') { const b = o.find((x) => x.getAttribute('aria-expanded') === 'true'); set(-1); b?.focus(); } });
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'dessous', name: 'Sous la page', idea: 'La page se soulève comme une feuille et découvre le pied, déjà là dessous.',
      html: `<div class="box"><div class="s" tabindex="0" role="region" aria-label="Fin de page"><div class="feu"><button class="k ouvre">Aller en bas</button>${LISTE.replace(/<li data-j="(Vendredi|Samedi|Dimanche|Jeudi)".*?<\/li>/g, '')}</div><div class="pi"><b>À dimanche prochain.</b>${LEG.map(lien).join('')}</div></div></div>`,
      css: `${BASE}${LCSS}${FINCSS}${LK}
.feu { position: relative; z-index: 1; min-height: 320px; padding: 14px 0; background: var(--surface); border-bottom: 2px solid var(--ink); border-radius: 0 0 22px 22px; }
.feu .k { margin: 0 14px 12px; }
.pi { position: sticky; bottom: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 2px 14px; height: 176px; align-content: center; padding: 14px 18px; background: var(--ink); color: var(--surface); }
.pi b { grid-column: 1 / -1; font-size: 21px; margin-bottom: 6px; }
.s { background: var(--ink); }
.pi :focus-visible { outline-color: var(--surface); }`,
      js: descend,
    },
    {
      id: 'signature', name: 'Signature', idea: 'Le nom de l’app en énorme, posé sur le bord : une fin de page qu’on retient.',
      html: `<div class="box"><div class="s" tabindex="0" role="region" aria-label="Fin de page"><div class="hau"><button class="k ouvre">Aller en bas</button>${fin}</div><div class="pi"><div class="ls">${LEG.map(lien).join('')}</div><div class="nom" aria-label="Équipe">${[...'équipe'].map((l, i) => `<span style="--i:${i}" aria-hidden="true">${l}</span>`).join('')}</div></div></div></div>`,
      css: `${BASE}${LCSS}${FINCSS}${LK}
.hau { height: 250px; padding: 14px 0; }
.hau .k { margin: 0 16px; }
.pi { padding: 8px 16px 0; background: var(--accent); color: var(--accent-ink); overflow: hidden; container-type: inline-size; }
.ls { display: grid; grid-template-columns: 1fr 1fr; }
.nom { display: flex; height: .82em; margin-top: -.08em; overflow: hidden; font-size: 31cqi; line-height: .92; font-weight: 800; letter-spacing: -.06em; }
.nom span { transform: translateY(105%); transition: transform 200ms; }
.box[data-on] .nom span { transform: none; transition: transform 760ms ${SPR} calc(var(--i) * 60ms); }
.pi :focus-visible { outline-color: var(--accent-ink); }${RM}`,
      js: descend,
    },
    {
      id: 'une-ligne', name: 'Une ligne', idea: 'Une seule ligne toujours là ; le reste monte au-dessus quand on le demande.',
      html: `<div class="box">${fin}<div class="p" tabindex="-1" role="region" aria-label="Liens légaux">${LEG.map(lien).join('')}</div><button class="ouvre">Équipe, 2026<span>À propos <i></i></span></button></div>`,
      css: `${BASE}${FINCSS}${LK}
.ouvre { position: absolute; inset: auto 0 0; display: flex; align-items: center; justify-content: space-between; height: 48px; padding: 0 16px; border: 0; border-top: 1px solid var(--line); background: var(--surface); cursor: pointer; }
.ouvre span { font-weight: 600; }
.ouvre i { display: inline-block; width: 9px; height: 9px; margin: 0 2px 2px 6px; border: solid; border-width: 2px 0 0 2px; transform: rotate(45deg) translate(2px, 2px); transition: transform 160ms; }
.box[data-on] .ouvre i { transform: rotate(225deg) translate(2px, 2px); }
.ouvre:focus-visible { outline-offset: -4px; }
.p { position: absolute; inset: auto 0 48px; display: grid; background: var(--surface); border-top: 2px solid var(--ink); transform: translateY(101%); transition: transform 180ms cubic-bezier(.3, 0, .2, 1); }
.box[data-on] .p { transform: none; }
.p .a { min-height: 40px; height: 44px; padding: 0 16px; }
.p .a + .a { border-top: 1px solid var(--line); }
.fin { padding-top: 14px; }${RM}`,
      js: couche,
    },
    {
      id: 'et-apres', name: 'Et après ?', idea: 'Le bas de page propose la suite avant les règles : on repart au lieu de s’arrêter.',
      html: `<div class="box"><div class="pi"><button class="su"><small>Et après ?</small><b>Semaine du 28 décembre</b><i aria-hidden="true"></i></button><div class="ls">${LEG.slice(0, 3).map(lien).join('')}</div></div>${fin}</div>`,
      css: `${BASE}${FINCSS}${LK}
.pi { position: absolute; inset: auto 0 0; }
.su { position: relative; display: block; width: 100%; padding: 20px 74px 22px 16px; border: 0; background: color-mix(in srgb, var(--accent) 15%, var(--surface)); text-align: left; cursor: pointer; overflow: hidden; }
.su small { display: block; font-size: 15px; }
.su b { font-size: 25px; line-height: 1.15; letter-spacing: -.01em; }
.su i { position: absolute; right: 18px; top: 50%; width: 34px; height: 3px; background: var(--ink); transition: width 420ms var(--ease); }
.su i::after { content: ""; position: absolute; right: 1px; top: -6px; width: 12px; height: 12px; border: solid var(--ink); border-width: 3px 3px 0 0; transform: rotate(45deg); }
.su:hover i, .su:focus-visible i { width: 56px; }
.su:focus-visible { outline-offset: -4px; }
.ls { display: flex; gap: 20px; padding: 4px 16px; font-size: 14px; }${RM}`,
    },
    {
      id: 'recu', name: 'Reçu', idea: 'La semaine résumée comme un reçu : le bas de page rend compte au lieu de lister des liens.',
      html: `<div class="box"><div class="fin"><button class="k ouvre">Voir le reçu</button></div><div class="p" tabindex="-1" role="region" aria-label="Résumé de la semaine"><dl><div><dt>Réunions prévues</dt><dd>7</dd></div><div><dt>Articles commandés</dt><dd>23</dd></div><div><dt>Salles libérées</dt><dd>3</dd></div></dl><div class="ls">${LEG.slice(0, 3).map(lien).join('')}</div></div></div>`,
      css: `${BASE}${FINCSS}${LK}
.box { background: var(--sunken); }
.p { position: absolute; inset: auto 20px 0; padding: 20px 16px 4px; background: var(--surface); clip-path: polygon(0 8px, 5% 0, 10% 8px, 15% 0, 20% 8px, 25% 0, 30% 8px, 35% 0, 40% 8px, 45% 0, 50% 8px, 55% 0, 60% 8px, 65% 0, 70% 8px, 75% 0, 80% 8px, 85% 0, 90% 8px, 95% 0, 100% 8px, 100% 100%, 0 100%); transform: translateY(101%); transition: transform 160ms ease-in; }
.box[data-on] .p { transform: none; transition: transform 700ms steps(8, end); }
dl { margin: 0; font-variant-numeric: tabular-nums; }
dl div { display: flex; align-items: baseline; gap: 6px; min-height: 34px; }
dl div::before { content: ""; order: 1; flex: 1; border-bottom: 2px dotted var(--muted); }
dd { order: 2; margin: 0; font-size: 20px; font-weight: 700; }
.ls { display: flex; justify-content: space-between; margin-top: 8px; border-top: 2px dashed var(--ink); font-size: 14px; }${RM}`,
      js: couche,
    },
    {
      id: 'en-phrase', name: 'En une phrase', idea: 'Les liens sont dans une phrase qu’on lit vraiment ; chaque mot se souligne sous la souris.',
      html: `<div class="box">${fin}<p class="pi">Tes fiches restent <button class="a">à toi</button>. On suit <span class="nw"><button class="a">ces règles</button>,</span> et on répond à <span class="nw"><button class="a">tous les messages</button>.</span></p></div>`,
      css: `${BASE}${FINCSS}
.box .pi { position: absolute; inset: auto 16px 10px; padding-top: 14px; font-size: 22px; line-height: 44px; font-weight: 300; }
.a { height: 44px; padding: 0 1px; border: 0; background: linear-gradient(var(--ink) 0 0) 0 78% / 100% 1.5px no-repeat, linear-gradient(var(--accent) 0 0) 0 80% / 0 5px no-repeat; font-weight: 600; cursor: pointer; transition: background-size 380ms var(--ease); }
.a:hover, .a:focus-visible { background-size: 100% 1.5px, 100% 5px; }
.nw { white-space: nowrap; }${RM}`,
    },
  ],
};

export default { id: 'couches', label: 'Couches et navigation', items: [entete, rail, tiroir, fenetre, palet, menud, panneau, bandeau, pied] };
