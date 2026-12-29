// The CSS helpers below are pasted into each variant, so the exported code stands alone.
const calme = (s) => `
@media (prefers-reduced-motion: reduce) { ${s}, ${s}::before, ${s}::after, ${s} *, ${s} *::before, ${s} *::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; transition-delay: 0ms !important; } }`;
const SR = `
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`;

const champs = (p, { erreur = 'Il manque la fin de l’adresse, par exemple .fr', ia = 'Rempli par l’assistant', vide = 'Bilan trimestriel' } = {}) => `<div class="f">
  <div class="c"><label for="${p}-nom">Nom de la fiche</label><input id="${p}-nom" placeholder="${vide}" autocomplete="off"></div>
  <div class="c"><label for="${p}-mail">Envoyer à</label><input id="${p}-mail" type="email" value="lea@exemple" autocomplete="off" aria-invalid="true" aria-describedby="${p}-err"><p class="e" id="${p}-err">${erreur}</p></div>
  <div class="c" data-ia><label for="${p}-duree">Durée</label><input id="${p}-duree" value="35 min" autocomplete="off" aria-describedby="${p}-ia"><p class="a" id="${p}-ia">${ia}</p></div>
</div>`;
// The error leaves as soon as the address is complete; the assistant's mark leaves when the person writes over it.
function champJs(root) {
  const mail = root.querySelector('[type=email]'), ia = root.querySelector('[data-ia]'), duree = ia.querySelector('input');
  const bon = () => /^\S+@\S+\.\S{2,}$/.test(mail.value);
  mail.addEventListener('input', () => { if (bon() || !mail.value) mail.removeAttribute('aria-invalid'); });
  mail.addEventListener('change', () => { if (mail.value && !bon()) mail.setAttribute('aria-invalid', 'true'); });
  duree.addEventListener('input', () => { delete ia.dataset.ia; });
  root.querySelector('.defaire')?.addEventListener('click', () => { duree.value = ''; delete ia.dataset.ia; duree.focus(); });
}
const champ = {
  id: 'champ', name: 'Champ texte et ses états', size: 'm',
  spec: 'Au focus, contour d’accent. En erreur, contour d’alerte et message dessous. Rempli par l’assistant, une barre à gauche.',
  trigger: 'clique dans chaque champ, complète l’adresse, puis modifie la durée',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Trois contours : accent, alerte, barre à gauche.',
      html: champs('ch0'), js: champJs,
      css: `
.f { display: grid; gap: 16px; width: 100%; }
.c { display: grid; gap: 4px; }
label { font-size: 14px; font-weight: 600; }
input { width: 100%; height: 44px; padding: 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; border-color: var(--accent); }
input[aria-invalid=true] { border-color: var(--alert); }
p { display: none; margin: 0; font-size: 14px; }
.c:has([aria-invalid=true]) .e { display: block; color: var(--alert); }
.c[data-ia] input { border-left: 4px solid var(--accent); }
.c[data-ia] .a { display: block; color: var(--muted); }`,
    },
    {
      id: 'ligne', name: 'Sur la ligne', idea: 'Pas de boîte : le trait se tire sous le texte, et l’erreur se voit comme une faute de frappe.',
      html: champs('ch1'), js: champJs,
      css: `
.f { display: grid; gap: 20px; width: 100%; }
label { font-size: 14px; color: var(--muted); }
input { width: 100%; height: 44px; padding: 0; border: 0; border-radius: 0; font-size: 19px; background: linear-gradient(var(--accent), var(--accent)) 0 100% / 0 3px no-repeat, linear-gradient(var(--line), var(--line)) 0 100% / 100% 1.5px no-repeat; transition: background-size 420ms var(--ease); }
input:focus { outline: 0; background-size: 100% 3px, 100% 1.5px; }
/* A drawn zigzag: Chrome ignores wavy underlines inside a field. */
.c { position: relative; }
.c:has([aria-invalid=true])::after { content: ""; position: absolute; left: 0; top: 55px; width: 6em; height: 5px; font-size: 19px; background: linear-gradient(45deg, transparent 38%, var(--alert) 38% 62%, transparent 62%) 0 0 / 10px 5px, linear-gradient(-45deg, transparent 38%, var(--alert) 38% 62%, transparent 62%) 5px 0 / 10px 5px; animation: feutre2 500ms 200ms steps(12) backwards; }
@keyframes feutre2 { from { width: 0; } }
p { display: none; margin: 6px 0 0; font-size: 14px; }
.c:has([aria-invalid=true]) .e { display: block; color: var(--alert); }
.c[data-ia] .a { display: block; color: var(--muted); }
.c[data-ia] input:not(:focus) { background: linear-gradient(color-mix(in srgb, var(--accent) 28%, transparent), color-mix(in srgb, var(--accent) 28%, transparent)) 0 62% / 4.2em 1.3em no-repeat, linear-gradient(var(--line), var(--line)) 0 100% / 100% 1.5px no-repeat; animation: feutre 700ms 300ms var(--ease) backwards; }
@keyframes feutre { from { background-size: 0 1.3em, 100% 1.5px; } }${calme('.f')}`,
    },
    {
      id: 'contour', name: 'Sur le contour', idea: 'Le nom, l’erreur et l’origine s’écrivent dans le trait : rien ne se décale jamais.',
      html: champs('ch2', { erreur: 'Adresse incomplète', ia: 'Par l’assistant', vide: ' ' }), js: champJs,
      css: `
.f { display: grid; gap: 22px; width: 100%; padding-top: 6px; }
.c { position: relative; }
input { width: 100%; height: 52px; padding: 0 14px; border: 1.5px solid var(--muted); border-radius: var(--r); background: none; font-size: 17px; }
label { position: absolute; left: 10px; top: 13px; padding: 0 5px; font-size: 17px; line-height: 26px; color: var(--muted); background: var(--surface); transform-origin: 5px 0; pointer-events: none; transition: transform 200ms var(--ease), color 200ms; }
.c:focus-within label, .c:has(input:not(:placeholder-shown)) label { transform: translateY(-23px) scale(.82); color: var(--ink); }
input:focus { outline: 2.5px solid var(--accent); outline-offset: -2px; border-color: var(--accent); }
p { position: absolute; right: 10px; bottom: -11px; margin: 0; padding: 0 5px; font-size: 14px; line-height: 20px; background: var(--surface); opacity: 0; visibility: hidden; transform: translateX(14px); transition: transform 260ms var(--ease), opacity 160ms, visibility 260ms; }
.c:has([aria-invalid=true]) .e, .c[data-ia] .a { opacity: 1; visibility: visible; transform: none; }
.e { color: var(--alert); font-weight: 600; }
input[aria-invalid=true] { border-color: var(--alert); }
.c[data-ia] input:not(:focus) { border-style: dashed; }${calme('.f')}`,
    },
    {
      id: 'inverse', name: 'Bloc allumé', idea: 'Le champ actif se remplit d’encre de bas en haut : on le repère à un mètre de l’écran.',
      html: champs('ch3', { erreur: 'La fin manque : .fr, .com…', ia: 'Rempli par l’assistant, à relire' }), js: champJs,
      css: `
.f { display: grid; gap: 6px; width: 100%; }
.c { position: relative; isolation: isolate; padding: 9px 14px 6px; background: var(--sunken); overflow: hidden; transition: color 140ms; }
.c:first-child { border-radius: calc(var(--r) * 2) calc(var(--r) * 2) 0 0; }
.c:last-child { border-radius: 0 0 calc(var(--r) * 2) calc(var(--r) * 2); }
.c::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--ink); transform: scaleY(0); transform-origin: 0 100%; transition: transform 240ms var(--ease); }
label { display: block; font-size: 14px; }
input { width: 100%; height: 44px; margin-bottom: -4px; padding: 0; border: 0; background: none; font-size: 20px; font-weight: 600; }
input::placeholder { color: inherit; opacity: .7; font-weight: 400; }
input:focus { outline: 0; }
.c:focus-within { color: var(--surface); }
.c:focus-within::before { transform: none; }
p { display: none; margin: 2px 0 4px; font-size: 14px; }
.c:has([aria-invalid=true]) { background: var(--alert); color: var(--alert-ink); }
.c:has([aria-invalid=true])::before { background: var(--alert); }
.c:has([aria-invalid=true]:focus) { box-shadow: inset 0 0 0 4px var(--ink); }
.c:has([aria-invalid=true]) .e, .c[data-ia] .a { display: block; }
.c[data-ia]:not(:focus-within) { background: repeating-linear-gradient(-45deg, var(--sunken) 0 7px, color-mix(in srgb, var(--accent) 16%, var(--sunken)) 7px 14px); }${calme('.f')}`,
    },
    {
      id: 'fiche', name: 'Fiche', idea: 'Un seul tableau pour tout le formulaire ; un cadre glisse d’une ligne à l’autre.',
      html: champs('ch4', { erreur: 'Il manque la fin, par exemple .fr', ia: 'Lu sur la page par l’assistant' }).replace('<div class="f">', '<div class="f"><span class="k" aria-hidden="true"></span>'),
      css: `
.f { position: relative; width: 100%; border-block: 1.5px solid var(--ink); }
.c { display: grid; grid-template-columns: 7.4em 1fr; align-items: center; padding: 3px 10px; }
.c + .c { border-top: 1px solid var(--line); }
label { font-size: 15px; color: var(--muted); }
input { width: 100%; height: 44px; padding: 0; border: 0; background: none; font-weight: 600; }
input::placeholder { font-weight: 400; }
input:focus { outline: 0; }
p { grid-column: 2; margin: 0; display: none; padding-bottom: 7px; font-size: 14px; }
.c:has([aria-invalid=true]) .e { display: block; color: var(--alert); }
.c:has([aria-invalid=true]) label::before { content: "! "; font-weight: 800; color: var(--alert); }
.c[data-ia] .a { display: block; color: var(--muted); }
.k { position: absolute; z-index: 1; left: -5px; right: -5px; top: 0; height: var(--h, 50px); border: 3px solid var(--accent); border-radius: var(--r); pointer-events: none; opacity: 0; transform: translateY(var(--y, 0)); transition: transform 300ms var(--ease), height 300ms var(--ease), opacity 120ms; }
.f:has(input:focus) .k { opacity: 1; }${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), k = root.querySelector('.k'), mail = root.querySelector('[type=email]'), ia = root.querySelector('[data-ia]');
        const suit = () => { const c = f.querySelector('.c:focus-within'); if (!c) return; k.style.setProperty('--y', `${c.offsetTop - 3}px`); k.style.setProperty('--h', `${c.offsetHeight + 6}px`); };
        const bon = () => /^\S+@\S+\.\S{2,}$/.test(mail.value);
        f.addEventListener('focusin', suit);
        mail.addEventListener('input', () => { if (bon() || !mail.value) mail.removeAttribute('aria-invalid'); suit(); });
        mail.addEventListener('change', () => { if (mail.value && !bon()) mail.setAttribute('aria-invalid', 'true'); });
        ia.addEventListener('input', () => { delete ia.dataset.ia; suit(); });
      },
    },
    {
      id: 'phrase', name: 'Phrase à trous', idea: 'On complète une phrase au lieu d’un formulaire : on comprend à quoi sert chaque réponse.',
      html: `<div class="f">
  <span>Préparer la fiche</span> <span class="c"><input aria-label="Nom de la fiche" placeholder="son nom" size="10" autocomplete="off"></span>
  <span>en</span> <span class="c" data-ia><input aria-label="Durée, remplie par l’assistant" value="35 min" size="6" autocomplete="off"></span>
  <span>puis l’envoyer à</span> <span class="c"><input type="email" aria-label="Adresse e-mail" value="lea@exemple" size="12" autocomplete="off" aria-invalid="true" aria-describedby="ch5-err"></span>
  <p class="e" id="ch5-err">L’adresse n’est pas finie : ajoute .fr ou .com</p>
  <p class="a">En italique : trouvé par l’assistant.</p>
</div>`,
      js: champJs,
      css: `
.f { width: 100%; font-size: 23px; line-height: 1.95; font-weight: 600; letter-spacing: -.01em; }
.c { display: inline-block; max-width: 100%; }
input { field-sizing: content; min-width: 3em; max-width: 100%; height: 44px; padding: 0 6px; border: 0; border-bottom: 3px solid var(--ink); border-radius: 0; background: none; font-weight: 700; letter-spacing: inherit; transition: background-color 120ms, color 120ms, padding 260ms var(--ease), border-radius 260ms var(--ease); }
input::placeholder { color: var(--muted); font-weight: 400; }
input:focus { outline: 0; padding: 0 16px; background: var(--accent); color: var(--accent-ink); border-color: var(--accent); border-radius: var(--r); }
input:focus::placeholder { color: inherit; opacity: .85; }
input[aria-invalid=true]:not(:focus) { color: var(--alert); border-bottom: 3px dotted var(--alert); }
.c[data-ia] input:not(:focus) { font-style: italic; font-weight: 500; border-bottom-style: double; border-bottom-width: 5px; }
p { display: none; margin: 10px 0 0; font-size: 14px; line-height: 1.4; font-weight: 400; letter-spacing: 0; }
.f:has([aria-invalid=true]) .e { display: block; color: var(--alert); }
.f:has([data-ia]) .a { display: block; color: var(--muted); }${calme('.f')}`,
    },
    {
      id: 'franc', name: 'Franc', idea: 'Trait épais et ressort : le champ bondit quand on y entre et dit non de la tête en cas d’erreur.',
      html: champs('ch6', { erreur: 'Adresse incomplète' }), js: champJs,
      css: `
.f { display: grid; gap: 18px; width: 100%; padding-right: 6px; }
label { display: inline-block; margin-bottom: 5px; font-weight: 700; }
input { width: 100%; height: 50px; padding: 0 14px; border: 2.5px solid var(--ink); border-radius: var(--r); background: var(--surface); font-size: 17px; transition: transform 340ms cubic-bezier(.34, 2.2, .5, 1), box-shadow 340ms cubic-bezier(.34, 2.2, .5, 1); }
input:focus { outline: 0; transform: translate(-4px, -4px); box-shadow: 7px 7px 0 var(--accent); }
p { display: none; width: fit-content; margin: 8px 0 0; padding: 3px 9px; font-size: 14px; font-weight: 600; }
input[aria-invalid=true] { border-color: var(--alert); animation: non 420ms 250ms; }
.c:has([aria-invalid=true]) .e { display: block; background: var(--alert); color: var(--alert-ink); }
.c[data-ia] .a { display: block; background: var(--ink); color: var(--surface); }
.c[data-ia] input { animation: machine 650ms 250ms steps(7) backwards; }
@keyframes non { 20% { translate: -8px; } 40% { translate: 7px; } 60% { translate: -5px; } 80% { translate: 3px; } }
@keyframes machine { from { text-indent: -4.5em; } }${calme('.f')}`,
    },
    {
      id: 'languette', name: 'Languette', idea: 'L’état sort comme un onglet derrière le champ, avec de quoi effacer ce que l’assistant a écrit.',
      html: champs('ch7', { erreur: 'Finis l’adresse', ia: 'Assistant <button class="defaire">Effacer</button>' }), js: champJs,
      css: `
.f { display: grid; gap: 12px; width: 100%; }
.c { position: relative; display: grid; grid-template-columns: 1fr auto; align-items: end; }
label { grid-area: 1 / 1; padding: 10px 0 5px; font-size: 15px; font-weight: 600; }
input { grid-area: 2 / 1 / auto / -1; position: relative; z-index: 1; width: 100%; height: 48px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); }
input:focus { outline: 3px solid var(--accent); outline-offset: -1.5px; }
p { grid-area: 1 / 2; display: flex; align-items: center; min-height: 32px; margin: 0 12px -1.5px; padding: 0 12px; border-radius: var(--r) var(--r) 0 0; font-size: 14px; font-weight: 600; transform: translateY(100%); visibility: hidden; transition: transform 280ms var(--ease), visibility 280ms; }
.e { background: var(--alert); color: var(--alert-ink); }
.a { background: var(--accent); color: var(--accent-ink); padding-right: 0; }
.c:has([aria-invalid=true]) .e, .c[data-ia] .a { transform: none; visibility: visible; animation: sort 380ms 200ms var(--ease) backwards; }
.c:has([aria-invalid=true]) input { border-color: var(--alert); }
.defaire { position: relative; min-height: 32px; padding: 0 12px; border: 0; background: none; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.defaire::before { content: ""; position: absolute; inset: -12px 0 0; }
.defaire:focus-visible { outline-color: currentColor; outline-offset: -4px; }
@keyframes sort { from { transform: translateY(100%); } }${calme('.f')}`,
    },
  ],
};

const NOTE = 'Moins de détails la prochaine fois.';
const zone = {
  id: 'zone', name: 'Zone de texte', size: 'm',
  spec: 'Zone encadrée de plusieurs lignes, que l’on agrandit par le coin.',
  trigger: 'clique et écris plusieurs lignes',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un cadre, une poignée dans le coin.',
      html: `<div class="f"><label for="zo0">Ta note</label><textarea id="zo0" rows="4">${NOTE}</textarea></div>`,
      css: `
.f { display: grid; gap: 4px; width: 100%; }
label { font-size: 14px; font-weight: 600; }
textarea { width: 100%; min-height: 96px; padding: 10px 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); line-height: 1.5; resize: vertical; }
textarea:focus { outline: 3px solid var(--accent); outline-offset: 0; border-color: var(--accent); }`,
    },
    {
      id: 'grandit', name: 'Grandit seule', idea: 'Elle prend la taille du texte : jamais de défilement, jamais de poignée.',
      html: `<div class="f"><label for="zo1">Ta note</label><textarea id="zo1" rows="1" placeholder="Écris, elle suit">${NOTE}</textarea></div>`,
      css: `
.f { width: 100%; padding: 12px 16px 6px; border-radius: calc(var(--r) * 2); background: var(--sunken); }
.f:focus-within { outline: 3px solid var(--accent); }
label { font-size: 14px; color: var(--muted); }
textarea { display: block; width: 100%; height: 44px; padding: 8px 0; border: 0; background: none; line-height: 28px; font-size: 17px; resize: none; overflow: hidden; transition: height 240ms var(--ease); }
textarea:focus { outline: 0; }${calme('.f')}`,
      js(root) {
        const t = root.querySelector('textarea');
        const suit = () => { const h = t.offsetHeight; t.style.transition = 'none'; t.style.height = '0'; const n = t.scrollHeight; t.style.height = `${h}px`; t.offsetHeight; t.style.transition = ''; t.style.height = `${n}px`; };
        t.addEventListener('input', suit);
        const id = requestAnimationFrame(suit);
        return () => cancelAnimationFrame(id);
      },
    },
    {
      id: 'carnet', name: 'Carnet', idea: 'Du papier réglé, et une bande qui suit la ligne où tu écris.',
      html: `<div class="f"><label for="zo2">Ta note</label><div class="p"><i class="b" aria-hidden="true"></i><textarea id="zo2" rows="5">${NOTE}
Ajouter un exemple.</textarea><div class="m" aria-hidden="true"></div></div></div>`,
      css: `
.f { width: 100%; }
label { display: block; padding-bottom: 6px; font-size: 19px; font-weight: 700; border-bottom: 2.5px solid var(--ink); }
.p { position: relative; overflow: hidden; background: repeating-linear-gradient(transparent 0 33px, var(--line) 33px 34px); }
textarea, .m { display: block; width: 100%; padding: 0 6px; border: 0; background: none; font-size: 17px; line-height: 34px; white-space: pre-wrap; overflow-wrap: anywhere; }
textarea { position: relative; height: 170px; resize: none; }
textarea:focus { outline: 0; }
.m { position: absolute; inset: 0 0 auto; visibility: hidden; }
.b { position: absolute; left: 0; top: 0; width: 100%; height: 33px; background: color-mix(in srgb, var(--accent) 24%, transparent); transform: translateY(var(--y, 0)) scaleX(0); transform-origin: 0 0; transition: transform 200ms var(--ease); }
.f:focus-within .b { transform: translateY(var(--y, 0)); }${calme('.f')}`,
      js(root) {
        const t = root.querySelector('textarea'), m = root.querySelector('.m'), b = root.querySelector('.b');
        const suit = () => {
          const s = document.createElement('span');
          s.textContent = '|';
          m.replaceChildren(t.value.slice(0, t.selectionEnd), s);
          b.style.setProperty('--y', `${Math.round(s.offsetTop / 34) * 34 - t.scrollTop}px`);
        };
        for (const e of ['input', 'keyup', 'click', 'focus', 'scroll']) t.addEventListener(e, suit);
      },
    },
    {
      id: 'anneau', name: 'Place restante', idea: 'Un anneau se remplit dans le coin ; le compte n’apparaît que quand la place manque.',
      html: `<div class="f"><textarea aria-label="Ta note" maxlength="120" rows="4">${NOTE}</textarea><span class="r"><b aria-hidden="true"></b><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" pathLength="1"/><circle class="v" cx="18" cy="18" r="14" pathLength="1"/></svg></span><span class="sr" role="status"></span></div>`,
      css: `
.f { --p: 0; position: relative; width: 100%; padding: 12px 14px 52px; border: 1.5px solid var(--ink); border-radius: calc(var(--r) * 2 + 4px); }
.f:focus-within { outline: 3px solid var(--accent); outline-offset: 2px; }
textarea { display: block; width: 100%; height: 88px; padding: 0; border: 0; background: none; font-size: 17px; line-height: 1.5; resize: none; }
textarea:focus { outline: 0; }
.r { position: absolute; right: 10px; bottom: 8px; display: flex; align-items: center; gap: 8px; color: var(--accent); }
.r svg { width: 36px; rotate: -90deg; fill: none; stroke: var(--line); stroke-width: 5; }
.v { stroke: currentColor; stroke-dasharray: var(--p) 1; transition: stroke-dasharray 260ms var(--ease), stroke 200ms; }
.r b { color: var(--ink); font-variant-numeric: tabular-nums; opacity: 0; translate: 10px; transition: opacity 160ms, translate 260ms var(--ease); }
.f[data-court] .r { color: var(--warn); }
.f[data-court] b { opacity: 1; translate: 0; }
.f[data-plein] .r { color: var(--alert); }
.f[data-plein] svg { animation: tape 260ms var(--ease); }
@keyframes tape { 40% { scale: 1.25; } }${SR}${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), t = root.querySelector('textarea'), b = root.querySelector('b'), s = root.querySelector('.sr');
        const suit = () => {
          const reste = t.maxLength - t.value.length;
          f.style.setProperty('--p', t.value.length / t.maxLength);
          f.toggleAttribute('data-court', reste <= 30);
          f.toggleAttribute('data-plein', reste <= 0);
          b.textContent = reste;
          s.textContent = reste === 30 || reste === 0 ? `Encore ${reste} caractères` : '';
        };
        t.addEventListener('input', suit);
        suit();
      },
    },
    {
      id: 'ouvre', name: 'Une ligne qui s’ouvre', idea: 'Une simple ligne au repos ; elle devient une page avec ses boutons quand on en a besoin.',
      html: `<div class="f"><button class="o" aria-expanded="false"><span class="t">Ajouter une note</span><span aria-hidden="true">+</span></button><div class="z" inert><div><textarea aria-label="Ta note" placeholder="Ce que tu changerais la prochaine fois"></textarea><div class="k"><button class="n">Annuler</button><button class="g">Garder</button></div></div></div></div>`,
      css: `
