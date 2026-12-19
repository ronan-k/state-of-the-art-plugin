// Brand board: fills themes/board.html with one small, believable refund-desk screen built
// from real kit components, and plays a strip of motion so the brand's timing can be seen.
// Nothing here branches on the brand. Words come from the brand's `desk` sample in brand.js;
// every visual difference comes from tokens.
import { VgElement, define, html, css, formatMoney } from '../core/element.js';
import { icon } from '../core/icons.js';
import '../agent/index.js';
import '../presence/index.js';
import '../states/index.js';
import { setMotionSpeed, motionSpeed, tokenMs } from '../motion/index.js';
import { brands, brandInfo, initBrand, getBrand } from './brand.js';

initBrand();
const params = new URLSearchParams(location.search);
const info = brandInfo(getBrand());
const d = info.desk;
const money = (n) => formatMoney(n, d.currency, 'en');
const $ = (sel) => document.querySelector(sel);

/* ---------- the screen ---------- */

document.title = `${info.name}: brand board`;
$('[data-logo]').innerHTML = info.logoSvg;
$('[data-name]').textContent = info.name;
$('.bd-lockup').setAttribute('aria-label', `${info.name}, brand board`);
$('[data-desk]').textContent = d.desk;
$('[data-kicker]').textContent = `${d.caseId} · ${d.customer}`;
$('[data-title]').textContent = d.title;
$('[data-lede]').textContent = d.lede;

const track = $('#bd-track');
track.label = `the refund for ${d.order}`;
track.steps = [
  { id: 's1', label: `Read ${d.caseId.toLowerCase()}`, tool: 'tickets.get', tier: 'read', status: 'done' },
  { id: 's2', label: `Check ${d.order}`, tool: 'orders.get', tier: 'read', status: 'done' },
  { id: 's3', label: 'Label the case', tool: 'tickets.label', tier: 'write', status: 'done' },
  { id: 's4', label: `Refund ${money(d.amount)}`, tool: 'refunds.create', tier: 'costly', status: 'waiting' },
  { id: 's5', label: 'Email the confirmation', tool: 'mail.send', tier: 'costly', status: 'pending' },
  { id: 's6', label: 'Close the case', tool: 'tickets.close', tier: 'write', status: 'pending' },
];
track.selected = 's4';

$('#bd-activity').label = `Waiting for you to approve the refund of ${money(d.amount)}`;

$('#bd-approval').approval = {
  id: 'apr_7f3k', title: `Refund ${money(d.amount)} to ${d.customer}`, tier: 'costly', tool: 'refunds.create',
  toolLabel: `Send money back through Finance, to the card used for ${d.order}`,
  consequence: 'Money leaves the account at once. Only Finance can reverse a refund.',
  args: { order: d.order, item: d.item, amount: d.amount, reason: 'damaged' },
  fields: [
    { name: 'amount', label: 'Amount', type: 'number', min: 0.01, max: d.amount },
    { name: 'reason', label: 'Reason', type: 'select', options: [{ value: 'damaged', label: 'Arrived damaged' }, { value: 'late', label: 'Arrived late' }, { value: 'wrong', label: 'Wrong item' }] },
  ],
  expiresAt: Date.now() + 5 * 60000, status: 'pending',
};

const now = Date.now();
Object.assign($('#bd-r1'), { action: `Labelled ${d.caseId.toLowerCase()} as “Damaged in transit”`, target: d.caseId, at: now - 40000, undoUntil: now + 8 * 60000 });
Object.assign($('#bd-r2'), { action: `Checked ${d.order}`, target: d.item, at: now - 95000, href: '#order' });
$('#bd-r2').addEventListener('vg-open', (e) => e.preventDefault());

Object.assign($('#bd-budget'), { spent: { ms: 96000, cost: 0.42 }, limit: { ms: 300000, cost: 2 }, currency: d.currency });

