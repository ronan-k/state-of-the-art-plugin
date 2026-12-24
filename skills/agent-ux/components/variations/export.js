// Turns a variation into code that can sit beside others on one page: its CSS is nested under one class, its keyframes get their own names.
export const tidy = (t) => t.replace(/^\n+|\s+$/g, '');
export const jsOf = (v, name) => { const t = v.js.toString(); return /^js\s*\(/.test(t) ? `function ${name}${t.slice(2)}` : `const ${name} = ${t}`; };
const W = ':is([class^="v-"], [class*=" v-"])';
const TAGS = 'header, footer, nav, main, section, article, aside, h1, h2, h3, h4, p, ul, ol, li, dl, dt, dd, label, fieldset, legend, button, input, select, textarea, output, figure, table, th, td, b, i, strong, em, small, span';
// First undo what the app's own stylesheet does to bare tags, then the few rules every variation was drawn with. Links keep the app's look.
export const COMMON = `:where(${W}) :is(${TAGS}) { all: revert; }
${W} [hidden] { display: none; }
${W}, ${W} *, ${W} ::before, ${W} ::after { box-sizing: border-box; }
${W} { color: var(--ink); }
:where(${W}) :is(button, input, select, textarea) { font: inherit; color: inherit; }
${W} :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }`;

function blocks(css) {
  const out = [];
  let depth = 0, from = 0, quote = '';
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (c === '/' && css[i + 1] === '*') { i = css.indexOf('*/', i) + 1; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) { out.push(css.slice(from, i + 1).trim()); from = i + 1; }
  }
  return out;
}

const HELP = `const vTous = (root, s) => [...root.querySelectorAll(s)].filter((x) => x.parentElement.closest('${W}') === root);
const vUn = (root, s) => vTous(root, s)[0] || null;`;

export function scoped(key, v) {
  const name = `v-${key.replace('/', '-')}`;
  const fn = name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const list = blocks(v.css);
  const top = list.filter((b) => /^(\/\*.*?\*\/\s*)*@(keyframes|property)/s.test(b));
  const frames = top.map((b) => b.match(/@keyframes\s+([\w-]+)/)?.[1]).filter(Boolean);
  // The page frame resets its buttons with no weight at all: here they must hold against the app's `button:hover`.
  const own = (t) => t.replace(/:where\(\.tel\) :where\(/g, ':where(.tel) :is(').replace(/(animation(?:-name)?\s*:)([^;}]*)/g, (_, p, val) => p + frames.reduce((x, f) => x.replace(new RegExp(`(^|[\\s,])${f}(?=[\\s,]|$)`, 'g'), `$1${name}-${f}`), val));
  const css = [
    ...top.map((b) => own(b.replace(/@keyframes\s+([\w-]+)/, `@keyframes ${name}-$1`))),
    // Stops at the next variation inside this one: both use short class names. `:scope` around the rules outranks the app's `button:hover`.
    `@scope (.${name}) to (:scope ${W}) {\n:scope {\n${list.filter((b) => !top.includes(b)).map((b) => own(b).replace(/^/gm, '  ')).join('\n')}\n}\n}`,
  ].join('\n');
  // Outside a shadow root the focus belongs to the document, and keyframes carry their new names.
  const start = `document.querySelectorAll('.${name}').forEach((x) => ${fn}(x));`;
  const js = v.js && jsOf(v, fn).replaceAll('root.activeElement', 'document.activeElement');
  const named = js && frames.reduce((t, f) => t.replaceAll(`animationName === '${f}'`, `animationName === '${name}-${f}'`), js);
  // Looks for its own parts only, not for those of a variation placed inside it.
  const bare = named?.replaceAll('root.querySelectorAll(', 'vTous(root, ').replaceAll('root.querySelector(', 'vUn(root, ');
  return {
    name,
    fn,
    module: named && `${HELP}\n\nexport ${bare}`,
    plain: named && `${HELP}\n${bare}`,
    bare: named && `${bare}\n${start}`,
    html: `<div class="${name}">\n${tidy(v.html).replace(/^\s*\n/, '')}\n</div>`,
    css,
    js: named && `${HELP}\n\n${bare}\n${start}`,
  };
}

