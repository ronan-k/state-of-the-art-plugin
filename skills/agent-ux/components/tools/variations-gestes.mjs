#!/usr/bin/env node
// Puts a finger on every variation of variations/ that follows one, and drags. With a mouse, then with a real touch (Chrome decides whether the page scrolls instead).
//
//   node tools/variations-gestes.mjs [--only section/element,…] [--jobs 3]
//
// What it reports, by variation
//   muet      nothing moved in any of the four directions while the finger moved
//   colle     after the finger is lifted, the part still follows the pointer
//   vole      on a touch screen the page takes the gesture away (pointercancel): touch-action is missing on what is dragged
//   erreur    the page threw
// The options of a menu light up under the pointer and are not dragged either. A part that answers a pointer that is not pressed (hover) is not a drag: it is left out.
// Exit code 1 when something is reported. Needs the server on 4173 and Google Chrome (or CHROME=/path).
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const only = flag('only')?.split(',');
const DATA = new URL('../variations/data/', import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (x) => JSON.stringify(x, (k, y) => (typeof y === 'function' ? String(y) : y));

// Where the finger goes when the middle of the part is not its grip: a selector, a place in it (0 to 1), a button to press first, a time to wait.
const PRISE = {
  'assistant/panneau plateau': { ouvre: '[aria-expanded="false"]', apres: 500 },
  'boutons/ordre poignee': { sur: '.g' },
  'couches/panneau aimante': { apres: 700 },
  'maison/photo seuil': { sur: '.x i', apres: 600 },
  'maison/saisonnalite roue': { x: 0.85 },
  'textes/pastille jette': { sur: 'li', x: 0.3 },
};

const todo = [];
for (const f of readdirSync(DATA)) {
  const { default: d } = await import(new URL(f, DATA));
  for (const it of d.items || []) {
    const key = `${f.replace('.js', '')}/${it.id}`;
    if (only ? only.includes(key) : /pointermove/.test(text(it))) todo.push({ key, ids: it.variants.map((v) => v.id) });
  }
}

// In the page: who listens to pointermove, what changed, and whether the browser took the pointer away.
const SPY = `(() => {
  window.__suit = new Set(); window.__annule = 0; window.__err = [];
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (t, ...a) { if (t === 'pointermove' && (this instanceof Element || this instanceof ShadowRoot)) __suit.add(this); return add.call(this, t, ...a); };
  add.call(window, 'pointercancel', () => { __annule++; }, true);
  add.call(window, 'error', (e) => __err.push(e.message));
  // The state of a variation, without what the browser itself animates: attributes, inline styles, values and words.
  window.__etat = (r) => [...r.querySelectorAll('*')].map((e) => e.localName + [...e.attributes].map((a) => a.name + '=' + a.value).join() + (e.value ?? '') + (e.scrollTop || '')).join('|') + r.textContent + (r.host?.getAttribute('style') || '');
  window.__cibles = () => [...document.querySelectorAll('.carte .scene')].flatMap((s, i) => { const r = s.firstElementChild?.shadowRoot; return r ? [...__suit].filter((e) => e.isConnected && (e.getRootNode() === r || e === r.host || e === r)).map((e, k) => ({ i, k, menu: !!e.closest?.('[role=option], [role=listbox]') })).filter((c) => !c.menu) : []; });
  window.__el = (i, k) => { const r = document.querySelectorAll('.carte .scene')[i].firstElementChild.shadowRoot; return [r, [...__suit].filter((e) => e.isConnected && (e.getRootNode() === r || e === r.host || e === r))[k]]; };
})()`;

async function work(list, found) {
  const profile = mkdtempSync(join(tmpdir(), 'gestes-'));
  const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-extensions', '--disable-component-update', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { env: { ...process.env, TMPDIR: profile }, stdio: ['ignore', 'ignore', 'pipe'] });
  process.on('exit', () => chrome.kill());
  for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => process.exit(130));
  try {
    const wsUrl = await new Promise((ok) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/listening on (ws:\S+)/); if (m) ok(m[1]); }); });
    const tab = (await (await fetch(`http://127.0.0.1:${new URL(wsUrl).port}/json`)).json()).find((t) => t.type === 'page');
    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r));
    let seq = 0;
    const wait = new Map();
    ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result || m.error); wait.delete(m.id); });
    // An answer that never comes (a native menu open, for example) must not hold the whole pass.
    const send = (method, params = {}) => new Promise((r, no) => { const n = ++seq; const late = setTimeout(() => { wait.delete(n); no(new Error(`${method}: no answer`)); }, 15000); wait.set(n, (x) => { clearTimeout(late); r(x); }); ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval'); return r.result?.value; };
    await send('Page.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: SPY });
    await send('Emulation.setDeviceMetricsOverride', { width: 1360, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    const mouse = (type, x, y, buttons = 0) => send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
    const touch = (type, x, y) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const DIRS = [[-1, 0], [1, 0], [0, 1], [0, -1]];

    for (const { key, ids } of list) {
      const open = async () => {
        await send('Page.navigate', { url: 'about:blank' });
        await send('Page.navigate', { url: `http://127.0.0.1:4173/variations/index.html#${key}` });
        for (let n = 0; n < 60 && !(await run('document.querySelectorAll(".carte").length')); n++) await sleep(50);
        // A card starts when it is seen.
        await run(`(async () => { for (const c of document.querySelectorAll('.carte')) { c.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 70)); } })()`);
        await sleep(300);
      };
      await open();
      const cibles = await run('__cibles()');
      const say = (i, k, what) => found.push(`${key} ${ids[i]}${k ? ` (${k + 1})` : ''}: ${what}`);
      // Where the finger goes down: on the part, brought to the middle of the screen, after a replay so that it starts fresh.
      const place = (i, k) => run(`(async () => { const c = document.querySelectorAll('.carte')[${i}]; [...c.querySelectorAll('.pied button')].find((b) => b.textContent === 'Rejouer')?.click(); await new Promise((r) => setTimeout(r, 160)); const g = ${JSON.stringify(PRISE[`${key} ${ids[i]}`] || {})}; const [r, q] = __el(${i}, ${k}); if (!q) return null; if (g.ouvre) r.querySelector(g.ouvre)?.click(); if (g.apres) await new Promise((r) => setTimeout(r, g.apres)); const e = (g.sur && r.querySelector(g.sur)) || q.host || q; e.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const b = e.getBoundingClientRect(); if (!b.width) return null; return { x: b.x + b.width * (g.x ?? 0.5), y: b.y + Math.min(b.height / 2, 200), ta: getComputedStyle(e).touchAction }; })()`);
      const etat = (i) => run(`__etat(document.querySelectorAll('.carte .scene')[${i}].firstElementChild.shadowRoot)`);
      // At rest: the same state three times in a row, 0.9 s at most.
      const repos = async (i) => { let a = await etat(i), same = 0; for (let n = 0; n < 18 && same < 3; n++) { await sleep(50); const b = await etat(i); same = a === b ? same + 1 : 0; a = b; } return a; };
      for (const { i, k } of cibles) {
        try {
          let p = await place(i, k);
          if (!p) continue;
          await mouse('mouseMoved', p.x - 20, p.y); await sleep(40);
          const a = await etat(i);
          await mouse('mouseMoved', p.x + 14, p.y); await sleep(60);
          if ((await etat(i)) !== a) continue; // hover
          const live = [];
          for (const [dx, dy] of DIRS) {
            p = await place(i, k);
            if (!p) continue;
            await mouse('mouseMoved', p.x, p.y);
            await mouse('mousePressed', p.x, p.y, 1); await sleep(20);
            const before = await etat(i);
            // It follows when it has moved half way, and moved again at the end: a value written once is not a movement.
            for (let n = 1; n <= 3; n++) await mouse('mouseMoved', p.x + dx * n * 13, p.y + dy * n * 13, 1);
            await sleep(20);
            const half = await etat(i);
            for (let n = 4; n <= 6; n++) await mouse('mouseMoved', p.x + dx * n * 13, p.y + dy * n * 13, 1);
            await sleep(20);
            const moved = half !== before && (await etat(i)) !== half;
            await mouse('mouseReleased', p.x + dx * 78, p.y + dy * 78);
            if (!moved) continue;
            live.push([dx, dy]);
            const rest = await repos(i);
            await mouse('mouseMoved', p.x + dx * 40, p.y + dy * 40); await sleep(30);
            await mouse('mouseMoved', p.x + dx * 10, p.y + dy * 10); await sleep(60);
            // Something else may have ended meanwhile (a part thrown away is removed): what is stuck follows every move.
            const one = await etat(i);
            await mouse('mouseMoved', p.x + dx * 30, p.y + dy * 30); await sleep(60);
            if (one !== rest && (await etat(i)) !== one) say(i, k, `colle après ${dx ? 'horizontal' : 'vertical'}`);
          }
          if (!live.length) { say(i, k, 'muet'); continue; }
          for (const [dx, dy] of live) {
            p = await place(i, k);
            if (!p) continue;
            await run('__annule = 0');
            await touch('touchStart', p.x, p.y);
            for (let n = 1; n <= 8; n++) { await touch('touchMove', p.x + dx * n * 10, p.y + dy * n * 10); await sleep(6); }
            const lost = await run('__annule');
            await touch('touchEnd');
            if (lost) say(i, k, `vole vers ${dx ? (dx > 0 ? 'la droite' : 'la gauche') : dy > 0 ? 'le bas' : 'le haut'} (touch-action: ${p.ta})`);
          }
        } catch (e) { say(i, k, `erreur ${String(e.message).split('\n')[0]}`); await open(); }
      }
      for (const m of await run('[...new Set(__err)]')) found.push(`${key}: erreur ${m}`);
      found.count += cibles.length;
      if (args.includes('--dit')) console.error(`${key}: ${cibles.length} parts, ${Math.round((Date.now() - t0) / 1000)} s`);
    }
    ws.close();
  } finally {
    const gone = new Promise((r) => (chrome.exitCode !== null ? r() : chrome.once('exit', r)));
    chrome.kill();
    await gone;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

const t0 = Date.now();
const found = Object.assign([], { count: 0 });
const jobs = Math.min(+flag('jobs', 3), todo.length);
await Promise.all(Array.from({ length: jobs }, (_, j) => work(todo.filter((_, n) => n % jobs === j), found)));
for (const f of found.sort()) console.log(f);
console.log(`${todo.length} elements, ${found.count} parts that listen, ${found.length} findings, ${Math.round((Date.now() - t0) / 1000)} s`);
process.exitCode = found.length ? 1 : 0;
process.exit();
