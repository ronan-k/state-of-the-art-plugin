// Page layouts: each variant is one phone screen. The drawings and the frame below are pasted into every variant's html and css, so the export stands alone.
const DESSINS = {
  curry: '<circle class="da" cx="50" cy="50" r="46"/><circle class="dg" cx="50" cy="50" r="39"/><path class="dw" d="M50 11a39 39 0 0 0-27 67c12-7 7-20 15-29s18-18 12-38z"/><circle class="dh" cx="62" cy="32" r="5"/><circle class="dh" cx="74" cy="46" r="5"/><circle class="dh" cx="59" cy="50" r="5"/><circle class="dh" cx="70" cy="64" r="5"/><circle class="dh" cx="52" cy="70" r="5"/><path class="dj" d="M44 60q8-9 16-2-8 8-16 2zM66 54q2-11 12-11 0 11-12 11zM40 80q4-8 12-5-4 8-12 5z"/>',
  gratin: '<rect class="da" x="1" y="40" width="98" height="20" rx="9"/><rect class="da" x="8" y="18" width="84" height="64" rx="18"/><rect class="dh" x="15" y="25" width="70" height="50" rx="12"/><path class="dn dg" d="M25 34q9 16 0 32M37 32q9 18 0 36M49 32q9 18 0 36M61 32q9 18 0 36M73 34q9 16 0 32"/><circle class="dj" cx="33" cy="42" r="2.5"/><circle class="dj" cx="56" cy="60" r="2.5"/><circle class="dj" cx="69" cy="44" r="2.5"/>',
  soupe: '<circle class="de" cx="50" cy="50" r="45"/><circle class="dg" cx="50" cy="50" r="38"/><path class="dn dw" d="M30 52c0-26 40-26 40-2 0 20-28 20-28 3 0-11 16-11 16 0"/><path class="dj" d="M62 68q4-11 15-9-3 12-15 9zM24 34q9-6 15 2-9 6-15-2z"/>',
  omelette: '<circle class="db" cx="50" cy="50" r="46"/><circle class="dw" cx="50" cy="50" r="37"/><path class="dg" d="M19 58c0-22 16-33 33-33s31 10 30 27c-1 14-14 22-32 22s-31-5-31-16z"/><path class="dh" d="M23 53c2-16 14-24 29-24s26 8 26 20c-12-6-38-8-55 4z"/><circle class="dj" cx="42" cy="39" r="2.6"/><circle class="dj" cx="56" cy="36" r="2.6"/><circle class="dj" cx="66" cy="43" r="2.6"/><circle class="dj" cx="38" cy="62" r="2.6"/><circle class="dj" cx="60" cy="63" r="2.6"/>',
  pates: '<circle class="dk" cx="50" cy="50" r="46"/><circle class="dw" cx="50" cy="50" r="38"/><circle class="dh" cx="48" cy="52" r="27"/><path class="dn dg" d="M25 52a23 23 0 0 1 46-3M71 57a23 23 0 0 1-43 6M32 52a16 16 0 0 1 32-2M63 58a16 16 0 0 1-27 4M40 52a8 8 0 1 1 8 8"/><circle class="dg" cx="72" cy="31" r="11"/><circle class="dw" cx="72" cy="31" r="8"/><path class="dn dg" d="M72 24v14M65 31h14"/><path class="dj" d="M30 34q8-11 18-4-8 10-18 4z"/>',
  tarte: '<path class="dg" d="M50 50V5a45 45 0 1 1-39 22.500z"/><path class="dh" d="M50 50V13a37 37 0 1 1-32 18.500z"/><g class="dn dj"><circle cx="66" cy="33" r="6"/><circle cx="74" cy="53" r="6"/><circle cx="59" cy="54" r="5"/><circle cx="57" cy="74" r="6"/><circle cx="38" cy="70" r="5"/><circle cx="26" cy="54" r="5"/></g>',
  poisson: '<ellipse class="dk" cx="50" cy="50" rx="49" ry="36"/><ellipse class="dw" cx="50" cy="50" rx="42" ry="29"/><path class="da" d="M14 50c14-23 42-22 56-5l15-12q-5 17 0 34L70 55c-14 17-42 18-56-5z"/><circle class="dw" cx="27" cy="46" r="3"/><path class="dn dw" d="M38 38q8 12 0 24M50 38q7 12 0 24"/><circle class="dh" cx="64" cy="70" r="8"/><circle class="dh" cx="46" cy="74" r="7"/>',
  salade: '<circle class="db" cx="50" cy="50" r="46"/><circle class="dc" cx="50" cy="50" r="40"/><path class="dj" d="M16 44q8-26 32-24 2 22-32 24zM54 18q26 2 30 28-26 2-30-28zM22 58q24-2 28 26-26-2-28-26zM58 84q-2-26 26-28-2 24-26 28z"/><circle class="dm" cx="46" cy="46" r="11"/><circle class="dm" cx="64" cy="58" r="9"/><circle class="dm" cx="40" cy="66" r="8"/><path class="dw" d="M56 34l9 3-3 9-9-3zM28 44l8 2-2 8-8-2zM52 68l8 2-2 8-8-2z"/>',
};
export const plat = (id) => `<svg class="d" viewBox="0 0 100 100" aria-hidden="true">${DESSINS[id]}</svg>`;
const D = `.d { display: block; width: 100%; aspect-ratio: 1; }
.d .da { fill: var(--accent); } .d .db { fill: color-mix(in srgb, var(--accent) 50%, white); } .d .dc { fill: color-mix(in srgb, var(--accent) 16%, var(--surface)); } .d .de { fill: var(--ink); } .d .dk { fill: var(--line); } .d .dw { fill: oklch(from var(--warn) .97 .02 h); } .d .dg { fill: oklch(from var(--warn) .76 .15 h); } .d .dh { fill: oklch(from var(--warn) .9 .08 h); } .d .dj { fill: var(--ok); } .d .dm { fill: color-mix(in srgb, var(--alert) 80%, black); }
.d .dn { fill: none; stroke-width: 3; stroke-linecap: round; } .d .dn.dg { stroke: oklch(from var(--warn) .76 .15 h); } .d .dn.dw { stroke: oklch(from var(--warn) .97 .02 h); } .d .dn.dj { stroke: var(--ok); }`;
export const T = `
.tel { position: relative; width: 100%; max-width: 340px; height: 620px; overflow: auto; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font-size: 15px; line-height: 1.35; text-align: left; scrollbar-width: none; }
:where(.tel) :where(h2, h3, p, ul, ol, dl, dd, fieldset) { margin: 0; padding: 0; border: 0; list-style: none; font-size: inherit; }
:where(.tel) :where(button) { min-height: 44px; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: inherit; cursor: pointer; }
.fix { position: relative; display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.go { min-height: 48px; padding: 0 20px; border-radius: var(--r); background: var(--accent); color: var(--accent-ink); font-weight: 600; text-align: center; }
@media (prefers-reduced-motion: reduce) { .tel *, .tel *::before, .tel *::after { animation-duration: 1ms !important; animation-delay: 0s !important; transition: none !important; scroll-behavior: auto !important; } }
${D}`;
export const tel = (html) => `<div class="tel">${html}</div>`;
export const fix = (html) => tel(`<div class="fix">${html}</div>`);

