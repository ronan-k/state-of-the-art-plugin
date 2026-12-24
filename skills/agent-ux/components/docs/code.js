// Reading and writing code as text: no DOM, so docs/build.mjs and the tests import it as the pages do.
//   skip / closing            step over strings, templates, comments and regular expressions in JavaScript
//   searchParts               rank parts against a query
//   htmlSnippet / reactFile   what the part page prints and copies, with the brand it wears and the props changed in its playground
//   blockSnippet              the same for a whole screen; standalonePage: a page around either
//   brief                     a part in one Markdown page, for a coding agent's prompt
//   addCommand                the shadcn line, per package manager

/* ---------- reading JavaScript ---------- */

/** Index just past the string, template, comment or regular expression that starts at `i`; `i` itself when none does. */
export function skip(src, i) {
  const c = src[i];
  const n = src[i + 1];
  if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); return e < 0 ? src.length : e + 2; }
  if (c === '/' && n === '/') { const e = src.indexOf('\n', i); return e < 0 ? src.length : e; }
  if (c === "'" || c === '"') {
    for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++;
    return i + 1;
  }
  if (c === '`') {
    // A template holds code between ${ and }, which may hold templates again: html`${x ? html`the agent's draft` : ''}`.
    for (i++; i < src.length && src[i] !== '`'; i++) {
      if (src[i] === '\\') i++;
      else if (src[i] === '$' && src[i + 1] === '{') i = closing(src, i + 1);
    }
    return i + 1;
  }
  if (c === '/') {
    // Division or a regular expression: a value before the slash makes it a division.
    const before = src.slice(Math.max(0, i - 40), i).trimEnd();
    if (/[\w$)\]]$/.test(before) && !/(?:^|[^\w$.])(?:return|typeof|case|in|of|delete|void|throw|new|else|do|yield|await)$/.test(before)) return i;
    let set = false;
    for (i++; i < src.length && (set || src[i] !== '/') && src[i] !== '\n'; i++) {
      if (src[i] === '\\') i++; else if (src[i] === '[') set = true; else if (src[i] === ']') set = false;
    }
    return i + 1;
  }
  return i;
}

/** Index of the bracket that closes the one at `from` ({, ( or [). */
export function closing(src, from) {
  let depth = 0;
  for (let i = from; i < src.length; i++) {
    const to = skip(src, i);
    if (to > i) { i = to - 1; continue; }
    if ('{(['.includes(src[i])) depth++;
    else if ('})]'.includes(src[i]) && --depth === 0) return i;
  }
  // Never a silent empty answer: a part whose source cannot be read must stop the build, not lose its props.
  throw new Error(`docs/code.js: no closing bracket for “${src.slice(from, from + 60).split('\n')[0]}”`);
}

/* ---------- search ---------- */

