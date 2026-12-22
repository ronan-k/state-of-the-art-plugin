// Runs one example of one part (or one block) inside the preview frame.
//   frame.html?c=vg-plan&ex=waiting&brand=bonk&theme=dark&rm=1&fit=card
// The page that embeds the frame learns its height and its errors through postMessage.
import { attrText, isRich } from './code.js';
import { keepStill } from './quiet.js';

const q = new URLSearchParams(location.search);
const embedded = parent !== window;
// Before any part or example is imported: what runs here must not move the page around it (`fit`: a card or a thumbnail).
if (embedded) keepStill(window, { preview: q.has('fit') });
const stage = document.getElementById('stage');
const fid = q.get('fid') || '';
const tell = (msg) => { if (parent !== window) parent.postMessage({ source: 'vg-frame', fid, ...msg }, location.origin); };

function fail(text) {
  const p = document.createElement('p');
  p.className = 'fr-error';
  p.textContent = text;
  stage.replaceChildren(p);
  tell({ type: 'error', text });
}

/* A file that did not arrive (the connection dropped, the server was busy) is not the example's fault:
   try again quietly, then say so with a way out instead of printing the browser's error. */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const attempt = Number(q.get('try')) || 0;
async function getJson(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url);
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
    } catch {}
    if (i >= 2) throw new Error('unreachable');
    await sleep(250 * (i + 1));
  }
}
function reloadWith(n) {
  const next = new URLSearchParams(location.search);
  if (n) next.set('try', String(n)); else next.delete('try');
  location.replace(`${location.pathname}?${next}`);
}
function unreachable(detail) {
  // A module that failed to load stays failed for the life of the page: only a fresh page can retry it.
  if (attempt < 2) { setTimeout(() => reloadWith(attempt + 1), 350 * (attempt + 1)); return; }
  console.warn('Preview did not load:', detail);
  const box = document.createElement('div');
  box.className = 'fr-failed';
  box.setAttribute('role', 'alert');
  box.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 12a8.500 8.500 0 1 0 2.600-6.100"/><path d="M3.500 4v4.200h4.200"/><path d="M12 8v4.500M12 15.800v.1"/></svg><strong>This preview did not load</strong><span>Its files did not arrive. Reload to try again.</span><button type="button">Reload the preview</button>';
  box.querySelector('button').addEventListener('click', () => reloadWith(0));
  delete stage.dataset.stage;
  stage.style.maxWidth = '';
  stage.replaceChildren(box);
  tell({ type: 'size', height: 260 });
  tell({ type: 'failed' });
}
addEventListener('error', (e) => tell({ type: 'error', text: e.message || 'Script error' }));
addEventListener('unhandledrejection', (e) => tell({ type: 'error', text: String(e.reason?.message || e.reason) }));
/* Messages from the page that embeds the frame, and only from it: same origin, and the window that holds this one.
     { type: 'vg-replay' }                               start again
     { type: 'vg-props-read', n }                        answered by { type: 'props', n, values, count }: what each prop of the part's first
                                                         element holds, { value } or { opaque: true } when it is not plain data; null when there is no element;
                                                         count: how many elements of the part the example has
     { type: 'vg-props-set', props: [[name, value]] }    set props the part declares; anything else is ignored */
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== parent || parent === window) return;
  if (e.data?.type === 'vg-replay') location.reload();
  else if (e.data?.type === 'vg-props-read') readProps(e.data.n);
  else if (e.data?.type === 'vg-props-set' && Array.isArray(e.data.props)) setProps(e.data.props);
});

/* ---------- props, for the playground of the part page ---------- */

let part = null;
let ran; // resolves once the example's scripts have run
const example = new Promise((r) => { ran = r; });

/** The part's first element: what `document.querySelector(tag)` finds in the pasted code too. Some examples make it a moment later. */
async function target() {
  await example;
  if (!part) return null;
  for (let i = 0; i < 12; i++) {
    const el = document.querySelector(part.tag);
    if (el && customElements.get(part.tag)) return el;
    await sleep(80);
  }
  return null;
}

/** Plain data survives JSON unchanged: no function, date, element or loop inside. */
function isPlain(v, seen = []) {
  if (v === null || v === undefined || typeof v === 'string' || typeof v === 'boolean') return true;
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v !== 'object' || seen.includes(v)) return false;
  const proto = Object.getPrototypeOf(v);
  if (!Array.isArray(v) && proto !== Object.prototype && proto !== null) return false;
  return Object.values(v).every((x) => isPlain(x, [...seen, v]));
}

