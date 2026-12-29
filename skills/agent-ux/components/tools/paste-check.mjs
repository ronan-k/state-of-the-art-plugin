#!/usr/bin/env node
// Is what the library site copies what it shows? For every part, take the text its Copy HTML button gives, put it in a page of an
// imaginary project (the kit's folder beside an index.html, nothing else), load that page and the site's own preview of the same
// example in headless Chrome, and compare: no console error, every part defined, same boxes, same words, same brand tokens, same page
// colour. The page is the one "Open alone" opens on the part pages, Blocks, Motion and Start.
//
//   node tools/paste-check.mjs                 every part × its default example, light, the kit's own brand;
//                                              every block and every mood of the Motion page; then the flagships × every example × two brands and dark
//   node tools/paste-check.mjs --quick         the default examples only
//   node tools/paste-check.mjs --only vg-plan,vg-toaster [--verbose] [--keep]
//   node tools/paste-check.mjs --react out/    also write each example's React file, as the React tab prints it, into a folder
//
// Needs the repository served on http://127.0.0.1:4173 (python3 tools/serve.py 4173 .) and docs/data (node docs/build.mjs).
// Pages are written to docs/.paste/ (ignored by git) and removed at the end. Exit code 1 when a case that is not in EXCEPTIONS differs.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockSnippet, htmlSnippet, moodScript, standalonePage } from '../docs/code.js';
import { MOODS } from '../kinetic/moods.js';

/** Cases that may differ, and why. Key: "<tag or block>#<example>", or "<tag>" for all of its examples. */
export const EXCEPTIONS = {
  'vg-act-layer': 'the layer lies over the whole page, outside the brand, and is there only while something flies: each drawing carries the brand itself',
  'vg-recognised-chips#overview': 'the site presses the button for the visitor; pasted, the page waits for a press',
  'vg-touched#overview': 'the site presses the button for the visitor; pasted, the page waits for a press',
  'vg-act-layer#overview': 'the site presses the button for the visitor; pasted, the page waits for a press and has no layer yet',
};

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE || 'http://127.0.0.1:4173';
const args = process.argv.slice(2);
const on = (name) => args.includes(`--${name}`);
const value = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? '' : args[i + 1]; };
const only = value('only') ? value('only').split(',') : null;
const reactOut = value('react');
const TOLERANCE = 2; // px, on each side of a box
const PATIENCE = 9000; // how long two pages may take to agree: some examples stream, count or arrive in steps
const LANES = 4;
const BRANDS = ['bonk', 'orvelle'];

const json = (p) => JSON.parse(readFileSync(join(ROOT, 'docs/data', p), 'utf8'));
const index = json('index.json');
const { folder, defaultBrand } = index.kit;

/* ---------- the cases ---------- */

