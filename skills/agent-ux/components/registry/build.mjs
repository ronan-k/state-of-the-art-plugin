#!/usr/bin/env node
// Builds the registry, in two steps. Zero dependencies, no network.
//  1. registry/generate.mjs writes a typed React wrapper (registry/react/<part>.tsx) and a registry.json item for
//     every part of the kit that has no hand-written wrapper, and refreshes the table in registry/README.md.
//  2. registry/r/<item>.json: the form `npx shadcn add <url>` reads, with every file's content inlined.
// Run from anywhere:
//
//   node registry/build.mjs                 write all of it
//   node registry/build.mjs --check         exit 1 if anything is out of date (writes nothing)
//   REGISTRY_BASE=https://host/registry/r node registry/build.mjs
//
// registry.json names dependencies by item name ("agent-ux-core"). A bare name would resolve against shadcn's own
// registry, so the built files carry absolute URLs: BASE/<name>.json. BASE defaults to a placeholder until the
// registry is hosted.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, MARK } from './generate.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = join(ROOT, 'registry', 'r');
export const DEFAULT_BASE = 'https://agent-ux.example/registry/r';
const ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';

export function readRegistry() {
  return JSON.parse(readFileSync(join(ROOT, 'registry', 'registry.json'), 'utf8'));
}

/** The built form of one item: the registry.json entry with content inlined and dependencies as URLs. */
export function buildItem(item, base = DEFAULT_BASE) {
  const { name, type, title, description, dependencies = [], registryDependencies = [], files } = item;
  return {
    $schema: ITEM_SCHEMA,
    name,
    type,
    title,
    description,
    dependencies,
    registryDependencies: registryDependencies.map((d) => (/^(https?:|@)/.test(d) ? d : `${base}/${d}.json`)),
    files: files.map((f) => ({
      path: f.path,
      content: readFileSync(join(ROOT, f.path), 'utf8'),
      type: f.type,
      target: f.target,
    })),
  };
}

export function buildAll(base = DEFAULT_BASE, registry = readRegistry()) {
  return Object.fromEntries(registry.items.map((item) => [item.name, buildItem(item, base)]));
}

const START = '<!-- items:start, written by registry/build.mjs -->';
const END = '<!-- items:end -->';

/** README.md with its table of items rewritten from the registry and the wrappers' own event lists. */
export function readmeWithItems(readme, registry, sourceOf) {
  const rows = registry.items.map((item) => {
    const wrapper = item.files.find((f) => /^registry\/react\/[^/]+\.tsx$/.test(f.path) && f.type === 'registry:ui');
    const events = wrapper ? [...(sourceOf(wrapper.path).match(/^ {2}events: \{([^}]*)\}/m)?.[1] || '').matchAll(/(\w+):/g)].map((m) => `\`${m[1]}\``) : [];
    const cell = item.type === 'registry:block' && !/themes/.test(item.name) ? 'via props' : events.join(' ') || (wrapper ? 'none' : '');
    return `| \`${item.name}\` | ${item.description.replace(/\|/g, '\\|')} | ${cell} |`;
  });
  const from = readme.indexOf(START);
  const to = readme.indexOf(END);
  if (from < 0 || to < 0) throw new Error('registry/README.md has lost its items:start / items:end markers');
  return `${readme.slice(0, from)}${START}\n| Item | What it is | Events |\n|---|---|---|\n${rows.join('\n')}\n${readme.slice(to)}`;
}

const serialise = (built) => JSON.stringify(built, null, 2) + '\n';

/** The generated sources, by path from the repository root: wrappers, registry.json, README.md. */
export function sources() {
  const { registry, wrappers } = generate(readRegistry());
  const sourceOf = (path) => wrappers[path] ?? readFileSync(join(ROOT, path), 'utf8');
  return {
    ...wrappers,
    'registry/registry.json': serialise(registry),
    'registry/README.md': readmeWithItems(readFileSync(join(ROOT, 'registry/README.md'), 'utf8'), registry, sourceOf),
  };
}

const onDisk = (path) => (existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path), 'utf8') : null);

/** Generated wrappers on disk whose part no longer exists. */
const orphans = (made) => readdirSync(join(ROOT, 'registry/react')).filter((f) => f.endsWith('.tsx')).map((f) => `registry/react/${f}`)
  .filter((path) => !(path in made) && onDisk(path).includes(MARK));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = (process.env.REGISTRY_BASE || DEFAULT_BASE).replace(/\/$/, '');
  const made = sources();
  if (process.argv.includes('--check')) {
    const stale = Object.entries(made).filter(([path, text]) => onDisk(path) !== text).map(([path]) => path);
    const extra = orphans(made);
    const built = stale.length ? {} : buildAll(base);
    for (const [name, item] of Object.entries(built)) if (onDisk(`registry/r/${name}.json`) !== serialise(item)) stale.push(`registry/r/${name}.json`);
    if (!stale.length && existsSync(OUT)) extra.push(...readdirSync(OUT).filter((f) => f.endsWith('.json') && !(f.slice(0, -5) in built)));
    if (stale.length || extra.length) {
      console.error(`The registry is out of date: run node registry/build.mjs. Stale: ${stale.join(', ') || 'none'}. Orphaned: ${extra.join(', ') || 'none'}.`);
      process.exit(1);
    }
    console.log(`The registry is up to date (${Object.keys(built).length} items).`);
  } else {
    for (const path of orphans(made)) rmSync(join(ROOT, path));
    for (const [path, text] of Object.entries(made)) if (onDisk(path) !== text) writeFileSync(join(ROOT, path), text);
    const built = buildAll(base);
    mkdirSync(OUT, { recursive: true });
    for (const f of readdirSync(OUT)) if (f.endsWith('.json') && !(f.slice(0, -5) in built)) rmSync(join(OUT, f));
    for (const [name, item] of Object.entries(built)) if (onDisk(`registry/r/${name}.json`) !== serialise(item)) writeFileSync(join(OUT, name + '.json'), serialise(item));
    const count = Object.keys(made).filter((p) => p.endsWith('.tsx')).length;
    console.log(`Generated ${count} wrappers. ${Object.keys(built).length} items in registry/r/ (dependencies point at ${base}).`);
  }
}
