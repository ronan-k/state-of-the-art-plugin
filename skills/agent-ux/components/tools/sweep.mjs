#!/usr/bin/env node
// Check the whole library site in one command: every part page and the other pages, then every example in every brand, light and dark.
//
//   node tools/sweep.mjs [--out <dir>] [--shots <dir>]    everything: part pages at 1440 and 390, then examples x brands x light/dark
//   node tools/sweep.mjs --quick [--out <dir>]            part pages and the home page at 1440 only: errors, blank previews, pages that move by themselves (run it after any change)
//
//   --out <dir>       where report.json and summary.txt go (default: an "agent-ux-sweep" folder in the system's temp folder)
//   --shots <dir>     also save each part page as a half-scale picture, <tag>-<width>.png
//   --only a,b        these parts only (vg-plan,vg-steps)
//   --w 768,1024      pages at these widths instead of 1440 and 390
//   --pages           pages only                 --frames    examples in every brand only
//   --dark            part pages in the dark theme
//   --contrast        also list text under 4.5:1 (3:1 when large) in part pages, their previews and every example in every brand (advice, never a failure)
//   --jobs 6          how many pages at once     --base URL  use a running server instead of the built-in one
//
// Needs Google Chrome (or CHROME=/path) and docs/data (node docs/build.mjs). Exit code 1 when a page has a problem, 0 when
// all are clean. "Advice" lines are for a person to judge and do not fail the run: a table that scrolls, a label cut on purpose.
//
// What counts as a problem
//   console    an error or a warning, from the page or a preview in it        request    a request that failed or answered 4xx/5xx
//   sideways   the page scrolls sideways                                      notready   the preview or a thumbnail never reported ready
//   blank      nothing painted: no text, picture or shape, or a part with no size (control bars of the example do not count)
//   moved      the page is not where the reader left it: scrolled after opening, or not landing where it was scrolled to
//   focus      a preview took the focus without anyone touching it, or the main preview does not take it when pressed
//   clipped    the preview's content is larger than the frame made to fit it  overflow   text runs out of its cell in the reference tables
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const on = (name) => args.includes('--' + name);
const flag = (name, d = '') => { const i = args.indexOf('--' + name); return i < 0 ? d : args[i + 1]; };
const quick = on('quick');
const OUT = resolve(flag('out', join(tmpdir(), 'agent-ux-sweep')));
const SHOTS = flag('shots') ? resolve(flag('shots')) : '';
const JOBS = Math.max(1, Number(flag('jobs', '6')) || 6);
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const only = flag('only').split(',').filter(Boolean);
const widths = on('w') ? flag('w').split(',').map(Number) : null;
if (widths?.some((w) => !(w >= 280 && w <= 4000))) { console.error('--w takes widths in px, from 280 to 4000: --w 768,1024'); process.exit(2); }
if (!existsSync(join(ROOT, 'docs/data/index.json'))) { console.error('No docs/data yet. Run: node docs/build.mjs'); process.exit(2); }
for (const d of [OUT, SHOTS].filter(Boolean)) mkdirSync(d, { recursive: true });

const index = JSON.parse(readFileSync(join(ROOT, 'docs/data/index.json'), 'utf8'));
const parts = readdirSync(join(ROOT, 'docs/data/parts')).map((f) => JSON.parse(readFileSync(join(ROOT, 'docs/data/parts', f), 'utf8')))
  .filter((p) => !only.length || only.includes(p.tag)).sort((a, b) => a.code.localeCompare(b.code));