// The bench draws the phone at 83 %, where lines of text round to other pixels: fit=card lets it stand at full size in a tall window.
const PHONE = { scope: 'phone', fit: 'card' };
const cases = [];
const cardOf = (part) => part.examples.find((e) => e.card) || part.examples[0];
function add(part, ex, brand = '', theme = 'light', extra = '') {
  const wear = { brand, theme, defaultBrand };
  const phone = ex.stage === 'phone';
  cases.push({
    name: `${extra ? 'motion ' : ''}${part.tag}#${ex.id}${brand ? ` ${brand}` : ''}${theme === 'dark' ? ' dark' : ''}`, key: part.tag, ex: ex.id, tag: part.tag, theme, brand, phone,
    preview: `docs/frame.html?${new URLSearchParams({ c: part.tag, ex: ex.id, theme, ...(brand ? { brand } : {}), ...(phone ? PHONE : {}) })}`,
    html: standalonePage(htmlSnippet(part, ex, {}, { folder, wear }) + extra, { title: `${part.name}: ${ex.title}`, flush: ex.stage === 'flush', wear }),
    // On a phone the viewport is the screen: vg-phone's, less its status bar.
    size: phone && part.tag !== 'vg-phone' ? [390, 794] : [1000, 800],
  });
}
for (const tag of Object.keys(index.parts)) { const part = json(`parts/${tag}.json`); add(part, cardOf(part)); }
if (!on('quick')) {
  for (const { id } of index.blocks) {
    const block = json(`blocks/${id}.json`);
    const ex = block.examples[0];
    for (const [brand, theme] of [['', 'light'], [BRANDS[0], 'dark']]) {
      cases.push({
        name: `block ${id}${brand ? ` ${brand}` : ''}${theme === 'dark' ? ' dark' : ''}`, key: id, ex: ex.id, tag: block.parts.find((t) => t !== 'vg-app-bar') || block.parts[0], theme, brand, phone: ex.stage === 'phone',
        preview: `docs/frame.html?${new URLSearchParams({ block: id, ex: ex.id, theme, ...(brand ? { brand } : {}), ...(ex.stage === 'phone' ? PHONE : {}) })}`,
        html: standalonePage(blockSnippet(ex, { folder, brand, theme, defaultBrand }), { title: ex.title, flush: true, wear: ex.stage === 'phone' ? { brand, theme, defaultBrand } : null }),
        size: [1000, 800],
      });
    }
  }
  const scene = json('parts/vg-kinetic-scene.json');
  for (const ex of scene.examples.filter((e) => MOODS[e.id] || e.id === 'refund')) add(scene, ex, 'bonk', 'light', `\n\n${moodScript(folder)}`);
  for (const p of Object.values(index.parts).filter((x) => x.flagship)) {
    const part = json(`parts/${p.tag}.json`);
    for (const ex of part.examples) {
      if (ex !== cardOf(part)) add(part, ex);
      for (const brand of BRANDS) add(part, ex, brand);
      add(part, ex, '', 'dark');
      add(part, ex, BRANDS[0], 'dark');
    }
  }
}
const list = only ? cases.filter((c) => only.includes(c.key)) : cases;

/* ---------- the imaginary project ---------- */

const PROJECT = join(ROOT, 'docs/.paste');
rmSync(PROJECT, { recursive: true, force: true });
mkdirSync(PROJECT, { recursive: true });
symlinkSync(ROOT, join(PROJECT, folder), 'dir');
if (reactOut) mkdirSync(reactOut, { recursive: true });
// A server on this port may be showing another copy of the kit: every case would then differ, slowly.
writeFileSync(join(PROJECT, 'here.txt'), ROOT);
if (await fetch(`${BASE}/docs/.paste/here.txt`).then((r) => (r.ok ? r.text() : ''), () => '') !== ROOT) {
  rmSync(PROJECT, { recursive: true, force: true });
  console.error(`${BASE} does not serve ${ROOT}. Start one there (python3 tools/serve.py 4188 .) and run again with BASE=http://127.0.0.1:4188`);
  process.exit(2);
}

/* ---------- Chrome ---------- */

const profile = mkdtempSync(join(tmpdir(), 'paste-'));
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--disable-extensions', '--disable-component-update', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: profile } }); // Chrome's own temp files go when the profile goes
process.on('exit', () => chrome.kill());
function finish(code) {
  try { chrome.kill(); } catch {}
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
  if (!on('keep')) rmSync(PROJECT, { recursive: true, force: true });
  process.exit(code);
}
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => finish(130));