.f { width: 100%; border-block: 1.5px solid var(--line); }
.o { display: flex; justify-content: space-between; gap: 12px; width: 100%; min-height: 52px; padding: 12px 4px; border: 0; background: none; text-align: left; font-weight: 600; cursor: pointer; }
.o span:last-child { font-size: 24px; line-height: 1; transition: rotate 320ms var(--ease); }
.f[data-ouvert] .o span:last-child { rotate: 135deg; }
.f[data-note] .t { font-weight: 400; font-style: italic; white-space: pre-wrap; overflow-wrap: anywhere; }
.z { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms var(--ease); }
.f[data-ouvert] .z { grid-template-rows: 1fr; }
.z > div { overflow: hidden; }
textarea { display: block; width: 100%; height: 110px; padding: 12px; border: 0; background: var(--sunken); line-height: 1.5; resize: none; }
textarea:focus { outline: 3px solid var(--accent); outline-offset: -3px; }
.k { display: flex; justify-content: flex-end; gap: 4px; padding: 8px 4px; }
.k button { min-height: 44px; padding: 0 18px; border: 0; border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
.k .g { background: var(--ink); color: var(--surface); }${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), o = root.querySelector('.o'), t = root.querySelector('.t'), z = root.querySelector('.z'), a = root.querySelector('textarea');
        let note = '';
        const ouvre = (y) => { f.toggleAttribute('data-ouvert', y); o.setAttribute('aria-expanded', y); z.inert = !y; if (y) { a.value = note; a.focus(); } };
        const garde = () => { note = a.value.trim(); t.textContent = note || 'Ajouter une note'; f.toggleAttribute('data-note', !!note); ouvre(false); o.focus(); };
        const ferme = () => { ouvre(false); o.focus(); };
        o.addEventListener('click', () => ouvre(!f.hasAttribute('data-ouvert')));
        root.querySelector('.g').addEventListener('click', garde);
        root.querySelector('.n').addEventListener('click', ferme);
        a.addEventListener('keydown', (e) => { if (e.key === 'Escape') ferme(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) garde(); });
      },
    },
    {
      id: 'amorces', name: 'Amorces', idea: 'Des débuts de note à toucher : le mot quitte sa case et s’envole dans le texte.',
      html: `<div class="f"><textarea aria-label="Ta note" placeholder="Touche une amorce, ou écris"></textarea><div class="k"><button>Plus court</button><button>Ajouter un résumé</button><button>Prévoir 5 min de plus</button><button>Donner un exemple</button></div></div>`,
      css: `
.f { width: 100%; }
textarea { display: block; width: 100%; height: 104px; padding: 12px 14px; border: 1.5px solid var(--ink); border-radius: var(--r) var(--r) 0 0; background: var(--surface); line-height: 1.5; resize: none; }
textarea:focus { outline: 3px solid var(--accent); outline-offset: -1.5px; }
.k { display: flex; flex-wrap: wrap; gap: 1.5px; background: var(--line); border: 1.5px solid var(--ink); border-top: 0; border-radius: 0 0 var(--r) var(--r); overflow: hidden; }
.k button { flex: 1 1 auto; min-height: 46px; padding: 0 12px; border: 0; background: var(--surface); font-size: 15px; cursor: pointer; transition: background-color 140ms; }
.k button:hover { background: var(--sunken); }
.k button:focus-visible { outline-offset: -4px; }
.k button[aria-pressed=true] { color: var(--muted); text-decoration: line-through; background: var(--sunken); }
.vol { position: absolute; font-size: 15px; font-weight: 600; pointer-events: none; white-space: nowrap; }${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), t = root.querySelector('textarea'), boutons = [...root.querySelectorAll('.k button')];
        const has = (w) => t.value.includes(w);
        const suit = () => boutons.forEach((b) => b.setAttribute('aria-pressed', has(`${b.textContent}.`)));
        const vole = (b) => {
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const o = f.getBoundingClientRect(), a = b.getBoundingClientRect(), g = document.createElement('span');
          g.className = 'vol'; g.textContent = b.textContent; g.ariaHidden = 'true';
          f.style.position = 'relative';
          g.style.left = `${a.left - o.left + 12}px`; g.style.top = `${a.top - o.top + 12}px`;
          f.append(g);
          g.animate([{ transform: 'none' }, { transform: `translate(${o.left - a.left + 4}px, ${o.top - a.top}px)`, opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5, 0, .3, 1)' }).onfinish = () => g.remove();
        };
        boutons.forEach((b) => b.addEventListener('click', () => {
          const w = `${b.textContent}.`;
          if (has(w)) t.value = t.value.replace(w, '').replace(/ {2,}/g, ' ').trim();
          else { t.value = `${t.value.trim()} ${w}`.trim(); vole(b); }
          suit();
        }));
        t.addEventListener('input', suit);
        suit();
      },
    },
    {
      id: 'barre', name: 'Barre à tirer', idea: 'Toute la largeur sert de poignée, avec trois hauteurs où elle s’arrête net. Faite pour le pouce.',
      html: `<div class="f"><textarea aria-label="Ta note">${NOTE}</textarea><button class="g" role="slider" aria-label="Hauteur de la note" aria-orientation="vertical" aria-valuemin="1" aria-valuemax="3" aria-valuenow="1" aria-valuetext="petite"><i></i></button></div>`,
      css: `
.f { width: 100%; height: 280px; }
textarea { display: block; width: 100%; height: 80px; padding: 12px 14px; border: 1.5px solid var(--line); border-bottom: 0; border-radius: var(--r) var(--r) 0 0; background: var(--surface); line-height: 1.5; resize: none; transition: height 260ms cubic-bezier(.3, 1.5, .5, 1); }
.f[data-tire] textarea { transition: none; }
textarea:focus { outline: 3px solid var(--accent); outline-offset: -3px; }
.g { display: grid; place-items: center; width: 100%; height: 44px; padding: 0; border: 0; border-radius: 0 0 var(--r) var(--r); background: var(--ink); cursor: ns-resize; touch-action: none; }
.g i { width: 44px; height: 10px; border-block: 2.5px solid var(--surface); transition: width 200ms var(--ease); }
.g:hover i, .f[data-tire] i { width: 88px; }${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), t = root.querySelector('textarea'), g = root.querySelector('.g');
        const H = [80, 150, 230], NOM = ['petite', 'moyenne', 'grande'];
        let n = 0, y0, h0;
        const pose = (i) => { n = Math.max(0, Math.min(2, i)); t.style.height = `${H[n]}px`; g.setAttribute('aria-valuenow', n + 1); g.setAttribute('aria-valuetext', NOM[n]); };
        g.addEventListener('pointerdown', (e) => { try { g.setPointerCapture(e.pointerId); } catch {} y0 = e.clientY; h0 = t.offsetHeight; f.dataset.tire = ''; });
        g.addEventListener('pointermove', (e) => { if (y0 !== undefined) t.style.height = `${Math.max(70, Math.min(236, h0 + e.clientY - y0))}px`; });
        const fin = () => {
          if (y0 === undefined) return;
          const h = t.offsetHeight; y0 = undefined; delete f.dataset.tire;
          if (Math.abs(h - h0) < 4) pose((n + 1) % 3);
          else pose(H.reduce((a, x, i) => (Math.abs(x - h) < Math.abs(H[a] - h) ? i : a), 0));
        };
        g.addEventListener('pointerup', fin);
        g.addEventListener('pointercancel', fin);
        g.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pose(n + d); } });
      },
    },
    {
      id: 'affiche', name: 'Gros puis petit', idea: 'Trois mots s’écrivent en très gros ; plus on écrit, plus le texte se resserre pour tenir.',
      html: `<div class="f"><textarea aria-label="Ta note" placeholder="Une note ?">Plus d’exemples.</textarea></div>`,
      css: `
.f { position: relative; width: 100%; }
textarea { display: block; width: 100%; height: 190px; padding: 0; border: 0; background: none; font-size: 44px; font-weight: 700; line-height: 1.12; letter-spacing: -.02em; resize: none; caret-color: var(--accent); transition: font-size 200ms var(--ease); }
textarea:focus { outline: 0; }
.f::after { content: ""; display: block; height: 5px; width: 0; background: var(--ink); transition: width 420ms var(--ease), background-color 200ms; }
.f:focus-within::after { width: 100%; background: var(--accent); }${calme('.f')}`,
      js(root) {
        const t = root.querySelector('textarea');
        // Measured on a hidden copy, so the transition never shows a wrong size.
        const c = t.cloneNode();
        c.removeAttribute('aria-label'); c.ariaHidden = 'true'; c.tabIndex = -1;
        Object.assign(c.style, { position: 'absolute', top: '0', visibility: 'hidden', height: '0', transition: 'none', pointerEvents: 'none' });
        t.parentNode.append(c);
        const suit = () => {
          c.value = t.value || t.placeholder;
          let s;
          for (s of [44, 36, 30, 25, 21, 18]) { c.style.fontSize = `${s}px`; if (c.scrollHeight <= 190) break; }
          t.style.fontSize = `${s}px`;
        };
        t.addEventListener('input', suit);
        suit();
      },
    },
  ],
};

const codeHtml = (p, cellule = '<i></i>', plus = '') => `<div class="o"><label for="${p}">Code reçu par e-mail</label>
  <div class="z"><input id="${p}" inputmode="numeric" autocomplete="one-time-code" aria-describedby="${p}-s"><div class="d" aria-hidden="true">${cellule.repeat(6)}</div></div>${plus}
  <p class="s" id="${p}-s" role="status">Pour l’essai : 482913</p></div>`;
// One real field under the drawing: paste, autofill and Backspace keep working.
function codeJs(root) {
  const o = root.querySelector('.o'), q = root.querySelector('input'), s = root.querySelector('.s'), cases = [...root.querySelectorAll('.d > *')];
  let timer;
  const peint = () => {
    o.style.setProperty('--n', q.value.length);
    cases.forEach((c, i) => {
      const v = q.value[i];
      c.toggleAttribute('data-on', v !== undefined);
      c.toggleAttribute('data-ici', i === q.value.length);
      c.style.setProperty('--v', v ?? 0);
      if (!c.firstElementChild) c.textContent = v ?? '';
    });
  };
  const verifie = () => {
    o.dataset.e = 'verif'; q.readOnly = true; s.textContent = 'Vérification…';
    timer = setTimeout(() => {
      q.readOnly = false;
      if (q.value === '482913') { o.dataset.e = 'bon'; s.textContent = 'Adresse confirmée.'; return; }
      o.dataset.e = 'faux'; s.textContent = 'Ce n’est pas le bon code. Pour l’essai : 482913';
      timer = setTimeout(() => { q.value = ''; peint(); }, 700);
    }, 900);
  };
  q.addEventListener('input', () => {
    clearTimeout(timer);
    q.value = q.value.replace(/\D/g, '').slice(0, 6);
    delete o.dataset.e;
    peint();
    if (q.value.length === 6) verifie(); else s.textContent = 'Pour l’essai : 482913';
  });
  root.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    if (q.readOnly) return;
    if (o.dataset.e) q.value = '';
    q.value = b.dataset.k === 'x' ? q.value.slice(0, -1) : q.value + b.dataset.k;
    q.dispatchEvent(new Event('input'));
  }));
  peint();
  return () => clearTimeout(timer);
}
const CACHE = `
.z { position: relative; }
.z input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; padding: 0; border: 0; background: none; color: transparent; caret-color: transparent; font-size: 16px; }
.z input:focus { outline: 0; }
.z input::selection { background: none; }`;
const otp = {
  id: 'code', name: 'Code à usage unique', size: 'm',
  spec: 'Champ pour le code à six chiffres reçu par e-mail, en grandes lettres espacées.',
  trigger: 'tape 482913, puis essaie un mauvais code',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un champ unique, chiffres espacés.',
      html: codeHtml('co0'), js: codeJs,
      css: `
.o { display: grid; gap: 4px; width: 100%; }
label { font-size: 14px; font-weight: 600; }
input { width: 100%; height: 52px; padding: 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); font-size: 24px; letter-spacing: .4em; font-variant-numeric: tabular-nums; }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; border-color: var(--accent); }
.d { display: none; }
.s { margin: 0; font-size: 14px; color: var(--muted); }
[data-e=faux] input { border-color: var(--alert); }
[data-e=faux] .s { color: var(--alert); }`,
    },
    {
      id: 'cases', name: 'Six cases', idea: 'On voit d’avance combien de chiffres il faut ; chacun saute dans sa case.',
      html: codeHtml('co1'), js: codeJs,
      css: `
.o { width: 100%; }
label { font-weight: 600; }${CACHE}
.d { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin: 10px 0; }
.d i { display: grid; place-items: center; height: 58px; border: 1.5px solid var(--muted); border-radius: var(--r); font-style: normal; font-size: 26px; font-weight: 700; }
.z:focus-within i[data-ici] { outline: 3px solid var(--accent); outline-offset: -1.5px; }
.d i[data-on] { border-color: var(--ink); animation: saute 260ms cubic-bezier(.34, 1.8, .5, 1); }
.s { margin: 0; font-size: 14px; color: var(--muted); }
[data-e=bon] .d i { background: var(--ok); border-color: var(--ok); color: var(--surface); transition: background-color 160ms, color 160ms, border-color 160ms; }
[data-e=bon] .d i:nth-child(2) { transition-delay: 50ms; }
[data-e=bon] .d i:nth-child(3) { transition-delay: 100ms; }
[data-e=bon] .d i:nth-child(4) { transition-delay: 150ms; }
[data-e=bon] .d i:nth-child(5) { transition-delay: 200ms; }
[data-e=bon] .d i:nth-child(6) { transition-delay: 250ms; }
[data-e=faux] .d { animation: non 380ms; }
[data-e=faux] .d i { border-color: var(--alert); }
[data-e=faux] .s { color: var(--alert); }
@keyframes saute { from { transform: translateY(-9px) scale(.86); } }
@keyframes non { 25% { translate: -8px; } 50% { translate: 7px; } 75% { translate: -4px; } }${calme('.o')}`,
    },
    {
      id: 'tirets', name: 'Tirets', idea: 'Aucun cadre : de très gros chiffres montent de leur tiret, le tiret disparaît.',
      html: codeHtml('co2'), js: codeJs,
      css: `
.o { width: 100%; text-align: center; }
label { font-size: 15px; color: var(--muted); }${CACHE}
.d { display: flex; justify-content: center; gap: 10px; height: 84px; }
.d i { position: relative; width: 36px; font-style: normal; font-size: 54px; line-height: 84px; font-weight: 700; letter-spacing: -.03em; overflow: hidden; }
.d i:nth-child(4) { margin-left: 16px; }
.d i::after { content: ""; position: absolute; left: 3px; right: 3px; bottom: 14px; height: 5px; background: var(--line); transition: transform 180ms var(--ease), background-color 160ms; }
.z:focus-within i[data-ici]::after { background: var(--accent); transform: scaleY(2); }
.d i[data-on] { animation: monte 300ms var(--ease); }
.d i[data-on]::after { transform: scaleX(0); }
.s { margin: 0; font-size: 14px; color: var(--muted); }
[data-e=verif] .d { opacity: .5; transition: opacity 200ms; }
[data-e=faux] .d i { color: var(--alert); animation: tombe 420ms 200ms cubic-bezier(.5, 0, .8, .4) forwards; }
[data-e=faux] .s { color: var(--alert); }
[data-e=bon] .s { color: var(--ink); font-weight: 700; }
[data-e=bon] .s::before { content: "✓ "; }
@keyframes monte { from { line-height: 220px; } }
@keyframes tombe { to { line-height: 250px; } }${calme('.o')}`,
    },
    {
      id: 'rouleaux', name: 'Rouleaux', idea: 'Un cadenas à chiffres : chaque molette tourne jusqu’au bon numéro et se bloque.',
      html: codeHtml('co3', '<i><b>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</b></i>'), js: codeJs,
      css: `
.o { width: 100%; }
label { font-weight: 600; }${CACHE}
.z { width: fit-content; }
.d { display: flex; margin: 10px 0; padding: 5px; gap: 3px; border-radius: calc(var(--r) + 5px); background: var(--ink); }
.d i { width: 42px; height: 66px; background: var(--surface); overflow: hidden; border-radius: var(--r); font-style: normal; text-align: center; }
.d b { display: block; margin-top: 11px; font-size: 28px; line-height: 44px; font-variant-numeric: tabular-nums; transform: translateY(calc(var(--v, 0) * -44px)); transition: transform 420ms cubic-bezier(.2, 1.25, .4, 1); }
.d i:not([data-on]) b { color: var(--muted); font-weight: 400; }
.z:focus-within i[data-ici] { box-shadow: inset 0 0 0 4px var(--accent); }
.s { margin: 0; font-size: 14px; color: var(--muted); }
[data-e=bon] .d { background: var(--ok); transition: background-color 200ms; }
[data-e=faux] .d { background: var(--alert); }
[data-e=faux] .s { color: var(--alert); }${calme('.o')}`,
    },
    {
      id: 'referme', name: 'Se referme', idea: 'Une fois complètes, les cases se soudent en une seule pastille qui dit que c’est confirmé.',
      html: codeHtml('co4').replace('</div></div>', '</div><span class="f" aria-hidden="true">✓ Confirmé</span></div>'), js: codeJs,
      css: `
.o { width: 100%; text-align: center; }
label { font-weight: 600; }${CACHE}
.z { display: grid; place-items: center; height: 84px; }
.d { display: flex; gap: 8px; border-radius: 28px; transition: gap 360ms var(--ease), background-color 200ms; }
.d i { display: grid; place-items: center; width: 42px; height: 56px; border-radius: 21px; background: var(--sunken); box-shadow: inset 0 0 0 1.5px var(--line); font-style: normal; font-size: 24px; font-weight: 700; transition: width 420ms var(--ease), border-radius 300ms, opacity 160ms, background-color 200ms; }
.z:focus-within i[data-ici] { outline: 3px solid var(--accent); }
.d i[data-on] { background: var(--ink); color: var(--surface); box-shadow: none; }
[data-e=verif] .d { gap: 0; background: var(--ink); }
[data-e=verif] .d i { width: 32px; }
[data-e=bon] .d { gap: 0; background: var(--ok); }
[data-e=bon] .d i { width: 27px; opacity: 0; }
.f { position: absolute; font-weight: 700; font-size: 18px; color: var(--surface); opacity: 0; scale: .7; transition: opacity 180ms 160ms, scale 360ms 160ms cubic-bezier(.34, 1.7, .5, 1); }
[data-e=bon] .f { opacity: 1; scale: 1; }
.s { margin: 0; font-size: 14px; color: var(--muted); }
[data-e=faux] .d { gap: 14px; }
[data-e=faux] .d i { background: var(--alert); color: var(--alert-ink); }
[data-e=faux] .s { color: var(--alert); }${calme('.o')}`,
    },
    {
      id: 'pave', name: 'Pavé', idea: 'De grosses touches comme un digicode : à chaque appui, un point s’ouvre en chiffre. Le clavier ne cache plus la page.',
      html: codeHtml('co5', '<i></i>', `<div class="t">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}<button class="zero" data-k="0">0</button><button data-k="x" aria-label="Effacer le dernier chiffre">←</button></div>`).replace('inputmode="numeric"', 'inputmode="none"'), js: codeJs,
      css: `
.o { width: 100%; max-width: 280px; }
label { display: block; text-align: center; font-weight: 600; }${CACHE}
.d { display: flex; justify-content: center; gap: 12px; padding: 14px 0; }
.d i { display: grid; place-items: center; width: 24px; height: 30px; font-style: normal; font-size: 24px; font-weight: 700; }
.d i[data-on] { animation: perce 200ms var(--ease); }
@keyframes perce { from { scale: .25; } }
.d i:not([data-on])::before { content: ""; width: 12px; height: 12px; border: 2px solid var(--muted); border-radius: 50%; }
.z:focus-within i[data-ici]::before { background: var(--accent); border-color: var(--accent); }
.t { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5px; background: var(--line); border: 1.5px solid var(--line); border-radius: calc(var(--r) * 2); overflow: hidden; }
.t button { height: 50px; border: 0; background: var(--surface); font-size: 21px; font-weight: 600; cursor: pointer; transition: background-color 260ms, color 260ms; }
.t button:active { background: var(--ink); color: var(--surface); transition: none; }
.t button:focus-visible { outline-offset: -4px; }
.zero { grid-column: span 2; }
.s { margin: 10px 0 0; text-align: center; font-size: 14px; color: var(--muted); }
[data-e=verif] .t { opacity: .5; }
[data-e=bon] .t button { background: var(--ok); color: var(--surface); }
[data-e=faux] .d { color: var(--alert); animation: non 380ms; }
[data-e=faux] .s { color: var(--alert); }
@keyframes non { 25% { translate: -8px; } 50% { translate: 7px; } 75% { translate: -4px; } }${calme('.o')}`,
    },
    {
      id: 'volets', name: 'Volets', idea: 'Deux blocs de trois, comme on lit un code à voix haute ; chaque chiffre bascule comme au tableau des départs.',
      html: codeHtml('co6'), js: codeJs,
      css: `
.o { width: 100%; }
label { font-weight: 600; }${CACHE}
.d { display: grid; grid-template-columns: repeat(6, 1fr); column-gap: 6px; margin: 10px 0; perspective: 500px; }
.d i { position: relative; display: grid; place-items: center; height: 72px; background: var(--ink); color: var(--surface); font-style: normal; font-size: 36px; font-weight: 700; border-radius: var(--r); }
.d i:nth-child(3) { margin-right: 8px; }
.d i:nth-child(4) { margin-left: 8px; }
.d i::after { content: ""; position: absolute; inset: 50% 0 auto; height: 2px; margin-top: -1px; background: var(--surface); opacity: .55; }
.d i[data-on] { transform-origin: 50% 0; animation: bascule 320ms cubic-bezier(.3, 1.3, .6, 1); }
.z:focus-within i[data-ici]::before { content: ""; width: 24px; height: 5px; margin-top: 34px; background: var(--surface); animation: bat 1s steps(2, jump-none) infinite; }
.s { margin: 0; font-size: 14px; color: var(--muted); }
[data-e=bon] .d i { background: var(--ok); }
[data-e=faux] .d i { background: var(--alert); color: var(--alert-ink); }
[data-e=faux] .s { color: var(--alert); }
@keyframes bascule { from { transform: rotateX(-88deg); } }
@keyframes bat { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .d i[data-on], .z:focus-within i[data-ici]::before { animation: none; } }`,
    },
    {
      id: 'mesure', name: 'Trait en six', idea: 'Un champ ordinaire dont le trait avance d’un sixième par chiffre, puis file pendant la vérification.',
      html: codeHtml('co7'), js: codeJs,
      css: `
.o { --n: 0; width: 100%; }
label { font-size: 15px; color: var(--muted); }
.z { position: relative; overflow: hidden; }
.z { container-type: inline-size; }
input { --pas: calc((100cqw + 8px) / 6); width: 100%; height: 60px; padding: 0 0 0 calc((var(--pas) - 8px - 1ch) / 2); border: 0; background: none; font-size: 30px; font-weight: 700; letter-spacing: calc(var(--pas) - 1ch); font-variant-numeric: tabular-nums; }
input:focus { outline: 0; }
.d { height: 6px; background: var(--line); font-size: 0; mask: linear-gradient(90deg, var(--ink) calc(100% - 8px), transparent 0) 0 0 / calc((100% + 8px) / 6) 100%; }
.d::before { content: ""; display: block; height: 100%; background: var(--accent); transform: scaleX(calc(var(--n) / 6)); transform-origin: 0 0; transition: transform 240ms var(--ease), background-color 200ms; }
.d i { position: absolute; }
.z:focus-within .d { box-shadow: inset 0 -2px 0 var(--ink); }
[data-e=verif] .d::before { animation: file 900ms linear; }
[data-e=bon] .d::before { background: var(--ok); }
[data-e=faux] .d::before { background: var(--alert); }
.s { margin: 8px 0 0; font-size: 14px; color: var(--muted); }
[data-e=faux] .s { color: var(--alert); }
[data-e=bon] .s { color: var(--ink); font-weight: 600; }
@keyframes file { from { transform: translateX(-100%); } to { transform: translateX(100%); } }${calme('.o')}`,
    },
  ],
};

