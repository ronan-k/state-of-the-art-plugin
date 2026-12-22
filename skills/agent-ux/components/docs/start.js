// Start: a three-step path, then the longer topics as tabs (install, tokens, theming, brands, React, agents).
// Each tab is a deep link: #install … #agents opens it on load, on hashchange and from any in-page link.
import { mountShell, loadPart, liveFrame, codeBlock, commandLine, registryLine, registryNote, pageTheme, htmlSnippet, esc, $, $$ } from './lib.js';
import { bench } from './bench.js';

const index = await mountShell('start');
const total = Object.keys(index.parts).length;
const base = index.kit.registryBase;

/* Code samples are written in the page as plain text and dressed here. Long ones open on their first lines. */
const samples = {}; // by panel id, in page order: what the live results below are made of
for (const s of $$('script[data-code]')) {
  const lines = s.textContent.replace(/<\\\/script>/g, '</script>').replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  const code = lines.map((l) => l.slice(pad)).join('\n');
  (samples[s.closest('.s-panel').id] ||= []).push(code);
  s.replaceWith(codeBlock(code, 'Copy', { fold: Number(s.dataset.fold) || 6 }));
}

/* ---------- live results ---------- */

/* Each result is a frame whose document is the code printed on this page, so the two cannot drift apart. The only change is
   the folder: the samples say `components/`, here the kit is one level up. `send` stands in for the reader's server call. */
const KIT = `${index.kit.folder}/`;
const local = (code) => code.replaceAll(`"${KIT}`, '"../');
const LINKS = '<link rel="stylesheet" href="../tokens/tokens.css"><link rel="stylesheet" href="../motion/motion.css">';
const PART = '<script type="module" src="../agent/index.js"></script>';
const RECEIPT = (extra = '') => `<vg-receipt action="Refunded order #4821" target="Camille Durand" tier="costly"${extra}></vg-receipt>`;
const ASK = `${PART}<vg-approval id="a"></vg-approval><script type="module">
  document.getElementById('a').approval = { id: 'a1', title: 'Refund 84,00 € to Camille Durand', tier: 'costly', args: { order: '#4821' }, status: 'pending' };</script>`;
const LIVE = {
  install: { title: 'What that code makes', note: 'The two samples of step a, running. Press a button of the plan to see what your code receives.', body: () => `${local(samples.install[0])}\n<div style="height:16px"></div>\n${samples.install[1]}\n<output id="got">e.detail appears here</output>` },
  tokens: { title: 'That panel', body: () => `${LINKS}<style>${samples.tokens[0]}</style><div class="panel">Refund sent to Camille Durand <time>11:42</time></div>` },
  dark: { title: 'data-theme="dark"', theme: 'dark', body: () => LINKS + ASK },
  value: { title: 'Ink and radius changed', body: () => `${LINKS}<style>${samples.theming[1]}</style>${ASK}` },
  tide: { title: 'data-brand="tide"', theme: 'light', attrs: 'data-brand="tide"', body: () => `${LINKS}<style>${samples.theming[2]}</style>${ASK}` },
  react: { title: 'What RefundRun renders', note: 'The same two elements the wrappers put on the page, running here without React.', body: () => `${LINKS}${PART}${samples.install[1]}\n<div style="height:16px"></div>\n<vg-receipt id="r" action="Refunded order #4821" target="Camille Durand" tier="costly"></vg-receipt><script type="module">
    const r = document.getElementById('r'); r.at = String(Date.now()); r.undoUntil = String(Date.now() + 30 * 60_000);</script>\n<output id="got">e.detail appears here</output>` },
};
function buildLive(panel) {
  for (const fig of $$('[data-live]', document.getElementById(panel))) {
    const it = LIVE[fig.dataset.live];
    fig.innerHTML = `<figcaption><span class="l-label"><i class="dot" aria-hidden="true"></i>${esc(it.title)}</span></figcaption><div class="s-live-well"></div>${it.note ? `<p class="c-small">${esc(it.note)}</p>` : ''}`;
    const f = document.createElement('iframe');
    f.title = `${it.title}, live`;
    f.className = 'l-frame';
    const write = () => {
      const theme = it.theme || pageTheme();
      f.removeAttribute('data-ready');
      f.srcdoc = `<!doctype html><html lang="en" data-vg-locale="fr-FR" data-theme="${theme}" ${it.attrs || ''}><meta charset="utf-8"><style>
        body { margin: 0; padding: 18px; background: var(--vg-bg); color: var(--vg-fg); font-family: var(--vg-font-sans); overflow: hidden; }
        #got { display: block; margin-top: 14px; font: 12px/1.5 var(--vg-font-mono); color: var(--vg-fg-3); overflow-wrap: anywhere; }</style>
        <script>function send(d) { document.getElementById('got').textContent = 'e.detail = ' + JSON.stringify(d).slice(0, 160); }</script>
        <body>${it.body()}</body></html>`;
    };
    f.addEventListener('load', () => {
      const body = f.contentDocument.body;
      const size = () => { f.style.height = Math.ceil(body.getBoundingClientRect().height) + 'px'; };
      new f.contentWindow.ResizeObserver(size).observe(body);
      size();
      f.setAttribute('data-ready', '');
    });
    $('.s-live-well', fig).append(f);
    write();
    if (!it.theme) document.addEventListener('l-theme', write);
  }
}

