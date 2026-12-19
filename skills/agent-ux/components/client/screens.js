// Client screens: compositions of the client components in each brand's own world.
// Contract for the portfolio site:
//   import { screens } from './client/screens.js';
//   screens[i] = { id, title, caption, brand, theme, time, component, render(container) }
//   render(container) fills the container (the phone's screen area, e.g. a <vg-phone>), starts any live
//   demo and returns { stop() } to cancel the demo's timers.
import './phone.js';
import './app-bar.js';
import './assistant-sheet.js';
import './permission-ask.js';
import './agent-fill.js';
import './did-for-you.js';
import './case-tracker.js';
import './voice-mode.js';
import './not-sure.js';
import './human-handoff.js';
import './customer-receipt.js';
import './waiting.js';

const MIN = 60000;
const at = (y, mo, d, h, mi) => new Date(y, mo - 1, d, h, mi).getTime();

/** Create an element with JS properties (objects and arrays go in as properties, not attributes). */
function el(tag, props = {}, style = '') {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      e[k] = v;
    } else e[k] = v;
  }
  if (style) e.style.cssText = style;
  return e;
}

/** Fill the container with one full-height column. */
function frame(container, ...children) {
  const w = document.createElement('div');
  w.className = 'vg-client-screen';
  w.style.cssText = 'display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;position:relative;background:var(--vg-bg);color:var(--vg-fg)';
  w.append(...children.filter(Boolean));
  container.replaceChildren(w);
  return w;
}

/** A scroll area that takes the rest of the screen. */
function body(...children) {
  const b = document.createElement('div');
  b.style.cssText = 'flex:1 1 auto;min-height:0;overflow:auto;scrollbar-width:none;display:flex;flex-direction:column';
  b.append(...children.filter(Boolean));
  return b;
}

function timers() {
  const ids = [];
  return {
    later(fn, ms) { ids.push(setTimeout(fn, ms)); },
    stop() { ids.forEach(clearTimeout); ids.length = 0; },
  };
}

/* Trusted markup written here, for the app behind the Bonk sheet. Tokens only. */
const BONK_ORDER = `
  <div style="padding:4px 24px 0;display:grid;gap:14px">
    <p style="margin:0;font:700 var(--vg-text-xs)/1 var(--vg-font-display);letter-spacing:var(--vg-tracking-caps);text-transform:uppercase;color:var(--vg-fg-2)">Order #4821 · delivered 01:58</p>
    <h2 style="margin:0;font:var(--vg-heading-weight) var(--vg-text-2xl)/var(--vg-leading-tight) var(--vg-font-display);text-transform:uppercase">Your midnight haul</h2>
    <div style="background:var(--vg-surface);border:var(--vg-border);border-radius:calc(var(--vg-radius) * 2);box-shadow:var(--vg-shadow-raised);padding:6px 18px">
      ${[['2 × Chili Puffs, family bag', '€8.00'], ['1 × Fizz cola, 1.5 l', '€2.90'], ['Delivery at 2 am', '€0']].map(([a, b], i) => `
      <div style="display:flex;justify-content:space-between;gap:12px;padding:12px 0;${i ? 'border-top:var(--vg-border)' : ''};font-size:var(--vg-text-md)"><span>${a}</span><b style="font-variant-numeric:tabular-nums">${b}</b></div>`).join('')}
    </div>
  </div>`;