const date = {
  id: 'date', name: 'Date', size: 'm',
  spec: 'Champ date ordinaire, qui ouvre le calendrier du navigateur.',
  trigger: 'change de jour, à la souris puis avec les flèches du clavier',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Le champ date du navigateur.',
      html: `<div class="f"><label for="da0">Prévue le</label><div class="c"><input id="da0" type="date" lang="fr" value="2026-12-26"><span aria-hidden="true">26/12/2026</span></div></div>`,
      js(root) {
        const q = root.querySelector('input'), t = root.querySelector('span');
        q.addEventListener('input', () => { t.textContent = q.value ? q.value.split('-').reverse().join('/') : 'jj/mm/aaaa'; });
      },
      css: `
.f { display: grid; gap: 4px; width: 100%; }
label { font-size: 14px; font-weight: 600; }
input { width: 100%; height: 44px; padding: 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; border-color: var(--accent); }
.c { position: relative; }
.c span { position: absolute; left: 13px; top: 50%; translate: 0 -50%; pointer-events: none; }
input:not(:focus)::-webkit-datetime-edit { opacity: 0; }
input:focus + span { display: none; }`,
    },
    {
      id: 'semaine', name: 'Sept jours', idea: 'La semaine est déjà là : un seul toucher suffit, et le bloc glisse jusqu’au jour choisi.',
      html: `<div class="f"><div class="h"><button class="n" data-d="-7" aria-label="Semaine précédente">←</button><b aria-live="polite"></b><button class="n" data-d="7" aria-label="Semaine suivante">→</button></div><div class="s" role="radiogroup" aria-label="Jour"><i aria-hidden="true"></i></div></div>`,
      css: `
.f { width: 100%; }
.h { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.n { width: 44px; height: 44px; border: 0; border-radius: var(--r); background: none; font-size: 19px; cursor: pointer; }
.n:hover { background: var(--sunken); }
.s { position: relative; display: grid; grid-template-columns: repeat(7, 1fr); padding: 4px; border-radius: calc(var(--r) + 4px); background: var(--sunken); }
.s i { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / 7); border-radius: var(--r); background: var(--accent); transform: translateX(calc(var(--i, 0) * 100%)); transition: transform 300ms var(--ease), opacity 160ms; }
.s i[data-loin] { opacity: 0; }
.s button { position: relative; display: grid; justify-items: center; gap: 2px; padding: 9px 0; border: 0; border-radius: var(--r); background: none; font-size: 14px; cursor: pointer; transition: color 160ms; }
.s button b { font-size: 20px; line-height: 1.2; }
.s button[aria-checked=true] { color: var(--accent-ink); animation: couvre 140ms 90ms backwards; }
@keyframes couvre { from { color: var(--ink); } }${calme('.f')}`,
      js(root) {
        const s = root.querySelector('.s'), bloc = s.querySelector('i'), titre = root.querySelector('.h b');
        const jour = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
        const dit = (d, o) => new Intl.DateTimeFormat('fr', o).format(d);
        let choix = jour(new Date(), 2);
        let lundi = jour(choix, -((choix.getDay() + 6) % 7));
        const peint = (focus) => {
          const j = [...Array(7)].map((_, i) => jour(lundi, i));
          const [a, z] = [j[0], j[6]];
          titre.textContent = a.getMonth() === z.getMonth() ? dit(a, { month: 'long', year: 'numeric' }) : a.getFullYear() === z.getFullYear() ? `${dit(a, { month: 'long' })} – ${dit(z, { month: 'long', year: 'numeric' })}` : `${dit(a, { month: 'short', year: 'numeric' })} – ${dit(z, { month: 'short', year: 'numeric' })}`;
          const k = j.findIndex((d) => +d === +choix);
          bloc.toggleAttribute('data-loin', k < 0);
          if (k >= 0) bloc.style.setProperty('--i', k);
          s.querySelectorAll('button').forEach((b) => b.remove());
          j.forEach((d, i) => {
            const b = document.createElement('button');
            b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i === k); b.setAttribute('aria-label', dit(d, { weekday: 'long', day: 'numeric', month: 'long' }));
            b.tabIndex = i === Math.max(k, 0) ? 0 : -1;
            const n = document.createElement('b'); n.textContent = d.getDate();
            b.append(dit(d, { weekday: 'short' }).slice(0, 3), n);
            b.addEventListener('click', () => { choix = d; peint(true); });
            s.append(b);
            if (focus && i === k) b.focus();
          });
        };
        root.querySelectorAll('.n').forEach((b) => b.addEventListener('click', () => { lundi = jour(lundi, +b.dataset.d); peint(); }));
        s.addEventListener('keydown', (e) => {
          const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
          if (!d) return;
          e.preventDefault(); choix = jour(choix, d); lundi = jour(choix, -((choix.getDay() + 6) % 7)); peint(true);
        });
        peint();
      },
    },
    {
      id: 'mois', name: 'Petit mois', idea: 'Le mois entier sans rien ouvrir ; le jour choisi est entouré au stylo.',
      html: `<div class="f"><div class="h"><button data-m="-1" aria-label="Mois précédent">‹</button><b aria-live="polite"></b><button data-m="1" aria-label="Mois suivant">›</button></div><div class="j" aria-hidden="true"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="g" role="group" aria-label="Jours du mois"></div></div>`,
      css: `
.f { width: 100%; max-width: 330px; }
.h { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid var(--ink); }
.h b { font-size: 18px; }
.h button { width: 44px; height: 44px; border: 0; background: none; font-size: 26px; cursor: pointer; }
.j, .g { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; }
.j { padding: 6px 0; font-size: 13px; color: var(--muted); }
.g { min-height: 264px; align-content: start; }
.g button { position: relative; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; font-variant-numeric: tabular-nums; }
.g button:hover { background: var(--sunken); }
.g button:focus-visible { outline-offset: -3px; }
.g [data-passe] { color: var(--muted); }
.g [aria-current] { text-decoration: underline 2px; text-underline-offset: 4px; }
.g [aria-pressed=true] { font-weight: 800; }
.g svg { position: absolute; inset: 0 0 0 50%; width: 46px; height: 44px; margin-left: -23px; fill: none; stroke: var(--accent); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1; animation: stylo 480ms var(--ease) backwards; }
@keyframes stylo { from { stroke-dashoffset: 1; } }${calme('.f')}`,
      js(root) {
        const g = root.querySelector('.g'), titre = root.querySelector('.h b');
        const jour = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
        const auj = jour(new Date(), 0);
        let choix = jour(auj, 4), vu = new Date(choix.getFullYear(), choix.getMonth(), 1);
        const peint = (focus) => {
          titre.textContent = new Intl.DateTimeFormat('fr', { month: 'long', year: 'numeric' }).format(vu);
          g.replaceChildren();
          const n = new Date(vu.getFullYear(), vu.getMonth() + 1, 0).getDate();
          for (let i = 0; i < n; i++) {
            const d = jour(vu, i), b = document.createElement('button'), on = +d === +choix;
            b.textContent = i + 1;
            if (!i) b.style.gridColumnStart = ((d.getDay() + 6) % 7) + 1;
            b.setAttribute('aria-label', new Intl.DateTimeFormat('fr', { weekday: 'long', day: 'numeric', month: 'long' }).format(d));
            b.setAttribute('aria-pressed', on);
            b.tabIndex = on || (!i && choix.getMonth() !== vu.getMonth()) ? 0 : -1;
            b.toggleAttribute('data-passe', d < auj);
            if (+d === +auj) b.setAttribute('aria-current', 'date');
            if (on) b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 46 44" aria-hidden="true"><path pathLength="1" d="M31 7C20 1 5 9 5 22s13 18 24 15 15-16 9-25S21 3 13 9"/></svg>');
            b.addEventListener('click', () => { choix = d; peint(true); });
            g.append(b);
            if (focus && on) b.focus();
          }
        };
        root.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { vu = new Date(vu.getFullYear(), vu.getMonth() + +b.dataset.m, 1); peint(); }));
        g.addEventListener('keydown', (e) => {
          const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
          if (!d) return;
          e.preventDefault(); choix = jour(choix, d); vu = new Date(choix.getFullYear(), choix.getMonth(), 1); peint(true);
        });
        peint();
      },
    },
    {
      id: 'mots', name: 'En mots', idea: 'On choisit « demain » ou « samedi », comme on le dirait ; la date exacte s’écrit en grand.',
      html: `<div class="f"><p class="g" aria-live="polite"></p><div class="k" role="group" aria-label="Quand"><button data-n="0">Ce soir</button><button data-n="1">Demain</button><button data-j="6">Samedi</button><button data-j="0">Dimanche</button><label>Autre<input type="date" aria-label="Autre date"></label></div></div>`,
      css: `
.f { width: 100%; }
.g { margin: 0 0 14px; min-height: 2.2em; font-size: 30px; font-weight: 700; line-height: 1.1; letter-spacing: -.02em; overflow: hidden; }
.g span { display: inline-block; animation: leve 340ms var(--ease) backwards; }
.g span:nth-child(2) { animation-delay: 45ms; }
.g span:nth-child(3) { animation-delay: 90ms; }
.k { display: flex; flex-wrap: wrap; gap: 0 20px; border-top: 1px solid var(--line); }
.k button, .k label { position: relative; display: grid; place-items: center; min-height: 48px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; }
.k :is(button, label)::before { content: ""; position: absolute; top: -1px; left: 0; right: 0; height: 4px; background: var(--ink); transform: scaleX(0); transition: transform 240ms var(--ease); }
.k [aria-pressed=true]::before { transform: none; }
.k button[aria-pressed=false], .k label:not([aria-pressed=true]) { color: var(--muted); font-weight: 500; }
.k input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
.k input::-webkit-calendar-picker-indicator { position: absolute; inset: 0; width: 100%; height: 100%; cursor: pointer; }
.k label:focus-within { outline: 3px solid var(--accent); }
@keyframes leve { from { transform: translateY(110%); } }${calme('.f')}`,
      js(root) {
        const g = root.querySelector('.g'), tous = [...root.querySelectorAll('.k > *')], autre = root.querySelector('input'), auj = new Date();
        const jour = (n) => new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + n);
        const choisir = (b, d) => {
          tous.forEach((x) => x.setAttribute('aria-pressed', x === b));
          g.replaceChildren(...new Intl.DateTimeFormat('fr', { weekday: 'long', day: 'numeric', month: 'long' }).format(d).replace(/ 1 /, ' 1er ').split(' ').flatMap((m) => { const s = document.createElement('span'); s.textContent = m; return [s, ' ']; }));
        };
        tous.slice(0, 4).forEach((b) => b.addEventListener('click', () => choisir(b, jour(b.dataset.n ? +b.dataset.n : ((+b.dataset.j - auj.getDay() + 7) % 7) || 7))));
        autre.addEventListener('change', () => { if (autre.value) choisir(autre.parentNode, new Date(`${autre.value}T12:00`)); });
        tous[2].click();
      },
    },
    {
      id: 'ephemeride', name: 'Éphéméride', idea: 'Le bloc du calendrier mural : on arrache la feuille pour passer au lendemain.',
      html: `<div class="f"><button data-d="-1" aria-label="Jour précédent">←</button><div class="b" role="spinbutton" tabindex="0" aria-label="Jour" aria-valuenow="0"><div class="p"></div></div><button data-d="1" aria-label="Jour suivant">→</button></div>`,
      css: `
.f { display: flex; align-items: center; gap: 12px; }
.f > button { width: 48px; height: 48px; border: 1.5px solid var(--ink); border-radius: 50%; background: none; font-size: 19px; cursor: pointer; }
.b { position: relative; width: 150px; height: 190px; border-radius: var(--r); perspective: 700px; background: linear-gradient(var(--line), var(--line)) 50% calc(100% - 3px) / calc(100% - 8px) 1.5px no-repeat, linear-gradient(var(--line), var(--line)) 50% 100% / calc(100% - 16px) 1.5px no-repeat; }
.p { position: absolute; inset: 0 0 7px; display: grid; justify-items: center; align-content: space-between; padding-bottom: 12px; border: 1.5px solid var(--ink); border-radius: var(--r); background: var(--surface); overflow: hidden; }
.p span:first-child { width: 100%; padding: 7px 0; text-align: center; font-size: 15px; font-weight: 700; background: var(--alert); color: var(--alert-ink); }
.p b { font-size: 76px; line-height: 1; letter-spacing: -.04em; }
.p span:last-child { font-size: 15px; }
.p[data-part] { z-index: 1; animation: arrache 420ms cubic-bezier(.5, 0, .8, .5) forwards; }
.p[data-vient] { z-index: 1; animation: arrache 380ms cubic-bezier(.3, .6, .4, 1) reverse backwards; }
@keyframes arrache { 25% { transform: rotate(-3deg) translateY(4px); } 75% { opacity: 1; } to { transform: rotate(16deg) translate(40px, 170px); opacity: 0; } }${calme('.f')}`,
      js(root) {
        const b = root.querySelector('.b'), auj = new Date();
        let n = 4;
        const feuille = () => {
          const d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + n), p = document.createElement('div');
          p.className = 'p';
          for (const [t, o] of [['span', { month: 'long' }], ['b', { day: 'numeric' }], ['span', { weekday: 'long' }]]) { const e = document.createElement(t); e.textContent = new Intl.DateTimeFormat('fr', o).format(d); p.append(e); }
          b.setAttribute('aria-valuenow', n);
          b.setAttribute('aria-valuetext', new Intl.DateTimeFormat('fr', { weekday: 'long', day: 'numeric', month: 'long' }).format(d));
          return p;
        };
        const va = (d) => {
          // A second press in mid-flight: keep the sheet on show, drop the others.
          const avant = [...b.children].filter((x) => !('part' in x.dataset)).at(-1);
          [...b.children].forEach((x) => x !== avant && x.remove());
          delete avant.dataset.vient;
          n += d;
          const p = feuille();
          if (d > 0) { b.prepend(p); avant.dataset.part = ''; avant.onanimationend = () => avant.remove(); }
          else { p.dataset.vient = ''; b.append(p); p.onanimationend = () => { delete p.dataset.vient; [...b.children].forEach((x) => x !== p && x.remove()); }; }
        };
        b.replaceChildren(feuille());
        root.querySelectorAll('[data-d]').forEach((x) => x.addEventListener('click', () => va(+x.dataset.d)));
        b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); va(d); } });
      },
    },
    {
      id: 'ecrite', name: 'Écrite', idea: 'On tape « samedi prochain » ou « dans 3 jours » : la date comprise s’affiche aussitôt à côté.',
      html: `<div class="f"><label for="da5">Prévue</label><div class="c"><input id="da5" value="samedi" autocomplete="off" aria-describedby="da5-r"><output id="da5-r" for="da5"></output></div><p>Essaie : demain, mardi prochain, dans 3 jours, le 14</p></div>`,
      css: `
.f { width: 100%; }
label { font-size: 15px; font-weight: 600; }
.c { display: flex; margin: 6px 0 8px; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.c:focus-within { outline: 3px solid var(--accent); outline-offset: 1px; }
input { flex: 1; width: 0; min-width: 0; height: 52px; padding: 0 14px; border: 0; background: none; font-size: 18px; }
input:focus { outline: 0; }
output { display: grid; place-items: center; padding: 0 14px; background: var(--ink); color: var(--surface); font-weight: 700; white-space: nowrap; transition: background-color 160ms, color 160ms; }
output[data-neuf] { animation: claque 220ms cubic-bezier(.2, 1.6, .5, 1); }
.c[data-flou] output { background: var(--sunken); color: var(--muted); font-weight: 500; }
p { margin: 0; font-size: 14px; color: var(--muted); }
@keyframes claque { from { transform: translateX(100%); } }${calme('.f')}`,
      js(root) {
        const q = root.querySelector('input'), c = root.querySelector('.c'), o = root.querySelector('output'), auj = new Date();
        const J = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
        const jour = (n) => new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + n);
        const lit = (t) => {
          let m;
          if (/^(ce soir|aujourd)/.test(t)) return jour(0);
          if (/^apr[eè]s[- ]demain/.test(t)) return jour(2);
          if (/^demain/.test(t)) return jour(1);
          if ((m = t.match(/^dans (\d+) (jour|semaine)/))) return jour(m[1] * (m[2] === 'jour' ? 1 : 7));
          const k = J.findIndex((x) => t.startsWith(x));
          if (k >= 0) return jour((((k - auj.getDay() + 7) % 7) || 7) + (/prochain/.test(t) && (k - auj.getDay() + 7) % 7 > 0 && (k + 6) % 7 > (auj.getDay() + 6) % 7 ? 7 : 0));
          if ((m = t.match(/^(?:le )?(\d{1,2})$/)) && m[1] > 0 && m[1] < 32) { const d = new Date(auj.getFullYear(), auj.getMonth() + (m[1] < auj.getDate() ? 1 : 0), m[1]); return d; }
          return null;
        };
        let vu;
        const suit = () => {
          const d = lit(q.value.trim().toLowerCase()), t = d ? new Intl.DateTimeFormat('fr', { weekday: 'short', day: 'numeric', month: 'short' }).format(d).replace(/ 1 /, ' 1er ') : 'Quel jour ?';
          c.toggleAttribute('data-flou', !d);
          if (t !== vu) { vu = t; o.textContent = t; delete o.dataset.neuf; o.offsetWidth; o.dataset.neuf = ''; }
        };
        q.addEventListener('input', suit);
        suit();
      },
    },
    {
      id: 'tambours', name: 'Tambours', idea: 'Deux colonnes qu’on fait défiler du pouce ; elles s’arrêtent net sur une valeur.',
      html: `<div class="f"><div class="t" tabindex="0" role="listbox" aria-label="Jour"></div><div class="t" tabindex="0" role="listbox" aria-label="Créneau"></div><output class="sr" aria-live="polite"></output></div>`,
      css: `
.f { position: relative; display: grid; grid-template-columns: 2.2fr 1fr; width: 100%; height: 220px; }
.f::before { content: ""; position: absolute; inset: 88px 0 auto; height: 44px; border-block: 2px solid var(--ink); pointer-events: none; }
.t { overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: none; padding: 88px 0; mask: linear-gradient(transparent, black 40% 60%, transparent); overscroll-behavior: contain; }
.t:focus-visible { outline-offset: -3px; }
.t::-webkit-scrollbar { display: none; }
.t div { display: grid; align-items: center; height: 44px; padding: 0 12px; scroll-snap-align: center; font-size: 17px; color: var(--muted); cursor: pointer; transition: font-size 160ms var(--ease), color 160ms; }
.t [aria-selected=true] { color: var(--ink); font-size: 21px; font-weight: 700; }${SR}${calme('.f')}`,
      js(root) {
        const [a, b] = root.querySelectorAll('.t'), o = root.querySelector('output'), auj = new Date();
        const mots = [[...Array(21)].map((_, i) => (i ? new Intl.DateTimeFormat('fr', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + i)).replace(/ 1 /, ' 1er ') : 'Aujourd’hui')), ['Midi', 'Goûter', 'Soir']];
        const doux = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
        [a, b].forEach((t, k) => {
          mots[k].forEach((m, i) => { const d = document.createElement('div'); d.setAttribute('role', 'option'); d.id = `tb${k}-${i}`; d.textContent = m; d.addEventListener('click', () => t.scrollTo({ top: i * 44, behavior: doux })); t.append(d); });
          let vu = -1;
          const suit = () => {
            const i = Math.max(0, Math.min(mots[k].length - 1, Math.round(t.scrollTop / 44)));
            if (i === vu) return;
            vu = i;
            [...t.children].forEach((x, n) => x.setAttribute('aria-selected', n === i));
            t.setAttribute('aria-activedescendant', `tb${k}-${i}`);
            o.textContent = [a, b].map((x) => x.querySelector('[aria-selected=true]')?.textContent).filter(Boolean).join(', ');
          };
          t.addEventListener('scroll', suit);
          t.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); t.scrollTo({ top: (vu + d) * 44, behavior: doux }); } });
          t.scrollTop = k ? 88 : 176;
          suit();
        });
      },
    },
    {
      id: 'dans', name: 'Dans combien de jours', idea: 'Une règle de deux semaines pour les dates limites : on lit l’écart avant de lire la date.',
      html: `<div class="f"><p><b></b> <span></span></p><div class="z"><input type="range" min="0" max="14" value="3" aria-label="À consommer dans"><div class="g" aria-hidden="true">${'<i></i>'.repeat(15)}</div></div></div>`,
      css: `
.f { --i: 3; width: 100%; }
p { display: flex; align-items: baseline; justify-content: space-between; margin: 0; }
p b { font-size: 26px; letter-spacing: -.01em; }
p span { color: var(--muted); }
.z { position: relative; height: 64px; }
.g { position: absolute; inset: 0; display: flex; justify-content: space-between; align-items: end; pointer-events: none; }
.g i { width: 4px; height: 16px; background: var(--line); transition: height 260ms var(--ease), background-color 160ms; }
.g i:nth-child(7n + 1) { height: 24px; }
.g i[data-sur] { background: var(--ink); }
.g i[data-ici] { height: 52px; background: var(--accent); }
.f[data-presse] .g i[data-ici], .f[data-presse] .g i[data-sur] { background: var(--alert); }
input { position: absolute; inset: 0 -8px; width: calc(100% + 16px); height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
.z:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 6px; border-radius: var(--r); }${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), q = root.querySelector('input'), b = root.querySelector('b'), s = root.querySelector('span'), t = [...root.querySelectorAll('.g i')], auj = new Date();
        const suit = () => {
          const n = +q.value;
          t.forEach((x, i) => { x.toggleAttribute('data-sur', i < n); x.toggleAttribute('data-ici', i === n); });
          f.toggleAttribute('data-presse', n < 3);
          b.textContent = n === 0 ? 'Aujourd’hui' : n === 1 ? 'Demain' : `Dans ${n} jours`;
          s.textContent = new Intl.DateTimeFormat('fr', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + n)).replace(/ 1 /, ' 1er ');
          q.setAttribute('aria-valuetext', `${b.textContent}, ${s.textContent}`);
        };
        q.addEventListener('input', suit);
        suit();
      },
    },
  ],
};

const nombre = {
  id: 'nombre', name: 'Nombre et unité', size: 'm',
  spec: 'Un champ nombre, et une liste déroulante pour l’unité à côté.',
  trigger: 'change la quantité, puis l’unité',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Un champ et une liste côte à côte.',
      html: `<div class="f"><label>Quantité<input type="number" min="0" step="10" value="250" inputmode="decimal"></label><label>Unité<select><option>g</option><option>kg</option><option>cl</option><option>pièces</option></select></label></div>`,
      css: `
.f { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; }
label { display: grid; gap: 4px; font-size: 14px; font-weight: 600; }
input, select { width: 100%; height: 44px; padding: 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); font-size: 16px; font-weight: 400; }
input:focus, select:focus { outline: 3px solid var(--accent); outline-offset: 0; border-color: var(--accent); }`,
    },
    {
      id: 'pas', name: 'Moins et plus', idea: 'Deux grosses touches de chaque côté ; le chiffre roule vers le haut ou vers le bas.',
      html: `<div class="f"><button data-d="-50" aria-label="50 g de moins">−</button><div class="v" role="spinbutton" tabindex="0" aria-label="Poids du colis, en grammes" aria-valuemin="0" aria-valuemax="2000" aria-valuenow="250"><span class="n"><b>250</b></span> g</div><button data-d="50" aria-label="50 g de plus">+</button></div>`,
      css: `