$('[data-foot]').textContent = `Brand board · ${info.personality}`;
$('[data-brands]').innerHTML = brands.map((b) => {
  const q = new URLSearchParams(params);
  q.set('brand', b.id);
  return `<a href="?${q}" ${b.id === info.id ? 'aria-current="page"' : ''}>${b.name}</a>`;
}).join('');

/* ---------- controls: every button weight, a field, the tier tags ---------- */

class BdControls extends VgElement {
  static styles = css`
    :host { display: block; }
    form { display: grid; gap: var(--vg-s-5); }
    label { display: grid; gap: var(--vg-s-2); }
    .rowx { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); align-items: center; }
    .tiers { display: flex; flex-wrap: wrap; gap: var(--vg-s-3); align-items: center; padding-top: var(--vg-s-5); border-top: var(--vg-border); }
    .hint { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
  `;
  render() {
    return html`
      <form data-submit="onSend" novalidate>
        <label><span class="caps">Subject</span>
          <input class="field" name="subject" value="About ${d.order}" autocomplete="off"></label>
        <label><span class="caps">Note to ${d.customer}</span>
          <textarea class="field" name="note" rows="2" placeholder="Add a line in your own words"></textarea></label>
        <div class="rowx">
          <button class="btn btn-primary" type="submit">${icon('send', 14)} Send reply</button>
          <button class="btn" type="button">Save draft</button>
          <button class="btn btn-ghost" type="button">Discard</button>
        </div>
        <div class="rowx">
          <button class="btn btn-danger btn-sm" type="button">Close without refund</button>
          <button class="btn btn-sm" type="button">${icon('user', 14)} Hand off</button>
          <button class="btn btn-sm" type="button" disabled>Reopen</button>
        </div>
        <div class="tiers" aria-label="Risk tiers">
          <span class="tier" data-tier="read">Read only</span>
          <span class="tier" data-tier="write">Reversible</span>
          <span class="tier" data-tier="costly">Needs approval</span>
          <span class="hint">How hard an action is to take back</span>
        </div>
      </form>`;
  }
  onSend(e) { e.preventDefault(); }
}
define('bd-controls', BdControls);

/* ---------- type specimen ---------- */

class BdType extends VgElement {
  static styles = css`
    :host { display: block; }
    dl { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--vg-s-5); }
    dt { display: flex; justify-content: space-between; gap: var(--vg-s-4); margin-bottom: var(--vg-s-2); }
    dt .fam { font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    .display {
      font: var(--vg-heading-weight, 650) var(--vg-text-2xl) / 1.05 var(--vg-font-display);
      letter-spacing: var(--vg-heading-tracking, -0.015em); text-transform: var(--vg-heading-transform, none);
      text-shadow: var(--vg-heading-shadow, none); overflow-wrap: anywhere;
    }
    .body { color: var(--vg-fg-2); }
    .data { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); font-size: var(--vg-text-md); }
    .labels { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); }
  `;
  render() {
    const f = info.fonts;
    return html`
      <dl>
        <div><dt><span class="caps">Display</span><span class="fam mono">${f.display}</span></dt>
          <dd class="display">${info.name}</dd></div>
        <div><dt><span class="caps">Text</span><span class="fam mono">${f.body}</span></dt>
          <dd class="body">We are sorry about ${d.item.toLowerCase()}. ${money(d.amount)} is on its way back to your card.</dd></div>
        <div><dt><span class="caps">Data</span><span class="fam mono">${f.mono}</span></dt>
          <dd class="data mono"><span>14:02:37</span><span>${d.order}</span><span>${money(d.amount)}</span></dd></div>
        <div><dt><span class="caps">Label</span><span class="fam mono">.caps</span></dt>
          <dd class="labels"><span class="caps">Needs approval</span><span class="caps">While you were away</span></dd></div>
      </dl>`;
  }
}
define('bd-type', BdType);

