// Reading and writing code as text: no DOM, so docs/build.mjs and the tests import it as the pages do.
//   skip / closing            step over strings, templates, comments and regular expressions in JavaScript
//   searchParts               rank parts against a query
//   htmlSnippet / reactCode   what the part page prints, with the props changed in its playground written in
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

/** A value as a JavaScript literal: short things on one line, keys unquoted where they can be. */
export function literal(v, pad = '') {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'undefined';
  const array = Array.isArray(v);
  const entries = array ? v.map((x) => ['', x]) : Object.entries(v).filter(([, x]) => x !== undefined);
  if (!entries.length) return array ? '[]' : '{}';
  const items = (inner) => entries.map(([k, x]) => (array ? '' : `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: `) + literal(x, inner));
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
export function htmlWithProps(part, code, edits = {}) {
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
    else lines.push(`  el.${name} = ${literal(edits[name], '  ').replace(/<\/(script)/gi, '<\\/$1')};`);
  }
  // No tag in the markup: the example's script makes the element, perhaps not yet (a toaster waits for its first toast).
  const make = openTag(code, part.tag) ? '' : ` ?? document.body.appendChild(document.createElement("${part.tag}"))`;
  if (lines.length) out += `\n<script type="module">\n  const el = document.querySelector("${part.tag}")${make};\n${lines.join('\n')}\n</script>`;
  return out;
}

/** The HTML to paste for one example of a part: what it loads, then the markup (paths from the kit's root). */
export function htmlSnippet(part, ex, edits) {
  // Examples run from docs/: their own imports start one level up, the pasted page's at the kit's root.
  let code = ex.code.replace(/(['"])\.\.\/(?=[a-z]+\/)/g, '$1./');
  // The preview puts a phone screen in the device by itself; for the device's own page, that device is the point.
  if (part.tag === 'vg-phone' && !openTag(code, part.tag)) {
    const at = code.search(/<script\b/);
    const screen = (at < 0 ? code : code.slice(0, at)).trimEnd();
    code = `<vg-phone>\n${screen ? screen.replace(/^(?=.)/gm, '  ') + '\n' : ''}</vg-phone>${at < 0 ? '' : '\n' + code.slice(at)}`;
  }
  const extra = ex.imports.map((src) => `<script type="module" src="${src.replace(/^\.\.\//, '')}"></script>`);
  return [`<link rel="stylesheet" href="tokens/tokens.css">`, `<script type="module" src="${part.file}"></script>`, ...extra, '', htmlWithProps(part, code, edits)].join('\n');
}

/* ---------- React ---------- */

/** The attributes of the JSX tag that opens at `at`, and where the list ends. */
function jsxAttrs(code, at) {
  const attrs = [];
  let i = at + code.slice(at).match(/^<[\w.]+/)[0].length;
  for (;;) {
    const from = i;
    while (/\s/.test(code[i] || '')) i++;
    if (!code[i] || code[i] === '>' || code[i] === '/') return { attrs, end: from };
    if (code[i] === '{') { i = closing(code, i) + 1; continue; } // {...spread}
    const name = code.slice(i).match(/^[^\s=>/]+/)[0];
    i += name.length;
    if (code[i] === '=') i = code[i + 1] === '{' ? closing(code, i + 1) + 1 : skip(code, i + 1);
    attrs.push({ name, from, to: i });
  }
}

function jsxProp(p, value, pad) {
  if (p.type === 'Boolean') return value ? p.name : defaultOf(p) ? `${p.name}={false}` : '';
  if (typeof value === 'string') return /["\\{}<>&\n]/.test(value) ? `${p.name}={${JSON.stringify(value)}}` : `${p.name}="${value}"`;
  return `${p.name}={${literal(value, pad)}}`;
}

/** The same edits, on the first <Component …> of a piece of JSX. */
export function jsxWithProps(part, code, edits = {}) {
  let out = code;
  for (const [name, value] of Object.entries(edits)) {
    const p = part.props.find((x) => x.name === name);
    const at = out.search(new RegExp(`<${part.install.component}(?![\\w.])`));
    if (!p || at < 0) continue;
    const { attrs, end } = jsxAttrs(out, at);
    const space = attrs[0] ? out.slice(attrs[0].from, attrs[0].to).match(/^\s+/)[0] : ' ';
    const text = jsxProp(p, value, space.includes('\n') ? space.slice(space.lastIndexOf('\n') + 1) : '');
    const old = attrs.find((a) => a.name === name);
    out = out.slice(0, old ? old.from : end) + (text ? space + text : '') + out.slice(old ? old.to : end);
  }
  return out;
}

/**
 * React code for an example that has none written by hand. `values` are the props as the running example holds them: plain
 * ones are printed, rich ones are named, as an app would pass them. Without values, the first props stand as samples.
 */
export function reactCode(part, values) {
  const { component, target, handlers } = part.install;
  const own = part.props.filter((p) => p.attr || isRich(p));
  const sample = (p) => (isRich(p) ? `${p.name}={${p.name}}` : p.type === 'Boolean' ? p.name : p.type === 'Number' ? `${p.name}={0}` : `${p.name}="${defaultOf(p) || '…'}"`);
  const isSet = (p) => (isRich(p) ? values[p.name] && Object.keys(values[p.name]).length > 0 : values[p.name] !== undefined && values[p.name] !== defaultOf(p));
  const props = values ? own.filter(isSet).map((p) => (isRich(p) ? sample(p) : jsxProp(p, values[p.name], '  '))) : own.slice(0, 4).map(sample);
  const attrs = [...props, ...handlers.slice(0, 2).map((h) => `${h}={(e) => console.log(e.detail)}`)];
  const line = attrs.length ? ` ${attrs.join(' ')} ` : ' ';
  return `import { ${component} } from "@/${target.replace(/\.tsx$/, '')}";\n\n<${component}${line.length > 70 ? `\n  ${attrs.join('\n  ')}\n` : line}/>`;
}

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
    `Web Component from the ${index.kit.name} kit, no dependencies. Paths are relative to the kit's root folder. Theme it with \`--vg-*\` tokens only.`, '',
    '## Files', ...[...part.files, 'tokens/tokens.css'].map((f) => `- ${f}`), '',
    '## Props', ...(props.length ? props : ['None.']), '',
    '## Events', ...(events.length ? [...events, '', travel] : ['None.'])];
  if (part.slots.length) out.push('', '## Slots', ...part.slots.map((s) => `- ${s.name ? `\`${s.name}\`` : 'default'}`));
  if (part.install?.component) out.push('', '## React', `\`${part.install.component}\` from \`@/${part.install.target.replace(/\.tsx$/, '')}\`: same props, events as ${part.install.handlers.map((h) => `\`${h}\``).join(', ') || 'none'}.`);
  if (ex) out.push('', `## Example: ${ex.title}`, '```html', htmlSnippet(part, ex), '```');
  return out.join('\n') + '\n';
}

/* ---------- install ---------- */

export const MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'];
const RUN = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx --bun' };
/** The shadcn line that adds one registry item, for a package manager. */
export const addCommand = (manager, url) => `${RUN[manager] || RUN.npm} shadcn@latest add ${url}`;
