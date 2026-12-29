#!/usr/bin/env node
// Opens every element of variations/ in one headless Chrome and measures every variation as rendered:
// contrast, text size, overflow, target size, accessible names, stray "undefined", script errors.
// Then presses every button once and measures again, since most defects hide in the second state.
//
//   node tools/variations-sweep.mjs [--w 1360] [--nuit] [--only boutons/] [--accent '#1f6f5c'] [--shots <dir>] [--json <file>] [--jobs 5]
//
// The elements are shared between --jobs Chromes (most of the time goes to waiting for animations to settle).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const W = +flag('w', 1360);
const only = flag('only', '');
const shots = flag('shots');
if (shots) mkdirSync(shots, { recursive: true });
const dir = new URL('../variations/data/', import.meta.url);
const keys = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const { default: s } = await import(new URL(f, dir));
  for (const it of s.items) if (`${s.id}/${it.id}`.startsWith(only)) keys.push([`${s.id}/${it.id}`, it.variants.map((v) => v.id)]);
}

const summary = (list, k) => {
  const count = {};
  for (const f of list) count[f.kind] = (count[f.kind] || 0) + 1;
  if (flag('json')) writeFileSync(flag('json'), JSON.stringify(list, null, 1));
  else for (const f of list) console.log(`${f.key}/${f.v} ${f.kind}${f.pressed ? ' (after press)' : ''}: ${f.what}`);
  console.log(`${k.length} elements, ${k.reduce((n, x) => n + x[1].length, 0)} variations, ${list.length} findings`, count);
};
const share = flag('share');
if (!share) {
  const jobs = Math.min(+flag('jobs', 5), keys.length);
  const tmp = mkdtempSync(join(tmpdir(), 'sweep-'));
  const codes = await Promise.all([...Array(jobs).keys()].map((i) => new Promise((ok) => {
    spawn(process.execPath, [process.argv[1], ...args, '--share', `${i}/${jobs}`, '--json', join(tmp, `${i}.json`)], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', ok);
  })));
  if (codes.some(Boolean)) { console.error('a share failed: results are incomplete', codes); process.exit(1); }
  const all = codes.flatMap((_, i) => JSON.parse(readFileSync(join(tmp, `${i}.json`), 'utf8')));
  rmSync(tmp, { recursive: true });
  summary(all, keys);
  process.exit(0);
}
const [nth, of] = share.split('/').map(Number);
const mine = keys.filter((_, i) => i % of === nth);

// Runs in the page.
function measure(ids, pressed) {
  const out = [];
  const parse = (c) => {
    let m = c.match(/^rgba?\(([^)]+)\)/);
    if (m) { const p = m[1].split(/[ ,/]+/).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
    m = c.match(/^color\(srgb ([^)]+)\)/);
    if (m) { const p = m[1].split(/[ /]+/).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1]; }
    return null;
  };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = (c) => { const [r, g, b] = c.map((x) => { const v = x / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const up = (n) => n.parentElement || (n.getRootNode() instanceof ShadowRoot ? n.getRootNode().host : null);
  [...document.querySelectorAll('.scene')].forEach((scene, i) => {
    const say = (kind, what) => out.push({ v: ids[i], kind, what, pressed });
    const root = scene.firstElementChild?.shadowRoot;
    if (!root) return say('empty', 'not mounted');
    const box = scene.getBoundingClientRect();
    const all = [...root.querySelectorAll('.scene-in *')];
    let seen = 0;
    const shown = (n) => { for (let p = n; p && p !== scene; p = up(p)) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.15) return false; } return true; };
    const clipped = (n) => { for (let p = up(n); p && p !== scene; p = up(p)) if (/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; };
    for (const n of all) {
      const r = n.getBoundingClientRect();
      if (!r.width || !r.height || !shown(n)) continue;
      seen++;
      if (n.closest('[aria-hidden=true]')) continue;
      const s = getComputedStyle(n);
      const text = [...n.childNodes].filter((x) => x.nodeType === 3).map((x) => x.data).join('').trim();
      const tag = `${n.tagName.toLowerCase()}.${n.getAttribute('class') || ''}`;
      if (/undefined|NaN|\[object/.test(text)) say('undefined', text.slice(0, 60));
      if ((r.right > box.right + 2 || r.left < box.left - 2) && !clipped(n) && r.width > 1) say('overflow', `${tag} ${Math.round(Math.max(r.right - box.right, box.left - r.left))}px`);
      if (text && r.width > 2 && r.height > 2 && s.clipPath === 'none' && !(n instanceof SVGElement)) {
        const size = parseFloat(s.fontSize);
        if (size < 13) say('small', `${tag} ${size}px "${text.slice(0, 30)}"`);
        const off = n.closest(':disabled,[aria-disabled=true]') || (n.closest('label')?.querySelector(':disabled'));
        const stack = [];
        let ok = true;
        let alpha = 1;
        for (let p = n; p; p = up(p)) {
          const c = getComputedStyle(p);
          if (p !== document.documentElement) alpha *= +c.opacity;
          if (c.backgroundImage !== 'none' || c.mixBlendMode !== 'normal') { ok = false; break; }
          const b = parse(c.backgroundColor);
          if (!b) { ok = false; break; }
          if (b[3] > 0) stack.push(b);
          if (b[3] === 1) break;
        }
        const f = parse(s.color);
        if (ok && f && !off) {
          let bg = [255, 255, 255, 1];
          for (const b of stack.reverse()) bg = over(b, bg);
          const fg = over([f[0], f[1], f[2], f[3] * alpha], bg);
          const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
          const ratio = (a + 0.05) / (b + 0.05);
          const need = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
          // Under 1.3 the text sits on a drawn background (sibling, pseudo-element) that this cannot read: look at the picture.
          if (ratio < need - 0.05 && ratio > 1.3) say('contrast', `${tag} ${ratio.toFixed(2)} "${text.slice(0, 30)}"`);
        }
        if (/hidden|clip/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 2 && s.textOverflow !== 'ellipsis' && !n.children.length) say('cut', `${tag} "${text.slice(0, 40)}"`);
      }
      if (n.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=switch],[role=slider]')) {
        const hit = n.matches('input') && n.closest('label') ? n.closest('label').getBoundingClientRect() : r;
        const grown = ['::before', '::after'].some((x) => { const c = getComputedStyle(n, x); return c.content !== 'none' && c.position === 'absolute' && (c.height === 'auto' || parseFloat(c.height) >= 43 || /^-/.test(c.top)); });
        const inline = n.matches('a') && s.display === 'inline';
        if ((hit.height < 43 || hit.width < 43) && !grown && !inline) say('target', `${tag} ${Math.round(hit.width)}x${Math.round(hit.height)}`);
        const name = n.getAttribute('aria-label') || n.getAttribute('aria-labelledby') || n.title || n.textContent.trim() || (n.labels && [...n.labels].map((l) => l.textContent).join('').trim()) || n.querySelector('svg title');
        if (!name) say('name', tag);
      }
    }
    if (!seen) say('empty', 'nothing visible');
  });
  return out;
}
async function press() {
  for (const scene of document.querySelectorAll('.scene')) {
    const root = scene.firstElementChild?.shadowRoot;
    if (!root) continue;
    for (const b of [...root.querySelectorAll('button')].slice(0, 8)) { if (b.isConnected && !b.disabled && b.checkVisibility({ visibilityProperty: true })) { b.click(); await new Promise((r) => setTimeout(r, 25)); } }
  }
}

const profile = mkdtempSync(join(tmpdir(), 'cap-'));
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [...(process.env.CHROME ? ['--no-sandbox'] : []), '--headless=new', '--disable-extensions', '--disable-component-update', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: profile } }); // Chrome's own temp files go when the profile goes
process.on('exit', () => chrome.kill());
const close = async (code) => {
  const gone = new Promise((r) => (chrome.exitCode !== null ? r() : chrome.once('exit', r)));
  chrome.kill();
  await gone;
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  process.exit(code);
};
process.on('unhandledRejection', (e) => { console.error(e); close(1); });
process.on('SIGINT', () => close(130));
process.on('SIGTERM', () => close(130));
const wsUrl = await new Promise((ok) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/listening on (ws:\S+)/); if (m) ok(m[1]); }); });
const page = (await (await fetch(`http://127.0.0.1:${new URL(wsUrl).port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let seq = 0;
let at = '';
const wait = new Map();
const found = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (wait.has(m.id)) { wait.get(m.id)(m.result || m.error); wait.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') found.push({ key: at, v: '?', kind: 'error', what: (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 200) });
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') found.push({ key: at, v: '?', kind: 'error', what: m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200) });
});
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; wait.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`${at}: ${r.exceptionDetails.exception?.description}`); return r.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// A movement caught half way is not a defect: wait for the ones that end (loops never do), quiet twice in a row, 6 s at most.
const fini = () => run(`(async () => { let calme = 0; for (let n = 0; n < 60 && calme < 2; n++) { const court = [...document.querySelectorAll('.carte .scene')].some((s) => s.firstElementChild?.shadowRoot?.getAnimations().some((a) => a.playState === 'running' && Number.isFinite(a.effect.getComputedTiming().endTime))); calme = court ? 0 : calme + 1; await new Promise((r) => setTimeout(r, 100)); } })()`);
await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: 7000, deviceScaleFactor: 1, mobile: W < 600 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('choisir-v1', JSON.stringify({ accent: ${JSON.stringify(flag('accent', '#1f6f5c'))}, nuit: ${args.includes('--nuit')} }))` });
await send('Page.navigate', { url: 'http://127.0.0.1:4173/variations/index.html' });
await sleep(2500);
for (const [key, ids] of mine) {
  at = key;
  await run(`location.hash = ${JSON.stringify(key)}`);
  await sleep(1500); await fini();
  const take = async (pressed) => found.push(...(await run(`(${measure})(${JSON.stringify(ids)}, ${pressed})`)).map((x) => ({ key, ...x })));
  if (shots) {
    const h = Math.min(7000, await run(`Math.ceil(Math.max(...[...document.querySelectorAll('.carte')].map((c) => c.getBoundingClientRect().bottom)) + 20)`));
    const p = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: h, scale: 1 } });
    writeFileSync(join(shots, `${key.replace('/', '-')}.png`), Buffer.from(p.data, 'base64'));
  }
  await take(false);
  await run(`(${press})()`);
  await sleep(700); await fini();
  await take(true);
}
// The same defect in both states is said once.
const once = new Map();
for (const f of found) { const k = [f.key, f.v, f.kind, f.what].join('|'); if (!once.has(k)) once.set(k, f); }
writeFileSync(args[args.lastIndexOf('--json') + 1], JSON.stringify([...once.values()]));
close(0);