.f { display: grid; grid-template-columns: 64px 1fr 64px; width: 100%; max-width: 320px; height: 64px; border: 1.5px solid var(--ink); border-radius: calc(var(--r) * 2); overflow: hidden; }
button { border: 0; background: var(--ink); color: var(--surface); font-size: 27px; cursor: pointer; transition: background-color 200ms; }
button:active { background: var(--accent); color: var(--accent-ink); transition: none; }
button:disabled { opacity: .4; cursor: not-allowed; }
button:focus-visible, .v:focus-visible { outline-offset: -5px; outline-color: var(--accent); }
.v { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 19px; user-select: none; }
.n { position: relative; display: grid; height: 40px; overflow: hidden; font-size: 30px; line-height: 40px; font-variant-numeric: tabular-nums; }
.n b { grid-area: 1 / 1; text-align: right; animation: entre 260ms var(--ease); }
.n b[data-part] { animation: sort 260ms var(--ease) forwards; }
@keyframes entre { from { transform: translateY(calc(var(--s, 0) * 100%)); } }
@keyframes sort { to { transform: translateY(calc(var(--s, 0) * -100%)); } }${calme('.f')}`,
      js(root) {
        const v = root.querySelector('.v'), n = root.querySelector('.n'), bs = [...root.querySelectorAll('button')];
        let q = 250;
        const va = (d) => {
          const x = Math.max(0, Math.min(2000, q + d));
          if (x === q) return;
          n.style.setProperty('--s', Math.sign(x - q));
          q = x;
          n.querySelectorAll('[data-part]').forEach((b) => b.remove());
          const avant = n.querySelector('b'), b = document.createElement('b');
          avant.dataset.part = ''; avant.onanimationend = () => avant.remove();
          b.textContent = q; n.append(b);
          v.setAttribute('aria-valuenow', q); v.setAttribute('aria-valuetext', `${q} grammes`);
          bs[0].disabled = q <= 0; bs[1].disabled = q >= 2000;
        };
        bs.forEach((b) => b.addEventListener('click', () => va(+b.dataset.d)));
        v.addEventListener('keydown', (e) => { const d = { ArrowUp: 10, ArrowRight: 10, ArrowDown: -10, ArrowLeft: -10, PageUp: 100, PageDown: -100 }[e.key]; if (d) { e.preventDefault(); va(d); } });
      },
    },
    {
      id: 'regle', name: 'Règle', idea: 'On fait défiler une règle graduée sous une aiguille fixe : rapide pour les grandes quantités.',
      html: `<div class="f"><output></output><div class="r"><div class="g" aria-hidden="true"></div><input type="range" min="0" max="1000" step="10" value="250" aria-label="Poids du colis, en grammes"></div></div>`,
      css: `
.f { width: 100%; text-align: center; }
output { display: block; font-size: 38px; font-weight: 700; letter-spacing: -.02em; line-height: 1.1; font-variant-numeric: tabular-nums; }
.r { position: relative; height: 72px; margin-top: 10px; overflow: hidden; border-block: 1.5px solid var(--line); touch-action: none; }
.r::after { content: ""; position: absolute; left: 50%; top: 0; width: 4px; height: 44px; margin-left: -2px; background: var(--accent); pointer-events: none; }
.g { position: absolute; left: 50%; top: 0; width: 1000px; height: 100%; background: repeating-linear-gradient(90deg, var(--ink) 0 2px, transparent 2px 100px) -1px 0 / 100% 32px no-repeat, repeating-linear-gradient(90deg, var(--muted) 0 1px, transparent 1px 10px) 0 0 / 100% 16px no-repeat; transform: translateX(calc(var(--q, 250) * -1px)); transition: transform 240ms var(--ease); }
.r[data-tire] .g { transition: none; }
.g span { position: absolute; bottom: 8px; translate: -50% 0; font-size: 14px; color: var(--muted); }
.r input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.r { cursor: grab; }
.r[data-tire] { cursor: grabbing; }
.r:has(:focus-visible) { outline: 3px solid var(--accent); }${calme('.f')}`,
      js(root) {
        const q = root.querySelector('input'), g = root.querySelector('.g'), r = root.querySelector('.r'), o = root.querySelector('output');
        for (let i = 0; i <= 10; i++) { const s = document.createElement('span'); s.textContent = i * 100; s.style.left = `${i * 100}px`; g.append(s); }
        const suit = () => { g.style.setProperty('--q', q.value); o.textContent = q.value >= 1000 ? '1 kg' : `${q.value} g`; };
        let x0, v0;
        r.addEventListener('pointerdown', (e) => { try { r.setPointerCapture(e.pointerId); } catch {} x0 = e.clientX; v0 = +q.value; r.dataset.tire = ''; q.focus({ focusVisible: false }); e.preventDefault(); });
        r.addEventListener('pointermove', (e) => { if (x0 === undefined) return; q.value = v0 + x0 - e.clientX; suit(); });
        const fin = () => { x0 = undefined; delete r.dataset.tire; };
        r.addEventListener('pointerup', fin); r.addEventListener('pointercancel', fin);
        q.addEventListener('input', suit);
        suit();
      },
    },
    {
      id: 'tirer', name: 'Chiffre à tirer', idea: 'Le nombre est la commande : on le tire à droite ou à gauche, ou on clique pour l’écrire.',
      html: `<div class="f"><span class="q"><input type="number" inputmode="decimal" min="0" max="2000" value="250" aria-label="Poids du colis, en grammes"></span><button class="u" aria-label="Unité : grammes. Changer">g</button><p>Tire le nombre, ou clique pour l’écrire</p></div>`,
      css: `
.f { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0 8px; width: 100%; }
.q { position: relative; transition: transform 300ms cubic-bezier(.3, 1.8, .5, 1); }
.q::after { content: ""; position: absolute; inset: auto 0 6px; height: 4px; background: repeating-linear-gradient(90deg, var(--ink) 0 4px, transparent 4px 10px) var(--d, 0) 0; }
.f[data-tire] .q { transform: skewX(var(--k, 0deg)); transition: transform 80ms; }
.f[data-tire] .q::after { background-image: repeating-linear-gradient(90deg, var(--accent) 0 4px, transparent 4px 10px); }
input { width: 3.1ch; height: 84px; padding: 0; border: 0; background: none; font-size: 68px; font-weight: 700; letter-spacing: -.04em; text-align: right; font-variant-numeric: tabular-nums; cursor: ew-resize; touch-action: none; appearance: textfield; }
input::-webkit-inner-spin-button { display: none; }
input:focus { cursor: text; outline: 0; }
.q:focus-within { outline: 3px solid var(--accent); border-radius: var(--r); }
.u { min-width: 48px; min-height: 48px; padding: 0 10px; border: 0; background: none; font-size: 30px; color: var(--muted); text-decoration: underline 2px; text-underline-offset: 6px; cursor: pointer; }
p { flex-basis: 100%; margin: 6px 0 0; text-align: center; font-size: 14px; color: var(--muted); }${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), q = root.querySelector('input'), u = root.querySelector('.u'), U = [['g', 'grammes'], ['cl', 'centilitres'], ['ml', 'millilitres']];
        let x0, v0, dx = 0, bouge, k = 0;
        q.addEventListener('pointerdown', (e) => { if (root.activeElement === q) return; e.preventDefault(); try { q.setPointerCapture(e.pointerId); } catch {} x0 = dx = e.clientX; v0 = +q.value || 0; bouge = false; });
        q.addEventListener('pointermove', (e) => {
          if (x0 === undefined) return;
          if (Math.abs(e.clientX - x0) > 3) { bouge = true; f.dataset.tire = ''; }
          if (!bouge) return;
          q.value = Math.max(0, Math.min(2000, v0 + Math.round((e.clientX - x0) / 4) * 10));
          f.style.setProperty('--d', `${e.clientX - x0}px`);
          f.style.setProperty('--k', `${Math.max(-14, Math.min(14, dx - e.clientX))}deg`);
          dx = e.clientX;
        });
        const fin = () => { if (x0 === undefined) return; x0 = undefined; delete f.dataset.tire; if (!bouge) { q.focus(); q.select(); } };
        q.addEventListener('pointerup', fin); q.addEventListener('pointercancel', fin);
        q.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') q.blur(); });
        u.addEventListener('click', () => { k = (k + 1) % U.length; u.textContent = U[k][0]; u.setAttribute('aria-label', `Unité : ${U[k][1]}. Changer`); q.setAttribute('aria-label', `Poids du colis, en ${U[k][1]}`); });
      },
    },
    {
      id: 'convertit', name: 'Unité qui convertit', idea: 'Changer d’unité recalcule la quantité sous tes yeux : 250 g deviennent 2 sachets.',
      html: `<div class="f"><input type="number" inputmode="decimal" min="0" step="any" value="250" aria-label="Poids du colis"><div class="u" role="radiogroup" aria-label="Unité"><i aria-hidden="true"></i><button role="radio" aria-checked="true" data-g="1">g</button><button role="radio" aria-checked="false" tabindex="-1" data-g="1000">kg</button><button role="radio" aria-checked="false" tabindex="-1" data-g="125">sachets</button><button role="radio" aria-checked="false" tabindex="-1" data-g="10">lots</button></div></div>`,
      css: `
.f { width: 100%; padding: 4px; border-radius: calc(var(--r) * 2 + 4px); background: var(--sunken); }
input { width: 100%; height: 76px; padding: 0 14px; border: 0; border-radius: inherit; background: none; font-size: 42px; font-weight: 700; letter-spacing: -.02em; font-variant-numeric: tabular-nums; appearance: textfield; }
input::-webkit-inner-spin-button { display: none; }
.u { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); }
.u i { position: absolute; inset: 0 auto 0 0; width: 25%; border-radius: calc(var(--r) * 2); background: var(--surface); border: 1.5px solid var(--ink); transform: translateX(calc(var(--i, 0) * 100%)); transition: transform 360ms cubic-bezier(.3, 1.35, .5, 1); }
.u button { position: relative; height: 46px; padding: 0; border: 0; border-radius: calc(var(--r) * 2); background: none; cursor: pointer; }
.u [aria-checked=true] { font-weight: 700; }${calme('.f')}`,
      js(root) {
        const q = root.querySelector('input'), u = root.querySelector('.u'), bs = [...u.querySelectorAll('button')];
        let g = 250, k = 0, id;
        const arrondi = (x) => +x.toFixed(x < 10 ? 2 : 0);
        const va = (i) => {
          if (i === k) return;
          const de = +q.value || 0;
          k = i;
          const a = arrondi(g / bs[k].dataset.g), t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 380;
          bs.forEach((b, n) => { b.setAttribute('aria-checked', n === k); b.tabIndex = n === k ? 0 : -1; });
          u.style.setProperty('--i', k);
          cancelAnimationFrame(id);
          const pas = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / D)), e = 1 - (1 - p) ** 3; q.value = p < 1 ? +(de + (a - de) * e).toFixed(a < 10 ? 1 : 0) : a; if (p < 1) id = requestAnimationFrame(pas); };
          id = requestAnimationFrame(pas);
        };
        bs.forEach((b, i) => b.addEventListener('click', () => va(i)));
        u.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); va((k + d + 4) % 4); bs[k].focus(); } });
        q.addEventListener('input', () => { cancelAnimationFrame(id); g = (+q.value || 0) * bs[k].dataset.g; });
        return () => cancelAnimationFrame(id);
      },
    },
    {
      id: 'poids', name: 'Poids de balance', idea: 'On pose des poids sur le plateau, il s’enfonce et fait la somme. On retire un poids en le touchant.',
      html: `<div class="f"><div class="p" role="group" aria-label="Poids posés"></div><output aria-live="polite"></output><div class="k" role="group" aria-label="Ajouter"><button data-g="500">500</button><button data-g="100">100</button><button data-g="50">50</button><button data-g="10">10</button></div></div>`,
      css: `
.f { width: 100%; }
.p { display: flex; align-items: end; justify-content: center; gap: 3px; height: 92px; border-bottom: 5px solid var(--ink); border-radius: 0 0 4px 4px; }
.p[data-pose] { animation: plie 380ms cubic-bezier(.3, 1.6, .5, 1); }
.p button { display: grid; place-items: center; min-width: 44px; width: calc(40px + var(--g) * .06px); height: calc(44px + var(--g) * .07px); padding: 0; border: 0; border-radius: 5px 5px 0 0; background: var(--accent); color: var(--accent-ink); font-size: 13px; font-weight: 700; cursor: pointer; animation: tombe 320ms cubic-bezier(.5, 0, .9, .6); }
output { display: block; margin: 8px 0 12px; text-align: center; font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; }
.k { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.k button { height: 48px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 700; cursor: pointer; }
.k button::before { content: "+ "; font-weight: 400; }
.k button:active { translate: 0 2px; }
.k button:disabled { opacity: .5; cursor: not-allowed; }
@keyframes tombe { from { transform: translateY(-90px); opacity: 0; } }
@keyframes plie { 40% { transform: translateY(7px); } }${calme('.f')}`,
      js(root) {
        const p = root.querySelector('.p'), o = root.querySelector('output'), ks = [...root.querySelectorAll('.k button')];
        let timer;
        const somme = () => {
          const n = [...p.children].reduce((a, b) => a + +b.dataset.g, 0);
          o.textContent = n >= 1000 ? `${(n / 1000).toLocaleString('fr')} kg` : `${n} g`;
          ks.forEach((b) => { b.disabled = p.children.length >= 6; });
        };
        const pose = (g, anime = true) => {
          const b = document.createElement('button');
          b.dataset.g = g; b.textContent = g; b.style.setProperty('--g', g); b.setAttribute('aria-label', `Retirer ${g} grammes`);
          if (!anime) b.style.animation = 'none';
          b.addEventListener('click', () => { const suivant = b.nextElementSibling || b.previousElementSibling || ks[0]; b.remove(); somme(); suivant.focus({ focusVisible: false }); });
          const apres = [...p.children].find((x) => +x.dataset.g < g);
          p.insertBefore(b, apres || null);
          somme();
          if (anime) { delete p.dataset.pose; clearTimeout(timer); timer = setTimeout(() => { p.dataset.pose = ''; }, 280); }
        };
        ks.forEach((b) => b.addEventListener('click', () => pose(+b.dataset.g)));
        [100, 100, 50].forEach((g) => pose(g, false));
        return () => clearTimeout(timer);
      },
    },
    {
      id: 'seul', name: 'Un seul champ', idea: 'On écrit « 250 g » d’un trait ; l’unité reconnue se détache en étiquette. Le plus rapide au clavier.',
      html: `<div class="f"><label for="no6">Poids du colis</label><div class="c"><input id="no6" value="250 g" autocomplete="off" aria-describedby="no6-u"><span class="u" id="no6-u" aria-live="polite"></span></div></div>`,
      css: `
.f { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 14px; width: 100%; }
label { font-size: 18px; font-weight: 700; }
.c { display: flex; align-items: center; height: 52px; padding: 0 8px 0 14px; border-bottom: 2.5px solid var(--ink); background: var(--sunken); }
.c:focus-within { outline: 3px solid var(--accent); }
input { flex: 1; width: 0; min-width: 0; height: 100%; padding: 0; border: 0; background: none; font-size: 18px; }
input:focus { outline: 0; }
.u { padding: 5px 11px; border-radius: 99px; background: var(--ink); color: var(--surface); font-size: 14px; font-weight: 600; white-space: nowrap; }
.u[data-neuf] { animation: detache 320ms var(--ease); }
.u[data-flou] { background: none; color: var(--muted); font-weight: 400; box-shadow: inset 0 0 0 1.5px var(--line); }
@keyframes detache { from { transform: translateX(-90px) scaleX(.6); opacity: 0; } }${calme('.f')}`,
      js(root) {
        const q = root.querySelector('input'), u = root.querySelector('.u');
        const U = [[/^(g|gr|grammes?)$/, 'grammes'], [/^(kg|kilos?)$/, 'kilos'], [/^cl$/, 'centilitres'], [/^ml$/, 'millilitres'], [/^(l|litres?)$/, 'litres'], [/^(lots?)$/, 'lots'], [/^(p|pi[eè]ces?)$/, 'pièces']];
        let vu;
        const suit = () => {
          const m = q.value.trim().toLowerCase().match(/^(\d+(?:[.,/]\d+)?)\s*(.*)$/);
          const t = !m ? 'Un nombre ?' : !m[2] ? 'pièces' : U.find(([r]) => r.test(m[2]))?.[1] || 'Quelle unité ?';
          u.toggleAttribute('data-flou', t.endsWith('?'));
          if (t !== vu) { vu = t; u.textContent = t; delete u.dataset.neuf; u.offsetWidth; u.dataset.neuf = ''; }
        };
        q.addEventListener('input', suit);
        suit();
      },
    },
    {
      id: 'jauge', name: 'Jauge', idea: 'Pour les volumes : on tire le niveau dans la jauge, et la quantité se lit sur la graduation.',
      html: `<div class="f"><div class="v"><i></i><input type="range" min="0" max="50" value="25" aria-label="Encre, en centilitres" aria-orientation="vertical"><span class="g" aria-hidden="true"><b>50</b><b>40</b><b>30</b><b>20</b><b>10</b></span></div><p><output>25</output> cl<small></small></p></div>`,
      css: `
.f { display: flex; align-items: center; justify-content: center; gap: 28px; width: 100%; }
.v { position: relative; width: 128px; height: 200px; border: 3px solid var(--ink); border-top: 0; border-radius: 4px 4px 18px 18px; overflow: hidden; }
.v i { position: absolute; inset: 0; background: color-mix(in srgb, var(--accent) 34%, var(--surface)); border-top: 4px solid var(--accent); transform: translateY(calc(100% - var(--p, 50) * 1%)); transition: transform 420ms cubic-bezier(.3, 1.4, .5, 1); }
.v[data-tire] i { transition-duration: 80ms; }
.g { position: absolute; inset: 0 0 0 auto; pointer-events: none; }
.g b { position: absolute; right: 0; display: flex; align-items: center; gap: 6px; translate: 0 50%; font-size: 14px; font-weight: 600; }
.g b::after { content: ""; width: 16px; height: 2px; background: var(--ink); }
.g b:nth-child(1) { display: none; }
.g b:nth-child(2) { bottom: 80%; }
.g b:nth-child(3) { bottom: 60%; }
.g b:nth-child(4) { bottom: 40%; }
.g b:nth-child(5) { bottom: 20%; }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; writing-mode: vertical-lr; direction: rtl; cursor: ns-resize; touch-action: none; }
.v:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 3px; }
p { margin: 0; min-width: 104px; font-size: 20px; }
output { font-size: 46px; font-weight: 700; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
small { display: block; font-size: 14px; color: var(--muted); }${calme('.f')}`,
      js(root) {
        const v = root.querySelector('.v'), q = root.querySelector('input'), o = root.querySelector('output'), s = root.querySelector('small');
        const suit = () => { const n = +q.value; v.style.setProperty('--p', n * 2); o.textContent = n; s.textContent = n < 4 ? 'presque vide' : `environ ${n < 19 ? 'un petit' : n < 32 ? 'un grand' : 'deux'} flacon${n < 32 ? '' : 's'}`; q.setAttribute('aria-valuetext', `${n} centilitres`); };
        q.addEventListener('pointerdown', () => { v.dataset.tire = ''; });
        q.addEventListener('pointerup', () => { delete v.dataset.tire; });
        q.addEventListener('input', suit);
        suit();
      },
    },
  ],
};

