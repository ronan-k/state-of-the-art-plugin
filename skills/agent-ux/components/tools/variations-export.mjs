#!/usr/bin/env node
// Is the exported code the thing the owner chose? Draws every variation of variations/ twice, in its preview (a shadow root) and as
// exported (on a plain page), and compares every element: place, size, colours, type. Then does it again on a page whose own
// stylesheet touches bare tags, as any lived-in app does. Last, starts each script and says which ones throw, scroll the page or take the focus.
//
//   node tools/variations-export.mjs [--only boutons/] [--jobs 4] [--wait 40]
//
// --wait: how long each script runs before it is looked at. 600 also catches what opens by itself after a moment (a minute with --jobs 8).
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scoped, COMMON } from '../variations/export.js';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const dir = new URL('../variations/data/', import.meta.url);
const BASE = readFileSync(new URL('../variations/chooser.js', import.meta.url), 'utf8').match(/const BASE = '(.*)';/)[1];
const all = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const { default: s } = await import(new URL(f, dir));
  for (const it of s.items) for (const v of it.variants) {
    const key = `${s.id}/${it.id}`;
    if (!`${key}/`.startsWith(flag('only', ''))) continue;
    const x = scoped(key, v);
    all.push({ id: `${key}/${v.id}`, html: v.html, css: v.css, xhtml: x.html, xcss: x.css, js: x.plain, fn: x.fn, name: x.name });
  }
}
const HOSTILE = `button { background: gold; border: 3px solid red; padding: 9px 22px; border-radius: 20px; text-transform: uppercase; font: 700 11px serif; box-shadow: 0 2px 4px #000; }
button:not(.zz) { background: orange; } button:hover { background: orange; } input, select, textarea { border: 4px dotted blue; padding: 13px; width: 100%; background: pink; font: 12px serif; }
h1, h2, h3 { font: italic 40px serif; margin: 30px 0; color: purple; } p { margin: 20px 0; line-height: 2; } label { display: block; margin-bottom: 9px; color: gray; font-size: 11px; }
ul, ol { padding-left: 40px; list-style: square; } li { margin: 7px 0; } header { background: navy; padding: 20px; } small { color: red; } b { color: teal; }`;
const ROLES = ':root { --accent: #1f6f5c; --accent-ink: #fff; --ink: #1b1d1c; --muted: #5d6462; --line: #c9cecb; --surface: #fff; --sunken: #f1f3f2; --alert: #b3261e; --alert-ink: #fff; --ok: #1c7a3e; --warn: #8a5a00; --r: 6px; --ease: cubic-bezier(.23, 1, .32, 1); }';