/* ---------- tabs (WAI-ARIA tabs pattern, automatic activation) ---------- */
const tabs = $$('.s-tabs [role="tab"]');
const ids = tabs.map((t) => t.getAttribute('aria-controls'));
const strip = $('#s-topics');
const opened = new Set();
let ready = false; // the brands bench needs the part data, loaded below
const onOpen = { brands: () => ready && buildBrands(), ...Object.fromEntries(['install', 'tokens', 'theming', 'react'].map((id) => [id, () => buildLive(id)])) };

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
if (base && flagship) $('#s-npx').append(registryLine(index, flagship.registry));
for (const n of $$('[data-registry-note]')) { n.innerHTML = registryNote(index); if (!n.innerHTML) n.remove(); }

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
      // The code is two ways to dress a page, not one page: alone, the plan above runs in the brand picked.
      alone: (s, folder) => htmlSnippet(plan, ex, {}, { folder, wear: { brand: s.brand, theme: s.theme, defaultBrand: index.kit.defaultBrand } }),
      html: (s) => (s.brand
        ? `<html data-brand="${s.brand}"${s.theme === 'dark' ? ' data-theme="dark"' : ''}>\n\n<link rel="stylesheet" href="${KIT}tokens/tokens.css">\n<link rel="stylesheet" href="${KIT}themes/${s.brand}.css">\n<script type="module" src="${KIT}agent/plan.js"></script>\n\n<vg-plan id="plan"></vg-plan>\n\n<!-- or, from a script -->\n<script type="module">\n  import { setBrand } from './${KIT}themes/brand.js';\n  setBrand('${s.brand}');\n</script>`
        : `<html${s.theme === 'dark' ? ' data-theme="dark"' : ''}>\n\n<!-- ${esc(index.kit.name)} is the base: the tokens alone. -->\n<link rel="stylesheet" href="${KIT}tokens/tokens.css">\n<script type="module" src="${KIT}agent/plan.js"></script>\n\n<vg-plan id="plan"></vg-plan>`),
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
if (base) $('#s-react-lines').append(registryLine(index, ['agent-ux-kinetic-scene', 'agent-ux-agent-run-panel', 'agent-ux-client-refund-screen']));

/* ---------- agents ---------- */
$('#s-next-parts').textContent = `All ${total} parts`;
$('#s-llms-copy').append(commandLine('Read docs/llms.txt, then docs/data/parts/<tag>.json for each part you use.'));
$('#s-llms-copy .p').textContent = '›';
try {
  const res = await fetch(new URL('llms.txt', import.meta.url));
  if (!res.ok) throw new Error(res.status);
  $('#s-llms').textContent = await res.text();
} catch { $('#s-llms').textContent = 'Run: node docs/llms.mjs'; }