const wsUrl = await new Promise((ok) => {
  let buf = '';
  chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
});
const ws = new WebSocket(wsUrl);
await new Promise((ok) => ws.addEventListener('open', ok));
let seq = 0;
const pending = new Map();
const pages = new Map(); // sessionId -> page
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id) { pending.get(msg.id)?.(msg.result || { error: msg.error }); pending.delete(msg.id); return; }
  const page = pages.get(msg.sessionId);
  if (!page) return;
  const p = msg.params;
  if (msg.method === 'Runtime.consoleAPICalled' && p.type === 'error') page.problems.push(`console: ${p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200)}`);
  if (msg.method === 'Runtime.exceptionThrown') page.problems.push(`exception: ${(p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 200)}`);
  if (msg.method === 'Network.responseReceived' && p.response.status >= 400 && !/favicon/.test(p.response.url)) page.problems.push(`${p.response.status}: ${p.response.url}`);
});
const send = (method, params = {}, sessionId) => new Promise((ok) => { const id = ++seq; pending.set(id, ok); ws.send(JSON.stringify({ id, method, params, sessionId })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openPage() {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const page = { problems: [], do: (m, p) => send(m, p, sessionId) };
  page.eval = async (expression) => (await page.do('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;
  pages.set(sessionId, page);
  for (const d of ['Runtime', 'Network', 'Page']) await page.do(`${d}.enable`);
  await page.do('Emulation.setFocusEmulationEnabled', { enabled: true });
  // Without motion both pages come to rest, and at the same place.
  await page.do('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  return page;
}
async function go(page, url, [width, height]) {
  await page.do('Page.navigate', { url: 'about:blank' });
  page.problems = [];
  await page.do('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await page.do('Page.navigate', { url });
}

/* What is compared. Runs in the page. Sizes are layout sizes (offsetWidth), so the preview's scaled phone counts at full size. */
const LOOK = `(${function look(tag) {
  const shown = (n) => !n.closest('[data-nocode]');
  const words = (n) => {
    if (n.nodeType === 3) return n.data;
    if (n.nodeType !== 1 && n.nodeType !== 11) return '';
    if (/^(style|script|template)$/i.test(n.nodeName)) return '';
    return [...(n.shadowRoot ? n.shadowRoot.childNodes : []), ...n.childNodes].map(words).join(' ');
  };
  const TOKENS = ['--vg-bg', '--vg-ink', '--vg-fg', '--vg-radius', '--vg-font-sans', '--vg-font-display', '--vg-s-6'];
  const facts = (n) => {
    const cs = getComputedStyle(n);
    return {
      w: n.offsetWidth, h: n.offsetHeight,
      // Counting clocks and prices roll while we look: the shape of a number counts, not its digits.
      text: words(n).replace(/\s+/g, ' ').trim().replace(/\d+/g, '0'),
      look: [...TOKENS.map((t) => cs.getPropertyValue(t).trim()), cs.color, cs.fontFamily, cs.fontSize].join(' | '),
    };
  };
  const all = [...document.querySelectorAll(tag)].filter(shown);
  return {
    ready: document.readyState === 'complete',
    parts: all.map(facts),
    layout: [...document.querySelectorAll('[class*="ex-"]')].filter((n) => shown(n) && !n.closest('vg-toaster')).map((n) => ({ name: n.className, holds: Boolean(n.querySelector('[data-nocode]')), ...facts(n) })),
    missing: [...new Set([...document.querySelectorAll(':not(:defined)')].filter(shown).map((n) => n.localName))],
    page: getComputedStyle(document.querySelector('body > [aria-hidden="true"][style*="--vg-bg"]') || document.body).backgroundColor,
    failed: document.querySelector('.fr-error, .fr-failed')?.textContent || '',
  };
}})`;

function differences(shown, pasted, inDevice) {
  const out = [];
  if (!shown || !pasted) return ['a page did not answer'];
  if (shown.failed) out.push(`the preview itself failed: ${shown.failed}`);
  // Around a phone the preview draws its own table: only a part or a screen that fills the page shows the brand's page colour.
  if (!inDevice && shown.page !== pasted.page) out.push(`page colour: ${shown.page} shown, ${pasted.page} pasted`);
  if (pasted.missing.length) out.push(`not defined: ${pasted.missing.join(', ')}`);
  for (const [what, a, b] of [['part', shown.parts, pasted.parts], ['layout', shown.layout, pasted.layout]]) {
    if (a.length !== b.length) { out.push(`${what}: ${a.length} shown, ${b.length} pasted`); continue; }
    a.forEach((x, i) => {
      const y = b[i];
      const id = `${what} ${i + 1}${x.name ? ` (${x.name})` : ''}`;
      // A box that also holds the site's own controls (data-nocode) is taller or shorter without them, and says less: its width still counts.
      if (Math.abs(x.w - y.w) > TOLERANCE || (!x.holds && Math.abs(x.h - y.h) > TOLERANCE)) out.push(`${id}: ${x.w}×${x.h} shown, ${y.w}×${y.h} pasted`);
      if (!x.holds && x.text !== y.text) { let k = 0; while (x.text[k] === y.text[k]) k++; out.push(`${id}: words differ at “${x.text.slice(Math.max(0, k - 12), k + 28)}” / “${y.text.slice(Math.max(0, k - 12), k + 28)}”`); }
      if (x.look !== y.look) { const [p, q] = [x.look.split(' | '), y.look.split(' | ')]; const k = p.findIndex((v, j) => v !== q[j]); out.push(`${id}: look differs, ${p[k]} / ${q[k]}`); }
    });
  }
  return out;
}

/** The React tab's text for the example in the preview page, through the same functions as docs/c.js. */
const REACT = `(async (tag, exId, wear) => {
  const { readTree, reactFile } = await import('/docs/code.js');
  const get = async (t) => (await fetch('/docs/data/parts/' + t + '.json')).json();
  const known = (await (await fetch('/docs/data/index.json')).json()).parts;
  const root = document.querySelector('.fr-screen') || document.getElementById('stage');
  const tags = new Set([tag, ...[...root.querySelectorAll('*')].map((n) => n.localName).filter((t) => known[t])]);
  const data = Object.fromEntries(await Promise.all([...tags].map(async (t) => [t, await get(t)])));
  const partOf = (t) => data[t] || null;
  return reactFile(data[tag], data[tag].examples.find((e) => e.id === exId), readTree(root.childNodes, partOf), { partOf, wear, now: Date.now() });
})`;

/* ---------- run ---------- */

const results = [];
let next = 0;
async function lane() {
  const [a, b] = [await openPage(), await openPage()];
  while (next < list.length) {
    const c = list[next++];
    const file = `${c.name.replace(/[^\w-]+/g, '_')}.html`;
    writeFileSync(join(PROJECT, file), c.html);
    let diff = [];
    for (let attempt = 0; attempt < 2; attempt++) {
      await Promise.all([go(a, `${BASE}/${c.preview}`, [1000, c.phone ? 900 : 800]), go(b, `${BASE}/docs/.paste/${file}`, c.size)]);
      const until = Date.now() + PATIENCE;
      await sleep(700);
      for (;;) {
        const [shown, pasted] = await Promise.all([a, b].map((p) => p.eval(`${LOOK}(${JSON.stringify(c.tag)})`)));
        diff = differences(shown, pasted, c.phone || c.tag === 'vg-phone');
        // An empty preview equals an empty page: that proves nothing.
        if (!diff.length && !shown.parts.length) diff = [`no <${c.tag}> on either page`];
        if (!diff.length || Date.now() > until) break;
        await sleep(300);
      }
      diff.push(...b.problems);
      if (!diff.length) break;
    }
    if (reactOut && c.key === c.tag) writeFileSync(join(reactOut, `${file.replace(/\.html$/, '')}.tsx`), String(await a.eval(`${REACT}(${JSON.stringify(c.tag)}, ${JSON.stringify(c.ex)}, ${JSON.stringify({ brand: c.brand, theme: c.theme, defaultBrand })})`)));
    const why = diff.length ? EXCEPTIONS[`${c.key}#${c.ex}`] || EXCEPTIONS[c.key] || '' : '';
    results.push({ ...c, diff, why });
    if (on('verbose') || (diff.length && !why)) console.log(`${diff.length ? (why ? 'except' : 'DIFFER') : 'same  '} ${c.name}${diff.length ? `\n         ${[...new Set(diff)].slice(0, 6).join('\n         ')}` : ''}`);
  }
}
await Promise.all(Array.from({ length: Math.min(LANES, list.length) }, lane));

const same = results.filter((r) => !r.diff.length).length;
const excused = results.filter((r) => r.why);
const bad = results.filter((r) => r.diff.length && !r.why);
for (const r of excused) console.log(`except ${r.name}: ${r.why}`);
console.log(`paste-check: ${same}/${results.length} pasted pages match the preview, ${excused.length} explained, ${bad.length} differ`);
finish(bad.length ? 1 : 0);
