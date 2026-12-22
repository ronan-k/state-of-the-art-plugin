// Start: a three-step path, then the longer topics as tabs (install, tokens, theming, brands, React, agents).
// Each tab is a deep link: #install … #agents opens it on load, on hashchange and from any in-page link.
import { mountShell, loadPart, liveFrame, codeBlock, commandLine, esc, $, $$ } from './lib.js';
import { bench } from './bench.js';

const index = await mountShell('start');
const total = Object.keys(index.parts).length;
const base = index.kit.registryBase;

/* Code samples are written in the page as plain text and dressed here. Long ones open on their first lines. */
for (const s of $$('script[data-code]')) {
  const lines = s.textContent.replace(/<\\\/script>/g, '</script>').replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  s.replaceWith(codeBlock(lines.map((l) => l.slice(pad)).join('\n'), 'Copy', { fold: Number(s.dataset.fold) || 6 }));
}

/* ---------- tabs (WAI-ARIA tabs pattern, automatic activation) ---------- */
const tabs = $$('.s-tabs [role="tab"]');
const ids = tabs.map((t) => t.getAttribute('aria-controls'));
const strip = $('#s-topics');
const opened = new Set();
let ready = false; // the brands bench needs the part data, loaded below
const onOpen = { brands: () => ready && buildBrands() };

function select(id, { focus = false } = {}) {
  if (!ids.includes(id)) return false;
  tabs.forEach((t) => {
    const on = t.getAttribute('aria-controls') === id;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    if (on && focus) t.focus();
  });
  if (!opened.has(id)) { opened.add(id); onOpen[id]?.(); }
  return true;
}
// The strip lands right under the top bar (it is sticky there on wide screens); anything else keeps the page's scroll padding.
const reveal = (el) => {
  if (el !== strip) return el.scrollIntoView({ block: 'start' });
  const bar = $('.l-top')?.offsetHeight || 0;
  scrollTo({ top: strip.getBoundingClientRect().top + scrollY - bar - 8 });
};

tabs.forEach((t, i) => {
  t.addEventListener('click', () => { select(ids[i]); history.replaceState(null, '', '#' + ids[i]); });
  t.addEventListener('keydown', (e) => {
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const n = (k + tabs.length) % tabs.length;
    select(ids[n], { focus: true });
    history.replaceState(null, '', '#' + ids[n]);
  });
});

// In-page links to a topic open its tab instead of jumping to a hidden panel.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = a.hash.slice(1);
  if (!ids.includes(id)) return;
  e.preventDefault();
  select(id);
  history.pushState(null, '', '#' + id);
  reveal(a.dataset.step ? document.getElementById('s-' + a.dataset.step) : strip);
});
addEventListener('hashchange', () => { if (select(location.hash.slice(1))) reveal(strip); });
addEventListener('popstate', () => select(location.hash.slice(1) || ids[0]));

const first = location.hash.slice(1);
if (!select(ids.includes(first) ? first : ids[0])) select(ids[0]);
if (ids.includes(first)) requestAnimationFrame(() => reveal(strip));

/* ---------- install ---------- */
const plan = await loadPart('vg-plan');
if (plan) {
  const files = ['tokens/tokens.css', ...plan.files];
  $('#s-one-files').innerHTML = files.map((f) => `<code>${esc(f)}</code>`).join(', ').replace(/, ([^,]+)$/, ' and $1');
}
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

/* ---------- brands: built when the tab first opens, so the bench measures a visible panel ---------- */
$('#s-brand-names').innerHTML = index.kit.brands.map((b) => `<code>${esc(b.id)}</code>`).join(', ');
let brandsBuilt = false;
function buildBrands() {
  if (brandsBuilt) return;
  brandsBuilt = true;
  if (plan?.examples.length) {
    const ex = plan.examples.find((e) => e.card) || plan.examples[0];
    const host = $('#s-brand-bench');
    const b = bench(host, { index, split: true, widths: false, rm: false, label: 'A plan, in the chosen brand' });
    // Wide, the bench shows preview and code side by side and its own view group is reduced to one "HTML" button.
    // Put a Preview/HTML pair in its place (as on part pages): Preview gives the plan the whole width, HTML brings the code back.
    const view = document.createElement('div');
    view.className = 'c-seg s-view';
    view.setAttribute('role', 'group');
    view.setAttribute('aria-label', 'View');
    view.innerHTML = '<button type="button" data-split="0" aria-pressed="false">Preview</button><button type="button" data-split="1" aria-pressed="true">HTML</button>';
    $('.c-bar', host).prepend(view);
    view.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-split]');
      if (!btn) return;
      const code = btn.dataset.split === '1';
      host.toggleAttribute('data-nocode', !code);
      for (const x of $$('[data-split]', view)) x.setAttribute('aria-pressed', String((x.dataset.split === '1') === code));
    });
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
}
ready = true;
if (opened.has('brands')) buildBrands();

/* ---------- react ---------- */
$('#s-react-n').textContent = Object.values(index.parts).filter((p) => p.registry).length;
if (base) for (const item of ['agent-ux-kinetic-scene', 'agent-ux-agent-run-panel', 'agent-ux-client-refund-screen']) $('#s-react-lines').append(commandLine(`npx shadcn@latest add ${base}/${item}.json`));

/* ---------- agents ---------- */
$('#s-next-parts').textContent = `All ${total} parts`;
$('#s-llms-copy').append(commandLine('Read docs/llms.txt, then docs/data/parts/<tag>.json for each part you use.'));
$('#s-llms-copy .p').textContent = '›';
try {
  const res = await fetch(new URL('llms.txt', import.meta.url));
  if (!res.ok) throw new Error(res.status);
  $('#s-llms').textContent = await res.text();
} catch { $('#s-llms').textContent = 'Run: node docs/llms.mjs'; }
