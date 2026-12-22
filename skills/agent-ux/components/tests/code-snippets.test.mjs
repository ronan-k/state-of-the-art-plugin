// What the library site copies has to stand on its own: tools/paste-check.mjs proves it in a browser, this file checks the text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from '../docs/build.mjs';
import { blockSnippet, helperRules, htmlSnippet, literal, reactFile, reactStart, readTree, standalonePage } from '../docs/code.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = build();
const index = files['index.json'];
const { folder, defaultBrand } = index.kit;
const parts = Object.keys(index.parts).map((tag) => files[`parts/${tag}.json`]);
const examples = parts.flatMap((part) => part.examples.map((ex) => ({ part, ex, id: `${part.tag}#${ex.id}` })));
const blocks = index.blocks.map((b) => files[`blocks/${b.id}.json`]);
const wear = (brand, theme = 'light') => ({ brand, theme, defaultBrand });
const card = (part) => part.examples.find((e) => e.card) || part.examples[0];

/* ---------- HTML ---------- */

test('every ex- class in a copied snippet comes with its rule', () => {
  const check = (id, code) => {
    const css = [...code.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    const rest = code.replace(/<style>[\s\S]*?<\/style>/g, '');
    for (const c of new Set(rest.match(/(?<![\w-])ex-[a-z0-9-]+/g))) assert.match(css, new RegExp(`\\.${c} \\{`), `${id}: .${c} has no rule`);
  };
  for (const { part, ex, id } of examples) check(id, htmlSnippet(part, ex, {}, { folder }));
  for (const b of blocks) check(b.id, blockSnippet(b.examples[0], { folder, brand: 'bonk', defaultBrand }));
});

test('the rules in the snippets are the ones of docs/frame.css', () => {
  const squeeze = (s) => s.replace(/\s+/g, ' ');
  const css = squeeze(readFileSync(join(ROOT, 'docs/frame.css'), 'utf8'));
  const classes = [...css.matchAll(/\.(ex-[a-z0-9-]+)/g)].map((m) => m[1]);
  const [, ...rules] = helperRules([...new Set(classes)].join(' '));
  assert.ok(rules.length > 10);
  for (const rule of rules) assert.ok(css.includes(squeeze(rule)), `docs/frame.css has changed: ${rule}`);
});

test('every path starts with the kit’s folder', () => {
  const check = (id, code) => {
    for (const m of code.matchAll(/(?:<link[^>]*\shref|<script[^>]*\ssrc)="([^"]+)"/g)) assert.ok(m[1].startsWith(`${folder}/`), `${id}: ${m[1]}`);
    const scripts = [...code.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    for (const m of scripts.matchAll(/^\s*import\b(?:[^'"\n]*\bfrom)?\s*\(?\s*['"]([^'"]+)['"]/gm)) assert.ok(m[1].startsWith(`./${folder}/`), `${id}: import ${m[1]}`);
    assert.ok(code.startsWith(`<link rel="stylesheet" href="${folder}/tokens/tokens.css">`), id);
  };
  for (const { part, ex, id } of examples) check(id, htmlSnippet(part, ex, {}, { folder, wear: wear('bonk', 'dark') }));
  for (const b of blocks) check(b.id, blockSnippet(b.examples[0], { folder, brand: 'bonk', theme: 'dark', defaultBrand }));
});

test('the brand on show is in the snippet, the kit’s own look adds nothing', () => {
  for (const { part, ex, id } of examples) {
    const plain = htmlSnippet(part, ex, {}, { folder, wear: wear('') });
    assert.equal(plain, htmlSnippet(part, ex, {}, { folder }), id);
    if (part.tag !== 'vg-phone' && !ex.code.includes('scoped.css')) assert.doesNotMatch(plain, /scoped\.css|data-vg-theme/, id);
    const bonk = htmlSnippet(part, ex, {}, { folder, wear: wear('bonk') });
    assert.ok(bonk.includes(`href="${folder}/themes/scoped.css"`), `${id}: brand stylesheet`);
    const night = htmlSnippet(part, ex, {}, { folder, wear: wear('', 'dark') });
    if (part.tag === 'vg-phone') {
      // The device wears the brand by its own props; an example that writes its own <vg-phone> has already chosen.
      if (!/<vg-phone/.test(ex.code)) { assert.match(bonk, /<vg-phone brand="bonk"/, id); assert.match(night, /<vg-phone[^>]* theme="dark"/, id); }
      continue;
    }
    assert.match(bonk, /<div [^>]*data-vg-brand="bonk"/, `${id}: brand attribute`);
    assert.doesNotMatch(bonk, /data-vg-theme="dark"[^>]*style="[^"]*padding/, id);
    assert.match(night, new RegExp(`<div [^>]*data-vg-brand="${defaultBrand}" data-vg-theme="dark"`), `${id}: dark`);
  }
});

test('a phone block is dressed by its device, a whole page by setBrand', () => {
  for (const b of blocks) {
    const code = blockSnippet(b.examples[0], { folder, brand: 'bonk', theme: 'dark', defaultBrand, label: 'Bonk app' });
    if (b.examples[0].stage === 'phone') assert.match(code, /<vg-phone brand="bonk" theme="dark" label="Bonk app">/, b.id);
    else { assert.match(code, /setBrand\("bonk"\)/, b.id); assert.match(code, /dataset\.theme = "dark"/, b.id); }
  }
});

test('changed props are in the snippet, inside the brand', () => {
  const part = files['parts/vg-approval.json'];
  const code = htmlSnippet(part, card(part), { approveLabel: 'Pay it back', approval: { id: 'x', expiresAt: 1_800_000_300_000 } }, { folder, wear: wear('fern'), now: 1_800_000_000_000 });
  assert.match(code, /approve-label="Pay it back"/);
  assert.match(code, /el\.approval = \{ id: "x", expiresAt: Date\.now\(\) \+ 5 \* 60_000 \};/);
  assert.ok(code.indexOf('data-vg-brand="fern"') < code.indexOf('<vg-approval'));
});

test('standalonePage holds the snippet unchanged', () => {
  const snippet = htmlSnippet(parts[0], card(parts[0]), {}, { folder });
  const page = standalonePage(snippet, { title: 'A < B' });
  assert.ok(page.startsWith('<!doctype html>') && page.includes(`\n${snippet}\n`) && page.includes('<title>A &lt; B</title>'));
});

test('the page behind a snippet has the page colour of the brand it wears, without lending it the brand', () => {
  const behind = (options, snippet = '<p>x</p>') => standalonePage(snippet, options).match(/<div aria-hidden="true"([^>]*)><\/div>/)[1];
  assert.match(behind({ wear: wear('bonk', 'dark') }), /^ data-vg-brand="bonk" data-vg-theme="dark" style="[^"]*background: var\(--vg-bg\)"$/);
  assert.doesNotMatch(behind({ wear: wear('') }), /data-vg/);
  assert.doesNotMatch(behind({}), /data-vg/);
  assert.match(behind({ wear: wear('bonk') }, '<vg-phone brand="bonk"></vg-phone>'), new RegExp(`data-vg-brand="${defaultBrand}"`), 'a device stands on the kit’s page');
  assert.match(standalonePage('<p>x</p>', { wear: wear('bonk') }), /<body style="[^"]*">/, 'the body wears nothing');
});

test('"Open alone" runs the pasted snippet on every page that has it', () => {
  const src = (f) => readFileSync(join(ROOT, 'docs', f), 'utf8');
  for (const f of ['c.js', 'bench.js']) { assert.match(src(f), /data-alone/, f); assert.match(src(f), /openAlone\(/, f); assert.doesNotMatch(src(f), /frameUrl/, f); }
  for (const f of ['blocks.js', 'choreography.js']) assert.match(src(f), /html: \(s, folder/, `${f}: the kit’s address must reach the snippet`);
});

/* ---------- React ---------- */

/** Names a TSX file uses as values: identifiers in its JSX expressions and tags, strings and comments aside. */
function undeclared(code) {
  const known = new Set(['undefined', 'console', 'Date', 'true', 'false', 'null', 'React', 'e']);
  for (const m of code.matchAll(/^import (?:type )?(?:\* as (\w+)|\{([^}]*)\})/gm)) for (const n of (m[1] || m[2]).split(',')) known.add(n.replace(/\btype\b/, '').trim());
  for (const m of code.matchAll(/^(?:const|export default function) (\w+)/gm)) known.add(m[1]);
  const body = code.slice(code.indexOf('  return (')).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
  const used = [...body.matchAll(/<([A-Z]\w*)/g), ...body.matchAll(/=\{([A-Za-z_$][\w$]*)\}/g), ...body.matchAll(/>\{([A-Za-z_$][\w$]*)\}</g)].map((m) => m[1]);
  return [...new Set(used)].filter((n) => !known.has(n));
}

/** An example's markup as nodes, enough of a DOM for readTree: elements, attributes, text; each part's props from `held`. */
function nodes(html, held = () => ({})) {
  const root = { childNodes: [] };
  const stack = [root];
  for (const m of html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/g, '').matchAll(/<(\/?)([a-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|[^<]+/g)) {
    if (!m[2]) { stack.at(-1).childNodes.push({ nodeType: 3, data: m[0] }); continue; }
    if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
    const attributes = [...m[3].matchAll(/([^\s=]+)(?:=(?:"([^"]*)"|'([^']*)'))?/g)].map((a) => ({ name: a[1], value: a[2] ?? a[3] ?? '' }));
    const el = { nodeType: 1, localName: m[2], attributes, childNodes: [], hasAttribute: (n) => attributes.some((a) => a.name === n), ...held(m[2]) };
    stack.at(-1).childNodes.push(el);
    if (!m[4] && !/^(br|hr|img|input|link|meta)$/.test(m[2])) stack.push(el);
  }
  return root.childNodes;
}
const partOf = (tag) => files[`parts/${tag}.json`] || null;
/** Something in every prop, so every branch of the printer runs. */
const filled = (tag) => Object.fromEntries((partOf(tag)?.props || []).map((p) => [p.name, p.type === 'Array' ? [{ id: 'a', at: 5 }] : p.type === 'Object' ? { id: 'a' } : p.type === 'Boolean' ? true : p.type === 'Number' ? 7 : 'text']));

test('the React file declares or imports everything its JSX uses', () => {
  for (const { part, ex, id } of examples) {
    const code = reactFile(part, ex, readTree(nodes(ex.code, filled), partOf), { partOf, wear: wear('bonk', 'dark') });
    assert.deepEqual(undeclared(code), [], id);
    assert.ok(code.startsWith('"use client";\n'), id);
    assert.match(code, new RegExp(`import \\{ (?:[\\w ,]*\\b)?${part.install.component}\\b[^}]*\\} from "@/${part.install.target.replace(/\.tsx$/, '')}";`), id);
    assert.match(code, /\nexport default function \w+Example\(\) \{\n {2}return \(\n/, id);
    assert.match(code, /kit\/themes\/scoped\.css/, id);
    for (const h of part.install.handlers) assert.ok(code.includes(`${h}={(e) => {`), `${id}: ${h} has no stub`);
    for (const m of code.matchAll(/className="([^"]*)"/g)) for (const c of m[1].split(' ').filter((x) => x.startsWith('ex-'))) assert.match(code, new RegExp(`\\.${c} \\{`), `${id}: .${c} has no rule`);
  }
});

test('data becomes typed constants, and the playground’s changes are in them', () => {
  const part = files['parts/vg-approval.json'];
  const now = 1_800_000_000_000;
  const tree = readTree(nodes('<vg-approval enforced-by="Finance API"></vg-approval>', () => ({ approval: { id: 'a', title: 'Old', expiresAt: now + 300_000 }, enforcedBy: 'Finance API' })), partOf);
  const code = reactFile(part, card(part), tree, { partOf, edits: { approval: { id: 'a', title: 'New', expiresAt: now + 300_000 }, approveLabel: 'Yes' }, now });
  assert.match(code, /import \{ VgApproval, type VgApprovalProps \} from "@\/components\/agent-ux\/approval";/);
  assert.match(code, /const approval: VgApprovalProps\["approval"\] = \{ id: "a", title: "New", expiresAt: Date\.now\(\) \+ 5 \* 60_000 \};/);
  assert.match(code, /approval=\{approval\}/);
  assert.match(code, /enforcedBy="Finance API"/);
  assert.match(code, /approveLabel="Yes"/);
  assert.doesNotMatch(code, /Old/);
});

test('text, spaces and attributes survive the way to JSX', () => {
  const part = files['parts/vg-collapse.json'];
  const tree = readTree(nodes('<label for="x" class="a">One <b>two</b> {three}</label><button type="button" style="--k: 1px; max-width: 2px" id="x">Go</button><vg-collapse></vg-collapse>'), partOf);
  const code = reactFile(part, { code: '', stage: 'pad' }, tree, { partOf });
  assert.match(code, /<label htmlFor="x" className="a">One\{" "\}<b>two<\/b>\{" "\}\{"\{three\}"\}<\/label>/);
  assert.match(code, /style=\{\{ "--k": "1px", maxWidth: "2px" \} as React\.CSSProperties\}/);
  assert.match(code, /import type \* as React from "react";/);
});

test('a value that is not data is declared, and says where to look', () => {
  const part = files['parts/vg-surface.json'];
  const tree = readTree(nodes('<vg-surface></vg-surface>', () => ({ spec: { run() {} } })), partOf);
  const code = reactFile(part, card(part), tree, { partOf });
  assert.match(code, /\/\/ The example sets a live object here[^\n]*\nconst spec: VgSurfaceProps\["spec"\] = undefined;/);
});

test('reactStart is a page that runs as it is', () => {
  for (const part of parts) assert.deepEqual(undeclared(reactStart(part).replace('  return <', '  return (<')), [], part.tag);
});

test('literal writes times near now relative to it, and leaves other numbers alone', () => {
  const now = 1_800_000_000_000;
  assert.equal(literal(now + 299_400, '', now), 'Date.now() + 5 * 60_000');
  assert.equal(literal(now - 1000, '', now), 'Date.now()');
  assert.equal(literal(now - 12_000, '', now), 'Date.now() - 12_000');
  assert.equal(literal(now + 299_400), String(now + 299_400));
  assert.equal(literal({ amount: 84 }, '', now), '{ amount: 84 }');
});
