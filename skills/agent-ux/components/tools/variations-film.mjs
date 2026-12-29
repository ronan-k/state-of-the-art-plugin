#!/usr/bin/env node
// Films an element of variations/: one row per variation, one column per moment, so that movements can be compared on a still picture.
// Time is slowed down, for animations (the browser's own playback rate) and for scripts (timers, frames, clocks), which leaves room to take each picture.
//
//   node tools/variations-film.mjs <key> <out.png> [--do "clic .b"] [--at 0,60,120,200,300,450,700] [--w 1360] [--v id,id] [--nuit]
//
// --do   what the hand does in every card before filming: "clic <selector>", "survol <selector>", or nothing for the arrival.
//        Without it, the element's own `montre` is used. "clic" alone presses the first button.
// --at   moments in ms, in the time of the animation.
// --js   instead of --do: a script run in every card with r (its shadow root) and id (the variation), when they need different hands:
//        --js "({ actuel: () => r.querySelector('.a').click() })[id]?.()". --prejs: the same, before filming starts.
// --slow 8, --pre and --prewait (ms before filming), --cell (width of a picture)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const [key, out] = args;
if (!key || !out) { console.error('usage: node tools/variations-film.mjs <section/element> <out.png> [--do "clic .b"] [--at 0,60,120] [--v id,id] [--nuit]'); process.exit(2); }
const at = flag('at', '0,60,120,200,300,450,700').split(',').map(Number);
const SLOW = +flag('slow', 8);
const [section, id] = key.split('/');
const { default: data } = await import(new URL(`../variations/data/${section}.js`, import.meta.url));
const item = data.items.find((x) => x.id === id);
if (!item) { console.error(`no element ${key}`); process.exit(2); }
const keep = flag('v')?.split(',');
const act = flag('do', item.montre?.[0] || '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), 'cap-'));
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-extensions', '--disable-component-update', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: profile } }); // Chrome's own temp files go when the profile goes
process.on('exit', () => chrome.kill());
try {
  const wsUrl = await new Promise((ok) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/listening on (ws:\S+)/); if (m) ok(m[1]); }); });
  const tab = (await (await fetch(`http://127.0.0.1:${new URL(wsUrl).port}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let seq = 0;
  const wait = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m.result || m.error); wait.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const n = ++seq; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const run = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result?.value; };
  await send('Page.enable');
  await send('Animation.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: +flag('w', 1360), height: 4200, deviceScaleFactor: 1, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "(() => { let base = 0, last = performance.now.call(performance), rate = 1; const real = performance.now.bind(performance); const now = () => { const n = real(); base += (n - last) * rate; last = n; return base; }; const epoch = Date.now(); window.__slow = (r) => { now(); rate = r; }; performance.now = now; Date.now = () => Math.round(epoch + now()); const st = window.setTimeout, si = window.setInterval, ra = window.requestAnimationFrame; window.setTimeout = (f, d = 0, ...a) => st(f, d / rate, ...a); window.setInterval = (f, d = 0, ...a) => si(f, d / rate, ...a); window.requestAnimationFrame = (f) => ra(() => f(now())); })();" + `localStorage.setItem('choisir-v1', JSON.stringify({ nuit: ${args.includes('--nuit')} }))` });
  await send('Page.navigate', { url: `http://127.0.0.1:4173/variations/index.html#${key}` });
  for (let i = 0; i < 80 && !(await run('document.querySelectorAll(".carte").length')); i++) await sleep(100);
  await sleep(+flag('pre', act || flag('js') ? 1800 : 300)); // let the arrival finish, unless it is what we film
  if (flag('prejs')) { await run(`(() => { const ids = ${JSON.stringify(item.variants.map((v) => v.id))}; const F = (r, id) => { ${flag('prejs')} }; [...document.querySelectorAll('.carte .scene')].forEach((s, i) => { const r = s.firstElementChild?.shadowRoot; try { F(r, ids[i]); } catch (e) { console.log(e); } }); })()`); await sleep(+flag('prewait', 900)); }
  await send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW }); await run('__slow(' + (1 / SLOW) + ')');
  const boxes = await run(`(() => { const ids = ${JSON.stringify(item.variants.map((v) => v.id))}; return [...document.querySelectorAll('.carte .scene')].map((s, i) => { const b = s.getBoundingClientRect(); return { id: ids[i], name: s.parentElement.querySelector('h3').lastChild.textContent, x: b.x, y: b.y, width: b.width, height: b.height }; }); })()`);
  const rows = boxes.filter((b) => !keep || keep.includes(b.id));
  const [how, ...rest] = act.split(' ');
  const sel = rest.join(' ') || 'button';
  if (flag('js')) await run(`(() => { const ids = ${JSON.stringify(item.variants.map((v) => v.id))}; const F = (r, id) => { ${flag('js')} }; [...document.querySelectorAll('.carte .scene')].forEach((s, i) => { const r = s.firstElementChild?.shadowRoot; try { F(r, ids[i]); } catch (e) { console.log(ids[i], String(e)); } }); })()`);
  else await run(`(() => {
    for (const s of document.querySelectorAll('.carte .scene')) {
      const r = s.firstElementChild?.shadowRoot;
      if (!r) continue;
      const n = r.querySelector(${JSON.stringify(sel)}) || (${JSON.stringify(how)} === 'clic' ? r.querySelector('button, input, [tabindex]') : null);
      if (${JSON.stringify(how)} === 'clic') n?.click();
      else if (${JSON.stringify(how)} === 'survol') { n?.setAttribute('data-survol', ''); const b = n?.getBoundingClientRect(); for (const t of ['pointerenter', 'pointermove']) n?.dispatchEvent(new PointerEvent(t, { bubbles: t === 'pointermove', pointerType: 'mouse', clientX: b.left + b.width * .8, clientY: b.top + b.height * .25 })); }
      else [...s.parentElement.querySelectorAll('.pied button')].find((b) => b.textContent === 'Rejouer')?.click();
    }
  })()`);
  const t0 = Date.now();
  const top = Math.min(...rows.map((b) => b.y));
  const bottom = Math.max(...rows.map((b) => b.y + b.height));
  const clip = { x: rows.reduce((m, b) => Math.min(m, b.x), 1e9), y: top, width: 0, height: bottom - top, scale: 1 };
  clip.width = Math.max(...rows.map((b) => b.x + b.width)) - clip.x;
  const shots = [];
  for (const t of at) {
    await sleep(Math.max(0, t * SLOW - (Date.now() - t0)));
    const real = Math.round((Date.now() - t0) / SLOW);
    shots.push([real, (await send('Page.captureScreenshot', { format: 'png', clip })).data]);
  }
  // The sheet: each cell is a window on one of the pictures.
  const cell = +flag('cell', Math.min(300, Math.floor(1480 / at.length)));
  const html = `<!DOCTYPE html><meta charset="utf-8"><style>body { margin: 0; padding: 8px; background: #ddd; font: 13px/1.2 system-ui; } table { border-spacing: 5px; } td > div { position: relative; overflow: hidden; background: #fff; } td > div > img { position: absolute; transform-origin: 0 0; } th { text-align: left; font-weight: 600; }</style><table><tr><th></th>${shots.map(([t]) => `<th>${t} ms</th>`).join('')}</tr>${rows.map((b) => { const k = cell / b.width; return `<tr><th style="width:90px">${b.name}<br><small>${b.id}</small></th>${shots.map((_, i) => `<td><div style="width:${cell}px;height:${Math.min(420, b.height * k)}px"><img class="s${i}" style="transform:scale(${k}) translate(${clip.x - b.x}px, ${clip.y - b.y}px)"></div></td>`).join('')}</tr>`; }).join('')}</table>`;
  await send('Animation.setPlaybackRate', { playbackRate: 1 }); await run('__slow(1)');
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(150);
  await run(`document.open(); document.write(${JSON.stringify(html)}); document.close(); 1`);
  for (const [i, [, png]] of shots.entries()) await run(`Promise.all([...document.querySelectorAll('.s${i}')].map((n) => { n.src = 'data:image/png;base64,${png}'; return n.decode(); })).then(() => 1)`);
  const size = await run('[document.querySelector("table").offsetWidth + 16, document.querySelector("table").offsetHeight + 16]');
  await send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false });
  const sheet = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: size[0], height: size[1], scale: 1 } });
  writeFileSync(out, Buffer.from(sheet.data, 'base64'));
  console.log(`${out}: ${rows.length} variations x ${at.length} moments (${size.join('x')}), ${act || 'arrival'}`);
  ws.close();
} finally {
  const gone = new Promise((r) => (chrome.exitCode !== null ? r() : chrome.once('exit', r)));
  chrome.kill();
  await gone;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