const RAYONS = ['Papeterie', 'Impression', 'Mobilier', 'Informatique', 'Entretien', 'Accueil'];
const menuHtml = (p, { plus = '', avant = '', choisi = 2 } = {}) => `<div class="m">${avant}<button class="b" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${p}-l" aria-label="Catégorie"><span class="v">${RAYONS[choisi]}</span><i class="c" aria-hidden="true"></i></button>${plus}<div class="l"><ul id="${p}-l" role="listbox" aria-label="Catégorie">${RAYONS.map((r, i) => `<li role="option" id="${p}-${i}" aria-selected="${i === choisi}">${r}</li>`).join('')}</ul></div></div>`;
// Focus stays on the button: arrows, Home, End, first letter, Enter, Escape.
function menuJs(root) {
  const m = root.querySelector('.m'), b = m.querySelector('.b'), v = m.querySelector('.v'), l = m.querySelector('.l'), o = [...m.querySelectorAll('[role=option]')];
  let i = o.findIndex((x) => x.getAttribute('aria-selected') === 'true'), ouvert = false;
  const vise = (n) => {
    i = (n + o.length) % o.length;
    o.forEach((x, k) => x.toggleAttribute('data-vise', k === i));
    b.setAttribute('aria-activedescendant', o[i].id);
    m.style.setProperty('--v', i);
  };
  const ouvre = (y) => {
    ouvert = y;
    m.toggleAttribute('data-ouvert', y);
    l.inert = !y;
    b.setAttribute('aria-expanded', y);
    if (y) vise(o.findIndex((x) => x.getAttribute('aria-selected') === 'true')); else b.removeAttribute('aria-activedescendant');
  };
  const choisir = (n) => {
    o.forEach((x, k) => x.setAttribute('aria-selected', k === n));
    v.textContent = o[n].textContent;
    m.style.setProperty('--i', n);
    ouvre(false);
  };
  m.style.setProperty('--i', i);
  l.inert = true;
  b.addEventListener('click', () => ouvre(!ouvert));
  o.forEach((x, n) => { x.addEventListener('click', () => { choisir(n); b.focus(); }); x.addEventListener('pointermove', () => { if (n !== i) vise(n); }); });
  b.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); if (ouvert) vise(i + d); else ouvre(true); return; }
    if (e.key === 'Escape' || e.key === 'Tab') { ouvre(false); return; }
    if (!ouvert) return;
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); vise(e.key === 'Home' ? 0 : -1); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(i); return; }
    const k = o.findIndex((x) => x.textContent.toLowerCase().normalize('NFD').startsWith(e.key.toLowerCase()));
    if (e.key.length === 1 && k >= 0) vise(k);
  });
  m.querySelector('.voile')?.addEventListener('click', () => ouvre(false));
  // Pressing an option takes the focus nowhere, so only a real departure closes the list.
  l.addEventListener('pointerdown', (e) => e.preventDefault());
  b.addEventListener('blur', () => ouvre(false));
}
const CHEVRON = `.c { width: 9px; height: 9px; border: solid currentColor; border-width: 0 2px 2px 0; rotate: 45deg; margin-top: -5px; }`;
const liste = {
  id: 'liste', name: 'Liste déroulante', size: 'm',
  spec: 'Champ encadré avec un chevron, qui ouvre la liste du navigateur.',
  trigger: 'ouvre, puis choisis à la souris ou avec les flèches et Entrée',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'La liste du navigateur.',
      html: `<div class="f"><label for="li0">Catégorie</label><select id="li0">${RAYONS.map((r, i) => `<option${i === 2 ? ' selected' : ''}>${r}</option>`).join('')}</select></div>`,
      css: `
.f { display: grid; gap: 4px; width: 100%; }
label { font-size: 14px; font-weight: 600; }
select { width: 100%; height: 44px; padding: 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); }
select:focus { outline: 3px solid var(--accent); outline-offset: 0; border-color: var(--accent); }`,
    },
    {
      id: 'deplie', name: 'Se déplie sur place', idea: 'La boîte s’allonge et pousse la suite : rien n’est caché derrière une liste flottante.',
      html: menuHtml('li1'), js: menuJs,
      css: `
.m { width: 100%; border: 1.5px solid var(--ink); border-radius: calc(var(--r) + 3px); overflow: hidden; }
.b { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 50px; padding: 0 18px 0 14px; border: 0; background: none; font-weight: 700; cursor: pointer; }
.b:focus-visible { outline-offset: -4px; border-radius: calc(var(--r) + 3px); }
${CHEVRON}
.c { transition: rotate 300ms var(--ease), margin 300ms var(--ease); }
.m[data-ouvert] .c { rotate: 225deg; margin-top: 5px; }
.l { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms var(--ease); }
.m[data-ouvert] .l { grid-template-rows: 1fr; }
ul { min-height: 0; margin: 0; padding: 0; overflow: hidden; list-style: none; }
li { display: flex; align-items: center; justify-content: space-between; height: 44px; padding: 0 14px; border-top: 1px solid var(--line); cursor: pointer; }
li[data-vise] { background: var(--sunken); }
li[aria-selected=true]::after { content: "✓"; font-weight: 700; }${calme('.m')}`,
    },
    {
      id: 'pose', name: 'Posée dessus', idea: 'La liste s’ouvre avec le choix actuel exactement sous le doigt : monter ou descendre suffit.',
      html: menuHtml('li2'), js: menuJs,
      css: `
.m { position: relative; width: 220px; margin: 88px 0 132px; }
.b { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 44px; padding: 0 16px; border: 0; border-radius: var(--r); background: var(--sunken); font-weight: 600; cursor: pointer; }
.c { width: 10px; height: 16px; background: linear-gradient(var(--ink), var(--ink)) 50% 50% / 100% 0 no-repeat; clip-path: polygon(50% 0, 100% 38%, 0 38%, 0 62%, 100% 62%, 50% 100%, 0 62%, 0 38%); background: currentColor; }
.l { position: absolute; z-index: 2; inset: calc(var(--i) * -44px - 6px) -10px auto; padding: 6px 0; border-radius: calc(var(--r) * 2); background: var(--ink); color: var(--surface); visibility: hidden; clip-path: inset(calc(var(--i) * 44px + 6px) 10px calc((5 - var(--i)) * 44px + 6px) round 6px); transition: clip-path 220ms var(--ease), visibility 220ms; }
.m[data-ouvert] .l { visibility: visible; clip-path: inset(0 round calc(var(--r) * 2)); }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; height: 44px; padding: 0 26px; cursor: pointer; }
li[data-vise] { background: var(--accent); color: var(--accent-ink); }
li[aria-selected=true] { font-weight: 700; }${calme('.m')}`,
    },
    {
      id: 'tambour', name: 'Tambour', idea: 'Rien ne s’ouvre : la valeur tourne sur place, à la molette, aux flèches ou en touchant.',
      html: `<div class="m"><div class="t" role="spinbutton" tabindex="0" aria-label="Catégorie" aria-valuemin="1" aria-valuemax="6" aria-valuenow="3" aria-valuetext="Mobilier">${RAYONS.map((r) => `<span aria-hidden="true">${r}</span>`).join('')}</div><div class="k"><button aria-label="Catégorie précédente"><i></i></button><button aria-label="Catégorie suivante"><i></i></button></div></div>`,
      css: `
.m { display: flex; width: 280px; max-width: 100%; height: 132px; border: 1.5px solid var(--ink); border-radius: calc(var(--r) * 2); overflow: hidden; }
.t { position: relative; flex: 1; perspective: 1200px; overflow: hidden; cursor: ns-resize; }
.t:focus-visible { outline-offset: -5px; border-radius: calc(var(--r) * 2); }
.t span { position: absolute; left: 20px; right: 0; top: 44px; line-height: 44px; font-size: 22px; font-weight: 700; transform-origin: 50% 50% -62px; transform: rotateX(calc(var(--d) * -34deg)); opacity: 0; transition: transform 340ms cubic-bezier(.25, 1.3, .5, 1), opacity 200ms; backface-visibility: hidden; }
.t span[data-pres] { opacity: .55; font-weight: 500; }
.t span[data-ici] { opacity: 1; }
.k { display: grid; width: 56px; border-left: 1.5px solid var(--ink); }
.k button { display: grid; place-items: center; border: 0; background: none; cursor: pointer; }
.k button + button { border-top: 1.5px solid var(--ink); }
.k button:active { background: var(--ink); color: var(--surface); }
.k button:focus-visible { outline-offset: -4px; }
.k i { width: 11px; height: 11px; border: solid currentColor; border-width: 2.5px 0 0 2.5px; rotate: 45deg; translate: 0 3px; }
.k button + button i { rotate: 225deg; translate: 0 -3px; }${calme('.m')}`,
      js(root) {
        const t = root.querySelector('.t'), s = [...t.children], [a, b] = root.querySelectorAll('.k button');
        let i = 2, pause = 0;
        const va = (n) => {
          i = Math.max(0, Math.min(s.length - 1, n));
          s.forEach((x, k) => { x.style.setProperty('--d', Math.max(-3, Math.min(3, k - i))); x.toggleAttribute('data-ici', k === i); x.toggleAttribute('data-pres', Math.abs(k - i) === 1); });
          t.setAttribute('aria-valuenow', i + 1); t.setAttribute('aria-valuetext', s[i].textContent);
        };
        a.addEventListener('click', () => va(i - 1));
        b.addEventListener('click', () => va(i + 1));
        t.addEventListener('click', (e) => { const r = t.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; va(i + (y < 0.33 ? -1 : y > 0.67 ? 1 : 0)); });
        t.addEventListener('keydown', (e) => { const n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: 5 }[e.key]; if (n !== undefined) { e.preventDefault(); va(n); } });
        t.addEventListener('wheel', (e) => { e.preventDefault(); if (e.timeStamp - pause < 130 || Math.abs(e.deltaY) < 4) return; pause = e.timeStamp; va(i + Math.sign(e.deltaY)); }, { passive: false });
        va(2);
      },
    },
    {
      id: 'visible', name: 'Tout visible', idea: 'Six choix tiennent sans rien ouvrir : un toucher au lieu de deux, et le choix s’élargit.',
      html: `<fieldset class="m"><legend>Catégorie</legend>${RAYONS.map((r, i) => `<label><input type="radio" name="li4"${i === 2 ? ' checked' : ''}><span>${r}</span></label>`).join('')}</fieldset>`,
      css: `
.m { display: flex; flex-wrap: wrap; gap: 8px; width: 100%; margin: 0; padding: 0; border: 0; }
legend { padding: 0 0 8px; font-weight: 600; }
label { position: relative; display: grid; cursor: pointer; }
input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
span { display: flex; align-items: center; height: 44px; padding: 0 14px; border: 1.5px solid var(--line); border-radius: 22px; transition: padding 280ms cubic-bezier(.3, 1.6, .5, 1), background-color 160ms, color 160ms, border-color 160ms; }
label:hover span { border-color: var(--ink); }
input:checked + span { padding: 0 24px; border-color: var(--ink); background: var(--ink); color: var(--surface); }
input:focus-visible + span { outline: 3px solid var(--accent); outline-offset: 2px; }${calme('.m')}`,
    },
    {
      id: 'plan', name: 'Plan de la réserve', idea: 'La liste a la forme de la réserve : on retrouve une catégorie par sa place, pas en lisant.',
      html: `<div class="m"><fieldset class="p"><legend>Où ça se trouve ?</legend>${RAYONS.map((r, i) => `<label class="z${i}"><input type="radio" name="li5"${i === 2 ? ' checked' : ''}><span>${r}</span></label>`).join('')}<i aria-hidden="true">Entrée</i></fieldset></div>`,
      css: `
.m { width: 100%; }
.p { display: grid; grid-template: 58px 58px 58px 24px / 1fr 1.15fr 1fr; gap: 6px; margin: 0; padding: 0; border: 0; }
legend { padding: 0 0 8px; font-weight: 600; }
label { position: relative; display: grid; cursor: pointer; }
.z0 { grid-area: 3 / 1 / 4 / 3; } .z1 { grid-area: 1 / 1 / 3 / 2; } .z2 { grid-area: 2 / 2 / 3 / 3; } .z3 { grid-area: 1 / 2 / 2 / 4; } .z4 { grid-area: 2 / 3 / 3 / 4; } .z5 { grid-area: 3 / 3 / 4 / 4; }
input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
span { position: relative; display: grid; place-items: center; font-size: 15px; background: linear-gradient(var(--accent), var(--accent)) 50% 100% / 100% 0 no-repeat var(--sunken); border: 1.5px solid var(--line); border-radius: var(--r); transition: background-size 260ms var(--ease), color 160ms; }
label:hover span { border-color: var(--ink); }
input:checked + span { background-size: 100% 100%; border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
input:focus-visible + span { outline: 3px solid var(--accent); outline-offset: 2px; }
.p > i { grid-area: 4 / 1 / 5 / 2; font-style: normal; font-size: 14px; text-align: center; color: var(--muted); }
.p > i::before { content: "↑ "; }${calme('.m')}`,
    },
    {
      id: 'feuille', name: 'Feuille du bas', idea: 'La liste monte du bas de l’écran, à portée de pouce, avec de grandes lignes.',
      html: menuHtml('li6', { plus: '<div class="voile"></div>' }), js: menuJs,
      css: `
.m { position: relative; width: 100%; max-width: 340px; height: 380px; padding: 18px; border: 1.5px solid var(--line); border-radius: 22px; overflow: hidden; }
.b { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 52px; padding: 0 18px 0 16px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-weight: 600; cursor: pointer; }
${CHEVRON}
.voile { position: absolute; inset: 0; background: black; opacity: 0; visibility: hidden; transition: opacity 240ms, visibility 240ms; }
.m[data-ouvert] .voile { opacity: .45; visibility: visible; }
.l { position: absolute; inset: auto 0 0; padding: 26px 0 10px; border-radius: 20px 20px 0 0; background: var(--surface); transform: translateY(100%); visibility: hidden; transition: transform 360ms var(--ease), visibility 360ms; }
.l::before { content: ""; position: absolute; left: 50%; top: 10px; width: 40px; height: 5px; margin-left: -20px; border-radius: 3px; background: var(--line); }
.m[data-ouvert] .l { transform: none; visibility: visible; }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; justify-content: space-between; height: 48px; padding: 0 20px; font-size: 17px; cursor: pointer; }
li[data-vise] { background: var(--sunken); }
li::after { content: ""; width: 20px; height: 20px; border: 2px solid var(--muted); border-radius: 50%; transition: border-width 160ms; }
li[aria-selected=true]::after { border: 7px solid var(--accent); }${calme('.m')}`,
    },
    {
      id: 'phrase', name: 'Dans la phrase', idea: 'Le choix est un mot de la phrase ; les autres mots se rangent dessous, en grand, sans aucune boîte.',
      html: menuHtml('li7', { avant: '<span class="a">Ranger le papier dans la catégorie </span>', choisi: 0 }), js: menuJs,
      css: `
.m { position: relative; width: 100%; height: 290px; font-size: 25px; font-weight: 600; letter-spacing: -.01em; line-height: 1.5; }
.b { display: inline-flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 2px; border: 0; border-bottom: 4px solid var(--accent); background: none; font-size: 25px; font-weight: 700; letter-spacing: inherit; cursor: pointer; }
${CHEVRON}
.l { position: absolute; left: 0; top: 92px; visibility: hidden; transition: visibility 240ms; }
.m[data-ouvert] .l { visibility: visible; }
ul { display: flex; flex-wrap: wrap; gap: 0 22px; margin: 0; padding: 0; list-style: none; }
li { min-height: 48px; line-height: 48px; color: var(--muted); font-weight: 600; cursor: pointer; opacity: 0; transform: translateY(-14px); transition: opacity 160ms, transform 300ms var(--ease), color 120ms; }
.m[data-ouvert] li { opacity: 1; transform: none; }
.m[data-ouvert] li:nth-child(2) { transition-delay: 30ms; } .m[data-ouvert] li:nth-child(3) { transition-delay: 60ms; } .m[data-ouvert] li:nth-child(4) { transition-delay: 90ms; } .m[data-ouvert] li:nth-child(5) { transition-delay: 120ms; } .m[data-ouvert] li:nth-child(6) { transition-delay: 150ms; }
.m[data-ouvert] li[data-vise] { color: var(--ink); text-decoration: underline 4px var(--accent); text-underline-offset: 7px; transition-delay: 0ms; }
li[aria-selected=true]::before { content: "✓ "; }${calme('.m')}`,
    },
  ],
};