/** Rank parts against a query: tag, name, search words (parts.meta.json), library, description. Empty query keeps catalogue order. */
export function searchParts(index, query) {
  const all = index.libs.flatMap((l) => l.parts.map((t) => index.parts[t]));
  const q = query.trim().toLowerCase().replace(/^<|>$/g, '');
  if (!q) return all;
  const words = q.split(/\s+/);
  const scored = [];
  for (const p of all) {
    const lib = index.libs.find((l) => l.id === p.lib);
    const hay = { tag: p.tag, name: p.name.toLowerCase(), code: p.code.toLowerCase().replace('·', ''), lib: lib.name.toLowerCase(), d: p.d.toLowerCase(), k: (p.k || '').split(' ') };
    let score = 0;
    for (const w of words) {
      const s = hay.tag === w || hay.tag === 'vg-' + w ? 100 : hay.tag.startsWith('vg-' + w) || hay.name.startsWith(w) ? 60
        : hay.tag.includes(w) || hay.name.includes(w) ? 40 : hay.code === w.replace(/[·\s-]/g, '') ? 50 : hay.k.includes(w) ? 35 : hay.lib === w ? 25 : w.length > 2 && hay.k.some((k) => k.startsWith(w)) ? 20 : hay.d.includes(w) ? 10 : -1;
      if (s < 0) { score = -1; break; }
      score += s;
    }
    if (score >= 0) scored.push([score, p]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

/* ---------- values ---------- */

export const isRich = (p) => p.type === 'Object' || p.type === 'Array';

/** What a prop holds when nobody sets it, from its default as written in the source; undefined for a rich or computed default. */
export function defaultOf(p) {
  if (isRich(p)) return undefined;
  if (p.default === undefined) return p.type === 'Boolean' ? false : p.type === 'Number' ? 0 : '';
  if (p.type === 'Boolean') return p.default === 'true';
  if (p.type === 'Number') return Number(p.default.replace(/_/g, ''));
  const m = p.default.match(/^(['"])([\s\S]*)\1$/);
  return m ? m[2].replace(/\\(.)/g, '$1') : undefined;
}

const DAY = 86_400_000;
/** A time in ms near `now`, written relative to it, so a pasted deadline is still ahead tomorrow: Date.now() + 5 * 60_000. */
function relative(v, now) {
  // Read a moment after the example set it: half a minute or more is rounded to 5 s, so five minutes reads as five minutes.
  const s = Math.round((v - now) / 1000);
  const n = Math.abs(s) < 30 ? Math.abs(s) : Math.round(Math.abs(s) / 5) * 5;
  if (n < 3) return 'Date.now()';
  const span = n % 86400 === 0 ? `${n / 86400} * 86_400_000` : n % 60 === 0 || n >= 600 ? `${Math.round(n / 60)} * 60_000` : `${n}_000`;
  return `Date.now() ${s < 0 ? '-' : '+'} ${span}`;
}
const isTime = (v, now) => Boolean(now) && typeof v === 'number' && v > 1e12 && Math.abs(v - now) < 400 * DAY;

/** A value as a JavaScript literal: short things on one line, keys unquoted where they can be. With `now`, times near it are written relative to it. */
export function literal(v, pad = '', now = 0) {
  if (isTime(v, now)) return relative(v, now);
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'undefined';
  const array = Array.isArray(v);
  const entries = array ? v.map((x) => ['', x]) : Object.entries(v).filter(([, x]) => x !== undefined);
  if (!entries.length) return array ? '[]' : '{}';
  const items = (inner) => entries.map(([k, x]) => (array ? '' : `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: `) + literal(x, inner, now));
  const line = array ? `[${items('').join(', ')}]` : `{ ${items('').join(', ')} }`;
  if (line.length + pad.length <= 88 && !line.includes('\n')) return line;
  const inner = pad + '  ';
  return `${array ? '[' : '{'}\n${items(inner).map((t) => inner + t).join(',\n')},\n${pad}${array ? ']' : '}'}`;
}

/* ---------- HTML ---------- */

/** How a plain prop is written as an attribute: null when the attribute must go, true when it stands alone, else its text. */
export function attrText(p, value) {
  if (p.type === 'Boolean') return value ? true : defaultOf(p) ? 'false' : null;
  if (value === undefined || value === null) return null;
  return value === '' && !defaultOf(p) ? null : String(value);
}

const blank = (s) => s.replace(/[^\n]/g, ' ');
/** The same text with comments, scripts, styles and templates blanked: positions stay, only the page's own markup is left. */
const markupOnly = (code) => code.replace(/<!--[\s\S]*?-->|<(script|style|template)\b[\s\S]*?<\/\1>/g, blank);
const ATTR = /\s+([^\s=>"'/]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?/g;

/** Where the first <tag …> of `code` starts and ends, or null. */
function openTag(code, tag) {
  const m = new RegExp(`<${tag}(?![\\w-])(?:${ATTR.source})*\\s*/?>`).exec(markupOnly(code));
  return m && { at: m.index, end: m.index + m[0].length };
}

function setAttr(open, tag, attr, text) {
  const found = [...open.slice(tag.length + 1).matchAll(ATTR)].find((m) => m[1] === attr);
  const written = text === true ? attr : `${attr}="${String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`;
  if (found) {
    const from = tag.length + 1 + found.index;
    const space = found[0].match(/^\s+/)[0];
    return open.slice(0, from) + (text === null ? '' : space + written) + open.slice(from + found[0].length);
  }
  if (text === null) return open;
  const end = open.match(/\s*\/?>$/).index;
  const line = open.match(/\n\s*/); // attributes one per line stay one per line
  return open.slice(0, end) + (line ? line[0] : ' ') + written + open.slice(end);
}

/**
 * The markup of an example with `edits` ({ prop: value }) written in: an attribute on the first element of the part where that
 * is enough; a line of script after the example's own when the value is rich or the example's script sets the same prop.
 */
export function htmlWithProps(part, code, edits = {}, { now } = {}) {
  const names = Object.keys(edits);
  if (!names.length) return code;
  const scripts = [...code.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  let out = code;
  const lines = [];
  for (const name of names) {
    const p = part.props.find((x) => x.name === name);
    if (!p) continue;
    const scripted = new RegExp(`\\.${name}\\s*=(?!=)`).test(scripts) || (/Object\.assign\(/.test(scripts) && new RegExp(`\\b${name}\\b`).test(scripts));
    const at = openTag(out, part.tag);
    if (at && p.attr && !isRich(p) && !scripted) out = out.slice(0, at.at) + setAttr(out.slice(at.at, at.end), part.tag, p.attr, attrText(p, edits[name])) + out.slice(at.end);
    else lines.push(`  el.${name} = ${literal(edits[name], '  ', now).replace(/<\/(script)/gi, '<\\/$1')};`);
  }
  // No tag in the markup: the example's script makes the element, perhaps not yet (a toaster waits for its first toast).
  const make = openTag(code, part.tag) ? '' : ` ?? document.body.appendChild(document.createElement("${part.tag}"))`;
  if (lines.length) out += `\n<script type="module">\n  const el = document.querySelector("${part.tag}")${make};\n${lines.join('\n')}\n</script>`;
  return out;
}

/* The helper classes of docs/frame.css, for the snippets that use them: what the reader copies must look like what they saw.
   One entry per rule: [class, rule]. tests/code-snippets.test.mjs checks each one against docs/frame.css. */
const HELPERS = [
  ['ex-stack', '.ex-stack { display: grid; gap: var(--vg-s-5); }'],
  ['ex-stack-lg', '.ex-stack-lg { display: grid; gap: var(--vg-s-7); }'],
  ['ex-row', '.ex-row { display: flex; flex-wrap: wrap; gap: var(--vg-s-5); align-items: flex-start; }'],
  ['ex-row-center', '.ex-row-center { display: flex; flex-wrap: wrap; gap: var(--vg-s-6); align-items: center; }'],
  ['ex-grid-2', '.ex-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: var(--vg-s-6); align-items: start; }'],
  ['ex-narrow', '.ex-narrow { max-width: 340px; }'],
  ['ex-medium', '.ex-medium { max-width: 560px; }'],
  ['ex-label', '.ex-label { margin: 0 0 var(--vg-s-4); font-size: var(--vg-text-2xs); font-weight: 600; letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; color: var(--vg-fg-3); }'],
  ['ex-bar', '.ex-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-4); margin-top: var(--vg-s-6); padding-top: var(--vg-s-5); border-top: 1px dashed var(--vg-line-strong); }'],
  ['ex-bar', '.ex-bar button { height: var(--vg-control-h-sm); padding: 0 var(--vg-s-4); border: 1px solid var(--vg-line-strong); border-radius: var(--vg-radius); background: var(--vg-surface); color: var(--vg-fg); font: 550 var(--vg-text-xs) var(--vg-font-sans); cursor: pointer; }'],
  ['ex-bar', '.ex-bar button:hover { background: var(--vg-surface-2); }'],
  ['ex-bar', '.ex-bar button:focus-visible { outline: 2px solid var(--vg-ink); outline-offset: 2px; }'],
  ['ex-bar', '.ex-bar button[aria-pressed="true"] { background: var(--vg-ink-soft); border-color: var(--vg-ink); color: var(--vg-ink); }'],
  ['ex-ev', '.ex-ev { flex: 1 1 220px; min-width: 0; margin: 0; font: var(--vg-text-xs) / 1.5 var(--vg-font-mono); color: var(--vg-fg-3); overflow-wrap: anywhere; }'],
  ['ex-panel', '.ex-panel { border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-surface); padding: var(--vg-s-6); }'],
  ['ex-title', '.ex-title { margin: 0 0 var(--vg-s-5); font: var(--vg-heading-weight) var(--vg-text-lg) / 1.3 var(--vg-font-display); letter-spacing: var(--vg-heading-tracking); text-transform: var(--vg-heading-transform); }'],
  ['ex-rows', '.ex-rows { display: grid; }'],
  ['ex-rows', '.ex-rows > div { display: flex; align-items: center; justify-content: space-between; gap: var(--vg-s-5); padding: var(--vg-s-4) 0; border-top: 1px solid var(--vg-line); }'],
  ['ex-rows', '.ex-rows > div:first-child { border-top: 0; padding-top: 0; }'],
  ['ex-rows', '.ex-rows > div:last-child { padding-bottom: 0; }'],
  ['ex-rows', '.ex-rows > [hidden] { display: none; }'],
  ['ex-rows', '.ex-rows small { display: block; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }'],
  ['ex-prose', '.ex-prose { max-width: 62ch; color: var(--vg-fg-2); }'],
  ['ex-chat', '.ex-chat { height: 420px; }'],
  ['ex-pad', '.ex-pad { padding: var(--vg-s-6); }'],
  ['ex-btn', '.ex-btn { display: inline-flex; align-items: center; min-height: var(--vg-control-h-sm); padding: var(--vg-s-2) var(--vg-s-4); border: 1px solid var(--vg-line-strong); border-radius: var(--vg-radius); background: var(--vg-surface); color: var(--vg-fg); font: 550 var(--vg-text-xs) var(--vg-font-sans); cursor: pointer; text-decoration: none; }'],
  ['ex-btn', '.ex-btn:hover { background: var(--vg-surface-2); }'],
];
/** The rules for the ex-* classes `code` uses, as lines of CSS; empty when it uses none. */
export function helperRules(code) {
  const used = new Set(code.match(/(?<![\w-])ex-[a-z0-9-]+/g)); // wherever it is written: some examples build their markup in the script
  const rules = HELPERS.filter(([c]) => used.has(c)).map(([, rule]) => rule);
  return rules.length ? ['[class*="ex-"] { box-sizing: border-box; }', ...rules] : [];
}
/** A phone's screen: one column that scrolls, the last part filling what is left (docs/frame.css, .fr-screen). Inside <vg-phone> it is as tall as the device. */
const screenRules = (inDevice) => [
  inDevice ? '.screen { display: flex; flex-direction: column; height: 100%; overflow: auto; }'
    : '.screen { display: flex; flex-direction: column; width: min(100%, 390px); height: 100dvh; margin: 0 auto; overflow: auto; }',
  '.screen > * { flex: none; }',
  '.screen > :last-child:not(vg-app-bar) { flex: 1 0 auto; }',
];

const indent = (text, pad = '  ') => text.replace(/^(?=.)/gm, pad);
const styleTag = (rules) => (rules.length ? [`<style>\n${rules.map((r) => '  ' + r).join('\n')}\n</style>`] : []);
/** Examples run from docs/, one level under the kit: in the reader's page the kit is a folder beside it. */
const fromPage = (code, folder) => code.replace(/(['"])\.\.\/(?=[a-z]+\/)/g, `$1${/^https?:/.test(folder) ? '' : './'}${folder}/`);
const href = (src, folder) => `${folder}/${src.replace(/^\.\.\//, '')}`;

/** An example's code in three: the <link> and <style> it brings, its markup, its scripts (always last, see docs/examples/README.md). */
function pieces(code) {
  const at = markupStart(code);
  const own = [];
  const markup = code.slice(0, at).replace(/^[ \t]*(?:<link\b[^>]*>|<style\b[^>]*>[\s\S]*?<\/style>)[ \t]*\n?/gm, (m) => { own.push(m.trim()); return ''; });
  return { own, markup: markup.replace(/^\s*\n/, '').trimEnd(), scripts: code.slice(at).trim() };
}
const markupStart = (code) => { const at = code.search(/<script\b/); return at < 0 ? code.length : at; };

/** The brand and theme a snippet must carry: { brand, theme } or null for the kit's own look, which needs nothing. */
export const wearing = (wear) => (wear?.brand || wear?.theme === 'dark' ? { brand: wear.brand || wear.defaultBrand || 'base', dark: wear.theme === 'dark' } : null);

/** Words of the example itself take the page's font, so the snippet says which. What is inside a part is the part's to set. */
const hasText = (markup) => markupOnly(markup).replace(/<(vg-[a-z0-9-]+)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').trim() !== '';

/** The element around an example, when the example needs one (`text`: it has words of its own): { attrs: [[name, value]], rules }, or null when the part stands by itself. */
function around(part, ex, text, wear) {
  const w = wearing(wear);
  const rules = helperRules(ex.code);
  const phone = ex.stage === 'phone' && part.tag !== 'vg-phone';
  const style = [];
  const padded = w && !phone && ex.stage !== 'flush';
  if (ex.width && !phone) style.push(`max-width: ${padded || ex.stage === 'flush' ? ex.width : ex.width - 48}px`, 'margin: 0 auto');
  if (padded) style.push(...(ex.width ? ['box-sizing: border-box'] : []), 'padding: var(--vg-s-7)');
  const cls = [!w && (rules.length || text || phone) ? 'vg-page' : '', phone ? 'screen' : ''].filter(Boolean).join(' ');
  if (!cls && !w && !style.length) return null;
  const attrs = [];
  if (cls) attrs.push(['class', cls]);
  if (w) attrs.push(['data-vg-brand', w.brand]);
  if (w?.dark) attrs.push(['data-vg-theme', 'dark']);
  if (style.length) attrs.push(['style', style.join('; ')]);
  return { attrs, rules: [...rules, ...(phone ? screenRules(false) : [])] };
}

/**
 * The HTML to paste for one example of a part: what it loads, then the markup, in a page that has the kit's folder beside it.
 *   edits    { prop: value } changed in the playground
 *   options  { folder, wear: { brand, theme, defaultBrand }, now }: the kit's folder, the brand ('' for the kit's own) and theme the
 *            preview wears, and the time the props were read (timestamps in `edits` are then written relative to Date.now())
 */
export function htmlSnippet(part, ex, edits, { folder = 'kit', wear, now } = {}) {
  const { own, markup, scripts } = pieces(ex.code);
  const w = wearing(wear);
  let body = markup;
  const rules = [];
  let box = null;
  // The preview puts a phone screen in the device by itself; for the device's own page, that device is the point.
  if (part.tag === 'vg-phone') {
    if (!openTag(markup, part.tag)) {
      const many = topLevel(markup) > 1;
      if (many) rules.push(...screenRules(true));
      const screen = many ? `<div class="screen">\n${indent(markup)}\n</div>` : markup;
      body = `<vg-phone${wear?.brand ? ` brand="${wear.brand}"` : ''}${w?.dark ? ' theme="dark"' : ''}>\n${screen ? indent(screen) + '\n' : ''}</vg-phone>`;
    }
    rules.unshift(...helperRules(ex.code));
  } else {
    // A toaster the kit makes on the first toast lands on <body>, outside the brand: put it inside.
    if (w && part.tag === 'vg-toaster' && !openTag(markup, part.tag)) body += '\n<vg-toaster></vg-toaster>';
    box = around(part, ex, hasText(markup), wear);
    if (box) rules.push(...box.rules);
  }
  const withProps = htmlWithProps(part, scripts ? `${body}\n${scripts}` : body, edits, { now });
  const at = markupStart(withProps);
  let inner = withProps.slice(0, at).trimEnd();
  if (box) inner = `<div${box.attrs.map(([k, v]) => ` ${k}="${v}"`).join('')}>\n${indentMarkup(inner)}\n</div>`;
  // Parts of the kit this example uses beside its own: the library's index registers them all.
  const others = [...new Set([...ex.code.matchAll(/<(vg-[a-z0-9-]+)|createElement\(['"](vg-[a-z0-9-]+)/g)].map((m) => m[1] || m[2]))].filter((t) => t !== part.tag);
  const modules = [...new Set([others.length && part.module ? part.module : part.file, ...ex.imports.map((src) => src.replace(/^\.\.\//, ''))])];
  if (part.tag === 'vg-phone' && !modules.includes('client/index.js')) modules.push('client/index.js');
  const scoped = (w || part.tag === 'vg-phone') && !own.some((l) => l.includes('themes/scoped.css'));
  return [
    `<link rel="stylesheet" href="${folder}/tokens/tokens.css">`, `<link rel="stylesheet" href="${folder}/motion/motion.css">`,
    ...(scoped ? [`<link rel="stylesheet" href="${folder}/themes/scoped.css">`] : []),
    ...own.map((l) => l.replace(/(["'])\.\.\/(?=[a-z]+\/)/g, `$1${folder}/`)),
    ...modules.map((src) => `<script type="module" src="${href(src, folder)}"></script>`),
    ...styleTag(rules), '', inner, ...(at < withProps.length ? [fromPage(withProps.slice(at), folder)] : []),
  ].join('\n');
}

/** How many elements stand side by side at the top of a piece of markup. */
function topLevel(markup) {
  let depth = 0;
  let n = 0;
  for (const m of markupOnly(markup).matchAll(/<(\/?)([a-z][\w-]*)(?:[^>"']|"[^"]*"|'[^']*')*?(\/?)>/g)) {
    if (m[1]) depth--;
    else { if (!depth) n++; if (!m[3] && !VOID.has(m[2])) depth++; }
  }
  return n;
}
const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
/** Indent markup, leaving alone the lines inside <pre>, <textarea> and Markdown, where spaces are content. */
function indentMarkup(markup) {
  let raw = '';
  return markup.split('\n').map((line) => {
    const out = raw || !line ? line : '  ' + line;
    if (!raw) { const m = line.match(/<(pre|textarea|vg-markdown|vg-code-block)\b(?!.*<\/\1>)/); if (m) raw = m[1]; } else if (line.includes(`</${raw}>`)) raw = '';
    return out;
  }).join('\n');
}

/**
 * The HTML to paste for a block, a whole screen. A phone screen comes in its device, dressed by it; any other block fills the page,
 * so its brand is the page's (themes/README.md: setBrand puts data-brand on <html>, loads the pack and remembers it).
 *   options  { folder, brand, theme, defaultBrand, label }
 */
export function blockSnippet(ex, { folder = 'kit', brand = '', theme = '', defaultBrand = 'base', label = '' } = {}) {
  const { own, markup, scripts } = pieces(ex.code);
  const phone = ex.stage === 'phone';
  const many = topLevel(markup) > 1;
  const rules = [...helperRules(ex.code), ...(phone && many ? screenRules(true) : [])];
  const pack = !phone && brand && brand !== defaultBrand;
  const head = [
    ...['tokens/tokens.css', 'motion/motion.css', ...(phone ? ['themes/scoped.css'] : [])].map((f) => `<link rel="stylesheet" href="${folder}/${f}">`),
    ...own.map((l) => l.replace(/(["'])\.\.\/(?=[a-z]+\/)/g, `$1${folder}/`)),
    ...(!phone && theme === 'dark' ? ['<script>document.documentElement.dataset.theme = "dark";</script>'] : []),
    ...(pack ? [`<script type="module">import { setBrand } from "${/^https?:/.test(folder) ? '' : './'}${folder}/themes/brand.js"; setBrand("${brand}");</script>`] : []),
    ...ex.imports.map((src) => `<script type="module" src="${href(src, folder)}"></script>`),
    ...styleTag(rules),
  ];
  let body = markup;
  if (phone) {
    // An app bar without a brand of its own takes the phone's.
    const screen = markup.replace(/(<vg-app-bar\b[^>]*?)\s+brand="[^"]*"/g, '$1');
    const attrs = [`brand="${brand || defaultBrand}"`, ...(theme === 'dark' ? ['theme="dark"'] : []), ...(label ? [`label="${label.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`] : [])].join(' ');
    body = `<vg-phone ${attrs}>\n${indent(many ? `<div class="screen">\n${indent(screen)}\n</div>` : screen)}\n</vg-phone>`;
  }
  return [...head, '', body, ...(scripts ? [fromPage(scripts, folder)] : [])].join('\n');
}

/** What readMood adds to the kinetic scene: the script the Motion page prints under a mood. */
export const moodScript = (folder = 'kit') => `<!-- Or read the mood from what the customer typed. readMood also says why: { id, cues } -->
<script type="module">
  import { readMood } from '${/^https?:/.test(folder) ? '' : './'}${folder}/kinetic/moods.js';
  const setMood = (message) => {
    const { id } = readMood(message);
    document.querySelector('vg-kinetic-scene').mood = id === 'relaxed' ? '' : id;
  };
  // setMood('The Chili Puffs came squashed AGAIN. Refund me now.');
</script>`;

/**
 * A page that holds a snippet and nothing else: what "Open alone" opens and tools/paste-check.mjs loads.
 * It has no style of its own but a margin and the page colour: whatever the snippet needs, the snippet brings.
 * The colour is on an empty element behind the snippet. That element alone wears `wear`, so a snippet that forgot its brand still shows.
 */
export function standalonePage(snippet, { title = 'Snippet', flush = false, wear } = {}) {
  const pad = flush || /\sdata-vg-brand="[^"]*"[^>]*\sstyle="[^"]*padding|class="[^"]*\bscreen\b/.test(snippet) ? '0' : '24px';
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const w = wearing(wear);
  // A device stands on the kit's own page: the brand is inside it.
  const worn = w ? ` data-vg-brand="${/<vg-phone\b/.test(snippet) ? wear.defaultBrand || 'base' : w.brand}"${w.dark ? ' data-vg-theme="dark"' : ''}` : '';
  return `<!doctype html>
<html lang="en" data-vg-locale="fr-FR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
</head>
<body style="margin: 0; padding: ${pad}">
<div aria-hidden="true"${worn} style="position: fixed; inset: 0; z-index: -1; background: var(--vg-bg)"></div>
${snippet}
</body>
</html>
`;
}

/* ---------- React ---------- */

function jsxProp(p, value, pad) {
  if (p.type === 'Boolean') return value ? p.name : defaultOf(p) ? `${p.name}={false}` : '';
  if (typeof value === 'string') return /["\\{}<>&\n]/.test(value) ? `${p.name}={${JSON.stringify(value)}}` : `${p.name}="${value}"`;
  return `${p.name}={${literal(value, pad)}}`;
}

/* ---------- a whole React file ---------- */

/**
 * The example as it runs, as plain data: its elements in order, with the props each part of the kit holds. `nodes` are live DOM nodes
 * (the preview frame's), `partOf(tag)` a part's data. Kept apart from reactFile so that one stays free of the DOM.
 *   element  { tag, attrs: { name: text }, props?: { name: value }, opaque?: [name], children: [element | text] }
 */
export function readTree(nodes, partOf) {
  const plainData = (v, seen = []) => {
    if (v === null || v === undefined || typeof v === 'string' || typeof v === 'boolean') return true;
    if (typeof v === 'number') return Number.isFinite(v);
    if (typeof v !== 'object' || seen.includes(v)) return false;
    // The frame is another window: its Object is not this one's, so look at the shape of the prototype, not at its identity.
    const proto = Object.getPrototypeOf(v);
    if (!Array.isArray(v) && proto !== null && Object.getPrototypeOf(proto) !== null) return false;
    return Object.values(v).every((x) => plainData(x, [...seen, v]));
  };
  const out = [];
  for (const n of nodes) {
    if (n.nodeType === 3) { if (n.data) out.push(n.data); continue; }
    if (n.nodeType !== 1 || n.hasAttribute('data-nocode') || /^(script|style|link|template)$/.test(n.localName)) continue;
    const el = { tag: n.localName, attrs: Object.fromEntries([...n.attributes].map((a) => [a.name, a.value])), children: readTree(n.childNodes, partOf) };
    const part = partOf(n.localName);
    if (part) {
      el.props = {};
      el.opaque = [];
      for (const p of part.props) {
        const v = n[p.name];
        if (v === undefined) continue;
        if (plainData(v)) el.props[p.name] = JSON.parse(JSON.stringify(v)); else el.opaque.push(p.name);
      }
    }
    out.push(el);
  }
  return out;
}

const JSX_NAMES = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', datetime: 'dateTime', readonly: 'readOnly', maxlength: 'maxLength', minlength: 'minLength', autocomplete: 'autoComplete', inputmode: 'inputMode', srcset: 'srcSet', spellcheck: 'spellCheck', value: 'defaultValue', checked: 'defaultChecked' };
const BOOLEANS = new Set(['hidden', 'disabled', 'open', 'required', 'multiple', 'inert', 'readonly', 'checked', 'autofocus']);
const NUMBERS = new Set(['tabindex', 'colspan', 'rowspan', 'maxlength', 'minlength', 'rows', 'cols', 'size']);
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
/** style="a: b" as the object React wants; kit variables need a cast, React's types do not know them. */
function jsxStyle(text) {
  const pairs = text.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; });
  const own = pairs.some(([k]) => k.startsWith('--'));
  const body = `{ ${pairs.map(([k, v]) => `${k.startsWith('--') ? JSON.stringify(k) : camel(k)}: ${JSON.stringify(v)}`).join(', ')} }`;
  return own ? `{${body} as React.CSSProperties}` : `{${body}}`;
}
function jsxAttr(name, value) {
  if (name === 'style') return `style=${jsxStyle(value)}`;
  const key = /^(aria|data)-/.test(name) ? name : JSX_NAMES[name] || camel(name);
  if (BOOLEANS.has(name)) return key;
  if (NUMBERS.has(name)) return `${key}={${Number(value)}}`;
  return /["\\{}<>&\n]/.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`;
}
const jsxText = (t) => (/[{}<>]/.test(t) ? `{${JSON.stringify(t)}}` : t);
/** A block of text whose line breaks count (Markdown, code), as one template literal. */
const jsxRaw = (t) => {
  const lines = t.replace(/^\s*\n/, '').trimEnd().split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  return `{\`${lines.map((l) => l.slice(pad)).join('\n').replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${')}\`}`;
};
/** Names a constant must not take: words of the language, and globals a reader would mistake it for. */
const TAKEN = new Set(['default', 'class', 'new', 'function', 'const', 'import', 'export', 'return', 'React', 'css', 'name', 'status', 'event', 'open', 'close', 'top', 'parent', 'self', 'length', 'location', 'history', 'screen']);
const LONG = 6000; // characters of one constant past which its lists are cut

/**
 * An example as a complete React file: imports from the registry's wrappers, its data as typed constants, handlers to fill in, the JSX.
 *   tree     what the example holds, from readTree
 *   options  { partOf(tag), edits, wear: { brand, theme, defaultBrand }, now }
 * `edits` are the playground's: they replace the props of the first element of the part, so they end up in the constants.
 */
export function reactFile(part, ex, tree, { partOf = (t) => (t === part.tag ? part : null), edits = {}, wear, now = 0 } = {}) {
  const imports = new Map(); // component -> { path, types }
  const consts = []; // { name, type, text, note }
  const flat = (nodes) => nodes.filter((n) => typeof n !== 'string').flatMap((n) => [n, ...flat(n.children)]);
  // The part may be made by the example's script, or not at all until a click: it is still what the reader came for.
  const device = { ...(wear?.brand ? { brand: wear.brand } : {}), ...(wear?.theme === 'dark' ? { theme: 'dark' } : {}) };
  const roots = flat(tree).some((n) => n.tag === part.tag) ? tree
    : part.tag === 'vg-phone' ? [{ tag: part.tag, attrs: {}, props: device, children: tree }]
      : [...tree, { tag: part.tag, attrs: {}, props: {}, children: [] }];
  const all = flat(roots);
  const first = all.find((n) => n.tag === part.tag);
  const pointed = new Set(all.flatMap((n) => ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'href', 'list'].flatMap((k) => (n.attrs[k] || '').replace(/^#/, '').split(/\s+/))).filter(Boolean));
  const markup = markupOnly(ex.code);
  // Attributes a part puts on itself (a role, a state) are not the example's: only what its markup says is copied.
  const written = (tag, attr) => new RegExp(`<${tag}(?![\\w-])(?:${ATTR.source})*?\\s+${attr}(?=[\\s=>/])`).test(markup);

  function use(p) {
    const { component, target } = p.install;
    if (!imports.has(component)) imports.set(component, { path: `@/${target.replace(/\.tsx$/, '')}`, types: new Set() });
    return component;
  }
  function constant(p, prop, text, note = '') {
    const type = `${p.install.component}Props["${prop}"]`;
    const same = consts.find((c) => c.type === type && c.text === text);
    if (same) return same.name;
    imports.get(p.install.component).types.add(`${p.install.component}Props`);
    const base = TAKEN.has(prop) ? `${prop}Value` : prop;
    let name = base;
    for (let i = 2; consts.some((c) => c.name === name); i++) name = `${base}${i}`;
    consts.push({ name, type, text, note, cut: /cut to its first/.test(note) });
    return name;
  }
  function richValue(v) {
    const text = literal(v, '', now);
    if (text.length <= LONG) return [text, ''];
    const cut = (x, n) => {
      if (Array.isArray(x)) return x.slice(0, n).map((y) => cut(y, n));
      return x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, cut(y, n)])) : x;
    };
    for (const n of [8, 5, 3]) {
      const short = literal(cut(v, n), '', now);
      if (short.length <= LONG || n === 3) return short.length < text.length ? [short, `The example has more: every list here is cut to its first ${n}, and records keep fields the type does not name.`] : [text, ''];
    }
  }

  function kitAttrs(n, p) {
    const own = n === first;
    const props = own ? { ...n.props, ...edits } : n.props || {};
    const out = [];
    for (const q of p.props.filter((x) => x.attr || isRich(x))) {
      const v = props[q.name];
      const edited = own && q.name in edits;
      if (n.opaque?.includes(q.name) && !edited) {
        out.push(`${q.name}={${constant(p, q.name, 'undefined', 'The example sets a live object here (functions, a store): see its script in the HTML tab.')}}`);
      } else if (v === undefined || (v === null && !edited)) {
        continue;
      } else if (v !== null && typeof v === 'object') {
        if (Object.keys(v).length || edited) { const [text, note] = richValue(v); out.push(`${q.name}={${constant(p, q.name, text, note)}}`); }
      } else if (isRich(q) || isTime(v, now)) {
        out.push(`${q.name}={${constant(p, q.name, literal(v, '', now))}}`);
      } else if (v !== defaultOf(q)) {
        const t = jsxProp(q, v, '');
        if (t) out.push(t);
      }
    }
    const taken = new Set(p.props.map((q) => q.attr));
    for (const [k, v] of Object.entries(n.attrs)) {
      if (taken.has(k) || k === 'data-nocard' || !written(n.tag, k) || (k === 'id' && !pointed.has(v))) continue;
      out.push(jsxAttr(k, v));
    }
    if (own) {
      const may = p.events.some((e) => e.cancelable) ? ' Where the change can be refused, e.preventDefault() refuses it.' : '';
      p.install.handlers.forEach((h, i) => out.push(`${h}={(e) => {\n  // ${i ? 'Your code.' : `Your code: the payload is in e.detail.${may}`}\n  console.log("${h}", e.detail);\n}}`));
    }
    return out;
  }
  const plainAttrs = (n) => [
    ...Object.entries(n.attrs).filter(([k, v]) => !(k.startsWith('on') || k === 'data-nocard' || (k === 'id' && !pointed.has(v)))).map(([k, v]) => jsxAttr(k, v)),
    ...(n.tag === 'button' && n.attrs.type !== 'submit' ? ['onClick={() => { /* your code */ }}'] : []),
  ];

  function element(n) {
    const p = partOf(n.tag);
    const kit = Boolean(p?.install?.component);
    const name = kit ? use(p) : n.tag;
    const attrs = kit ? kitAttrs(n, p) : plainAttrs(n);
    const long = attrs.join(' ').length > 72 || attrs.some((a) => a.includes('\n'));
    const open = `<${name}${attrs.length ? (long ? `\n${indent(attrs.join('\n'))}\n` : ` ${attrs.join(' ')}`) : ''}`;
    const texts = n.children.filter((c) => typeof c === 'string' && c.trim());
    const elements = n.children.filter((c) => typeof c !== 'string');
    if (!texts.length && !elements.length) return `${open}${long ? '' : ' '}/>`;
    const start = `${open}>`;
    const end = `</${name}>`;
    if (texts.length && !elements.length) {
      const t = texts.join('');
      if (/^(vg-|pre$|textarea$)/.test(n.tag) && t.trim().includes('\n')) return `${start}${jsxRaw(n.children.join(''))}${end}`;
      return `${start}${jsxText(t.replace(/\s+/g, ' ').trim())}${end}`;
    }
    if (texts.length) {
      // Text and elements side by side: a space at the edge of a line is lost in JSX, so it is written out.
      const bits = n.children.map((c) => (typeof c === 'string' ? { text: c.replace(/\s+/g, ' ') } : { jsx: element(c) }));
      if (bits[0].text) bits[0].text = bits[0].text.trimStart();
      if (bits.at(-1).text) bits.at(-1).text = bits.at(-1).text.trimEnd();
      const lines = bits.filter((b) => b.jsx || b.text).map(({ text, jsx }) => {
        if (jsx) return jsx;
        if (text === ' ') return '{" "}';
        return `${text.startsWith(' ') ? '{" "}' : ''}${jsxText(text.trim())}${text.endsWith(' ') ? '{" "}' : ''}`;
      });
      const line = lines.join('');
      return line.length < 80 && !line.includes('\n') ? `${start}${line}${end}` : `${start}\n${indent(lines.join('\n'))}\n${end}`;
    }
    return `${start}\n${indent(elements.map(element).join('\n'))}\n${end}`;
  }

  const spoken = (nodes) => nodes.some((n) => (typeof n === 'string' ? n.trim() : !partOf(n.tag) && spoken(n.children)));
  const w = wearing(wear);
  const box = part.tag === 'vg-phone' ? null : around(part, ex, spoken(roots), wear);
  const rules = box ? box.rules : helperRules(ex.code);
  const body = [
    ...(rules.length ? ['<style>{css}</style>'] : []),
    ...roots.filter((n) => typeof n !== 'string' || n.trim()).map((n) => (typeof n === 'string' ? jsxText(n.replace(/\s+/g, ' ').trim()) : element(n))),
  ];
  const jsx = box ? `<div ${box.attrs.map(([k, v]) => jsxAttr(k, v)).join(' ')}>\n${indent(body.join('\n'))}\n</div>`
    : body.length > 1 ? `<>\n${indent(body.join('\n'))}\n</>` : body[0];

  const out = ['"use client";', ...(jsx.includes('React.CSSProperties') ? ['import type * as React from "react";'] : [])];
  for (const [component, i] of imports) out.push(`import { ${[component, ...[...i.types].map((t) => `type ${t}`)].join(', ')} } from "${i.path}";`);
  if (w || part.tag === 'vg-phone') out.push(`import "@/${part.install.target.replace(/\/[^/]+$/, '')}/kit/themes/scoped.css"; // the brands: registry item agent-ux-themes`);
  out.push('');
  if (consts.length) {
    out.push('// The example’s data. Replace it with yours.');
    for (const c of consts) out.push(...(c.note ? [`// ${c.note}`] : []), c.cut ? `const ${c.name} = ${c.text} as unknown as ${c.type};` : `const ${c.name}: ${c.type} = ${c.text};`);
    out.push('');
  }
  if (rules.length) out.push('// The layout around the example, not part of the kit.', `const css = \`\n${rules.map((r) => '  ' + r).join('\n')}\n\`;`, '');
  out.push(`export default function ${part.install.component.replace(/^Vg/, '')}Example() {`, '  return (', indent(jsx, '    '), '  );', '}');
  return out.join('\n') + '\n';
}

/** The least a React page needs to show a part. */
export const reactStart = (part) => `import { ${part.install.component} } from "@/${part.install.target.replace(/\.tsx$/, '')}";\n\nexport default function Page() {\n  return <${part.install.component} />;\n}\n`;

/* ---------- the brief for a coding agent ---------- */

const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
/** Rows of the reference tables on one topic, as text cells. The README's tables say more than the source scan. */
export const tableRows = (part, topic) => part.reference.blocks.filter((b) => b.topic === topic)
  .flatMap((b) => [...b.html.matchAll(/<tr>((?:<td>[\s\S]*?<\/td>)+)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((c) => plain(c[1]))));

export const sentence = (d) => d + (/[.?!”"]$/.test(d) ? '' : '.');

/** The part in one short Markdown page. */
export function brief(index, part) {
  const ex = part.examples.find((e) => e.card) || part.examples[0];
  const documented = tableRows(part, 'events');
  const events = documented.length ? documented.map(([n, ...rest]) => `- \`${n}\`: ${rest.filter(Boolean).join('. ')}`)
    : part.events.map((e) => `- \`${e.name}\`${e.cancelable ? ' (cancelable)' : ''}`);
  const props = part.props.map((p) => `- \`${p.name}\` (${p.type}${isRich(p) || !p.attr ? ', set as a property' : `, attribute \`${p.attr}\``}${p.default ? `, default \`${p.default}\`` : ''})${p.doc ? `: ${p.doc}` : ''}`);
  const silent = part.events.filter((e) => e.bubbles === false).map((e) => `\`${e.name}\``);
  const travel = silent.length ? `The payload is in \`event.detail\`. ${silent.join(', ')} does not bubble: listen on the element.` : 'They bubble and cross shadow roots; the payload is in `event.detail`.';
  const out = [`# <${part.tag}> (${part.name})`, '', sentence(part.d), '',
    `Web Component from the ${index.kit.name} kit, no dependencies. File paths are relative to the kit's root folder; the example is a page with that folder beside it, as \`${index.kit.folder}/\`. Theme it with \`--vg-*\` tokens only.`, '',
    '## Files', ...[...part.files, 'tokens/tokens.css'].map((f) => `- ${f}`), '',
    '## Props', ...(props.length ? props : ['None.']), '',
    '## Events', ...(events.length ? [...events, '', travel] : ['None.'])];
  if (part.slots.length) out.push('', '## Slots', ...part.slots.map((s) => `- ${s.name ? `\`${s.name}\`` : 'default'}`));
  if (part.install?.component) out.push('', '## React', `\`${part.install.component}\` from \`@/${part.install.target.replace(/\.tsx$/, '')}\`: same props, events as ${part.install.handlers.map((h) => `\`${h}\``).join(', ') || 'none'}.`);
  if (ex) out.push('', `## Example: ${ex.title}`, '```html', htmlSnippet(part, ex, {}, { folder: index.kit.folder }), '```');
  return out.join('\n') + '\n';
}

/* ---------- install ---------- */

export const MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'];
const RUN = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx --bun' };
/** The shadcn line that adds one registry item, for a package manager. */
export const addCommand = (manager, url) => `${RUN[manager] || RUN.npm} shadcn@latest add ${url}`;
