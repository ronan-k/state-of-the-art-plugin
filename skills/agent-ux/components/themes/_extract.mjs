// Node side of the brand checks: reads tokens/tokens.css and every themes/<id>.css from disk and
// returns their token maps in light and dark, so tests/themes.test.mjs can check every brand in
// both modes.   node themes/_extract.mjs   prints the contrast report.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseBlocks, parseBrand, colours } from './_parse.js';
import { checkBrand, describeFailures } from './contrast.js';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

/** Ids of the brand packs on disk (every themes/<id>.css). */
export function brandFiles() {
  return readdirSync(here).filter((f) => f.endsWith('.css') && !f.startsWith('_') && f !== 'board.css' && f !== 'scoped.css').map((f) => f.slice(0, -4)).sort();
}

/** Default tokens: { base, darkMedia, darkAttr, reduced } from tokens.css plus motion.css. */
export function defaults() {
  const t = parseBlocks(read('../tokens/tokens.css'));
  const m = parseBlocks(read('../motion/motion.css'));
  return {
    base: { ...t.base, ...m.base },
    darkMedia: t.darkMedia,
    darkAttr: t.darkAttr,
    reduced: { ...t.reduced, ...m.reduced },
  };
}

/** The default brand as { light, dark } token maps. */
export function extractDefault() {
  const d = defaults();
  return parseBrand('', '', d);
}

/** One brand pack: { id, css, light, dark, overrides, blocks }. */
export function extractBrand(id) {
  const css = read(`${id}.css`);
  return { id, css, ...parseBrand(css, id, defaults()) };
}

/** Every pack on disk. */
export function extractAll() {
  return brandFiles().map(extractBrand);
}

export { colours };

if (import.meta.url === `file://${process.argv[1]}`) {
  let bad = 0;
  const all = [{ id: 'base (default)', ...extractDefault() }, ...extractAll()];
  for (const b of all) {
    for (const mode of ['light', 'dark']) {
      const report = checkBrand(colours(b[mode]));
      const worst = report.results.filter((r) => r.kind === 'text').reduce((a, r) => Math.min(a, r.ratio), 99);
      console.log(`${report.ok ? 'pass' : 'FAIL'}  ${b.id.padEnd(16)} ${mode.padEnd(5)}  lowest text contrast ${worst.toFixed(2)}:1`);
      for (const line of describeFailures(report)) console.log(`      ${line}`);
      if (!report.ok && !b.id.startsWith('base')) bad++;
    }
  }
  process.exitCode = bad ? 1 : 0;
}