// Works for one file, picked or dropped. The upload is simulated: --p goes from 0 to 1, then data-e becomes "pret".
function fichierJs(root) {
  const f = root.querySelector('.f'), qs = [...root.querySelectorAll('[type=file]')], nom = root.querySelector('.nom'), taille = root.querySelector('.taille'), img = root.querySelector('img'), s = root.querySelector('[role=status]');
  let id, url;
  const vide = () => { cancelAnimationFrame(id); if (url) URL.revokeObjectURL(url); url = null; qs.forEach((q) => { q.value = ''; }); delete f.dataset.e; f.style.setProperty('--p', 0); s.textContent = ''; };
  const prend = (x) => {
    if (!x) return;
    vide();
    nom.textContent = x.name;
    if (taille) taille.textContent = x.size > 1e6 ? `${(x.size / 1e6).toLocaleString('fr', { maximumFractionDigits: 1 })} Mo` : `${Math.max(1, Math.round(x.size / 1e3))} ko`;
    if (img) { img.hidden = !x.type.startsWith('image/'); if (!img.hidden) { url = URL.createObjectURL(x); img.src = url; } }
    f.dataset.e = 'charge';
    const t0 = performance.now();
    const pas = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1300));
      f.style.setProperty('--p', p);
      if (p < 1) { id = requestAnimationFrame(pas); return; }
      f.dataset.e = 'pret'; s.textContent = `${x.name} ajouté`;
    };
    id = requestAnimationFrame(pas);
  };
  qs.forEach((q) => q.addEventListener('change', () => prend(q.files[0])));
  root.querySelector('.x')?.addEventListener('click', (e) => { e.preventDefault(); vide(); qs[0].focus(); });
  let n = 0;
  f.addEventListener('dragenter', (e) => { e.preventDefault(); n++; f.dataset.survol = ''; });
  f.addEventListener('dragleave', () => { if (--n <= 0) { n = 0; delete f.dataset.survol; } });
  f.addEventListener('dragover', (e) => e.preventDefault());
  f.addEventListener('drop', (e) => { e.preventDefault(); n = 0; delete f.dataset.survol; prend(e.dataTransfer.files[0]); });
  return vide;
}
const INVISIBLE = `
input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0; }`;
const fichier = {
  id: 'fichier', name: 'Sélecteur de fichier', size: 'm',
  spec: 'Bouton « Choisir un fichier » du navigateur, avec le nom du fichier à côté.',
  trigger: 'choisis une image, ou glisse-la depuis ton ordinateur',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Le bouton du navigateur.',
      html: `<div class="f"><span class="l">Photo de la fiche</span><label class="c"><b>Choisir un fichier</b><span class="nom">Aucun fichier choisi</span><input type="file" accept="image/*" aria-label="Choisir la photo de la fiche"></label></div>`,
      js(root) {
        const q = root.querySelector('input'), n = root.querySelector('.nom');
        q.addEventListener('change', () => { n.textContent = q.files[0]?.name || 'Aucun fichier choisi'; });
      },
      css: `
.f { display: grid; gap: 6px; width: 100%; }
label { font-size: 14px; font-weight: 600; }
.l { font-size: 14px; font-weight: 600; }
.c { position: relative; display: flex; align-items: center; gap: 12px; padding: 5px; border: 1.5px solid var(--line); border-radius: var(--r); font-size: 15px; cursor: pointer; }
b { display: grid; place-items: center; flex: none; min-height: 34px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); }
.nom { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.c:has(input:focus-visible) { outline: 3px solid var(--accent); }`,
    },
    {
      id: 'depot', name: 'Zone de dépôt', idea: 'Une grande cible ; quand un fichier passe au-dessus, le pointillé se met à marcher.',
      html: `<div class="f"><svg aria-hidden="true"><rect x="2" y="2" width="100%" height="100%" rx="10"/></svg><div class="v"><b>Dépose une photo ici</b><span>ou touche pour en choisir une</span></div><div class="p"><b class="nom"></b><span class="taille"></span></div><input type="file" accept="image/*" aria-label="Photo de la fiche"><button class="x">Retirer</button><span class="sr" role="status"></span></div>`,
      js: fichierJs,
      css: `
.f { position: relative; display: grid; place-items: center; width: 100%; height: 180px; text-align: center; transition: transform 260ms cubic-bezier(.3, 1.6, .5, 1); }
svg { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0 4px 4px 0; overflow: visible; }
rect { fill: none; stroke: var(--muted); stroke-width: 2.5; stroke-dasharray: 9 7; transition: stroke 160ms; }
.f[data-survol] { transform: scale(1.03); }
.f[data-survol] rect { stroke: var(--accent); stroke-width: 4; animation: marche 500ms linear infinite; }
.f[data-e=charge] rect { stroke: var(--ink); animation: marche 500ms linear infinite; }
.f[data-e=pret] rect { stroke: var(--ink); stroke-dasharray: none; }
.v, .p { grid-area: 1 / 1; display: grid; gap: 3px; padding: 0 20px; transition: transform 300ms var(--ease), opacity 160ms; }
.v b { font-size: 19px; }
.v span, .p span { font-size: 15px; color: var(--muted); }
.p { opacity: 0; transform: translateY(18px); padding-bottom: 36px; overflow-wrap: anywhere; }
.f[data-e] .v { opacity: 0; transform: translateY(-18px); }
.f[data-e] .p { opacity: 1; transform: none; }${INVISIBLE}
.f:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 4px; border-radius: 10px; }
.x { position: absolute; bottom: 14px; min-height: 44px; padding: 0 16px; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; visibility: hidden; }
.f[data-e=pret] .x { visibility: visible; }
@keyframes marche { to { stroke-dashoffset: -16; } }${SR}${calme('.f')}`,
    },
    {
      id: 'cadre', name: 'Cadre photo', idea: 'La place de la photo est déjà là, au bon format ; l’image s’y révèle de bas en haut.',
      html: `<div class="f"><div class="c"><span class="plus" aria-hidden="true"></span><b>Ajouter la photo</b><img alt="Aperçu de la photo" hidden><input type="file" accept="image/*" aria-label="Photo de la fiche"></div><div class="k"><span class="nom">Format 4:3, comme sur la fiche</span><button class="x">Retirer</button></div><span class="sr" role="status"></span></div>`,
      js: fichierJs,
      css: `
.f { --p: 0; width: 100%; max-width: 300px; }
.c { position: relative; display: grid; place-content: center; justify-items: center; gap: 12px; aspect-ratio: 4 / 3; background: var(--sunken); border-radius: var(--r); overflow: hidden; }
.f[data-survol] .c { box-shadow: inset 0 0 0 5px var(--accent); }
.plus { width: 40px; height: 40px; background: linear-gradient(var(--ink), var(--ink)) 50% / 100% 3px no-repeat, linear-gradient(var(--ink), var(--ink)) 50% / 3px 100% no-repeat; transition: rotate 380ms var(--ease); }
.c:hover .plus { rotate: 90deg; }
img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; clip-path: inset(calc(100% - var(--p) * 100%) 0 0); }
.f[data-e=charge] .c::after { content: ""; position: absolute; left: 0; right: 0; bottom: calc(var(--p) * 100%); height: 4px; background: var(--accent); }${INVISIBLE}
.c:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 3px; }
.k { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; font-size: 14px; color: var(--muted); }
.nom { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.x { min-height: 44px; padding: 0 4px; border: 0; background: none; color: var(--ink); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; visibility: hidden; }
.f[data-e=pret] .x { visibility: visible; }
[hidden] { display: none; }${SR}`,
    },
    {
      id: 'rangee', name: 'Rangée', idea: 'Une simple ligne dans la fiche : le nom du fichier s’y affiche, et le trait du bas se remplit pendant l’envoi.',
      html: `<div class="f"><div class="r"><span class="v">Photo</span><span class="nom"></span><span class="taille"></span><b class="a">Choisir</b><input type="file" accept="image/*" aria-label="Choisir la photo de la fiche"></div><button class="x" aria-label="Retirer la photo">✕</button><span class="sr" role="status"></span></div>`,
      js: fichierJs,
      css: `
.f { --p: 0; position: relative; display: flex; width: 100%; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.f::after { content: ""; position: absolute; inset: auto 0 -2px; height: 3px; background: var(--accent); transform: scaleX(var(--p)); transform-origin: 0 0; transition: opacity 400ms 300ms; }
.f[data-e=pret]::after { opacity: 0; }
.r { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; height: 56px; }
.v { color: var(--muted); }
.nom { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.taille { font-size: 14px; color: var(--muted); white-space: nowrap; }
.a { text-decoration: underline; text-underline-offset: 4px; }
.r:hover .a { text-decoration-thickness: 3px; }
.f[data-e] .a, .f:not([data-e]) :is(.nom, .taille) { font-size: 0; }${INVISIBLE}
.r:has(input:focus-visible) { outline: 3px solid var(--accent); }
.x { display: none; width: 44px; border: 0; background: none; cursor: pointer; }
.f[data-e=pret] .x { display: block; }
.f[data-survol] { background: var(--sunken); }${SR}${calme('.f')}`,
    },
    {
      id: 'remplit', name: 'Bouton qui se remplit', idea: 'Un seul bouton du début à la fin : il se remplit pendant l’envoi, puis porte le nom du fichier.',
      html: `<div class="f"><span class="v">Ajouter une photo</span><span class="nom"></span><i aria-hidden="true"><span class="v">Ajouter une photo</span></i><input type="file" accept="image/*" aria-label="Ajouter une photo"><span class="sr" role="status"></span></div>`,
      js: fichierJs,
      css: `
.f { --p: 0; position: relative; display: grid; place-items: center; width: 260px; max-width: 100%; height: 56px; padding: 0 22px; border: 2px solid var(--ink); border-radius: 28px; font-weight: 700; overflow: hidden; isolation: isolate; transition: transform 200ms var(--ease); }
.f:active { transform: scale(.97); }
.f::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--accent); transform: translateX(calc(var(--p) * 100% - 100%)); }
.f > span:not(.sr) { grid-area: 1 / 1; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
i { display: none; }
.f > .v { transition: transform 240ms var(--ease); }
.f[data-e] > .v { transform: translateY(-46px); }
.nom { transform: translateY(46px); transition: transform 240ms var(--ease), color 200ms; }
.f[data-e] .nom { transform: none; }
.f[data-e=pret] { border-color: var(--accent); }
.f[data-e=pret] .nom { color: var(--accent-ink); }
.f[data-e=pret] .nom::before { content: "✓ "; }
.f[data-e=charge] .nom { background: var(--surface); padding: 2px 8px; border-radius: 4px; }
.f[data-survol] { border-style: dashed; }${INVISIBLE}
.f:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 3px; }${SR}${calme('.f')}`,
    },
    {
      id: 'chemins', name: 'Deux chemins', idea: 'Prendre ou choisir : deux grandes moitiés, celle qu’on approche s’élargit.',
      html: `<div class="f"><div class="d"><label class="h"><b>Prendre</b><span>une photo</span><input type="file" accept="image/*" capture="environment"></label><label class="h"><b>Choisir</b><span>un fichier</span><input type="file" accept="image/*"></label></div><div class="q"><b class="nom"></b><button class="x">Recommencer</button></div><span class="sr" role="status"></span></div>`,
      js: fichierJs,
      css: `
.f { --p: 0; position: relative; width: 100%; height: 160px; overflow: hidden; border-radius: calc(var(--r) * 2); }
.d { display: flex; gap: 4px; height: 100%; transition: transform 420ms var(--ease); }
.h { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: end; padding: 16px; background: var(--ink); color: var(--surface); cursor: pointer; transition: flex 320ms var(--ease); }
.h + .h { background: var(--sunken); color: var(--ink); }
.h b { font-size: 26px; letter-spacing: -.02em; line-height: 1.1; }
.h:hover, .h:focus-within { flex: 1.7; }${INVISIBLE}
.h:has(input:focus-visible) { outline: 4px solid var(--accent); outline-offset: -4px; }
.q { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: start; justify-content: space-between; padding: 16px; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 26%, var(--sunken)) calc(var(--p) * 100%), var(--sunken) 0); transform: translateY(100%); visibility: hidden; transition: transform 420ms var(--ease), visibility 420ms; }
.f[data-e] .q { transform: none; visibility: visible; }
.f[data-e] .d { transform: translateY(-100%); visibility: hidden; }
.nom { font-size: 20px; overflow-wrap: anywhere; }
.x { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }${SR}${calme('.f')}`,
    },
    {
      id: 'fente', name: 'Fente', idea: 'Le fichier est une feuille : la machine l’avale, puis tamponne « Reçu ». On voit qu’il est bien parti.',
      html: `<div class="f"><div class="g"><div class="p"><b class="nom">Ta photo ici</b><span class="taille">ou touche la feuille</span></div></div><div class="m"><i></i><strong>Reçu</strong><button class="x">Encore une</button></div><input type="file" accept="image/*" aria-label="Photo de la fiche"><span class="sr" role="status"></span></div>`,
      js: fichierJs,
      css: `
.f { --p: 0; position: relative; width: 250px; height: 220px; }
.g { position: absolute; inset: 0 0 74px; overflow: hidden; }
.p { position: absolute; left: 36px; right: 36px; bottom: -14px; height: 142px; padding: 16px 14px; border: 2px solid var(--ink); border-radius: 3px 26px 3px 3px; background: var(--surface); display: grid; align-content: start; gap: 4px; transform: translateY(calc(var(--p) * 150px)); transition: translate 260ms cubic-bezier(.3, 1.6, .5, 1); overflow: hidden; }
.p b { overflow-wrap: anywhere; line-height: 1.2; }
.p span { font-size: 14px; color: var(--muted); }
.f:not([data-e]):hover .p { translate: 0 8px; }
.f[data-survol] .p { translate: 0 -10px; border-color: var(--accent); }
.m { position: absolute; inset: auto 0 0; height: 80px; border-radius: calc(var(--r) * 2); background: var(--ink); color: var(--surface); display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 0; }
.m i { position: absolute; left: 22px; right: 22px; top: 10px; height: 6px; border-radius: 3px; background: var(--surface); }
.m strong { padding: 2px 10px; border: 2.5px solid currentColor; border-radius: 4px; font-size: 18px; rotate: -5deg; visibility: hidden; }
.f[data-e=pret] strong { visibility: visible; animation: tampon 260ms cubic-bezier(.3, 1.4, .5, 1); }
.f[data-e=charge] .m { animation: ronfle 120ms linear infinite; }${INVISIBLE}
.f:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 5px; border-radius: var(--r); }
.x { position: relative; z-index: 1; min-height: 44px; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; visibility: hidden; }
.f[data-e=pret] .x { visibility: visible; }
.f[data-e=pret] input { visibility: hidden; }
@keyframes tampon { from { scale: 2.4; opacity: 0; } }
@keyframes ronfle { 50% { translate: 0 1.5px; } }${SR}
@media (prefers-reduced-motion: reduce) { .f .m, .f strong { animation: none !important; } }`,
    },
    {
      id: 'pile', name: 'Pile de tirages', idea: 'Pour plusieurs photos : chaque tirage tombe sur la pile, et la pile s’étale quand on l’approche.',
      html: `<div class="f"><div class="p" role="group" aria-label="Photos ajoutées"></div><div class="a"><b>Ajouter des photos</b><span class="n" role="status">Aucune pour l’instant</span><input type="file" accept="image/*" multiple aria-label="Ajouter des photos"></div></div>`,
      css: `
.f { display: grid; justify-items: center; gap: 14px; width: 100%; }
.p { display: flex; justify-content: center; align-items: center; width: 100%; height: 132px; }
.p:empty::before { content: ""; width: 92px; height: 108px; border: 2px dashed var(--muted); rotate: -4deg; }
.p button { position: relative; flex: none; width: 92px; height: 108px; margin: 0 -34px; padding: 6px 6px 22px; border: 1.5px solid var(--ink); border-radius: 2px; background: var(--surface); rotate: var(--a, 0deg); cursor: pointer; transition: margin 340ms var(--ease), rotate 340ms var(--ease); animation: tombe 420ms cubic-bezier(.3, 1.3, .5, 1); }
.p:is(:hover, :focus-within) button { margin: 0 -8px; rotate: 0deg; }
.p img { display: block; width: 100%; height: 100%; object-fit: cover; }
.p button::after { content: "Retirer"; position: absolute; inset: auto 0 1px; font-size: 13px; opacity: 0; }
.p button:is(:hover, :focus-visible)::after { opacity: 1; }
.p button:is(:hover, :focus-visible) { z-index: 1; }
.a { position: relative; display: grid; justify-items: center; padding: 6px 20px; min-height: 48px; }
.a b { text-decoration: underline; text-underline-offset: 4px; }
.a:hover b { text-decoration-thickness: 3px; }
.n { font-size: 14px; color: var(--muted); }
.a:has(input:focus-visible) { outline: 3px solid var(--accent); border-radius: var(--r); }
.f[data-survol] .a { background: var(--sunken); }${INVISIBLE}
@keyframes tombe { from { transform: translateY(-60px) scale(1.35); opacity: 0; } }${calme('.f')}`,
      js(root) {
        const f = root.querySelector('.f'), p = root.querySelector('.p'), q = root.querySelector('input'), n = root.querySelector('.n');
        const A = [-6, 4, -2, 7, -4], urls = new Set();
        const compte = () => { const k = p.children.length; n.textContent = !k ? 'Aucune pour l’instant' : k === 1 ? '1 photo' : `${k} photos${k >= 5 ? ', c’est le maximum' : ''}`; q.disabled = k >= 5; };
        const ajoute = (liste) => {
          [...liste].filter((x) => x.type.startsWith('image/')).slice(0, 5 - p.children.length).forEach((x, i) => {
            const b = document.createElement('button'), im = document.createElement('img'), u = URL.createObjectURL(x);
            urls.add(u); im.src = u; im.alt = ''; b.append(im); b.setAttribute('aria-label', `Retirer ${x.name}`);
            b.style.setProperty('--a', `${A[p.children.length % 5]}deg`); b.style.animationDelay = `${i * 90}ms`; b.style.animationFillMode = 'backwards';
            b.addEventListener('click', () => { b.remove(); URL.revokeObjectURL(u); urls.delete(u); compte(); (p.querySelector('button') || q).focus({ focusVisible: false }); });
            p.append(b);
          });
          compte();
        };
        q.addEventListener('change', () => { ajoute(q.files); q.value = ''; });
        f.addEventListener('dragover', (e) => { e.preventDefault(); f.dataset.survol = ''; });
        f.addEventListener('dragleave', () => { delete f.dataset.survol; });
        f.addEventListener('drop', (e) => { e.preventDefault(); delete f.dataset.survol; ajoute(e.dataTransfer.files); });
        return () => urls.forEach((u) => URL.revokeObjectURL(u));
      },
    },
  ],
};

const FOURNITURES = [['Marqueurs', '1 lot'], ['Colle en tube', '2 tubes'], ['Papier A4', '2 ramettes']];
const cases = (plus = '') => `<div class="l" role="group" aria-label="Commandes">${FOURNITURES.map(([n, q], i) => `<label class="r"><input type="checkbox"${i === 0 ? ' checked' : ''}><span class="c" aria-hidden="true">${plus}</span><span class="t">${n}</span><span class="q">${q}</span></label>`).join('')}</div>`;
// The real checkbox covers the row, invisible: keyboard, label and form keep working.
const COCHE = `
.l { width: 100%; }
.r { position: relative; display: flex; align-items: center; gap: 12px; min-height: 48px; cursor: pointer; }
.r input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.t { flex: 1; min-width: 0; }
.q { font-size: 15px; font-variant-numeric: tabular-nums; }
.r:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: -2px; border-radius: var(--r); }`;
const coche = {
  id: 'case', name: 'Case à cocher', size: 's',
  spec: 'Carré avec une coche. À la coche, rebond à 112 % en 240 ms, le texte s’éteint et se barre.',
  trigger: 'coche et décoche les articles',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'La coche rebondit, le texte s’éteint et se barre.',
      html: cases(),
      css: `${COCHE}
.c { flex: none; display: grid; place-items: center; width: 24px; height: 24px; border: 1.5px solid var(--ink); border-radius: 4px; }
.c::before { content: ""; width: 12px; height: 6px; margin-top: -4px; border: solid var(--accent-ink); border-width: 0 0 2.5px 2.5px; rotate: -45deg; opacity: 0; }
input:checked + .c { background: var(--accent); border-color: var(--accent); animation: rebond 240ms var(--ease); }
input:checked + .c::before { opacity: 1; }
.t, .q { transition: color 260ms; }
input:checked ~ .t { color: var(--muted); text-decoration: line-through; }
input:checked ~ .q { color: var(--muted); }
@keyframes rebond { 50% { transform: scale(1.12); } }${calme('.l')}`,
    },
    {
      id: 'stylo', name: 'Au stylo', idea: 'La coche dépasse de la case et le mot est rayé d’un trait à la main, comme sur un papier.',
      html: cases('<svg viewBox="0 0 40 36"><path pathLength="1" d="M7 19c4 3 6 7 8 11C20 17 27 8 38 2"/></svg>').replaceAll('</span><span class="q">', '<svg class="b" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 6C20 2 34 9 52 5S84 3 100 6"/></svg></span><span class="q">'),
      css: `${COCHE}
.c { flex: none; position: relative; width: 22px; height: 22px; border: 1.5px solid var(--ink); border-radius: 2px; rotate: -2deg; }
svg { fill: none; stroke: var(--accent); stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round; }
.c svg { position: absolute; left: -3px; top: -11px; width: 36px; }
.t { position: relative; flex: 0 1 auto; margin-right: auto; }
.b { position: absolute; left: -4px; top: 50%; width: calc(100% + 8px); height: 9px; margin-top: -4px; stroke: var(--ink); stroke-width: 2; vector-effect: non-scaling-stroke; }
.b path { vector-effect: non-scaling-stroke; }
path { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset 240ms ease-out, opacity 1ms 240ms; }
.b path { stroke-dasharray: 400; stroke-dashoffset: 400; transition: stroke-dashoffset 220ms ease-out; opacity: 1; }
input:checked ~ * path { stroke-dashoffset: 0; opacity: 1; transition-delay: 0ms; }
input:checked ~ .t path { transition-duration: 420ms; transition-delay: 180ms; }${calme('.l')}`,
    },
    {
      id: 'ligne', name: 'Toute la ligne', idea: 'Pas de case : la ligne entière est la cible et se remplit d’un bord à l’autre.',
      html: cases(),
      css: `${COCHE}
.l { display: grid; gap: 4px; }
.r { padding: 0 14px; background: var(--sunken); border-radius: var(--r); overflow: hidden; isolation: isolate; }
.c { position: absolute; inset: 0; z-index: -1; background: var(--accent); transform: translateX(-101%); transition: transform 320ms var(--ease); }
input:checked + .c { transform: none; }
.t { font-weight: 600; }
.t, .q { transition: color 160ms 60ms; }
input:checked ~ :is(.t, .q) { color: var(--accent-ink); }
.q { transition: transform 320ms var(--ease), color 160ms; }
input:checked ~ .q { font-size: 0; }
input:checked ~ .q::before { content: "✓"; font-size: 19px; font-weight: 700; }${calme('.l')}`,
    },
    {
      id: 'tampon', name: 'Tampon', idea: 'Un coup sec : le tampon « Pris » s’écrase sur la ligne, un peu de travers.',
      html: cases('Pris'),
      css: `${COCHE}
.r { border-bottom: 1px solid var(--line); }
.t { font-weight: 600; }
.c { position: absolute; right: 0; padding: 1px 9px; border: 2.5px solid var(--accent); border-radius: 4px; background: var(--surface); font-weight: 800; rotate: -8deg; transform-origin: 100% 50%; opacity: 0; scale: 1.3; transition: opacity 120ms, scale 120ms; }
input:checked + .c { opacity: 1; scale: 1; animation: frappe 200ms cubic-bezier(.6, 0, .9, .4); transition: none; }
input:checked ~ .t { animation: secousse 140ms 190ms; }
@keyframes frappe { from { opacity: 0; scale: 2.8; } }
@keyframes secousse { 50% { translate: 0 2.5px; } }${calme('.l')}`,
    },
    {
      id: 'descend', name: 'Passe en bas', idea: 'L’article pris descend sous les autres : ce qui reste à prendre est toujours en haut.',
      html: cases(),
      css: `${COCHE}
.r { background: var(--surface); }
.c { flex: none; width: 26px; height: 26px; border: 2px solid var(--ink); border-radius: 50%; transition: border-width 220ms var(--ease), border-color 200ms; }
input:checked + .c { border-width: 13px; border-color: var(--muted); }
.c { position: relative; }
input:checked + .c::after { content: ""; position: absolute; left: -7px; top: -5px; width: 12px; height: 6px; border: solid var(--surface); border-width: 0 0 2.5px 2.5px; rotate: -45deg; }
.t { font-weight: 600; }
.r:has(:checked) { font-size: 15px; }
input:checked ~ :is(.t, .q) { color: var(--muted); font-weight: 400; }
.r:not(:has(:checked)) + .r:has(:checked) { border-top: 2px solid var(--ink); }`,
      js(root) {
        const l = root.querySelector('.l'), rs = [...l.children], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const range = (anime) => {
          const y = new Map(rs.map((r) => [r, r.offsetTop])), foyer = root.activeElement;
          const pris = (r) => r.querySelector('input').checked;
          // Only the moved row is reinserted elsewhere, and focus comes back to it.
          [...rs.filter((r) => !pris(r)), ...rs.filter(pris)].forEach((r) => l.append(r));
          foyer?.focus?.();
          if (!anime || calme) return;
          rs.forEach((r) => { const d = y.get(r) - r.offsetTop; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3, 1.2, .4, 1)' }); });
        };
        l.addEventListener('change', () => range(true));
        range(false);
      },
    },
    {
      id: 'traverse', name: 'Traverse le mot', idea: 'La case part de la gauche, raye le mot au passage et se range à droite.',
      html: cases(),
      css: `${COCHE}
.r { padding-left: 40px; container-type: inline-size; }
.c { position: absolute; left: 0; width: 26px; height: 26px; border-radius: 5px; border: 2px solid var(--ink); background: var(--surface); transition: transform 460ms cubic-bezier(.5, 0, .2, 1), background-color 200ms 200ms, rotate 460ms cubic-bezier(.5, 0, .2, 1); }
input:checked + .c { transform: translateX(calc(100cqw + 14px)); background: var(--ink); }
input:checked + .c::after { content: ""; position: absolute; left: 4px; top: 5px; width: 12px; height: 6px; border: solid var(--surface); border-width: 0 0 2.5px 2.5px; rotate: -45deg; }
.q { transition: opacity 160ms; }
input:checked ~ .q { opacity: 0; }
.t { flex: 0 1 auto; background: linear-gradient(var(--ink), var(--ink)) 0 58% / 0 2.5px no-repeat; transition: background-size 300ms 60ms cubic-bezier(.5, 0, .2, 1), translate 460ms cubic-bezier(.5, 0, .2, 1); }
input:checked ~ .t { background-size: 100% 2.5px; translate: -40px; }
.q { margin-left: auto; }${calme('.l')}`,
    },
    {
      id: 'ensemble', name: 'Avec le reste à prendre', idea: 'Une case commande toute la liste et dit combien il en reste ; un trait avance à chaque article.',
      html: `<div class="l" role="group" aria-label="Commandes"><label class="r h"><input type="checkbox"><span class="c" aria-hidden="true"></span><b class="t" aria-live="polite"></b></label><i class="p" aria-hidden="true"></i>${FOURNITURES.map(([n, q], i) => `<label class="r"><input type="checkbox"${i === 0 ? ' checked' : ''}><span class="c" aria-hidden="true"></span><span class="t">${n}</span><span class="q">${q}</span></label>`).join('')}</div>`,
      css: `${COCHE}
.c { flex: none; position: relative; width: 24px; height: 24px; border: 2px solid var(--ink); border-radius: 4px; }
.c::before { content: ""; position: absolute; inset: 3px; background: var(--ink); clip-path: inset(50% 100% 50% 0); transition: clip-path 200ms var(--ease); }
input:checked + .c::before { clip-path: inset(0); }
input:indeterminate + .c::before { clip-path: inset(35% 0 35% 0); }
.h .t { font-size: 18px; }
.r:not(.h) { padding-left: 18px; }
.p { display: block; height: 4px; margin: 2px 0 6px; background: linear-gradient(var(--accent), var(--accent)) 0 0 / calc(var(--p, 0) * 100%) 100% no-repeat var(--line); transition: background-size 420ms var(--ease); }
input:checked ~ .q { color: var(--muted); }${calme('.l')}`,
      js(root) {
        const [tout, ...cs] = root.querySelectorAll('input'), t = root.querySelector('.h .t'), p = root.querySelector('.p');
        const suit = () => {
          const n = cs.filter((c) => c.checked).length, r = cs.length - n;
          tout.checked = !r; tout.indeterminate = n > 0 && r > 0;
          p.style.setProperty('--p', n / cs.length);
          t.textContent = r ? `Encore ${r} à prendre` : 'Tout est pris';
        };
        tout.addEventListener('change', () => { cs.forEach((c) => { c.checked = tout.checked; }); suit(); });
        cs.forEach((c) => c.addEventListener('change', suit));
        suit();
      },
    },
    {
      id: 'eclat', name: 'Éclat', idea: 'Le rond se vide puis éclate en six traits : la petite récompense d’un article de moins.',
      html: cases('<i></i><i></i><i></i><i></i><i></i><i></i>'),
      css: `${COCHE}
.r { min-height: 52px; }
.c { flex: none; position: relative; display: grid; place-items: center; width: 28px; height: 28px; margin: 0 4px; border: 2.5px solid var(--ink); border-radius: 50%; transition: border-color 160ms; }
.c::before { content: ""; width: 10px; height: 16px; margin-top: -4px; border: solid var(--accent); border-width: 0 4px 4px 0; rotate: 42deg; scale: 0; }
input:checked + .c { border-color: transparent; }
input:checked + .c::before { scale: 1; animation: pousse 420ms 90ms cubic-bezier(.3, 2.2, .5, 1) backwards; }
.c i { position: absolute; width: 3px; height: 9px; border-radius: 2px; background: var(--ink); opacity: 0; rotate: calc(var(--k) * 60deg); }
.c i:nth-child(1) { --k: 0; } .c i:nth-child(2) { --k: 1; } .c i:nth-child(3) { --k: 2; } .c i:nth-child(4) { --k: 3; } .c i:nth-child(5) { --k: 4; } .c i:nth-child(6) { --k: 5; }
input:checked + .c i { animation: rayon 440ms ease-out; }
input:checked ~ :is(.t, .q) { color: var(--muted); transition: color 260ms; }
@keyframes pousse { from { scale: 0; } }
@keyframes rayon { from { transform: translateY(-6px); opacity: 1; } 70% { opacity: 1; } to { transform: translateY(-23px) scaleY(.2); opacity: 0; } }${calme('.l')}`,
    },
  ],
};

