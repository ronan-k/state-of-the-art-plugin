#!/usr/bin/env node
// Screenshot a page at a true viewport size (headless Chrome will not open a window narrower than
// about 500 px, so tools/shot.sh cannot show a phone). Also prints console errors, failed requests
// and whether the page scrolls sideways.
//
//   node tools/cap.mjs <path-or-url> <out.png> [--w 390] [--h 844] [--full] [--dark] [--wait 2500]
//                      [--rm] [--eval "js expression"] [--click "css selector"] [--scale 1]
//
// <path> is relative to the repository, served on http://127.0.0.1:4173 (python3 tools/serve.py 4173 .).
// Exit code 1 when the page logged an error.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (name, d) => { const i = args.indexOf('--' + name); return i < 0 ? d : args[i + 1]; };
const on = (name) => args.includes('--' + name);
const [target, out] = args;
if (!target || !out) { console.error('usage: node tools/cap.mjs <path-or-url> <out.png> [--w 390] [--h 844] [--full] [--dark] [--wait 2500] [--rm] [--eval js] [--click sel]'); process.exit(2); }
const url = /^(https?|file):/.test(target) ? target : `http://127.0.0.1:4173/${target.replace(/^\//, '')}`;
const W = Number(flag('w', 1280));
const H = Number(flag('h', 900));
const wait = Number(flag('wait', 2500));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const profile = mkdtempSync(join(tmpdir(), 'cap-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-extensions', '--disable-component-update', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: profile } }); // Chrome's own temp files go when the profile goes
process.on('exit', () => chrome.kill());
// Chrome still writes to its profile while it closes: wait for it to be gone, or the folder comes back and the disk fills.
let closing = false;
const done = async (code) => {
  if (closing) return;
  closing = true;
  const gone = new Promise((r) => (chrome.exitCode !== null || chrome.signalCode ? r() : chrome.once('exit', r)));
  chrome.kill();
  const hard = setTimeout(() => chrome.kill('SIGKILL'), 3000);
  await gone;
  clearTimeout(hard);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  process.exit(code);
};
for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, (err) => { console.error(String(err?.message || err)); done(1); });
for (const e of ['SIGINT', 'SIGTERM']) process.on(e, () => done(130));
const timer = setTimeout(() => { console.error('timeout'); done(3); }, 60000);

const wsUrl = await new Promise((resolve) => {
  let buf = '';
  chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) resolve(m[1]); });
});
const port = new URL(wsUrl).port;
const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));

let seq = 0;
const pending = new Map();
const problems = [];
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result || msg.error); pending.delete(msg.id); return; }
  if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) problems.push(`console.${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)}`);
  if (msg.method === 'Runtime.exceptionThrown') problems.push(`exception: ${(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text).slice(0, 300)}`);
  if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400 && !/favicon/.test(msg.params.response.url)) problems.push(`${msg.params.response.status}: ${msg.params.response.url}`);
  if (msg.method === 'Network.loadingFailed' && !msg.params.canceled) problems.push(`failed request: ${msg.params.errorText}`);
});
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;

await send('Runtime.enable');
await send('Network.enable');
await send('Page.enable');
// Frames (previews) report their own errors too.
await send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: Number(flag('scale', 1)), mobile: W < 600 });
const media = [{ name: 'prefers-color-scheme', value: on('dark') ? 'dark' : 'light' }];
if (on('rm')) media.push({ name: 'prefers-reduced-motion', value: 'reduce' });
await send('Emulation.setEmulatedMedia', { features: media });
await send('Page.navigate', { url });
await sleep(wait);
if (flag('click')) { await evaluate(`document.querySelector(${JSON.stringify(flag('click'))})?.click()`); await sleep(900); }
if (flag('eval')) console.log('eval:', JSON.stringify(await evaluate(flag('eval'))));

const m = await evaluate('({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight })');
if (m.sw > m.cw + 1) problems.push(`page scrolls sideways: content ${m.sw}px in a ${m.cw}px viewport`);
let clip;
if (on('full')) {
  const height = Math.min(m.sh, 16000);
  await send('Emulation.setDeviceMetricsOverride', { width: W, height, deviceScaleFactor: Number(flag('scale', 1)), mobile: W < 600 });
  await sleep(700);
  clip = { x: 0, y: 0, width: W, height, scale: 1 };
}
const shot = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip } : {}) });
writeFileSync(out, Buffer.from(shot.data, 'base64'));
clearTimeout(timer);
for (const p of [...new Set(problems)]) console.log(p);
console.log(`saved ${out} (${W}x${on('full') ? Math.min(m.sh, 16000) : H}, page height ${m.sh})`);
done(problems.some((p) => /^(console\.error|exception|4\d\d|5\d\d|failed|page scrolls)/.test(p)) ? 1 : 0);