/* ---------- the folder given to the session that works on the app ---------- */

const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
/** A zip of text files, stored without compression: { 'path': 'text' } to bytes. */
export function zip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const list = [];
  let at = 0;
  const push = (to, b) => { to.push(b); return b.length; };
  const head = (sig, name, data, tail) => {
    const v = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46));
    const o = sig === 0x04034b50 ? 0 : 2; // the central entry has one more field in front
    v.setUint32(0, sig, true);
    if (o) v.setUint16(4, 20, true);
    v.setUint16(4 + o, 20, true);
    v.setUint16(6 + o, 0x0800, true); // names are UTF-8
    v.setUint16(12 + o, 0x5c21, true); // a fixed date (2026-01-01): the same picks give the same file
    v.setUint32(14 + o, crc(data), true);
    v.setUint32(18 + o, data.length, true);
    v.setUint32(22 + o, data.length, true);
    v.setUint16(26 + o, name.length, true);
    if (o) v.setUint32(42, tail, true);
    return new Uint8Array(v.buffer);
  };
  for (const [path, text] of Object.entries(files)) {
    const name = enc.encode(path);
    const data = enc.encode(text);
    list.push(head(0x02014b50, name, data, at), name);
    at += push(parts, head(0x04034b50, name, data)) + push(parts, name) + push(parts, data);
  }
  const size = list.reduce((n, b) => n + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, list.length / 2, true);
  end.setUint16(10, list.length / 2, true);
  end.setUint32(12, size, true);
  end.setUint32(16, at, true);
  const out = new Uint8Array(at + size + 22);
  let i = 0;
  for (const b of [...parts, ...list, new Uint8Array(end.buffer)]) { out.set(b, i); i += b.length; }
  return out;
}

const ROLES = [
  ['Annuler après une action', 'retours/annulation', 'boutons/destructif', 'attente/annulation', 'assistant/annuler'],
  ['Ligne de liste qu’on coche', 'listes/ligne-cocher', 'gestes/ligne-cochee', 'gestes/coche', 'saisie/case', 'textes/barre'],
  ['Plus et moins', 'boutons/quantite', 'saisie/nombre'],
  ['Onglets et navigation du bas', 'dispositions/navigation', 'couches/en-tete', 'couches/rail', 'gestes/onglet', 'boutons/onglets'],
  ['Chercher', 'dispositions/chercher', 'saisie/recherche', 'couches/palette', 'saisie/auto'],
  ['Micro', 'assistant/micro', 'boutons/micro', 'points/ecoute'],
  ['Titre de page', 'textes/titre-page', 'gestes/titre'],
  ['Attente', 'attente/squelette', 'retours/chargement', 'points/reflexion'],
  ['Pastille d’alertes', 'points/alertes', 'points/neutre'],
  ['Étiquette', 'textes/etiquettes', 'textes/pastille', 'boutons/filtres'],
];

/** The files for the picks. `picks`: [{ key, section, name, spec, note, v }], v without code for a remark alone or a whole page (v.url).
 *  `roles`: { light: {'--accent': …}, dark: {…} }. One element is one folder entry, so a session reads the index, then only what it is applying. */