// Common to every search field: "/" focuses it, Escape clears then leaves, ✕ clears, .r lists the results, .n counts them.
function chercheJs(root) {
  const z = root.querySelector('.z'), q = root.querySelector('input:not([type=radio])'), x = root.querySelector('.x'), r = root.querySelector('.r'), n = root.querySelector('.n');
  const TOUT = [['Bilan trimestriel', '35 min', 'Fiches'], ['Charte d’équipe', '40 min', 'Fiches'], ['Guide d’accueil', '25 min', 'Fiches'], ['Revue de projet', '50 min', 'Fiches'], ['Séminaire annuel', '1 h 20', 'Fiches'], ['Marqueurs, 1 lot', 'Papeterie', 'Commandes'], ['Colle en tube', 'Papeterie', 'Commandes'], ['Classeurs', 'Papeterie', 'Commandes'], ['Camille', 'Groupe projet', 'Équipe'], ['Léa', 'Groupe projet', 'Équipe']];
  const net = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  let k = -1, vu = [];
  const suit = () => {
    const t = net(q.value.trim()), portee = root.querySelector('[type=radio]:checked')?.value;
    vu = TOUT.filter((e) => (!portee || e[2] === portee) && net(e[0]).includes(t));
    k = -1;
    z.toggleAttribute('data-plein', !!q.value);
    if (n) { const s = t ? `${vu.length || 'Aucun'} résultat${vu.length > 1 ? 's' : ''}` : ''; if (n.textContent !== s) { n.textContent = s; delete n.dataset.neuf; n.offsetWidth; n.dataset.neuf = ''; } }
    if (!r) return;
    r.replaceChildren(...(vu.length ? vu.slice(0, 4) : [['Rien trouvé. Essaie un seul mot.', '']]).map(([a, b]) => { const l = document.createElement('li'), s = document.createElement('small'); l.textContent = a; s.textContent = b; l.append(s); if (vu.length) l.addEventListener('pointerdown', (e) => { e.preventDefault(); q.value = a; suit(); }); return l; }));
  };
  const vise = (i) => { if (!r || !vu.length) return; const m = Math.min(4, vu.length); k = (i + m) % m; [...r.children].forEach((l, j) => l.toggleAttribute('data-vise', j === k)); };
  q.addEventListener('input', suit);
  root.querySelectorAll('[type=radio]').forEach((b) => b.addEventListener('change', suit));
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); if (q.value) { q.value = ''; suit(); } else q.blur(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); vise(k + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); vise(k < 0 ? -1 : k - 1); }
    if (e.key === 'Enter' && k >= 0) { q.value = vu[k][0]; suit(); }
  });
  x?.addEventListener('click', () => { q.value = ''; suit(); q.focus(); });
  root.querySelector('.o')?.addEventListener('click', () => q.focus());
  const barre = (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.composedPath()[0].matches?.('input:not([type=radio]), textarea')) return;
    if (root.host && !root.host.matches(':hover')) return; // chooser only: several fields share the page
    e.preventDefault(); q.focus();
  };
  document.addEventListener('keydown', barre);
  suit();
  return () => document.removeEventListener('keydown', barre);
}
const LOUPE = '<svg class="p" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5"/></svg>';
const TRAIT = `
.p { flex: none; width: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
input:focus { outline: 0; }
input::placeholder { color: var(--muted); opacity: 1; }`;
const recherche = {
  id: 'recherche', name: 'Champ de recherche', size: 'm',
  spec: 'Loupe à gauche, touche « / » à droite. La touche place le curseur dans le champ.',
  trigger: 'pose la souris sur une carte et appuie sur /, tape « cour », puis Échap',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Loupe à gauche, touche à droite.',
      html: `<div class="z">${LOUPE}<input aria-label="Chercher" placeholder="Chercher" autocomplete="off"><kbd aria-hidden="true">/</kbd></div>`,
      js: chercheJs,
      css: `
.z { display: flex; align-items: center; gap: 10px; width: 100%; height: 47px; padding: 0 10px 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); }
.z:focus-within { outline: 3px solid var(--accent); border-color: var(--accent); }${TRAIT}
input { flex: 1; width: 0; min-width: 0; height: 100%; padding: 0; border: 0; background: none; }
kbd { display: grid; place-items: center; width: 24px; height: 24px; border: 1.5px solid var(--line); border-radius: 4px; font: inherit; font-size: 14px; color: var(--muted); }`,
    },
    {
      id: 'loupe', name: 'Loupe qui s’étire', idea: 'Une icône au repos : le manche de la loupe se couche, puis s’allonge et devient la ligne où l’on écrit.',
      html: `<div class="z"><button class="o" aria-label="Chercher (touche /)"><i class="a"></i></button><i class="b" aria-hidden="true"></i><input aria-label="Chercher" placeholder="Une fiche, un article…" autocomplete="off"><span class="n" role="status"></span></div>`,
      js: chercheJs,
      css: `
.z { position: relative; width: 100%; height: 60px; }
.o { position: absolute; left: 0; top: 4px; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.a { position: absolute; left: 10px; top: 10px; width: 24px; height: 24px; border: 3px solid var(--ink); border-radius: 50%; transition: transform 380ms var(--ease); }
.b { position: absolute; left: 30px; top: 33px; width: 100%; height: 3px; background: var(--ink); transform-origin: 0 50%; rotate: 45deg; scale: .03 1; transition: scale 200ms cubic-bezier(.5, 0, .3, 1), rotate 180ms 160ms var(--ease), translate 180ms 160ms var(--ease), background-color 200ms; pointer-events: none; width: calc(100% - 4px); }
.z:is(:focus-within, [data-plein]) .b { translate: -28px 21px; rotate: 0deg; scale: 1; transition: rotate 160ms var(--ease), translate 160ms var(--ease), scale 320ms 110ms var(--ease), background-color 200ms; }
.z:focus-within .b { background: var(--accent); height: 4px; }
.z:is(:focus-within, [data-plein]) .a { transform: translate(-6px, 3px) scale(.7); }
input { position: absolute; left: 44px; top: 4px; width: calc(100% - 150px); height: 48px; padding: 0; border: 0; background: none; font-size: 19px; opacity: 0; transition: opacity 160ms; pointer-events: none; }
input:focus { outline: 0; }
input::placeholder { color: var(--muted); opacity: 1; }
.z:is(:focus-within, [data-plein]) input { opacity: 1; pointer-events: auto; transition-delay: 120ms; }
.n { position: absolute; right: 0; top: 18px; font-size: 14px; color: var(--muted); }${calme('.z')}`,
    },
    {
      id: 'touche', name: 'Touche enfoncée', idea: 'La touche / a une vraie épaisseur : elle s’enfonce sous le doigt, puis devient le bouton pour effacer.',
      html: `<div class="z"><input aria-label="Chercher" placeholder="Chercher une fiche" autocomplete="off"><button class="x o" aria-label="Chercher, ou effacer"><span></span></button></div>`,
      js: chercheJs,
      css: `
.z { display: flex; align-items: center; gap: 14px; width: 100%; }
input { flex: 1; width: 0; min-width: 0; height: 58px; padding: 0 18px; border: 2px solid var(--ink); border-radius: calc(var(--r) + 4px); background: none; font-size: 18px; }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; }
input::placeholder { color: var(--muted); opacity: 1; }
.x { flex: none; width: 56px; height: 58px; padding: 0 0 7px; border: 0; border-radius: calc(var(--r) + 4px); background: var(--ink); cursor: pointer; }
.x span { display: grid; place-items: center; height: 100%; border: 2px solid var(--ink); border-radius: inherit; background: var(--surface); font-size: 22px; font-weight: 700; transition: transform 90ms ease-out, background-color 160ms, color 160ms; }
.x span::before { content: "/"; }
.x:active span, .z:focus-within .x span { transform: translateY(7px); }
.z:focus-within .x span { color: var(--muted); }
.z[data-plein] .x span { transform: none; background: var(--accent); color: var(--accent-ink); }
.z[data-plein] .x span::before { content: "✕"; font-size: 18px; }
.z[data-plein] .x:active span { transform: translateY(7px); }${calme('.z')}`,
    },
    {
      id: 'question', name: 'Question ouverte', idea: 'Très grand, sans cadre ; des exemples défilent pour montrer tout ce qu’on peut demander.',
      html: `<div class="z"><div class="e" aria-hidden="true"><span>Un point en 20 min</span><span>Avec trois marqueurs</span><span>Le bilan de Léa</span></div><input aria-label="Chercher une fiche, un élément ou une personne" autocomplete="off"><span class="n" role="status"></span></div>`,
      js: chercheJs,
      css: `
.z { position: relative; width: 100%; padding-bottom: 26px; }
input { display: block; width: 100%; height: 60px; padding: 0; border: 0; border-bottom: 4px solid var(--ink); border-radius: 0; background: none; font-size: 29px; font-weight: 700; letter-spacing: -.02em; transition: border-color 160ms; }
input:focus { outline: 0; border-color: var(--accent); }
.e { position: absolute; inset: 0 0 auto; height: 58px; overflow: hidden; pointer-events: none; font-size: 29px; font-weight: 700; letter-spacing: -.02em; line-height: 58px; color: var(--muted); white-space: nowrap; }
.e span { position: absolute; left: 0; opacity: 0; transform: translateY(50px); animation: exemple 9s 2 var(--ease); }
.e span:nth-child(2) { animation-delay: 3s; }
.e span:nth-child(3) { animation-delay: 6s; }
.e span:first-child { animation-fill-mode: forwards; animation-name: exemple, reste; animation-duration: 9s, 1ms; animation-iteration-count: 2, 1; animation-delay: 0s, 18s; }
.z:is(:focus-within, [data-plein]) .e { visibility: hidden; }
.n { position: absolute; bottom: 0; font-size: 14px; color: var(--muted); }
@keyframes exemple { 5%, 30% { opacity: 1; transform: none; } 34%, to { opacity: 0; transform: translateY(-50px); } }
@keyframes reste { to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .e span { animation: none !important; } .e span:first-child { opacity: 1; transform: none; } }`,
    },
    {
      id: 'portee', name: 'Avec sa portée', idea: 'On dit d’abord où chercher ; l’onglet choisi fait corps avec le champ.',
      html: `<div class="z"><div class="g" role="radiogroup" aria-label="Où chercher">${['Fiches', 'Commandes', 'Équipe'].map((t, i) => `<label><input type="radio" name="re4" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div><div class="c">${LOUPE}<input aria-label="Chercher" placeholder="Tape un mot" autocomplete="off"><span class="n" role="status"></span></div></div>`,
      js: chercheJs,
      css: `
.z { width: 100%; }
.g { display: flex; padding-left: 12px; }
.g label { position: relative; cursor: pointer; }
.g input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.g span { display: grid; place-items: center; height: 44px; padding: 0 16px; border: 2px solid transparent; border-bottom: 0; border-radius: var(--r) var(--r) 0 0; color: var(--muted); font-weight: 600; transform: translateY(5px); transition: transform 260ms cubic-bezier(.3, 1.6, .5, 1), color 160ms; }
.g input:checked + span { position: relative; z-index: 1; transform: translateY(2px); border-color: var(--ink); background: var(--surface); color: var(--ink); }
.g input:focus-visible + span { outline: 3px solid var(--accent); outline-offset: -4px; }
.c { display: flex; align-items: center; gap: 10px; height: 54px; padding: 0 14px; border: 2px solid var(--ink); border-radius: calc(var(--r) + 2px); }
.c:focus-within { box-shadow: inset 0 -4px 0 var(--accent); }${TRAIT}
.c input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; background: none; font-size: 17px; }
.n { font-size: 14px; color: var(--muted); white-space: nowrap; }${calme('.z')}`,
    },
    {
      id: 'jetons', name: 'Mots en jetons', idea: 'Chaque mot validé devient un jeton qu’on retire d’un toucher : on voit exactement ce qui filtre.',
      html: `<div class="z"><div class="c">${LOUPE}<input aria-label="Ajouter un critère, puis Entrée" placeholder="végétarien" autocomplete="off"></div><p class="n" role="status"></p></div>`,
      css: `
.z { width: 100%; }
.c { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 60px; padding: 7px 14px; border-radius: 30px; background: var(--sunken); cursor: text; }
.c:focus-within { outline: 3px solid var(--accent); }${TRAIT}
input { flex: 1; min-width: 90px; height: 44px; padding: 0 0 0 4px; border: 0; background: none; }
.j { display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px; border: 0; border-radius: 22px; background: var(--ink); color: var(--surface); font-weight: 600; cursor: pointer; animation: gonfle 280ms cubic-bezier(.3, 1.7, .5, 1); }
.j::after { content: "✕"; font-size: 13px; }
.j[data-part] { animation: degonfle 140ms ease-in forwards; }
.n { margin: 8px 14px 0; font-size: 14px; color: var(--muted); }
@keyframes gonfle { from { transform: scale(.6, .8); opacity: 0; } }
@keyframes degonfle { to { transform: scale(.7); opacity: 0; } }${calme('.z')}`,
      js(root) {
        const c = root.querySelector('.c'), q = root.querySelector('input'), n = root.querySelector('.n');
        const mots = [];
        const dit = () => { n.textContent = mots.length ? `Fiches : ${mots.join(' et ')}` : 'Entrée valide un mot, Retour arrière retire le dernier'; q.placeholder = mots.length ? 'et aussi…' : 'végétarien'; };
        const retire = (b) => { const i = mots.indexOf(b.textContent); if (i < 0) return; mots.splice(i, 1); b.dataset.part = ''; b.onanimationend = () => b.remove(); dit(); q.focus(); };
        const ajoute = (t) => {
          t = t.trim().replace(/,$/, '');
          if (!t || mots.includes(t)) return;
          mots.push(t);
          const b = document.createElement('button');
          b.className = 'j'; b.textContent = t; b.setAttribute('aria-label', `Retirer ${t}`);
          b.addEventListener('click', () => retire(b));
          c.insertBefore(b, q); q.value = ''; dit();
        };
        q.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); ajoute(q.value); }
          if (e.key === 'Backspace' && !q.value) { const d = [...c.querySelectorAll('.j:not([data-part])')].at(-1); if (d) retire(d); }
          if (e.key === 'Escape') q.blur();
        });
        c.addEventListener('click', (e) => { if (e.target === c) q.focus(); });
        const barre = (e) => {
          if (e.key !== '/' || e.metaKey || e.ctrlKey || e.composedPath()[0].matches?.('input, textarea')) return;
          if (root.host && !root.host.matches(':hover')) return; // chooser only: several fields share the page
          e.preventDefault(); q.focus();
        };
        document.addEventListener('keydown', barre);
        ajoute('moins de 30 min'); ajoute('marqueurs');
        return () => document.removeEventListener('keydown', barre);
      },
    },
    {
      id: 'deroule', name: 'Déroule ses résultats', idea: 'Le champ s’allonge vers le bas et montre les réponses dedans : pas de deuxième fenêtre.',
      html: `<div class="z"><div class="c">${LOUPE}<input aria-label="Chercher" placeholder="Chercher" autocomplete="off"><kbd aria-hidden="true">/</kbd></div><div class="d"><ul class="r"></ul></div></div>`,
      js: chercheJs,
      css: `
.z { width: 100%; height: 262px; }
.c { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; height: 54px; padding: 0 16px; background: var(--ink); color: var(--surface); border-radius: calc(var(--r) + 6px); transition: border-radius 200ms; }
.z:focus-within .c { border-radius: calc(var(--r) + 6px) calc(var(--r) + 6px) 0 0; }${TRAIT}
.c input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; background: none; font-size: 17px; caret-color: currentColor; }
.c input::placeholder { color: inherit; opacity: .75; }
kbd { font: inherit; font-weight: 700; opacity: .75; }
.z:focus-within kbd { visibility: hidden; }
.d { display: grid; grid-template-rows: 0fr; visibility: hidden; border: 2px solid var(--ink); border-top: 0; border-radius: 0 0 calc(var(--r) + 6px) calc(var(--r) + 6px); overflow: hidden; transition: grid-template-rows 300ms var(--ease), visibility 300ms; }
.z:focus-within .d { grid-template-rows: 1fr; visibility: visible; }
.r { min-height: 0; margin: 0; padding: 0; list-style: none; overflow: hidden; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 48px; padding: 0 16px; cursor: pointer; }
li:is(:hover, [data-vise]) { background: var(--sunken); }
li[data-vise] { font-weight: 700; }
small { font-size: 14px; font-weight: 400; color: var(--muted); }${calme('.z')}`,
    },
    {
      id: 'compte', name: 'Compte en direct', idea: 'Le nombre de réponses change à chaque lettre : on sait quand s’arrêter de taper.',
      html: `<div class="z"><input aria-label="Chercher" placeholder="Chercher partout" autocomplete="off" value="cou"><div class="b"><span class="n" role="status"></span><button class="x">Effacer</button></div></div>`,
      js: chercheJs,
      css: `