/* ---------- motion strip ---------- */

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class BdMotion extends VgElement {
  static styles = css`
    :host { display: block; container-type: inline-size; }
    .head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-3) var(--vg-s-6); margin-bottom: var(--vg-s-6); }
    .head h2 { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    .head .spec { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .head .btn { margin-left: auto; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--vg-s-7); align-items: start; }
    .cell { display: grid; gap: var(--vg-s-4); align-content: start; min-width: 0; min-height: 132px; }
    .cell > .caps { padding-bottom: var(--vg-s-3); border-bottom: var(--vg-border); }
    .big { font: var(--vg-heading-weight, 650) var(--vg-text-2xl) / 1.1 var(--vg-font-display); font-variant-numeric: tabular-nums; }
    .sub { font-size: var(--vg-text-xs); color: var(--vg-fg-3); }
    .details { padding-top: var(--vg-s-3); font-size: var(--vg-text-sm); color: var(--vg-fg-2); display: grid; gap: var(--vg-s-1); }
    .details b { color: var(--vg-fg); font-weight: 600; }
    vg-presence-list { --vg-presence-gap: var(--vg-s-3); }
    .item {
      display: flex; align-items: center; gap: var(--vg-s-4); min-height: var(--vg-control-h-sm);
      padding: var(--vg-s-2) var(--vg-s-4); font-size: var(--vg-text-sm);
      background: var(--vg-surface-2); border-radius: var(--vg-radius-sm); border-left: 3px solid var(--vg-write);
    }
    .item[data-tier="costly"] { border-left-color: var(--vg-costly); }
    .item[data-tier="read"] { border-left-color: var(--vg-read); }
    .item .t { color: var(--vg-fg-3); font-size: var(--vg-text-2xs); }
    .press { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); align-items: center; }
    vg-swap { --vg-swap-justify: center; }
    vg-swap span { display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    /* The strip presses its own button for the demo; this mirrors .btn:active in the base sheet. */
    .btn.pressed {
      transform: translate(var(--vg-press-x, 0px), var(--vg-press-y, 0px)) scale(var(--vg-press-scale, 0.97));
      box-shadow: var(--vg-btn-shadow-active, var(--vg-btn-shadow, none)); filter: var(--vg-press-filter, none);
    }
    @container (max-width: 760px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @container (max-width: 380px) { .grid { grid-template-columns: minmax(0, 1fr); } .cell { min-height: 0; } }
  `;

  render() {
    const m = info.motion;
    return html`
      <div class="head">
        <h2>Motion: ${m.personality.toLowerCase()}</h2>
        <span class="spec mono">${m.durations.join(' / ')} ms · overshoot ${m.overshoot.toLowerCase()}</span>
        <button class="btn btn-sm btn-primary" type="button" data-click="onPlay">${icon('play', 14)} Play motion</button>
      </div>
      <div class="grid">
        <div class="cell">
          <span class="caps">Open</span>
          <div><button class="btn btn-sm" type="button" aria-controls="bd-col">${icon('chevron-down', 14)} Order details</button></div>
          <vg-collapse id="bd-col"><div class="details">
            <span><b>${d.item}</b></span><span>${d.order} · ${d.customer}</span><span class="mono">${money(d.amount)} · card ending 4417</span>
          </div></vg-collapse>
        </div>
        <div class="cell">
          <span class="caps">Count</span>
          <vg-number class="big" id="bd-num" format="currency" currency="${d.currency}" locale="en" value="${Math.round(d.amount * 300) / 100}" digits="2" min-digits="2"></vg-number>
          <span class="sub">refunded today, 3 cases</span>
        </div>
        <div class="cell">
          <span class="caps">Arrive and leave</span>
          <vg-presence-list id="bd-list" role="list" data-keep>
            <div class="item" role="listitem" data-tier="read"><span class="t mono">14:01</span><span class="truncate">Checked ${d.order}</span></div>
            <div class="item" role="listitem" data-tier="write"><span class="t mono">14:02</span><span class="truncate">Labelled the case</span></div>
          </vg-presence-list>
        </div>
        <div class="cell">
          <span class="caps">Press and confirm</span>
          <div class="press">
            <button class="btn" type="button" id="bd-save" data-click="onSave">
              <vg-swap id="bd-swap" value="idle"><span data-value="idle">Save note</span><span data-value="done">${icon('check', 14)} Saved</span></vg-swap>
            </button>
          </div>
          <span class="sub">${m.press}</span>
        </div>
      </div>`;
  }

  connected() {
    this._n = 0;
    // Once, shortly after load, so the brand's timing is seen without asking.
    if (params.get('autoplay') !== '0') setTimeout(() => this.play(), 500);
  }

  onPlay() { this.play(); }
  onSave() { this._saved(); }

  async _saved() {
    const swap = this.$('#bd-swap');
    swap.value = 'done';
    await wait(1400 / motionSpeed());
    swap.value = 'idle';
  }

  _row(tier, label) {
    const el = document.createElement('div');
    el.className = 'item';
    el.setAttribute('role', 'listitem');
    el.dataset.tier = tier;
    const t = document.createElement('span');
    t.className = 't mono';
    t.textContent = `14:0${3 + (this._n % 6)}`;
    const s = document.createElement('span');
    s.className = 'truncate';
    s.textContent = label;
    el.append(t, s);
    return el;
  }

  /** One pass: open, count, add two rows and drop the oldest, press and confirm. */
  async play() {
    if (this._playing) return;
    this._playing = true;
    // Beats follow the brand's own tempo: a slow brand gets more room between steps.
    const beat = Math.max(260, tokenMs(this, '--vg-dur-3', 320) * 1.6);
    const col = this.$('#bd-col');
    const num = this.$('#bd-num');
    const list = this.$('#bd-list');
    const btn = this.$('#bd-save');
    this._n++;

    if (col.open) { col.open = false; await wait(beat); }
    col.open = true;
    await wait(beat);
    num.value = Math.round((Number(num.value) + d.amount) * 100) / 100;
    await wait(beat);
    while (list.children.length > 2) list.firstElementChild.remove();
    list.append(this._row('costly', `Refunded ${money(d.amount)}`), this._row('write', 'Emailed the confirmation'));
    await wait(beat * 1.5);
    list.firstElementChild?.remove();
    await wait(beat);
    btn.classList.add('pressed');
    await wait(Math.max(160, tokenMs(this, '--vg-dur-1', 120) * 1.5));
    btn.classList.remove('pressed');
    this._saved();
    await wait(beat);
    this._playing = false;
  }
}
define('bd-motion', BdMotion);

