// Builds the data the library site reads: docs/data/index.json (every part, by library) and
// docs/data/parts/<tag>.json (props, events, reference, examples, files, where it is used).
//
//   node docs/build.mjs            write docs/data
//   node docs/build.mjs --check    exit 1 if docs/data is stale
//
// Sources, nothing typed twice:
//   define('vg-…') in each library folder      the list of parts and their files
//   static props + emit('vg-…') in each file   props and events
//   <lib>/README*.md, the part's own section   reference tables, keyboard and accessibility notes
//   docs/examples/<tag>.html                   live examples (<vg-example> blocks)
//   docs/parts.meta.json                       display names, one-line descriptions, flagships, search words (k),
//                                              how the gallery card crops the part (crop), the values of a
//                                              text prop whose comment gives them in prose (values)
//   docs/site.config.json                      kit name, folder name, and the registry address: `registryBase` overrides the
//                                              one in registry/build.mjs; `registryIsPlaceholder` makes every page say so
//   registry/registry.json                     the one-line install, when the part has a React wrapper
//   git log                                    the day a part's file was added (index.json, `added`), for a part docs/data has no day for yet
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { skip, closing } from './code.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const has = (p) => existsSync(join(ROOT, p));

/** Libraries in display order. `code` is the two-letter prefix of a part number (AG·07). */
export const LIBS = [
  { id: 'agent', name: 'Agent', code: 'AG', blurb: 'The control surface of a run: plan, approval, steps, stop, then receipts, evidence and failure as a state.' },
  { id: 'client', name: 'Client', code: 'CL', blurb: 'The customer on the other side, on a phone: permission in plain words, a form filled in front of you, voice, a receipt.' },
  { id: 'kinetic', name: 'Kinetic', code: 'KI', blurb: 'Words become actions you can watch: key words fly to what they act on, costly ones wait at a gate, undo plays backward.' },
  { id: 'act', name: 'Act', code: 'AC', blurb: 'The assistant acts on the screen in front of you: what you said lights up, a dot flies to what it changes, the change lands.' },
  { id: 'chat', name: 'Chat', code: 'CH', blurb: 'Conversation as the input: Markdown that streams without snapping, a scroller that never fights the reader.' },
  { id: 'genui', name: 'GenUI', code: 'GU', blurb: 'UI the agent describes, drawn with the kit’s own parts, over a run store and an event stream.' },
  { id: 'canvas', name: 'Canvas', code: 'CA', blurb: 'The work surface beside the conversation: artifacts, diffs, tracked suggestions, a draft to approve.' },
  { id: 'observe', name: 'Observe', code: 'OB', blurb: 'After the fact and across runs: traces, cost, latency, evals, feedback, an audit log.' },
  { id: 'presence', name: 'Presence', code: 'PR', blurb: 'How an agent with a face or a voice shows its state, driven by real events.' },
  { id: 'controls', name: 'Controls', code: 'CO', blurb: 'Buttons, dots and switches: every press, toggle and count, each with the feel of its brand.' },
  { id: 'inputs', name: 'Inputs', code: 'IN', blurb: 'Everything a person types, picks or uploads, and how a field shows that the assistant filled it.' },
  { id: 'data', name: 'Data', code: 'DA', blurb: 'Text marks, tags, rows, figures, weeks and cards: content laid out so it can be read at a glance.' },
  { id: 'layers', name: 'Layers', code: 'LA', blurb: 'What sits around and above a page: header, tabs, drawer, dialog, palette, messages, and how pages arrive and leave.' },
  { id: 'states', name: 'States', code: 'ST', blurb: 'Everything a screen is besides the happy path: loading, empty, error, undo instead of “Are you sure?”.' },
  { id: 'motion', name: 'Motion', code: 'MO', blurb: 'Small primitives where motion only ever marks a state change.' },
  { id: 'themes', name: 'Themes', code: 'TH', blurb: 'One kit, several characters: a brand pack changes colour, type, shape and how things move.' },
];