async function readProps(n) {
  const el = await target();
  const values = el && Object.fromEntries(part.props.map((p) => {
    const v = el[p.name];
    return [p.name, isPlain(v) ? { value: v === undefined ? undefined : JSON.parse(JSON.stringify(v)) } : { opaque: true }];
  }));
  tell({ type: 'props', n, values, count: document.querySelectorAll(part.tag).length });
}

async function setProps(props) {
  const el = await target();
  if (!el) return;
  for (const [name, value] of props) {
    const p = part.props.find((x) => x.name === name);
    if (!p) continue;
    // The attribute first, as the copied code has it (a brand's or the part's CSS may read it), then the property if that was not enough.
    if (p.attr && !isRich(p)) {
      const text = attrText(p, value);
      if (text === null) el.removeAttribute(p.attr); else el.setAttribute(p.attr, text === true ? '' : text);
    }
    if (el[name] !== value) el[name] = value;
  }
}

async function run() {
  const block = q.get('block');
  const id = block || q.get('c');
  if (!id || !/^[a-z0-9-]+$/.test(id)) return fail('No part named in the address.');
  let data;
  try { data = await getJson(`data/${block ? 'blocks' : 'parts'}/${id}.json`); } catch (err) { return unreachable(err); }
  if (!data) return fail(`No data for ${id}. Run: node docs/build.mjs`);
  const want = q.get('ex');
  const ex = data.examples.find((e) => e.id === want) || (want ? null : data.examples.find((e) => e.card) || data.examples[0]);
  if (!ex) return fail(`${id} has no example${want ? ` “${want}”` : ''} yet.`);

  document.title = `${data.name}: ${ex.title}`;
  if (!block) part = data;
  stage.dataset.stage = ex.stage;
  if (ex.width && !q.get('fit')) stage.style.maxWidth = ex.width + 'px';

  const imports = [...(data.module ? ['../' + data.module] : []), ...ex.imports];
  if (ex.stage === 'phone') imports.push('../client/phone.js');
  try { await Promise.all(imports.map((src) => import(new URL(src, location.href).href))); } catch (err) {
    // A syntax or runtime error in a module is the example's to show; a fetch that failed is the network's.
    if (err instanceof TypeError && /fetch|import|load|module/i.test(err.message)) return unreachable(err.message);
    return fail(`Import failed: ${err.message}`);
  }

  const tpl = document.createElement('template');
  tpl.innerHTML = ex.body;
  if (embedded) for (const n of tpl.content.querySelectorAll('[autofocus]')) n.removeAttribute('autofocus');
  const scripts = [...tpl.content.querySelectorAll('script')];
  scripts.forEach((s) => s.remove());

  let host = stage;
  if (ex.stage === 'phone') {
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = '../themes/scoped.css';
    document.head.append(link);
    const phone = document.createElement('vg-phone');
    const brand = q.get('brand');
    if (brand) phone.setAttribute('brand', brand);
    phone.setAttribute('theme', q.get('theme') === 'dark' ? 'dark' : 'light');
    const fit = () => { phone.scale = Math.min(1, Math.max(0.3, Math.min((q.get('fit') ? innerHeight - 24 : 720) / 864, (innerWidth - 24) / 410))); };
    fit();
    addEventListener('resize', fit);
    // The screen: one column that scrolls, an app bar that keeps its height, the last part filling what is left.
    const screen = document.createElement('div');
    screen.className = 'fr-screen';
    phone.append(screen);
    stage.append(phone);
    // Control bars and readouts are about the example, not part of the screen: they sit under the phone.
    const aside = [...tpl.content.children].filter((n) => n.matches('.ex-bar, [data-nocode]:not(style)'));
    screen.append(tpl.content);
    stage.append(...aside);
    host = null;
  }
  if (host) host.append(tpl.content);
  for (const s of scripts) {
    const n = document.createElement('script');
    for (const a of s.attributes) n.setAttribute(a.name, a.value);
    n.textContent = s.textContent;
    n.async = false; // in the order they are written, as in a pasted page
    document.body.append(n);
  }
  const last = document.createElement('script');
  last.type = 'module';
  last.async = false;
  last.textContent = 'document.dispatchEvent(new Event("vg-example-ran"));';
  document.addEventListener('vg-example-ran', () => ran(), { once: true });
  setTimeout(ran, 4000); // a script that never arrives does not hold the props back
  document.body.append(last);

  const report = () => tell({ type: 'size', height: Math.ceil(stage.getBoundingClientRect().height) });
  new ResizeObserver(report).observe(stage);
  report();
  tell({ type: 'ready' });
}
run();