/* ---------- embedding: docs/themes.html drives boards through postMessage ---------- */

const strip = $('#bd-motion');
addEventListener('message', (e) => {
  if (e.source !== parent || parent === window) return;
  const m = e.data;
  if (!m || typeof m !== 'object' || m.vg == null) return;
  const root = document.documentElement;
  if (m.vg === 'play') strip.play();
  else if (m.vg === 'speed') setMotionSpeed(Number(m.value) || 1);
  else if (m.vg === 'theme' && (m.value === 'light' || m.value === 'dark')) root.dataset.theme = m.value;
  else if (m.vg === 'vars' && m.vars && typeof m.vars === 'object') {
    // "Make your own brand": custom properties written on this frame's root, nothing else.
    for (const name of [...root.style]) if (name.startsWith('--vg-')) root.style.removeProperty(name);
    for (const [name, value] of Object.entries(m.vars)) if (/^--vg-[\w-]+$/.test(name)) root.style.setProperty(name, String(value));
  }
});

if (parent !== window) {
  let last = 0;
  const report = () => {
    const value = Math.ceil(document.body.getBoundingClientRect().height);
    if (value === last) return;
    last = value;
    parent.postMessage({ vg: 'height', value, brand: info.id, part: params.get('part') || '' }, '*');
  };
  new ResizeObserver(report).observe(document.body);
  addEventListener('load', report);
}