const aujourdhui = {
  id: 'aujourdhui', name: 'Aujourd’hui', size: 'm', trigger: 'touche, glisse ou change le plat du soir',
  spec: 'Date, très grand titre avec le plat du soir, « Commencer », « Changer », ruban de la semaine, puis ce qu’il reste à faire avant ce soir.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Le plat du soir en titre, la semaine en points, les tâches en lignes.',
      html: tel(`<div class="p"><p class="m">Mardi 12 janvier</p><h2>Ce soir, <em>curry de pois chiches</em></h2><p class="du">35 min</p>
<div class="r"><button class="go">Commencer</button><button class="li">Changer</button></div>
<section><div class="h"><h3>Ta semaine</h3><button class="li">La préparer</button></div><ol>${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => `<li${i === 1 ? ' aria-current="date"' : ''}><i${[0, 1, 2, 4, 6].includes(i) ? ' class="on"' : ''} style="--i:${i}"></i>${j}</li>`).join('')}</ol></section>
<section><h3>Avant ce soir</h3><button class="ln">3 articles à acheter<b>›</b></button><button class="ln">2 fiches à relire<b>›</b></button></section></div>`),
      css: `${T}
.p { padding: 22px 20px; animation: m 260ms var(--ease) both; }
.m, .du { color: var(--muted); }
h2 { margin: 6px 0 12px; font-size: 40px; line-height: 1.04; letter-spacing: -.02em; }
em { display: inline-block; font-style: normal; color: color-mix(in srgb, var(--accent) 70%, var(--ink)); animation: m 260ms 120ms var(--ease) both; }
.r, .h { display: flex; align-items: center; gap: 18px; }
.r { margin-top: 14px; }
.go { transition: transform 140ms var(--ease), box-shadow 140ms; }
.go:hover { transform: translateY(-2px); box-shadow: 0 3px 0 var(--ink); }
.go:active { transform: scale(.97); box-shadow: none; }
.li { text-decoration: underline 2px; text-underline-offset: 4px; }
section { margin-top: 24px; }
.h { justify-content: space-between; }
h3 { font-size: 17px; }
ol { display: flex; justify-content: space-between; border-top: 1px solid var(--line); padding-top: 14px; }
li { display: grid; justify-items: center; gap: 6px; padding-bottom: 4px; }
li[aria-current] { font-weight: 700; border-bottom: 2px solid var(--ink); }
i { width: 12px; height: 12px; border: 1.5px solid var(--accent); border-radius: 50%; }
i.on { background: var(--accent); animation: r 240ms calc(var(--i) * 55ms + 260ms) var(--ease); }
.ln { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 48px; border-bottom: 1px solid var(--line); }
.ln b { transition: transform 140ms var(--ease); } .ln:hover b { transform: translateX(3px); }
@keyframes m { from { opacity: 0; transform: translateY(12px); } }
@keyframes r { 50% { transform: scale(1.12); } }`,
      js(root) {
        const plats = [['curry de pois chiches', '35 min'], ['omelette aux herbes', '12 min'], ['gratin de courge', '55 min']];
        const em = root.querySelector('em'), du = root.querySelector('.du'), go = root.querySelector('.go');
        let n = 0;
        root.querySelector('.r .li').addEventListener('click', () => { n = (n + 1) % plats.length; [em.textContent, du.textContent] = plats[n]; go.textContent = 'Commencer'; em.getAnimations().forEach((a) => { a.cancel(); a.play(); }); });
        go.addEventListener('click', () => { go.textContent = go.textContent === 'Commencer' ? 'Étape 1 sur 6 ›' : 'Commencer'; });
      },
    },
    {
      id: 'affiche', name: 'Affiche', idea: 'Le plat prend tout l’écran. On balaie de côté pour voir les deux autres idées du soir.',
      html: fix(`<div class="s" tabindex="0" aria-label="Trois idées pour ce soir">${[['curry', 'Curry de pois chiches', '35 min, il manque la coriandre', 'x'], ['tarte', 'Tarte aux poireaux', '50 min, tout est à la maison', 'y'], ['poisson', 'Poisson au four', '30 min, à acheter aujourd’hui', 'z']].map(([d, t, s, c]) => `<article class="${c}"><div class="im">${plat(d)}</div><h2>${t}</h2><p>${s}</p><button class="b">Commencer</button></article>`).join('')}</div><div class="n" aria-hidden="true"><i class="on"></i><i></i><i></i></div>`),
      css: `${T}
.s { flex: 1; display: flex; overflow: auto hidden; scroll-snap-type: x mandatory; scrollbar-width: none; }
article { position: relative; flex: 0 0 100%; display: flex; flex-direction: column; justify-content: flex-end; padding: 22px; scroll-snap-align: start; scroll-snap-stop: always; overflow: hidden; }
.x { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); } .y { background: color-mix(in srgb, var(--ok) 24%, var(--surface)); } .z { background: color-mix(in srgb, var(--accent) 22%, var(--surface)); }
.im { position: absolute; width: 430px; left: 50%; top: -76px; translate: -50% 0; animation: tour 900ms var(--ease) both; }
h2 { position: relative; font-size: 38px; line-height: 1; letter-spacing: -.025em; }
p { position: relative; margin: 10px 0 16px; }
.b { position: relative; min-height: 56px; border-radius: var(--r); background: var(--ink); color: var(--surface); font-weight: 600; text-align: center; }
.b:active { transform: scale(.97); }
.n { position: absolute; top: 12px; left: 22px; right: 22px; display: flex; gap: 6px; }
.n i { flex: 1; height: 4px; background: color-mix(in srgb, var(--ink) 25%, transparent); transition: flex 300ms var(--ease), background-color 200ms; }
.n .on { flex: 3; background: var(--ink); }
@keyframes tour { from { transform: rotate(-50deg) scale(.8); } }`,
      js(root) {
        const s = root.querySelector('.s'), pts = [...root.querySelectorAll('.n i')];
        s.addEventListener('scroll', () => { const n = Math.round(s.scrollLeft / s.clientWidth); pts.forEach((p, i) => p.classList.toggle('on', i === n)); });
        s.addEventListener('click', (e) => { const b = e.target.closest('.b'); if (b) b.textContent = b.textContent === 'Commencer' ? 'Étape 1 sur 6 ›' : 'Commencer'; });
      },
    },
    {
      id: 'rebours', name: 'À rebours', idea: 'On règle l’heure du repas, la soirée se recale dessus. On sait quand s’y mettre.',
      html: tel(`<div class="h"><p>À table à</p><div class="r"><button aria-label="15 minutes plus tôt">−</button><output data-d="0">19:30</output><button aria-label="15 minutes plus tard">+</button></div><p><strong>Curry de pois chiches</strong> pour 4</p></div>
<ol>${[[-60, 'Achète la coriandre', 'En rentrant', 34], [-35, 'Rince et lance le riz', 'Puis émince les oignons', 34], [-25, 'Fais revenir les épices', 'Ajoute les pois chiches', 46], [-5, 'Goûte, sale, éteins', '', 12], [0, 'À table', '', 0]].map(([d, t, s, g]) => `<li style="padding-bottom:${g}px"><label><time data-d="${d}"></time><input type="checkbox"><span>${t}${s ? `<small>${s}</small>` : ''}</span></label></li>`).join('')}</ol>`),
      css: `${T}
.h { container-type: inline-size; padding: 18px 20px 16px; background: var(--ink); color: var(--surface); }
.r { display: flex; align-items: center; justify-content: space-between; margin: 2px 0 8px; }
.r button { flex: none; width: 48px; height: 48px; border: 1.5px solid currentColor; border-radius: 50%; font-size: 24px; text-align: center; }
.r button:active { transform: scale(.9); }
output { font-size: clamp(36px, 20cqi, 62px); font-weight: 700; line-height: 1; letter-spacing: -.04em; }
output, time { display: block; font-variant-numeric: tabular-nums; }
ol { padding: 20px 20px 24px; }
li { position: relative; }
li:not(:last-child)::before { content: ""; position: absolute; left: 74px; top: 30px; bottom: -14px; width: 3px; background: var(--line); }
label { position: relative; display: grid; grid-template-columns: 52px 24px 1fr; gap: 10px; align-items: start; min-height: 44px; padding-top: 8px; cursor: pointer; }
time { font-weight: 700; font-size: 17px; }
input { appearance: none; width: 24px; height: 24px; margin: 0; border: 3px solid var(--ink); border-radius: 50%; background: var(--surface); transition: background-color 160ms, transform 260ms cubic-bezier(.3, 1.8, .5, 1); }
input:checked { background: var(--accent); transform: scale(.8); }
span { font-weight: 600; font-size: 17px; } small { display: block; font-size: 14px; font-weight: 400; color: var(--muted); }
label:has(:checked) :is(span, time) { color: var(--muted); text-decoration: line-through; }`,
      js(root) {
        let h = 19 * 60 + 30;
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, all = [...root.querySelectorAll('[data-d]')];
        const ol = root.querySelector('ol'), out = root.querySelector('output');
        let vu = h, r;
        const ecrit = () => all.forEach((t) => { const m = vu + +t.dataset.d; t.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; });
        // All the times run together, minute by minute, and the evening slides as one block.
        const paint = (s) => {
          cancelAnimationFrame(r);
          if (!s || calme) { vu = h; ecrit(); return; }
          const de = vu, t0 = performance.now();
          out.setAttribute('aria-busy', true);
          const pas = (t) => { const p = Math.min(1, Math.max(0, t - t0) / 320); vu = Math.round(de + (h - de) * (1 - (1 - p) ** 2)); ecrit(); if (p < 1) r = requestAnimationFrame(pas); else out.removeAttribute('aria-busy'); };
          pas(t0);
          ol.animate([{ transform: `translateY(${s * -14}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' });
        };
        root.querySelectorAll('.r button').forEach((b, i) => b.addEventListener('click', () => { const s = i ? 1 : -1; if (h + s * 15 < 17 * 60 || h + s * 15 > 22 * 60) return; h += s * 15; paint(s); }));
        paint(0); return () => cancelAnimationFrame(r);
      },
    },
    {
      id: 'paquet', name: 'Oui ou non', idea: 'Une idée à la fois : on jette la carte à gauche ou on la garde à droite. Fini d’hésiter devant une liste.',
      html: fix(`<h2>On mange quoi ?</h2><div class="z"><div class="f"><p>Plus d’idées pour ce soir.</p><button class="go">Reprendre le paquet</button></div>${[['pates', 'Pâtes au citron', '18 min'], ['salade', 'Salade de betterave', '15 min'], ['gratin', 'Gratin de courge', '55 min'], ['curry', 'Curry de pois chiches', '35 min']].map(([d, t, m]) => `<article><div class="im">${plat(d)}</div><h3>${t}</h3><p>${m}</p></article>`).join('')}</div><div class="r"><button class="no">Pas ce soir</button><button class="ye">Ce soir</button></div><p class="sr" role="status"></p>`),
      css: `${T}
.fix { padding: 18px; background: var(--sunken); }
h2 { font-size: 24px; letter-spacing: -.01em; }
.z { position: relative; flex: 1; margin: 16px 0 34px; }
article, .f { position: absolute; inset: 0; display: grid; align-content: center; justify-items: center; gap: 6px; text-align: center; }
article { border: 1.5px solid var(--ink); border-radius: 18px; background: var(--surface); cursor: grab; touch-action: pan-y; user-select: none; transform-origin: 50% 100%; transform: translateY(calc(var(--k, 0) * 9px)) scale(calc(1 - var(--k, 0) * .05)); transition: transform 300ms var(--ease); }
article.t { transition: none; }
.im { width: 230px; margin-bottom: 10px; }
h3 { font-size: 26px; letter-spacing: -.01em; } article p { color: var(--muted); }
.r { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.r button { min-height: 56px; border: 1.5px solid var(--ink); border-radius: 28px; font-weight: 600; text-align: center; }
.r button:active { transform: scale(.95); } .r button:disabled { opacity: .55; }
.ye { background: var(--accent); color: var(--accent-ink); }
.ok .r { grid-template-columns: auto 1fr; } .ok .no { padding: 0 18px; }`,
      js(root) {
        const f = root.querySelector('.fix'), h = root.querySelector('h2'), no = root.querySelector('.no'), ye = root.querySelector('.ye'), st = root.querySelector('.sr');
        const all = [...root.querySelectorAll('article')].reverse();
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let n = 0, ok = false;
        const paint = () => {
          all.forEach((c, i) => { c.style.transform = ''; c.style.setProperty('--k', Math.max(0, i - n)); c.style.zIndex = 9 - i; c.inert = i !== n; c.style.display = i < n || i > n + 2 ? 'none' : ''; });
          f.classList.toggle('ok', ok); h.textContent = ok ? 'C’est décidé.' : 'On mange quoi ?';
          no.textContent = ok ? 'Changer' : 'Pas ce soir'; ye.textContent = ok ? 'Commencer' : 'Ce soir';
          no.disabled = ye.disabled = n >= all.length; st.textContent = ok ? `${all[n].querySelector('h3').textContent}, ce soir` : '';
        };
        const jette = async (x = 0) => { const c = all[n]; if (!c) return; if (!calme) await c.animate([{ transform: `translateX(${x}px) rotate(${x / 14}deg)` }, { transform: 'translate(-130%, 30px) rotate(-24deg)' }], { duration: 260, easing: 'cubic-bezier(.4,0,.9,.6)' }).finished; n = all.indexOf(c) + 1; paint(); };
        const garde = (x = 0) => { const c = all[n]; if (!c) return; ok = true; paint(); if (!calme) c.animate([{ transform: `translateX(${x}px) rotate(${x / 14}deg)` }, { transform: 'scale(1.05)', offset: 0.6 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); };
        no.addEventListener('click', () => { if (ok) { ok = false; paint(); } else jette(); });
        ye.addEventListener('click', () => { if (ok) ye.textContent = 'Étape 1 sur 6 ›'; else garde(); });
        root.querySelector('.go').addEventListener('click', () => { n = 0; ok = false; paint(); });
        all.forEach((c) => {
          let x0 = null, dx = 0;
          c.addEventListener('pointerdown', (e) => { if (ok) return; x0 = e.clientX; dx = 0; c.classList.add('t'); try { c.setPointerCapture(e.pointerId); } catch {} });
          c.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; c.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; });
          const fin = () => { if (x0 === null) return; x0 = null; c.classList.remove('t'); if (dx < -90) jette(dx); else if (dx > 90) garde(dx); else c.style.transform = ''; };
          c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
        });
        paint();
      },
    },
    {
      id: 'trois-repas', name: 'Trois bandes', idea: 'Matin, midi et soir se partagent l’écran. Celle qu’on touche prend la place des autres.',
      html: fix([['Matin', 'Omelette aux herbes', '12 min', 'omelette', 'x'], ['Midi', 'Restes de tarte', 'Rien à cuire', 'tarte', 'y'], ['Soir', 'Curry de pois chiches', '35 min pour 4', 'curry', 'z']].map(([q, t, m, d, c], i) => `<section class="${c}"${i === 2 ? ' data-o' : ''}><button class="h" aria-expanded="${i === 2}"><b>${q}</b><span>${t}</span></button><div class="im">${plat(d)}</div><div class="c"><h2>${t}</h2><p>${m}</p><button class="go">${i === 2 ? 'Commencer' : 'C’est mangé'}</button></div></section>`).join('')),
      css: `${T}
section { position: relative; flex: 1 1 0; min-height: 84px; overflow: hidden; transition: flex-grow 460ms cubic-bezier(.3, 1.25, .5, 1); }
section[data-o] { flex-grow: 9; }
.x { background: var(--sunken); } .y { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 34%, var(--surface)); } .z { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
.h { position: relative; z-index: 1; display: grid; align-content: center; width: 100%; min-height: 84px; padding: 0 110px 0 20px; outline-offset: -4px; }
.h b { font-size: 22px; line-height: 1.1; } .h span { transition: opacity 160ms; }
[data-o] .h span { opacity: 0; }
.im { position: absolute; right: -14px; top: -10px; width: 112px; transition: width 460ms cubic-bezier(.3, 1.25, .5, 1), top 460ms var(--ease), right 460ms var(--ease); }
[data-o] .im { width: 262px; right: -58px; top: 14px; }
.c { position: absolute; left: 20px; right: 20px; bottom: 20px; opacity: 0; visibility: hidden; transform: translateY(20px); transition: opacity 120ms, transform 300ms var(--ease), visibility 0s 120ms; }
[data-o] .c { opacity: 1; visibility: visible; transform: none; transition: opacity 200ms 160ms, transform 300ms 160ms var(--ease), visibility 0s; }
h2 { max-width: 9em; font-size: 30px; line-height: 1.05; letter-spacing: -.02em; } .c p { margin: 4px 0 12px; }`,
      js(root) {
        const all = [...root.querySelectorAll('section')];
        all.forEach((s) => {
          s.querySelector('.h').addEventListener('click', () => all.forEach((x) => { x.toggleAttribute('data-o', x === s); x.querySelector('.h').setAttribute('aria-expanded', x === s); }));
          const go = s.querySelector('.go'), dit = go.textContent;
          go.addEventListener('click', () => { go.textContent = go.textContent === dit ? (dit === 'Commencer' ? 'Étape 1 sur 6 ›' : '✓ Mangé') : dit; });
        });
      },
    },
    {
      id: 'tuiles', name: 'Tuiles à retourner', idea: 'Tout tient sans défiler. Chaque tuile se retourne et on règle l’affaire sur place.',
      html: fix(`<div class="g"><section class="a1"><div class="in"><button class="f"><span class="im">${plat('curry')}</span><b>Curry de pois chiches</b>35 min</button><div class="v" inert><p>Coupe 2 oignons, ouvre les pois chiches, sors le lait de coco. Tout cuit dans la même casserole.</p><button class="go">Commencer</button><button class="x">Retourner</button></div></div></section>
<section><div class="in"><button class="f k"><strong class="q">3</strong>à acheter</button><div class="v" inert><label><input type="checkbox">Coriandre</label><label><input type="checkbox">Riz</label><label><input type="checkbox">Citron vert</label><button class="x">Retourner</button></div></div></section>
<section><div class="in"><button class="f"><strong class="pe">4</strong>à table</button><div class="v" inert><div class="pm"><button aria-label="Une personne de moins">−</button><output>4</output><button aria-label="Une personne de plus">+</button></div><button class="x">Retourner</button></div></div></section>
</div>`),
      css: `${T}
.g { flex: 1; display: grid; grid-template: 1.5fr 1fr / 1fr 1fr; gap: 10px; padding: 12px; background: var(--sunken); }
section { perspective: 900px; min-width: 0; } .a1 { grid-column: 1 / -1; }
.in { position: relative; height: 100%; transform-style: preserve-3d; transition: transform 560ms cubic-bezier(.35, 1.35, .5, 1); }
[data-v] .in { transform: rotateY(180deg); }
.f, .v { position: absolute; inset: 0; padding: 14px; border: 1.5px solid var(--ink); border-radius: 14px; background: var(--surface); backface-visibility: hidden; overflow: hidden; }
.f { display: flex; flex-direction: column; justify-content: flex-end; width: 100%; }
.v { transform: rotateY(180deg); display: flex; flex-direction: column; }
.f b { font-size: 24px; line-height: 1.1; } .f strong { font-size: 76px; line-height: .9; letter-spacing: -.05em; }
.im { position: absolute; width: 270px; right: -36px; top: -60px; }
.a1 .f b { max-width: 7em; }
.f.k { background: var(--accent); color: var(--accent-ink); }
.a1 .v p { font-size: 17px; margin-bottom: auto; }
.x { margin-top: auto; text-align: center; text-decoration: underline; text-underline-offset: 3px; }
label { display: flex; align-items: center; gap: 8px; min-height: 44px; cursor: pointer; } label:has(:checked) { text-decoration: line-through; color: var(--muted); }
input { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); }
.pm { display: flex; justify-content: space-between; align-items: center; margin: auto 0; } .pm button { width: 44px; border: 1.5px solid var(--ink); border-radius: 50%; font-size: 20px; text-align: center; } output { font-size: 30px; font-weight: 700; }`,
      js(root) {
        root.querySelectorAll('section').forEach((s) => {
          const f = s.querySelector('.f'), v = s.querySelector('.v');
          const tourne = (o) => { s.toggleAttribute('data-v', o); f.inert = o; v.inert = !o; (o ? v.querySelector('button, input') : f).focus({ preventScroll: true }); };
          f.addEventListener('click', () => tourne(true)); s.querySelector('.x').addEventListener('click', () => tourne(false));
        });
        const go = root.querySelector('.go'), out = root.querySelector('output');
        go.addEventListener('click', () => { go.textContent = go.textContent === 'Commencer' ? 'Étape 1 sur 6 ›' : 'Commencer'; });
        const boxes = [...root.querySelectorAll('input')];
        boxes.forEach((b) => b.addEventListener('change', () => { root.querySelector('.q').textContent = boxes.filter((x) => !x.checked).length; }));
        root.querySelectorAll('.pm button').forEach((b, i) => b.addEventListener('click', () => { out.value = root.querySelector('.pe').textContent = Math.min(12, Math.max(1, +out.value + (i ? 1 : -1))); }));
      },
    },
    {
      id: 'phrase', name: 'Une phrase', idea: 'La page se lit comme une phrase. On touche un mot souligné pour le changer.',
      html: fix(`<p class="t">Ce soir, on mange <button data-m="plat">un curry de pois chiches</button> à <button data-m="nb">quatre</button>, vers <button data-m="h">19 h 30</button>. Il faut <span>35 minutes</span> et il manque <span>la coriandre</span>.</p><button class="b">On s’y met à <span>18 h 55</span></button>`),
      css: `${T}
.t { flex: 1; padding: 26px 22px; font-size: 35px; font-weight: 600; line-height: 1.24; letter-spacing: -.022em; }
.t button { display: inline; min-height: 0; padding: 2px 0; font-weight: 700; text-decoration: underline 5px var(--accent); text-underline-offset: 7px; text-decoration-skip-ink: none; }
.t button:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); }
.fix i { display: inline-block; font-style: normal; } .t button i { text-decoration: inherit; }
.t span { white-space: nowrap; }
.b { min-height: 72px; padding: 0 22px; background: var(--ink); color: var(--surface); font-size: 19px; font-weight: 600; outline-offset: -6px; }
.b[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
.b::after { content: "→"; float: right; transition: transform 200ms var(--ease); } .b:hover::after { transform: translateX(6px); }`,
      js(root) {
        const plats = [['un curry de pois chiches', 35, 'la coriandre'], ['une omelette aux herbes', 12, 'les œufs'], ['un gratin de courge', 55, 'la crème'], ['des pâtes au citron', 18, 'le parmesan']];
        const nb = ['quatre', 'cinq', 'six', 'deux'], hs = [1170, 1200, 1230, 1140];
        const etat = { plat: 0, nb: 0, h: 0 }, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const [du, mq] = root.querySelectorAll('.t span'), dep = root.querySelector('.b span'), b = root.querySelector('.b');
        const heure = (m) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
        // Word by word, each one drops into the line.
        const ecrit = (el, t) => {
          if (el.dataset.t === t) return; el.dataset.t = t; el.textContent = t; if (calme) return;
          el.innerHTML = t.split(' ').map((m) => `<i>${m}</i>`).join(' ');
          const a = [...el.children].map((m, i) => m.animate([{ transform: 'translateY(-.7em) rotate(-6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, delay: i * 50, fill: 'backwards', easing: 'cubic-bezier(.2,1.5,.4,1)' }));
          a.at(-1).finished.then(() => { if (el.dataset.t === t) el.textContent = t; }, () => {});
        };
        root.querySelectorAll('.t button').forEach((x) => x.addEventListener('click', () => {
          const k = x.dataset.m; etat[k] = (etat[k] + 1) % 4;
          ecrit(x, k === 'plat' ? plats[etat.plat][0] : k === 'nb' ? nb[etat.nb] : heure(hs[etat.h]));
          ecrit(du, `${plats[etat.plat][1]} minutes`); ecrit(mq, plats[etat.plat][2]); ecrit(dep, heure(hs[etat.h] - plats[etat.plat][1]));
        }));
        b.setAttribute('aria-pressed', false);
        b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
      },
    },
    {
      id: 'ephemeride', name: 'Éphéméride', idea: 'Un bloc de papier au mur : on arrache la page pour voir le lendemain.',
      html: fix(`<div class="bl">${[['14', 'Jeudi', 'Poisson au four', '30 min', 'poisson'], ['13', 'Mercredi', 'Omelette aux herbes', '12 min', 'omelette'], ['12', 'Mardi', 'Curry de pois chiches', '35 min', 'curry']].map(([n, j, t, m, d]) => `<article><p class="j">${j}<span>janvier</span></p><strong>${n}</strong><div class="l"><div class="im">${plat(d)}</div><div><h2>${t}</h2><p>${m}</p></div></div></article>`).join('')}</div><div class="r"><button class="go">Commencer</button><button class="ar">Arracher la page</button></div>`),
      css: `${T}
.fix { padding: 26px 22px 18px; background: color-mix(in srgb, var(--accent) 20%, var(--sunken)); }
.bl { position: relative; flex: 1; border-top: 16px solid var(--accent); border-radius: 6px 6px 0 0; }
article { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 16px 18px; background: var(--surface); border: 1px solid var(--line); border-top: 2px dashed var(--ink); transform-origin: 0 0; touch-action: none; cursor: grab; user-select: none; }
.j { display: flex; justify-content: space-between; font-size: 20px; font-weight: 600; }
strong { margin: auto; font-size: 210px; line-height: .8; letter-spacing: -.07em; }
.l { display: flex; align-items: center; gap: 12px; padding-top: 14px; border-top: 1.5px solid var(--ink); } .im { flex: 0 0 72px; }
h2 { font-size: 20px; line-height: 1.1; } .l p { color: var(--muted); }
.r { display: grid; gap: 4px; margin-top: 14px; } .ar { text-align: center; font-weight: 600; }
.go:active { transform: translateY(2px); }`,
      js(root) {
        const all = [...root.querySelectorAll('article')].reverse(), ar = root.querySelector('.ar'), go = root.querySelector('.go');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let n = 0, dy = 0, y0 = null, bouge = false;
        const paint = () => { all.forEach((a, i) => { a.style.visibility = i < n ? 'hidden' : ''; a.style.transform = ''; a.inert = i !== n; }); ar.textContent = n === all.length - 1 ? 'Revenir à mardi' : 'Arracher la page'; go.textContent = n ? 'Voir la fiche' : 'Commencer'; };
        const arrache = async () => {
          if (bouge) return; if (n === all.length - 1) { n = 0; paint(); return; }
          bouge = true;
          if (!calme) await all[n].animate([{ transform: `rotate(${dy / 30}deg) translateY(${dy / 3}px)` }, { transform: 'rotate(9deg) translateY(16px)', offset: 0.35, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: 'rotate(34deg) translate(60px, 720px)' }], { duration: 620 }).finished;
          bouge = false; dy = 0; n += 1; paint();
        };
        ar.addEventListener('click', arrache);
        go.addEventListener('click', () => { go.textContent = n ? 'Fiche ouverte ›' : 'Étape 1 sur 6 ›'; });
        all.forEach((a) => {
          a.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; try { a.setPointerCapture(e.pointerId); } catch {} });
          a.addEventListener('pointermove', (e) => { if (y0 === null || n === all.length - 1) return; dy = Math.max(0, e.clientY - y0); a.style.transform = `rotate(${dy / 30}deg) translateY(${dy / 3}px)`; });
          const fin = () => { if (y0 === null) return; y0 = null; if (dy > 70) arrache(); else { dy = 0; a.style.transform = ''; } };
          a.addEventListener('pointerup', fin); a.addEventListener('pointercancel', fin);
        });
        paint();
      },
    },
  ],
};

const semaine = {
  id: 'semaine', name: 'Semaine', size: 'm', trigger: 'change, déplace ou ajoute un repas',
  spec: 'Titre, liens, « Cette semaine / Suivante », deux blocs dépliables, « Préparer un brouillon », puis sept jours en lignes avec deux repas et un panneau pour changer.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Sept lignes, deux repas par jour, un panneau pour changer.',
      html: tel(`<div class="p"><div class="r"><h2>Semaine</h2><button class="li">Calendrier</button><button class="li">Achats</button></div>
<div class="sg"><button aria-pressed="true">Cette semaine</button><button aria-pressed="false">Suivante</button></div>
<details><summary>Ce que j’évite</summary><label><input type="checkbox" checked>Arachide</label><label><input type="checkbox">Fromage de chèvre</label></details>
<details><summary>Envies</summary><label><input type="checkbox">Plus de soupes</label><label><input type="checkbox">Un repas de poisson</label></details>
<div class="br"><button class="go">Préparer un brouillon</button><span class="et">Au planning</span></div><p class="ms" role="status"></p><ol></ol></div>
<div class="pa" hidden><input type="search" placeholder="Chercher une fiche" aria-label="Chercher une fiche"><div></div></div>`),
      css: `${T}
.p { padding: 18px; }
.r { display: flex; align-items: center; gap: 14px; } h2 { flex: 1; font-size: 32px; letter-spacing: -.02em; }
.li { text-decoration: underline 2px; text-underline-offset: 4px; }
.sg { display: grid; grid-template-columns: 1fr 1fr; margin: 8px 0; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; } .sg button { text-align: center; } .sg [aria-pressed=true] { background: var(--ink); color: var(--surface); }
details { border-bottom: 1px solid var(--line); } summary { min-height: 44px; padding: 11px 0; cursor: pointer; font-weight: 600; } label { display: flex; align-items: center; gap: 10px; min-height: 44px; } label input { width: 20px; height: 20px; accent-color: var(--accent); }
.br { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-top: 14px; } .br .li { padding: 0 2px; }
.et { padding: 2px 8px; border: 1.5px solid var(--ink); border-radius: 4px; font-size: 13px; } .et.b { border-style: dashed; font-style: italic; }
.ms { min-height: 20px; margin: 6px 0; color: var(--muted); }
li { display: grid; grid-template-columns: 54px 1fr; padding: 10px 0; border-top: 1px solid var(--line); animation: j 320ms calc(var(--i) * 77ms) var(--ease) both; }
li > b small { display: block; font-size: 22px; line-height: 1; }
.s { display: flex; align-items: center; justify-content: space-between; gap: 8px; } .s span { color: var(--muted); font-size: 13px; display: block; } .s i { font-style: normal; font-weight: 600; } .s .v { color: var(--muted); font-weight: 400; }
.pa { grid-column: 1 / -1; padding: 10px; background: var(--sunken); animation: f 160ms; } .pa input { width: 100%; min-height: 44px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); } .pa button { display: block; width: 100%; }
@keyframes j { from { opacity: 0; transform: translateY(12px); } } @keyframes f { from { opacity: 0; } }`,
      js(root) {
        const jours = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'], idees = ['Pâtes au citron', 'Salade de betterave', 'Poisson au four', 'Riz aux œufs', 'Velouté de courge'];
        const sem = [[['Restes', 'Soupe de lentilles'], ['Salade', 'Curry de pois chiches'], ['', 'Omelette aux herbes'], ['', ''], ['Restes', 'Gratin de courge'], ['', ''], ['', 'Tarte aux poireaux']], jours.map(() => ['', ''])];
        const ol = root.querySelector('ol'), pa = root.querySelector('.pa'), q = pa.querySelector('input'), lst = pa.querySelector('div'), br = root.querySelector('.br'), et = root.querySelector('.et'), ms = root.querySelector('.ms');
        let w = 0, br0 = null, cible = null;
        const btn = (t, f, c = 'li') => { const b = document.createElement('button'); b.textContent = t; b.className = c; b.addEventListener('click', f); return b; };
        const list = (anime) => {
          pa.hidden = true; root.querySelector('.tel').append(pa); ol.textContent = '';
          sem[w].forEach((d, i) => {
            const li = document.createElement('li'); li.style.setProperty('--i', i); if (!anime) li.style.animation = 'none';
            li.innerHTML = `<b>${jours[i]}<small>${11 + i + w * 7}</small></b><div>${['Midi', 'Soir'].map((m, k) => `<div class="s"><div><span>${m}${d[k] ? ', 4 personnes' : ''}</span><i class="${d[k] ? '' : 'v'}">${d[k] || 'Rien de prévu'}</i></div></div>`).join('')}</div>`;
            li.querySelectorAll('.s').forEach((s, k) => s.append(btn(d[k] ? 'Changer' : 'Ajouter', () => { if (!pa.hidden && cible === `${i}${k}`) { pa.hidden = true; return; } cible = `${i}${k}`; li.append(pa); pa.hidden = false; q.value = ''; filtre(i, k); q.focus({ preventScroll: true }); })));
            ol.append(li);
          });
        };
        const filtre = (i, k) => { const f = () => { const r = idees.filter((x) => x.toLowerCase().includes(q.value.trim().toLowerCase())); lst.replaceChildren(...(r.length ? r.slice(0, 3).map((x) => btn(x, () => { sem[w][i][k] = x; list(); }, '')) : ['Aucun résultat'])); }; q.oninput = f; f(); };
        const actions = () => {
          et.className = br0 ? 'et b' : 'et'; et.textContent = br0 ? 'Brouillon' : 'Au planning';
          const plein = btn(br0 ? 'Valider' : 'Préparer un brouillon', () => {
            if (br0) { br0 = null; ms.textContent = 'La semaine est au planning.'; } else { br0 = JSON.stringify(sem[w]); sem[w].forEach((d, i) => { d[1] ||= idees[i % 5]; }); ms.textContent = 'Les soirs vides sont remplis.'; list(true); }
            actions();
          }, 'go');
          br.replaceChildren(plein, ...(br0 ? [btn('Écarter', () => { sem[w] = JSON.parse(br0); br0 = null; ms.textContent = 'Brouillon écarté.'; list(); actions(); })] : []), et);
        };
        root.querySelectorAll('.sg button').forEach((b, i) => b.addEventListener('click', () => { w = i; br0 = null; ms.textContent = ''; root.querySelectorAll('.sg button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); actions(); list(true); }));
        actions(); list(true);
      },
    },
    {
      id: 'grille', name: 'Grille d’assiettes', idea: 'Quatorze repas d’un coup d’œil. On touche deux cases, les plats échangent leur place.',
      html: fix(`<h2 class="sr">Semaine</h2><div class="h"><span>midi</span><span>soir</span></div><div class="g">${[['lun', 'soupe', 'curry'], ['mar', '', 'omelette'], ['mer', 'salade', 'pates'], ['jeu', '', 'poisson'], ['ven', 'pates', 'gratin'], ['sam', 'omelette', ''], ['dim', 'tarte', 'soupe']].map(([j, a, b]) => `<b>${j}</b>${[a, b].map((p, k) => `<button aria-pressed="false" data-j="${j}. ${k ? 'soir' : 'midi'}">${p ? `<span class="q" data-n="${{ soupe: 'Soupe de lentilles', curry: 'Curry de pois chiches', omelette: 'Omelette aux herbes', salade: 'Salade de betterave', pates: 'Pâtes au citron', poisson: 'Poisson au four', gratin: 'Gratin de courge', tarte: 'Tarte aux poireaux' }[p]}">${plat(p)}<em>${{ soupe: 'Soupe', curry: 'Curry', omelette: 'Omelette', salade: 'Salade', pates: 'Pâtes', poisson: 'Poisson', gratin: 'Gratin', tarte: 'Tarte' }[p]}</em></span>` : ''}</button>`).join('')}`).join('')}</div><p class="ms" role="status">Touche deux cases pour les échanger.</p>`),
      css: `${T}
.h, .g { display: grid; grid-template-columns: 58px 1fr 1fr; }
.h { align-items: end; padding: 12px 0 8px; border-bottom: 2px solid var(--ink); } .h span { grid-row: 1; text-align: center; font-weight: 600; } .h span:nth-of-type(1) { grid-column: 2; } .h span:nth-of-type(2) { grid-column: 3; }
.g { flex: 1; grid-auto-rows: 1fr; min-height: 0; }
.g b { display: grid; align-items: center; padding-left: 16px; border-bottom: 1px solid var(--line); font-size: 17px; }
.g button { display: grid; place-items: center; min-height: 0; border: 0 solid var(--line); border-width: 0 0 1px 1px; outline-offset: -3px; }
.g button:empty::before { content: "+"; display: grid; place-items: center; width: 38px; height: 38px; border: 2px dashed var(--muted); border-radius: 50%; font-size: 20px; }
.g [aria-pressed=true] { background: color-mix(in srgb, var(--accent) 26%, transparent); }
.q { display: grid; justify-items: center; font-size: 14px; line-height: 1.2; } .q em { font-style: normal; font-weight: 600; } .q svg { width: 48px; transition: transform 200ms cubic-bezier(.3, 1.8, .5, 1); } .q { transition: transform 200ms cubic-bezier(.3, 1.8, .5, 1); } [aria-pressed=true] .q svg { transform: scale(1.16) rotate(14deg); }
.ms { padding: 14px 16px; border-top: 2px solid var(--ink); min-height: 48px; font-weight: 600; }`,
      js(root) {
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, ms = root.querySelector('.ms'), all = [...root.querySelectorAll('.g button')];
        let a = null;
        const nom = (b) => b.querySelector('.q')?.dataset.n;
        const dit = () => all.forEach((b) => b.setAttribute('aria-label', `${b.dataset.j} : ${nom(b) || 'vide'}`));
        const vole = (el, de) => { if (!el || calme) return; const r = el.getBoundingClientRect(), x = de.left - r.left, y = de.top - r.top; el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x / 2 - 34}px, ${y / 2}px) scale(1.3)`, offset: 0.5 }, { transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.4,0,.2,1)' }); };
        all.forEach((b) => b.addEventListener('click', () => {
          if (!a) { a = b; b.setAttribute('aria-pressed', true); ms.textContent = `${nom(b) || 'Case vide'}, à échanger avec…`; return; }
          a.setAttribute('aria-pressed', false);
          if (a !== b) {
            const x = a.querySelector('.q'), y = b.querySelector('.q'), rx = x?.getBoundingClientRect(), ry = y?.getBoundingClientRect();
            if (x) b.append(x); if (y) a.append(y); vole(x, rx); vole(y, ry); dit();
            ms.textContent = x || y ? `${nom(b) || nom(a)} : ${(nom(b) ? b : a).dataset.j}` : 'Les deux cases sont vides.';
          } else ms.textContent = 'Touche deux cases pour les échanger.';
          a = null;
        }));
        dit();
      },
    },
    {
      id: 'ruban', name: 'Ruban à glisser', idea: 'Un jour par carte, en grand. On glisse du pouce, les lettres du haut servent de raccourci.',
      html: fix(`<div class="l">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => `<button aria-label="Jour ${11 + i} janvier"${i ? '' : ' aria-current="true"'}>${j}</button>`).join('')}</div><div class="s" tabindex="0" aria-label="Les sept jours">${[['Lundi', 'soupe', 'Soupe de lentilles', 40], ['Mardi', 'curry', 'Curry de pois chiches', 35], ['Mercredi', 'omelette', 'Omelette aux herbes', 12], ['Jeudi', 'pates', 'Pâtes au citron', 18], ['Vendredi', 'gratin', 'Gratin de courge', 55], ['Samedi', 'poisson', 'Poisson au four', 30], ['Dimanche', 'tarte', 'Tarte aux poireaux', 50]].map(([j, d, t, m], i) => `<article><p>${j} ${11 + i}</p><div class="o"><div class="im">${plat(d)}</div><h2>${t}</h2><p>${m} min</p></div><div class="o" hidden><div class="im">${plat('salade')}</div><h2>Salade de betterave</h2><p>15 min</p></div><button>Changer</button></article>`).join('')}</div>`),
      css: `${T}
.l { display: flex; padding: 8px 4px 0; } .l button { flex: 1; text-align: center; font-weight: 600; border-radius: 50%; transition: background-color 160ms, color 160ms; } .l [aria-current] { background: var(--ink); color: var(--surface); }
.s { flex: 1; display: flex; gap: 12px; padding: 14px 34px 20px; overflow: auto hidden; scroll-snap-type: x mandatory; scroll-behavior: smooth; scrollbar-width: none; }
article { flex: 0 0 100%; display: flex; flex-direction: column; padding: 18px; border-radius: 22px; background: color-mix(in srgb, var(--accent) 18%, var(--surface)); scroll-snap-align: center; overflow: hidden; }
article:nth-child(even) { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 34%, var(--surface)); }
article > p { font-size: 19px; font-weight: 600; } .o { flex: 1; display: flex; flex-direction: column; } .o[hidden] { display: none; }
.im { width: 112%; margin: auto -6%; animation: e 420ms cubic-bezier(.2, 1.4, .4, 1); } h2 { font-size: 30px; line-height: 1.04; letter-spacing: -.02em; } .o > p { margin: 6px 0 14px; }
article button { border: 1.5px solid var(--ink); border-radius: 24px; text-align: center; font-weight: 600; } article button:active { transform: scale(.96); }
@keyframes e { from { transform: translateX(70px) rotate(80deg) scale(.6); opacity: 0; } }`,
      js(root) {
        const s = root.querySelector('.s'), l = [...root.querySelectorAll('.l button')], c = [...root.querySelectorAll('article')];
        const pas = () => c[1].offsetLeft - c[0].offsetLeft;
        s.addEventListener('scroll', () => { const n = Math.round(s.scrollLeft / pas()); l.forEach((b, i) => (i === n ? b.setAttribute('aria-current', true) : b.removeAttribute('aria-current'))); });
        l.forEach((b, i) => b.addEventListener('click', () => { s.scrollLeft = i * pas(); }));
        c.forEach((a) => a.querySelector('button').addEventListener('click', () => a.querySelectorAll('.o').forEach((o) => { o.hidden = !o.hidden; })));
      },
    },
    {
      id: 'molette', name: 'Un jour à la fois', idea: 'La journée du milieu est nette, la veille et le lendemain restent en vue. On fait défiler de haut en bas.',
      html: fix(`<div class="s" tabindex="0" aria-label="Les jours de la semaine">${[['Lundi', 'soupe', 'Soupe de lentilles', '40 min'], ['Mardi', 'curry', 'Curry de pois chiches', '35 min'], ['Mercredi', 'omelette', 'Omelette aux herbes', '12 min'], ['Jeudi', '', 'Rien de prévu', 'Une place à prendre'], ['Vendredi', 'gratin', 'Gratin de courge', '55 min'], ['Samedi', 'pates', 'Pâtes au citron', '18 min'], ['Dimanche', 'tarte', 'Tarte aux poireaux', '50 min']].map(([j, d, t, m]) => `<article><h2>${j}</h2><div class="im">${d ? plat(d) : '<i></i>'}</div><div class="x"><b>${t}</b><p>${m}</p></div></article>`).join('')}</div><div class="r"><button aria-label="Veille">↑</button><button class="go">Changer ce repas</button><button aria-label="Lendemain">↓</button></div><div class="st" hidden>${['soupe', 'salade', 'poisson'].map((d) => `<div>${plat(d)}</div>`).join('')}</div>`),
      css: `${T}
.s { flex: 1; overflow: hidden auto; padding: 155px 0; scroll-snap-type: y mandatory; scroll-behavior: smooth; scrollbar-width: none; }
article { display: grid; grid-template-columns: 1fr 150px; align-items: center; gap: 0 8px; height: 230px; padding: 0 20px; scroll-snap-align: center; scroll-snap-stop: always; } article .x p { color: var(--ink); }
h2 { font-size: 36px; letter-spacing: -.03em; line-height: 1; grid-column: 1 / -1; align-self: end; } .im { grid-column: 2; grid-row: 2; align-self: start; } .x { grid-area: 2 / 1; align-self: start; padding-top: 14px; } .x b { font-size: 19px; line-height: 1.15; display: block; } .x p { color: var(--muted); }
.im i { display: block; width: 120px; height: 120px; border: 3px dashed var(--muted); border-radius: 50%; }
.r { position: relative; display: grid; grid-template-columns: 52px 1fr 52px; gap: 8px; padding: 12px; border-top: 1px solid var(--line); background: var(--surface); } .r button { text-align: center; } .r button:not(.go) { border: 1.5px solid var(--ink); border-radius: 50%; font-size: 20px; height: 52px; }`,
      js(root) {
        const s = root.querySelector('.s'), c = [...root.querySelectorAll('article')], [haut, go, bas] = root.querySelectorAll('.r button');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, autres = [['Velouté de courge', '25 min'], ['Salade de betterave', '15 min'], ['Poisson au four', '30 min']];
        let n = 1, k = 0;
        // Distance to the middle drives size, tilt and ink.
        const paint = () => { const m = s.scrollTop + s.clientHeight / 2; c.forEach((a, i) => { const d = (a.offsetTop - s.offsetTop + a.offsetHeight / 2 - m) / a.offsetHeight, p = Math.min(1, Math.abs(d)); a.style.opacity = 1 - p * 0.3; a.style.transform = calme ? '' : `perspective(700px) rotateX(${d * -38}deg) scale(${1 - p * 0.22})`; if (p < 0.5) n = i; }); };
        const va = (i) => s.scrollTo({ top: Math.max(0, Math.min(6, i)) * c[0].offsetHeight });
        s.addEventListener('scroll', paint); haut.addEventListener('click', () => va(n - 1)); bas.addEventListener('click', () => va(n + 1));
        go.addEventListener('click', () => { const x = c[n].querySelector('.x'); const vieux = [x, c[n].querySelector('.im')].map((e) => { const g = e.cloneNode(true); g.setAttribute('aria-hidden', true); return g; }); const [t, m] = autres[k++ % 3]; x.innerHTML = `<b>${t}</b><p>${m}</p>`; const im = c[n].querySelector('.im'); im.innerHTML = root.querySelectorAll('.st > div')[(k - 1) % 3].innerHTML; if (!calme) vieux.forEach((g, i) => { c[n].append(g); g.animate([{ transform: 'none', opacity: 1 }, { transform: 'perspective(500px) translateY(-26px) rotateX(75deg)', opacity: 0 }], { duration: 140, easing: 'ease-in' }).onfinish = () => g.remove(); [x, im][i].animate([{ transform: 'perspective(500px) translateY(80px) rotateX(-75deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 110, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)' }); }); });
        s.style.scrollBehavior = 'auto'; va(1); paint(); s.style.scrollBehavior = '';
      },
    },
    {
      id: 'effort', name: 'Par effort', idea: 'Les soirs rangés par temps de cuisine. On touche un soir trop long, il devient rapide et change de groupe.',
      html: tel(`<div class="h"><h2><output>3 h 30</output> de cuisine cette semaine</h2></div>${[['Vite fait', 'moins de 20 min', [['mer', 'Omelette aux herbes', 12], ['sam', 'Pâtes au citron', 18]]], ['Une demi-heure', '20 à 40 min', [['mar', 'Curry de pois chiches', 35], ['lun', 'Soupe de lentilles', 40]]], ['On prend le temps', 'plus de 40 min', [['dim', 'Tarte aux poireaux', 50], ['ven', 'Gratin de courge', 55]]]].map(([g, s, l]) => `<section><h3>${g} <span>${s}</span></h3><ul>${l.map(([j, t, m]) => `<li><button data-m="${m}" data-t="${t}" style="--w:${m}"><b>${j}</b><i></i><span>${t}</span><em>${m} min</em></button></li>`).join('')}</ul></section>`).join('')}`),
      css: `${T}
.h { padding: 20px 18px 8px; } h2 { font-size: 22px; line-height: 1.15; } output { display: block; font-size: 58px; line-height: 1; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
section { padding: 12px 18px 4px; } h3 { font-size: 17px; border-bottom: 2px solid var(--ink); padding-bottom: 4px; } h3 span { font-weight: 400; color: var(--muted); font-size: 14px; }
ul { min-height: 24px; } li button { position: relative; background: var(--surface); display: grid; grid-template-columns: 40px 1fr auto; align-items: center; width: 100%; min-height: 50px; padding: 0 0 6px; }
li i { position: absolute; left: 40px; bottom: 5px; height: 8px; width: calc((100% - 40px) * var(--w) / 60); background: var(--accent); transition: width 500ms var(--ease); } li span { font-weight: 600; } em { font-style: normal; font-variant-numeric: tabular-nums; }
button:hover i { background: var(--ink); }`,
      js(root) {
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, out = root.querySelector('output'), uls = [...root.querySelectorAll('ul')], all = [...root.querySelectorAll('li button')], tout = [...all, ...root.querySelectorAll('h3')];
        const vite = { lun: 'Velouté express', mar: 'Riz sauté aux œufs', mer: 'Tartines chaudes', ven: 'Salade de betterave', sam: 'Galettes garnies', dim: 'Croque aux poireaux' };
        all.forEach((b) => b.addEventListener('click', () => {
          const avant = tout.map((x) => x.getBoundingClientRect().top), court = b.dataset.c !== '1', m = court ? 15 : +b.dataset.m;
          b.dataset.c = court ? 1 : 0; b.style.setProperty('--w', m); b.querySelector('em').textContent = `${m} min`; b.querySelector('span').textContent = court ? vite[b.querySelector('b').textContent] : b.dataset.t;
          const ul = uls[m < 20 ? 0 : m <= 40 ? 1 : 2], li = b.parentElement, duree = (x) => parseInt(x.querySelector('em').textContent, 10);
          ul.insertBefore(li, [...ul.children].find((x) => x !== li && duree(x) > m) || null);
          const tot = all.reduce((s, x) => s + duree(x), 0); out.value = `${Math.floor(tot / 60)} h ${String(tot % 60).padStart(2, '0')}`;
          if (!calme) tout.forEach((x, i) => { const d = avant[i] - x.getBoundingClientRect().top, z = x === b ? 2 : 0; if (d) x.animate([{ zIndex: z, transform: `translateY(${d}px)` }, { zIndex: z, transform: 'none' }], { duration: x === b ? 400 : 280, easing: x === b ? 'cubic-bezier(.3,1.2,.4,1)' : 'cubic-bezier(.3,0,.2,1)' }); });
          b.focus({ preventScroll: true });
        }));
      },
    },
    {
      id: 'places', name: 'Places à remplir', idea: 'Sept assiettes attendent. On prend un plat dans le plateau du bas et on le pose sur un jour.',
      html: fix(`<div class="t">${['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map((j, i) => `<button class="as" data-j="${j}"><span class="q">${{ 0: plat('soupe'), 4: plat('gratin') }[i] || ''}</span>${j}</button>`).join('')}</div><div class="pl"><p role="status">Choisis un plat, puis un jour.</p><div>${[['curry', 'Curry'], ['tarte', 'Tarte'], ['poisson', 'Poisson'], ['pates', 'Pâtes']].map(([d, t]) => `<button class="di" aria-pressed="false" aria-label="${t}"><span>${plat(d)}</span></button>`).join('')}</div></div>`),
      css: `${T}
.t { flex: 1; display: flex; flex-wrap: wrap; justify-content: center; align-content: space-evenly; gap: 0 12px; padding: 6px 10px; background: color-mix(in srgb, var(--accent) 15%, var(--surface)); }
.as { display: grid; justify-items: center; gap: 2px; width: 90px; font-weight: 600; text-align: center; } .as:first-child, .as:last-child { margin: 0 80px; } .as:first-child { }
.q { width: 90px; height: 90px; border: 2px dashed var(--ink); border-radius: 50%; } .q:has(svg) { border-color: transparent; } .q.v { background: color-mix(in srgb, var(--accent) 40%, transparent); border-style: solid; }
.pl { padding: 12px 14px 16px; background: var(--ink); color: var(--surface); } .pl p { min-height: 22px; font-weight: 600; } .pl div { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 8px; }
.di { padding: 4px; border-radius: 12px; touch-action: none; cursor: grab; transition: background-color 140ms, transform 200ms cubic-bezier(.3, 1.8, .5, 1); } .di[aria-pressed=true] { background: var(--accent); transform: translateY(-8px); } .di span { display: block; pointer-events: none; }
.fa { position: absolute; z-index: 5; width: 90px; pointer-events: none; left: 0; top: 0; }`,
      js(root) {
        const f = root.querySelector('.fix'), dit = root.querySelector('.pl p'), as = [...root.querySelectorAll('.as')], di = [...root.querySelectorAll('.di')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let pris = null, fa = null, glisse = false;
        const prend = (d) => { pris = d; di.forEach((x) => x.setAttribute('aria-pressed', x === d)); if (d) dit.textContent = `${d.getAttribute('aria-label')} : quel jour ?`; };
        const pose = (a, de) => {
          const q = a.querySelector('.q'), d = pris; q.innerHTML = d.querySelector('span').innerHTML; dit.textContent = `${d.getAttribute('aria-label')}, ${a.dataset.j}. C’est noté.`; prend(null);
          const reste = as.filter((x) => !x.querySelector('svg')).length; if (!reste) dit.textContent = 'La semaine est complète.';
          const r = q.getBoundingClientRect(), k = de || d.getBoundingClientRect();
          if (!calme) q.firstElementChild.animate([{ transform: `translate(${k.left - r.left}px, ${k.top - r.top}px) scale(.8)` }, { transform: 'translateY(-14px) scale(1.12)', offset: 0.7 }, { transform: 'scale(1, .92)', offset: 0.86 }, { transform: 'none' }], { duration: de ? 260 : 460, easing: 'ease-out' });
        };
        as.forEach((a) => a.addEventListener('click', () => { if (pris) pose(a); else if (a.querySelector('svg')) { a.querySelector('.q').textContent = ''; dit.textContent = `${a.dataset.j} : place libre.`; } else dit.textContent = 'Choisis d’abord un plat.'; }));
        di.forEach((d) => {
          let p0 = null;
          d.addEventListener('click', () => { if (glisse) { glisse = false; return; } prend(pris === d ? null : d); });
          d.addEventListener('pointerdown', (e) => { p0 = e; glisse = false; try { d.setPointerCapture(e.pointerId); } catch {} });
          d.addEventListener('pointermove', (e) => {
            if (!p0 || (!fa && Math.hypot(e.clientX - p0.clientX, e.clientY - p0.clientY) < 8)) return;
            if (!fa) { fa = document.createElement('div'); fa.className = 'fa'; fa.innerHTML = d.innerHTML; f.append(fa); prend(d); }
            const b = f.getBoundingClientRect(); fa.style.transform = `translate(${e.clientX - b.left - 45}px, ${e.clientY - b.top - 60}px) scale(1.1)`;
            const s = root.elementFromPoint(e.clientX, e.clientY)?.closest('.as'); as.forEach((x) => x.querySelector('.q').classList.toggle('v', x === s));
          });
          const fin = (e) => { p0 = null; if (!fa) return; const r = fa.getBoundingClientRect(), s = e.type === 'pointerup' && root.elementFromPoint(e.clientX, e.clientY)?.closest('.as'); fa.remove(); fa = null; glisse = true; setTimeout(() => { glisse = false; }); as.forEach((x) => x.querySelector('.q').classList.remove('v')); if (s) pose(s, r); else { prend(null); dit.textContent = 'Choisis un plat, puis un jour.'; } };
          d.addEventListener('pointerup', fin); d.addEventListener('pointercancel', fin);
        });
      },
    },
    {
      id: 'restes', name: 'Cuisiner une fois', idea: 'Un plat peut couvrir deux ou trois soirs. On étire le bloc, le reste de la semaine se pousse.',
      html: fix(`<div class="h"><h2><output>4</output> plats pour 7 soirs</h2></div><div class="g"><ol>${['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map((j) => `<li>${j}</li>`).join('')}</ol><div class="z">${[['Soupe de lentilles', 2], ['Curry de pois chiches', 2], ['Gratin de courge', 1], ['Tarte aux poireaux', 2]].map(([t, n]) => `<article data-n="${n}"><h3>${t}</h3><p></p><div><button aria-label="Un soir de moins : ${t}">−</button><button aria-label="Un soir de plus : ${t}">+</button></div></article>`).join('')}</div></div>`),
      css: `${T}
.h { padding: 16px 18px 12px; } h2 { font-size: 20px; } output { display: inline-block; font-size: 44px; line-height: 1; }
.g { position: relative; flex: 1; margin-left: 18px; } ol { height: 100%; display: grid; grid-auto-rows: 1fr; } li { border-top: 1px solid var(--line); padding-top: 6px; font-weight: 600; }
.z { position: absolute; inset: 0 0 0 52px; }
article { position: absolute; left: 0; right: 14px; top: calc(var(--s) * 100% / 7 + 3px); height: calc(var(--l) * 100% / 7 - 6px); padding: 10px 12px; border-radius: 10px; overflow: hidden; transition: top 420ms cubic-bezier(.3, 1.35, .5, 1), height 420ms cubic-bezier(.3, 1.35, .5, 1), opacity 160ms; background: color-mix(in srgb, var(--accent) 26%, var(--surface)); }
article:nth-child(2) { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 42%, var(--surface)); } article:nth-child(3) { background: var(--ink); color: var(--surface); } article:nth-child(4) { background: var(--accent); color: var(--accent-ink); }
article[data-n="0"] { opacity: 0; visibility: hidden; }
h3 { max-width: 7.5em; font-size: 18px; line-height: 1.1; } article p { margin-top: 3px; font-size: 14px; } article div { position: absolute; right: 8px; top: 10px; display: flex; gap: 4px; } article button { width: 44px; border: 1.5px solid currentColor; border-radius: 50%; text-align: center; font-size: 20px; } article button:disabled { opacity: .4; } article button:active { transform: scale(.88); }`,
      js(root) {
        const a = [...root.querySelectorAll('article')], out = root.querySelector('output');
        const paint = () => { let s = 0; a.forEach((x) => { const n = +x.dataset.n; x.style.setProperty('--s', s); x.style.setProperty('--l', Math.max(n, 0.5)); s += n; x.querySelector('p').textContent = n > 1 ? `1 cuisson, ${n - 1} soir${n > 2 ? 's' : ''} de restes` : ''; x.querySelector('button').disabled = n < 2; x.querySelectorAll('button')[1].disabled = n > 3; }); out.value = a.filter((x) => +x.dataset.n).length; };
        // Seven evenings always: what one dish gains, the next one gives (or the previous for the last).
        const donne = (i, d) => { const ordre = [...a.slice(i + 1), ...a.slice(0, i).reverse()], v = ordre.find((x) => (d > 0 ? +x.dataset.n > 0 : true)); if (!v) return; v.dataset.n = +v.dataset.n - d; a[i].dataset.n = +a[i].dataset.n + d; paint(); };
        a.forEach((x, i) => x.querySelectorAll('button').forEach((b, k) => b.addEventListener('click', () => donne(i, k ? 1 : -1))));
        paint();
      },
    },
    {
      id: 'carte', name: 'Carte de restaurant', idea: 'La semaine se lit comme un menu imprimé, sans boutons partout. On touche un plat, il est rayé et remplacé.',
      html: tel(`<div class="c"><h2>La semaine</h2><p>du 11 au 17 janvier</p>${[['Lundi', 'Soupe de lentilles', 'pain grillé, crème'], ['Mardi', 'Curry de pois chiches', 'riz, coriandre'], ['Mercredi', 'Omelette aux herbes', 'salade verte'], ['Jeudi', 'Pâtes au citron', 'parmesan'], ['Vendredi', 'Gratin de courge', 'noisettes'], ['Samedi', 'Poisson au four', 'poireaux fondus'], ['Dimanche', 'Tarte aux poireaux', 'pour six']].map(([j, t, s]) => `<section><h3>${j}</h3><button><b>${t}</b><small>${s}</small></button></section>`).join('')}<p>Touche un plat pour le remplacer.</p></div>`),
      css: `${T}
.c { margin: 10px; padding: 12px 14px 10px; border: 1px solid var(--ink); outline: 3px solid var(--ink); outline-offset: 3px; text-align: center; }
h2 { font-size: 30px; line-height: 1; letter-spacing: -.02em; } .c > p { margin-top: 3px; color: var(--muted); }
section { margin-top: 6px; } h3 { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 400; } h3::before, h3::after { content: ""; flex: 1; border-top: 1px solid var(--line); }
section button { position: relative; width: 100%; text-align: center; } b { position: relative; font-size: 21px; line-height: 1.2; } small { display: block; font-size: 14px; color: var(--muted); }
b::after { content: ""; position: absolute; left: -4px; right: -4px; top: 54%; height: 3px; background: var(--ink); transform: scaleX(0); transform-origin: 0 50%; }
.x b::after { transform: none; transition: transform 200ms linear; } .n b { animation: n 380ms var(--ease); }
section button:hover b { text-decoration: underline 2px; text-underline-offset: 4px; }
@keyframes n { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -5%); } }`,
      js(root) {
        const autres = [['Velouté de courge', 'graines, huile d’olive'], ['Riz aux œufs', 'petits légumes'], ['Salade de betterave', 'fromage frais'], ['Galettes garnies', 'champignons']];
        let k = 0; const t = [];
        root.querySelectorAll('section button').forEach((b) => b.addEventListener('click', () => {
          if (b.classList.contains('x')) return; b.classList.remove('n'); b.classList.add('x');
          t.push(setTimeout(() => { const [n, s] = autres[k++ % 4]; b.querySelector('b').textContent = n; b.querySelector('small').textContent = s; b.classList.remove('x'); b.classList.add('n'); }, 340));
        }));
        return () => t.forEach(clearTimeout);
      },
    },
  ],
};

const PRODUITS = {
  coriandre: '<path class="dn dj" d="M24 44V22M24 34l-9-10M24 30l9-10"/><circle class="dj" cx="24" cy="14" r="8"/><circle class="dj" cx="12" cy="21" r="7"/><circle class="dj" cx="36" cy="18" r="7"/>',
  citron: '<path class="dj" d="M4 26q3-5 6-6 6-9 15-9t14 9q4 1 5 6-1 5-5 6-5 9-14 9t-15-9q-3-1-6-6z"/><path class="dn dw" d="M17 20q4-4 9-4"/>',
  courge: '<path class="dg" d="M24 13C14 9 4 17 5 29s12 15 19 13c7 2 18-1 19-13S34 9 24 13z"/><path class="dn dh" d="M17 17q-6 11 0 22M31 17q6 11 0 22"/><path class="dn dj" d="M24 13q0-6 5-8"/>',
  poireau: '<path class="dj" d="M19 24L9 3l10 6 5-7 5 7 10-6-10 21z"/><rect class="dw" x="19" y="22" width="10" height="21" rx="4"/><path class="dn dk" d="M22 45v-2M26 45v-2"/>',
  pois: '<rect class="da" x="9" y="7" width="30" height="36" rx="4"/><rect class="dw" x="9" y="17" width="30" height="16"/><circle class="dg" cx="18" cy="25" r="4"/><circle class="dg" cx="30" cy="25" r="4"/>',
  coco: '<path class="db" d="M11 15l6-10h14l6 10v29H11z"/><circle class="dw" cx="24" cy="29" r="9"/><path class="dn dg" d="M15 29a9 9 0 0 0 18 0"/>',
  riz: '<path class="dh" d="M10 12q14 5 28 0l3 32H7z"/><path class="dg" d="M12 5h24l2 8q-14 5-28 0z"/><path class="dn dg" d="M18 27l3 4M27 25l-2 5M20 36l4 2M31 33l-3 4"/>',
  oeufs: '<path class="dh" d="M4 28h40l-4 14H8z"/><path class="dw" d="M7 28q0-13 6-13t6 13zM18 28q0-15 6-15t6 15zM29 28q0-13 6-13t6 13z"/><path class="dg" d="M4 27h40v5H4z"/>',
  creme: '<path class="dw" d="M12 14h24l-3 30H15z"/><path class="da" d="M10 8h28v7H10zM13.500 24h21l-1 11h-19z"/>',
  comte: '<path class="dh" d="M4 26L34 10q10 4 10 16z"/><path class="dg" d="M4 26h40v14H4z"/><circle class="dh" cx="15" cy="33" r="3"/><circle class="dh" cx="31" cy="34" r="4"/>',
};
export const prod = (id) => `<svg class="d" viewBox="0 0 48 48" aria-hidden="true">${PRODUITS[id]}</svg>`;
// name, quantity, dish, price in cents, aisle, drawing
const COURSES = [['Coriandre', '1 bouquet', 'Curry', 120, 0, 'coriandre'], ['Citrons', '2', 'Curry', 100, 0, 'citron'], ['Courge', '1 kg', 'Gratin', 290, 0, 'courge'], ['Poireaux', '4', 'Tarte', 260, 0, 'poireau'], ['Pois chiches', '2 boîtes', 'Curry', 210, 1, 'pois'], ['Lait de coco', '400 ml', 'Curry', 180, 1, 'coco'], ['Riz', '500 g', 'Curry', 190, 1, 'riz'], ['Œufs', '6', 'Tarte', 240, 2, 'oeufs'], ['Crème', '20 cl', 'Gratin', 110, 2, 'creme'], ['Comté', '200 g', 'Gratin', 420, 2, 'comte']];
const RAYONS = ['Fruits et légumes', 'Épicerie', 'Frais'];
const euros = (c) => `${(c / 100).toFixed(2).replace('.', ',')} €`;

const achats = {
  id: 'achats', name: 'Achats', size: 'm', trigger: 'coche ou prends un article',
  spec: 'Formulaire d’ajout, liste par rayons dépliables avec cases, quantités en gras et origine de chaque ligne, puis « Retirer les cochés » et « Tout vider ».',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une liste par rayons, des cases à cocher, le ménage à la fin.',
      html: tel(`<div class="p"><h2>Achats</h2><form><input class="n" placeholder="Article" aria-label="Article" required><input placeholder="Qté" aria-label="Quantité" inputmode="decimal"><select aria-label="Unité"><option value="">unité</option><option>g</option><option>ml</option></select><button class="go">Ajouter</button></form>
<div class="l">${RAYONS.map((r, k) => `<details open><summary>${r}</summary>${COURSES.filter((c) => c[4] === k).map(([n, q, o]) => `<label><input type="checkbox"><span>${n} <b>${q}</b><small>${o}</small></span></label>`).join('')}</details>`).join('')}</div>
<div class="f"><button class="b re">Retirer les cochés</button><button class="b al vi">Tout vider</button></div><div class="f co" hidden><p>Vider toute la liste ?</p><button class="b al ou">Tout vider</button><button class="b an">Annuler</button></div></div>`),
      css: `${T}
.p { padding: 18px; } h2 { font-size: 32px; letter-spacing: -.02em; }
form { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 10px 0 14px; } .n, form .go { grid-column: 1 / -1; } form input, select { min-width: 0; min-height: 44px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
summary { min-height: 44px; padding: 11px 0; border-bottom: 2px solid var(--ink); font-weight: 700; cursor: pointer; }
label { display: flex; gap: 12px; align-items: center; min-height: 54px; border-bottom: 1px solid var(--line); cursor: pointer; } label input { width: 22px; height: 22px; accent-color: var(--accent); } label input:checked { animation: r 240ms var(--ease); }
label span { transition: color 260ms; } small { display: block; font-size: 13px; color: var(--muted); } label:has(:checked) span { color: var(--muted); text-decoration: line-through; }
.f { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 16px; } .f[hidden] { display: none; } .f p { width: 100%; font-weight: 600; } .b { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); } .al { border-color: var(--alert); color: var(--alert); }
@keyframes r { 50% { transform: scale(1.12); } }`,
      js(root) {
        const $ = (s) => root.querySelector(s), l = $('.l'), form = $('form');
        const menage = () => { l.querySelectorAll('details').forEach((d) => { if (!d.querySelector('label')) d.remove(); }); if (!l.querySelector('label')) l.textContent = 'Rien à acheter pour l’instant.'; };
        form.addEventListener('submit', (e) => {
          e.preventDefault(); const [n, q] = form.querySelectorAll('input'), u = $('select'); if (!n.value.trim()) return;
          let d = l.querySelector('[data-a]'); if (!d) { if (!l.querySelector('details')) l.textContent = ''; d = document.createElement('details'); d.open = true; d.dataset.a = ''; d.innerHTML = '<summary>Articles ajoutés</summary>'; l.prepend(d); }
          const x = document.createElement('label'); x.innerHTML = '<input type="checkbox"><span><i></i> <b></b></span>'; x.querySelector('i').textContent = n.value; x.querySelector('i').style.fontStyle = 'normal'; x.querySelector('b').textContent = `${q.value} ${u.value}`; d.append(x); form.reset(); n.focus();
        });
        $('.re').addEventListener('click', () => { l.querySelectorAll('label:has(:checked)').forEach((x) => x.remove()); menage(); });
        $('.vi').addEventListener('click', () => { $('.co').hidden = false; $('.an').focus(); });
        $('.an').addEventListener('click', () => { $('.co').hidden = true; });
        $('.ou').addEventListener('click', () => { l.textContent = ''; menage(); $('.co').hidden = true; });
      },
    },
    {
      id: 'parcours', name: 'Plan du magasin', idea: 'Un chemin à travers le magasin. Rayon vidé, le trait avance jusqu’au suivant : on ne revient jamais en arrière.',
      html: fix(`<div class="c"><svg viewBox="0 0 320 236" aria-hidden="true"><g class="ra"><rect x="20" y="16" width="118" height="26"/><rect x="20" y="94" width="86" height="60"/><rect x="152" y="94" width="66" height="60"/><rect x="186" y="16" width="114" height="26"/><rect x="264" y="94" width="36" height="60"/></g><path class="ch" d="M46 226V190H128V68H70H242V190H284V226"/><path class="tr" pathLength="100" d="M46 226V190H128V68H70H242V190H284V226"/></svg>${[[22, 29], [54, 29], [75.500, 58]].map(([x, y], i) => `<button class="st" style="left:${x}%;top:${y}%" aria-label="Rayon ${i + 1} : ${RAYONS[i]}">${i + 1}</button>`).join('')}<span style="left:14.500%">entrée</span><span style="left:88%">caisse</span></div>
${RAYONS.map((r, k) => `<section${k ? ' hidden' : ''}><h2>${r}</h2>${COURSES.filter((c) => c[4] === k).map(([n, q]) => `<label><input type="checkbox"><span>${n}</span><b>${q}</b></label>`).join('')}</section>`).join('')}<section class="fin" hidden><h2>Direction la caisse</h2><p>Les 10 articles sont dans le chariot.</p><button class="go">Terminer les courses</button></section>`),
      css: `${T}
.c { position: relative; background: color-mix(in srgb, var(--accent) 14%, var(--sunken)); } .c svg { display: block; width: 100%; }
.ra { fill: var(--surface); stroke: var(--ink); stroke-width: 1.5; } .ch, .tr { fill: none; stroke-width: 7; stroke-linejoin: round; stroke-linecap: round; } .ch { stroke: color-mix(in srgb, var(--ink) 18%, transparent); stroke-dasharray: 1 13; } .tr { stroke: var(--accent); stroke-dasharray: var(--p, 34) 200; transition: stroke-dasharray 480ms cubic-bezier(.5, 0, .2, 1); }
.st { position: absolute; width: 44px; height: 44px; translate: -50% -50%; border: 3px solid var(--ink); border-radius: 50%; background: var(--surface); font-weight: 700; text-align: center; transition: transform 260ms 300ms cubic-bezier(.3, 1.8, .5, 1), background-color 120ms 300ms, color 1ms 350ms; } .st[aria-current] { background: var(--ink); color: var(--surface); transform: scale(1.2); } .st.ok { background: var(--accent); color: var(--accent-ink); }
.c span { position: absolute; bottom: 2px; translate: 16px 0; font-size: 13px; font-weight: 600; } .c span:last-child { translate: -110% 0; }
section { padding: 14px 18px; } section[hidden] { display: none; } h2 { font-size: 24px; letter-spacing: -.01em; margin-bottom: 6px; } .fin p { margin-bottom: 16px; }
label { display: grid; grid-template-columns: 26px 1fr auto; gap: 12px; align-items: center; min-height: 60px; border-top: 1px solid var(--line); font-size: 18px; cursor: pointer; } input { width: 24px; height: 24px; margin: 0; accent-color: var(--accent); } label:has(:checked) :is(span, b) { color: var(--muted); text-decoration: line-through; }`,
      js(root) {
        const st = [...root.querySelectorAll('.st')], se = [...root.querySelectorAll('section')], tr = root.querySelector('.tr'), arrets = [44.5, 60, 80.4, 100];
        let t; const vide = (s) => [...s.querySelectorAll('input')].every((i) => i.checked);
        const va = (n) => { tr.style.setProperty('--p', arrets[n]); se.forEach((s, i) => { s.hidden = i !== n; }); st.forEach((b, i) => { b.classList.toggle('ok', vide(se[i])); if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); };
        st.forEach((b, i) => b.addEventListener('click', () => va(i)));
        se.slice(0, 3).forEach((s, i) => s.addEventListener('change', () => { clearTimeout(t); if (vide(s)) t = setTimeout(() => { const n = se.findIndex((x, k) => k < 3 && !vide(x)); va(n < 0 ? 3 : n); }, 450); else va(i); }));
        root.querySelector('.go').addEventListener('click', () => { root.querySelectorAll('input').forEach((i) => { i.checked = false; }); va(0); });
        va(0); return () => clearTimeout(t);
      },
    },
    {
      id: 'un-par-un', name: 'Un par un', idea: 'Un seul article, énorme, lisible à bout de bras. Le pouce valide sans viser une case.',
      html: fix(`<p class="q"><b>1</b> sur 10</p><div class="z">${COURSES.map(([n, q, o, , r, d], i) => `<article${i ? ' hidden' : ''}><div class="im">${prod(d)}</div><h2>${n}</h2><p><b>${q}</b> · ${RAYONS[r]}</p></article>`).join('')}<article class="fin" hidden><h2>C’est tout bon.</h2><p></p></article></div><div class="r"><button class="pl">Plus tard</button><button class="pr"><span>Dans le panier</span><i>0</i></button></div>`),
      css: `${T}
.q { padding: 18px 20px 0; font-size: 18px; } .q b { font-size: 34px; }
.z { position: relative; flex: 1; } article { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding: 0 20px; } article[hidden] { display: none; }
.im { width: 190px; margin: 0 auto 22px; } h2 { font-size: 46px; line-height: 1; letter-spacing: -.03em; } article p { margin-top: 8px; font-size: 19px; }
.r { display: grid; grid-template-columns: 96px 1fr; } .r button { min-height: 104px; text-align: center; outline-offset: -5px; font-weight: 600; } .pl { background: var(--sunken); } .pr { position: relative; background: var(--accent); color: var(--accent-ink); font-size: 21px; } .pr:active { background: color-mix(in srgb, var(--accent) 80%, black); }
.pr i { position: absolute; right: 12px; top: 10px; min-width: 28px; height: 28px; line-height: 28px; border-radius: 14px; background: var(--accent-ink); color: var(--accent); font-style: normal; font-size: 15px; }`,
      js(root) {
        const c = [...root.querySelectorAll('article:not(.fin)')], fin = root.querySelector('.fin'), nb = root.querySelector('.q b'), pris = root.querySelector('.pr i'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let file = [...c], n = 0;
        const montre = (de) => { [...c, fin].forEach((x) => { x.hidden = x !== (file[0] || fin); }); nb.textContent = Math.min(n + 1, c.length); pris.textContent = n; fin.querySelector('p').textContent = `${n} articles dans le panier.`; root.querySelector('.pr span').textContent = file.length ? 'Dans le panier' : 'Recommencer'; root.querySelector('.pl').disabled = file.length < 2; if (!calme) (file[0] || fin).animate([{ transform: `translate${de}`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,1.2,.4,1)' }); };
        root.querySelector('.pr').addEventListener('click', async () => {
          if (!file.length) { file = [...c]; n = 0; montre('Y(-40px)'); return; }
          const x = file.shift(); n += 1; const im = x.querySelector('.im');
          if (!calme) { await im.animate([{ transform: 'none' }, { transform: 'translateY(-22px) rotate(-8deg)', offset: 0.35, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: 'translate(60px, 360px) rotate(40deg) scale(.35)' }], { duration: 380 }).finished; pris.animate([{ transform: 'scale(1.6)' }, { transform: 'none' }], 200); }
          montre('Y(-40px)');
        });
        root.querySelector('.pl').addEventListener('click', () => { if (file.length < 2) return; file.push(file.shift()); montre('X(60px)'); });
      },
    },
    {
      id: 'vases', name: 'Deux moitiés', idea: 'En haut ce qui manque, en bas ce qu’on a pris. La liste se vide sous les yeux au lieu de se barrer.',
      html: fix(`<section class="a"><h2><b>10</b> à prendre</h2><div>${COURSES.map(([n, q]) => `<button>${n} <b>${q}</b></button>`).join('')}</div></section><section class="z"><h2><b>0</b> dans le panier</h2><div></div></section>`),
      css: `${T}
section { flex: 1 1 72%; padding: 16px; overflow: auto; transition: flex-basis 360ms var(--ease); scrollbar-width: none; } .z { flex-basis: 28%; background: var(--ink); color: var(--surface); }
h2 { font-size: 19px; margin-bottom: 12px; } h2 b { font-size: 40px; line-height: 1; } section > div { display: flex; flex-wrap: wrap; gap: 7px; }
section button { padding: 0 14px; border: 1.5px solid currentColor; border-radius: 24px; font-size: 16px; } .a button { background: var(--surface); min-height: 45px; } .z button { font-size: 14px; padding: 0 12px; } .vol { position: absolute; z-index: 2; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: 24px; background: var(--surface); color: var(--ink); font-size: 14px; white-space: nowrap; pointer-events: none; } section button:hover { background: color-mix(in srgb, var(--accent) 30%, transparent); }`,
      js(root) {
        const [a, z] = root.querySelectorAll('section'), da = a.querySelector('div'), dz = z.querySelector('div'), f = root.querySelector('.fix'), tous = [...root.querySelectorAll('button')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Each half clips its content, so a copy falls over both, onto the level the dark half is about to reach.
        const tombe = (b, p, dx, dy, n) => {
          const F = f.getBoundingClientRect(), bas = b.parentElement === dz, k = bas ? f.clientHeight * (0.3 + n * 0.042) - a.getBoundingClientRect().height : 0;
          const g = b.cloneNode(true); g.className = 'vol'; g.inert = true; g.setAttribute('aria-hidden', true);
          g.style.left = `${p.left - F.left - f.clientLeft}px`; g.style.top = `${p.top - F.top - f.clientTop + k}px`; f.append(g);
          const pas = { duration: bas ? 380 : 300 };
          b.animate([{ opacity: 0 }, { opacity: 0 }], pas);
          g.animate(bas ? [{ transform: `translate(${dx}px, ${dy - k}px)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: 0.74 }, { transform: 'translateY(3px) scale(1.07, .84)', offset: 0.86 }, { transform: 'none' }] : [{ transform: `translate(${dx}px, ${dy}px)`, easing: 'cubic-bezier(.1,.6,.3,1)' }, { transform: 'none' }], pas).onfinish = () => g.remove();
        };
        tous.forEach((b, i) => b.addEventListener('click', () => {
          const r = new Map(tous.map((x) => [x, x.getBoundingClientRect()]));
          if (b.parentElement === da) dz.prepend(b); else da.insertBefore(b, tous.find((x, k) => k > i && x.parentElement === da) || null);
          const n = da.children.length; a.querySelector('h2 b').textContent = n; z.querySelector('h2 b').textContent = 10 - n; a.style.flexBasis = `${30 + n * 4.2}%`; z.style.flexBasis = `${70 - n * 4.2}%`;
          if (!calme) tous.forEach((x) => { const o = r.get(x), p = x.getBoundingClientRect(), dx = o.left - p.left, dy = o.top - p.top; if (x === b) tombe(b, p, dx, dy, n); else if (dx || dy) x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3,0,.2,1)' }); });
          b.focus({ preventScroll: true });
        }));
      },
    },
    {
      id: 'etageres', name: 'Étagères', idea: 'On reconnaît le produit à son dessin, comme dans le rayon. Touché, il bascule et laisse sa place vide.',
      html: fix(`<h2><b>10</b> articles sur les étagères</h2>${[[0, 1, 2, 3], [4, 5, 6], [7, 8, 9]].map((l) => `<div class="e">${l.map((i) => `<button aria-pressed="false"><span>${prod(COURSES[i][5])}</span><em>${COURSES[i][0]}</em><small>${COURSES[i][1]}</small></button>`).join('')}</div>`).join('')}`),
      css: `${T}
.fix { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 22%, var(--surface)); } h2 { padding: 16px 16px 4px; font-size: 18px; } h2 b { font-size: 34px; }
.e { flex: 1; display: flex; padding: 0 8px; } .e button { flex: 1 1 0; min-width: 0; display: grid; grid-template-rows: 1fr 58px; grid-template-columns: 100%; justify-items: center; text-align: center; outline-offset: -2px; }
.e span { align-self: end; width: 78px; max-width: 100%; margin-bottom: -4px; transform-origin: 85% 100%; } .e em, .e small { grid-row: 2; grid-column: 1; font-style: normal; font-size: 14px; font-weight: 600; line-height: 1.1; padding: 13px 1px 0; width: 100%; border-top: 9px solid var(--ink); } .e small { font-weight: 400; border-color: transparent; padding-top: 31px; }
.e [aria-pressed=true] span { transform: translateY(130px) rotate(110deg); opacity: 0; transition: transform 460ms cubic-bezier(.5, -.4, .9, .6), opacity 100ms 360ms; } .e [aria-pressed=false] span { transition: transform 380ms cubic-bezier(.3, 1.6, .5, 1); }
.e [aria-pressed=true] em { text-decoration: line-through; color: color-mix(in srgb, var(--ink) 75%, transparent); }`,
      js(root) {
        const b = [...root.querySelectorAll('.e button')], n = root.querySelector('h2 b');
        b.forEach((x) => x.addEventListener('click', () => { x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); n.textContent = b.filter((y) => y.getAttribute('aria-pressed') === 'false').length; }));
      },
    },
    {
      id: 'par-plat', name: 'Plat par plat', idea: 'On voit ce qui manque à chaque plat. L’anneau se ferme : ce plat-là est assuré, même si on s’arrête ici.',
      html: tel(`<div class="h"><h2>Ce qu’on pourra cuisiner</h2></div>${[['Curry', 'curry'], ['Gratin', 'gratin'], ['Tarte', 'tarte']].map(([p, d]) => `<section><div class="ro"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="v" pathLength="100" cx="50" cy="50" r="46"/></svg><div>${plat(d)}</div></div><h3>${p}<small role="status"></small></h3><ul>${COURSES.filter((c) => c[2] === p).map(([n, q]) => `<li><button aria-pressed="false">${n} <b>${q}</b></button></li>`).join('')}</ul></section>`).join('')}`),
      css: `${T}
.h { padding: 18px 16px 6px; } h2 { font-size: 26px; line-height: 1.08; letter-spacing: -.02em; }
section { display: grid; grid-template-columns: 96px 1fr; gap: 0 14px; align-items: center; margin: 0 16px; padding: 14px 0 10px; border-top: 2px solid var(--ink); } section + section { margin-top: 6px; }
.ro { position: relative; } .ro div { position: absolute; inset: 13px; transition: transform 400ms cubic-bezier(.3, 1.8, .5, 1); } .ro > svg { display: block; rotate: -90deg; fill: none; stroke: var(--line); stroke-width: 7; } .v { stroke: var(--accent); stroke-dasharray: var(--p, 0) 200; transition: stroke-dasharray 500ms var(--ease); } .ok .ro div { transform: scale(1.22) rotate(20deg); }
h3 { font-size: 24px; line-height: 1.1; } h3 small { display: block; font-size: 14px; font-weight: 400; color: var(--muted); } .ok small { color: var(--ink); font-weight: 600; }
ul { grid-column: 1 / -1; display: flex; flex-wrap: wrap; column-gap: 16px; margin-top: 6px; } li button { text-decoration: underline 1px; text-underline-offset: 4px; } li b { font-weight: 700; } li [aria-pressed=true] { text-decoration: line-through 2px; color: var(--muted); }`,
      js(root) {
        root.querySelectorAll('section').forEach((s) => {
          const b = [...s.querySelectorAll('button')], t = s.querySelector('small');
          const paint = () => { const n = b.filter((x) => x.getAttribute('aria-pressed') === 'true').length, r = b.length - n; s.style.setProperty('--p', (n / b.length) * 100); s.classList.toggle('ok', !r); t.textContent = r ? `il manque ${r} chose${r > 1 ? 's' : ''}` : 'tout y est, à table'; };
          b.forEach((x) => x.addEventListener('click', () => { x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); paint(); })); paint();
        });
      },
    },
    {
      id: 'ticket', name: 'Ticket de caisse', idea: 'Chaque ligne a son prix et le total se fait en route. Pas de surprise à la caisse.',
      html: tel(`<div class="t"><h2>Courses du mardi</h2><p>10 articles, budget 25 €</p>${COURSES.map(([n, q, , c]) => `<label><input type="checkbox" data-c="${c}"><span>${n}<small>${q}</small></span><b>${euros(c)}</b></label>`).join('')}<div class="to"><span>Dans le chariot</span><output>0,00 €</output><i></i><small>Prévu : ${euros(COURSES.reduce((s, c) => s + c[3], 0))}</small></div></div>`),
      css: `${T}
.tel { background: var(--sunken); } .t { margin: 8px 18px 0; padding: 12px 16px 14px; background: var(--surface); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), 95% 100%, 90% calc(100% - 10px), 85% 100%, 80% calc(100% - 10px), 75% 100%, 70% calc(100% - 10px), 65% 100%, 60% calc(100% - 10px), 55% 100%, 50% calc(100% - 10px), 45% 100%, 40% calc(100% - 10px), 35% 100%, 30% calc(100% - 10px), 25% 100%, 20% calc(100% - 10px), 15% 100%, 10% calc(100% - 10px), 5% 100%, 0 calc(100% - 10px)); animation: im 900ms steps(12) both; }
h2 { font-size: 20px; text-align: center; } .t > p { text-align: center; color: var(--muted); padding-bottom: 6px; border-bottom: 2px dashed var(--ink); }
label { position: relative; display: flex; justify-content: space-between; align-items: center; min-height: 44px; cursor: pointer; font-variant-numeric: tabular-nums; } label input { position: absolute; opacity: 0; inset: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; } label small { margin-left: 8px; font-size: 14px; color: var(--muted); } label b { font-weight: 500; }
label::before { content: ""; position: absolute; inset: 7px -6px; background: color-mix(in srgb, var(--accent) 32%, transparent); transform: scaleX(0); transform-origin: 0 50%; transition: transform 240ms var(--ease); } label:has(:checked)::before { transform: none; } label:has(:focus-visible) { outline: 3px solid var(--accent); } label > * { position: relative; } label:has(:checked) small { color: var(--ink); }
.to { position: sticky; bottom: 0; display: grid; grid-template-columns: 1fr auto; align-items: baseline; padding-top: 4px; border-top: 2px dashed var(--ink); background: var(--surface); font-weight: 600; } output { font-size: 26px; line-height: 1.2; letter-spacing: -.02em; font-variant-numeric: tabular-nums; } .to i { grid-column: 1 / -1; height: 8px; border: 1.5px solid var(--ink); background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 0 / var(--p, 0%) 100%; transition: background-size 400ms var(--ease); } .to small { padding: 2px 0 0; font-weight: 400; font-size: 14px; }
@keyframes im { from { clip-path: polygon(0 0, 100% 0, 100% 0, 95% 0, 90% 0, 85% 0, 80% 0, 75% 0, 70% 0, 65% 0, 60% 0, 55% 0, 50% 0, 45% 0, 40% 0, 35% 0, 30% 0, 25% 0, 20% 0, 15% 0, 10% 0, 5% 0, 0 0); } }`,
      js(root) {
        const out = root.querySelector('output'), j = root.querySelector('.to'), b = [...root.querySelectorAll('input')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let v = 0, r; const ecrit = (x) => { out.value = `${(x / 100).toFixed(2).replace('.', ',')} €`; };
        b.forEach((x) => x.addEventListener('change', () => {
          const de = v, t0 = performance.now(); v = b.reduce((s, y) => s + (y.checked ? +y.dataset.c : 0), 0); j.style.setProperty('--p', `${Math.min(100, v / 25)}%`); cancelAnimationFrame(r);
          const pas = (t) => { const p = calme ? 1 : Math.min(1, Math.max(0, t - t0) / 320); ecrit(Math.round(de + (v - de) * p)); if (p < 1) r = requestAnimationFrame(pas); }; pas(t0);
        }));
        return () => cancelAnimationFrame(r);
      },
    },
    {
      id: 'a-deux', name: 'À deux', idea: 'Deux colonnes, deux paires de mains. Une flèche passe un article à l’autre et le magasin va deux fois plus vite.',
      html: fix(`<div class="g">${['Toi', 'Léa'].map((p, k) => `<section><h2>${p}</h2><p role="status"></p><ul>${COURSES.filter((c) => (c[4] === 0) === !k).slice(0, k ? 6 : 4).map(([n, q]) => `<li><button class="c" aria-pressed="false">${n}<small>${q}</small></button><button class="f" aria-label="Passer ${n} à l’autre"></button></li>`).join('')}</ul></section>`).join('')}</div>`),
      css: `${T}
.g { flex: 1; display: grid; grid-template-columns: 1fr 1fr; min-height: 0; } section { padding: 14px 10px; min-width: 0; } section:last-child { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
h2 { font-size: 34px; line-height: 1; letter-spacing: -.03em; } section > p { margin: 4px 0 12px; }
li { position: relative; display: grid; grid-template-columns: 1fr 44px; margin-bottom: 8px; border: 1.5px solid var(--ink); border-radius: 10px; background: var(--surface); } section:last-child li { grid-template-columns: 44px 1fr; } section:last-child .f { order: -1; }
.c { min-height: 60px; padding: 0 0 0 10px; font-weight: 600; line-height: 1.15; } section:last-child .c { padding: 0 8px 0 0; } small { display: block; font-size: 14px; font-weight: 400; } .f { text-align: center; font-size: 20px; } .f::before { content: "→"; } section:last-child .f::before { content: "←"; } .f:active { transform: scale(.8); }
li:has([aria-pressed=true]) { background: var(--ink); color: var(--surface); } [aria-pressed=true] { text-decoration: line-through; }`,
      js(root) {
        const s = [...root.querySelectorAll('section')], lis = [...root.querySelectorAll('li')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const paint = () => s.forEach((x) => { const n = x.querySelectorAll('.c[aria-pressed=false]').length; x.querySelector('p').textContent = n ? `encore ${n}` : 'a fini'; });
        lis.forEach((li) => {
          const c = li.querySelector('.c'), f = li.querySelector('.f');
          c.addEventListener('click', () => { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); paint(); if (!calme) li.animate([{ transform: 'perspective(500px) rotateX(-88deg)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
          f.addEventListener('click', () => {
            const r = new Map(lis.map((x) => [x, x.getBoundingClientRect()])); s[li.closest('section') === s[0] ? 1 : 0].querySelector('ul').prepend(li); paint();
            if (!calme) lis.forEach((x) => { const o = r.get(x), p = x.getBoundingClientRect(), dx = o.left - p.left, dy = o.top - p.top; if (dx || dy) { x.style.zIndex = x === li ? 2 : ''; x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: x === li ? 'translateX(' + (dx > 0 ? -8 : 8) + 'px)' : 'none', offset: 0.75 }, { transform: 'none' }], { duration: x === li ? 380 : 260, easing: 'ease-in-out' }); } });
            f.focus({ preventScroll: true });
          });
        });
        paint();
      },
    },
  ],
};

Object.assign(PRODUITS, {
  oignon: '<path class="dg" d="M24 9c3 7 19 8 19 20 0 9-9 13-19 13S5 38 5 29C5 17 21 16 24 9z"/><path class="dn dh" d="M18 20q-7 8-1 18M30 20q7 8 1 18"/><path class="dn dj" d="M24 11V3"/>',
  epice: '<rect class="de" x="13" y="4" width="22" height="9" rx="2"/><rect class="db" x="10" y="13" width="28" height="31" rx="5"/><path class="dg" d="M10 25q14-5 28 0v14q0 5-5 5H15q-5 0-5-5z"/>',
});
// name, quantity for four, unit, drawing
const INGR = [['Pois chiches', 500, 'g', 'pois'], ['Lait de coco', 400, 'ml', 'coco'], ['Riz', 300, 'g', 'riz'], ['Oignons', 2, '', 'oignon'], ['Curry', 2, 'c. à soupe', 'epice'], ['Citron vert', 1, '', 'citron'], ['Coriandre', 1, 'bouquet', 'coriandre']];
const ETAPES = ['Rince le riz et lance sa cuisson.', 'Émince les oignons.', 'Fais-les dorer 5 min avec le curry.', 'Ajoute les pois chiches et le lait de coco.', 'Laisse mijoter 15 min à feu doux.', 'Presse le citron, parsème de coriandre.'];
const qte = (b, u) => `<b data-b="${b}" data-u="${u}">${b}${u ? ` ${u}` : ''}</b>`;
const PERS = '<div class="pe"><button aria-label="Une personne de moins">−</button><span><output>4</output> personnes</span><button aria-label="Une personne de plus">+</button></div>';
const PERSCSS = `.pe { display: flex; align-items: center; justify-content: space-between; gap: 10px; } .pe button { width: 44px; border: 1.5px solid currentColor; border-radius: 50%; font-size: 20px; text-align: center; } .pe button:active { transform: scale(.9); } .pe output { font-weight: 700; } [data-b] { font-variant-numeric: tabular-nums; }`;

const fiche = {
  id: 'fiche', name: 'Fiche détaillée', size: 'm', trigger: 'change le nombre de personnes, coche, ouvre une partie',
  spec: 'Retour, très grand titre, avertissement, rangée d’actions, repères chiffrés, éléments à cocher, étapes numérotées, « Commencer », puis explications, notes et commentaires.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Tout sur une longue page, dans l’ordre : titre, actions, repères, éléments, étapes, avis.',
      html: tel(`<div class="p"><button class="li">← Retour</button><h2>Curry de pois chiches</h2><p class="av">Contient de la noix de coco.</p>
<div class="ac"><button class="bo">Modifier</button><button class="bo fa" aria-pressed="false">♡ Favori</button><button class="bo">Partager</button><button class="bo" aria-label="Autres actions">…</button></div>
${PERS}<dl><div><dt>Préparation</dt><dd>10 min</dd></div><div><dt>Cuisson</dt><dd>25 min</dd></div><div><dt>Prix</dt><dd>8 €</dd></div></dl>
<section><h3>Éléments</h3>${INGR.map(([n, b, u]) => `<label><input type="checkbox"><span>${n}</span>${qte(b, u)}</label>`).join('')}</section>
<section><h3>Étapes</h3><ol>${ETAPES.map((e, i) => `<li><b>${i + 1}</b>${e}</li>`).join('')}</ol><button class="go">Commencer</button></section>
<section><h3>Pourquoi ça marche</h3><p>Le curry chauffé dans l’huile donne plus de goût que dans le lait de coco.</p></section>
<section><h3>Ta note</h3><div class="no">${[1, 2, 3, 4, 5].map((n) => `<button aria-pressed="false">${n}</button>`).join('')}</div></section></div>`),
      css: `${T}
${PERSCSS}
.p { padding: 12px 18px 24px; } .p > * { animation: m 260ms calc(min(var(--n, 0), 4) * 55ms) var(--ease) both; } .p > :nth-child(2) { --n: 1; } .p > :nth-child(3) { --n: 2; } .p > :nth-child(4) { --n: 3; } .p > :nth-child(n + 5) { --n: 4; }
.li { text-decoration: underline 1px; text-underline-offset: 4px; } h2 { font-size: 40px; line-height: 1.02; letter-spacing: -.025em; }
.av { margin: 12px 0; padding: 4px 0 4px 12px; border-left: 3px solid var(--warn); } .ac { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; } .bo { min-width: 44px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); } .bo:active { transform: scale(.97); } .fa[aria-pressed=true] { background: var(--ink); color: var(--surface); animation: r 240ms var(--ease); }
dl { display: flex; justify-content: space-between; margin-top: 14px; padding: 12px 0; border-block: 1px solid var(--line); } dt { font-size: 13px; color: var(--muted); } dd { font-size: 20px; font-weight: 700; }
section { margin-top: 22px; } h3 { font-size: 21px; margin-bottom: 4px; } label { display: grid; grid-template-columns: 22px 1fr auto; gap: 10px; align-items: center; min-height: 44px; border-bottom: 1px solid var(--line); cursor: pointer; } input { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); } input:checked { animation: r 240ms var(--ease); } label span { transition: color 260ms; } label:has(:checked) span { color: var(--muted); text-decoration: line-through; }
li { display: grid; grid-template-columns: 26px 1fr; padding: 9px 0; } section .go { width: 100%; margin-top: 8px; }
.no { display: flex; } .no button { flex: 1; border: 1.5px solid var(--ink); margin-left: -1.5px; text-align: center; } .no [aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }
@keyframes m { from { opacity: 0; transform: translateY(12px); } } @keyframes r { 50% { transform: scale(1.12); } }`,
      js(root) {
        const out = root.querySelector('output'), fa = root.querySelector('.fa'), go = root.querySelector('.go'), no = [...root.querySelectorAll('.no button')];
        root.querySelectorAll('.pe button').forEach((b, i) => b.addEventListener('click', () => { const p = Math.min(12, Math.max(1, +out.value + (i ? 1 : -1))); out.value = p; root.querySelectorAll('[data-b]').forEach((x) => { const q = x.dataset.b * p / 4; x.textContent = `${String(q > 20 ? Math.round(q / 5) * 5 : Math.round(q * 4) / 4).replace('.', ',')} ${x.dataset.u}`; }); }));
        fa.addEventListener('click', () => { const o = fa.getAttribute('aria-pressed') !== 'true'; fa.setAttribute('aria-pressed', o); fa.textContent = o ? '♥ Favori' : '♡ Favori'; });
        no.forEach((b) => b.addEventListener('click', () => no.forEach((x) => x.setAttribute('aria-pressed', x === b))));
        go.addEventListener('click', () => { go.textContent = go.textContent === 'Commencer' ? 'Étape 1 sur 6 ›' : 'Commencer'; });
      },
    },
    {
      id: 'volet', name: 'Plat et volet', idea: 'Le plat d’abord, la recette dans un volet qu’on tire vers le haut. Trois crans, le pouce suffit.',
      html: fix(`<div class="im">${plat('curry')}</div><div class="v"><button class="h" aria-label="Agrandir ou réduire la fiche"><i></i><b>Curry de pois chiches</b><small>35 min, 8 € pour 4</small></button><div class="c">${PERS}<h3>Éléments</h3>${INGR.map(([n, b, u]) => `<label><input type="checkbox"><span>${n}</span>${qte(b, u)}</label>`).join('')}<h3>Étapes</h3><ol>${ETAPES.map((e, i) => `<li><b>${i + 1}</b>${e}</li>`).join('')}</ol></div><button class="go">Commencer</button></div>`),
      css: `${T}
${PERSCSS}
.fix { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 42%, var(--surface)); }
.im { position: absolute; left: 50%; top: 14px; width: 370px; translate: -50% 0; transform: rotate(calc(var(--h, 0) * -60deg)) scale(calc(1 - var(--h, 0) * .45)); transform-origin: 50% 40%; transition: transform 460ms cubic-bezier(.2, 1.2, .3, 1); }
.v { position: absolute; inset: 0; top: calc(370px - var(--h, 0) * 310px); display: flex; flex-direction: column; border-radius: 24px 24px 0 0; background: var(--surface); transition: top 460ms cubic-bezier(.2, 1.2, .3, 1); padding-bottom: 26px; margin-bottom: -14px; } .t :is(.v, .im) { transition: none; }
.h { flex: none; display: grid; justify-items: start; padding: 10px 20px 14px; touch-action: none; cursor: grab; } .h i { justify-self: center; width: 44px; height: 5px; margin-bottom: 14px; border-radius: 3px; background: var(--muted); } .h b { font-size: 27px; line-height: 1.05; letter-spacing: -.02em; } .h small { margin-top: 4px; font-size: 15px; }
.c { flex: 1; min-height: 0; overflow: auto; padding: 0 20px 12px; scrollbar-width: none; } h3 { margin: 16px 0 2px; font-size: 19px; } label { display: grid; grid-template-columns: 22px 1fr auto; gap: 10px; align-items: center; min-height: 44px; cursor: pointer; } input { width: 20px; height: 20px; margin: 0; accent-color: var(--accent); } li { display: grid; grid-template-columns: 26px 1fr; padding: 8px 0; } .pe output { display: inline-block; } .v > .go { flex: none; margin: 8px 20px 0; border-radius: 26px; }`,
      js(root) {
        const f = root.querySelector('.fix'), h = root.querySelector('.h'), out = root.querySelector('output'), go = root.querySelector('.go');
        let n = 0, y0 = null, p = 0, dy = 0, glisse = false; const crans = [0, 0.52, 1];
        const pose = (v) => { p = v; f.style.setProperty('--h', v); };
        h.addEventListener('click', () => { if (glisse) { glisse = false; return; } n = (n + 1) % 3; pose(crans[n]); });
        h.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; glisse = false; try { h.setPointerCapture(e.pointerId); } catch {} });
        h.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = y0 - e.clientY; if (Math.abs(dy) > 6) { glisse = true; f.classList.add('t'); f.style.setProperty('--h', Math.min(1, Math.max(-0.06, p + dy / 310))); } });
        const fin = () => { if (y0 === null) return; y0 = null; f.classList.remove('t'); if (!glisse) return; const v = p + dy / 310; n = crans.reduce((m, c, i) => (Math.abs(c - v) < Math.abs(crans[m] - v) ? i : m), 0); pose(crans[n]); setTimeout(() => { glisse = false; }); };
        h.addEventListener('pointerup', fin); h.addEventListener('pointercancel', fin);
        root.querySelectorAll('.pe button').forEach((b, i) => b.addEventListener('click', () => { const av = +out.value, q = Math.min(12, Math.max(1, av + (i ? 1 : -1))); out.value = q; root.querySelectorAll('[data-b]').forEach((x) => { const v = x.dataset.b * q / 4; x.textContent = `${String(v > 20 ? Math.round(v / 5) * 5 : Math.round(v * 4) / 4).replace('.', ',')} ${x.dataset.u}`; }); if (q !== av && !matchMedia('(prefers-reduced-motion: reduce)').matches) [out, ...root.querySelectorAll('[data-b]')].forEach((x) => x.animate([{ transform: `translateY(${i ? 70 : -70}%)`, clipPath: i ? 'inset(0 0 70% 0)' : 'inset(70% 0 0 0)' }, { transform: 'none', clipPath: 'inset(0)' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' })); }));
        go.addEventListener('click', () => { go.textContent = go.textContent === 'Commencer' ? 'Étape 1 sur 6 ›' : 'Commencer'; });
      },
    },
    {
      id: 'livre', name: 'Livre', idea: 'Une chose par page, on tourne comme un vrai livre de cuisine. Rien à chercher en défilant.',
      html: fix(`<div class="l"><article class="co"><h2>Curry de pois chiches</h2><div class="im">${plat('curry')}</div><p>35 min, pour 4</p></article><article><h3>Il te faut</h3><ul>${INGR.map(([n, b, u]) => `<li>${n}${qte(b, u)}</li>`).join('')}</ul></article>${[0, 3].map((k) => `<article><h3>${k ? 'Puis' : 'D’abord'}</h3>${ETAPES.slice(k, k + 3).map((e, i) => `<p class="e"><b>${k + i + 1}</b>${e}</p>`).join('')}</article>`).join('')}</div><div class="r"><button aria-label="Page précédente">←</button><span role="status">1 sur 4</span><button aria-label="Page suivante">→</button></div>`),
      css: `${T}
.fix { padding: 16px 16px 10px 10px; background: color-mix(in srgb, var(--ink) 14%, var(--sunken)); } .l { position: relative; flex: 1; perspective: 1300px; }
article { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 24px 22px; border-radius: 2px 8px 8px 2px; background: var(--surface); border: 1px solid var(--line); border-left: 6px double var(--line); transform-origin: 0 50%; backface-visibility: hidden; transition: transform 640ms cubic-bezier(.45, .05, .25, 1); }
article.t { transform: rotateY(-178deg); }
.co { background: var(--accent); color: var(--accent-ink); border-color: color-mix(in srgb, var(--accent) 70%, black); } .co h2 { font-size: 44px; line-height: .98; letter-spacing: -.03em; } .im { width: 236px; margin: auto -8px auto auto; background: var(--accent-ink); border-radius: 50%; padding: 6px; } h3 { font-size: 32px; letter-spacing: -.02em; margin-bottom: 14px; }
li { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 17px; } .e { display: grid; gap: 2px; padding: 12px 0; font-size: 21px; line-height: 1.25; } .e b { font-size: 34px; line-height: 1; }
.r { display: flex; justify-content: space-between; align-items: center; padding-top: 8px; } .r button { width: 72px; min-height: 52px; font-size: 26px; text-align: center; } .r button:disabled { opacity: .3; }`,
      js(root) {
        const a = [...root.querySelectorAll('article')], [av, ap] = root.querySelectorAll('.r button'), s = root.querySelector('.r span'), l = root.querySelector('.l');
        let n = 0, x0;
        const paint = () => { a.forEach((x, i) => { x.style.zIndex = i < n ? i : 9 - i; x.classList.toggle('t', i < n); x.inert = i !== n; }); av.disabled = !n; ap.disabled = n === 3; s.textContent = `${n + 1} sur 4`; };
        const va = (d) => { const m = n + d; if (m < 0 || m > 3) return; const x = a[d > 0 ? n : m]; n = m; paint(); x.style.zIndex = 20; };
        av.addEventListener('click', () => va(-1)); ap.addEventListener('click', () => va(1));
        l.style.touchAction = 'pan-y'; l.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); l.addEventListener('pointerup', (e) => { const d = e.clientX - x0; if (Math.abs(d) > 40) va(d < 0 ? 1 : -1); });
        paint();
      },
    },
    {
      id: 'dans-l-etape', name: 'Dosé dans l’étape', idea: 'Plus de liste à part : chaque quantité est dans l’étape où elle sert. On ne remonte plus la page en cuisinant.',
      html: tel(`<div class="h"><h2>Curry de pois chiches</h2>${PERS}</div><ol>${[['Rince', [[300, 'g de riz']], 'puis lance la cuisson.'], ['Émince', [[2, 'oignons']], 'finement.'], ['Fais dorer 5 min avec', [[2, 'c. à soupe de curry']], ''], ['Verse', [[500, 'g de pois chiches'], [400, 'ml de lait de coco']], ''], ['Laisse mijoter', [], '15 min à feu doux.'], ['Presse', [[1, 'citron vert'], [1, 'bouquet de coriandre']], 'et sers.']].map(([v, q, f]) => `<li><button aria-pressed="false"><span>${v} ${q.map(([b, u]) => `<b data-b="${b}" data-u="${u}">${b} ${u}</b>`).join(' ')} ${f}</span></button></li>`).join('')}</ol>`),
      css: `${T}
${PERSCSS}
.h { position: sticky; top: 0; z-index: 1; padding: 14px 18px 12px; background: var(--surface); border-bottom: 2px solid var(--ink); } h2 { font-size: 20px; margin-bottom: 8px; }
ol { counter-reset: e; padding: 6px 18px 20px; } li { counter-increment: e; border-bottom: 1px solid var(--line); } li button { display: grid; grid-template-columns: 46px 1fr; align-items: start; width: 100%; padding: 16px 0; font-size: 20px; line-height: 1.3; } li button::before { content: counter(e); font-size: 40px; font-weight: 700; line-height: .85; }
li b { display: block; width: fit-content; margin: 4px 0; padding: 2px 9px; border-radius: 5px; background: color-mix(in srgb, var(--accent) 26%, transparent); font-size: 23px; }
[aria-pressed=true]::before { content: "✓" !important; } li [aria-pressed=true] { color: var(--muted); padding: 8px 0; font-size: 15px; } li [aria-pressed=true] b { display: inline; background: none; padding: 0; font-size: 15px; } li [aria-pressed=true] span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding-top: 6px; }`,
      js(root) {
        const out = root.querySelector('output'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, all = [...root.querySelectorAll('li')];
        root.querySelectorAll('.pe button').forEach((b, i) => b.addEventListener('click', () => { const p = Math.min(12, Math.max(1, +out.value + (i ? 1 : -1))); out.value = p; root.querySelectorAll('[data-b]').forEach((x) => { const q = x.dataset.b * p / 4; x.textContent = `${String(q > 20 ? Math.round(q / 5) * 5 : Math.round(q * 4) / 4).replace('.', ',')} ${x.dataset.u}`; if (!calme) x.animate([{ transform: 'scale(1.05)', transformOrigin: '0 50%' }, { transform: 'none', transformOrigin: '0 50%' }], { duration: 220, easing: 'ease-out' }); }); }));
        all.forEach((li) => li.firstElementChild.addEventListener('click', () => { const b = li.firstElementChild, h = all.map((x) => x.getBoundingClientRect().top); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); if (!calme) all.forEach((x, i) => { const d = h[i] - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3,1.3,.5,1)' }); }); }));
      },
    },
    {
      id: 'plan-de-travail', name: 'Plan de travail', idea: 'Tout est étalé autour de la casserole. On touche un ingrédient, il saute dedans : on voit ce qu’il reste à sortir.',
      html: fix(`<h2>Curry de pois chiches</h2><div class="t"><div class="ca"><i></i><div>${plat('curry')}</div></div>${INGR.map(([n, b, u, d], i) => { const a = (i / 7) * 2 * Math.PI - Math.PI / 2; return `<button aria-pressed="false" style="left:${(50 + 36 * Math.cos(a)).toFixed(1)}%;top:${(47 + 38 * Math.sin(a)).toFixed(1)}%"><span>${prod(d)}</span>${n}${qte(b, u)}</button>`; }).join('')}</div>${PERS}<button class="go">Sors les 7 ingrédients</button>`),
      css: `${T}
${PERSCSS}
.fix { background: color-mix(in srgb, var(--accent) 15%, var(--surface)); } h2 { padding: 16px 18px 0; font-size: 22px; letter-spacing: -.01em; } .t { position: relative; flex: 1; }
.ca { position: absolute; left: 50%; top: 47%; width: 124px; height: 124px; translate: -50% -50%; } .ca i { position: absolute; inset: 0; border: 9px solid var(--ink); border-radius: 50%; background: var(--sunken); } .ca div { position: absolute; inset: 9px; clip-path: circle(calc(var(--n, 0) * 7.3%)); transition: clip-path 400ms 260ms var(--ease); }
.t button { position: absolute; display: grid; justify-items: center; width: 96px; translate: -50% -50%; font-size: 13px; line-height: 1.2; text-align: center; font-weight: 600; } .t button b { font-weight: 400; } .t span { width: 52px; scale: min(1.24, calc(.76 + var(--p, 4) * .06)); transform-origin: 50% 100%; transition: scale 260ms cubic-bezier(.3, 1.7, .5, 1); } .t button:hover span { transform: translateY(-3px); }
.t [aria-pressed=true] { color: color-mix(in srgb, var(--ink) 74%, transparent); text-decoration: line-through; } .t [aria-pressed=true] span { visibility: hidden; }
.pe { margin: 0 18px 10px; } .fix > .go { margin: 0 18px 18px; background: none; border: 1.5px dashed var(--ink); color: var(--ink); transition: background-color 240ms; } .fix > .go.ok { background: var(--accent); border: 1.5px solid var(--accent); color: var(--accent-ink); }`,
      js(root) {
        const b = [...root.querySelectorAll('.t button')], ca = root.querySelector('.ca'), go = root.querySelector('.go'), out = root.querySelector('output'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const paint = () => { const n = b.filter((x) => x.getAttribute('aria-pressed') === 'true').length; ca.style.setProperty('--n', n); go.classList.toggle('ok', n === 7); go.textContent = n === 7 ? 'Commencer' : `Encore ${7 - n} à sortir`; };
        b.forEach((x) => x.addEventListener('click', () => {
          const o = x.getAttribute('aria-pressed') !== 'true', s = x.querySelector('span'), r = s.getBoundingClientRect(), c = ca.getBoundingClientRect(), dx = c.x + 36 - r.x, dy = c.y + 36 - r.y;
          x.setAttribute('aria-pressed', o); paint();
          if (!calme) s.animate(o ? [{ transform: 'none', visibility: 'visible' }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) rotate(90deg) scale(1.15)`, visibility: 'visible' }, { transform: `translate(${dx}px, ${dy}px) rotate(200deg) scale(.3)`, visibility: 'visible' }] : [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'none' }], { duration: o ? 420 : 240, easing: 'ease-in-out' });
        }));
        go.addEventListener('click', () => { if (go.classList.contains('ok')) go.textContent = 'Étape 1 sur 6 ›'; else b.find((x) => x.getAttribute('aria-pressed') !== 'true').click(); });
        root.querySelectorAll('.pe button').forEach((k, i) => k.addEventListener('click', () => { const p = Math.min(12, Math.max(1, +out.value + (i ? 1 : -1))); out.value = p; root.querySelector('.t').style.setProperty('--p', p); root.querySelectorAll('[data-b]').forEach((x) => { const q = x.dataset.b * p / 4; x.textContent = `${String(q > 20 ? Math.round(q / 5) * 5 : Math.round(q * 4) / 4).replace('.', ',')} ${x.dataset.u}`; }); }));
      },
    },
    {
      id: 'frise', name: 'Frise du temps', idea: 'La recette vue sur 35 minutes : ce qui cuit tout seul, ce qui demande tes mains. On fait glisser le repère.',
      html: fix(`<h2>Curry de pois chiches</h2><p class="m"><output>0</output> min</p><div class="f">${[['Riz', 0, 18, 'x'], ['Couper', 2, 8, ''], ['Dorer', 10, 5, ''], ['Mijoter', 15, 15, 'x'], ['Finir', 30, 5, '']].map(([n, d, l, c]) => `<button class="${c}" style="--d:${d};--l:${l}" data-d="${d}"><b>${n}</b> ${l} min</button>`).join('')}<i></i></div><input type="range" min="0" max="35" value="0" aria-label="Minute de la recette"><div class="n" role="status"><h3></h3><p></p></div><p class="le"><span></span>tes mains <span class="x"></span>cuit tout seul</p><button class="go">Commencer</button>`),
      css: `${T}
.fix { padding: 16px 18px 18px; } h2 { font-size: 20px; } .m { font-size: 24px; font-weight: 700; } output { font-size: 74px; line-height: 1; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
.f { position: relative; display: grid; gap: 5px; margin-top: 8px; padding: 4px 0; background: repeating-linear-gradient(90deg, var(--line) 0 1px, transparent 1px calc(100% / 7)); } .f button { position: relative; margin-left: calc(var(--d) / 35 * 100%); width: calc(var(--l) / 35 * 100%); min-width: 0; padding: 0 0 0 8px; background: var(--accent); color: var(--accent-ink); white-space: nowrap; font-size: 14px; border-radius: 3px; }
.f button:nth-child(n + 2):not(.x) { overflow: visible; } .f .x { background: color-mix(in srgb, var(--accent) 26%, var(--surface)); color: var(--ink); } .f button:is(:nth-child(2), :nth-child(3)) { color: var(--ink); padding: 0; text-indent: calc(100% + 8px); } .f button:nth-child(5) { padding: 0; color: var(--ink); direction: rtl; text-indent: calc(100% + 8px); }
.f i { position: absolute; top: -4px; bottom: -14px; left: calc(var(--t, 0) / 35 * 100%); width: 3px; margin-left: -1.5px; background: var(--ink); pointer-events: none; transition: left 120ms linear; }
input { width: calc(100% + 28px); height: 44px; margin: 6px -14px 0; appearance: none; background: linear-gradient(var(--ink), var(--ink)) no-repeat center / calc(100% - 28px) 2px; cursor: grab; } input::-webkit-slider-thumb { appearance: none; width: 28px; height: 28px; border-radius: 50%; background: var(--ink); } input::-moz-range-thumb { width: 28px; height: 28px; border: 0; border-radius: 50%; background: var(--ink); }
.n { flex: 1; } h3 { font-size: 22px; line-height: 1.12; } .n p { margin-top: 4px; } .le { display: flex; align-items: center; gap: 6px; margin-bottom: 10px; font-size: 14px; } .le span { width: 14px; height: 14px; background: var(--accent); } .le .x { margin-left: 10px; background: color-mix(in srgb, var(--accent) 26%, var(--surface)); border: 1px solid var(--accent); }`,
      js(root) {
        const i = root.querySelector('input'), out = root.querySelector('output'), f = root.querySelector('.f'), h = root.querySelector('h3'), p = root.querySelector('.n p'), go = root.querySelector('.go');
        const q = [[0, 'Lance le riz.', '300 g, deux fois son volume d’eau.'], [2, 'Émince 2 oignons.', 'Le riz cuit pendant ce temps.'], [10, 'Fais dorer avec le curry.', 'Remue sans arrêt, 5 minutes.'], [15, 'Verse tout, puis laisse faire.', 'Pois chiches et lait de coco. Tu as 15 min devant toi.'], [30, 'Citron, coriandre, à table.', 'Goûte avant de saler.']];
        let r, a;
        const paint = () => { const t = +i.value, e = q.findLast((x) => x[0] <= t); out.value = t; f.style.setProperty('--t', t); if (h.textContent !== e[1]) { [, h.textContent, p.textContent] = e; } };
        i.addEventListener('input', () => { cancelAnimationFrame(a); paint(); });
        // A touched bar pulls the marker to it: the minutes and the steps go by on the way.
        const vers = (but) => { cancelAnimationFrame(a); const de = +i.value, t0 = performance.now(), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; const pas = (t) => { const x = calme ? 1 : Math.min(1, Math.max(0, t - t0) / 340); i.value = Math.round(de + (but - de) * (1 - (1 - x) ** 3)); paint(); if (x < 1) a = requestAnimationFrame(pas); }; pas(t0); };
        root.querySelectorAll('.f button').forEach((b) => b.addEventListener('click', () => vers(+b.dataset.d)));
        const stop = () => { clearInterval(r); r = 0; go.textContent = 'Commencer'; };
        go.addEventListener('click', () => { cancelAnimationFrame(a); if (r) { stop(); return; } if (+i.value >= 35) i.value = 0; go.textContent = 'Pause (1 min = 0,4 s ici)'; r = setInterval(() => { i.value = +i.value + 1; paint(); if (+i.value >= 35) stop(); }, 400); });
        paint(); return () => { clearInterval(r); cancelAnimationFrame(a); };
      },
    },
    {
      id: 'intercalaires', name: 'Intercalaires', idea: 'Quatre onglets sur la tranche, à portée du pouce droit. On saute aux étapes sans défiler.',
      html: fix(`<div class="pa">${[['x1', `<h2>Curry de pois chiches</h2><div class="im">${plat('curry')}</div><p>35 min. Contient de la noix de coco.</p>`], ['x2', `<h3>Éléments</h3>${INGR.map(([n, b, u]) => `<label><input type="checkbox"><span>${n}<br>${qte(b, u)}</span></label>`).join('')}`], ['x3', `<h3>Étapes</h3><ol>${ETAPES.map((e, i) => `<li><b>${i + 1}</b>${e}</li>`).join('')}</ol>`], ['x4', '<h3>Avis</h3><p class="g">4,6</p><p>12 notes. « Meilleur le lendemain. »</p><p>« J’ajoute des épinards à la fin. »</p>']].map(([c, h], i) => `<section class="${c}"${i ? ' inert' : ' data-o'}>${h}</section>`).join('')}</div><div class="on" role="tablist" aria-label="Parties de la fiche">${['Plat', 'Éléments', 'Étapes', 'Avis'].map((t, i) => `<button role="tab" class="x${i + 1}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${t}</button>`).join('')}</div>`),
      css: `${T}
.fix { flex-direction: row; } .pa { position: relative; flex: 1; } section { position: absolute; inset: 0; padding: 22px 18px; overflow: auto; transform: translateX(102%); transition: transform 0s 220ms; scrollbar-width: none; } section[data-o] { z-index: 1; transform: none; transition: transform 220ms cubic-bezier(.2, .9, .2, 1); }
.x1 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); } .x2 { background: var(--surface); } .x3 { background: color-mix(in srgb, var(--accent) 24%, var(--surface)); } .x4 { background: var(--ink); color: var(--surface); }
.on { position: relative; z-index: 2; display: flex; flex-direction: column; width: 54px; background: var(--sunken); border-left: 1px solid var(--line); } .on button { flex: 1; writing-mode: vertical-rl; text-orientation: sideways; text-align: center; font-weight: 600; border-radius: 0 14px 14px 0; margin-right: 8px; transition: margin 200ms cubic-bezier(.3, 1.8, .5, 1); outline-offset: -4px; } .on [aria-selected=true] { margin-right: 0; margin-left: -2px; font-size: 17px; }
h2 { font-size: 38px; line-height: 1; letter-spacing: -.03em; } .im { width: 300px; margin: 34px 0 30px -70px; } h3 { font-size: 30px; letter-spacing: -.02em; margin-bottom: 8px; } label { display: flex; gap: 12px; align-items: center; min-height: 62px; border-bottom: 1px solid var(--line); font-size: 17px; cursor: pointer; } label:has(:checked) { text-decoration: line-through; } input { width: 22px; height: 22px; margin: 0; accent-color: var(--accent); } li { padding: 9px 0; font-size: 17px; display: grid; grid-template-columns: 26px 1fr; } .g { font-size: 90px; font-weight: 700; line-height: 1; } .x4 p + p { margin-top: 14px; font-size: 18px; }`,
      js(root) {
        const b = [...root.querySelectorAll('.on button')], s = [...root.querySelectorAll('section')];
        const va = (n, f) => { b.forEach((x, i) => { x.setAttribute('aria-selected', i === n); x.tabIndex = i === n ? 0 : -1; }); s.forEach((x, i) => { x.toggleAttribute('data-o', i === n); x.inert = i !== n; }); if (f) b[n].focus(); };
        b.forEach((x, i) => { x.addEventListener('click', () => va(i)); x.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: 3, ArrowLeft: 3 }[e.key]; if (d) { e.preventDefault(); va((i + d) % 4, true); } }); });
      },
    },
    {
      id: 'antiseche', name: 'Antisèche', idea: 'La recette entière sur un écran, sans défiler ni image. Pour ceux qui l’ont déjà faite.',
      html: fix(`<div class="h"><h2>Curry de pois chiches</h2><span>35 min<br><output>4</output> pers.</span></div><p class="i">${INGR.map(([n, b, u]) => `${qte(b, u)} ${n.toLowerCase()}`).join(', ')}.</p><ol>${[['Riz', 'rincer, lancer'], ['Oignons', 'émincer'], ['Dorer', '5 min avec le curry'], ['Verser', 'pois chiches, coco'], ['Mijoter', '15 min, feu doux'], ['Finir', 'citron, coriandre']].map(([a, b]) => `<li><button aria-pressed="false"><b>${a}</b><span>${b}</span></button></li>`).join('')}</ol><div class="r"><button aria-label="Une personne de moins">− pers.</button><button aria-label="Une personne de plus">+ pers.</button><button class="ef">Effacer</button></div>`),
      css: `${T}
.fix { padding: 16px 16px 0; } .h { display: flex; justify-content: space-between; gap: 12px; padding-bottom: 8px; border-bottom: 3px solid var(--ink); } h2 { font-size: 24px; line-height: 1.02; } .h span { text-align: right; white-space: nowrap; } output { font-weight: 700; }
.i { padding: 10px 0; line-height: 1.5; border-bottom: 1px solid var(--ink); } ol { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); grid-auto-flow: column; counter-reset: e; margin: 0 -16px; } li { counter-increment: e; border-bottom: 1px solid var(--line); } li:nth-child(-n + 3) { border-right: 1px solid var(--line); }
li button { position: relative; display: flex; flex-direction: column; justify-content: flex-end; width: 100%; height: 100%; padding: 8px 10px 10px 16px; outline-offset: -4px; } li button::before { content: counter(e); position: absolute; right: 10px; top: 4px; font-size: 46px; font-weight: 700; line-height: 1; color: color-mix(in srgb, var(--ink) 24%, transparent); } li b { font-size: 21px; }
li button::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top right, transparent calc(50% - 2px), var(--ink) calc(50% - 2px) calc(50% + 2px), transparent calc(50% + 2px)); clip-path: inset(100% 100% 0 0); transition: clip-path 200ms linear; } li [aria-pressed=true]::after { clip-path: inset(0); } li [aria-pressed=true] { background: var(--sunken); }
.r { display: grid; grid-template-columns: 1fr 1fr 1fr; margin: 0 -16px; } .r button { min-height: 50px; text-align: center; font-weight: 600; outline-offset: -4px; }`,
      js(root) {
        const li = [...root.querySelectorAll('li button')], out = root.querySelector('output'), [m, p, ef] = root.querySelectorAll('.r button');
        li.forEach((b, i) => b.addEventListener('click', () => { const o = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', o); }));
        [m, p].forEach((b, i) => b.addEventListener('click', () => { const av = +out.value, n = Math.min(12, Math.max(1, av + (i ? 1 : -1))); out.value = n; root.querySelectorAll('[data-b]').forEach((x) => { const q = x.dataset.b * n / 4; x.textContent = `${String(q > 20 ? Math.round(q / 5) * 5 : Math.round(q * 4) / 4).replace('.', ',')} ${x.dataset.u}`; }); if (n !== av && !matchMedia('(prefers-reduced-motion: reduce)').matches) [out, ...root.querySelectorAll('[data-b]')].forEach((x) => x.animate([{ backgroundColor: 'color-mix(in srgb, var(--accent) 45%, transparent)' }, { backgroundColor: 'transparent' }], { duration: 700, easing: 'ease-in' })); }));
        ef.addEventListener('click', () => li.forEach((b) => b.setAttribute('aria-pressed', false)));
      },
    },
  ],
};

const pasapas = {
  id: 'pas-a-pas', name: 'Mode pas à pas', size: 'm', trigger: 'passe à l’étape suivante, plusieurs fois',
  spec: 'Plein écran sans en-tête : « 2 sur 6 », fermer, minuteurs en haut, étape en très grand, la suivante en gris sous un pointillé, barre basse. À la fin, appréciation et journal.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'L’étape en très grand, la suivante en aperçu, tout le reste dans la barre du bas.',
      html: fix(`<div class="ti" hidden><div class="in"><h3>Éléments</h3><ul>${INGR.map(([n, b, u]) => `<li>${n} <b>${b} ${u}</b></li>`).join('')}</ul><button class="bo fe">Fermer</button></div></div>
<div class="h"><span role="status"></span><button class="x" aria-label="Fermer le mode pas à pas">✕</button></div><button class="mi" hidden></button><div class="z"><p class="e"></p><p class="s"></p></div>
<form hidden><h3>C’était comment ?</h3><div class="no">${[1, 2, 3, 4, 5].map((n) => `<button type="button" aria-pressed="false">${n}</button>`).join('')}</div><label>Date<input type="date" value="2027-01-12"></label><label>Pour combien<input type="number" value="4" min="1"></label><label>Note privée<textarea rows="2"></textarea></label></form>
<div class="b"><div class="p2"><button class="bo vo" aria-pressed="false"><i></i>Voix</button><button class="bo el">Éléments</button><button class="bo ec" aria-pressed="true">Écran allumé</button></div><button class="bo pr">Précédente</button><button class="go su">Suivante ›</button></div>`),
      css: `${T}
.h { display: flex; justify-content: space-between; align-items: center; padding: 8px 8px 0 20px; font-weight: 600; } .x { width: 44px; text-align: center; font-size: 18px; } .mi { margin: 0 20px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 30%, transparent), color-mix(in srgb, var(--accent) 30%, transparent)) no-repeat 0 0 / var(--p, 0%) 100%; font-variant-numeric: tabular-nums; } .mi[hidden], form[hidden], .ti[hidden] { display: none; }
.z { flex: 1; padding: 14px 20px; animation: m 260ms var(--ease) both; } .e { font-size: 36px; line-height: 1.12; font-weight: 700; letter-spacing: -.02em; } .s { margin-top: 20px; padding-top: 16px; border-top: 2px dotted var(--muted); color: var(--muted); font-size: 18px; } .s:empty { display: none; }
.b { display: grid; grid-template-columns: 1fr 1.4fr; gap: 8px; padding: 12px; border-top: 1px solid var(--line); } .p2 { grid-column: 1 / -1; display: flex; gap: 8px; } .p2 .bo { flex: 1 1 auto; min-height: 44px; font-size: 14px; } .bo { min-height: 54px; padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); text-align: center; } .bo[aria-pressed=true] { background: var(--ink); color: var(--surface); } .b button { transition: transform 140ms; } .b button:active { transform: scale(.97); } .bo:disabled { opacity: .55; }
.vo i { display: inline-block; width: 11px; height: 11px; margin-right: 6px; border-radius: 50%; background: var(--muted); } .vo[aria-pressed=true] i { background: var(--alert); }
.ti { position: absolute; inset: 0; z-index: 3; background: color-mix(in srgb, black 45%, transparent); } .in { padding: 18px 20px; background: var(--surface); animation: t 220ms var(--ease); } .ti li { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--line); } h3 { font-size: 22px; } .fe { margin-top: 12px; width: 100%; }
form { flex: 1; padding: 8px 20px; overflow: auto; } .no { display: flex; margin: 10px 0; } .no button { flex: 1; border: 1.5px solid var(--ink); margin-left: -1.5px; text-align: center; } .no [aria-pressed=true] { background: var(--accent); color: var(--accent-ink); } label { display: block; margin-top: 10px; font-size: 14px; } label :is(input, textarea) { display: block; width: 100%; min-height: 44px; padding: 8px 10px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 16px; }
@keyframes m { from { opacity: 0; transform: translateY(12px); } } @keyframes t { from { transform: translateY(-100%); } }`,
      js(root) {
        const $ = (s) => root.querySelector(s), e = ['Rince le riz et lance sa cuisson.', 'Émince les oignons.', 'Fais-les dorer 5 min avec le curry.', 'Ajoute les pois chiches et le lait de coco.', 'Laisse mijoter 15 min à feu doux.', 'Presse le citron, parsème de coriandre.'], du = { 2: 300, 4: 900 }, z = $('.z'), mi = $('.mi');
        let n = 1, t, r = 0, tot = 0;
        const min = () => { mi.textContent = r > 0 ? `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')} · arrêter` : 'C’est l’heure · arrêter'; mi.style.setProperty('--p', `${100 - (r / tot) * 100}%`); };
        const paint = () => {
          const fin = n === 6; z.style.display = fin ? 'none' : ''; $('form').hidden = !fin; $('.h span').textContent = fin ? 'Terminé' : `${n + 1} sur 6`; if (!fin) { $('.e').textContent = e[n]; $('.s').textContent = e[n + 1] || ''; }
          $('.pr').disabled = !n; $('.su').textContent = fin ? 'Enregistrer' : n === 5 ? 'Terminer' : 'Suivante ›'; z.getAnimations().forEach((a) => { a.cancel(); a.play(); });
          if (du[n] && !t) { tot = r = du[n]; mi.hidden = false; min(); t = setInterval(() => { r -= 1; min(); }, 1000); }
        };
        mi.addEventListener('click', () => { clearInterval(t); t = 0; mi.hidden = true; });
        $('.su').addEventListener('click', () => { n = n === 6 ? 0 : n + 1; paint(); }); $('.pr').addEventListener('click', () => { n -= 1; paint(); }); $('.x').addEventListener('click', () => { n = 0; clearInterval(t); t = 0; mi.hidden = true; paint(); });
        $('.el').addEventListener('click', () => { $('.ti').hidden = false; $('.fe').focus(); }); $('.fe').addEventListener('click', () => { $('.ti').hidden = true; $('.el').focus(); });
        ['.vo', '.ec'].forEach((s) => $(s).addEventListener('click', () => $(s).setAttribute('aria-pressed', $(s).getAttribute('aria-pressed') !== 'true')));
        const no = [...root.querySelectorAll('.no button')]; no.forEach((b) => b.addEventListener('click', () => no.forEach((x) => x.setAttribute('aria-pressed', x === b))));
        paint(); return () => clearInterval(t);
      },
    },
    {
      id: 'tout-bouton', name: 'L’écran est le bouton', idea: 'On tape n’importe où, même du coude. L’étape suivante monte et recouvre la précédente.',
      html: fix(`<button class="re"><span></span></button><div class="z"></div><p class="sr" role="status"></p>`),
      css: `${T}
.re { flex: none; min-height: 64px; padding: 0 20px; background: var(--sunken); font-weight: 600; outline-offset: -5px; } .re:disabled { opacity: .7; }
.z { position: relative; flex: 1; overflow: hidden; } .e { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; width: 100%; height: 100%; padding: 22px 20px 20px; outline-offset: -6px; }
.e b { font-size: 120px; line-height: .8; letter-spacing: -.06em; } .e span { font-size: 38px; font-weight: 700; line-height: 1.08; letter-spacing: -.025em; } .e small { font-size: 17px; } .e:active span { transform: translateY(-4px); } .e span { transition: transform 120ms; }
.c0 { background: var(--accent); color: var(--accent-ink); } .c1 { background: var(--surface); color: var(--ink); } .c2 { background: var(--ink); color: var(--surface); }`,
      js(root) {
        const z = root.querySelector('.z'), re = root.querySelector('.re'), st = root.querySelector('.sr'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const e = ['Rince le riz et lance sa cuisson.', 'Émince les oignons.', 'Fais-les dorer 5 min avec le curry.', 'Ajoute pois chiches et lait de coco.', 'Laisse mijoter 15 min à feu doux.', 'Citron, coriandre, à table.'];
        let n = 1;
        const fait = (i) => { const b = document.createElement('button'); b.className = `e c${i % 3}`; b.innerHTML = `<b>${i + 1}</b><span>${e[i]}</span><small>${i < 5 ? 'Touche l’écran quand c’est fait' : 'Touche pour recommencer'}</small>`; b.addEventListener('click', () => va(n === 5 ? 0 : n + 1, 1)); return b; };
        const va = async (i, s) => {
          const vieux = z.lastElementChild, b = fait(i); n = i; re.disabled = !n; re.firstElementChild.textContent = n ? `↑ ${n}. ${e[n - 1]}` : 'Curry de pois chiches'; st.textContent = `Étape ${n + 1} sur 6`;
          if (s > 0) z.append(b); else z.prepend(b); if (s) b.focus({ preventScroll: true });
          if (vieux && s && !calme) await (s > 0 ? b : vieux).animate(s > 0 ? [{ transform: 'translateY(100%)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 340, easing: 'cubic-bezier(.7,0,.15,1)' }).finished;
          vieux?.remove();
        };
        re.addEventListener('click', () => { if (n) va(n - 1, -1); }); va(1, 0);
      },
    },
    {
      id: 'prompteur', name: 'Prompteur', idea: 'La recette défile d’un seul tenant, la ligne utile est nette. On voit toujours d’où on vient et où on va.',
      html: fix(`<div class="s" tabindex="0" aria-label="Les étapes">${ETAPES.map((e) => `<button>${e}</button>`).join('')}</div><div class="r"><button aria-label="Étape précédente">↑</button><span role="status"></span><button aria-label="Étape suivante">↓</button></div>`),
      css: `${T}
.s { flex: 1; overflow: hidden auto; padding: 200px 20px 300px; scroll-behavior: smooth; scrollbar-width: none; } .s button { display: block; width: 100%; padding: 14px 0; font-size: 33px; font-weight: 700; line-height: 1.12; letter-spacing: -.025em; color: color-mix(in srgb, var(--ink) 50%, var(--surface)); transition: color 240ms, padding 300ms var(--ease); } .s [aria-current] { color: var(--ink); }
.r { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; border-top: 2px solid var(--ink); font-weight: 600; } .r button { min-height: 72px; font-size: 30px; text-align: center; outline-offset: -4px; } .r button:disabled { opacity: .3; }`,
      js(root) {
        const s = root.querySelector('.s'), b = [...s.children], [h, d] = root.querySelectorAll('.r button'), st = root.querySelector('span');
        let n = 0; const y = (i) => b[i].offsetTop - s.offsetTop - 170;
        const paint = () => { n = b.reduce((m, x, i) => (Math.abs(y(i) - s.scrollTop) < Math.abs(y(m) - s.scrollTop) ? i : m), 0); b.forEach((x, i) => (i === n ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'))); h.disabled = !n; d.disabled = n === 5; st.textContent = `${n + 1} sur 6`; };
        const va = (i) => s.scrollTo({ top: y(i) }); s.addEventListener('scroll', paint); b.forEach((x, i) => x.addEventListener('click', () => va(i))); h.addEventListener('click', () => va(n - 1)); d.addEventListener('click', () => va(n + 1));
        s.style.scrollBehavior = 'auto'; va(1); paint(); s.style.scrollBehavior = '';
      },
    },
    {
      id: 'cadran', name: 'Cadran', idea: 'Le minuteur est au centre, visible de l’autre bout de la cuisine. On touche le rond pour le lancer.',
      html: fix(`<button class="c"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="v" cx="100" cy="100" r="88" pathLength="100"/></svg><strong></strong><small></small></button><p class="e" role="status"></p><div class="p">${ETAPES.map((e, i) => `<button aria-label="Étape ${i + 1}"></button>`).join('')}</div><button class="go"></button>`),
      css: `${T}
.fix { padding: 20px 20px 18px; } .c { position: relative; align-self: center; width: 268px; aspect-ratio: 1; border-radius: 50%; display: grid; place-content: center; text-align: center; } .c svg { position: absolute; inset: 0; rotate: -90deg; fill: none; stroke: var(--line); stroke-width: 20; } .c .v { stroke: var(--accent); stroke-dasharray: var(--p, 100) 200; transition: stroke-dasharray 1s linear; } .c.vi .v { transition: stroke-dasharray 420ms cubic-bezier(.3, 1.4, .5, 1); } .c strong { font-size: 66px; line-height: 1; letter-spacing: -.045em; font-variant-numeric: tabular-nums; } .c small { font-size: 14px; } .c:active { transform: scale(.97); } .c { transition: transform 140ms; }
.c.fin svg { stroke: var(--alert); } .c.fin .v { stroke: var(--alert); } .e { flex: 1; display: grid; align-content: center; font-size: 25px; font-weight: 700; line-height: 1.15; text-align: center; letter-spacing: -.01em; }
.p { display: flex; margin-bottom: 8px; } .p button { flex: 1; display: grid; place-items: center; } .p button::before { content: ""; width: 80%; height: 6px; background: var(--line); } .p .f::before { background: var(--ink); } .p .o::before { height: 14px; background: var(--ink); } .go { min-height: 56px; }`,
      js(root) {
        const c = root.querySelector('.c'), [g, pt] = [c.querySelector('strong'), c.querySelector('small')], p = [...root.querySelectorAll('.p button')], go = root.querySelector('.go');
        const e = [['Rince le riz et lance sa cuisson.', 18], ['Émince les oignons.', 0], ['Fais dorer les oignons avec le curry.', 5], ['Ajoute pois chiches et lait de coco.', 0], ['Laisse mijoter à feu doux.', 15], ['Presse le citron, ajoute la coriandre.', 0]];
        let n = 2, r = 0, t = 0;
        const aff = () => { const d = e[n][1] * 60; if (!d) { g.textContent = `${n + 1}/6`; pt.textContent = 'à ton rythme'; c.style.setProperty('--p', (n + 1) / 6 * 100); return; } c.classList.toggle('fin', r <= 0); g.textContent = r > 0 ? `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}` : 'Prêt'; pt.textContent = t ? 'touche pour arrêter' : r > 0 ? 'touche pour lancer' : 'coupe le feu'; c.style.setProperty('--p', r / d * 100); };
        const stop = () => { clearInterval(t); t = 0; };
        const va = (i) => { stop(); n = i; r = e[n][1] * 60; c.classList.remove('fin'); c.classList.add('vi'); root.querySelector('.e').textContent = e[n][0]; p.forEach((b, k) => { b.className = k < n ? 'f' : k === n ? 'o' : ''; }); go.textContent = n === 5 ? 'Recommencer' : 'Étape suivante'; aff(); };
        c.addEventListener('click', () => { if (!e[n][1] || r <= 0) return; if (t) stop(); else { c.classList.remove('vi'); r -= 1; t = setInterval(() => { r -= 1; if (r <= 0) stop(); aff(); }, 1000); } aff(); });
        p.forEach((b, i) => b.addEventListener('click', () => va(i))); go.addEventListener('click', () => va((n + 1) % 6)); va(2); return stop;
      },
    },
    {
      id: 'casserole', name: 'Dans la casserole', idea: 'On voit la casserole se remplir couche par couche. Un coup d’œil et on sait où on en est.',
      html: fix(`<p class="n" role="status"></p><h2></h2><div class="k" aria-hidden="true"><div class="co"><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l5"></i></div><span></span><b></b></div><div class="r"><button class="pr">Retirer</button><button class="go"></button></div>`),
      css: `${T}
.fix { padding: 20px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 24%, var(--surface)); } .n { font-weight: 600; } h2 { min-height: 118px; margin-top: 4px; font-size: 32px; line-height: 1.08; letter-spacing: -.02em; }
.k { position: relative; flex: 1; margin: 0 26px 26px; } .co { position: absolute; inset: 40px 0 0; display: flex; flex-direction: column-reverse; border: 9px solid var(--ink); border-top: 0; border-radius: 0 0 34px 34px; overflow: hidden; background: var(--surface); } .k span { position: absolute; top: 52px; left: -30px; right: -30px; height: 14px; border-radius: 7px; background: var(--ink); z-index: -1; } .fix { isolation: isolate; } .k b { position: absolute; left: 14%; right: 14%; bottom: -20px; height: 12px; background: repeating-linear-gradient(90deg, var(--alert) 0 16px, transparent 16px 26px); clip-path: polygon(0 100%, 4% 0, 8% 100%, 16% 100%, 20% 0, 24% 100%, 32% 100%, 36% 0, 40% 100%, 48% 100%, 52% 0, 56% 100%, 64% 100%, 68% 0, 72% 100%, 80% 100%, 84% 0, 88% 100%); }
.co i { flex: 0 0 auto; height: 17%; transform: translateY(-420px); visibility: hidden; transition: transform 200ms ease-in, visibility 0s 200ms; } .co i.o { transform: none; visibility: visible; transition: transform 520ms cubic-bezier(.4, 1.45, .6, 1); }
.l1 { background: radial-gradient(ellipse at 50% 120%, transparent 46%, oklch(from var(--warn) .97 .02 h) 48% 60%, transparent 62%) 0 0 / 38px 26px, oklch(from var(--warn) .9 .08 h); } .l2 { background: oklch(from var(--warn) .76 .15 h); } .co .l2 { height: 8%; } .l3 { background: radial-gradient(circle, oklch(from var(--warn) .9 .08 h) 48%, transparent 52%) 0 0 / 25px 25px, oklch(from var(--warn) .66 .13 h); } .co .l3 { height: 28%; } .l4 { background: oklch(from var(--warn) .97 .02 h); } .l5 { background: radial-gradient(circle, var(--ok) 40%, transparent 44%) 0 0 / 20px 16px; } .co .l5 { height: 9%; }
.r { display: grid; grid-template-columns: auto 1fr; gap: 8px; } .r button { min-height: 56px; text-align: center; } .pr { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); } .pr:disabled { opacity: .5; }`,
      js(root) {
        const e = [['Verse les oignons émincés.', 'C’est dedans'], ['Ajoute le curry, remue 5 min.', 'C’est dedans'], ['Ajoute les pois chiches.', 'C’est dedans'], ['Couvre de lait de coco, 15 min.', 'C’est dedans'], ['Finis avec la coriandre.', 'C’est dedans'], ['À table, le curry est prêt.', 'Vider la casserole']];
        const l = [...root.querySelectorAll('.co i')], go = root.querySelector('.go'), pr = root.querySelector('.pr'); let n = 0;
        const paint = () => { l.forEach((x, i) => x.classList.toggle('o', i < n)); root.querySelector('h2').textContent = e[n][0]; go.textContent = e[n][1]; root.querySelector('.n').textContent = n < 5 ? `${n} sur 5 dans la casserole` : 'Tout y est'; pr.disabled = !n; };
        go.addEventListener('click', () => { n = (n + 1) % 6; paint(); }); pr.addEventListener('click', () => { n -= 1; paint(); }); n = 1; paint();
      },
    },
    {
      id: 'accordeon', name: 'Six bandes', idea: 'Toute la recette tient à l’écran. L’étape en cours est ouverte, celles qui sont faites se plient en haut.',
      html: fix(`${[['Riz', 'Rince-le, lance la cuisson.', '18 min, tout seul'], ['Oignons', 'Émince-les finement.', '2 oignons'], ['Dorer', 'Mélange avec le curry, sans arrêter de remuer.', '5 min, feu vif'], ['Verser', 'Pois chiches, puis lait de coco.', '500 g et 400 ml'], ['Mijoter', 'Baisse le feu et laisse faire.', '15 min, couvert'], ['Finir', 'Presse le citron, parsème de coriandre.', '1 citron']].map(([a, b, c], i) => `<section><button class="h"><b>${i + 1}</b><span>${a}</span><i></i></button><div><p>${b}</p><small>${c}</small><button class="ok">C’est fait</button></div></section>`).join('')}`),
      css: `${T}
section { flex: 0 1 58px; min-height: 0; overflow: hidden; border-bottom: 1px solid var(--line); transition: flex-grow 380ms cubic-bezier(.5, 0, .1, 1); } section[data-o] { flex-grow: 1; background: var(--accent); color: var(--accent-ink); }
.h { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; width: 100%; height: 58px; padding: 0 20px; font-size: 21px; font-weight: 600; outline-offset: -4px; } .h i { font-style: normal; } .f .h { background: var(--sunken); } .f .h span { text-decoration: line-through; } .f .h i::before { content: "✓"; }
section > div { height: 270px; display: flex; flex-direction: column; padding: 4px 20px 18px; opacity: 0; visibility: hidden; transition: opacity 120ms; } [data-o] > div { opacity: 1; visibility: visible; transition: opacity 220ms 160ms; } p { font-size: 29px; font-weight: 700; line-height: 1.1; letter-spacing: -.02em; } small { margin-top: 8px; font-size: 17px; } .ok { margin-top: auto; min-height: 56px; background: var(--accent-ink); color: var(--accent); border-radius: var(--r); font-weight: 600; text-align: center; font-size: 17px; }`,
      js(root) {
        const s = [...root.querySelectorAll('section')]; let n = 2;
        const paint = () => s.forEach((x, i) => { x.toggleAttribute('data-o', i === n); x.classList.toggle('f', i < n); x.querySelector('.h').setAttribute('aria-expanded', i === n); });
        s.forEach((x, i) => { x.querySelector('.h').addEventListener('click', () => { n = i; paint(); }); x.querySelector('.ok').addEventListener('click', () => { n = (i + 1) % 6; paint(); s[n].querySelector('.h').focus({ preventScroll: true }); }); }); paint();
      },
    },
    {
      id: 'deux-feux', name: 'Deux feux', idea: 'Le riz à gauche, le curry à droite. Chacun avance à son rythme, comme sur la plaque.',
      html: fix(`<div class="g">${[['Le riz', 'a', ['Rince 300 g de riz', 'Couvre d’eau, 18 min', 'Coupe le feu, couvre', 'Égrène, c’est prêt']], ['Le curry', 'b', ['Émince 2 oignons', 'Fais dorer, 5 min', 'Verse pois chiches et coco', 'Mijote 15 min', 'Citron, coriandre']]].map(([t, c, l]) => `<section class="${c}" data-l="${l.join('|')}"><h2>${t}</h2><div class="pl" aria-hidden="true"><i></i><i></i><i></i></div><p role="status"></p><ol>${l.map((x) => `<li>${x}</li>`).join('')}</ol><button>Suite</button></section>`).join('')}</div>`),
      css: `${T}
.g { flex: 1; display: grid; grid-template-columns: 1fr 1fr; min-height: 0; } section { display: flex; flex-direction: column; min-width: 0; padding: 18px 14px 14px; transition: background-color 300ms; } .b { background: var(--ink); color: var(--surface); } h2 { font-size: 18px; }
.pl { position: relative; width: 104px; height: 104px; margin: 12px 0 16px; } .pl i { position: absolute; inset: 0; border: 7px solid currentColor; border-radius: 50%; opacity: .25; } .pl i:nth-child(2) { inset: 18px; } .pl i:nth-child(3) { inset: 36px; } .pl i.o { border-color: var(--alert); opacity: 1; animation: ch 420ms var(--ease); }
section > p { min-height: 118px; font-size: 24px; font-weight: 700; line-height: 1.1; letter-spacing: -.02em; overflow-wrap: anywhere; } ol { flex: 1; font-size: 14px; } li { padding: 3px 0; } li.f { text-decoration: line-through; } li.o { display: none; }
section button { min-height: 64px; border: 2px solid currentColor; border-radius: 32px; font-weight: 600; font-size: 17px; text-align: center; } section button:active { transform: scale(.94); } .fin { background: var(--accent); color: var(--accent-ink); }
@keyframes ch { from { transform: scale(.4); opacity: 0; } }`,
      js(root) {
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        root.querySelectorAll('section').forEach((s) => {
          const l = s.dataset.l.split('|'), li = [...s.querySelectorAll('li')], p = s.querySelector('p'), b = s.querySelector('button'), an = [...s.querySelectorAll('i')].reverse(); let n = 0;
          const paint = () => { p.textContent = l[n]; li.forEach((x, i) => { x.className = i < n ? 'f' : i === n ? 'o' : ''; }); b.textContent = n === l.length - 1 ? 'Reprendre' : 'Suite'; s.classList.toggle('fin', n === l.length - 1); an.forEach((x, i) => x.classList.toggle('o', n > 0 && n < l.length - 1 && i < n)); };
          b.addEventListener('click', () => { n = (n + 1) % l.length; paint(); if (!calme) p.animate([{ transform: 'translateX(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' }); }); paint();
        });
      },
    },
    {
      id: 'verbe', name: 'Un verbe géant', idea: 'Un mot qui remplit l’écran, lisible à trois mètres. Le mot se fend en deux et laisse place au suivant.',
      html: fix(`<button class="z" aria-label="Étape suivante"><span class="v"></span><span class="q"></span></button><div class="r"></div>`),
      css: `${T}
.fix { background: var(--accent); color: var(--accent-ink); } .z { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 0 18px; outline-offset: -8px; overflow: hidden; } .v { position: relative; display: block; width: fit-content; font-weight: 800; line-height: 1.05; letter-spacing: -.05em; white-space: nowrap; } .v i { font-style: normal; display: block; } .v i + i { position: absolute; inset: 0; } .q { margin-top: 10px; font-size: 27px; font-weight: 600; line-height: 1.15; }
.r { display: grid; grid-template-columns: repeat(6, 1fr); } .r button { min-height: 60px; text-align: center; font-weight: 700; font-size: 18px; border-top: 3px solid color-mix(in srgb, currentColor 40%, transparent); outline-offset: -5px; } .r [aria-current] { background: var(--accent-ink); color: var(--accent); }`,
      js(root) {
        const e = [['Rince', '300 g de riz, puis lance la cuisson'], ['Émince', '2 oignons, finement'], ['Dore', '5 min, avec 2 cuillères de curry'], ['Verse', 'pois chiches et lait de coco'], ['Attends', '15 min, à feu doux'], ['Presse', 'un citron, et à table']];
        const v = root.querySelector('.v'), q = root.querySelector('.q'), z = root.querySelector('.z'), r = root.querySelector('.r'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let n = 1, occupe = false;
        const b = e.map((x, i) => { const k = document.createElement('button'); k.textContent = i + 1; k.setAttribute('aria-label', `Étape ${i + 1} : ${x[0]}`); k.addEventListener('click', () => va(i)); r.append(k); return k; });
        const ecrit = () => { v.innerHTML = `<i style="clip-path:inset(-10% -5% 48% -5%)">${e[n][0]}</i><i aria-hidden="true" style="clip-path:inset(51.900% -5% -20% -5%)">${e[n][0]}</i>`; v.style.fontSize = '100px'; v.style.fontSize = `${Math.min(150, 100 * (z.clientWidth - 36) / v.offsetWidth)}px`; q.textContent = e[n][1]; b.forEach((x, i) => (i === n ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'))); };
        const joue = (s) => Promise.all([...v.children].map((x, i) => x.animate([{ transform: 'none' }, { transform: `translateX(${i ? 110 : -110}%)` }], { duration: 240, direction: s ? 'reverse' : 'normal', easing: 'cubic-bezier(.7,0,.8,.4)', fill: 'both' }).finished));
        const va = async (i) => { if (occupe) return; occupe = true; if (!calme) await joue(false); n = i; ecrit(); if (!calme) await joue(true); occupe = false; };
        z.addEventListener('click', () => va((n + 1) % 6)); ecrit();
      },
    },
  ],
};

// drawing, name, minutes, category, richness (0 light, 10 rich)
const FICHES = [['curry', 'Curry de pois chiches', 35, 'Plat', 6], ['gratin', 'Gratin de courge', 55, 'Plat', 9], ['soupe', 'Soupe de lentilles', 40, 'Soupe', 4], ['omelette', 'Omelette aux herbes', 12, 'Œufs', 4.5], ['pates', 'Pâtes au citron', 18, 'Pâtes', 6.500], ['tarte', 'Tarte aux poireaux', 50, 'Tarte', 7.5], ['poisson', 'Poisson au four', 30, 'Poisson', 2.5], ['salade', 'Salade de betterave', 15, 'Salade', 1]];

const bibliotheque = {
  id: 'bibliotheque', name: 'Bibliothèque', size: 'm', trigger: 'ouvre une fiche, filtre, fais défiler',
  spec: 'Titre, pastilles, collections en couvertures, « Nouvelle collection », puis toutes les fiches : tri, liste ou grille, filtre par étiquette, tableau.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Des pastilles, des couvertures, puis le tableau de toutes les fiches.',
      html: tel(`<div class="p"><h2>Bibliothèque</h2><div class="pi">${['Toutes', 'Les miennes', 'Partagées', 'Publiques', 'Favoris'].map((t, i) => `<button aria-pressed="${!i}">${t}</button>`).join('')}</div>
<div class="cv">${[['gratin', 'Hiver', 12], ['omelette', 'Vite fait', 9], ['curry', 'Épicé', 5]].map(([d, t, n]) => `<button><span>${plat(d)}</span><b>${t}</b>${n} fiches</button>`).join('')}</div><button class="bo no">Nouvelle collection</button>
<h3>Toutes les fiches</h3><div class="ou"><div class="sg tr"><button aria-pressed="true">Récentes</button><button aria-pressed="false">A à Z</button></div><div class="sg af"><button aria-pressed="true">Liste</button><button aria-pressed="false">Grille</button></div></div>
<select aria-label="Étiquette"><option value="">Toutes les étiquettes</option>${['Plat', 'Soupe', 'Œufs', 'Pâtes', 'Tarte', 'Poisson', 'Salade'].map((c) => `<option>${c}</option>`).join('')}</select>
<div class="t"><p><span>Nom</span><span>Catégorie</span><span>Durée</span></p>${FICHES.map(([d, n, m, c], i) => `<button data-c="${c}" data-n="${n}" data-i="${i}"${i % 2 ? '' : ' data-m'}${i % 3 ? '' : ' data-f'}><i>${plat(d)}</i><b>${n}</b><span>${c}</span><span>${m} min</span></button>`).join('')}</div></div>`),
      css: `${T}
.p { padding: 18px; } h2 { font-size: 34px; letter-spacing: -.025em; } h3 { margin: 18px 0 8px; font-size: 20px; }
.pi, .cv { display: flex; gap: 8px; margin: 10px -18px; padding: 0 18px; overflow: auto hidden; scrollbar-width: none; } .pi button { flex: none; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: 22px; } [aria-pressed=true] { background: var(--ink); color: var(--surface); }
.cv button { flex: 0 0 128px; font-size: 14px; } .cv span { display: grid; place-items: center; height: 96px; margin-bottom: 6px; background: var(--sunken); border: 1px solid var(--line); } .cv svg { width: 78px; } .cv b { display: block; font-size: 16px; } .bo { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); }
.ou { display: flex; gap: 8px; } .sg { display: flex; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; } .sg button { padding: 0 10px; font-size: 14px; } select { width: 100%; min-height: 44px; margin: 8px 0; padding: 0 8px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
.t p, .t button { display: grid; grid-template-columns: 1fr 70px 56px; gap: 6px; width: 100%; align-items: center; } .t p { color: var(--muted); font-size: 13px; border-bottom: 1px solid var(--line); } .t button { min-height: 50px; border-bottom: 1px solid var(--line); } .t span:last-child { text-align: right; font-variant-numeric: tabular-nums; } .t i { display: none; } .t [hidden] { display: none; } .t button:hover { background: var(--sunken); }
.t.g { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .t.g p { display: none; } .t.g button { display: block; border: 1px solid var(--line); padding: 10px; } .t.g button[hidden] { display: none; } .t.g i { display: block; } .t.g b { display: block; margin-top: 6px; } .t.g span:first-of-type { margin-right: 8px; }`,
      js(root) {
        const t = root.querySelector('.t'), l = [...t.querySelectorAll('button')], s = root.querySelector('select'); let v = 0;
        const un = (g, f) => { const b = [...root.querySelectorAll(`${g} button`)]; b.forEach((x, i) => x.addEventListener('click', () => { b.forEach((y) => y.setAttribute('aria-pressed', y === x)); f(i); })); };
        const filtre = () => l.forEach((x) => { x.hidden = (s.value && x.dataset.c !== s.value) || (v === 1 && !('m' in x.dataset)) || ((v === 2 || v === 3) && 'm' in x.dataset) || (v === 4 && !('f' in x.dataset)); });
        un('.pi', (i) => { v = i; filtre(); }); s.addEventListener('change', filtre); un('.af', (i) => t.classList.toggle('g', i === 1)); un('.tr', (i) => t.append(...[...l].sort((a, b) => (i ? a.dataset.n.localeCompare(b.dataset.n, 'fr') : a.dataset.i - b.dataset.i))));
      },
    },
    {
      id: 'tranches', name: 'Rayonnage', idea: 'Des livres debout : plus la recette est longue, plus le dos est épais. On en tire un, sa couverture apparaît.',
      html: fix(`<h2>Bibliothèque</h2>${[[0, 1, 2, 3], [4, 5, 6, 7]].map((r) => `<div class="e">${r.map((i) => { const [d, n, m] = FICHES[i]; return `<button class="k${i % 5}" style="flex:${20 + m} 1 0;height:${170 - (i * 7) % 17}px" aria-pressed="false" data-m="${m} min" data-n="${n}"><span>${n}</span><i hidden>${plat(d)}</i></button>`; }).join('')}</div>`).join('')}<div class="c"><div></div><section><h3></h3><p role="status"></p><button class="go">Ouvrir</button></section></div>`),
      css: `${T}
h2 { padding: 14px 18px 0; font-size: 24px; letter-spacing: -.02em; } .e { flex: 1; display: flex; align-items: flex-end; gap: 3px; margin: 0 14px; padding: 0 6px; border-bottom: 10px solid var(--ink); }
.e button { display: grid; place-items: center; min-width: 44px; min-height: 0; border-radius: 3px 3px 0 0; transition: transform 380ms cubic-bezier(.3, 1.6, .5, 1); } .e span { writing-mode: vertical-rl; rotate: 180deg; font-weight: 700; font-size: 14px; white-space: nowrap; } .e button:hover { transform: translateY(-6px); } .e [aria-pressed=true] { transform: translateY(-20px) rotate(-3deg); }
.k0 { background: var(--accent); color: var(--accent-ink); } .k1 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 44%, var(--surface)); } .k2 { background: var(--ink); color: var(--surface); } .k3 { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); } .k4 { background: var(--sunken); box-shadow: inset 0 0 0 1.5px var(--ink); }
.c { display: grid; grid-template-columns: 128px 1fr; gap: 16px; align-items: center; padding: 16px 18px; } .c > div { overflow: hidden; } h3 { font-size: 22px; line-height: 1.08; } .c p { margin: 4px 0 10px; } .c .go { min-height: 44px; }`,
      js(root) {
        const b = [...root.querySelectorAll('.e button')], im = root.querySelector('.c > div'), h = root.querySelector('h3'), p = root.querySelector('.c p'), go = root.querySelector('.go'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const tire = (x, a) => { b.forEach((y) => y.setAttribute('aria-pressed', y === x)); im.innerHTML = x.querySelector('i').innerHTML; h.textContent = x.dataset.n; p.textContent = x.dataset.m; go.textContent = 'Ouvrir'; if (a && !calme) im.firstElementChild.animate([{ transform: 'translateY(-110%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.3,.4,1)' }); };
        b.forEach((x) => x.addEventListener('click', () => tire(x, true))); go.addEventListener('click', () => { go.textContent = 'Fiche ouverte ›'; }); tire(b[1]);
      },
    },
    {
      id: 'mur', name: 'Mur d’assiettes', idea: 'Que des images, bord à bord : on choisit avec les yeux. La case touchée s’agrandit sur place.',
      html: tel(`<div class="g">${[0, 5, 6, 3, 1, 7, 4, 2].map((i, k) => { const [d, n, m] = FICHES[i]; return `<button class="k${k % 4}" aria-expanded="false" aria-label="${n}"><span>${plat(d)}</span><b>${n}<small>${m} min</small></b></button>`; }).join('')}</div>`),
      css: `${T}
.g { display: grid; grid-template-columns: repeat(2, 1fr); grid-auto-rows: 154px; grid-auto-flow: dense; } .g button { position: relative; overflow: hidden; outline-offset: -5px; } .g span { position: absolute; inset: 0; display: grid; place-items: center; } .g svg { width: 132px; transition: transform 340ms cubic-bezier(.3, 1.2, .5, 1); } .g button:hover svg { transform: rotate(16deg); } .g b { position: absolute; left: 18px; bottom: 16px; font-size: 30px; line-height: 1.02; letter-spacing: -.02em; opacity: 0; max-width: 8em; } .g small { display: block; margin-top: 4px; font-size: 16px; font-weight: 500; letter-spacing: 0; }
.g [aria-expanded=true] { grid-column: 1 / -1; grid-row: span 2; } .g [aria-expanded=true] svg { width: 330px; transform: translate(84px, -92px) rotate(30deg); } .g [aria-expanded=true] b { opacity: 1; transition: opacity 200ms 200ms; }
.k0 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); } .k1 { background: color-mix(in srgb, var(--accent) 26%, var(--surface)); } .k2 { background: var(--sunken); } .k3 { background: color-mix(in srgb, var(--ink) 88%, var(--surface)); color: var(--surface); }`,
      js(root) {
        const b = [...root.querySelectorAll('.g button')], t = root.querySelector('.tel'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const ouvre = (x) => {
          const r = b.map((y) => y.getBoundingClientRect()), o = x.getAttribute('aria-expanded') !== 'true'; b.forEach((y) => y.setAttribute('aria-expanded', y === x && o)); if (o) t.scrollTop = x.offsetTop;
          if (!calme) b.forEach((y, i) => { const n = y.getBoundingClientRect(); const k = r[i].width / n.width, dy = r[i].y - n.y; y.style.zIndex = y === x ? 2 : ''; if (y === x || k !== 1) y.animate([{ transform: `translate(${r[i].x - n.x}px, ${dy}px) scale(${k})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 340, easing: 'cubic-bezier(.4,0,.1,1)' }); else if (Math.abs(r[i].x - n.x) > 2) y.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); else if (dy) y.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.4,0,.1,1)' }); });
          
        };
        b.forEach((x) => x.addEventListener('click', () => ouvre(x)));
      },
    },
    {
      id: 'repertoire', name: 'Répertoire', idea: 'Sans image, comme un carnet d’adresses. Le doigt glisse sur les lettres et la liste suit.',
      html: fix(`<div class="s" tabindex="0" aria-label="Fiches de A à Z">${[['B', ['Beignets de maïs', 'Bouillon de nouilles']], ['C', ['Chili aux haricots', 'Crêpes salées', 'Curry de pois chiches']], ['G', ['Gnocchis poêlés', 'Gratin de courge']], ['O', ['Omelette aux herbes']], ['P', ['Pâtes au citron', 'Poisson au four', 'Porridge aux pommes']], ['R', ['Riz sauté aux œufs', 'Risotto au céleri']], ['S', ['Salade de betterave', 'Soupe de lentilles']], ['T', ['Tarte aux poireaux', 'Tian de légumes']]].map(([l, n]) => `<section data-l="${l}"><h2>${l}</h2><div>${n.map((x) => `<button>${x}</button>`).join('')}</div></section>`).join('')}</div><div class="i">${[...'BCGOPRST'].map((l) => `<button aria-label="Lettre ${l}">${l}</button>`).join('')}</div>`),
      css: `${T}
.fix { flex-direction: row; } .s { position: relative; flex: 1; overflow: auto; padding: 0 0 300px 18px; scrollbar-width: none; } section { display: grid; grid-template-columns: 64px 1fr; border-bottom: 1px solid var(--line); padding: 10px 0; } h2 { position: sticky; top: 6px; align-self: start; font-size: 74px; line-height: .9; letter-spacing: -.05em; transition: color 160ms; } .s section button { display: block; width: 100%; min-height: 46px; padding-right: 10px; font-size: 17px; font-weight: 600; } .s section button:hover, .s [aria-current] { text-decoration: underline 3px; text-underline-offset: 5px; }
.i { display: flex; flex-direction: column; width: 48px; border-left: 1px solid var(--line); touch-action: none; user-select: none; } .i button { flex: 1; text-align: center; font-weight: 600; transition: font-size 160ms cubic-bezier(.3, 1.8, .5, 1), background-color 120ms; outline-offset: -4px; } .i [aria-current] { background: var(--ink); color: var(--surface); font-size: 26px; }`,
      js(root) {
        const s = root.querySelector('.s'), se = [...root.querySelectorAll('section')], i = root.querySelector('.i'), b = [...i.children]; let bas = false;
        const paint = () => { const n = se.findLastIndex((x) => x.offsetTop <= s.scrollTop + 4); b.forEach((x, k) => (k === n ? x.setAttribute('aria-current', true) : x.removeAttribute('aria-current'))); };
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let la = -1;
        // A letter touched is reached by scrolling; a finger that slides is followed at once.
        const va = (k, doux) => { la = k; s.scrollTo({ top: se[k].offsetTop, behavior: doux && !calme ? 'smooth' : 'instant' }); }; const suit = (e, doux) => { const r = i.getBoundingClientRect(), k = Math.min(7, Math.max(0, Math.floor((e.clientY - r.top) / r.height * 8))); if (doux || k !== la) va(k, doux); };
        s.addEventListener('scroll', paint); b.forEach((x, k) => x.addEventListener('click', () => va(k, true)));
        i.addEventListener('pointerdown', (e) => { bas = true; suit(e, true); }); i.addEventListener('pointermove', (e) => { if (bas) suit(e); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => i.addEventListener(t, () => { bas = false; }));
        s.addEventListener('click', (e) => { const x = e.target.closest('section button'); if (x) { s.querySelectorAll('[aria-current]').forEach((y) => y.removeAttribute('aria-current')); x.setAttribute('aria-current', true); } }); paint();
      },
    },
    {
      id: 'carte', name: 'Carte des plats', idea: 'Rapide à gauche, long à droite, léger en bas, riche en haut. On règle son temps, le trop long s’efface.',
      html: fix(`<h2><output>8</output> plats en <b>60</b> min max</h2><div class="m"><i></i><span class="h1">riche</span><span class="h2">léger</span>${FICHES.map(([d, n, m, , r]) => `<button aria-pressed="false" aria-label="${n}, ${m} min" data-n="${n}" data-m="${m}" style="left:${m / 60 * 88}%;bottom:${4 + r * 8.4}%">${plat(d)}</button>`).join('')}</div><input type="range" min="10" max="60" step="5" value="60" aria-label="Temps maximum"><div class="b"><p role="status">Touche un plat.</p><button class="go" disabled>Ouvrir</button></div>`),
      css: `${T}
h2 { padding: 16px 18px 10px; font-size: 21px; } output { font-size: 46px; line-height: .9; } .m { position: relative; flex: 1; margin: 0 18px; border: 1.5px solid var(--ink); background: linear-gradient(var(--line), var(--line)) center / 1px 100% no-repeat, linear-gradient(var(--line), var(--line)) center / 100% 1px no-repeat; overflow: hidden; } .m i { position: absolute; inset: 0 auto 0 0; width: 100%; background: color-mix(in srgb, var(--accent) 17%, transparent); transform-origin: 0 0; transform: scaleX(var(--p, 1)); } .m span { position: absolute; left: 8px; font-size: 14px; font-weight: 600; } .h1 { top: 6px; } .h2 { bottom: 6px; }
.m button { position: absolute; width: 60px; min-height: 0; height: 60px; margin-left: -24px; border-radius: 50%; transition: transform 320ms cubic-bezier(.3, 1.6, .5, 1), opacity 200ms; } .m button:disabled { transform: scale(.28); opacity: .45; } .m [aria-pressed=true] { transform: scale(1.4); z-index: 2; }
input { height: 44px; margin: 0 6px; appearance: none; background: linear-gradient(var(--ink), var(--ink)) no-repeat center / calc(100% - 28px) 3px; } input::-webkit-slider-thumb { appearance: none; width: 28px; height: 28px; border-radius: 50%; background: var(--ink); } input::-moz-range-thumb { width: 28px; height: 28px; border: 0; border-radius: 50%; background: var(--ink); }
.b { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 4px 18px 18px; font-weight: 600; font-size: 17px; } .go:disabled { opacity: .55; }`,
      js(root) {
        const i = root.querySelector('input'), b = [...root.querySelectorAll('.m button')], p = root.querySelector('.b p'), go = root.querySelector('.go');
        const choisit = (x) => { b.forEach((y) => y.setAttribute('aria-pressed', y === x)); p.textContent = x ? `${x.dataset.n}, ${x.dataset.m} min` : 'Touche un plat.'; go.disabled = !x; go.textContent = 'Ouvrir'; };
        i.addEventListener('input', () => { b.forEach((x) => { x.disabled = +x.dataset.m > +i.value; if (x.disabled && x.getAttribute('aria-pressed') === 'true') choisit(null); }); root.querySelector('output').value = b.filter((x) => !x.disabled).length; root.querySelector('h2 b').textContent = i.value; root.querySelector('.m i').style.setProperty('--p', i.value / 60); });
        b.forEach((x) => x.addEventListener('click', () => choisit(x))); go.addEventListener('click', () => { go.textContent = 'Fiche ouverte ›'; });
      },
    },
    {
      id: 'memoire', name: 'Depuis quand ?', idea: 'Classées par dernière fois : plus c’est ancien, plus c’est gros. Les plats oubliés reviennent d’eux-mêmes.',
      html: tel(`<h2>Ça fait longtemps</h2><ul>${[['11 mois', 'gratin', 'Gratin de courge', 62], ['7 mois', 'salade', 'Salade de betterave', 52], ['3 mois', 'poisson', 'Poisson au four', 42], ['5 semaines', 'pates', 'Pâtes au citron', 31], ['12 jours', 'tarte', 'Tarte aux poireaux', 25], ['2 jours', 'soupe', 'Soupe de lentilles', 19]].map(([q, d, n, s]) => `<li style="--s:${s}px"><b>${q}</b><div><span>${plat(d)}</span>${n}</div><button aria-pressed="false">Refaire</button></li>`).join('')}</ul>`),
      css: `${T}
h2 { padding: 16px 18px 4px; font-size: 18px; } li { position: relative; display: grid; grid-template-columns: 1fr auto; align-items: center; padding: 8px 18px 10px; border-top: 1px solid var(--line); overflow: hidden; } li b { grid-column: 1 / -1; font-size: var(--s); line-height: 1; letter-spacing: -.045em; } li div { display: flex; align-items: center; gap: 8px; font-size: 16px; } li span { width: calc(var(--s) * .5 + 16px); }
li button { padding: 0 14px; border: 1.5px solid var(--ink); border-radius: 22px; font-weight: 600; } li button:active { transform: scale(.94); } li > * { position: relative; } li::before { content: ""; position: absolute; inset: 0; background: var(--accent); visibility: hidden; } ul { position: relative; } .av { position: absolute; z-index: 1; left: 0; right: 0; background: var(--surface); pointer-events: none; } li:has([aria-pressed=true]) { color: var(--accent-ink); } li:has([aria-pressed=true])::before { visibility: visible; } li [aria-pressed=true] { border-color: currentColor; } li b { transition: letter-spacing 300ms; }`,
      js(root) {
        const j = ['jeudi', 'samedi', 'lundi', 'mercredi', 'vendredi', 'dimanche'], pris = new Map();
        // The line as it was is wiped away over the new one: both stay readable all along.
        const balaie = (l) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const g = l.cloneNode(true); g.classList.add('av'); g.inert = true; g.setAttribute('aria-hidden', true); g.style.top = `${l.offsetTop}px`; g.style.height = `${l.offsetHeight}px`; l.parentElement.append(g); g.animate([{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 340, easing: 'cubic-bezier(.6,0,.2,1)' }).onfinish = () => g.remove(); };
        root.querySelectorAll('li').forEach((l) => { const b = l.querySelector('button'), t = l.querySelector('b'), q = t.textContent; b.addEventListener('click', () => { balaie(l); const o = !pris.has(l); if (o) pris.set(l, j.find((x) => ![...pris.values()].includes(x))); else pris.delete(l); b.setAttribute('aria-pressed', o); t.textContent = o ? pris.get(l) : q; b.textContent = o ? 'Annuler' : 'Refaire'; }); });
      },
    },
    {
      id: 'chemises', name: 'Chemises empilées', idea: 'Les collections se chevauchent comme des dossiers. On en touche une, elle monte et montre ses fiches.',
      html: fix(`<h2>Bibliothèque</h2><div class="z">${[['Hiver', 12, [1, 2, 5]], ['Vite fait', 9, [3, 7, 4]], ['Pour les amis', 6, [0, 6, 1]], ['Sans four', 14, [0, 2, 3]], ['À essayer', 4, [6, 5, 7]]].map(([t, n, l], i) => `<section class="k${i}"><button class="h" aria-expanded="false"><b>${t}</b>${n} fiches</button><ul>${l.map((k) => `<li><span>${plat(FICHES[k][0])}</span><div>${FICHES[k][1]}<small>${FICHES[k][2]} min</small></div></li>`).join('')}</ul></section>`).join('')}</div>`),
      css: `${T}
h2 { padding: 16px 18px; font-size: 24px; letter-spacing: -.02em; } .z { position: relative; flex: 1; } section { position: absolute; left: 10px; right: 10px; top: 0; height: 420px; transform: translateY(var(--y, 0)); border-radius: 0 14px 0 0; transition: transform 460ms cubic-bezier(.25, 1.2, .4, 1); } section::before { content: ""; position: absolute; left: 0; top: -14px; width: 118px; height: 15px; border-radius: 9px 9px 0 0; background: inherit; }
.h { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 56px; padding: 0 16px; outline-offset: -4px; } .h b { font-size: 25px; letter-spacing: -.02em; } li { display: flex; align-items: center; gap: 14px; margin: 0 16px; padding: 5px 0; border-top: 1px solid color-mix(in srgb, currentColor 40%, transparent); font-weight: 600; } li span { width: 52px; } small { display: block; font-weight: 400; font-size: 14px; }
.k0 { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); } .k1 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 42%, var(--surface)); } .k2 { background: var(--ink); color: var(--surface); } .k3 { background: var(--accent); color: var(--accent-ink); } .k4 { background: var(--line); }`,
      js(root) {
        const s = [...root.querySelectorAll('section')]; let n = -1;
        const paint = () => { let bas = 0; s.forEach((x, i) => { const y = n < 0 ? 16 + i * 98 : i === n ? 16 : 280 + bas++ * 72; x.style.setProperty('--y', `${y}px`); x.querySelector('.h').setAttribute('aria-expanded', i === n); x.querySelector('ul').inert = n >= 0 && i !== n; }); };
        s.forEach((x, i) => x.querySelector('.h').addEventListener('click', () => { n = n === i ? -1 : i; paint(); })); paint();
      },
    },
    {
      id: 'molettes', name: 'Trois molettes', idea: 'Du temps, une envie, une base : on tourne trois roues et le plat qui colle s’affiche. Rien à taper.',
      html: fix(`<div class="r"><div class="im"></div><h2 role="status"></h2><p></p></div><div class="m">${[['Temps', ['libre', '20 min', '40 min', '1 heure']], ['Envie', ['tout', 'léger', 'riche']], ['Base', ['tout', 'légumes', 'œufs', 'poisson', 'féculents']]].map(([t, l]) => `<div class="c" tabindex="0" role="listbox" aria-label="${t}">${l.map((x) => `<button role="option" tabindex="-1">${x}</button>`).join('')}</div>`).join('')}</div><button class="go">Ouvrir la fiche</button><div hidden class="st">${[[0, 'légumes'], [1, 'légumes'], [2, 'légumes'], [3, 'œufs'], [4, 'féculents'], [5, 'légumes'], [6, 'poisson'], [7, 'légumes']].map(([i, b]) => `<div data-n="${FICHES[i][1]}" data-m="${FICHES[i][2]}" data-r="${FICHES[i][4]}" data-b="${b}">${plat(FICHES[i][0])}</div>`).join('')}</div>`),
      css: `${T}
.r { flex: 1; display: grid; justify-items: center; align-content: center; text-align: center; padding: 10px 18px; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 32%, var(--surface)); } .im { width: 216px; min-height: 60px; } h2 { margin-top: 10px; font-size: 27px; line-height: 1.05; letter-spacing: -.02em; } .m { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); height: 196px; background: var(--ink); color: var(--surface); } .m::before { content: ""; position: absolute; inset: 72px 8px; border: 2px solid var(--surface); border-radius: 10px; pointer-events: none; }
.c { overflow: hidden auto; padding: 72px 0; scroll-snap-type: y mandatory; scrollbar-width: none; outline-offset: -4px; } .c button { display: block; width: 100%; height: 52px; scroll-snap-align: center; text-align: center; font-size: 16px; opacity: .72; transition: transform 160ms, opacity 160ms; } .c [aria-selected=true] { font-weight: 700; opacity: 1; transform: scale(1.1); } .fix > .go { border-radius: 0; min-height: 60px; } .go:disabled { opacity: .55; }`,
      js(root) {
        const c = [...root.querySelectorAll('.c')], d = [...root.querySelectorAll('.st > div')], im = root.querySelector('.im'), h = root.querySelector('h2'), p = root.querySelector('.r p'), go = root.querySelector('.go'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let vu = null;
        const paint = () => {
          const [t, e, b] = c.map((x) => { const n = Math.round(x.scrollTop / 52); [...x.children].forEach((y, i) => y.setAttribute('aria-selected', i === n)); return n; }), base = c[2].children[b].textContent;
          const l = d.filter((x) => +x.dataset.m <= [99, 20, 40, 60][t] && (!e || (e === 1 ? +x.dataset.r < 5 : +x.dataset.r >= 5)) && (!b || x.dataset.b === base)), x = l[0];
          p.textContent = x ? `${x.dataset.m} min${l.length > 1 ? `, et ${l.length - 1} autre${l.length > 2 ? 's' : ''}` : ''}` : 'Tourne une roue pour élargir.'; go.disabled = !x; if (x === vu) return; vu = x; go.textContent = 'Ouvrir la fiche'; h.textContent = x ? x.dataset.n : 'Rien ne colle'; im.innerHTML = x ? x.innerHTML : '';
          if (x && !calme) im.animate([{ transform: 'translateY(50px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.5,.4,1)' });
        };
        c.forEach((x) => { x.addEventListener('scroll', paint); [...x.children].forEach((y, i) => y.addEventListener('click', () => x.scrollTo({ top: i * 52, behavior: calme ? 'auto' : 'smooth' }))); }); go.addEventListener('click', () => { go.textContent = 'Fiche ouverte ›'; }); paint();
      },
    },
  ],
};

// index in FICHES, price for four in euros, words that find it
const TROUVE = [[0, 8, 'curry pois chiches coco riz épicé hiver plat'], [1, 9, 'gratin courge comté crème hiver plat four'], [2, 5, 'soupe lentilles hiver soir léger'], [3, 4, 'omelette œufs oeufs herbes rapide'], [4, 6, 'pâtes pates citron parmesan rapide'], [5, 7, 'tarte poireaux poireau hiver four plat'], [6, 14, 'poisson four citron léger'], [7, 6, 'salade betterave fromage léger rapide hiver']];

const chercher = {
  id: 'chercher', name: 'Chercher', size: 'm', trigger: 'tape « hiver » ou « citron », ou touche les choix',
  spec: 'Grand champ, « Avec une photo », « Mon inventaire », case de restriction, pastilles, recherches récentes, ordre, résultats groupés, « Voir plus », état sans résultat.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un grand champ, des filtres, puis les résultats rangés par type.',
      html: tel(`<div class="p"><input class="q" type="search" placeholder="Plat, ingrédient, envie" aria-label="Chercher"><div class="r"><button class="bo">Avec une photo</button><button class="bo">Mon inventaire</button></div><label><input type="checkbox">Seulement 20 min ou moins</label>
<div class="pi">${['Hiver', 'Léger', 'Four', 'Rapide'].map((t) => `<button aria-pressed="false">${t}</button>`).join('')}</div>
<div class="re"><h3>Recherches récentes</h3>${['citron', 'poireau'].map((t) => `<button class="li">${t}</button>`).join('')}</div>
<div class="rs"><div class="sg"><button aria-pressed="true">Pertinence</button><button aria-pressed="false">Prix</button></div><h3>Fiches</h3><div class="f">${TROUVE.map(([i, p, t], k) => `<button data-t="${FICHES[i][1].toLowerCase()} ${t}" data-m="${FICHES[i][2]}" data-p="${p}" data-k="${k}"><span>${plat(FICHES[i][0])}</span><b>${FICHES[i][1]}<small>${FICHES[i][2]} min, ${p} €</small></b></button>`).join('')}</div><button class="bo vp">Voir plus</button><div class="au"><h3>Collections</h3><button class="li">Hiver</button><h3>Étiquettes</h3><button class="li">de saison</button></div></div><p class="v" role="status" hidden>Aucun résultat. Essaie un seul mot, ou enlève un filtre.</p></div>`),
      css: `${T}
.p { padding: 18px; } .q { width: 100%; min-height: 56px; padding: 0 14px; border: 2px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 18px; } .r { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; } .bo { padding: 0 10px; border: 1.5px solid var(--ink); border-radius: var(--r); text-align: center; } .vp { width: 100%; margin-top: 8px; }
label { display: flex; align-items: center; gap: 10px; min-height: 48px; } label input { width: 20px; height: 20px; accent-color: var(--accent); } .pi { display: flex; gap: 6px; } .pi button { padding: 0 13px; border: 1.5px solid var(--ink); border-radius: 22px; } [aria-pressed=true] { background: var(--ink); color: var(--surface); }
h3 { margin: 16px 0 4px; font-size: 17px; } .li { min-width: 44px; margin-right: 12px; text-decoration: underline 2px; text-underline-offset: 4px; } .sg { display: grid; grid-template-columns: 1fr 1fr; margin-top: 16px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; } .sg button { text-align: center; }
.f button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 6px 0; border-bottom: 1px solid var(--line); } .f span { width: 48px; } .f small { display: block; font-size: 14px; font-weight: 400; color: var(--muted); } .p [hidden] { display: none; } .v { margin-top: 20px; font-size: 17px; }`,
      js(root) {
        const q = root.querySelector('.q'), c = root.querySelector('label input'), f = root.querySelector('.f'), l = [...f.children], pi = [...root.querySelectorAll('.pi button')], sg = [...root.querySelectorAll('.sg button')], vp = root.querySelector('.vp'); let tout = false;
        const net = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const paint = () => { const m = [q.value, ...pi.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.textContent)].join(' ').trim().split(/\s+/).map(net), prix = sg[1].getAttribute('aria-pressed') === 'true'; l.sort((a, b) => (prix ? a.dataset.p - b.dataset.p : a.dataset.k - b.dataset.k)); f.append(...l); const ok = l.filter((x) => m.every((w) => net(x.dataset.t).includes(w)) && (!c.checked || +x.dataset.m <= 20)); l.forEach((x) => { x.hidden = !ok.includes(x) || (!tout && ok.indexOf(x) > 2); }); vp.hidden = tout || ok.length < 4; root.querySelector('.rs').hidden = !ok.length; root.querySelector('.v').hidden = ok.length > 0; root.querySelector('.re').hidden = !!q.value; };
        q.addEventListener('input', () => { tout = false; paint(); }); c.addEventListener('change', paint); vp.addEventListener('click', () => { tout = true; paint(); }); root.querySelectorAll('.re .li').forEach((x) => x.addEventListener('click', () => { q.value = x.textContent; paint(); q.focus({ preventScroll: true }); }));
        pi.forEach((x) => x.addEventListener('click', () => { x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); paint(); })); sg.forEach((x) => x.addEventListener('click', () => { sg.forEach((y) => y.setAttribute('aria-pressed', y === x)); paint(); })); paint();
      },
    },
    {
      id: 'pouce', name: 'Tout en bas', idea: 'Le champ est sous le pouce et les résultats montent depuis lui : le meilleur est le plus proche.',
      html: fix(`<div class="l">${TROUVE.map(([i, , t]) => `<button data-t="${FICHES[i][1].toLowerCase()} ${t}"><b>${FICHES[i][1]}</b>${FICHES[i][2]} min</button>`).join('')}<p role="status" hidden>Rien avec ce mot.</p></div><div class="c"><div>${['hiver', 'citron', 'léger', 'rapide'].map((t) => `<button>${t}</button>`).join('')}</div><input type="search" placeholder="Une envie ?" aria-label="Chercher"></div>`),
      css: `${T}
.l { flex: 1; display: flex; flex-direction: column-reverse; padding: 0 18px 10px; overflow: hidden; } .l button { flex: none; display: flex; justify-content: space-between; align-items: center; min-height: 50px; font-size: 16px; border-bottom: 1px solid var(--line); } .l .p1 { min-height: 104px; font-size: 18px; border: 0; } .l .p1 b { font-size: 36px; line-height: 1; letter-spacing: -.03em; max-width: 6.2em; } .l [hidden] { display: none; } .l p { font-size: 28px; font-weight: 700; padding: 20px 0; }
.c { padding: 10px 14px 16px; background: var(--ink); color: var(--surface); } .c div { display: flex; gap: 14px; } .c button { min-width: 44px; font-weight: 600; text-decoration: underline 2px; text-underline-offset: 5px; } .c input { width: 100%; min-height: 60px; margin-top: 4px; padding: 0 18px; border: 0; border-radius: 30px; background: var(--surface); color: var(--ink); font-size: 20px; }`,
      js(root) {
        const q = root.querySelector('input'), l = [...root.querySelectorAll('.l button')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let vu = '';
        const net = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const paint = () => { const ok = l.filter((x) => net(x.dataset.t).includes(net(q.value.trim()))); l.forEach((x) => { x.hidden = !ok.includes(x); x.classList.toggle('p1', x === ok[0]); }); root.querySelector('.l p').hidden = ok.length > 0; const k = ok.map((x) => l.indexOf(x)).join(); if (k !== vu && !calme) ok.forEach((x, i) => x.animate([{ transform: 'translateY(46px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 35, fill: 'backwards', easing: 'cubic-bezier(.2,1.2,.4,1)' })); vu = k; };
        q.addEventListener('input', paint); root.querySelectorAll('.c button').forEach((b) => b.addEventListener('click', () => { q.value = q.value === b.textContent ? '' : b.textContent; paint(); })); paint();
      },
    },
    {
      id: 'frigo', name: 'Ce que j’ai', idea: 'On touche ce qu’il y a dans le frigo, sans rien taper. Les plats se classent selon ce qui manque.',
      html: fix(`<div class="g">${[['oeufs', 'œufs'], ['creme', 'crème'], ['comte', 'comté'], ['citron', 'citron'], ['courge', 'courge'], ['poireau', 'poireau'], ['oignon', 'oignon'], ['coriandre', 'herbes'], ['pois', 'pois chiches'], ['coco', 'coco'], ['riz', 'riz'], ['epice', 'curry']].map(([d, t]) => `<button aria-pressed="false" data-i="${d}"><span>${prod(d)}</span>${t}</button>`).join('')}</div><div class="b"><p role="status">Touche ce que tu as.</p><ul>${[['Curry de pois chiches', 'pois coco riz epice oignon citron'], ['Gratin de courge', 'courge creme comte oignon'], ['Omelette aux herbes', 'oeufs coriandre'], ['Tarte aux poireaux', 'poireau oeufs creme'], ['Riz sauté', 'riz oeufs oignon']].map(([n, l]) => `<li data-l="${l}"><b>${n}</b><span></span></li>`).join('')}</ul></div>`),
      css: `${T}
.g { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); background: color-mix(in srgb, var(--accent) 14%, var(--sunken)); } .g button { position: relative; display: grid; align-content: center; justify-items: center; font-size: 13px; line-height: 1.1; text-align: center; border-bottom: 5px solid color-mix(in srgb, var(--ink) 30%, transparent); outline-offset: -4px; transition: background-color 160ms; } .g span { width: 50px; margin-bottom: 4px; transition: transform 260ms cubic-bezier(.3, 1.8, .5, 1); } .g [aria-pressed=true] { background: var(--accent); color: var(--accent-ink); font-weight: 600; } .g [aria-pressed=true] span { transform: translateY(-4px) scale(1.18); }
.b { height: 218px; padding: 14px 18px; border-top: 3px solid var(--ink); background: var(--surface); overflow: hidden; } .b p { font-weight: 700; font-size: 19px; margin-bottom: 4px; } li { display: flex; justify-content: space-between; padding: 9px 0; border-top: 1px solid var(--line); background: var(--surface); } li.ok span { padding: 0 8px; background: var(--ink); color: var(--surface); border-radius: 4px; }`,
      js(root) {
        const b = [...root.querySelectorAll('.g button')], ul = root.querySelector('ul'), l = [...ul.children], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const paint = () => {
          const a = b.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.dataset.i), y = new Map(l.map((x) => [x, x.getBoundingClientRect().top]));
          const s = l.map((x) => { const t = x.dataset.l.split(' '), m = t.filter((k) => !a.includes(k)).length; x.classList.toggle('ok', !m); x.querySelector('span').textContent = m ? `manque ${m}` : 'tout y est'; return [x, m, t.length - m]; }).sort((p, q) => (a.length ? p[1] - q[1] || q[2] - p[2] : 0));
          ul.append(...s.map((x) => x[0])); const n = s.filter((x) => !x[1]).length; root.querySelector('.b p').textContent = !a.length ? 'Touche ce que tu as.' : n ? `${n} plat${n > 1 ? 's' : ''} sans rien acheter` : `Le plus proche : ${s[0][0].querySelector('b').textContent.toLowerCase()}`;
          if (!calme) l.forEach((x) => { const d = y.get(x) - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.2,.4,1)' }); });
        };
        b.forEach((x) => x.addEventListener('click', () => { x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); paint(); })); paint();
      },
    },
    {
      id: 'entonnoir', name: 'Trois questions', idea: 'Trois réponses et il reste trois plats. On voit les autres s’éteindre, point par point.',
      html: fix(`<h2><output>48</output> plats</h2><div class="pt" aria-hidden="true">${'<i></i>'.repeat(48)}</div><div class="q"><p role="status"></p><div></div><ul hidden>${[4, 3, 7].map((i) => `<li><span>${plat(FICHES[i][0])}</span>${FICHES[i][1]}</li>`).join('')}</ul></div><button class="re">Revenir</button>`),
      css: `${T}
.fix { padding: 14px 20px 8px; } h2 { font-size: 22px; } output { display: inline-block; font-size: 84px; line-height: .95; letter-spacing: -.05em; min-width: 1.1em; font-variant-numeric: tabular-nums; } .pt { display: grid; grid-template-columns: repeat(12, 1fr); gap: 7px; margin: 10px 0 20px; } .pt i { aspect-ratio: 1; border-radius: 50%; background: var(--accent); transition: transform 260ms cubic-bezier(.6, 0, .9, .4) var(--t, 0ms), background-color 260ms var(--t, 0ms); } .pt .x { transform: scale(.25); background: var(--muted); }
.q { flex: 1; } .q p { font-size: 27px; font-weight: 700; line-height: 1.08; letter-spacing: -.02em; } .q div { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; } .q div button { min-height: 110px; padding: 12px; border: 2px solid var(--ink); border-radius: 12px; font-size: 21px; font-weight: 700; line-height: 1.1; display: flex; align-items: flex-end; transition: background-color 120ms, color 120ms; } .q div button:hover { background: var(--ink); color: var(--surface); } .q div button:active { transform: scale(.96); }
li { display: flex; align-items: center; gap: 12px; padding: 5px 0; font-size: 18px; font-weight: 600; } li span { width: 54px; } ul[hidden] { display: none; } .re { align-self: center; font-weight: 600; } .re:disabled { opacity: .4; }`,
      js(root) {
        const q = [['Tu as combien de\u00a0temps\u00a0?', ['20 minutes', 'Une heure'], [21, 27]], ['Chaud ou froid\u00a0?', ['Bien chaud', 'Plutôt frais'], [9, 8]], ['On fait les courses\u00a0?', ['Non, avec ce qu’on a', 'Oui, vite fait'], [3, 3]]], pts = [...root.querySelectorAll(".pt i")], out = root.querySelector('output'), p = root.querySelector('p'), z = root.querySelector('.q div'), ul = root.querySelector('ul'), re = root.querySelector('.re');
        const ordre = pts.map((_, i) => (i * 29 + 7) % 48), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let pile = [48], r;
        const paint = () => {
          const n = pile.at(-1), k = pile.length - 1, de = +out.value, t0 = performance.now(); ordre.forEach((i, o) => { pts[i].style.setProperty('--t', `${Math.max(0, 47 - o) * 9}ms`); pts[i].classList.toggle('x', o >= n); });
          cancelAnimationFrame(r); const pas = (t) => { const x = calme ? 1 : Math.min(1, Math.max(0, t - t0) / 420); out.value = Math.round(de + (n - de) * x); if (x < 1) r = requestAnimationFrame(pas); }; pas(t0);
          re.disabled = !k; ul.hidden = k < 3; z.style.display = k < 3 ? '' : 'none'; p.textContent = k < 3 ? q[k][0] : 'Il reste ceux-là :'; z.textContent = ''; if (k < 3) q[k][1].forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.addEventListener('click', () => { pile.push(q[k][2][i]); paint(); (z.firstElementChild || re).focus({ preventScroll: true }); }); z.append(b); });
        };
        re.addEventListener('click', () => { pile.pop(); paint(); }); paint(); return () => cancelAnimationFrame(r);
      },
    },
    {
      id: 'premier', name: 'Le bon d’abord', idea: 'Un seul résultat, en grand, dès la première lettre. Les autres attendent en vignettes dessous.',
      html: fix(`<div class="h"><input type="search" placeholder="Chercher" aria-label="Chercher"></div><div class="z"><div class="im"></div><h2 role="status"></h2><p></p></div><div class="v">${TROUVE.map(([i, p, t]) => `<button data-t="${FICHES[i][1].toLowerCase()} ${t}" data-n="${FICHES[i][1]}" data-p="${FICHES[i][2]} min, ${p} € pour 4" aria-label="${FICHES[i][1]}">${plat(FICHES[i][0])}</button>`).join('')}</div>`),
      css: `${T}
.fix { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 30%, var(--surface)); } .h { padding: 12px 18px 0; } input { width: 100%; min-height: 52px; padding: 0; border: 0; border-bottom: 3px solid var(--ink); background: none; font-size: 24px; font-weight: 600; } .z { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-end; padding: 0 18px 14px; } .im { width: 292px; margin: auto -56px auto auto; } h2 { font-size: 34px; line-height: 1; letter-spacing: -.03em; } .z p { margin-top: 6px; font-size: 16px; }
.v { display: flex; gap: 4px; min-height: 92px; padding: 10px 14px; background: var(--ink); overflow: auto hidden; scrollbar-width: none; } .v button { flex: 0 0 68px; padding: 4px; border-radius: 10px; transition: background-color 140ms; } .v [aria-current] { background: var(--accent); } .v [hidden] { display: none; }`,
      js(root) {
        const q = root.querySelector('input'), l = [...root.querySelectorAll('.v button')], im = root.querySelector('.im'), h = root.querySelector('h2'), p = root.querySelector('.z p'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let vu;
        const net = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const montre = (x) => { l.forEach((y) => (y === x ? y.setAttribute('aria-current', true) : y.removeAttribute('aria-current'))); if (x === vu) return; vu = x; h.textContent = x ? x.dataset.n : 'Rien pour ce mot'; p.textContent = x ? x.dataset.p : 'Essaie « hiver » ou « citron ».'; im.innerHTML = x ? x.innerHTML : ''; if (x && !calme) { const a = x.getBoundingClientRect(), b = im.getBoundingClientRect(); im.animate([{ transformOrigin: '0 0', transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,1.15,.3,1)' }); } };
        const paint = () => { const ok = l.filter((x) => net(x.dataset.t).includes(net(q.value.trim()))); l.forEach((x) => { x.hidden = !ok.includes(x); }); montre(ok[0]); };
        q.addEventListener('input', paint); l.forEach((x) => x.addEventListener('click', () => montre(x))); paint();
      },
    },
    {
      id: 'comparer', name: 'Côte à côte', idea: 'Trois plats en colonnes. On touche un critère et le meilleur passe devant : on choisit en comparant.',
      html: fix(`<h2>3 plats d’hiver</h2><div class="g"><div class="t"><i></i>${['Temps', 'Prix', 'À acheter', 'Vaisselle'].map((t, i) => `<button data-k="${i}" aria-pressed="false">${t}</button>`).join('')}</div>${[[0, 35, 8, 3, 1], [5, 50, 7, 1, 3], [2, 40, 5, 2, 2]].map(([i, ...v]) => `<div class="c" data-v="${v}"><div class="im">${plat(FICHES[i][0])}</div>${v.map((x, k) => `<span>${x}<small>${[' min', ' €', ' articles', ' pièces'][k].replace(/s$/, x > 1 ? 's' : '')}</small></span>`).join('')}<button aria-label="Choisir : ${FICHES[i][1]}">Choisir</button></div>`).join('')}</div><p role="status">Touche un critère à gauche.</p>`),
      css: `${T}
h2 { padding: 16px 14px 8px; font-size: 26px; letter-spacing: -.02em; } .g { flex: 1; display: grid; grid-template-columns: 76px repeat(3, 1fr); } .t, .c { display: grid; grid-template-rows: 96px repeat(4, 1fr) 56px; min-width: 0; } .t button { padding: 0 0 0 14px; font-size: 14px; font-weight: 600; border-top: 1px solid var(--line); outline-offset: -4px; } .t [aria-pressed=true] { background: var(--ink); color: var(--surface); } .im { padding: 6px; align-self: center; }
.c { border-left: 1px solid var(--line); background: var(--surface); } .c span { display: grid; align-content: center; justify-items: center; font-size: 27px; font-weight: 700; line-height: 1; border-top: 1px solid var(--line); font-variant-numeric: tabular-nums; } .c small { font-size: 13px; font-weight: 400; margin-top: 3px; } .c .m { background: color-mix(in srgb, var(--accent) 30%, transparent); } .c button { font-size: 14px; font-weight: 600; text-align: center; border-top: 2px solid var(--ink); outline-offset: -4px; } .c.o button { background: var(--accent); color: var(--accent-ink); } .fix > p { padding: 12px 14px; border-top: 1px solid var(--line); font-weight: 600; }`,
      js(root) {
        const g = root.querySelector('.g'), t = [...root.querySelectorAll('.t button')], c = [...root.querySelectorAll('.c')], p = root.querySelector('.fix > p'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const nom = (x) => x.querySelector('button').getAttribute('aria-label').slice(10), v = (x, k) => +x.dataset.v.split(',')[k];
        t.forEach((b, k) => b.addEventListener('click', () => { const r = new Map(c.map((x) => [x, x.getBoundingClientRect().x])); t.forEach((x) => x.setAttribute('aria-pressed', x === b)); g.append(...[...c].sort((x, y) => v(x, k) - v(y, k))); c.forEach((x) => { x.querySelectorAll('span').forEach((s, i) => s.classList.toggle('m', i === k && x === g.children[1])); const d = r.get(x) - x.getBoundingClientRect().x; if (d && !calme) { x.style.zIndex = d > 0 ? 2 : 1; x.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.6,0,.1,1)' }); } }); p.textContent = `En tête : ${nom(g.children[1])}.`; }));
        c.forEach((x) => x.querySelector('button').addEventListener('click', () => { c.forEach((y) => { y.classList.toggle('o', y === x); y.querySelector('button').textContent = y === x ? '✓ Choisi' : 'Choisir'; }); p.textContent = `${nom(x)}, ce soir.`; }));
      },
    },
    {
      id: 'mots', name: 'Des mots à toucher', idea: 'Les mots sont déjà là, gros comme leur succès. Ceux qui ne mèneraient à rien s’éteignent.',
      html: fix(`<div class="n">${[['hiver', 46], ['rapide', 38], ['citron', 30], ['léger', 42], ['au four', 34], ['œufs', 26], ['poireau', 30], ['épicé', 25], ['courge', 28], ['riz', 34], ['fromage', 26], ['soupe', 32]].map(([t, s]) => `<button aria-pressed="false" style="font-size:${s}px">${t}</button>`).join(' ')}</div><div class="b"><h2 role="status"></h2><ul>${TROUVE.map(([i, , t]) => `<li data-t="${t}">${FICHES[i][1]}<span>${FICHES[i][2]} min</span></li>`).join('')}</ul></div>`),
      css: `${T}
.n { flex: none; padding: 14px 14px 10px; line-height: 1; } .n button { padding: 0 8px; font-weight: 700; letter-spacing: -.03em; line-height: 1.2; transition: opacity 200ms, background-color 160ms, color 160ms, transform 260ms cubic-bezier(.3, 1.8, .5, 1); } .n [aria-pressed=true] { background: var(--accent); color: var(--accent-ink); transform: rotate(-2deg); } .n button:disabled { opacity: .22; cursor: default; }
.b { flex: 1; padding: 12px 20px; border-top: 3px solid var(--ink); background: var(--sunken); overflow: hidden; } h2 { font-size: 20px; margin-bottom: 4px; } li { display: flex; justify-content: space-between; height: 39px; padding-top: 8px; overflow: hidden; border-top: 1px solid var(--line); font-weight: 600; transition: height 220ms var(--ease), opacity 120ms, visibility 220ms; } li span { font-weight: 400; } li[hidden] { display: flex; height: 0; padding: 0; border: 0; opacity: 0; visibility: hidden; }`,
      js(root) {
        const b = [...root.querySelectorAll('.n button')], l = [...root.querySelectorAll('li')];
        const on = (x) => x.getAttribute('aria-pressed') === 'true', mot = (x) => x.textContent.replace('au ', '');
        const paint = () => { const m = b.filter(on).map(mot), ok = l.filter((x) => m.every((w) => x.dataset.t.includes(w))); l.forEach((x) => { x.hidden = !ok.includes(x); }); b.forEach((x) => { x.disabled = !on(x) && !ok.some((y) => y.dataset.t.includes(mot(x))); }); root.querySelector('h2').textContent = m.length ? `${ok.length} plat${ok.length > 1 ? 's' : ''} : ${m.join(', ')}` : `${ok.length} plats, touche un mot`; };
        b.forEach((x) => x.addEventListener('click', () => { x.setAttribute('aria-pressed', !on(x)); paint(); })); paint();
      },
    },
    {
      id: 'curseurs', name: 'Table de réglage', idea: 'Trois curseurs à la place des filtres : temps, budget, légèreté. La liste réagit pendant qu’on glisse.',
      html: fix(`<ul>${TROUVE.map(([i, p]) => `<li data-m="${FICHES[i][2]}" data-p="${p}" data-r="${FICHES[i][4]}">${FICHES[i][1]}</li>`).join('')}</ul><div class="m">${[['Temps', 10, 60, 5, 60], ['Budget', 4, 14, 1, 14], ['Richesse', 1, 10, 1, 10]].map(([t, a, b, s, v]) => `<label><output></output><input type="range" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${t}"><span>${t}</span></label>`).join('')}</div>`),
      css: `${T}
ul { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 14px 20px; } li { position: relative; width: fit-content; font-size: 25px; font-weight: 700; line-height: 1.24; letter-spacing: -.025em; transition: color 160ms, transform 300ms var(--ease); } li::after { content: ""; position: absolute; left: 0; right: 0; top: 54%; height: 3px; background: currentColor; transform: scaleX(0); transform-origin: 0 50%; transition: transform 220ms var(--ease); } li.x { color: color-mix(in srgb, var(--ink) 38%, var(--surface)); transform: translateX(14px); } li.x::after { transform: none; }
.m { display: grid; grid-template-columns: repeat(3, 1fr); padding: 14px 10px; background: var(--ink); color: var(--surface); } label { display: grid; justify-items: center; font-weight: 600; } output { font-size: 21px; font-variant-numeric: tabular-nums; }
input { writing-mode: vertical-lr; direction: rtl; width: 60px; height: 196px; margin: 6px 0; appearance: none; background: linear-gradient(var(--surface), var(--surface)) no-repeat center / 4px 100%; cursor: grab; outline-color: var(--surface); } input::-webkit-slider-thumb { appearance: none; width: 56px; height: 30px; border-radius: 6px; background: linear-gradient(var(--accent-ink), var(--accent-ink)) no-repeat center / 34px 3px, var(--accent); } input::-moz-range-thumb { width: 56px; height: 30px; border: 0; border-radius: 6px; background: var(--accent); }`,
      js(root) {
        const i = [...root.querySelectorAll('input')], o = [...root.querySelectorAll('output')], l = [...root.querySelectorAll('li')];
        const paint = () => { const [m, p, r] = i.map((x) => +x.value); o[0].value = `${m} min`; o[1].value = `${p} €`; o[2].value = r > 7 ? 'gourmand' : r > 4 ? 'moyen' : 'léger'; l.forEach((x) => { const h = +x.dataset.m > m || +x.dataset.p > p || +x.dataset.r > r; x.classList.toggle('x', h); x.toggleAttribute('aria-hidden', h); if (h) x.setAttribute('aria-hidden', 'true'); }); };
        i.forEach((x) => x.addEventListener('input', paint)); paint();
      },
    },
  ],
};

const TRAITS = {
  jour: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>',
  semaine: '<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500V7M15.500 3.500V7"/>',
  livres: '<path d="M4 4h5v16H4zM9 7h5v13H9zM15 8l4-1 3 12-4 1z"/>',
  achats: '<path d="M3 9h18l-2 11H5zM8 9l3-6M16 9l-3-6"/>',
  loupe: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  cloche: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 1.500H4zM10 21h4"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
};
const trait = (id) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TRAITS[id]}</svg>`;
const ONGLETS = [['Aujourd’hui', 'jour'], ['Semaine', 'semaine'], ['Bibliothèque', 'livres'], ['Achats', 'achats']];
// The same four small pages everywhere: only the way to move between them changes.
const MINI = [
  `<h2>Ce soir, curry de pois chiches</h2><div class="gr">${plat('curry')}</div><p>35 min, pour 4</p>`,
  `<h2>Semaine</h2>${[['lun', 'Soupe de lentilles'], ['mar', 'Curry de pois chiches'], ['mer', 'Omelette aux herbes'], ['jeu', 'Pâtes au citron'], ['ven', 'Gratin de courge']].map(([j, t]) => `<p class="ra"><b>${j}</b>${t}</p>`).join('')}`,
  `<h2>Bibliothèque</h2><div class="qu">${['gratin', 'omelette', 'poisson', 'tarte'].map(plat).join('')}</div>`,
  `<h2>Achats</h2>${['Coriandre', 'Lait de coco', 'Riz', 'Œufs', 'Comté'].map((t) => `<label class="ra"><input type="checkbox">${t}</label>`).join('')}`,
];
const MCSS = `.ic { display: block; width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
.pg { padding: 20px 20px 28px; } .pg h2 { font-size: 32px; line-height: 1.04; letter-spacing: -.025em; margin-bottom: 14px; } .pg .gr { width: 76%; margin: 20px auto; } .pg .qu { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; } .pg .ra { display: flex; gap: 14px; align-items: center; min-height: 48px; border-top: 1px solid color-mix(in srgb, currentColor 22%, transparent); font-size: 17px; } .pg .ra b { width: 34px; } .pg input { width: 22px; height: 22px; margin: 0; accent-color: var(--accent); } .pg label:has(:checked) { text-decoration: line-through; }`;
const pages4 = MINI.map((h, i) => `<section class="pg"${i ? ' hidden' : ''}>${h}</section>`).join('');

const navigation = {
  id: 'navigation', name: 'Navigation de l’app', size: 'm', trigger: 'change de page, ouvre les menus',
  spec: 'En-tête collant avec recherche, « + Nouveau », alertes et compte ; quatre onglets en bas, seul l’actif montre son libellé.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un en-tête chargé en haut, quatre onglets en bas.',
      html: fix(`<header><b>Table</b><span class="ou">Aujourd’hui</span><button class="lo" aria-label="Chercher">${trait('loupe')}</button><button class="nv" aria-label="Nouveau" aria-expanded="false">${trait('plus')}</button><button aria-label="Alertes, 3 nouvelles">${trait('cloche')}<i>3</i></button><button class="co" aria-label="Compte" aria-expanded="false">RD</button></header><input class="q" type="search" placeholder="Chercher" aria-label="Chercher" hidden><div class="me m1" hidden><button>Depuis un texte</button><button>Depuis un lien</button><button>En dictant</button></div><div class="me m2" hidden><button>Mes fiches</button><button>Profil</button><button>Préférences</button><button>Déconnexion</button></div><div class="s">${pages4}</div><nav>${ONGLETS.map(([t, i], k) => `<button${k ? '' : ' aria-current="page"'} aria-label="${t}">${trait(i)}<span>${t}</span></button>`).join('')}</nav>`),
      css: `${T}
${MCSS}
header { display: flex; align-items: center; padding: 4px 8px 4px 16px; border-bottom: 1px solid var(--line); } .ou { flex: 1; margin-left: 8px; color: var(--muted); font-size: 14px; } header button { position: relative; display: grid; place-items: center; width: 44px; } header i { position: absolute; right: 2px; top: 4px; min-width: 18px; height: 18px; border-radius: 9px; background: var(--alert); color: var(--alert-ink); font: 600 13px/18px inherit; font-size: 13px; line-height: 18px; font-style: normal; text-align: center; } .co { width: 36px !important; min-height: 36px; border: 1.5px solid var(--ink); border-radius: 50%; font-size: 13px; font-weight: 600; }
.q { margin: 8px 16px 0; min-height: 44px; padding: 0 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); } [hidden] { display: none !important; } .me { position: absolute; z-index: 3; right: 10px; top: 56px; width: 190px; padding: 6px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); } .me button { display: block; width: 100%; padding: 0 10px; } .me button:hover { background: var(--sunken); }
.s { flex: 1; overflow: auto; scrollbar-width: none; } .pg { animation: m 260ms var(--ease); } nav { display: flex; padding: 6px; border-top: 1px solid var(--line); } nav button { flex: 1; display: flex; justify-content: center; align-items: center; gap: 6px; min-height: 48px; } nav span { display: none; font-weight: 600; } nav [aria-current] { flex: 2; } nav [aria-current] span { display: block; } nav [aria-current] svg { animation: o 200ms var(--ease); }
@keyframes m { from { opacity: 0; transform: translateY(12px); } } @keyframes o { from { opacity: .4; transform: scale(.92); } }`,
      js(root) {
        const b = [...root.querySelectorAll('nav button')], p = [...root.querySelectorAll('.pg')], q = root.querySelector('.q'), m = [root.querySelector('.m1'), root.querySelector('.m2')], o = [root.querySelector('.nv'), root.querySelector('.co')];
        const ferme = () => m.forEach((x, i) => { x.hidden = true; o[i].setAttribute('aria-expanded', false); });
        b.forEach((x, i) => x.addEventListener('click', () => { ferme(); p.forEach((y, k) => { y.hidden = k !== i; }); b.forEach((y) => y.removeAttribute('aria-current')); x.setAttribute('aria-current', 'page'); root.querySelector('.ou').textContent = x.getAttribute('aria-label'); }));
        o.forEach((x, i) => x.addEventListener('click', () => { const h = m[i].hidden; ferme(); m[i].hidden = !h; x.setAttribute('aria-expanded', h); })); m.forEach((x) => x.addEventListener('click', ferme));
        root.querySelector('.lo').addEventListener('click', () => { q.hidden = !q.hidden; if (!q.hidden) q.focus(); }); root.querySelector('.fix').addEventListener('keydown', (e) => { if (e.key === 'Escape') { ferme(); q.hidden = true; } });
      },
    },
    {
      id: 'flottante', name: 'Pilule flottante', idea: 'Plus d’en-tête : la page respire, tout tient dans une pilule sous le pouce, avec le + au milieu.',
      html: fix(`<div class="s">${pages4}</div><nav><i></i>${[0, 1, -1, 2, 3].map((k) => (k < 0 ? `<button class="pl" aria-label="Nouvelle fiche" aria-expanded="false">${trait('plus')}</button>` : `<button class="t" aria-label="${ONGLETS[k][0]}"${k ? '' : ' aria-current="page"'}>${trait(ONGLETS[k][1])}</button>`)).join('')}</nav><div class="aj"><button>Écrire</button><button>Coller un lien</button><button>Dicter</button></div>`),
      css: `${T}
${MCSS}
[hidden] { display: none; } .s { flex: 1; overflow: auto; padding: 12px 0 90px; scrollbar-width: none; } nav { position: absolute; z-index: 2; left: 16px; right: 16px; bottom: 16px; display: grid; grid-template-columns: repeat(5, 1fr); padding: 6px; border-radius: 34px; background: var(--ink); color: var(--surface); } nav button { position: relative; display: grid; place-items: center; min-height: 54px; border-radius: 27px; transition: color 200ms; } nav [aria-current] { color: var(--accent-ink); }
nav > i { position: absolute; top: 6px; bottom: 6px; left: 6px; width: calc((100% - 12px) / 5); border-radius: 27px; background: var(--accent); translate: calc(var(--n, 0) * 100%) 0; transition: translate 420ms cubic-bezier(.3, 1.4, .4, 1); } .pl svg { width: 30px; height: 30px; stroke-width: 2.6; transition: rotate 300ms cubic-bezier(.3, 1.6, .5, 1); } .pl[aria-expanded=true] svg { rotate: 135deg; }
.aj { position: absolute; left: 0; right: 0; bottom: 94px; display: flex; justify-content: center; gap: 6px; visibility: hidden; transition: visibility 0s 200ms; } .aj button { min-height: 48px; padding: 0 15px; border: 2px solid var(--ink); border-radius: 24px; background: var(--surface); font-weight: 600; transform: translateY(70px) scale(.4); opacity: 0; transition: transform 300ms cubic-bezier(.3, 1.5, .5, 1), opacity 120ms; } .aj button:nth-child(2) { transition-delay: 40ms; } .aj button:nth-child(3) { transition-delay: 80ms; } .aj.o { visibility: visible; transition-delay: 0s; } .aj.o button { transform: none; opacity: 1; }`,
      js(root) {
        const n = root.querySelector('nav'), b = [...n.querySelectorAll('.t')], p = [...root.querySelectorAll('.pg')], pl = root.querySelector('.pl'), aj = root.querySelector('.aj');
        const plus = (o) => { pl.setAttribute('aria-expanded', o); aj.classList.toggle('o', o); };
        b.forEach((x, i) => x.addEventListener('click', () => { plus(false); p.forEach((y, k) => { y.hidden = k !== i; }); b.forEach((y) => y.removeAttribute('aria-current')); x.setAttribute('aria-current', 'page'); n.style.setProperty('--n', i > 1 ? i + 1 : i); }));
        pl.addEventListener('click', () => plus(pl.getAttribute('aria-expanded') !== 'true')); aj.addEventListener('click', () => plus(false)); root.querySelector('.fix').addEventListener('keydown', (e) => { if (e.key === 'Escape') plus(false); });
      },
    },
    {
      id: 'tranche', name: 'Tranche de gauche', idea: 'Les pages sont écrites sur la tranche, en toutes lettres. Aucune icône à deviner, rien en haut ni en bas.',
      html: fix(`<nav>${ONGLETS.map(([t], k) => `<button${k ? '' : ' aria-current="page"'}>${t}</button>`).join('')}<button class="lo" aria-label="Chercher">${trait('loupe')}</button></nav><div class="s"><div class="f">${MINI.map((h) => `<section class="pg">${h}</section>`).join('')}</div></div>`),
      css: `${T}
${MCSS}
.fix { flex-direction: row; } nav { display: flex; flex-direction: column; width: 54px; background: var(--ink); color: var(--surface); } nav button { flex: 1; display: grid; place-items: center; writing-mode: vertical-rl; text-orientation: sideways; rotate: 180deg; font-weight: 600; font-size: 16px; outline-offset: -5px; outline-color: var(--surface); transition: background-color 200ms, color 200ms; } nav [aria-current] { background: var(--surface); color: var(--ink); } .lo { flex: 0 0 56px; } .lo svg { rotate: 180deg; }
.s { flex: 1; min-width: 0; overflow: hidden; } .f { height: 400%; transform: translateY(calc(var(--n, 0) * -25%)); transition: transform 480ms cubic-bezier(.7, 0, .15, 1); } .pg { height: 25%; padding: 24px 16px; overflow: hidden; } .pg h2 { font-size: 29px; } .pg .ra { font-size: 16px; }`,
      js(root) {
        const b = [...root.querySelectorAll('nav button:not(.lo)')], p = [...root.querySelectorAll('.pg')], f = root.querySelector('.f'), lo = root.querySelector('.lo');
        const va = (i) => { f.style.setProperty('--n', i); b.forEach((y, k) => { p[k].inert = k !== i; if (k === i) y.setAttribute('aria-current', 'page'); else y.removeAttribute('aria-current'); }); };
        b.forEach((x, i) => x.addEventListener('click', () => va(i))); va(0);
        lo.addEventListener('click', () => { va(2); const h = p[2].querySelector('h2'); const q = document.createElement('input'); q.type = 'search'; q.placeholder = 'Chercher une fiche'; q.setAttribute('aria-label', 'Chercher une fiche'); q.style.cssText = 'width:100%;height:46px;padding:0 10px;border:2px solid var(--ink);border-radius:var(--r);background:var(--surface);font-size:16px;margin-bottom:14px'; if (!p[2].querySelector('input')) h.after(q); p[2].querySelector('input').focus({ preventScroll: true }); });
      },
    },
    {
      id: 'voisines', name: 'Pages voisines', idea: 'Le titre est la navigation : la page suivante dépasse à droite, on balaie pour y aller.',
      html: fix(`<nav><div>${ONGLETS.map(([t], k) => `<button${k ? '' : ' aria-current="page"'}>${t}</button>`).join('')}</div></nav><div class="s" tabindex="0" aria-label="Pages">${MINI.map((h) => `<section class="pg">${h}</section>`).join('')}</div><div class="b"><button>Chercher</button><button>+ Nouveau</button></div>`),
      css: `${T}
${MCSS}
nav { overflow: hidden; padding: 14px 0 4px; } nav > div { display: flex; gap: 20px; width: max-content; padding: 0 20px; will-change: transform; } nav button { font-size: 46px; line-height: 1.1; font-weight: 700; letter-spacing: -.045em; min-height: 58px; color: color-mix(in srgb, var(--ink) 50%, var(--surface)); transition: color 200ms; } nav [aria-current] { color: var(--ink); }
.s { flex: 1; display: flex; overflow: auto hidden; scroll-snap-type: x mandatory; scrollbar-width: none; outline-offset: -4px; } .pg { flex: 0 0 100%; scroll-snap-align: start; scroll-snap-stop: always; } .pg h2 { font-size: 20px; letter-spacing: 0; } .pg:not(:first-child) h2 { display: none; } .b { display: flex; justify-content: space-between; padding: 6px 20px 10px; border-top: 2px solid var(--ink); } .b button { font-weight: 600; font-size: 16px; }`,
      js(root) {
        const s = root.querySelector('.s'), d = root.querySelector('nav > div'), b = [...d.children], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        // The words move at their own pace, tied to the finger.
        const paint = () => { const x = s.scrollLeft / s.clientWidth, i = Math.min(3, Math.floor(x)), r = x - i, o = (k) => b[Math.min(3, k)].offsetLeft - b[0].offsetLeft; d.style.transform = `translateX(${-(o(i) + (o(i + 1) - o(i)) * r)}px)`; b.forEach((y, k) => (k === Math.round(x) ? y.setAttribute('aria-current', 'page') : y.removeAttribute('aria-current'))); };
        s.addEventListener('scroll', paint); b.forEach((x, i) => x.addEventListener('click', () => s.scrollTo({ left: i * s.clientWidth, behavior: calme ? 'auto' : 'smooth' }))); paint();
      },
    },
    {
      id: 'sommaire', name: 'Sommaire', idea: 'Une seule ligne en bas. Touchée, la page s’abaisse et le sommaire s’affiche en très grand, avec un aperçu de chaque page.',
      html: fix(`<div class="so" inert>${[['Aujourd’hui', 'curry de pois chiches'], ['Semaine', '5 repas prévus, 2 places'], ['Bibliothèque', '48 fiches'], ['Achats', '10 articles']].map(([a, b]) => `<button><b>${a}</b>${b}</button>`).join('')}<div><button>Chercher</button><button>Nouveau</button><button>Compte</button></div></div><div class="v"><div class="s">${pages4}</div><button class="ba" aria-expanded="false"><b>Aujourd’hui</b><span>Sommaire</span></button></div>`),
      css: `${T}
${MCSS}
[hidden] { display: none; } .fix { container-type: size; background: var(--accent); color: var(--accent-ink); } .so { position: absolute; inset: 0; padding: 18px 20px; } .so > button { display: block; width: 100%; min-height: 106px; font-size: 15px; border-bottom: 1px solid color-mix(in srgb, currentColor 45%, transparent); outline-color: currentColor; } .so b { display: block; font-size: 44px; line-height: 1; letter-spacing: -.04em; transform: translateX(-30px); opacity: 0; transition: transform 200ms, opacity 160ms; } .so > div { display: flex; gap: 20px; margin-top: 8px; } .so > div button { font-weight: 600; text-decoration: underline 2px; text-underline-offset: 4px; }
.o .so b { transform: none; opacity: 1; transition: transform 460ms cubic-bezier(.2, 1.3, .4, 1) var(--t, 0ms), opacity 200ms var(--t, 0ms); } .so > :nth-child(2) { --t: 50ms; } .so > :nth-child(3) { --t: 100ms; } .so > :nth-child(4) { --t: 150ms; }
.v { position: relative; display: flex; flex-direction: column; height: 100%; background: var(--surface); color: var(--ink); transition: transform 460ms cubic-bezier(.7, 0, .15, 1); } .o .v { transform: translateY(calc(100% - 64px)); } .o .v .s { visibility: hidden; transition: visibility 0s 460ms; } .s { flex: 1; overflow: auto; scrollbar-width: none; } .ba { position: relative; z-index: 1; background: var(--surface); transition: transform 460ms cubic-bezier(.7, 0, .15, 1); display: flex; justify-content: space-between; align-items: center; min-height: 64px; padding: 0 20px; border-top: 3px solid var(--ink); font-size: 17px; outline-offset: -5px; } .o .ba { transform: translateY(calc(64px - 100cqh)); }`,
      js(root) {
        const f = root.querySelector('.fix'), so = root.querySelector('.so'), ba = root.querySelector('.ba'), p = [...root.querySelectorAll('.pg')], b = [...so.querySelectorAll(':scope > button')];
        const ouvre = (o) => { f.classList.toggle('o', o); so.inert = !o; ba.setAttribute('aria-expanded', o); ba.querySelector('span').textContent = o ? 'Fermer' : 'Sommaire'; if (o) b[0].focus({ preventScroll: true }); else ba.focus({ preventScroll: true }); };
        ba.addEventListener('click', () => ouvre(!f.classList.contains('o'))); f.addEventListener('keydown', (e) => { if (e.key === 'Escape' && f.classList.contains('o')) ouvre(false); });
        b.forEach((x, i) => x.addEventListener('click', () => { p.forEach((y, k) => { y.hidden = k !== i; }); ba.querySelector('b').textContent = x.querySelector('b').textContent; ouvre(false); }));
      },
    },
    {
      id: 'eventail', name: 'Éventail', idea: 'Un rond sous le pouce droit. Les quatre pages s’ouvrent en arc, à la même distance du doigt.',
      html: fix(`<div class="s">${pages4}</div><div class="vo"></div><nav>${ONGLETS.map(([t, i], k) => { const a = (Math.PI / 2) * (k / 3); return `<button style="--x:${(-196 * Math.sin(a)).toFixed(0)}px;--y:${(-196 * Math.cos(a)).toFixed(0)}px;--i:${k}" class="t">${trait(i)}<span>${t}</span></button>`; }).join('')}<button class="ro" aria-label="Changer de page" aria-expanded="false">${trait('jour')}</button></nav>`),
      css: `${T}
${MCSS}
[hidden] { display: none; } .s { flex: 1; overflow: auto; padding-top: 8px; scrollbar-width: none; } .vo { position: absolute; right: -30px; bottom: -30px; width: 660px; height: 660px; translate: 50% 50%; border-radius: 50%; background: var(--ink); transform: scale(0); transition: transform 320ms cubic-bezier(.5, 0, .1, 1); } .o .vo { transform: none; }
nav { position: absolute; right: 18px; bottom: 18px; width: 72px; height: 72px; } nav button { position: absolute; display: grid; place-items: center; } .ro { inset: 0; border-radius: 50%; background: var(--accent); color: var(--accent-ink); transition: transform 300ms cubic-bezier(.3, 1.6, .5, 1); } .ro svg { width: 30px; height: 30px; } .ro:active { transform: scale(.9); } .o .ro { transform: scale(.82) rotate(90deg); }
.t { left: 5px; top: 5px; width: 62px; height: 62px; border-radius: 50%; background: var(--surface); color: var(--ink); visibility: hidden; transform: scale(.4); transition: transform 180ms ease-in, visibility 0s 180ms; } .o .t { visibility: visible; transform: translate(var(--x), var(--y)); transition: transform 420ms cubic-bezier(.3, 1.45, .5, 1) calc(var(--i) * 45ms), visibility 0s; } .t span { position: absolute; top: 100%; margin-top: 2px; font-size: 13px; font-weight: 600; color: var(--surface); } .t[aria-current] { background: var(--accent); color: var(--accent-ink); }`,
      js(root) {
        const f = root.querySelector('.fix'), ro = root.querySelector('.ro'), b = [...root.querySelectorAll('.t')], p = [...root.querySelectorAll('.pg')];
        const ouvre = (o) => { f.classList.toggle('o', o); ro.setAttribute('aria-expanded', o); };
        ro.addEventListener('click', () => ouvre(!f.classList.contains('o'))); root.querySelector('.vo').addEventListener('click', () => ouvre(false)); f.addEventListener('keydown', (e) => { if (e.key === 'Escape') { ouvre(false); ro.focus({ preventScroll: true }); } });
        const va = (i) => { p.forEach((y, k) => { y.hidden = k !== i; }); b.forEach((y, k) => (k === i ? y.setAttribute('aria-current', 'page') : y.removeAttribute('aria-current'))); ro.innerHTML = b[i].querySelector('svg').outerHTML; };
        b.forEach((x, i) => x.addEventListener('click', () => { va(i); ouvre(false); ro.focus({ preventScroll: true }); })); va(0); ouvre(true);
      },
    },
    {
      id: 'classeur', name: 'Classeur', idea: 'Des onglets de carton en haut, chacun sa couleur. L’onglet touché et sa page ne font qu’un.',
      html: fix(`<div class="on" role="tablist" aria-label="Pages">${ONGLETS.map(([t], k) => `<button role="tab" class="k${k}" aria-selected="${!k}" tabindex="${k ? -1 : 0}">${t}</button>`).join('')}</div><div class="z">${MINI.map((h, k) => `<section class="pg k${k}" role="tabpanel"${k ? ' inert' : ''}>${h}</section>`).join('')}</div>`),
      css: `${T}
${MCSS}
.fix { background: var(--sunken); } .on { display: flex; align-items: flex-end; height: 74px; padding: 0 6px; } .on button { flex: 1 1 auto; min-height: 46px; padding: 0 3px 0 5px; margin-right: -3px; white-space: nowrap; text-align: center; border: 1.5px solid var(--ink); border-bottom: 0; border-radius: 10px 10px 0 0; font-size: 13px; font-weight: 600; transition: min-height 260ms cubic-bezier(.3, 1.6, .5, 1); outline-offset: -5px; } .on [aria-selected=true] { position: relative; z-index: 3; min-height: 62px; margin-bottom: -2px; }
.z { position: relative; flex: 1; } .pg { position: absolute; inset: 0; border-top: 1.5px solid var(--ink); transform-origin: 50% 0; } .pg.o { z-index: 2; animation: ou 320ms cubic-bezier(.5, 0, .1, 1); }
.k0 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 44%, var(--surface)); } .k1 { background: color-mix(in srgb, var(--accent) 28%, var(--surface)); } .k2 { background: var(--surface); } .k3 { background: var(--accent); color: var(--accent-ink); }
@keyframes ou { from { clip-path: inset(0 var(--d, 0) 100% var(--g, 0)); } to { clip-path: inset(0); } }`,
      js(root) {
        const b = [...root.querySelectorAll('.on button')], p = [...root.querySelectorAll('.pg')]; let z = 0;
        const va = (n, f) => { if (b[n].getAttribute('aria-selected') === 'true' && f !== 0) return; p[n].style.setProperty('--g', `${b[n].offsetLeft}px`); p[n].style.setProperty('--d', `${Math.max(0, p[n].offsetWidth - b[n].offsetLeft - b[n].offsetWidth)}px`); b.forEach((x, i) => { x.setAttribute('aria-selected', i === n); x.tabIndex = i === n ? 0 : -1; p[i].inert = i !== n; p[i].classList.toggle('o', i === n); p[i].style.zIndex = i === n ? 3 : p[i].style.zIndex === '3' ? 2 : 1; }); if (f) b[n].focus({ preventScroll: true }); };
        b.forEach((x, i) => { x.addEventListener('click', () => va(i)); x.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: 3 }[e.key]; if (d) { e.preventDefault(); va((i + d) % 4, 1); } }); }); va(0, 0);
      },
    },
    {
      id: 'vue-d-en-haut', name: 'Vue d’en haut', idea: 'Les quatre pages sont posées sur une même table. On recule pour les voir toutes, on touche pour y plonger.',
      html: fix(`<div class="t">${MINI.map((h, k) => `<div class="c k${k}"><section class="pg">${h}</section><button aria-label="Ouvrir ${ONGLETS[k][0]}"></button></div>`).join('')}</div><button class="re">Tout voir</button>`),
      css: `${T}
${MCSS}
.t { position: absolute; left: 0; top: 0; width: 200%; height: 200%; display: grid; grid-template: 1fr 1fr / 1fr 1fr; transform-origin: 0 0; transform: translate(var(--x, 0), var(--y, 0)); transition: transform 560ms cubic-bezier(.65, 0, .1, 1); } .o .t { transform: scale(.5); } .c { position: relative; overflow: hidden; } .c > button { position: absolute; inset: 0; display: none; outline-offset: -12px; outline-width: 6px; } .o .c > button { display: block; } .o .c > button:hover { background: color-mix(in srgb, var(--ink) 10%, transparent); } .c .pg { padding-top: 28px; }
.k0 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 40%, var(--surface)); } .k1 { background: var(--surface); } .k2 { background: color-mix(in srgb, var(--accent) 26%, var(--surface)); } .k3 { background: var(--sunken); }
.re { position: absolute; left: 50%; bottom: 16px; translate: -50% 0; min-height: 52px; padding: 0 24px; border-radius: 26px; background: var(--ink); color: var(--surface); font-weight: 600; transition: transform 300ms var(--ease), visibility 0s; } .o .re { transform: translateY(90px); visibility: hidden; transition: transform 300ms var(--ease), visibility 0s 300ms; }`,
      js(root) {
        const f = root.querySelector('.fix'), t = root.querySelector('.t'), c = [...root.querySelectorAll('.c')], re = root.querySelector('.re'); let n = 0; f.classList.add('o');
        const pose = () => c.forEach((x, i) => { x.querySelector('.pg').inert = f.classList.contains('o') || i !== n; });
        const va = (i) => { n = i; t.style.setProperty('--x', i % 2 ? '-50%' : '0'); t.style.setProperty('--y', i > 1 ? '-50%' : '0'); f.classList.remove('o'); pose(); };
        c.forEach((x, i) => x.querySelector(':scope > button').addEventListener('click', () => { va(i); re.focus({ preventScroll: true }); })); re.addEventListener('click', () => { f.classList.add('o'); pose(); c[n].querySelector(':scope > button').focus({ preventScroll: true }); }); pose();
      },
    },
  ],
};

const TETE = '<header><b>Table</b><button>Connexion</button></header>';
const TETECSS = 'header { display: flex; justify-content: space-between; align-items: center; min-height: 56px; padding: 0 18px; } header b { font-size: 20px; letter-spacing: -.02em; } header button { min-width: 44px; font-weight: 600; } .pil { min-height: 52px; padding: 0 24px; border-radius: 26px; background: var(--accent); color: var(--accent-ink); font-weight: 600; text-align: center; } .pil:active { transform: scale(.97); }';

const accueil = {
  id: 'accueil-public', name: 'Accueil du site public', size: 'm', trigger: 'essaie le geste principal de chaque page',
  spec: 'Nom, recherche, connexion, tiroir « Menu » ; illustration qui monte à l’ouverture, grand titre, phrase, appel à l’action, sélection de cartes, pied légal.',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Une illustration, un titre, un bouton, puis des cartes.',
      html: fix(`<header><b>Table</b><button aria-label="Chercher">Chercher</button><button class="mn" aria-expanded="false">Menu</button></header><div class="s"><div class="im">${plat('gratin')}</div><h2>La semaine est <em>déjà prête</em></h2><p>Sept dîners, une seule liste de courses, et personne ne demande plus ce qu’on mange.</p><button class="pil">Préparer ma semaine</button><h3>De saison en janvier</h3><div class="g">${[['soupe', 'Soupe de lentilles', '40 min'], ['tarte', 'Tarte aux poireaux', '50 min'], ['salade', 'Salade de betterave', '15 min'], ['gratin', 'Gratin de courge', '55 min']].map(([d, t, m]) => `<button><span>${plat(d)}</span><b>${t}</b>${m}</button>`).join('')}</div><footer>Conditions, confidentialité, contact</footer></div><div class="vo" hidden></div><nav hidden><button class="fe">Fermer ✕</button><button>Recettes</button><button>Essayer sans compte</button><button>Favoris</button><button>Connexion</button></nav>`),
      css: `${T}
${TETECSS}
header { border-bottom: 1px solid var(--line); gap: 14px; } header b { flex: 1; } .s { flex: 1; overflow: auto; padding: 0 20px 24px; scrollbar-width: none; } .im { width: 210px; margin: 6px auto -14px; animation: m 500ms var(--ease) both; } h2 { font-size: 42px; line-height: 1; letter-spacing: -.03em; } em { display: inline-block; font-style: normal; color: color-mix(in srgb, var(--accent) 70%, var(--ink)); animation: m 260ms 120ms var(--ease) both; } .s > p { margin: 12px 0 16px; font-size: 17px; } h3 { margin: 28px 0 10px; font-size: 20px; }
.g { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .g button { padding: 10px; border: 1px solid var(--line); border-radius: var(--r); transition: transform 140ms, border-color 140ms; } .g button:hover { transform: translateY(-2px); border-color: var(--accent); } .g span { display: grid; place-items: center; aspect-ratio: 4 / 3; overflow: hidden; margin-bottom: 6px; } .g b { display: block; line-height: 1.15; } footer { margin-top: 26px; padding-top: 12px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); }
[hidden] { display: none; } .vo { position: absolute; inset: 0; background: color-mix(in srgb, black 45%, transparent); } nav { position: absolute; inset: 0 0 0 auto; width: 240px; padding: 6px 20px; background: var(--surface); animation: t 220ms var(--ease); } nav button { display: block; width: 100%; min-height: 52px; border-bottom: 1px solid var(--line); } @keyframes m { from { opacity: 0; transform: translateY(12px); } } @keyframes t { from { transform: translateX(100%); } }`,
      js(root) {
        const n = root.querySelector('nav'), v = root.querySelector('.vo'), b = root.querySelector('.mn'), p = root.querySelector('.pil');
        const o = (x) => { n.hidden = v.hidden = !x; b.setAttribute('aria-expanded', x); (x ? n.firstElementChild : b).focus({ preventScroll: true }); };
        b.addEventListener('click', () => o(true)); v.addEventListener('click', () => o(false)); n.addEventListener('click', () => o(false)); root.querySelector('.fix').addEventListener('keydown', (e) => { if (e.key === 'Escape' && !n.hidden) o(false); }); p.addEventListener('click', () => { p.textContent = 'On y va ›'; });
      },
    },
    {
      id: 'essai', name: 'Essaye d’abord', idea: 'Pas de discours : on choisit trois dîners tout de suite, la liste de courses se fait, et là seulement on propose de la garder.',
      html: fix(`${TETE}<h2>Choisis trois dîners.</h2><div class="g">${[1, 3, 5, 6, 0, 7].map((i, k) => `<button aria-pressed="false" aria-label="${FICHES[i][1]}" data-l="${['courge, comté', 'œufs, herbes', 'poireaux, crème', 'poisson, citron', 'pois chiches, coco', 'betterave, feta'][k]}">${plat(FICHES[i][0])}</button>`).join('')}</div><div class="b"><h3 role="status"></h3><p></p><button class="pil" disabled>Garder ma semaine</button></div>`),
      css: `${T}
${TETECSS}
h2 { padding: 0 18px 12px; font-size: 31px; line-height: 1; letter-spacing: -.03em; } .g { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); } .g button { position: relative; display: grid; place-items: center; background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 28%, var(--surface)); outline-offset: -5px; transition: background-color 180ms; } .g button:nth-child(even) { background: color-mix(in srgb, var(--accent) 16%, var(--surface)); } .g svg { width: 88px; transition: transform 300ms cubic-bezier(.3, 1.7, .5, 1); } .g [aria-pressed=true] { background: var(--ink) !important; } .g [aria-pressed=true] svg { transform: scale(.72) rotate(-12deg); } .g button::after { content: attr(data-n); position: absolute; right: 7px; top: 4px; font-size: 26px; font-weight: 700; color: var(--surface); }
.b { padding: 16px 18px 18px; } h3 { font-size: 21px; } .b p { min-height: 66px; margin: 4px 0 8px; font-size: 16px; } .pil { width: 100%; } .pil:disabled { opacity: .5; }`,
      js(root) {
        const b = [...root.querySelectorAll('.g button')], h = root.querySelector('h3'), p = root.querySelector('.b p'), k = root.querySelector('.pil'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let c = [];
        const paint = () => { b.forEach((x) => { const n = c.indexOf(x); x.setAttribute('aria-pressed', n >= 0); x.dataset.n = n >= 0 ? n + 1 : ''; }); h.textContent = c.length < 3 ? (c.length ? `Encore ${3 - c.length}` : 'Ta liste de courses') : 'Ta liste est prête'; p.textContent = c.length ? `${c.map((x) => x.dataset.l).join(', ')}.` : 'Elle s’écrit ici pendant que tu choisis.'; k.disabled = c.length < 3; k.textContent = 'Garder ma semaine'; if (!calme) p.animate([{ transform: 'translateY(8px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' }); };
        b.forEach((x) => x.addEventListener('click', () => { if (c.includes(x)) c = c.filter((y) => y !== x); else c = [...c.slice(c.length > 2 ? 1 : 0), x]; paint(); })); k.addEventListener('click', () => { k.textContent = 'Compte gratuit ›'; }); paint();
      },
    },
    {
      id: 'reponse', name: 'La question', idea: 'La question que tout le monde se pose, en énorme. On touche, la réponse tombe. On a compris le produit en deux secondes.',
      html: fix(`${TETE}<h2>On mange quoi ce soir ?</h2><div class="r" role="status"></div><button class="b">Dis-moi</button><button class="c">Le faire pour toute la semaine →</button><div class="st" hidden>${FICHES.map(([d, n, m]) => `<div data-n="${n}" data-m="${m} min">${plat(d)}</div>`).join('')}</div>`),
      css: `${T}
${TETECSS}
.fix { background: var(--accent); color: var(--accent-ink); } h2 { padding: 4px 18px; font-size: 67px; line-height: .9; letter-spacing: -.055em; overflow-wrap: normal; } .r { flex: 1; position: relative; min-height: 0; clip-path: inset(0 -20px -20px); } .r > div { position: absolute; inset: 12px 18px; display: flex; align-items: center; gap: 14px; font-size: 24px; font-weight: 700; line-height: 1.05; } .r span { flex: 0 0 128px; padding: 5px; border-radius: 50%; background: var(--accent-ink); } .r small { display: block; margin-top: 4px; font-size: 16px; font-weight: 400; }
.b { margin: 0 18px; min-height: 68px; background: var(--accent-ink); color: var(--accent); border-radius: 34px; font-size: 22px; font-weight: 700; text-align: center; transition: transform 160ms cubic-bezier(.3, 1.8, .5, 1); outline-color: var(--accent-ink); } .b:active { transform: scale(.94, .88); } .c { margin: 4px 18px 10px; min-height: 48px; font-weight: 600; text-align: center; outline-color: var(--accent-ink); } header button { outline-color: var(--accent-ink); }`,
      js(root) {
        const r = root.querySelector('.r'), d = [...root.querySelectorAll('.st > div')], b = root.querySelector('.b'), c = root.querySelector('.c'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let n = 5;
        b.addEventListener('click', () => {
          n = (n + 5) % 8; const x = document.createElement('div'); x.innerHTML = `<span>${d[n].innerHTML}</span><p>${d[n].dataset.n}<small>${d[n].dataset.m}</small></p>`; const v = r.firstElementChild; r.append(x); b.textContent = 'Autre chose';
          if (calme) { v?.remove(); return; } v?.animate([{ transform: 'none' }, { transform: 'translateX(-115%) rotate(-10deg)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.then(() => v.remove(), () => {});
          x.animate([{ transform: 'translateY(-170px) rotate(12deg)' }, { transform: 'none', offset: 0.55, easing: 'ease-out' }, { transform: 'translateY(-22px) rotate(-2deg)', offset: 0.75, easing: 'ease-in' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.4,0,.9,.6)' });
        });
        c.addEventListener('click', () => { c.textContent = 'Sept dîners, c’est parti ›'; });
      },
    },
    {
      id: 'journal', name: 'La une', idea: 'Une page de journal : un grand sujet, deux colonnes, des rubriques. On a envie de lire, donc de revenir.',
      html: tel(`<div class="h"><h2>Table</h2><p><span>Mardi 12 janvier</span><span>Édition d’hiver</span></p></div><nav>${['À la une', 'Rapide', 'Au four'].map((t, i) => `<button aria-pressed="${!i}">${t}</button>`).join('')}</nav>${[['gratin', 'La courge sauve janvier', 'Un seul légume, trois dîners : gratin le lundi, soupe le mercredi, galettes le vendredi.', [['12 min', 'Omelette, l’art de ne rien faire'], ['8 €', 'Le curry pour quatre qui se réchauffe']]], ['omelette', 'Dîner en douze minutes', 'Des œufs, des herbes, une poêle chaude. Le reste est une affaire de poignet.', [['18 min', 'Pâtes au citron, sans crème'], ['15 min', 'Betterave crue, citron, noix']]], ['poisson', 'Le four travaille seul', 'Vingt minutes de paix : le poisson cuit, la cuisine reste propre, toi aussi.', [['50 min', 'Tarte aux poireaux fondus'], ['55 min', 'Gratin du dimanche soir']]]].map(([d, t, p, l], i) => `<article${i ? ' hidden' : ''}><h3>${t}</h3><div class="co"><div>${plat(d)}</div><p>${p}</p></div><div class="de">${l.map(([a, b]) => `<button><b>${a}</b>${b}</button>`).join('')}</div></article>`).join('')}<button class="bb">Recevoir la semaine prête chaque lundi</button>`),
      css: `${T}
.tel { padding: 14px 16px 18px; } .h h2 { font-size: 78px; line-height: .8; letter-spacing: -.06em; text-align: center; padding-bottom: 12px; } .h p { display: flex; justify-content: space-between; padding: 5px 0; border-block: 1px solid var(--ink); font-size: 14px; } nav { display: flex; justify-content: space-between; border-bottom: 4px double var(--ink); } nav button { font-weight: 600; } nav [aria-pressed=true] { text-decoration: underline 3px; text-underline-offset: 6px; }
article[hidden] { display: none; } h3 { padding: 14px 0 10px; font-size: 40px; line-height: .95; letter-spacing: -.035em; } .co { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: center; } .co p { font-size: 15px; } .de { display: grid; grid-template-columns: 1fr 1fr; margin-top: 12px; border-top: 1px solid var(--ink); } .de button { padding: 10px 12px 10px 0; font-weight: 600; line-height: 1.2; } .de button + button { padding: 10px 0 10px 14px; border-left: 1px solid var(--ink); } .de b { display: block; font-size: 24px; } .de button:hover { text-decoration: underline; }
article > * { animation: e 380ms var(--ease) both; } article > :nth-child(2) { animation-delay: 70ms; } article > :nth-child(3) { animation-delay: 140ms; } @keyframes e { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(-4px -4px -8px -4px); } } .bb { width: 100%; min-height: 54px; padding: 0 12px; margin-top: 8px; background: var(--ink); color: var(--surface); font-weight: 600; text-align: center; }`,
      js(root) {
        const b = [...root.querySelectorAll('nav button')], a = [...root.querySelectorAll('article')], k = root.querySelector('.bb');
        b.forEach((x, i) => x.addEventListener('click', () => { b.forEach((y) => y.setAttribute('aria-pressed', y === x)); a.forEach((y, n) => { y.hidden = n !== i; }); })); k.addEventListener('click', () => { k.textContent = 'Ton adresse e-mail ›'; });
      },
    },
    {
      id: 'defile', name: 'L’assiette qui se remplit', idea: 'On fait défiler et le repas se compose à l’écran. Le produit se raconte sans vidéo.',
      html: fix(`<div class="s" tabindex="0" aria-label="Comment ça marche"><div class="co"><div class="as"><i class="b0"></i><i class="b1"></i><i class="b2"></i><i class="b3"></i></div></div>${[['Une assiette vide.', 'Il est 18 h, tout le monde a faim.'], ['Tu dis ce que tu aimes.', 'Une minute, une seule fois.'], ['La semaine se remplit.', 'Sept dîners, avec ce que tu as déjà.'], ['Tu passes à table.', 'La liste de courses est faite.']].map(([h, p], i) => `<section><h2>${h}</h2><p>${p}</p>${i === 3 ? '<button class="pil">Préparer ma semaine</button>' : ''}</section>`).join('')}</div><button class="su">Fais défiler ↓</button>`),
      css: `${T}
${TETECSS}
.s { position: relative; flex: 1; overflow: hidden auto; scroll-snap-type: y mandatory; scrollbar-width: none; background: color-mix(in srgb, var(--accent) calc(12% + var(--p, 0) * 8%), var(--surface)); } .co { position: sticky; top: 0; z-index: 1; height: 340px; margin-bottom: -340px; overflow: hidden; pointer-events: none; }
.as { position: absolute; left: 50%; top: 34px; width: 290px; height: 290px; translate: -50% 0; border: 20px solid var(--surface); border-radius: 50%; background: var(--sunken); box-shadow: 0 0 0 2px var(--ink), inset 0 0 0 2px var(--ink); overflow: hidden; } .as i { position: absolute; } .b0 { inset: 0; background: oklch(from var(--warn) .97 .02 h); clip-path: circle(calc(min(1, var(--p, 0)) * 72%) at 20% 40%); } .b1 { inset: 0; background: oklch(from var(--warn) .76 .15 h); clip-path: polygon(48% 0, 100% 0, 100% 100%, 30% 100%, 44% 62%, 40% 34%); translate: calc((1 - clamp(0, var(--p, 0) - .7, 1)) * 105%) 0; } .b2 { inset: 0; background: radial-gradient(circle, oklch(from var(--warn) .92 .07 h) 46%, transparent 50%) 0 0 / 42px 42px; clip-path: polygon(56% 8%, 100% 8%, 100% 92%, 46% 92%, 58% 56%); translate: 0 calc((1 - clamp(0, var(--p, 0) - 1.4, 1)) * -105%); } .b3 { width: 84px; height: 84px; left: 100px; top: 80px; background: var(--ok); border-radius: 0 100% 0 100%; transform: scale(clamp(0, (var(--p, 0) - 2) * 1, 1)) rotate(calc((var(--p, 0) - 3) * 160deg)); }
section { height: 100%; display: flex; flex-direction: column; justify-content: flex-end; padding: 0 20px 72px; scroll-snap-align: start; scroll-snap-stop: always; } h2 { font-size: 38px; line-height: 1; letter-spacing: -.03em; } section p { margin: 10px 0 14px; font-size: 18px; } .pil { position: relative; z-index: 2; } .su { position: absolute; left: 20px; bottom: 14px; font-weight: 600; }`,
      js(root) {
        const s = root.querySelector('.s'), su = root.querySelector('.su'), k = root.querySelector('.pil'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const p = () => s.scrollTop / s.clientHeight, paint = () => { s.style.setProperty('--p', p().toFixed(3)); su.textContent = p() > 2.6 ? 'Revenir au début ↑' : 'Fais défiler ↓'; };
        s.addEventListener('scroll', paint); su.addEventListener('click', () => s.scrollTo({ top: p() > 2.6 ? 0 : (Math.round(p()) + 1) * s.clientHeight, behavior: calme ? 'auto' : 'smooth' })); k.addEventListener('click', () => { k.textContent = 'On y va ›'; }); paint();
      },
    },
    {
      id: 'tablee', name: 'La grande tablée', idea: 'Une table vue d’en haut, plus large que l’écran. On la parcourt du doigt, on soulève un plat, on s’assoit.',
      html: fix(`<div class="t"><div class="n">${[['curry', 20, 40, 150], ['tarte', 210, 10, 170], ['salade', 420, 60, 140], ['soupe', 30, 420, 160], ['pates', 230, 440, 150], ['poisson', 420, 380, 190], ['omelette', 590, 210, 140]].map(([d, x, y, w]) => { const f = FICHES.find((k) => k[0] === d); return `<button style="left:${x}px;top:${y}px;width:${w}px" data-n="${f[1]}, ${f[2]} min" aria-label="${f[1]}">${plat(d)}</button>`; }).join('')}<h2>Assieds-toi, la semaine est servie.</h2></div></div><div class="b"><p role="status">Déplace la table avec le doigt.</p><button class="pil">Prendre place</button></div>`),
      css: `${T}
${TETECSS}
.t { flex: 1; overflow: hidden; background: var(--ink); touch-action: none; cursor: grab; } .t:active { cursor: grabbing; } .n { position: relative; width: 760px; height: 620px; transform: translate(var(--x, 0), var(--y, 0)); background: repeating-linear-gradient(0deg, color-mix(in srgb, var(--accent) 40%, transparent) 0 40px, transparent 40px 80px), repeating-linear-gradient(90deg, color-mix(in srgb, var(--accent) 40%, transparent) 0 40px, transparent 40px 80px), var(--surface); } .n.g { transition: transform 520ms cubic-bezier(.2, .9, .2, 1); }
.n button { position: absolute; border-radius: 50%; transition: transform 320ms cubic-bezier(.3, 1.7, .5, 1); cursor: inherit; } .n .o { transform: scale(1.2) rotate(-14deg); z-index: 2; } h2 { position: absolute; left: 178px; top: 222px; width: 236px; padding: 14px 16px; background: var(--surface); border: 2px solid var(--ink); font-size: 33px; line-height: 1; letter-spacing: -.03em; user-select: none; pointer-events: none; }
.b { padding: 12px 18px 16px; } .b p { min-height: 24px; margin-bottom: 8px; font-weight: 600; } .pil { width: 100%; }`,
      js(root) {
        const t = root.querySelector('.t'), n = root.querySelector('.n'), b = [...n.querySelectorAll('button')], p = root.querySelector('.b p'), k = root.querySelector('.pil'); let x = -138, y = -70, d = null, bouge = false;
        const pose = (g) => { x = Math.min(0, Math.max(t.clientWidth - 760, x)); y = Math.min(0, Math.max(t.clientHeight - 620, y)); n.classList.toggle('g', g); n.style.setProperty('--x', `${x}px`); n.style.setProperty('--y', `${y}px`); };
        const vers = (e) => { x = t.clientWidth / 2 - (e.offsetLeft + e.offsetWidth / 2); y = t.clientHeight / 2 - (e.offsetTop + e.offsetHeight / 2); pose(true); b.forEach((o) => o.classList.toggle('o', o === e)); p.textContent = e.dataset.n; };
        t.addEventListener('pointerdown', (e) => { d = [e.clientX - x, e.clientY - y, e.clientX, e.clientY]; bouge = false; }); t.addEventListener('pointermove', (e) => { if (!d || (!bouge && Math.hypot(e.clientX - d[2], e.clientY - d[3]) < 7)) return; if (!bouge) { bouge = true; try { t.setPointerCapture(e.pointerId); } catch {} } x = e.clientX - d[0]; y = e.clientY - d[1]; pose(false); }); ['pointerup', 'pointercancel'].forEach((v) => t.addEventListener(v, () => { d = null; }));
        b.forEach((e) => { e.addEventListener('click', () => { if (!bouge) vers(e); }); e.addEventListener('focus', () => { t.scrollTo(0, 0); if (!d) vers(e); }); }); k.addEventListener('click', () => { k.textContent = 'Compte gratuit ›'; }); pose(false);
      },
    },
    {
      id: 'avant-apres', name: 'Avant, après', idea: 'Le même frigo, la même semaine : on tire la ligne et le désordre devient un plan. La preuve tient dans un geste.',
      html: fix(`${TETE}<div class="z"><div class="a"><b>Sans plan</b>${[['pâtes ?', 12, 90, -9], ['encore des pâtes', 80, 150, 6], ['on commande', 24, 222, 11], ['plus de riz', 150, 96, 8], ['œufs périmés', 128, 268, -7], ['?', 236, 196, 14], ['tartines', 34, 318, -4]].map(([t, x, y, r]) => `<i style="left:${x}px;top:${y}px;rotate:${r}deg">${t}</i>`).join('')}</div><div class="p"><b>Avec Table</b><ul>${['Soupe de lentilles', 'Curry de pois chiches', 'Omelette aux herbes', 'Pâtes au citron', 'Gratin de courge', 'Poisson au four', 'Tarte aux poireaux'].map((t, i) => `<li><span>${'LMMJVSD'[i]}</span>${t}</li>`).join('')}</ul></div><span class="l"></span><input type="range" min="4" max="96" value="52" aria-label="Avant ou après"></div><div class="b"><h2>Même frigo, autre semaine.</h2><button class="pil">Ranger la mienne</button></div>`),
      css: `${T}
${TETECSS}
.z { position: relative; flex: 1; overflow: hidden; } .a, .p { position: absolute; inset: 0; padding: 16px 18px; } .a > b, .p > b { font-size: 21px; } .p > b { display: block; text-align: right; } .a { background: color-mix(in srgb, var(--ink) 90%, var(--surface)); color: var(--surface); } .a i { position: absolute; padding: 7px 12px; background: oklch(from var(--warn) .9 .08 h); color: color-mix(in srgb, black 86%, white); font-style: normal; font-size: 19px; font-weight: 600; white-space: nowrap; } .p { background: color-mix(in srgb, var(--accent) 26%, var(--surface)); clip-path: inset(0 0 0 var(--v, 52%)); } li { display: flex; gap: 14px; align-items: center; height: 44px; border-top: 1.5px solid var(--ink); font-size: 17px; font-weight: 600; } ul { margin-top: 12px; } li span { width: 20px; }
.l { position: absolute; top: 0; bottom: 0; left: var(--v, 52%); width: 4px; margin-left: -2px; background: var(--ink); outline: 1px solid var(--surface); pointer-events: none; } .l::after { content: "‹ ›"; position: absolute; left: 50%; bottom: 14px; translate: -50% 0; width: 56px; height: 56px; border: 3px solid var(--surface); border-radius: 50%; background: var(--ink); color: var(--surface); font-size: 24px; font-weight: 700; line-height: 46px; text-align: center; } input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; } .z:has(:focus-visible) .l { outline: 4px solid var(--accent); }
.b { padding: 14px 18px 18px; } h2 { font-size: 30px; line-height: 1; letter-spacing: -.03em; margin-bottom: 12px; } .pil { width: 100%; }`,
      js(root) {
        const i = root.querySelector('input'), z = root.querySelector('.z'), k = root.querySelector('.pil'); let r;
        const pose = () => z.style.setProperty('--v', `${i.value}%`); i.addEventListener('input', () => { cancelAnimationFrame(r); pose(); });
        k.addEventListener('click', () => { const de = +i.value, t0 = performance.now(), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; k.textContent = 'C’est rangé ›'; const pas = (t) => { const p = calme ? 1 : Math.min(1, Math.max(0, t - t0) / 700); i.value = de + (4 - de) * (1 - (1 - p) ** 4); pose(); if (p < 1) r = requestAnimationFrame(pas); }; pas(t0); });
        pose(); return () => cancelAnimationFrame(r);
      },
    },
    {
      id: 'sept-bandes', name: 'Sept bandes', idea: 'La semaine elle-même sert d’affiche : sept bandes de couleur, sept dîners. On en ouvre une, la recette est dedans.',
      html: fix(`<header><b>Table</b><button class="pil">Je la prends</button></header>${[2, 0, 3, 4, 1, 6, 5].map((k, i) => `<section class="k${i}"${i === 1 ? ' data-o' : ''}><button aria-expanded="${i === 1}"><span>${['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'][i]}</span><b>${FICHES[k][1]}</b><small>${FICHES[k][2]} min, recette gratuite</small></button><div>${plat(FICHES[k][0])}</div></section>`).join('')}`),
      css: `${T}
${TETECSS}
header .pil { min-height: 44px; padding: 0 18px; } section { position: relative; flex: 1 1 0; min-height: 0; overflow: hidden; transition: flex-grow 420ms cubic-bezier(.3, 1.2, .4, 1); } section[data-o] { flex-grow: 4.2; } section button { position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: center; width: 100%; height: 100%; padding: 0 18px; outline-offset: -5px; outline-color: currentColor; } section span { font-size: 13px; line-height: 1.2; } section b { font-size: 21px; line-height: 1.1; letter-spacing: -.02em; transition: font-size 300ms var(--ease); max-width: 13em; } [data-o] b { font-size: 36px; max-width: 5.4em; line-height: 1; } section small { display: none; font-size: 15px; margin-top: 6px; } [data-o] small { display: block; }
section > div { position: absolute; right: 14px; top: 50%; width: 48px; translate: 0 -50%; transition: width 460ms cubic-bezier(.3, 1.3, .5, 1), right 460ms var(--ease), rotate 460ms var(--ease); } [data-o] > div { width: 236px; right: -84px; rotate: 40deg; }
.k0 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 24%, var(--surface)); } .k1 { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); } .k2 { background: var(--ink); color: var(--surface); } .k3 { background: color-mix(in srgb, oklch(from var(--warn) .76 .15 h) 44%, var(--surface)); } .k4 { background: var(--surface); } .k5 { background: color-mix(in srgb, var(--accent) 48%, var(--surface)); } .k6 { background: var(--sunken); }`,
      js(root) {
        const s = [...root.querySelectorAll('section')], k = root.querySelector('.pil');
        s.forEach((x) => x.querySelector('button').addEventListener('click', () => s.forEach((y) => { y.toggleAttribute('data-o', y === x); y.querySelector('button').setAttribute('aria-expanded', y === x); }))); k.addEventListener('click', () => { k.textContent = 'Compte gratuit ›'; });
      },
    },
  ],
};

export default {
  id: 'dispositions', label: 'Dispositions de pages',
  items: [aujourdhui, semaine, achats, fiche, pasapas, bibliotheque, chercher, navigation, accueil],
};
