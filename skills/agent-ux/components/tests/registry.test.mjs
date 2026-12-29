// The shadcn-format registry (registry/): registry.json is well formed, every file exists, the generated
// registry/r/*.json is in sync with its sources, every React wrapper points at a real element, and every item
// ships the whole import closure of its Web Component files. Node only, no React, nothing rendered.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { ROOT, OUT, DEFAULT_BASE, buildItem, sources } from '../registry/build.mjs';
import { allParts, closure, componentName, elementSource, handlerName, publicMethods, shapeType, choices, MARK } from '../registry/generate.mjs';

// Enough of a browser to load the elements and read their real `static props`.
const defined = new Map();
globalThis.window ??= globalThis;
globalThis.HTMLElement ??= class { attachShadow() { return {}; } };
globalThis.CSSStyleSheet ??= class { replaceSync() {} };
globalThis.customElements ??= { get: (t) => defined.get(t), define: (t, c) => defined.set(t, c) };

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const registry = JSON.parse(read('registry/registry.json'));
const items = registry.items;
const byName = new Map(items.map((i) => [i.name, i]));

const ITEM_TYPES = new Set(['registry:ui', 'registry:block', 'registry:lib']);
const FILE_TYPES = new Set(['registry:ui', 'registry:lib', 'registry:file', 'registry:component']);

