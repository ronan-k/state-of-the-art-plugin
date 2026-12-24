// What the two brand pages share: the live screen of real parts, the kinetic scene, the packs read as tokens.
// docs/themes.js wears the shipped brands on it, docs/brand.js the brand being made.
import { copyText, highlight, $ } from './lib.js';
import { brands } from '../themes/brand.js';
import { readBases } from './brand-core.js';

const text = (p) => fetch(new URL(`../${p}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.text(); });

/** The kit's defaults and every shipped pack, as token maps (see readBases). */
export async function loadBases() {
  const ids = brands.map((b) => b.id).filter((id) => id !== 'base');
  const [tokens, motion, ...packs] = await Promise.all([text('tokens/tokens.css'), text('motion/motion.css'), ...ids.map((id) => text(`themes/${id}.css`))]);
  return readBases({ tokens, motion, packs: Object.fromEntries(ids.map((id, i) => [id, packs[i]])) });
}

export const CHOREO_LINES = {
  base: 'A hairline is drawn from the word to its target, a dot runs along it.', bonk: 'Words are thrown, squash and hit with stars. The phone jolts.',
  orvelle: 'A needle sews a row of stitches, then the word is written by hand.', segfault: 'The word glitches out and is typed at its target.',
  overprint: 'A paper cut-out slid flat, then stamped off register.', fern: 'The word comes apart into petals that drift and re-form.',
  wobble: 'A trampoline, a high arc, a jelly squish.', atlas: 'Taxi, take-off behind a tiny plane, a lit runway.',
  lapcount: 'Your words are recorded, cut into clips, and slid along a timeline.',
};

/* ---------- frames ---------- */

const HEAD = (worn, extra) => `<!doctype html><html lang="en" data-vg-locale="fr-FR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="../tokens/tokens.css"><link rel="stylesheet" href="../motion/motion.css"><link rel="stylesheet" href="../themes/scoped.css"><style id="pack">${worn.css || ''}</style>
<style>*,*::before,*::after{box-sizing:border-box}html,body{margin:0}${extra}</style></head><body data-vg-brand="${worn.id}" data-vg-theme="${worn.theme}">`;

/**
 * A frame that wears a brand. `worn`: { id, css, theme }; css is empty for a shipped brand (scoped.css has it).
 * It reports its height by being measured: same origin, no messages. `doc` puts it inside another frame.
 */
export function stageFrame(title, worn, css, body, { onHeight, onLoad, doc: owner = document } = {}) {
  const el = owner.createElement('iframe');
  el.className = 'l-frame';
  el.title = title;
  el.addEventListener('load', () => {
    const doc = el.contentDocument;
    if (!doc?.body?.dataset.vgBrand) return;
    onLoad?.(el);
    const box = doc.body.firstElementChild;
    const size = () => onHeight?.(Math.ceil(box.getBoundingClientRect().height));
    new el.contentWindow.ResizeObserver(size).observe(box);
    size();
    el.setAttribute('data-ready', '');
  });
  el.srcdoc = HEAD(worn, css) + body;
  return el;
}

/** Put a brand on a frame. Every sheet it needs is already there, so the change is one repaint. */
export function wear(el, { id, css = '', theme }) {
  const doc = el?.contentDocument;
  const style = doc?.getElementById('pack');
  if (!style) return;
  if (style.textContent !== css) style.textContent = css;
  if (theme && doc.body.dataset.vgTheme !== theme) doc.body.dataset.vgTheme = theme;
  if (doc.body.dataset.vgBrand !== id) doc.body.dataset.vgBrand = id;
}

/* ---------- the screen of parts ---------- */

export const PARTS_CSS = `
  .st{container-type:inline-size;padding:var(--vg-s-6) var(--vg-s-6) 0}
  .grid{display:grid;gap:var(--vg-s-6);padding-bottom:104px}
  .col{display:grid;gap:var(--vg-s-6);align-content:start;min-width:0}
  @container (min-width:720px){.grid{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:var(--vg-s-7)}}
  .kick{margin:0 0 var(--vg-s-3);font:var(--vg-caps-weight) var(--vg-text-2xs)/1.3 var(--vg-caps-font,var(--vg-font-sans));letter-spacing:var(--vg-tracking-caps);text-transform:var(--vg-caps-transform);color:var(--vg-fg-3)}
  h1{margin:0 0 var(--vg-s-6);font:var(--vg-heading-weight) var(--vg-text-2xl)/var(--vg-leading-tight) var(--vg-font-display);letter-spacing:var(--vg-heading-tracking);text-transform:var(--vg-heading-transform);text-shadow:var(--vg-heading-shadow,none);overflow-wrap:anywhere}
  .lift{filter:var(--vg-raise-filter,none)}
  #m2{margin-bottom:var(--vg-s-5)}
  .who{display:flex;align-items:center;gap:var(--vg-s-4);margin:0 0 var(--vg-s-6);padding-bottom:var(--vg-s-5);border-bottom:var(--vg-border);font:var(--vg-heading-weight) var(--vg-text-lg)/1.2 var(--vg-font-display);letter-spacing:var(--vg-heading-tracking);text-transform:var(--vg-heading-transform)}
  .who[hidden]{display:none}
  .who svg{display:block;width:24px;height:24px;color:var(--vg-ink)}
  #scene iframe{display:block;width:100%;height:860px;border:0}
  @container (min-width:720px){.grid[data-scene] .b{grid-column:1/-1;grid-row:2}}
  @container (min-width:1080px){.grid[data-scene]{padding-bottom:var(--vg-s-7);grid-template-columns:minmax(0,1fr) minmax(0,1.12fr) minmax(0,1.05fr)}.grid[data-scene] .b{grid-column:2;grid-row:1}}`;

const CHAT = `<vg-message id="m1" role="user"></vg-message>
<vg-message id="m2" role="agent" author="Refund agent"></vg-message>
<vg-prompt-input label="Message the refund agent" placeholder="Ask about this order"></vg-prompt-input>`;
/** The screen: approval, receipt, steps, two messages, composer, toast. `scene` leaves room for the kinetic scene (#scene). */
export const parts = ({ scene = false } = {}) => `<div class="st"><p class="who" hidden><span id="logo"></span><span id="who"></span></p><p class="kick" id="kick"></p><h1 id="title"></h1>
<div class="grid"${scene ? ' data-scene' : ''}><div class="col"><vg-approval id="ap" class="lift" enforced-by="Finance API" approve-label="Approve refund"></vg-approval>
<vg-receipt id="rc" class="lift" tier="write" agent="Refund agent"></vg-receipt></div>
<div class="col b"><vg-steps id="steps" class="lift"></vg-steps>
${CHAT}</div>${scene ? '<div class="col" id="scene"></div>' : ''}</div></div>
<script type="module">
  import '../agent/approval.js'; import '../agent/receipt.js'; import '../agent/steps.js'; import '../chat/message.js'; import '../chat/prompt-input.js';
  import { toasts } from '../states/toaster.js';
  import { formatMoney } from '../core/element.js';
  const $ = (id) => document.getElementById(id);
  const now = Date.now();
  // The case on screen. desk: a brand's sample case (themes/brand.js); title: the heading; name and logo: the lockup, left out when absent.
  window.fill = ({ desk: d, title = d.title, name = '', logo = '' }) => {
    const money = formatMoney(d.amount, d.currency);
    $('kick').textContent = d.desk + ' · ' + d.caseId;
    $('title').textContent = title;
    $('who').textContent = name; $('logo').innerHTML = logo; $('who').parentElement.hidden = !name;
    $('ap').approval = { id: d.caseId, title: 'Refund ' + money + ' to ' + d.customer, tier: 'costly', tool: 'refunds.create', toolLabel: 'Money goes back to the card used for ' + d.order,
      consequence: 'Only Finance can reverse a refund.', args: { order: d.order.replace(/^order /, ''), amount: d.amount }, fields: [{ name: 'amount', label: 'Amount in euros', type: 'number', min: 0.01, max: d.amount }], expiresAt: now + 3600000, status: 'pending' };
    $('rc').action = 'Labelled the case “Refund in full”'; $('rc').target = d.caseId; $('rc').at = now; $('rc').undoUntil = now + 1800000;
    $('steps').steps = [
      { id: 's1', label: 'Read the case and its notes', tool: 'tickets.get', tier: 'read', status: 'done', durationMs: 800 },
      { id: 's4', label: 'Text the customer', tool: 'sms.send', tier: 'write', status: 'failed', error: 'The number is not in service.' },
      { id: 's3', label: 'Match the payment', tool: 'payments.find', tier: 'read', status: 'running', startedAt: now - 4000 },
      { id: 's5', label: 'Refund ' + money, tool: 'refunds.create', tier: 'costly', status: 'waiting' }];
    $('m1').text = 'Refund ' + d.order + ' in full, then tell ' + d.customer.split(' ')[0] + '.';
    $('m2').text = 'I checked ' + d.order + ' and your policy allows a full refund. I need your approval for the ' + money + '.';
    $('m1').at = now - 90000; $('m2').at = now - 60000;
  };
  // Straight into the queue: a preview does not speak over the page.
  // Beside a scene the free room is under the first column.
  document.body.append(Object.assign(document.createElement('vg-toaster'), $('scene') ? { placement: 'bottom-start' } : {}));
  // On replay only, and it leaves by itself: on a phone it lies over the approval.
  let id;
  const pop = () => { if (id) toasts.dismiss(id); id = toasts.add({ message: 'Labelled “Refund in full”', tone: 'success', duration: 5000, action: { label: 'Undo', onAction() {} } }); };
  window.replay = () => { pop(); for (const el of document.querySelectorAll('.lift')) { const s = getComputedStyle(document.body); el.animate([{ opacity: 0, transform: 'translateY(' + (s.getPropertyValue('--vg-enter-distance').trim() || '0px') + ')' }, { opacity: 1, transform: 'none' }], { duration: parseFloat(s.getPropertyValue('--vg-dur-3')) || 0, easing: s.getPropertyValue('--vg-ease-out').trim() || 'ease-out' }); } };
<\/script></body></html>`;

/* ---------- the kinetic scene ---------- */

/** `brand` forces a choreography; without it the scene plays the one of the brand the frame wears. */
export const sceneFrame = (title, worn, { brand = '', ...opts } = {}) => stageFrame(title, worn, 'vg-kinetic-scene{display:block}',
  `<vg-kinetic-scene${brand ? ` brand="${brand}"` : ''}></vg-kinetic-scene><script type="module" src="../kinetic/scene.js"><\/script></body></html>`, opts);
export const sceneOf = (el) => el?.contentDocument?.querySelector('vg-kinetic-scene');

/* ---------- code ---------- */

/** A black plate whose text can change in place: scroll position and focus stay. Returns set(code); set.copy(button) copies it. */
export function plate(host, label) {
  host.innerHTML = `<div class="l-code"><pre tabindex="0" role="group" aria-label="${label}"><code></code></pre><button class="l-copy" type="button" aria-label="Copy: ${label}">Copy</button></div>`;
  let code = '';
  const set = (next) => { if (next !== code) { code = next; $('code', host).innerHTML = highlight(next); } };
  set.copy = (btn) => copyText(code, btn);
  $('button', host).addEventListener('click', (e) => set.copy(e.currentTarget));
  return set;
}