export const screens = [
  {
    id: 'bonk-assistant',
    title: 'Assistant',
    component: 'vg-assistant-sheet',
    brand: 'bonk', theme: 'light', time: '02:14',
    caption: 'At 2 am the customer types what went wrong in their own words. The assistant answers with what it actually saw.',
    render(container) {
      const t = timers();
      const back = document.createElement('div');
      back.innerHTML = BONK_ORDER;
      const scrim = el('div', {}, 'position:absolute;inset:0;background:rgb(0 0 0 / 0.28);z-index:1');
      const sheet = el('vg-assistant-sheet', {
        heading: 'Bonk assistant',
        messages: [{ role: 'agent', text: 'Hi Camille. Anything wrong with order #4821?' }],
        suggestions: [],
      }, 'position:absolute;left:0;right:0;bottom:0;z-index:2');
      frame(container, el('vg-app-bar', { brand: 'bonk', action: 'Help' }), back, scrim, sheet);
      t.later(() => { sheet.say('user', 'Both bags of Chili Puffs came flat. Like, pancake flat.'); }, 700);
      t.later(() => { sheet.state = 'thinking'; }, 1300);
      t.later(() => {
        sheet.state = 'idle';
        sheet.say('agent', 'Sorry about that. The rider’s photo shows them under a crate of soda. I can refund the two bags or send fresh ones.');
        sheet.suggestions = ['Refund the €8', 'Send fresh ones', 'Talk to a person'];
      }, 2500);
      return t;
    },
  },
  {
    id: 'fern-fill',
    title: 'Agent fill',
    component: 'vg-agent-fill',
    brand: 'fern', theme: 'light', time: '09:14',
    caption: 'The assistant fills the replacement form in front of the customer, says where each answer came from, and waits.',
    render(container) {
      const f = el('vg-agent-fill', {
        heading: 'A new night balm',
        lede: 'Check each line. Change anything you like.',
        fields: [
          { name: 'name', label: 'Name', value: 'Camille Durand', source: 'From your account' },
          { name: 'address', label: 'Deliver to', value: '14 rue des Lilas, 69003 Lyon', source: 'From box #4821' },
          { name: 'item', label: 'Replace', value: 'Night balm, lavender, 60 ml', source: 'From box #4821' },
          { name: 'what', label: 'What happened', type: 'textarea', value: 'The lid split in transit and the balm leaked onto the teas.', source: 'From your message at 09:12' },
        ],
        confirmLabel: 'Looks right, send it',
        speed: 18,
      });
      frame(container, el('vg-app-bar', { brand: 'fern', back: true }), body(f));
      setTimeout(() => f.play(), 60);
      return timers();
    },
  },
  {
    id: 'orvelle-tracker',
    title: 'Case tracker',
    component: 'vg-case-tracker',
    brand: 'orvelle', theme: 'light', time: '10:05',
    caption: 'A repair tracked like a fitting: each station named, the current one alive, the last update and who it came from.',
    render(container) {
      frame(container,
        el('vg-app-bar', { brand: 'orvelle', back: true }),
        body(el('vg-case-tracker', {
          heading: 'Your cardholder repair',
          eta: 'Thursday 7 January',
          etaLabel: 'Back with you by',
          reference: 'Commission 4821 · cognac calf',
          stations: [
            { label: 'Received at the workshop', at: '2 Dec' },
            { label: 'Inspected', detail: 'Stitch opened on one edge' },
            { label: 'Restitched by hand', detail: 'Inès, at the bench now' },
            { label: 'Final inspection' },
            { label: 'On its way to you' },
          ],
          current: 2,
          latest: { text: 'Inès matched the thread to the original. Stitching began this morning.', by: 'From the workshop log', at: '09:40' },
        })));
      return timers();
    },
  },
  {
    id: 'bonk-voice',
    title: 'Voice mode',
    component: 'vg-voice-mode',
    brand: 'bonk', theme: 'dark', time: '02:13',
    caption: 'Spoken, not typed. Key words light up as they are understood, and each one turns into an action you can see.',
    render(container) {
      const v = el('vg-voice-mode', {
        heading: 'Bonk assistant',
        transcript: 'My Chili Puffs showed up squashed again. Can you refund the two bags and pack snacks on top next time?',
        keywords: ['Chili Puffs', 'squashed', 'refund the two bags', 'snacks on top'],
        actions: [
          { label: 'Found order #4821: 2 bags of Chili Puffs', at: 6, icon: 'search', note: 'Delivered at 01:58' },
          { label: 'Refund €8 to your card', at: 13, needsYes: true },
          { label: 'Note for riders: snacks on top', at: 19, icon: 'edit', note: 'Saved to your account, undo any time' },
        ],
        pace: 150,
      });
      v.style.flex = '1 0 auto';
      frame(container, body(v));
      setTimeout(() => v.play(), 60);
      return { stop() { clearTimeout(v._t); } };
    },
  },
  {
    id: 'overprint-feed',
    title: 'What it did',
    component: 'vg-did-for-you',
    brand: 'overprint', theme: 'light', time: '10:40',
    caption: 'Every action, in plain sentences, grouped by day. A receipt behind each one and Undo while it still works.',
    render(container) {
      const now = at(2026, 12, 19, 10, 40);
      frame(container,
        el('vg-app-bar', { brand: 'overprint', heading: 'Your account', back: true }),
        body(el('vg-did-for-you', {
          now,
          items: [
            { id: 'a1', at: now - 88 * MIN, text: 'Reprinted Issue 14, “Night buses”, and posted it to you', icon: 'print', href: '#receipt-a1', noUndoReason: 'Already printed', detail: 'Tracked letter, usually 2 to 4 days' },
            { id: 'a2', at: now - 89 * MIN, text: 'Refunded this month,', amount: 12, icon: 'coin', tone: 'write', href: '#receipt-a2', undoUntil: now + 22 * MIN },
            { id: 'a3', at: now - 90 * MIN, text: 'Changed your address to 8 Dock Lane, Leeds', icon: 'home', href: '#receipt-a3', undoUntil: now + 6 * 1440 * MIN },
            { id: 'a4', at: now - 17 * 60 * MIN, text: 'Moved your renewal to 2 January', icon: 'calendar', href: '#receipt-a4', status: 'undone' },
          ],
        })));
      return timers();
    },
  },
  {
    id: 'segfault-waiting',
    title: 'Waiting',
    component: 'vg-waiting',
    brand: 'segfault', theme: 'dark', time: '16:22',
    caption: 'A wait with steps the customer understands. The last step is theirs: no credit is issued without their yes.',
    render(container) {
      const w = el('vg-waiting', {
        heading: 'Working out your downtime credit',
        lede: 'fra-2 was down for 37 hours. Your plan credits every hour past the first 4.',
        steps: [
          { label: 'Matching the outage to bm-xl-17', detail: '14 Dec 03:10 to 15 Dec 16:10' },
          { label: 'Counting hours past your limit', detail: '33 hours' },
          { label: 'Applying it to invoice INV-4821', detail: 'Credit of €84' },
          { label: 'Waiting for your yes' },
        ],
        note: 'No money moves until you approve the amount.',
        pace: 1100,
      });
      w.style.flex = '1 0 auto';
      frame(container, el('vg-app-bar', { brand: 'segfault', back: true }), body(w));
      setTimeout(() => w.play(), 60);
      return { stop() { clearTimeout(w._t); } };
    },
  },
  {
    id: 'bonk-permission',
    title: 'Permission',
    component: 'vg-permission-ask',
    brand: 'bonk', theme: 'light', time: '02:15',
    caption: 'Money moves only after a yes. The question says what happens, to whom, how much, and whether it can be taken back.',
    render(container) {
      frame(container,
        el('vg-app-bar', { brand: 'bonk', back: true }),
        body(el('vg-permission-ask', {
          heading: 'Refund your Chili Puffs?',
          amount: 8, currency: 'EUR',
          what: 'We send the money back and add a free bag to your next order',
          to: 'Your Visa ending 4410',
          undo: 'Yes, for 30 minutes after you approve',
          approveLabel: 'Yes, refund me',
        })));
      return timers();
    },
  },
  {
    id: 'fern-not-sure',
    title: 'Not sure',
    component: 'vg-not-sure',
    brand: 'fern', theme: 'dark', time: '21:40',
    caption: 'When a request could mean more than one thing, the assistant says what it understood and lets the customer choose.',
    render(container) {
      frame(container,
        el('vg-app-bar', { brand: 'fern', back: true }),
        body(el('vg-not-sure', {
          heading: 'Which would help most?',
          heard: 'The balm jar came cracked, can you sort the whole box out?',
          understood: 'Your night balm arrived broken. “The whole box” could mean one of these:',
          options: [
            { id: 'balm', title: 'Send a new night balm', detail: 'Free, posted this week', icon: 'refresh' },
            { id: 'refund', title: 'Refund the box, €24', detail: 'Back on your card, keep the teas', icon: 'coin' },
            { id: 'box', title: 'Send the whole box again', detail: 'Teas and balm, posted this week', icon: 'box' },
          ],
        })));
      return timers();
    },
  },
  {
    id: 'base-tracker',
    title: 'Case tracker',
    component: 'vg-case-tracker',
    brand: 'base', theme: 'light', time: '14:30',
    caption: 'A replacement desk lamp, followed from the yes to the door, with the last real scan rather than a guess.',
    render(container) {
      frame(container,
        el('vg-app-bar', { brand: 'base', back: true, action: 'Help' }),
        body(el('vg-case-tracker', {
          heading: 'Your new desk lamp',
          eta: 'Tuesday 22 December',
          etaLabel: 'Carrier estimate',
          reference: 'Order #4821 · ceramic lamp, sand',
          stations: [
            { label: 'Replacement approved', detail: 'You said yes', at: '14:02' },
            { label: 'Packed at the warehouse', at: '17:45' },
            { label: 'With the carrier', detail: 'Scanned in Lyon' },
            { label: 'Out for delivery' },
            { label: 'Delivered' },
          ],
          current: 2,
          latest: { text: 'The carrier scanned your parcel in Lyon. Keep the broken lamp: no return needed.', by: 'Your assistant', at: '08:15' },
          note: 'Not there by Wednesday? Your assistant will ask you before it orders another one.',
        })));
      return timers();
    },
  },
  {
    id: 'orvelle-handoff',
    title: 'Human handoff',
    component: 'vg-human-handoff',
    brand: 'orvelle', theme: 'light', time: '10:12',
    caption: 'Handing over to a person: who, how long, and everything they will already know so nobody repeats themselves.',
    render(container) {
      frame(container,
        el('vg-app-bar', { brand: 'orvelle', back: true }),
        body(el('vg-human-handoff', {
          person: { name: 'Inès', role: 'Leather artisan at the Orvelle workshop' },
          wait: 'About 6 minutes',
          summary: [
            'Your cardholder, commission 4821, cognac calf',
            'The saddle stitch opened along one edge after three weeks',
            'You would rather have it repaired than replaced',
          ],
          kept: 14,
        })));
      return timers();
    },
  },
  {
    id: 'bonk-receipt',
    title: 'Receipt',
    component: 'vg-customer-receipt',
    brand: 'bonk', theme: 'light', time: '02:16',
    caption: 'What the customer keeps: the amount, a reference, an honest arrival estimate and how long Undo stays open.',
    render(container) {
      const now = at(2026, 12, 19, 2, 16);
      frame(container,
        el('vg-app-bar', { brand: 'bonk', back: true }),
        body(el('vg-customer-receipt', {
          heading: 'Refund sent', amount: 8, currency: 'EUR',
          what: 'For 2 bags of Chili Puffs that arrived flat. A free bag rides along with your next order.',
          method: 'Visa ending 4410', arrives: 'Usually 3 to 5 working days',
          at: String(now - 1 * MIN), reference: 'BNK-4821-R1',
          undoUntil: String(now + 28 * MIN), now,
        })));
      return timers();
    },
  },
];