/** Every tag the kit registers: the define('vg-…') calls in the library folders. */
function kitTags() {
  const tags = new Set();
  const dirs = ['agent', 'chat', 'client', 'presence', 'states', 'motion', 'kinetic', 'genui', 'observe', 'canvas', 'themes', 'act', 'controls', 'inputs', 'data', 'layers'];
  for (const dir of dirs) {
    for (const f of readdirSync(join(ROOT, dir))) {
      if (!f.endsWith('.js')) continue;
      for (const m of read(`${dir}/${f}`).matchAll(/\bdefine\(\s*'([a-z][a-z0-9-]*)'/g)) tags.add(m[1]);
    }
  }
  return tags;
}

/** The static relative imports of a JS or TS source, resolved from the repository root. */
const importsOf = (path) =>
  [...read(path).matchAll(/^\s*import\s+(?:[^'"]*?from\s+)?['"](\.[^'"]+)['"]/gm)].map((m) => normalize(join(dirname(path), m[1])));

const wrapperItems = items.filter((i) => i.files.some((f) => /^registry\/react\/[^/]+\.tsx$/.test(f.path) && f.type === 'registry:ui'));

test('registry.json parses and follows the shadcn registry schema keys', () => {
  assert.equal(registry.$schema, 'https://ui.shadcn.com/schema/registry.json');
  assert.equal(registry.name, 'agent-ux');
  assert.match(registry.homepage, /^https?:\/\//);
  assert.ok(Array.isArray(items) && items.length >= 101, 'expected the core, the themes, 97 wrappers and 2 blocks');
  assert.equal(new Set(items.map((i) => i.name)).size, items.length, 'item names are unique');
  for (const item of items) {
    assert.match(item.name, /^agent-ux-[a-z0-9-]+$/, item.name);
    assert.ok(ITEM_TYPES.has(item.type), `${item.name}: type ${item.type}`);
    assert.ok(item.title && item.description, `${item.name}: title and description`);
    assert.ok(Array.isArray(item.dependencies), `${item.name}: dependencies is an array`);
    assert.ok(item.files.length > 0, `${item.name}: has files`);
    for (const f of item.files) {
      assert.ok(FILE_TYPES.has(f.type), `${item.name}: file type ${f.type}`);
      assert.ok(f.path && f.target, `${item.name}: ${f.path} has a path and a target`);
      assert.ok(!f.target.startsWith('/') && !f.target.includes('..'), `${item.name}: target ${f.target} stays inside the project`);
    }
    for (const d of item.registryDependencies || []) assert.ok(byName.has(d), `${item.name}: unknown registry dependency ${d}`);
  }
});

test('every part of the kit has exactly one item, with one wrapper named after it', () => {
  const tags = [...kitTags()].filter((t) => t.startsWith('vg-')).sort();
  assert.ok(tags.length >= 97, `found ${tags.length} parts`);
  assert.deepEqual(wrapperItems.map((i) => i.name).sort(), tags.map((t) => 'agent-ux-' + t.slice(3)));
  for (const tag of tags) {
    const src = read(`registry/react/${tag.slice(3)}.tsx`);
    assert.ok(src.includes(`tag: "${tag}"`), `${tag}: the wrapper renders another tag`);
    assert.ok(src.includes(`export function ${componentName(tag)}(`), `${tag}: no ${componentName(tag)}`);
  }
});

test('the generated wrappers, registry.json and the README table match the kit', () => {
  for (const [path, text] of Object.entries(sources())) assert.equal(read(path), text, `${path} is stale: run node registry/build.mjs`);
});

/** Props interface members, event map and property list of a wrapper. */
function readWrapper(tag) {
  const src = read(`registry/react/${tag.slice(3)}.tsx`);
  const own = src.match(/export interface \w+Own \{([\s\S]*?)\n\}/)[1];
  return {
    src,
    types: Object.fromEntries([...own.matchAll(/^ {2}(\w+)\?: (.*);$/gm)].map((m) => [m[1], m[2]])),
    events: Object.fromEntries([...(src.match(/^ {2}events: \{([^}]*)\}/m)?.[1] || '').matchAll(/(\w+): "([^"]+)"/g)].map((m) => [m[1], m[2]])),
    properties: [...(src.match(/properties: \[([^\]]*)\]/)?.[1] || '').matchAll(/"(\w+)"/g)].map((m) => m[1]),
  };
}

test('every wrapper offers every prop of the running element, with the right kind of type', async () => {
  for (const part of allParts()) {
    await import(`../${part.file}`);
    const defs = customElements.get(part.tag)._defs;
    const w = readWrapper(part.tag);
    const accessors = [...part.body.matchAll(/^ {2}set (\w+)\(/gm)].map((m) => m[1]);
    assert.deepEqual(Object.keys(defs).filter((n) => !(n in w.types)), [], `${part.tag}: props missing from the wrapper`);
    for (const [name, type] of Object.entries(w.types)) {
      if (name in w.events) { assert.match(type, /^VgEventHandler</, `${part.tag}.${name}`); continue; }
      assert.ok(name in defs || accessors.includes(name), `${part.tag}: ${name} is not a prop of the element`);
      if (!(name in defs)) continue;
      const kind = defs[name].type;
      // Set as a property: objects, arrays, anything without an attribute, and booleans an attribute cannot turn off.
      const rich = kind === Object || kind === Array || defs[name].attr === null || (kind === Boolean && defs[name].default === true);
      assert.equal(w.properties.includes(name), rich, `${part.tag}.${name}: ${rich ? 'must' : 'need not'} be set as a property`);
      if (kind === Boolean) assert.equal(type, 'boolean', `${part.tag}.${name}`);
      if (kind === Number) assert.doesNotMatch(type, /boolean/, `${part.tag}.${name}`);
    }
  }
});

test('every wrapper offers every event its element emits', () => {
  for (const part of allParts()) {
    const offered = new Set(Object.values(readWrapper(part.tag).events));
    assert.deepEqual(part.events.map((e) => e.name).filter((n) => !offered.has(n)), [], `${part.tag}: events missing from the wrapper`);
  }
});

test('no prop of a part collides with a name the React helper uses for itself', () => {
  const own = read('registry/react/ux-react.tsx').match(/export function VgHost\(\{\s*([\s\S]*?)\.\.\.props/)[1].replace(/\/\/.*$/gm, '');
  const names = own.split(',').map((s) => s.trim().split(':')[0]).filter((n) => n && n !== 'children' && n !== 'ref');
  assert.deepEqual(names, ['element']);
  for (const part of allParts()) for (const p of part.props) assert.ok(!names.includes(p.name), `${part.tag}.${p.name}`);
});

test('the generator reads shapes, choices and handler names', () => {
  assert.equal(shapeType("[{ id, label, status: 'todo'|'done', evidence?: { label, href } }]", 't'), 'Array<{ id: string; label: string; status: "todo" | "done"; evidence?: { label: string; href: string } }>');
  assert.equal(shapeType("{ author: 'you' | agent name, at }", 't'), '{ author: "you" | (string & {}); at: string | number }');
  assert.equal(shapeType('{ type?: text|number|date, sum?: true }', 't'), '{ type?: "text" | "number" | "date"; sum?: boolean }');
  assert.equal(shapeType('Free text', 't'), null);
  assert.throws(() => shapeType('{ zorglub }', 't'), /no type known for the field "zorglub"/);
  assert.deepEqual(choices('Where it sits: top (default) | bottom'), { values: ['top', 'bottom'], open: false });
  assert.deepEqual(choices('observe | ask, or your own sentence'), { values: ['observe', 'ask'], open: true });
  assert.equal(handlerName('vg-plan', 'vg-plan-decide'), 'onDecide');
  assert.equal(handlerName('vg-steps', 'vg-step-toggle'), 'onToggle');
  assert.equal(handlerName('vg-confirm', 'vg-confirm'), 'onConfirm');
});

test('every file path in registry.json exists', () => {
  for (const item of items) for (const f of item.files) assert.ok(existsSync(join(ROOT, f.path)), `${item.name}: missing ${f.path}`);
});

test('the same target never holds two different sources', () => {
  const seen = new Map();
  for (const item of items) {
    for (const f of item.files) {
      if (seen.has(f.target)) assert.equal(seen.get(f.target), f.path, `${f.target} is claimed by two sources`);
      seen.set(f.target, f.path);
    }
  }
});

test('registry/r holds exactly one JSON per item, and each matches its sources', () => {
  const onDisk = readdirSync(OUT).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
  assert.deepEqual(onDisk, items.map((i) => i.name).sort(), 'run `node registry/build.mjs`');
  for (const item of items) {
    const built = JSON.parse(readFileSync(join(OUT, item.name + '.json'), 'utf8'));
    assert.deepEqual(built, buildItem(item, DEFAULT_BASE), `${item.name}: registry/r is stale, run node registry/build.mjs`);
    assert.equal(built.$schema, 'https://ui.shadcn.com/schema/registry-item.json');
    for (const f of built.files) assert.equal(f.content, read(f.path), `${item.name}: ${f.path} differs from its source`);
    for (const d of built.registryDependencies) assert.match(d, /^https?:\/\/.+\/agent-ux-[a-z0-9-]+\.json$/);
  }
});

test('every wrapper renders a tag the kit defines', () => {
  const tags = kitTags();
  for (const item of wrapperItems) {
    const wrapper = item.files.find((f) => /^registry\/react\/[^/]+\.tsx$/.test(f.path)).path;
    const src = read(wrapper);
    const tag = src.match(/\btag:\s*"([a-z0-9-]+)"/)?.[1];
    assert.ok(tag, `${wrapper}: no tag in its spec`);
    assert.ok(tags.has(tag), `${wrapper}: <${tag}> has no define('${tag}') in the kit`);
  }
});

test('every wrapper imports a module that its item ships and that defines its tag', () => {
  for (const item of wrapperItems) {
    const wrapper = item.files.find((f) => /^registry\/react\/[^/]+\.tsx$/.test(f.path));
    const src = read(wrapper.path);
    const tag = src.match(/\btag:\s*"([a-z0-9-]+)"/)[1];
    const mod = src.match(/import\("\.\/kit\/([^"]+)"\)/)?.[1];
    assert.ok(mod, `${wrapper.path}: no dynamic import of ./kit/…`);
    assert.ok(item.files.some((f) => f.target === `components/agent-ux/kit/${mod}`), `${item.name} does not ship ${mod}`);
    assert.match(read(mod), new RegExp(`define\\(\\s*'${tag}'`), `${mod} does not define ${tag}`);
    assert.equal(wrapper.target, `components/agent-ux/${wrapper.path.split('/').pop()}`);
  }
});

test('every event and property a wrapper names exists in its element', () => {
  for (const item of wrapperItems) {
    const wrapper = item.files.find((f) => /^registry\/react\/[^/]+\.tsx$/.test(f.path)).path;
    const src = read(wrapper);
    const mod = src.match(/import\("\.\/kit\/([^"]+)"\)/)[1];
    const kit = [...closure(mod)].map(read).join('\n');
    const events = [...(src.match(/events:\s*\{([^}]*)\}/)?.[1] || '').matchAll(/(\w+):\s*"([^"]+)"/g)];
    for (const [, prop, type] of events) {
      assert.match(type, /^vg-/, `${wrapper}: ${prop} -> ${type}`);
      assert.ok(kit.includes(`'${type}'`), `${wrapper}: ${mod} never emits ${type}`);
    }
    // Props are checked against the running element above.
    const members = Object.keys(readWrapper(src.match(/tag: "([^"]+)"/)[1]).types);
    const forced = [...(src.match(/properties:\s*\[([^\]]*)\]/)?.[1] || '').matchAll(/"(\w+)"/g)].map((m) => m[1]);
    for (const name of forced) assert.ok(members.includes(name), `${wrapper}: property ${name} is not in the interface`);
  }
});

test('every item ships the whole import closure of its kit files', () => {
  const shipped = (item, seen = new Set()) => {
    if (seen.has(item.name)) return new Set();
    seen.add(item.name);
    const set = new Set(item.files.map((f) => f.path));
    for (const d of item.registryDependencies || []) for (const p of shipped(byName.get(d), seen)) set.add(p);
    return set;
  };
  for (const item of items) {
    const have = shipped(item);
    for (const f of item.files) {
      if (!/\.(js|tsx)$/.test(f.path)) continue;
      if (f.path.endsWith('.js')) for (const dep of closure(f.path)) assert.ok(have.has(dep), `${item.name}: ${f.path} needs ${dep}, which neither it nor its dependencies ship`);
      for (const dep of importsOf(f.path)) {
        // Wrappers import their kit module dynamically (checked above); static imports must be shipped.
        const resolved = /^registry\/react\//.test(f.path) ? dep.replace(/^registry\/react\/ux-react$/, 'registry/react/ux-react.tsx') : dep;
        const candidates = [resolved, resolved + '.tsx', resolved + '.ts'];
        assert.ok(candidates.some((c) => have.has(c)), `${item.name}: ${f.path} imports ${dep}, which neither it nor its dependencies ship`);
      }
    }
  }
});

test('the wrappers do not import the kit statically (a server render would crash on HTMLElement)', () => {
  for (const item of wrapperItems) {
    for (const f of item.files.filter((f) => f.path.startsWith('registry/react/'))) {
      assert.doesNotMatch(read(f.path), /^import\s+["']\.\/kit\//m, f.path);
    }
  }
});

test('wrappers declare "use client" and say where they were tested', () => {
  for (const f of readdirSync(join(ROOT, 'registry/react')).filter((f) => f.endsWith('.tsx'))) {
    const src = read('registry/react/' + f);
    assert.match(src, /^"use client";/, f);
    assert.match(src, /Tested with Next\.js 16 and React 19 only/, f);
  }
  assert.match(read('registry/README.md'), /\*\*Not tested\*\*/);
});

test('every wrapper is listed in the README table', () => {
  const readme = read('registry/README.md');
  for (const item of items) assert.ok(readme.includes('`' + item.name + '`'), `README is missing ${item.name}`);
});

test('every wrapper types its ref with the methods the element really has', async () => {
  const listed = [];
  for (const part of allParts()) {
    const comp = componentName(part.tag);
    const src = read(`registry/react/${part.tag.slice(3)}.tsx`);
    assert.ok(src.includes(elementSource(part)), `${comp}Element is missing or stale: a hand-written wrapper must carry what elementSource() gives`);
    assert.ok(src.includes(`export type ${comp}Props = VgHostProps<${comp}Own, ${comp}Element>;`), `${comp}: ref is not typed`);
    await import(`../${part.file}`);
    const proto = defined.get(part.tag).prototype;
    for (const m of part.methods) {
      listed.push(`${part.tag}.${m.name}`);
      assert.doesNotMatch(m.name, /^(_|on[A-Z]|render$|update$|connected$|disconnected$|changed$)/);
      assert.equal(typeof proto[m.name], 'function', `${part.tag}.${m.name}`);
    }
  }
  for (const known of ['vg-kinetic-scene.restart', 'vg-kinetic-voice.restart', 'vg-confirm.show', 'vg-confirm.close', 'vg-markdown.append', 'vg-waveform.attach', 'vg-form.validate', 'vg-waiting.play']) {
    assert.ok(listed.includes(known), known);
  }
});

test('publicMethods: documented methods only, and one it cannot type stops the build', () => {
  const body = `class X extends VgElement {
  /** Start again. */
  async restart() {
    return;
  }
  /** One line. */
  close() { this.open = false; }
  helper(a) { return a; }
  inReadme() { this.go(); }
  /** A click. */
  onClick(e) { return e; }
  /** Private. */
  _secret() {}
  /** The base class calls it. */
  render() { return html\`\`; }
}`;
  assert.deepEqual(publicMethods('vg-x', body, '<p>Call <code>inReadme()</code>.</p>').map((m) => m.name + m.signature), ['restart(): Promise<void>', 'close(): void', 'inReadme(): void']);
  assert.throws(() => publicMethods('vg-x', '\n  /** Sum. */\n  add(n) {\n    this.n += n;\n  }\n'), /METHODS/);
});
