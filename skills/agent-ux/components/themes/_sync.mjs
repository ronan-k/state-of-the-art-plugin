// Rewrites the generated tail of every brand pack so the parts that must agree cannot drift:
//   - the spring curves, sampled from the stiffness and damping in themes/brand.js with the
//     solver of motion/spring.js (as motion/_gen-tokens.mjs does for the defaults)
//   - the dark block under @media (prefers-color-scheme: dark), copied from the
//     :root[data-brand][data-theme="dark"] block you wrote by hand
//   - the reduced-motion block
//
//   node themes/_sync.mjs          rewrite themes/<id>.css in place
//   node themes/_sync.mjs --check  exit 1 if a file is out of date (the tests do the same)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { brands, DEFAULT_BRAND } from './brand.js';
import { rules } from './_parse.js';
import { MARK, tail } from './_write.js';

const here = dirname(fileURLToPath(import.meta.url));

/** The hand-written dark declarations of a pack, in source order. */
export function darkDeclarations(css, id) {
  const rule = rules(css).find((r) => !r.media && r.selector.replace(/\s+/g, '') === `:root[data-brand="${id}"][data-theme="dark"]`);
  if (!rule) throw new Error(`${id}.css: no :root[data-brand="${id}"][data-theme="dark"] block`);
  return [...rule.body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]);
}

/** A pack with its tail regenerated. */
export function synced(css, brand) {
  const head = css.split(MARK)[0].replace(/\s+$/, '') + '\n\n';
  return head + tail({ id: brand.id, springs: brand.motion.springs, dark: darkDeclarations(head, brand.id) });
}

export const packs = () => brands.filter((b) => b.id !== DEFAULT_BRAND);
export const packPath = (id) => join(here, `${id}.css`);

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const brand of packs()) {
    const path = packPath(brand.id);
    const css = readFileSync(path, 'utf8');
    const next = synced(css, brand);
    if (next === css) continue;
    stale++;
    if (check) console.log(`out of date: themes/${brand.id}.css`);
    else { writeFileSync(path, next); console.log(`wrote themes/${brand.id}.css`); }
  }
  if (check && stale) process.exitCode = 1;
}