export function folder(picks, roles) {
  const files = {};
  const vars = (o) => Object.entries(o).map(([k, x]) => `  ${k}: ${x};`).join('\n');
  files['roles.css'] = `/* Valeurs de la page de choix, pour que l'aperçu marche seul. Dans l'app, relie chaque rôle à la variable qui existe déjà. */\n:root {\n  color-scheme: light;\n${vars(roles.light)}\n}\n[data-theme="dark"] {\n  color-scheme: dark;\n${vars(roles.dark)}\n}\n`;
  files['commun.css'] = `/* À charger une fois, avant les fichiers des éléments. */\n${COMMON}\n`;
  const lines = [];
  const shown = [];
  let last = '';
  for (const p of picks) {
    if (p.section !== last) { lines.push('', `## ${last = p.section}`, ''); }
    const code = p.v && !p.v.url;
    const x = code && scoped(p.key, p.v);
    if (x) {
      files[`${p.key}.html`] = `${x.html}\n`;
      files[`${p.key}.css`] = `${x.css}\n`;
      if (x.js) files[`${p.key}.js`] = `${x.module}\n`;
      shown.push({ ...p, x });
    }
    lines.push(`- **${p.name} : ${p.v ? p.v.name : 'pas encore de choix'}.** ${p.v?.idea || ''}${x ? ` Fichiers : \`${p.key}.html\`, \`.css\`${x.js ? ', `.js`' : ''}.` : p.v?.url ? ` À regarder : ${p.v.url}` : ''}${p.note ? `\n  - **Remarque du propriétaire, elle passe avant le code :** ${p.note}` : ''}`);
  }
  // Several elements of the inventory can hold one role in the app: say which one draws it, before a session has to guess.
  const at = new Map(picks.filter((p) => p.v).map((p) => [p.key, p]));
  const same = ROLES.map(([role, first, ...rest]) => [role, at.get(first), rest.map((k) => at.get(k)).filter(Boolean)]).filter(([, a, r]) => a && r.length);
  const partage = same.length ? `\n## Quand plusieurs choix visent le même endroit\n\nLe premier décide de la forme ; les autres n'apportent que ce qui est dit. En cas de doute, demande au propriétaire.\n\n${same.map(([role, a, r]) => `- **${role} :** \`${a.key}\` (${a.v.name}). Aussi : ${r.map((p) => `\`${p.key}\` (${p.v.name})`).join(', ')}.`).join('\n')}\n` : '';
  files['LISEZ-MOI.md'] = `# Variations choisies

${shown.length} éléments choisis par le propriétaire de l'app. Ouvre \`apercu.html\` pour les voir tous en vrai.

## Pour la session qui les applique

**Avant de commencer**

1. Lis cette page, puis seulement les fichiers de l'élément que tu appliques. Un élément à la fois, un commit chacun. Ordre : éléments partagés (boutons, champs, étiquettes, lignes), puis couches et retours, puis pages.
2. Relie les rôles de couleur (\`roles.css\`) aux variables de l'app, sans copier les valeurs : \`--accent\`, \`--accent-ink\` (texte posé dessus), \`--ink\`, \`--muted\`, \`--line\`, \`--surface\` (le fond juste sous l'élément : redéfinis-le là où l'app en a un autre), \`--sunken\`, \`--alert\`, \`--alert-ink\`, \`--ok\`, \`--warn\`, \`--r\` (arrondi), \`--ease\` (courbe). Un rôle que l'app n'a pas : crée-le, en clair et en sombre. Pose aussi \`color-scheme: light\` ou \`dark\` avec le thème : \`commun.css\` rend aux champs et aux boutons l'aspect du navigateur.
3. Charge le CSS de l'app d'abord, puis \`commun.css\` une fois, puis les fichiers des éléments. \`commun.css\` annule les styles de l'app sur les balises nues à l'intérieur d'un élément : un composant à toi placé dedans est à restyler par une classe. Range ces fichiers là où l'app range ses composants, sous les noms qu'elle emploie.
4. Si l'app redessine tout à chaque changement d'état, commence par là, dans un commit à part : monter une fois, puis mettre à jour. Sans cela, les mouvements, les délais et le focus se perdent à chaque clic.

**Pour chaque élément**

5. Trouve dans l'app le composant qui tient ce rôle et change-le, plutôt que d'en ajouter un second. Garde ses données, ses événements, ses textes et ses tests. Une commande de l'app absente du dessin reste, à côté (hors du \`<label>\`). Une donnée du dessin que l'app n'a pas ne s'invente pas : enlève cette partie et dis-le au propriétaire.
6. Garde la classe \`v-…\` sur l'élément qui enveloppe : tout le CSS en dépend, et il s'arrête à l'élément suivant. Pour changer un style, modifie le CSS fourni ; une règle ajoutée ailleurs perdrait contre lui. Si l'app a son propre système (CSS modules, Tailwind…), traduis, en gardant tailles, durées et courbes. Pour placer un élément dans un autre, mets-le dans un \`<div>\` à toi et place ce \`<div>\` : l'enveloppe prend la largeur qu'on lui laisse.
7. Monte l'élément une fois, puis mets à jour ses attributs et ses textes. Ne le recrée pas à chaque changement d'état : animation, défilement, focus et délai repartiraient de zéro. Dans une liste, garde une clé stable par ligne.
8. Le JavaScript exporte une fonction qui reçoit l'élément \`v-…\` et rend parfois un nettoyage, à appeler quand le composant disparaît. Il joue avec des données d'exemple. Garde ses effets (classes, attributs, durées) et enlève ce qui n'est là que pour la démonstration : ce qui s'ouvre ou démarre tout seul, ce qui revient après la fin, les valeurs et les bornes écrites en dur, les recettes et les prénoms.
9. Une suppression annulable : retire tout de suite de l'état enregistré, remets à la même place si on annule. Le délai est une horloge (\`setTimeout\`), l'animation ne fait que le montrer. La barre prend la place de la ligne retirée, une par ligne ; pour un retrait groupé, une seule, là où était le bouton. À la fin, le focus passe à la ligne suivante.
10. Une hauteur ou une largeur fixe sur le bloc extérieur (\`.tel\`, \`.box\`…) est le cadre de la démonstration, pas une consigne : le contenu décide. Les pages (\`dispositions\`, \`ecrans\`, \`maison\`, \`compte\`) sont dessinées dans un téléphone, \`.tel\` : enlève sa largeur, sa hauteur et sa bordure. Une page donne la disposition ; ses boutons, lignes, champs et barres sont des exemples, à remplacer par les éléments partagés choisis. Au-delà de 700 px, garde l'idée de la page et donne-lui la place, sans l'étirer.

**Avant de dire que c'est fait**

11. Essaie avec un nom très long, zéro élément, une recette sans image, deux exemplaires sur la même page (les \`id\` doivent rester uniques), en clair, en sombre, à 390 et 1280 px, puis recharge.
12. Vérifie : vrais boutons, focus visible, et où va le focus quand l'élément qui l'avait disparaît ; cibles de 44 px ; textes de 13 px ou plus ; \`prefers-reduced-motion\`, à ajouter s'il manque.
${partage}
${lines.join('\n')}
`;
  // A page opened from the disk cannot load modules: the preview has its own copy of the functions, and starts them.
  files['apercu.js'] = `${HELP}\n\n${shown.filter((p) => p.x.js).map((p) => p.x.bare).join('\n\n')}\n\n// Some demonstrations open by themselves and take the focus: stay at the top until someone moves.\nconst haut = setInterval(() => scrollTo(0, 0), 60);\n['wheel', 'pointerdown', 'keydown', 'touchstart'].forEach((x) => addEventListener(x, () => clearInterval(haut), { passive: true }));\nsetTimeout(() => clearInterval(haut), 3000);\ndocument.querySelector('.nuit').addEventListener('click', () => { const d = document.documentElement.dataset; d.theme = d.theme === 'dark' ? '' : 'dark'; });\n`;
  files['apercu.html'] = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Variations choisies</title>
<link rel="stylesheet" href="roles.css"><link rel="stylesheet" href="commun.css">
${shown.map((p) => `<link rel="stylesheet" href="${p.key}.css">`).join('\n')}
<style>
.apercu { margin: 0; padding: 24px; background: var(--sunken); color: var(--ink); font: 16px/1.45 system-ui, sans-serif; }
.apercu > h1 { margin: 0 0 12px; font-size: 28px; }
.apercu > .nuit { min-height: 44px; margin: 0 0 20px; padding: 0 14px; border: 1px solid var(--ink); border-radius: 6px; background: var(--surface); color: var(--ink); font: inherit; cursor: pointer; }
.apercu ${W} { display: grid; justify-items: center; }
.apercu > div { columns: 340px; column-gap: 16px; }
.apercu > div > section { break-inside: avoid; margin: 0 0 16px; padding: 14px 16px 20px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); contain: paint; }
.apercu > div > section > p { margin: 0 0 14px; font-size: 14px; color: var(--muted); }
</style>
</head>
<body class="apercu">
<h1>Variations choisies</h1>
<button class="nuit">Clair ou sombre</button>
<div>
${shown.map((p) => `<section><p>${p.name} : ${p.v.name}</p>\n${p.x.html}\n</section>`).join('\n')}
</div>
<script src="apercu.js"></script>
</body>
</html>
`;
  return files;
}
