#!/usr/bin/env node
// Builds registry/r/<item>.json from registry/registry.json: the form `npx shadcn add <url>` reads, with every
// file's content inlined. Zero dependencies, no network. Run from anywhere:
//
//   node registry/build.mjs                 write registry/r/*.json
//   node registry/build.mjs --check         exit 1 if registry/r/ is out of date (writes nothing)
//   REGISTRY_BASE=https://host/registry/r node registry/build.mjs
//
// registry.json names dependencies by item name ("agent-ux-core"). A bare name would resolve against shadcn's own
// registry, so the built files carry absolute URLs: BASE/<name>.json. BASE defaults to a placeholder until the
// registry is hosted.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

export function buildAll(base = DEFAULT_BASE) {
  return Object.fromEntries(readRegistry().items.map((item) => [item.name, buildItem(item, base)]));
}

const serialise = (built) => JSON.stringify(built, null, 2) + '\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = (process.env.REGISTRY_BASE || DEFAULT_BASE).replace(/\/$/, '');
  const built = buildAll(base);
  if (process.argv.includes('--check')) {
    const stale = [];
    for (const [name, item] of Object.entries(built)) {
      const file = join(OUT, name + '.json');
      if (!existsSync(file) || readFileSync(file, 'utf8') !== serialise(item)) stale.push(name);
    }
    const extra = existsSync(OUT) ? readdirSync(OUT).filter((f) => f.endsWith('.json') && !(f.slice(0, -5) in built)) : [];
    if (stale.length || extra.length) {
      console.error(`registry/r is out of date. Stale: ${stale.join(', ') || 'none'}. Orphaned: ${extra.join(', ') || 'none'}.`);
      process.exit(1);
    }
    console.log(`registry/r is up to date (${Object.keys(built).length} items).`);
  } else {
    mkdirSync(OUT, { recursive: true });
    for (const f of readdirSync(OUT)) if (f.endsWith('.json')) rmSync(join(OUT, f));
    for (const [name, item] of Object.entries(built)) writeFileSync(join(OUT, name + '.json'), serialise(item));
    console.log(`Wrote ${Object.keys(built).length} items to registry/r/ (dependencies point at ${base}).`);
  }
}
