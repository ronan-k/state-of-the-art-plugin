// The shadcn-format registry (registry/): registry.json is well formed, every file exists, the generated
// registry/r/*.json is in sync with its sources, every React wrapper points at a real element, and every item
// ships the whole import closure of its Web Component files. Node only, no React, nothing rendered.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { ROOT, OUT, DEFAULT_BASE, buildItem } from '../registry/build.mjs';

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const registry = JSON.parse(read('registry/registry.json'));
const items = registry.items;
const byName = new Map(items.map((i) => [i.name, i]));

const ITEM_TYPES = new Set(['registry:ui', 'registry:block', 'registry:lib']);
const FILE_TYPES = new Set(['registry:ui', 'registry:lib', 'registry:file', 'registry:component']);

/** Every tag the kit registers: the define('vg-…') calls in the library folders. */
function kitTags() {
  const tags = new Set();
  const dirs = ['agent', 'chat', 'client', 'presence', 'states', 'motion', 'kinetic', 'genui', 'observe', 'canvas', 'themes'];
  for (const dir of dirs) {
    for (const f of readdirSync(join(ROOT, dir))) {
      if (!f.endsWith('.js')) continue;
      for (const m of read(`${dir}/${f}`).matchAll(/\bdefine\(\s*'([a-z][a-z0-9-]*)'/g)) tags.add(m[1]);
    }
  }
  return tags;
}

/** The relative imports of a JS or TS source, resolved from the repository root. */
const importsOf = (path) =>
  [...read(path).matchAll(/^\s*import\s+(?:[^'"]*?from\s+)?['"](\.[^'"]+)['"]/gm)].map((m) => normalize(join(dirname(path), m[1])));

const wrapperItems = items.filter((i) => i.files.some((f) => /^registry\/react\/[^/]+\.tsx$/.test(f.path) && f.type === 'registry:ui'));

test('registry.json parses and follows the shadcn registry schema keys', () => {
  assert.equal(registry.$schema, 'https://ui.shadcn.com/schema/registry.json');
  assert.equal(registry.name, 'agent-ux');
  assert.match(registry.homepage, /^https?:\/\//);
  assert.ok(Array.isArray(items) && items.length >= 20, 'expected the core, the themes and 15 to 25 wrappers');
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

test('the React wrappers number between 15 and 25', () => {
  assert.ok(wrapperItems.length >= 15 && wrapperItems.length <= 25, `found ${wrapperItems.length}`);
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
    const kit = read(mod);
    const events = [...(src.match(/events:\s*\{([^}]*)\}/)?.[1] || '').matchAll(/(\w+):\s*"([^"]+)"/g)];
    for (const [, prop, type] of events) {
      assert.match(type, /^vg-/, `${wrapper}: ${prop} -> ${type}`);
      assert.ok(kit.includes(`'${type}'`), `${wrapper}: ${mod} never emits ${type}`);
    }
    // Props: the interface members that are not event handlers must be declared in the element's static props.
    const own = src.match(/export interface \w+Own \{([\s\S]*?)\n\}/)[1];
    const members = [...own.matchAll(/^ {2}(\w+)\?:/gm)].map((m) => m[1]);
    const handlers = new Set(events.map((e) => e[1]));
    const propsBlock = kit.match(/static props = \{([\s\S]*?)\n {2}\};/)?.[1] || '';
    for (const name of members.filter((m) => !handlers.has(m))) {
      assert.match(propsBlock, new RegExp(`^ {4}${name}:`, 'm'), `${wrapper}: ${mod} has no prop ${name}`);
    }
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
  assert.match(read('registry/README.md'), /untested/i);
});

test('every wrapper is listed in the README table', () => {
  const readme = read('registry/README.md');
  for (const item of items) assert.ok(readme.includes('`' + item.name + '`'), `README is missing ${item.name}`);
});