if (!parts.length) { console.error('No such part.'); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- server ---------- */

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain' };
let base = flag('base').replace(/\/$/, '');
let server;
if (!base) {
  server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const file = join(ROOT, path.endsWith('/') ? path + 'index.html' : path);
    try {
      if (!file.startsWith(ROOT)) throw new Error('outside');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'max-age=3600' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
}

/* ---------- Chrome ---------- */

const profile = mkdtempSync(join(tmpdir(), 'sweep-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-extensions', '--disable-component-update', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: profile } }); // Chrome's own temp files go when the profile goes
process.on('exit', () => chrome.kill());
const stop = (code) => {
  try { chrome.kill(); } catch {}
  server?.close();
  setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); }, 300);
};
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(130)); // never leave a Chrome behind
const wsUrl = await new Promise((ok, no) => {
  let buf = '';
  chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
  chrome.on('error', no);
  setTimeout(() => no(new Error('Chrome did not start')), 20000).unref();
}).catch((err) => { console.error(err.message); stop(3); return new Promise(() => {}); });

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r));
let seq = 0;
const pending = new Map();
const tabs = new Map(); // session id -> tab
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id) { pending.get(msg.id)?.(msg.result || { error: msg.error }); pending.delete(msg.id); return; }
  tabs.get(msg.sessionId)?.hear(msg.method, msg.params);
});
const call = (method, params = {}, sessionId) => new Promise((r) => {
  const id = ++seq;
  const timer = setTimeout(() => { pending.delete(id); r({ error: { message: `${method}: no answer` } }); }, 30000);
  pending.set(id, (v) => { clearTimeout(timer); r(v); });
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

/* ---------- what runs inside every page and preview ---------- */

function probe() {
  const S = { ran: false };
  window.__sweep = S;
  document.addEventListener('vg-example-ran', () => { S.ran = true; });

  // The tree as it is drawn: shadow roots opened, slots replaced by what fills them.
  const filled = (n) => (n.localName === 'slot' && n.assignedNodes ? n.assignedNodes() : []);
  const nodes = (n) => (n.shadowRoot ? [...n.shadowRoot.childNodes] : filled(n).length ? filled(n) : [...n.childNodes]);
  const kids = (n) => nodes(n).filter((x) => x.nodeType === 1);
  const SKIP = new Set(['script', 'style', 'template', 'link', 'iframe', 'title']);
  const DRAWN = new Set(['svg', 'canvas', 'img', 'video', 'input', 'textarea', 'select', 'progress', 'meter']);

  let ctx;
  const known = new Map();
  /** Any CSS colour as [r, g, b, alpha]. */
  const rgba = (c) => {
    if (known.has(c)) return known.get(c);
    ctx ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    const v = [d[0], d[1], d[2], d[3] / 255];
    known.set(c, v);
    return v;
  };
  const clear = (c) => rgba(c)[3] < 0.02;
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = (c) => { const f = c.slice(0, 3).map((x) => { const v = x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

  /** What one can see of these elements: text, pictures, shapes. Control bars of an example do not count. */
  S.paint = (list, want = {}) => {
    const out = { text: 0, shapes: 0, box: [0, 0], faint: [], cut: [] };
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    const walk = (n, under, seenThrough) => {
      if (SKIP.has(n.localName) || n.matches('.ex-bar, [data-nocode]')) return;
      const cs = getComputedStyle(n);
      const alpha = seenThrough * Number(cs.opacity);
      if (cs.display === 'none' || alpha < 0.06) return;
      const q = n.getBoundingClientRect();
      const grow = () => { l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); };
      let ground = under;
      const filledIn = !clear(cs.backgroundColor);
      if (filledIn && ground) ground = over(rgba(cs.backgroundColor), ground);
      if (cs.backgroundImage !== 'none') ground = null; // a picture or gradient: not judged
      // Nor is a ground laid by a pseudo-element: a chevron, the pill of what is chosen.
      if (want.contrast && ground && ['::before', '::after'].some((x) => { const v = getComputedStyle(n, x); return v.content !== 'none' && v.position === 'absolute' && !clear(v.backgroundColor) && parseFloat(v.width) > q.width * 0.8 && parseFloat(v.height) > q.height * 0.6; })) ground = null;
      if (cs.visibility === 'visible' && q.width > 0.5 && q.height > 0.5) {
        if (DRAWN.has(n.localName) || filledIn || cs.backgroundImage !== 'none' || (parseFloat(cs.borderTopWidth) > 0 && !clear(cs.borderTopColor))) { out.shapes++; grow(); }
        const text = nodes(n).filter((x) => x.nodeType === 3 && x.data.trim()).map((x) => x.data.trim()).join(' ');
        if (text && q.width > 2 && q.height > 2) {
          out.text += text.length;
          grow();
          if (n.scrollWidth > n.clientWidth + 1 && n.clientWidth > 0 && ['hidden', 'clip'].includes(cs.overflowX) && cs.textOverflow !== 'ellipsis') out.cut.push(text.slice(0, 50));
          if (want.contrast && ground && alpha > 0.95 && !n.closest('[disabled], [aria-disabled="true"], [inert], [aria-hidden="true"]')) {
            const c = ratio(over(rgba(cs.color), ground), ground);
            const px = parseFloat(cs.fontSize);
            if (c < (px >= 24 || (px >= 18.6 && Number(cs.fontWeight) >= 700) ? 3 : 4.5)) out.faint.push(`${c.toFixed(2)} ${n.localName}${n.classList.length ? '.' + n.classList[0] : ''} “${text.slice(0, 40)}”`);
          }
        }
      }
      if (n.localName !== 'svg') for (const k of kids(n)) walk(k, ground, alpha);
    };
    const page = rgba(getComputedStyle(document.body).backgroundColor);
    for (const n of list) walk(n, page, 1);
    if (r > l) out.box = [Math.round(r - l), Math.round(b - t)];
    out.faint = [...new Set(out.faint)];
    return out;
  };

  /** A preview frame, looked at from inside it. */
  S.frame = (tag, want = {}) => {
    const stage = document.getElementById('stage');
    const bad = stage?.querySelector('.fr-error, .fr-failed');
    if (!stage || bad) return { ok: false, failed: Boolean(bad), why: bad ? bad.textContent.trim().slice(0, 160) : 'no stage' };
    let p = S.paint([...stage.children], want);
    if (!p.text && !p.shapes) p = S.paint([...document.body.children], want); // a toast or a dialog may sit outside the stage
    const el = document.querySelector(tag);
    const q = el?.getBoundingClientRect();
    // A wrapper or an overlay can have no box of its own while what it holds is drawn.
    // A part that is closed for now (a collapse, a dialog) has no size either: the rest of the example is what must show.
    const flat = el && el.open !== false && !(q.width > 0 && q.height > 0) && !(({ text, shapes }) => text || shapes)(S.paint([el]));
    const why = !p.text && !p.shapes ? 'nothing painted' : p.box[0] < 4 || p.box[1] < 4 ? `only ${p.box.join('x')} px painted` : flat ? `the part has no size (${Math.round(q.width)}x${Math.round(q.height)})` : '';
    const d = document.documentElement;
    return { ok: !why, why, made: Boolean(el), size: q ? [Math.round(q.width), Math.round(q.height)] : null, paint: p, sw: Math.max(d.scrollWidth, document.body.scrollWidth), cw: d.clientWidth, sh: d.scrollHeight, ch: d.clientHeight };
  };

  /** Previews that should have started and have not. One further along a row that scrolls sideways has not been asked for yet: not counted. `now`: only those on the screen. */
  S.unready = (now) => [...document.querySelectorAll('.l-frame:not([data-ready])')].filter((f) => {
    const r = f.getBoundingClientRect();
    let [left, right] = [0, innerWidth];
    for (let n = f.parentElement; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).overflowX !== 'visible') { const b = n.getBoundingClientRect(); left = Math.max(left, b.left); right = Math.min(right, b.right); }
    return r.width && r.right > left && r.left < right && (!now || (r.bottom > 0 && r.top < innerHeight));
  }).map((f) => f.title);

  /** The part page itself. */
  S.page = (want) => {
    const d = document.documentElement;
    const out = { sw: d.scrollWidth, iw: d.clientWidth, height: d.scrollHeight, wide: [], overflow: [], scrolls: [] };
    if (out.sw > out.iw) out.wide = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > out.iw + 1).slice(0, 4).map((e) => e.localName + (e.classList.length ? '.' + e.classList[0] : ''));
    for (const table of document.querySelectorAll('#api table')) {
      const wrap = table.parentElement;
      const room = Math.round(wrap.getBoundingClientRect().width);
      const wide = Math.round(table.getBoundingClientRect().width);
      const name = table.querySelector('th')?.textContent.trim() || 'a';
      if (wide > room + 1) (getComputedStyle(wrap).overflowX === 'visible' ? out.overflow : out.scrolls).push(`${name} table, ${wide} px in ${room}`);
      for (const c of table.querySelectorAll('td, th')) {
        const range = document.createRange();
        range.selectNodeContents(c);
        const past = Math.round(range.getBoundingClientRect().right - c.getBoundingClientRect().right);
        if (past > 1 && c.getClientRects().length) out.overflow.push(`“${c.textContent.trim().slice(0, 40)}” runs ${past} px out of its cell`);
      }
    }
    const { cut, faint } = S.paint([...document.body.children], want);
    return { ...out, cut, faint };
  };
}

async function openTab() {
  const { targetId } = await call('Target.createTarget', { url: 'about:blank', newWindow: true, width: 1440, height: 900 });
  const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true });
  const urls = new Map();
  const add = (kind, text) => tab.found.push({ kind, text: text.replaceAll(base, '').slice(0, 300) });
  const tab = {
    found: [],
    send: (method, params) => call(method, params, sessionId),
    hear(method, p) {
      if (method === 'Network.requestWillBeSent') urls.set(p.requestId, p.request.url);
      else if (method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(p.type)) add('console', `${p.type}: ${p.args.map((a) => a.value ?? (a.preview?.properties.map((x) => x.value).join(', ') || a.description) ?? '').join(' ')}`);
      else if (method === 'Runtime.exceptionThrown') add('console', `exception: ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`);
      else if (method === 'Log.entryAdded' && ['error', 'warning'].includes(p.entry.level) && p.entry.source !== 'network') add('console', `${p.entry.source} ${p.entry.level}: ${p.entry.text}`);
      else if (method === 'Network.responseReceived' && p.response.status >= 400 && !/favicon/.test(p.response.url)) add('request', `${p.response.status} ${p.response.url}`);
      else if (method === 'Network.loadingFailed' && !p.canceled && p.errorText !== 'net::ERR_ABORTED' && !/favicon/.test(urls.get(p.requestId) || '')) add('request', `${p.errorText} ${urls.get(p.requestId) || ''}`);
    },
    async eval(expression) { return (await tab.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value; },
    async go(url) { tab.found = []; urls.clear(); await tab.send('Page.navigate', { url: `${base}/docs/${url}` }); },
    /** Ask again and again until the answer is truthy or the time is up; the last answer either way. */
    async until(expression, ms, every = 60) {
      for (const end = Date.now() + ms; ;) {
        const v = await tab.eval(expression);
        if (v || Date.now() > end) return v;
        await sleep(every);
      }
    },
    size: (w, h) => tab.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }),
    /** A picture of the window, or of the whole page: the window is then made as tall as the page. */
    async shot(file, { full = false, scale = 0.5 } = {}) {
      const m = await tab.eval('[innerWidth, innerHeight, document.documentElement.scrollHeight]');
      if (!m) return;
      const h = full ? Math.min(m[2], 12000) : m[1];
      if (full) { await tab.eval('scrollTo(0, 0)'); await tab.size(m[0], h); await sleep(700); }
      const { data } = await tab.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: m[0], height: h, scale } });
      if (data) writeFileSync(file, Buffer.from(data, 'base64'));
    },
  };
  tabs.set(sessionId, tab);
  for (const d of ['Runtime', 'Network', 'Page', 'Log']) await tab.send(`${d}.enable`);
  await tab.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await tab.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: on('dark') ? 'dark' : 'light' }] });
  await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${probe})();` });
  return tab;
}

let crashed = 0;
/** Run every job over a few tabs. */
async function pool(jobs, run, label) {
  let at = 0;
  let done = 0;
  const say = process.stderr.isTTY ? (s) => process.stderr.write(s) : () => {};
  const workers = await Promise.all(Array.from({ length: Math.min(JOBS, jobs.length) }, openTab));
  await Promise.all(workers.map(async (tab) => {
    while (at < jobs.length) {
      const job = jobs[at++];
      try { await run(tab, job); } catch (err) { crashed++; console.error(`${label}, ${job.id}: ${err.stack}`); }
      say(`\r${label} ${++done}/${jobs.length} `);
    }
  }));
  say('\r\x1b[K');
}
// What an example logs because that is its subject. Everything else in the console is a fault.
const EXPECTED = [{ tag: 'vg-surface', ex: 'failed', text: /refused surface "confirm-account"/ }]; // hostile JSON, refused: the developer is told
const uniq = (list, tag, ex) => [...new Map(list.filter((x) => !EXPECTED.some((e) => e.tag === tag && (!ex || e.ex === ex) && e.text.test(x.text))).map((x) => [x.kind + x.text, x])).values()];
const report = { when: new Date().toISOString(), mode: quick ? 'quick' : 'full', pages: [], frames: [] };

/* ---------- a page stays where the reader is ---------- */

/** Every frame that has been asked for has reported, and a moment has passed for what its example does next. */
async function settled(tab) {
  await tab.until('![...document.querySelectorAll("iframe.l-frame[src]")].some((f) => !f.hasAttribute("data-ready"))', 12000);
  await sleep(300);
}
/** Nobody has touched the page: is it at `y`, with the focus outside every preview? */
async function still(tab, row, y, when) {
  const [at, holder] = await tab.eval('[Math.round(scrollY), document.activeElement?.localName === "iframe" ? document.activeElement.title || "a frame" : ""]') || [y, ''];
  if (Math.abs(at - y) > 2) row.problems.push({ kind: 'moved', text: `${when}: at ${at}, not ${y}` });
  if (holder) row.problems.push({ kind: 'focus', text: `${when}: “${holder}” took the focus` });
}
/** The other half of the bargain: pressed by a person, the main preview does take the focus. */
async function takesFocus(tab, row) {
  const at = await tab.eval(`(() => {
    const f = document.querySelector('.c-sheet iframe');
    f.scrollIntoView({ block: 'center' });
    const field = f.contentDocument.querySelector('vg-prompt-input').shadowRoot.querySelector('textarea').getBoundingClientRect();
    const r = f.getBoundingClientRect();
    return [r.left + field.left + field.width / 2, r.top + field.top + field.height / 2];
  })()`);
  if (at) for (const type of ['mousePressed', 'mouseReleased']) await tab.send('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 });
  if (!await tab.until('document.activeElement === document.querySelector(".c-sheet iframe")', 1500)) row.problems.push({ kind: 'focus', text: 'the main preview does not take the focus when its field is pressed' });
  await tab.eval('document.activeElement?.blur(), scrollTo(0, 0)');
}

/* ---------- part pages ---------- */

const WANT = JSON.stringify({ contrast: on('contrast') });

async function partPage(tab, { part, w, h }) {
  const row = { tag: part.tag, code: part.code, w, problems: [], advice: [] };
  const add = (kind, text) => row.problems.push({ kind, text });
  /** Look into a frame until something is painted there (entrances fade in), or three seconds have passed. */
  const look = async (frame) => {
    const ask = `${frame}?.contentWindow.__sweep?.frame(${JSON.stringify(part.tag)}, ${WANT})`;
    let f;
    for (let i = 0; i < 12; i++) { f = await tab.eval(ask); if (f?.ok) break; await sleep(250); }
    return f || { ok: false, why: 'no answer' };
  };
  await tab.size(w, h);
  await tab.go(`c.html?c=${part.tag}`);
  if (!await tab.until('document.querySelector("#api h2") && 1', 10000)) add('notready', 'the page did not draw itself');

  if (part.examples.length) {
    const main = 'document.querySelector(".c-sheet iframe")';
    if (!await tab.until(`${main}?.hasAttribute("data-ready")`, 20000)) add('notready', 'main preview');
    await tab.until(`${main}?.contentWindow.__sweep?.ran`, 3000);
    await sleep(quick ? 250 : 800);
    const f = await look(main);
    row.preview = { size: f.size, box: f.paint?.box, text: f.paint?.text, shapes: f.paint?.shapes, frame: [f.cw, f.ch] };
    if (!f.ok) add('blank', `main preview: ${f.why}`);
    else if (!quick) {
      if (f.sw > f.cw + 1) add('clipped', `main preview is ${f.sw} px wide in a ${f.cw} px frame`);
      if (f.sh > f.ch + 1) { if (f.ch < 1100) add('clipped', `main preview is ${f.sh} px tall in a ${f.ch} px frame`); else row.advice.push(`main preview scrolls: ${f.sh} px in the tallest frame, ${f.ch}`); }
      for (const t of f.paint.cut) row.advice.push(`cut text, preview: “${t}”`);
      for (const t of f.paint.faint) row.advice.push(`contrast, preview: ${t}`);
    }
  }

  await settled(tab);
  await still(tab, row, 0, 'after opening');
  if (part.tag === 'vg-prompt-input') await takesFocus(tab, row);

  if (!quick) {
    // Thumbnails load as they come near: walk down to each one.
    row.thumbs = await tab.eval('document.querySelectorAll(".c-thumb iframe").length') || 0;
    for (let i = 0; i < row.thumbs; i++) {
      const thumb = `document.querySelectorAll(".c-thumb iframe")[${i}]`;
      const name = `thumbnail “${part.examples[i].title}”`;
      await tab.eval(`${thumb}.closest(".c-thumb").scrollIntoView({ block: "center" })`); // the card, not the frame: that would scroll the well too
      if (!await tab.until(`${thumb}.hasAttribute("data-ready")`, 12000)) { add('notready', name); continue; }
      const f = await look(thumb);
      if (!f.ok) add('blank', `${name}: ${f.why}`);
      else if (f.sw > f.cw + 1) add('clipped', `${name} is ${f.sw} px wide in a ${f.cw} px frame`);
    }
    const holder = await tab.eval('document.activeElement?.localName === "iframe" && (document.activeElement.title || "a frame")');
    if (holder) add('focus', `“${holder}” took the focus while the thumbnails loaded`);
    const page = await tab.eval(`window.__sweep.page(${WANT})`);
    if (!page) add('notready', 'the page did not answer');
    else {
      row.height = page.height;
      if (page.sw > page.iw) add('sideways', `${page.sw} px in a ${page.iw} px window (${page.wide.join(', ')})`);
      for (const t of page.overflow) add('overflow', t);
      for (const t of page.scrolls) row.advice.push(`scrolls: ${t}`);
      for (const t of page.cut) row.advice.push(`cut text, page: “${t}”`);
      for (const t of page.faint) row.advice.push(`contrast, page: ${t}`);
    }
    if (SHOTS) await tab.shot(join(SHOTS, `${part.tag}-${w}.png`), { full: true });
  }
  row.problems.push(...uniq(tab.found, part.tag));
  report.pages.push(row);
}

/* ---------- the other pages: home, blocks, motion, brand, start, themes ---------- */

const JUMPS = [7500, 8000, 10000, 11000, 9000, 4000];

async function sitePage(tab, { file, w, h }) {
  const row = { tag: file, code: '~' + file, w, problems: [], advice: [] };
  await tab.size(w, h);
  await tab.go(file);
  await tab.until('document.readyState === "complete"', 10000);
  await sleep(1200);
  await settled(tab);
  await still(tab, row, 0, 'after opening');
  // The home page is long and its cards load as they come near: a jump must land where it was asked, whatever loads there.
  if (file === 'index.html') for (const y of JUMPS) {
    await tab.eval(`scrollTo(0, ${y})`);
    await sleep(400);
    await settled(tab);
    await still(tab, row, y, `scrolled to ${y}`);
  }
  if (quick) { row.problems.push(...uniq(tab.found)); report.pages.push(row); return; }
  // Walk down so that what loads as it comes near does load.
  for (let y = 0; y < (await tab.eval('document.documentElement.scrollHeight') || 0); y += h * 0.8) {
    await tab.eval(`scrollTo(0, ${y})`);
    await tab.until('!window.__sweep.unready(true).length', 10000);
  }
  // Some previews start again by themselves: wait for them.
  const unready = 'window.__sweep.unready()';
  await tab.until(`!(${unready}).length`, 8000);
  const waiting = await tab.eval(unready) || [];
  for (const t of waiting) row.problems.push({ kind: 'notready', text: t });
  const page = await tab.eval(`window.__sweep.page(${WANT})`);
  row.height = page?.height;
  if (!page) row.problems.push({ kind: 'notready', text: 'the page did not answer' });
  else {
    if (page.sw > page.iw) row.problems.push({ kind: 'sideways', text: `${page.sw} px in a ${page.iw} px window (${page.wide.join(', ')})` });
    for (const t of page.cut) row.advice.push(`cut text, page: “${t}”`);
    for (const t of page.faint) row.advice.push(`contrast, page: ${t}`);
  }
  if (SHOTS) await tab.shot(join(SHOTS, `${file.replace('.html', '')}-${w}.png`), { full: true });
  row.problems.push(...uniq(tab.found));
  report.pages.push(row);
}

/* ---------- every example, every brand, light and dark ---------- */

async function exampleFrame(tab, { part, ex, brand, theme }) {
  const q = new URLSearchParams({ c: part.tag, ex: ex.id, theme });
  if (brand !== index.kit.defaultBrand) q.set('brand', brand);
  if (ex.stage === 'phone') q.set('scope', 'phone');
  if (!tab.sized) { await tab.size(960, 900); tab.sized = true; }
  await tab.go(`frame.html?${q}`);
  const row = { tag: part.tag, ex: ex.id, brand, theme, problems: [] };
  const here = `location.search === ${JSON.stringify('?' + q)}`;
  const f = await (async () => {
    let last;
    let end = Date.now() + 8000; // to run its scripts, then two seconds to show something
    for (;;) {
      const f = await tab.eval(`${here} && window.__sweep && (__sweep.ran || document.querySelector(".fr-error, .fr-failed")) && __sweep.frame(${JSON.stringify(part.tag)})`);
      if (f && !last) end = Date.now() + 2000;
      last = f || last;
      if (last?.ok || last?.failed || Date.now() > end) return last;
      await sleep(40);
    }
  })();
  if (!f?.ok) row.problems.push({ kind: 'blank', text: f?.why || 'the example’s scripts did not finish' });
  await sleep(40);
  if (on('contrast') && f?.ok) { await sleep(260); row.faint = await tab.eval(`${here} && __sweep.frame(${JSON.stringify(part.tag)}, ${WANT}).paint.faint`) || []; }
  row.problems.push(...uniq(tab.found, part.tag, ex.id));
  if (row.problems.length) { row.shot = `${part.tag}-${ex.id}-${brand}-${theme}.png`; await tab.shot(join(OUT, row.shot), { scale: 1 }); }
  report.frames.push(row);
}

/* ---------- run, report ---------- */

const started = Date.now();
if (!on('frames')) {
  const HEIGHTS = { 390: 844, 768: 1024, 1024: 768 }; // a phone, a tablet upright and on its side
  const sizes = (widths || (quick ? [1440] : [1440, 390])).map((w) => [w, HEIGHTS[w] || 900]);
  await pool(sizes.flatMap(([w, h]) => parts.map((part) => ({ id: `${part.tag} @${w}`, part, w, h }))), partPage, 'part pages');
  const others = readdirSync(join(ROOT, 'docs')).filter((f) => f.endsWith('.html') && !['c.html', 'frame.html'].includes(f));
  if (!only.length) await pool(sizes.flatMap(([w, h]) => others.filter((f) => !quick || f === 'index.html').map((file) => ({ id: `${file} @${w}`, file, w, h }))), sitePage, 'other pages');
}
if (!quick && !on('pages')) {
  const wear = index.kit.brands.flatMap((b) => ['light', 'dark'].map((theme) => ({ brand: b.id, theme })));
  await pool(parts.flatMap((part) => part.examples.flatMap((ex) => wear.map((x) => ({ id: `${part.tag}#${ex.id} ${x.brand}/${x.theme}`, part, ex, ...x })))), exampleFrame, 'examples');
}

