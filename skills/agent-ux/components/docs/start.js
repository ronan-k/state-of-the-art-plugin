// Start: install, tokens, brands, React, and the index for coding agents.
import { mountShell, loadPart, liveFrame, codeBlock, commandLine, esc, $, $$ } from './lib.js';
import { bench } from './bench.js';

const index = await mountShell('start');
const total = Object.keys(index.parts).length;
const base = index.kit.registryBase;

/* Code samples are written in the page as plain text and dressed here. */
for (const s of $$('script[data-code]')) {
  const lines = s.textContent.replace(/<\\\/script>/g, '</script>').replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  // Long samples open on their first lines: the page is read first, the code taken second.
  s.replaceWith(codeBlock(lines.map((l) => l.slice(pad)).join('\n'), 'Copy', { fold: 6 }));
}

/* ---------- install ---------- */
const plan = await loadPart('vg-plan');
if (plan) $('#s-one-files').innerHTML = ['tokens/tokens.css', ...plan.files].map((f) => `<li>${esc(f)}</li>`).join('');
const flagship = Object.values(index.parts).find((p) => p.registry && p.flagship) || Object.values(index.parts).find((p) => p.registry);
if (base && flagship) $('#s-npx').append(commandLine(`npx shadcn@latest add ${base}/${flagship.registry}.json`));

/* ---------- tokens: live swatches ---------- */
const ROLES = [
  ['--vg-ink', 'The agent: its mark, the primary action, focus'],
  ['--vg-read', 'Risk tier: read only'],
  ['--vg-write', 'Risk tier: reversible, leaves a receipt'],
  ['--vg-costly', 'Risk tier: needs approval first'],
  ['--vg-ok', 'Outcome: it worked'],
  ['--vg-warn', 'Outcome: look at this'],
  ['--vg-fail', 'Outcome: it failed'],
  ['--vg-surface', 'Panels, on the page colour --vg-bg'],
  ['--vg-surface-2', 'Wells and pressed things'],
  ['--vg-line-strong', 'Rules that carry structure'],
  ['--vg-fg', 'Text, then --vg-fg-2 and --vg-fg-3'],
  ['--vg-ink-soft', 'Every chroma has a -soft background partner'],
];
$('#s-roles').innerHTML = ROLES.map(([t, d]) => `<li><i style="background: var(${t})"></i><code>${t}</code><span>${esc(d)}</span></li>`).join('');

/* ---------- brands ---------- */
$('#s-brand-names').innerHTML = index.kit.brands.map((b) => `<code>${esc(b.id)}</code>`).join(', ');
if (plan?.examples.length) {
  const ex = plan.examples.find((e) => e.card) || plan.examples[0];
  const b = bench($('#s-brand-bench'), { index, split: true, widths: false, rm: false, label: 'A plan, in the chosen brand' });
  b.show({
    id: 'vg-plan', block: false, ex: ex.id, stage: ex.stage, title: 'One attribute, the whole kit',
    note: 'Colour, type, corner, border and the way the buttons press all come from the pack. The part did not change.',
    html: (s) => (s.brand
      ? `<html data-brand="${s.brand}"${s.theme === 'dark' ? ' data-theme="dark"' : ''}>\n\n<link rel="stylesheet" href="tokens/tokens.css">\n<link rel="stylesheet" href="themes/${s.brand}.css">\n<script type="module" src="agent/plan.js"></script>\n\n<vg-plan id="plan"></vg-plan>\n\n<!-- or, from a script -->\n<script type="module">\n  import { setBrand } from './themes/brand.js';\n  setBrand('${s.brand}');\n</script>`
      : `<html${s.theme === 'dark' ? ' data-theme="dark"' : ''}>\n\n<!-- ${esc(index.kit.name)} is the base: the tokens alone. -->\n<link rel="stylesheet" href="tokens/tokens.css">\n<script type="module" src="agent/plan.js"></script>\n\n<vg-plan id="plan"></vg-plan>`),
  });
}
const pair = $('#s-pair');
for (const [id, brand, theme, label] of [['permission', 'bonk', 'light', 'data-vg-brand="bonk"'], ['not-sure', 'fern', 'dark', 'data-vg-brand="fern" data-vg-theme="dark"']]) {
  if (!index.blocks.some((x) => x.id === id)) continue;
  const fig = document.createElement('figure');
  fig.dataset.theme = theme;
  const f = liveFrame(id, { block: true, fit: 'card', brand, theme, scope: 'phone' }, { lazy: true, title: `${id}, in ${brand}` });
  const cap = document.createElement('figcaption');
  cap.textContent = label;
  fig.append(f.el, cap);
  pair.append(fig);
}
if (!pair.children.length) pair.remove();

/* ---------- react ---------- */
const wrapped = Object.values(index.parts).filter((p) => p.registry);
$('#s-react-n').textContent = wrapped.length;
if (base) for (const item of ['agent-ux-kinetic-scene', 'agent-ux-agent-run-panel', 'agent-ux-client-refund-screen']) $('#s-react-lines').append(commandLine(`npx shadcn@latest add ${base}/${item}.json`));

/* ---------- agents ---------- */
$('#s-next-parts').textContent = `All ${total} parts`;
try {
  const text = await (await fetch(new URL('llms.txt', import.meta.url))).text();
  $('#s-llms').textContent = text;
  $('#s-llms-copy').append(commandLine('Read docs/llms.txt, then docs/data/parts/<tag>.json for each part you use.'));
  $('#s-llms-copy .p').textContent = '›';
} catch { $('#s-llms').textContent = 'Run: node docs/llms.mjs'; }

/* ---------- rail: the current stop ---------- */
const links = $$('#s-toc a');
const secs = links.map((a) => document.getElementById(a.hash.slice(1)));
const mark = () => {
  let at = 0;
  secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) at = i; });
  links.forEach((a, i) => (i === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('#s-jump').value = links[at].hash.slice(1);
};
addEventListener('scroll', mark, { passive: true });
mark();
$('#s-jump').addEventListener('change', (e) => document.getElementById(e.target.value).scrollIntoView({ block: 'start' }));