const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const titleOf = (tag) => { const w = tag.replace(/^vg-/, '').split('-'); return [w[0][0].toUpperCase() + w[0].slice(1), ...w.slice(1)].join(' '); };

/* ---------- parts: scan define('vg-…') ---------- */

function scanParts() {
  const parts = [];
  for (const lib of LIBS) {
    if (!has(lib.id)) continue;
    const found = [];
    for (const f of readdirSync(join(ROOT, lib.id)).filter((n) => n.endsWith('.js')).sort()) {
      const src = read(`${lib.id}/${f}`);
      for (const m of src.matchAll(/define\(\s*'(vg-[a-z0-9-]+)'/g)) found.push({ tag: m[1], lib: lib.id, file: `${lib.id}/${f}` });
    }
    found.sort((a, b) => a.tag.localeCompare(b.tag));
    found.forEach((p, i) => { p.code = `${lib.code}·${String(i + 1).padStart(2, '0')}`; });
    parts.push(...found);
  }
  return parts;
}

/* ---------- props and events from the source ---------- */

/** Text between the bracket at `from` and its match. */
const block = (src, from) => src.slice(from + 1, closing(src, from));

/** The class body that `define(tag, Class)` registers, so two parts in one file keep their own props. */
function classBody(src, tag) {
  const d = src.match(new RegExp(`define\\(\\s*'${tag}'\\s*,\\s*(\\w+)`));
  const c = d && src.match(new RegExp(`class\\s+${d[1]}\\b[^{]*\\{`));
  if (!c) throw new Error(`docs/build.mjs: no class found for ${tag}`);
  return block(src, c.index + c[0].length - 1);
}

export function parseProps(body) {
  const at = body.search(/static\s+props\s*=\s*\{/);
  if (at < 0) return [];
  const text = block(body, body.indexOf('{', at));
  const props = [];
  let i = 0;
  let doc = '';
  while (i < text.length) {
    const rest = text.slice(i);
    let m;
    if ((m = rest.match(/^\s+/))) { i += m[0].length; continue; }
    if ((m = rest.match(/^\/\*\*([\s\S]*?)\*\//))) { doc = m[1].replace(/^\s*\*\s?/gm, '').replace(/\s+/g, ' ').trim(); i += m[0].length; continue; }
    if ((m = rest.match(/^\/\/[^\n]*/)) || (m = rest.match(/^\/\*[\s\S]*?\*\//))) { i += m[0].length; continue; }
    if ((m = rest.match(/^(\w+)\s*:\s*/))) {
      const name = m[1];
      i += m[0].length;
      let type = 'String';
      let def;
      let reflect = false;
      let attr = kebab(name);
      if (text[i] === '{') {
        const inner = block(text, i);
        i += inner.length + 2;
        type = (inner.match(/type\s*:\s*(\w+)/) || [])[1] || 'String';
        const dm = inner.match(/default\s*:\s*([\s\S]*?)\s*(?:,\s*(?:reflect|attr|type)\b|$)/);
        if (dm) def = dm[1].trim().replace(/,$/, '');
        if (def === 'undefined') def = undefined;
        reflect = /reflect\s*:\s*true/.test(inner);
        // attr: false keeps a prop off the attributes; attr: 'name' renames it.
        const am = inner.match(/\battr\s*:\s*(?:(false)|'([^']+)')/);
        if (am) attr = am[2] || '';
      } else {
        const t = text.slice(i).match(/^\w+/);
        type = t ? t[0] : 'String';
        i += t ? t[0].length : 1;
      }
      props.push({ name, attr, type, default: def, reflect, doc });
      doc = '';
      const c = text.slice(i).match(/^\s*,/);
      if (c) i += c[0].length;
      continue;
    }
    i++;
  }
  return props;
}

/** Split call arguments at their top-level commas. */
function callArgs(text) {
  const out = [];
  let from = 0;
  for (let i = 0; i <= text.length; i++) {
    if (i === text.length || text[i] === ',') { out.push(text.slice(from, i).trim()); from = i + 1; continue; }
    const to = skip(text, i);
    if (to > i) i = to - 1;
    else if ('{(['.includes(text[i])) i = closing(text, i);
  }
  return out;
}

/**
 * Events a class fires: this.emit('vg-…'), and dispatchEvent(new CustomEvent('vg-…')) for the few that must not bubble.
 * The name may be a choice between two (cond ? 'vg-a' : 'vg-b'), or a parameter of the method that emits:
 * then it is read where that method is called, as in act('vg-run-retry', …).
 */
export function parseEvents(body) {
  const out = new Map();
  const add = (text, rest, silent) => {
    for (const n of text.matchAll(/'(vg-[a-z0-9-]+)'/g)) {
      const e = out.get(n[1]) || { name: n[1], cancelable: false };
      if (/cancelable\s*:\s*(?!false)/.test(rest)) e.cancelable = true;
      if (silent) e.bubbles = false;
      out.set(n[1], e);
    }
  };
  for (const m of body.matchAll(/\bemit(\()|\bdispatchEvent\(\s*new CustomEvent(\()/g)) {
    const [name, ...rest] = callArgs(block(body, m.index + m[0].length - 1));
    const options = rest.join(',');
    if (!/^\w+$/.test(name)) { add(name, options, m[2] && !/bubbles\s*:\s*true/.test(options)); continue; }
    const method = [...body.slice(0, m.index).matchAll(/^ {2,4}(?:async\s+)?(?!if\b|for\b|while\b|switch\b)(\w+)\(([^)]*)\)\s*\{/gm)].pop();
    const at = method ? callArgs(method[2]).findIndex((p) => p.split('=')[0].trim() === name) : -1;
    if (at < 0) continue;
    for (const call of body.matchAll(new RegExp(`\\bthis\\.${method[1]}\\(`, 'g'))) add(callArgs(block(body, call.index + call[0].length - 1))[at] || '', options);
  }
  return [...out.values()];
}

/** The bodies of the classes a part extends, below VgElement: a drawer fires what every layer fires. */
function inheritedBodies(src, tag, file) {
  const cls = (src.match(new RegExp(`define\\(\\s*'${tag}'\\s*,\\s*(\\w+)`)) || [])[1];
  const out = [];
  for (let name = cls, text = src, at = file; name; ) {
    const base = (text.match(new RegExp(`class\\s+${name}\\s+extends\\s+(\\w+)`)) || [])[1];
    if (!base || base === 'VgElement') break;
    const from = (text.match(new RegExp(`import\\s*\\{[^}]*\\b${base}\\b[^}]*\\}\\s*from\\s*'(\\.[^']+)'`)) || [])[1];
    if (from) { at = posix.normalize(posix.join(posix.dirname(at), from)); if (!has(at)) break; text = read(at); }
    const c = text.match(new RegExp(`class\\s+${base}\\b[^{]*\\{`));
    if (!c) break;
    out.push(block(text, c.index + c[0].length - 1));
    name = base;
  }
  return out;
}

export function parseSlots(body) {
  const out = new Map();
  for (const m of body.matchAll(/<slot(?:\s+name="([^"$]+)")?[^>]*>/g)) out.set(m[1] || '', { name: m[1] || '' });
  return [...out.values()];
}

/* ---------- reference: the part's section of its library README ---------- */

function inline(s) {
  return escapeHtml(s)
    .replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:]|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => (/^(https?:|#)/.test(h) ? `<a href="${h}">${t}</a>` : t));
}

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

/** Markdown (the subset the READMEs use) to blocks: { kind: 'table'|'prose'|'code', ... }. */
export function mdBlocks(md) {
  const lines = md.split('\n');
  const blocks = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (/^```/.test(line)) {
      const code = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
      blocks.push({ kind: 'code', html: `<pre><code>${escapeHtml(code.join('\n'))}</code></pre>` });
      continue;
    }
    if (/^\|/.test(line) && /^\|?\s*:?-{2,}/.test(lines[i + 1] || '')) {
      const head = cells(line);
      const rows = [];
      for (i += 2; i < lines.length && /^\|/.test(lines[i]); i++) rows.push(cells(lines[i]));
      i--;
      const h = head[0].toLowerCase();
      const topic = /^(prop|attribute|property|option)/.test(h) ? 'props' : /^event/.test(h) ? 'events' : /^slot/.test(h) ? 'slots'
        : /^(key|keys|keyboard)/.test(h) ? 'keyboard' : /^(method|function)/.test(h) ? 'methods' : /^(css|custom property|token|part)/.test(h) ? 'styling' : 'notes';
      blocks.push({
        kind: 'table', topic,
        html: `<table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
      });
      continue;
    }
    if (/^#{2,6}\s/.test(line)) { blocks.push({ kind: 'prose', topic: 'notes', html: `<h4>${inline(line.replace(/^#+\s*/, ''))}</h4>` }); continue; }
    if (/^\s*([-*]|\d+\.)\s/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      for (; i < lines.length && (/^\s*([-*]|\d+\.)\s/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length)); i++) {
        if (/^\s*([-*]|\d+\.)\s/.test(lines[i])) items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        else items[items.length - 1] += ' ' + lines[i].trim();
      }
      i--;
      const text = items.join(' ');
      blocks.push({ kind: 'prose', topic: /keyboard|focus|screen reader|aria|announce/i.test(text) ? 'keyboard' : 'notes', html: `<${ordered ? 'ol' : 'ul'}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>` });
      continue;
    }
    const para = [line];
    for (i++; i < lines.length && lines[i].trim() && !/^(\||```|#{2,6}\s|\s*([-*]|\d+\.)\s)/.test(lines[i]); i++) para.push(lines[i]);
    i--;
    const text = para.join(' ');
    blocks.push({ kind: 'prose', topic: /^(keyboard|accessibility|focus|screen reader)|arrow keys|escape\b|aria-|live region|announce/i.test(text) || /\bTab\b/.test(text) ? 'keyboard' : 'notes', html: `<p>${inline(text)}</p>` });
  }
  return blocks;
}

function readmeSections(libId) {
  // tag -> markdown of the section whose heading names `<tag>`
  const out = {};
  for (const f of readdirSync(join(ROOT, libId)).filter((n) => /^README.*\.md$/.test(n))) {
    const lines = read(`${libId}/${f}`).split('\n');
    for (let i = 0; i < lines.length; i++) {
      const h = lines[i].match(/^(#{2,3})\s+(.*)$/);
      if (!h) continue;
      const tags = [...h[2].matchAll(/`<(vg-[a-z0-9-]+)>`/g)].map((m) => m[1]);
      if (!tags.length) continue;
      const body = [];
      for (let j = i + 1; j < lines.length; j++) {
        const n = lines[j].match(/^(#{1,6})\s/);
        if (n && n[1].length <= h[1].length) break;
        body.push(lines[j]);
      }
      for (const t of tags) out[t] = { md: body.join('\n').trim(), from: `${libId}/${f}` };
    }
  }
  return out;
}

/* ---------- examples: docs/examples/<tag>.html ---------- */

function dedent(s) {
  const lines = s.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const pads = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const pad = pads.length ? Math.min(...pads) : 0;
  return lines.map((l) => l.slice(pad)).join('\n');
}

const attrsOf = (s) => Object.fromEntries([...s.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] === undefined ? true : m[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&')]));

/** Index just past the element whose opening tag matches `m`. */
function elementEnd(html, m) {
  const re = new RegExp(`<${m[1]}\\b[^>]*>|</${m[1]}>`, 'g');
  re.lastIndex = m.index + m[0].length;
  let depth = 1;
  for (let x; (x = re.exec(html)); ) {
    if (x[0].startsWith('</')) depth--; else if (!x[0].endsWith('/>')) depth++;
    if (depth === 0) return re.lastIndex;
  }
  return html.length;
}

/**
 * Remove elements carrying data-nocode (helpers the reader does not need to copy). What the remaining script reaches by id
 * (a Reset button, the line that prints the event) stays, bare: without it the pasted code would stop at the first null.
 */
function stripNoCode(html) {
  let out = html;
  const gone = [];
  for (let m; (m = out.match(/<([a-z][a-z0-9-]*)\b[^>]*\bdata-nocode\b[^>]*>/)); ) {
    const end = elementEnd(out, m);
    gone.push(out.slice(m.index, end));
    out = `${out.slice(0, m.index)}\u0000${gone.length - 1}\u0000${out.slice(end)}`;
  }
  const code = [...out.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  const reached = (id) => new RegExp(`['"\`]#?${id}['"\`]`).test(code);
  out = out.replace(/\u0000(\d+)\u0000/g, (_, n) => {
    if (/^<(script|style)\b/.test(gone[n])) return '';
    const kept = [];
    let from = 0;
    for (const m of gone[n].matchAll(/<([a-z][a-z0-9-]*)\b[^>]*\bid="([^"]+)"[^>]*>/g)) {
      if (m.index < from || !reached(m[2])) continue;
      from = elementEnd(gone[n], m);
      kept.push(gone[n].slice(m.index, from).replace(/ (?:class="(?:ex-[a-z-]+ ?)+"|data-nocode|data-nocard)(?=[ >])/g, ''));
    }
    return kept.join('\n  ');
  });
  return out.replace(/[ \t]+$/gm, '').replace(/\n\s*\n\s*\n/g, '\n\n');
}

export function parseExamples(html) {
  const out = [];
  for (const m of html.matchAll(/<vg-example\b([^>]*)>([\s\S]*?)<\/vg-example>/g)) {
    const a = attrsOf(m[1]);
    let body = m[2];
    let react = '';
    body = body.replace(/<template\s+data-react>([\s\S]*?)<\/template>/, (_, r) => { react = dedent(r).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); return ''; });
    out.push({
      id: a.id || `ex${out.length + 1}`,
      title: a.title || 'Example',
      note: a.note || '',
      stage: a.stage || 'pad',
      width: a.width ? Number(a.width) : 0,
      height: a.height ? Number(a.height) : 0,
      card: a.card === true || a.card === '',
      imports: a.imports ? String(a.imports).split(/\s+/).filter(Boolean) : [],
      body: dedent(body),
      code: dedent(stripNoCode(body)),
      react,
    });
  }
  return out;
}

/* ---------- files a part needs (static import closure) ---------- */

function closure(file, seen = new Set()) {
  if (seen.has(file) || !has(file)) return seen;
  seen.add(file);
  const src = read(file);
  for (const m of src.matchAll(/(?:import|export)\s[^'"`;]*?from\s*['"](\.[^'"]+)['"]|import\s*['"](\.[^'"]+)['"]/g)) {
    const target = posix.normalize(posix.join(posix.dirname(file), m[1] || m[2]));
    closure(target, seen);
  }
  return seen;
}

/* ---------- registry ---------- */

function registryIndex() {
  if (!has('registry/registry.json')) return { base: '', byTag: {}, items: 0 };
  const reg = JSON.parse(read('registry/registry.json'));
  let base = '';
  if (has('registry/build.mjs')) base = (read('registry/build.mjs').match(/DEFAULT_BASE\s*=\s*'([^']+)'/) || [])[1] || '';
  const byTag = {};
  const core = (reg.items || []).find((i) => /-core$/.test(i.name));
  const prefix = core ? core.name.slice(0, -4) : '';
  for (const item of reg.items || []) {
    const wrapper = (item.files || []).find((f) => /registry\/react\/[a-z-]+\.tsx$/.test(f.path));
    const tag = 'vg-' + item.name.slice(prefix.length);
    const ships = (item.files || []).some((f) => /\.js$/.test(f.path) && has(f.path) && read(f.path).includes(`define('${tag}'`));
    if (ships) byTag[tag] = { name: item.name, wrapper: wrapper ? wrapper.path : '', target: wrapper ? wrapper.target : '' };
  }
  return { base, byTag, items: (reg.items || []).length };
}

function wrapperInfo(path) {
  if (!path || !has(path)) return null;
  const src = read(path);
  const name = (src.match(/export\s+(?:const|function)\s+(Vg\w+)/) || [])[1];
  const handlers = [...new Set([...src.matchAll(/\b(on[A-Z]\w+)\??:/g)].map((m) => m[1]))];
  return name ? { component: name, handlers } : null;
}

/* ---------- the values a text prop accepts ---------- */

/**
 * `idle | working | done` in a prop's comment: its values, and whether it also takes other words ("or your own sentence").
 * Null when the comment lists none. (registry/generate.mjs reads the same convention into TypeScript unions.)
 */
export function choices(doc) {
  const word = String.raw`(?:'[^']*'|""|[a-zA-Z][\w-]*)(?:\s*\([^)]*\))?`;
  const m = doc.match(new RegExp(`(?:^|[\\s:])(${word}(?:\\s*\\|\\s*${word})+)`));
  if (!m) return null;
  const values = m[1].replace(/\([^)]*\)/g, '').split('|').map((v) => v.trim().replace(/^['"]|['"]$/g, ''));
  return { values: [...new Set(values)], open: /^,? or (?:your own|a )/.test(doc.slice(m.index + m[0].length)) };
}

/** Text props with their values: every brand for `brand`, the list in the comment, or `values` in parts.meta.json where it is prose. */
function withValues(props, m, brands) {
  return props.map((p) => {
    if (p.type !== 'String') return p;
    const c = p.name === 'brand' ? { values: brands } : m.values?.[p.name] ? { values: m.values[p.name] } : choices(p.doc);
    return c ? { ...p, values: c.values, ...(c.open ? { open: true } : {}) } : p;
  });
}

/* ---------- brands ---------- */

function brandList() {
  if (!has('themes/brand.js')) return { defaultBrand: '', brands: [] };
  const src = read('themes/brand.js');
  const defaultBrand = (src.match(/DEFAULT_BRAND\s*=\s*'([^']+)'/) || [])[1] || '';
  const brands = [];
  const re = /\n {2}\{\s*\n\s*id:\s*'([^']+)',\s*\n\s*name:\s*'((?:[^'\\]|\\.)*)'/g;
  for (const m of src.matchAll(re)) {
    const tail = src.slice(m.index, src.indexOf('\n  },', m.index));
    const sw = tail.match(/swatches:\s*\[\s*'([^']+)'\s*,\s*'([^']+)'/);
    brands.push({ id: m[1], name: m[2].replace(/\\'/g, "'"), swatches: sw ? [sw[1], sw[2]] : [] });
  }
  return { defaultBrand, brands };
}

/* ---------- where a part is used ---------- */

const BLOCK_FILES = [
  ['demo/index.html', 'Operator desk demo'], ['demo/demo.js', 'Operator desk demo'],
  ['client/screens.js', 'Client phone screens'], ['client/gallery.html', 'Client gallery'],
  ['kinetic/scene.js', 'Kinetic scene'], ['kinetic/voice.js', 'Voice scene'],
];

function usage(parts) {
  const srcOf = Object.fromEntries(parts.map((p) => [p.tag, read(p.file)]));
  const usedBy = {};
  const usedIn = {};
  const uses = (text, tag) => new RegExp(`<${tag}(?![a-z0-9-])|['"\`]${tag}['"\`]`).test(text);
  for (const p of parts) {
    usedBy[p.tag] = parts.filter((q) => q.tag !== p.tag && q.file !== p.file && uses(srcOf[q.tag], p.tag)).map((q) => q.tag);
    usedIn[p.tag] = [];
  }
  for (const [file, label] of BLOCK_FILES) {
    if (!has(file)) continue;
    const text = read(file);
    for (const p of parts) if (uses(text, p.tag) && !usedIn[p.tag].some((u) => u.label === label)) usedIn[p.tag].push({ label, file });
  }
  if (existsSync(join(DOCS, 'blocks'))) {
    for (const f of readdirSync(join(DOCS, 'blocks')).filter((n) => n.endsWith('.html'))) {
      const text = readFileSync(join(DOCS, 'blocks', f), 'utf8');
      const title = (text.match(/<vg-example\b[^>]*\btitle="([^"]+)"/) || [])[1] || f.replace(/\.html$/, '');
      for (const p of parts) if (uses(text, p.tag)) usedIn[p.tag].push({ label: title, block: f.replace(/\.html$/, '') });
    }
  }
  return { usedBy, usedIn };
}

/* ---------- when a part was added ---------- */

/**
 * file -> 'YYYY-MM-DD', the day git first saw it. A file not committed yet counts as added today. Null when git cannot say
 * (not installed, a copied folder, a shallow clone where every file looks new): the caller then keeps what docs/data holds.
 */
export function addedDays(root, dirs) {
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 });
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') return null;
    const out = {};
    let day = '';
    // Newest first: the last one written, the oldest, wins.
    for (const line of git('log', '--diff-filter=A', '--relative', '--date=short', '--format=@%ad', '--name-only', '--', ...dirs).split('\n')) {
      if (line[0] === '@') day = line.slice(1); else if (line) out[line] = day;
    }
    if (!Object.keys(out).length) return null;
    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    for (const line of git('ls-files', '--others', '--exclude-standard', '--', ...dirs).split('\n')) if (line) out[line] = today;
    return out;
  } catch { return null; }
}

/** What docs/data says already. It wins over git, so a squash merge, a rebase or a copied folder does not move the days. */
function knownDays() {
  try { return Object.fromEntries(Object.values(JSON.parse(read('docs/data/index.json')).parts).map((p) => [p.tag, p.added || ''])); } catch { return {}; }
}

/* ---------- build ---------- */

/** The pages of the site, in the order the search and llms.txt list them. */
const PAGES = ['index', 'blocks', 'choreography', 'brand', 'start', 'themes', 'changelog'];

export function build() {
  const config = existsSync(join(DOCS, 'site.config.json')) ? JSON.parse(readFileSync(join(DOCS, 'site.config.json'), 'utf8')) : {};
  const meta = existsSync(join(DOCS, 'parts.meta.json')) ? JSON.parse(readFileSync(join(DOCS, 'parts.meta.json'), 'utf8')) : {};
  const parts = scanParts();
  const reg = registryIndex();
  if (config.registryBase) reg.base = config.registryBase;
  const { usedBy, usedIn } = usage(parts);
  const sections = Object.assign({}, ...LIBS.filter((l) => has(l.id)).map((l) => readmeSections(l.id)));
  const files = {};
  const days = addedDays(ROOT, LIBS.map((l) => l.id).filter(has));
  const known = knownDays();

  const index = {
    kit: { name: config.name || 'Components', version: config.version || '', coreFile: 'core/element.js', registryBase: reg.base, registryIsPlaceholder: !!config.registryIsPlaceholder, registryItems: reg.items, folder: config.folder || 'kit', ...brandList() },
    libs: LIBS.filter((l) => has(l.id)).map((l) => ({ ...l, parts: parts.filter((p) => p.lib === l.id).map((p) => p.tag) })),
    pages: PAGES.filter((n) => existsSync(join(DOCS, `${n}.html`))),
    parts: {},
    blocks: [],
  };

  parts.forEach((p, n) => {
    const src = read(p.file);
    const body = classBody(src, p.tag);
    const m = meta[p.tag] || {};
    const header = (src.match(/^\/\/\s*<vg-[a-z0-9-]+>\s*[—–-]+\s*([\s\S]*?)(?:\n(?!\/\/)|$)/) || [])[1] || '';
    const fromHeader = header.replace(/\n\/\/\s?/g, ' ').split(/(?<=[a-z)])[.:](?:\s|$)/)[0].trim();
    const d = m.d || (fromHeader ? fromHeader[0].toUpperCase() + fromHeader.slice(1) : '');
    const exFile = `docs/examples/${p.tag}.html`;
    const examples = has(exFile) ? parseExamples(read(exFile)) : [];
    const card = examples.find((e) => e.card) || examples[0];
    const r = reg.byTag[p.tag];
    const blocks = sections[p.tag] ? mdBlocks(sections[p.tag].md) : [];
    const wrapper = r ? wrapperInfo(r.wrapper) : null;

    index.parts[p.tag] = {
      tag: p.tag, name: m.name || titleOf(p.tag), d, lib: p.lib, code: p.code, flagship: !!m.flagship,
      examples: examples.length, card: card ? { ex: card.id, width: card.width, height: card.height, stage: card.stage, ...m.crop } : null,
      k: m.k || '',
      registry: r ? r.name : '',
    };
    const added = known[p.tag] || days?.[p.file] || '';
    files[`parts/${p.tag}.json`] = {
      ...index.parts[p.tag],
      file: p.file,
      module: has(`${p.lib}/index.js`) ? `${p.lib}/index.js` : p.file,
      props: withValues(parseProps(body), m, index.kit.brands.map((b) => b.id)),
      events: parseEvents([body, ...inheritedBodies(src, p.tag, p.file)].join('\n')),
      slots: parseSlots(body),
      reference: { from: sections[p.tag]?.from || '', blocks },
      examples,
      files: [...closure(p.file)].sort(),
      install: r ? { item: r.name, url: reg.base ? `${reg.base}/${r.name}.json` : '', wrapper: r.wrapper, target: r.target, component: wrapper?.component || '', handlers: wrapper?.handlers || [] } : null,
      usedBy: usedBy[p.tag],
      usedIn: usedIn[p.tag],
      prev: parts[n - 1]?.tag || '',
      next: parts[n + 1]?.tag || '',
    };
    index.parts[p.tag].added = added;
  });

  if (existsSync(join(DOCS, 'blocks'))) {
    for (const f of readdirSync(join(DOCS, 'blocks')).filter((n) => n.endsWith('.html')).sort()) {
      const id = f.replace(/\.html$/, '');
      const examples = parseExamples(readFileSync(join(DOCS, 'blocks', f), 'utf8'));
      if (!examples.length) continue;
      const text = examples.map((e) => e.body).join('\n');
      const used = parts.filter((p) => new RegExp(`<${p.tag}(?![a-z0-9-])`).test(text)).map((p) => p.tag);
      index.blocks.push({ id, title: examples[0].title, note: examples[0].note, stage: examples[0].stage, width: examples[0].width, height: examples[0].height, parts: used });
      files[`blocks/${id}.json`] = { id, tag: id, name: examples[0].title, d: examples[0].note, examples, parts: used };
    }
  }

  files['index.json'] = index;
  return files;
}

const stringify = (o) => JSON.stringify(o, null, 1) + '\n';

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = build();
  const out = join(DOCS, 'data');
  if (process.argv.includes('--check')) {
    const stale = Object.entries(files).filter(([name, data]) => !existsSync(join(out, name)) || readFileSync(join(out, name), 'utf8') !== stringify(data)).map(([n]) => n);
    if (stale.length) { console.error(`docs/data is stale (${stale.length} files, first: ${stale[0]}). Run: node docs/build.mjs`); process.exit(1); }
    console.log('docs/data is up to date');
  } else {
    // Write first, then drop what no longer exists: a page reading while this runs never finds a hole.
    for (const [name, data] of Object.entries(files)) {
      mkdirSync(dirname(join(out, name)), { recursive: true });
      const text = stringify(data);
      if (!existsSync(join(out, name)) || readFileSync(join(out, name), 'utf8') !== text) writeFileSync(join(out, name), text);
    }
    for (const dir of ['parts', 'blocks']) {
      if (!existsSync(join(out, dir))) continue;
      for (const f of readdirSync(join(out, dir))) if (!files[`${dir}/${f}`]) rmSync(join(out, dir, f));
    }
    const idx = files['index.json'];
    const total = Object.keys(idx.parts).length;
    const withEx = Object.values(idx.parts).filter((p) => p.examples).length;
    console.log(`docs/data: ${total} parts in ${idx.libs.length} libraries, ${withEx} with examples, ${idx.blocks.length} blocks`);
  }
}