report.pages.sort((a, b) => a.code.localeCompare(b.code) || b.w - a.w);
const KINDS = { page: quick ? ['console', 'request', 'moved', 'focus', 'notready', 'blank'] : ['console', 'request', 'moved', 'focus', 'sideways', 'notready', 'blank', 'clipped', 'overflow'], frame: ['console', 'request', 'blank'] };
const tally = (rows, kinds) => Object.fromEntries(kinds.map((k) => [k, rows.filter((r) => r.problems.some((p) => p.kind === k)).length]));
report.totals = { pages: tally(report.pages, KINDS.page), frames: tally(report.frames, KINDS.frame) };
const line = (rows, what, totals) => `${rows.length} ${what}: ${rows.filter((r) => r.problems.length).length} with a problem (${Object.entries(totals).map(([k, n]) => `${k} ${n}`).join(', ')})`;
const text = [`Sweep, ${report.mode}, ${report.when}, ${Math.round((Date.now() - started) / 1000)} s`];
if (report.pages.length) text.push(line(report.pages, only.length ? 'part pages' : 'pages', report.totals.pages));
if (report.frames.length) text.push(line(report.frames, 'examples x brand x theme', report.totals.frames));
const first = (s) => s.split('\n')[0];
const broken = report.pages.filter((r) => r.problems.length);
if (broken.length) text.push('', 'PAGES', ...broken.flatMap((r) => [`${r.tag} @${r.w}`, ...r.problems.map((p) => `  ${p.kind}: ${first(p.text)}`)]));
// The same fault in every brand is one line, not sixteen.
const groups = new Map();
for (const r of report.frames) for (const p of r.problems) { const k = `${r.tag}#${r.ex}  ${p.kind}: ${first(p.text)}`; groups.set(k, [...(groups.get(k) || []), `${r.brand}/${r.theme}`]); }
if (groups.size) text.push('', 'EXAMPLES', ...[...groups].map(([k, v]) => `${k}  [${v.length > 6 ? `${v.length} of 16` : v.join(' ')}]`));
const faint = new Map();
for (const r of report.frames) for (const t of r.faint || []) { const k = `${r.tag}  ${t.replace(/^[\d.]+ /, '')}`; faint.set(k, [...(faint.get(k) || []), `${r.brand}/${r.theme} ${t.split(' ')[0]}`]); }
if (faint.size) text.push('', 'CONTRAST IN EXAMPLES (to look at, not failures)', ...[...faint].map(([k, v]) => `${k}  [${v.length > 5 ? `${v.slice(0, 5).join(', ')} +${v.length - 5}` : v.join(', ')}]`));
const advised = report.pages.filter((r) => r.advice.length);
if (advised.length) text.push('', 'ADVICE (to look at, not failures)', ...advised.flatMap((r) => [`${r.tag} @${r.w}`, ...r.advice.map((t) => `  ${t}`)]));
writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 1));
writeFileSync(join(OUT, 'summary.txt'), text.join('\n') + '\n');
console.log(text.slice(0, 80).join('\n'));
if (text.length > 80) console.log(`... ${text.length - 80} more lines`);
console.log(`\n${join(OUT, 'summary.txt')}`);
stop(broken.length || groups.size || crashed ? 1 : 0);