// Runs in the page.
async function check(list, { base, common, hostile, wait }) {
  const out = [];
  const still = '*, ::before, ::after { animation: none !important; transition: none !important; }';
  const css = (t) => Object.assign(document.createElement('style'), { textContent: t });
  const app = css('');
  const mine = css('');
  document.head.append(app, css(common), css('[class^="v-"] { display: grid; justify-items: center; font-size: 16px; }'), mine);
  const a = document.getElementById('a').attachShadow({ mode: 'open' });
  const b = document.getElementById('b');
  const PROPS = ['color', 'backgroundColor', 'fontSize', 'fontWeight', 'fontStyle', 'textTransform', 'borderTopWidth', 'borderTopColor', 'borderTopLeftRadius', 'paddingLeft', 'paddingTop', 'marginTop', 'display', 'opacity', 'visibility', 'boxShadow', 'listStyleType'];
  const look = (host, from) => {
    const o = host.getBoundingClientRect();
    return [...from.querySelectorAll('*')].filter((n) => n.localName !== 'style').map((n) => { const r = n.getBoundingClientRect(); const s = getComputedStyle(n); return { n: `${n.localName}.${n.getAttribute('class') || ''}`, box: r.width || r.height ? [r.left - o.left, r.top - o.top, r.width, r.height].map((x) => Math.round(x)) : [0, 0, 0, 0], s: PROPS.map((p) => s[p]) }; });
  };
  const differ = (p, q) => {
    if (p.length !== q.length) return `${p.length} elements in the preview, ${q.length} exported`;
    for (let i = 0; i < p.length; i++) {
      const k = p[i].s.findIndex((x, j) => x !== q[i].s[j]);
      if (k >= 0) return `${p[i].n} ${PROPS[k]}: ${p[i].s[k]} became ${q[i].s[k]}`;
      if (p[i].box.some((x, j) => Math.abs(x - q[i].box[j]) > 1)) return `${p[i].n} box: ${p[i].box} became ${q[i].box}`;
    }
    return '';
  };
  for (const v of list) {
    a.innerHTML = `<style>${base}${still}</style><style>${v.css}</style><div class="scene-in">${v.html}</div>`;
    b.innerHTML = v.xhtml;
    mine.textContent = `${v.xcss}\n${still}`;
    app.textContent = '';
    const want = look(a.host, a.querySelector('.scene-in'));
    const plain = differ(want, look(b, b.firstElementChild));
    if (plain) out.push([v.id, 'export', plain]);
    app.textContent = hostile;
    const rough = differ(want, look(b, b.firstElementChild));
    if (rough && rough !== plain) out.push([v.id, 'in an app', rough]);
  }
  // Now for real: motion on, one at a time, far down the page.
  app.textContent = '';
  a.innerHTML = '';
  document.getElementById('b').style.marginTop = '3000px';
  let now = '';
  addEventListener('error', (e) => { if (!/ResizeObserver/.test(e.message)) out.push([now, 'script', e.message]); });
  for (const v of list.filter((x) => x.js)) {
    now = v.id;
    scrollTo(0, 0);
    document.activeElement?.blur();
    b.innerHTML = v.xhtml;
    mine.textContent = v.xcss;
    let stop;
    try { stop = new Function('x', `${v.js.replace(/\ndocument\.querySelectorAll\([^\n]*$/, '')}\nreturn ${v.fn}(x);`)(b.firstElementChild); } catch (e) { out.push([v.id, 'script', e.message]); }
    await new Promise((r) => setTimeout(r, wait));
    if (scrollY > 5) out.push([v.id, 'start', 'scrolls the page']);
    if (document.activeElement !== document.body) out.push([v.id, 'start', `takes the focus: ${document.activeElement.localName}`]);
    if (typeof stop === 'function') try { stop(); } catch (e) { out.push([v.id, 'cleanup', e.message]); }
  }
  return out;
}

async function job(list) {
  const tmp = mkdtempSync(join(tmpdir(), 'cap-'));
  const page = join(tmp, 'page.html');
  writeFileSync(page, `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><style>${ROLES} body { margin: 0; font: 16px/1.45 system-ui, sans-serif; color: var(--ink); } #a, #b { width: 340px; }</style><body><div id="a"></div><div id="b"></div></body></html>`);
  const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-extensions', '--disable-component-update', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${join(tmp, 'profile')}`, `file://${page}`], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: tmp } }); // Chrome's own temp files go when the profile goes
  process.on('exit', () => chrome.kill());
  try {
    const wsUrl = await new Promise((ok) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/listening on (ws:\S+)/); if (m) ok(m[1]); }); });
    let tab;
    while (!(tab = (await (await fetch(`http://127.0.0.1:${new URL(wsUrl).port}/json`)).json()).find((t) => t.url.startsWith('file:')))) await new Promise((r) => setTimeout(r, 50));
    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r));
    const run = (expression) => new Promise((ok) => {
      ws.addEventListener('message', (e) => ok(JSON.parse(e.data).result), { once: true });
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    while (!(await run("document.readyState === 'complete' && !!document.getElementById('b')")).result.value) await new Promise((r) => setTimeout(r, 50));
    const r = await run(`(${check})(${JSON.stringify(list)}, ${JSON.stringify({ base: BASE, common: COMMON, hostile: HOSTILE, wait: +flag('wait', 40) })})`);
    ws.close();
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  } finally {
    const gone = new Promise((r) => (chrome.exitCode !== null ? r() : chrome.once('exit', r)));
    chrome.kill();
    await gone;
    rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}
const jobs = Math.min(+flag('jobs', 4), all.length);
const found = (await Promise.all(Array.from({ length: jobs }, (_, i) => job(all.filter((_, k) => k % jobs === i))))).flat();
for (const [id, kind, what] of found.sort()) console.log(`${id} | ${kind} | ${what}`);
const by = {};
for (const [, kind] of found) by[kind] = (by[kind] || 0) + 1;
console.log(`${all.length} variations, ${found.length} findings`, by);
process.exit(found.length ? 1 : 0);