.z { width: 100%; border: 1.5px solid var(--ink); border-radius: var(--r); overflow: hidden; }
.z:focus-within { outline: 3px solid var(--accent); outline-offset: 2px; }
input { display: block; width: 100%; height: 56px; padding: 0 16px; border: 0; background: none; font-size: 19px; }
input:focus { outline: 0; }
input::placeholder { color: var(--muted); opacity: 1; }
.b { display: grid; grid-template-columns: 1fr auto; align-items: center; height: 0; padding: 0 4px 0 16px; background: var(--ink); color: var(--surface); overflow: hidden; transition: height 260ms var(--ease); }
.z[data-plein] .b { height: 46px; }
.n { font-weight: 700; }
.n[data-neuf] { animation: tourne 220ms var(--ease); }
.x { min-height: 44px; padding: 0 12px; border: 0; background: none; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.x:focus-visible { outline-color: currentColor; outline-offset: -5px; }
.z:not([data-plein]) .x { visibility: hidden; }
@keyframes tourne { from { transform: translateY(18px); opacity: 0; } }${calme('.z')}`,
    },
  ],
};

const autoHtml = (p, { attr = '', avant = '' } = {}) => `<div class="a"${attr}>${avant}<label for="${p}">Article</label><div class="c"><input id="${p}" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${p}-l" autocomplete="off" value="cr"></div><ul id="${p}-l" role="listbox" aria-label="Propositions"></ul><p class="s" role="status"></p></div>`;
// One list, drawn differently by each variation. Arrows, Enter and Escape work; focus stays in the field.
function autoJs(root) {
  const a = root.querySelector('.a'), q = root.querySelector('input'), l = root.querySelector('[role=listbox]'), s = root.querySelector('.s');
  const TOUT = [['Craie blanche', 'Papeterie', '1 boîte'], ['Craie de couleur', 'Papeterie', '1 boîte'], ['Crayons', 'Papeterie', '1 lot'], ['Crochets', 'Mobilier', '1 sachet'], ['Adaptateurs', 'Informatique', '2 pièces'], ['Câbles', 'Informatique', '1 pièce'], ['Cartouches', 'Impression', '2 pièces'], ['Colle', 'Papeterie', '1 tube'], ['Ruban adhésif', 'Papeterie', '1 rouleau'], ['Cahiers', 'Papeterie', '1 lot'], ['Classeurs', 'Papeterie', '2 pièces'], ['Trombones', 'Papeterie', '2 boîtes']];
  const net = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  let vus = [], i = 0;
  const vise = (n) => {
    const o = [...l.querySelectorAll('[role=option]')];
    if (!o.length) return;
    i = (n + o.length) % o.length;
    o.forEach((x, k) => x.setAttribute('aria-selected', k === i));
    q.setAttribute('aria-activedescendant', o[i].id);
    a.style.setProperty('--i', i);
    a.style.setProperty('--y', `${o[i].offsetTop}px`);
  };
  const ouvre = (y) => { a.toggleAttribute('data-ouvert', y); q.setAttribute('aria-expanded', y); };
  const choisir = (e) => {
    if (!e) { s.textContent = `« ${q.value.trim()} » est proposé. Il sera ajouté après relecture.`; ouvre(false); return; }
    q.value = e[0]; s.textContent = `${e[0]}, ${e[2]}, catégorie ${e[1].toLowerCase()}`; ouvre(false);
  };
  const ligne = (role, id, ...dedans) => { const x = document.createElement('li'); if (role) x.setAttribute('role', role); if (id) x.id = id; x.append(...dedans); return x; };
  const suit = () => {
    const t = net(q.value.trim());
    vus = t ? TOUT.filter((e) => net(e[0]).split(/[\s']/).some((m) => m.startsWith(t)) || net(e[0]).startsWith(t)) : TOUT.slice(0, 4);
    if ('groupe' in a.dataset) vus = [...vus].sort((x, y) => x[1].localeCompare(y[1]));
    vus = vus.slice(0, 5);
    const lignes = vus.map((e, n) => {
      const k = t ? net(e[0]).search(new RegExp(`(^|[\\s'])${t.replace(/[^a-z0-9 ]/g, '')}`)) : -1, d = k > 0 ? k + 1 : k, nom = document.createElement('span'), r = document.createElement('small');
      if (d >= 0) { const m = document.createElement('mark'); m.textContent = e[0].slice(d, d + t.length); nom.append(e[0].slice(0, d), m, e[0].slice(d + t.length)); } else nom.textContent = e[0];
      r.textContent = 'quantite' in a.dataset ? e[2] : e[1];
      const x = ligne('option', `${q.id}-${n}`, nom, r);
      if ('groupe' in a.dataset && e[1] !== vus[n - 1]?.[1]) x.dataset.tete = e[1];
      x.addEventListener('click', () => choisir(e));
      return x;
    });
    if (!vus.length) {
      const r = ligne('presentation', '', 'Aucun résultat'), p = ligne('option', `${q.id}-p`, `+ Proposer « ${q.value.trim()} »`);
      r.className = 'rien'; p.className = 'plus';
      p.addEventListener('click', () => choisir());
      lignes.push(r, p);
    }
    l.replaceChildren(...lignes);
    s.textContent = '';
    ouvre(true);
    vise(0);
  };
  q.addEventListener('input', suit);
  q.addEventListener('focus', () => { if (!a.hasAttribute('data-ouvert')) q.select(); });
  q.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); if (a.hasAttribute('data-ouvert')) vise(i + d); else suit(); }
    if (e.key === 'Escape') ouvre(false);
    if (e.key === 'Enter' && a.hasAttribute('data-ouvert')) { e.preventDefault(); choisir(vus[i]); }
  });
  l.addEventListener('pointerdown', (e) => e.preventDefault());
  l.addEventListener('pointermove', (e) => { const o = e.target.closest?.('[role=option]'), n = [...l.querySelectorAll('[role=option]')].indexOf(o); if (n >= 0 && n !== i) vise(n); });
  suit();
}
const auto = {
  id: 'auto', name: 'Autocomplétion', size: 'm',
  spec: 'Liste flottante sous le champ, option active marquée d’une barre à gauche, « Aucun résultat » et « + Proposer ».',
  trigger: 'tape « co », descends avec les flèches, puis tape « zzz » pour voir le cas sans résultat',
  variants: [
    {
      id: 'actuel', name: 'Comme décrit', idea: 'Liste flottante, barre à gauche de l’option active.',
      html: autoHtml('au0'), js: autoJs,
      css: `
.a { position: relative; width: 100%; height: 300px; }
label { display: block; margin-bottom: 4px; font-size: 14px; font-weight: 600; }
input { width: 100%; height: 44px; padding: 0 12px; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; border-color: var(--accent); }
ul { position: absolute; left: 0; right: 0; top: 74px; margin: 0; padding: 0; list-style: none; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); overflow: hidden; visibility: hidden; }
.a[data-ouvert] ul { visibility: visible; }
li { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding: 0 12px; border-left: 4px solid transparent; cursor: pointer; }
li[aria-selected=true] { border-left-color: var(--accent); background: var(--sunken); }
mark { background: none; color: inherit; }
small { font-size: 14px; color: var(--muted); }
.rien { color: var(--muted); cursor: default; }
.s { margin: 8px 0 0; font-size: 14px; color: var(--muted); }`,
    },
    {
      id: 'suite', name: 'Suite en gris', idea: 'Aucune liste : la fin du mot s’écrit en gris derrière le curseur, flèche droite pour accepter.',
      html: `<div class="a"><label for="au1">Article</label><div class="c"><span class="g" aria-hidden="true"><i></i><b></b></span><input id="au1" autocomplete="off" value="cr" aria-describedby="au1-s"></div><div class="k"><button class="ok">Accepter →</button><button class="autre">Un autre ↓</button></div><p class="s" id="au1-s" role="status"></p></div>`,
      css: `
.a { width: 100%; }
label { font-size: 15px; color: var(--muted); }
.c { position: relative; border-bottom: 3px solid var(--ink); }
.c:focus-within { border-color: var(--accent); }
input, .g { display: block; width: 100%; height: 58px; padding: 0; border: 0; background: none; font-size: 27px; font-weight: 700; letter-spacing: -.01em; line-height: 58px; }
input { position: relative; }
input:focus { outline: 0; }
.g { position: absolute; inset: 0; white-space: pre; overflow: hidden; }
.g i { visibility: hidden; font-style: normal; }
.g b { display: inline-block; color: var(--muted); font-weight: 400; }
.g b[data-neuf] { animation: coule 260ms var(--ease); }
.k { display: flex; gap: 20px; }
.k button { min-height: 48px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.k button:disabled { visibility: hidden; }
.s { min-height: 1.4em; margin: 0; font-size: 14px; color: var(--muted); }
@keyframes coule { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }${calme('.a')}`,
      js(root) {
        const q = root.querySelector('input'), i = root.querySelector('.g i'), b = root.querySelector('.g b'), s = root.querySelector('.s'), ok = root.querySelector('.ok'), autre = root.querySelector('.autre');
        const TOUT = ['Craie blanche', 'Craie de couleur', 'Crayons', 'Crochets', 'Adaptateurs', 'Câbles', 'Cartouches', 'Colle', 'Classeurs', 'Trombones'];
        const net = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
        let vus = [], k = 0;
        const peint = () => {
          const m = vus[k], t = q.value;
          i.textContent = t;
          b.textContent = m ? m.slice(t.length) : '';
          delete b.dataset.neuf; b.offsetWidth; b.dataset.neuf = '';
          autre.disabled = vus.length < 2; ok.disabled = !t.trim() || !!(m && m.length === t.length);
          ok.textContent = m || !t.trim() ? 'Accepter →' : '+ Proposer ce mot';
          s.textContent = !t.trim() ? 'Tape les premières lettres' : !m ? 'Aucun résultat' : m.length === t.length ? 'Reconnu' : vus.length > 1 ? `${m}, ${k + 1} sur ${vus.length}` : m;
        };
        const suit = () => { const t = net(q.value); k = 0; vus = t.trim() ? TOUT.filter((x) => net(x).startsWith(t)) : []; peint(); };
        const prend = () => { if (vus[k]) { q.value = vus[k]; vus = [vus[k]]; k = 0; peint(); } else if (q.value.trim()) { peint(); ok.disabled = true; s.textContent = `« ${q.value.trim()} » est proposé.`; } };
        const suivant = (d) => { if (vus.length) { k = (k + d + vus.length) % vus.length; peint(); } };
        q.addEventListener('input', suit);
        q.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); suivant(e.key === 'ArrowDown' ? 1 : -1); }
          if (e.key === 'Enter' || (e.key === 'ArrowRight' && q.selectionStart === q.value.length)) { e.preventDefault(); prend(); }
        });
        ok.addEventListener('click', () => { prend(); q.focus(); });
        autre.addEventListener('click', () => { suivant(1); q.focus(); });
        suit();
      },
    },
    {
      id: 'marqueur', name: 'Marqueur', idea: 'Les lettres trouvées sont surlignées, et un bloc plein glisse d’une réponse à l’autre.',
      html: autoHtml('au2'), js: autoJs,
      css: `
.a { position: relative; width: 100%; min-height: 330px; }
label { display: block; margin-bottom: 6px; font-weight: 600; }
.c { border: 2px solid var(--ink); border-radius: calc(var(--r) + 2px) calc(var(--r) + 2px) 0 0; }
.c:focus-within { outline: 3px solid var(--accent); outline-offset: 1px; }
input { width: 100%; height: 52px; padding: 0 16px; border: 0; background: none; font-size: 18px; }
input:focus { outline: 0; }
ul { position: relative; margin: 0; padding: 0; list-style: none; border: 2px solid var(--ink); border-top: 0; border-radius: 0 0 calc(var(--r) + 2px) calc(var(--r) + 2px); overflow: hidden; }
.a:not([data-ouvert]) ul { display: none; }
ul::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 46px; background: var(--ink); transform: translateY(var(--y, 0)); transition: transform 220ms var(--ease); }
li { position: relative; display: flex; align-items: center; justify-content: space-between; min-height: 46px; padding: 0 16px; cursor: pointer; transition: color 120ms; }
li[aria-selected=true] { color: var(--surface); }
small { font-size: 14px; color: var(--muted); }
li[aria-selected=true] small { color: inherit; }
mark { color: inherit; font-weight: 700; background: linear-gradient(color-mix(in srgb, var(--accent) 45%, transparent), color-mix(in srgb, var(--accent) 45%, transparent)) 0 0 / 100% 100% no-repeat; animation: trace 300ms var(--ease); }
.rien { color: var(--muted); cursor: default; }
.s { margin: 10px 0 0; font-size: 14px; color: var(--muted); }
@keyframes trace { from { background-size: 0 100%; } }${calme('.a')}`,
    },
    {
      id: 'categories', name: 'Rangé par catégorie', idea: 'Les réponses sont classées comme dans la réserve : on voit d’un coup de quel côté chercher.',
      html: autoHtml('au3', { attr: ' data-groupe' }), js: autoJs,
      css: `
.a { width: 100%; min-height: 340px; }
label { font-size: 14px; color: var(--muted); }
input { width: 100%; height: 48px; padding: 0; border: 0; border-bottom: 2px solid var(--ink); border-radius: 0; background: none; font-size: 21px; font-weight: 600; }
input:focus { outline: 0; border-bottom: 4px solid var(--accent); }
ul { margin: 0; padding: 0; list-style: none; }
.a:not([data-ouvert]) ul { display: none; }
li { position: relative; display: flex; align-items: center; min-height: 46px; margin-left: 116px; padding: 0 12px; border-radius: var(--r); cursor: pointer; }
li[data-tete]::before { content: attr(data-tete); position: absolute; left: -116px; font-size: 14px; color: var(--muted); }
li[data-tete]:not(:first-child)::after { content: ""; position: absolute; left: -116px; right: 0; top: 0; border-top: 1px solid var(--line); }
li span { transition: translate 220ms var(--ease); }
li[aria-selected=true] span { translate: 14px; font-weight: 700; }
li span::before { content: "→"; position: absolute; left: -20px; opacity: 0; }
li[aria-selected=true] span::before { opacity: 1; }
li span { position: relative; }
li[aria-selected=true] { background: var(--sunken); }
li[aria-selected=true] span { translate: 20px; }
mark { background: none; color: inherit; }
small { display: none; }
.rien { margin-left: 0; padding: 0; color: var(--muted); cursor: default; }
.plus { margin-left: 0; font-weight: 700; }
.s { margin: 12px 0 0; font-size: 14px; color: var(--muted); }${calme('.a')}`,
    },
    {
      id: 'bouchees', name: 'En bouchées', idea: 'Les réponses sont de gros boutons côte à côte, à portée de pouce ; on en prend plusieurs de suite.',
      html: `<div class="a"><div class="b" role="group" aria-label="Déjà ajoutés"></div><div class="p" role="group" aria-label="Propositions"></div><label><span class="sr">Article</span><input autocomplete="off" value="cr" placeholder="Article suivant"></label><p class="sr" role="status"></p></div>`,
      css: `
.a { display: flex; flex-direction: column; justify-content: end; gap: 10px; width: 100%; min-height: 260px; }
.b { display: flex; flex-wrap: wrap; gap: 4px 14px; min-height: 44px; align-items: center; font-weight: 700; font-size: 18px; }
.b:empty::before { content: "Rien d’ajouté"; color: var(--muted); font-weight: 400; font-size: 16px; }
.b button { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 700; cursor: pointer; animation: arrive 300ms var(--ease); }
.b button:hover { text-decoration: line-through; }
.p { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.p button { min-height: 52px; padding: 4px 12px; border: 0; border-radius: var(--r); background: var(--sunken); text-align: left; cursor: pointer; animation: bouchee 260ms cubic-bezier(.3, 1.5, .5, 1) backwards; }
.p button:nth-child(2) { animation-delay: 30ms; } .p button:nth-child(3) { animation-delay: 60ms; } .p button:nth-child(4) { animation-delay: 90ms; }
.p button:first-child { background: var(--ink); color: var(--surface); }
.p .rien { align-self: center; color: var(--muted); }
input { width: 100%; height: 56px; padding: 0 20px; border: 2px solid var(--ink); border-radius: 28px; background: none; font-size: 18px; }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; }
@keyframes bouchee { from { transform: scale(.85); opacity: 0; } }
@keyframes arrive { from { transform: translateY(60px); opacity: 0; } }${SR}${calme('.a')}`,
      js(root) {
        const b = root.querySelector('.b'), p = root.querySelector('.p'), q = root.querySelector('input'), s = root.querySelector('[role=status]');
        const TOUT = ['Craie blanche', 'Craie de couleur', 'Crayons', 'Crochets', 'Adaptateurs', 'Câbles', 'Cartouches', 'Colle', 'Classeurs', 'Trombones'];
        const net = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), pris = new Set();
        const bouton = (t, f) => { const x = document.createElement('button'); x.textContent = t; x.addEventListener('click', f); return x; };
        const ajoute = (m) => {
          pris.add(m);
          const x = bouton(m, () => { pris.delete(m); x.remove(); suit(); q.focus(); });
          x.setAttribute('aria-label', `Retirer ${m}`);
          b.append(x); q.value = ''; s.textContent = `${m} ajouté`; suit(); q.focus();
        };
        function suit() {
          const t = net(q.value.trim()), vus = TOUT.filter((m) => !pris.has(m) && net(m).startsWith(t)).slice(0, 4);
          if (vus.length) { p.replaceChildren(...vus.map((m) => bouton(m, () => ajoute(m)))); return; }
          const r = document.createElement('span'); r.className = 'rien'; r.textContent = 'Aucun résultat';
          const mot = q.value.trim();
          p.replaceChildren(r, bouton(`+ Proposer « ${mot} »`, () => ajoute(mot)));
        }
        q.addEventListener('input', suit);
        q.addEventListener('keydown', (e) => { if (e.key === 'Enter' && q.value.trim()) { e.preventDefault(); p.querySelector('button')?.click(); } if (e.key === 'Backspace' && !q.value) b.lastElementChild?.click(); });
        suit();
      },
    },
    {
      id: 'quantite', name: 'Avec la quantité', idea: 'Chaque réponse porte déjà ta quantité habituelle : un choix remplit deux champs d’un coup.',
      html: autoHtml('au5', { attr: ' data-quantite' }).replace('</div><ul', '<b class="h" aria-hidden="true"></b></div><ul'), js: autoJs,
      css: `
.a { width: 100%; min-height: 330px; }
label { display: block; margin-bottom: 6px; font-weight: 600; }
.c { display: flex; }
input { flex: 1; width: 0; min-width: 0; height: 52px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-size: 17px; }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; }
.h { display: none; }
ul { margin: 8px 0 0; padding: 0; list-style: none; perspective: 900px; }
li { display: grid; grid-template-columns: 1fr 96px; align-items: center; min-height: 46px; margin-bottom: 3px; background: var(--sunken); border-radius: var(--r); overflow: hidden; cursor: pointer; transform-origin: 50% 0; animation: volet 240ms var(--ease) backwards; }
li:nth-child(2) { animation-delay: 35ms; } li:nth-child(3) { animation-delay: 70ms; } li:nth-child(4) { animation-delay: 105ms; } li:nth-child(5) { animation-delay: 140ms; }
.a:not([data-ouvert]) ul { display: none; }
li span { padding: 0 14px; }
small { display: grid; place-items: center; height: 100%; font-size: 15px; font-weight: 700; border-left: 3px solid var(--surface); transition: background-color 140ms, color 140ms; }
li[aria-selected=true] { outline: 2px solid var(--ink); outline-offset: -2px; }
li[aria-selected=true] small { background: var(--accent); color: var(--accent-ink); }
mark { background: none; color: inherit; font-weight: 700; }
.rien, .plus { grid-template-columns: 1fr; padding: 0 14px; }
.rien { background: none; color: var(--muted); cursor: default; }
.s:not(:empty) { margin: 8px 0 0; padding: 14px; background: var(--accent); color: var(--accent-ink); border-radius: var(--r); font-weight: 700; animation: volet 260ms var(--ease); transform-origin: 50% 0; }
@keyframes volet { from { transform: rotateX(-80deg); opacity: 0; } }${calme('.a')}`,
    },
    {
      id: 'carte', name: 'Une seule réponse', idea: 'La meilleure réponse en très grand, les autres en file : on valide sans lire une liste.',
      html: `<div class="a"><label for="au6">Article</label><input id="au6" autocomplete="off" value="cr"><div class="v" aria-live="polite"></div><div class="k"><button class="non">Pas celui-là</button><button class="oui">Ajouter</button></div></div>`,
      css: `
.a { width: 100%; max-width: 360px; }
label { font-size: 14px; color: var(--muted); }
input { display: block; width: 100%; height: 44px; padding: 0; border: 0; border-bottom: 2px solid var(--line); border-radius: 0; background: none; font-size: 18px; }
input:focus { outline: 0; border-color: var(--accent); box-shadow: 0 2px 0 var(--accent); }
.v { position: relative; height: 148px; margin: 18px 0 10px; }
.v div { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 14px 16px; border: 2px solid var(--ink); border-radius: calc(var(--r) * 2); background: var(--surface); transform: translate(calc(var(--k) * 7px), calc(var(--k) * -7px)); transition: transform 280ms var(--ease); }
.v div[data-part] { transform: translateX(-120%) rotate(-9deg); opacity: 0; transition: transform 300ms cubic-bezier(.5, 0, .8, .5), opacity 60ms 240ms; }
.v b { font-size: 29px; line-height: 1.05; letter-spacing: -.02em; }
.v small { font-size: 15px; color: var(--muted); }
.v div[data-pris] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
.v div[data-pris] small { color: inherit; }
.k { display: flex; gap: 8px; }
.k button { flex: 1; min-height: 48px; border: 2px solid var(--ink); border-radius: var(--r); background: none; font-weight: 700; cursor: pointer; }
.k .oui { background: var(--ink); color: var(--surface); }
.k button:disabled { opacity: .5; cursor: not-allowed; }${calme('.a')}`,
      js(root) {
        const q = root.querySelector('input'), v = root.querySelector('.v'), non = root.querySelector('.non'), oui = root.querySelector('.oui');
        const TOUT = [['Craie blanche', 'Papeterie'], ['Craie de couleur', 'Papeterie'], ['Crayons', 'Papeterie'], ['Crochets', 'Mobilier'], ['Cartouches', 'Impression'], ['Colle', 'Papeterie'], ['Classeurs', 'Papeterie'], ['Adaptateurs', 'Informatique'], ['Trombones', 'Papeterie']];
        const net = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
        let file = [];
        const carte = ([a, b]) => { const d = document.createElement('div'), g = document.createElement('b'), s = document.createElement('small'); g.textContent = a; s.textContent = b; d.append(s, g); return d; };
        const range = () => { [...v.querySelectorAll('div:not([data-part])')].reverse().forEach((d, k) => { d.style.setProperty('--k', Math.min(k, 2)); d.style.visibility = k > 2 ? 'hidden' : ''; d.ariaHidden = k > 0; }); };
        const suit = () => {
          const t = net(q.value.trim());
          file = TOUT.filter((e) => net(e[0]).startsWith(t));
          const vide = !file.length;
          v.replaceChildren(...(vide ? [[`+ Proposer « ${q.value.trim()} »`, 'Aucun résultat']] : file).map(carte).reverse());
          non.disabled = file.length < 2; oui.disabled = false; oui.textContent = vide ? 'Proposer' : 'Ajouter';
          range();
        };
        q.addEventListener('input', suit);
        non.addEventListener('click', () => {
          const d = [...v.querySelectorAll('div:not([data-part])')].at(-1), e = file.shift();
          file.push(e); d.dataset.part = '';
          setTimeout(() => d.remove(), 320);
          v.prepend(carte(e)); range();
        });
        oui.addEventListener('click', () => {
          const d = [...v.querySelectorAll('div:not([data-part])')].at(-1);
          d.dataset.pris = ''; d.querySelector('small').textContent = file.length ? 'Ajouté à la fiche' : 'Proposé, en attente de relecture';
          non.disabled = oui.disabled = true;
        });
        q.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !oui.disabled) { e.preventDefault(); oui.click(); } if (e.key === 'ArrowDown' && !non.disabled) { e.preventDefault(); non.click(); } });
        suit();
      },
    },
    {
      id: 'mur', name: 'Mur de mots', idea: 'Toute l’armoire est affichée ; taper éteint ce qui ne va pas, et le bon mot saute aux yeux.',
      html: `<div class="a"><input aria-label="Article" autocomplete="off" placeholder="Tape pour éteindre" value="c"><div class="m" role="group" aria-label="Armoire"></div><p role="status"></p></div>`,
      css: `
.a { width: 100%; }
input { width: 100%; height: 48px; padding: 0 14px; border: 1.5px solid var(--ink); border-radius: var(--r); background: none; font-size: 17px; }
input:focus { outline: 3px solid var(--accent); outline-offset: 0; }
.m { display: flex; flex-wrap: wrap; align-items: center; gap: 0 14px; margin: 12px 0 4px; }
.m button { min-height: 44px; min-width: 44px; padding: 0 2px; text-align: left; border: 0; background: none; font-size: 21px; font-weight: 700; letter-spacing: -.01em; cursor: pointer; transition: opacity 260ms, color 100ms, background-color 100ms; }
.m button:disabled { opacity: .22; font-weight: 700; cursor: default; }
.m button[data-seul] { text-decoration: underline 4px var(--accent); text-underline-offset: 6px; }
.m button[aria-pressed=true] { background: var(--ink); color: var(--surface); padding: 0 10px; border-radius: var(--r); opacity: 1; }
.m .plus { flex-basis: 100%; text-align: left; font-size: 18px; animation: monte 260ms var(--ease); }
p { margin: 0; min-height: 1.4em; font-size: 14px; color: var(--muted); }
@keyframes monte { from { transform: translateY(12px); opacity: 0; } }${calme('.a')}`,
      js(root) {
        const q = root.querySelector('input'), m = root.querySelector('.m'), s = root.querySelector('p');
        const net = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
        const mots = ['Agrafes', 'Classeurs', 'Cartouches', 'Colle', 'Craie', 'Feutres', 'Lampes', 'Étiquettes', 'Enveloppes', 'Trombones', 'Ruban', 'Stylos', 'Toner'].map((t) => {
          const b = document.createElement('button');
          b.textContent = t; b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); suit(); });
          m.append(b);
          return b;
        });
        function suit() {
          const t = net(q.value.trim()), bons = mots.filter((b) => net(b.textContent.replace('Œ', 'Oe')).startsWith(t));
          mots.forEach((b) => { b.disabled = !bons.includes(b) && b.getAttribute('aria-pressed') !== 'true'; b.toggleAttribute('data-seul', bons.length === 1 && b === bons[0]); });
          m.querySelector('.plus')?.remove();
          const pris = mots.filter((b) => b.getAttribute('aria-pressed') === 'true').length;
          s.textContent = !bons.length ? 'Aucun résultat' : bons.length === 1 && t ? `Entrée pour prendre ${bons[0].textContent.toLowerCase()}` : pris ? `${pris} pris` : '';
          if (!bons.length) {
            const b = document.createElement('button');
            b.className = 'plus'; b.textContent = `+ Proposer « ${q.value.trim()} »`;
            b.addEventListener('click', () => { s.textContent = `« ${q.value.trim()} » est proposé.`; b.remove(); });
            m.append(b);
          }
          return bons;
        }
        q.addEventListener('input', suit);
        q.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const b = suit(); if (b.length === 1) { b[0].click(); q.value = ''; suit(); } });
        suit();
      },
    },
  ],
};

export default {
  id: 'saisie', label: 'Saisie',
  items: [champ, zone, otp, date, nombre, liste, fichier, coche, recherche, auto],
};
