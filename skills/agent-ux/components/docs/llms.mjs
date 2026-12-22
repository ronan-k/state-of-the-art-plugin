// Writes docs/llms.txt, the index a coding agent reads first: every part with one line and where to look.
//   node docs/build.mjs && node docs/llms.mjs          (--check exits 1 if llms.txt is stale)
// Source: docs/data/index.json, so the list can never disagree with the site.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCS = dirname(fileURLToPath(import.meta.url));
const index = JSON.parse(readFileSync(join(DOCS, 'data/index.json'), 'utf8'));
const part = (tag) => JSON.parse(readFileSync(join(DOCS, 'data/parts', `${tag}.json`), 'utf8'));
const total = Object.keys(index.parts).length;
const one = (s) => String(s || '').replace(/\s+/g, ' ').trim().replace(/[.:]$/, '');

const out = [];
out.push(`# ${index.kit.name}`, '');
out.push(`> ${total} dependency-free Web Components (prefix \`vg-\`) for interfaces where an AI agent acts: a plan to approve, steps to watch, a stop that works, receipts with undo, and the customer's side on a phone. No build step, no package manager. React wrappers for ${Object.values(index.parts).filter((p) => p.registry).length} parts ship as a shadcn-format registry.`, '');
out.push('Paths are relative to the kit\'s root folder. Page URLs are relative to `docs/`; serve the root with `python3 tools/serve.py 4173 .` and open `http://127.0.0.1:4173/docs/<url>`.', '');
out.push('## How to use a part', '');
out.push('- Load `tokens/tokens.css` once (and `motion/motion.css` for parts that move), then the part\'s file as a module: `<script type="module" src="agent/plan.js"></script>`. A library\'s `index.js` registers all of its parts.');
out.push('- Strings, numbers and booleans are attributes in kebab-case. Objects and arrays are JavaScript properties (`el.plan = {...}`) or a JSON attribute.');
out.push('- Parts report through bubbling `vg-*` CustomEvents with a `detail`. A cancelable event announces a change the host may refuse with `preventDefault()`.');
out.push('- A part never enforces anything. `vg-approval`, `vg-permission-ask` and `vg-plan` report a decision; the server must refuse a costly action that has no valid approval for exactly those arguments.');
out.push('- Never set colours, font sizes or durations on a part: brands and light/dark are tokens (`--vg-*`). Page-wide brand: `data-brand="bonk"` on `<html>` plus `themes/bonk.css`. One element: `themes/scoped.css` plus `data-vg-brand="bonk"`.');
out.push('- Sort every tool by how hard it is to take back: `read` shows a step and its sources, `write` leaves a receipt with Undo, `costly` needs an approved plan before it runs.', '');
out.push('## Where the facts are', '');
out.push('- `docs/data/index.json`: every part, library and block, machine readable.');
out.push('- `docs/data/parts/<tag>.json`: props (name, attribute, type, default, doc), events, slots, the reference text, runnable examples with their HTML, the files to copy, the registry item. No React code: the React tab of `docs/c.html` writes it from the running example.');
out.push('- `docs/frame.html?c=<tag>&ex=<example id>&brand=<id>&theme=light|dark`: one example alone on a page, to look at or screenshot.');
out.push('- `CONVENTIONS.md`: rules every part follows, shared data shapes (plan, step, receipt, approval), the run event stream. `DESIGN.md`: the look and its reasons.');
out.push('- `registry/README.md`: React wrappers; install with `npx shadcn@latest add ' + (index.kit.registryBase || '<registry base>') + '/<item>.json` (the host is a placeholder until the registry is published).', '');
out.push('## Pages', '');
out.push('- [All parts](index.html): live gallery with search');
if (index.pages.includes('blocks')) out.push(`- [Blocks](blocks.html): ${index.blocks.length} whole screens built from parts, with code`);
if (index.pages.includes('choreography')) out.push('- [Motion](choreography.html): eight brand choreographies and four moods of the kinetic scene');
if (index.pages.includes('brand')) out.push('- [Brand builder](brand.html): make a brand of your own on real parts, check its contrast, copy the pack as CSS');
if (index.pages.includes('start')) out.push('- [Start](start.html): install, tokens, theming, brands, React, coding agents');
if (index.pages.includes('themes')) out.push(`- [The eight brands](themes.html): the ${index.kit.brands.length} brands that ship, on one live screen, each with its tokens, contrast and pack`);
if (index.pages.includes('changelog')) out.push('- [What changed](changelog.html): dated, newest first');
out.push('');
for (const lib of index.libs) {
  out.push(`## ${lib.name} (\`${lib.id}/\`, ${lib.parts.length} parts)`, '', lib.blurb, '');
  for (const tag of lib.parts) {
    const p = index.parts[tag];
    const full = part(tag);
    const bits = [`\`${full.file}\``];
    if (full.events.length) bits.push(`events ${full.events.map((e) => `\`${e.name}\``).join(' ')}`);
    if (p.registry) bits.push(`React \`${full.install?.component || p.registry}\` (item \`${p.registry}\`)`);
    out.push(`- [${tag}](c.html?c=${tag}): ${one(p.d) || p.name}. ${bits.join('; ')}`);
  }
  out.push('');
}
if (index.blocks.length) {
  out.push('## Blocks (whole screens)', '');
  for (const b of index.blocks) out.push(`- [${b.title}](blocks.html#${b.id}): ${one(b.note)}. Source \`docs/blocks/${b.id}.html\`; uses ${b.parts.join(', ') || 'no part directly'}`);
  out.push('');
}
out.push('## Brands', '', index.kit.brands.map((b) => `\`${b.id}\` (${b.name})`).join(', ') + `. Default: \`${index.kit.defaultBrand}\`.`, '');

const text = out.join('\n');
const file = join(DOCS, 'llms.txt');
if (process.argv.includes('--check')) {
  if (!existsSync(file) || readFileSync(file, 'utf8') !== text) { console.error('docs/llms.txt is stale. Run: node docs/llms.mjs'); process.exit(1); }
  console.log('docs/llms.txt is up to date');
} else {
  writeFileSync(file, text);
  console.log(`docs/llms.txt: ${total} parts, ${index.blocks.length} blocks, ${text.split('\n').length} lines`);
}
