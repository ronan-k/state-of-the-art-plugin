// One order number means one order, across the kit and its docs.
// ORDERS is the source of truth: change a number here first, then wherever the test points.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { worlds } from '../kinetic/worlds.js';
import { CASES } from '../kinetic/cases.js';
import { brands } from '../themes/brand.js';

const ROOT = new URL('../', import.meta.url);

/** The order each brand's world tells. `product` is how that product is recognised in a text; `label` is how the brand writes the number. */
const ORDERS = {
  base: { number: '4821', what: 'brass desk lamp, 84 EUR', amount: 84, product: /\blamp\b(?!shade)/i, label: '#4821' },
  bonk: { number: '5307', what: '2 bags of Chili Puffs, 8 EUR', amount: 8, product: /chili puffs/i, label: '#5307' },
  fern: { number: '2614', what: 'night balm, lavender, 50 ml, 24 EUR', amount: 24, product: /night balm/i, label: 'No. 2614' },
  orvelle: { number: '1188', what: 'cardholder, cognac calf, 420 EUR', amount: 420, product: /cardholder/i, label: 'Commission 1188' },
  overprint: { number: '3092', what: 'subscription, Issue 14, 12 EUR', amount: 12, product: /issue 14/i, label: 'Sub. 3092' },
  // Segfault's scene shows the account; its credit is written on invoice INV-7740.
  segfault: { number: '7740', what: 'credit for fra-2 on invoice INV-7740, 84 EUR', amount: 84, product: /fra-2|bm-xl-17/i, label: 'acct/8812' },
  wobble: { number: '4410', what: 'Gummy Bears, jumbo jar, 9 EUR', amount: 9, product: /gummy bears/i, label: 'Box #4410' },
  // Atlas Air has a booking reference instead of a number.
  atlas: { number: 'K7Q2XA', what: 'flight AT 482 to Lisbon, 129 EUR', amount: 129, product: /AT 482|lisbon flight/i, label: 'PNR K7Q2XA' },
  lapcount: { number: '7718', what: 'late-correction fee for lap 7, bib 218, 32 EUR', amount: 32, product: /\blap 7\b|late-correction fee/i, label: 'Entry #7718' },
};

/** Other orders that several files mention: whose they are, or what was ordered. Any number not listed here may appear in one file only. */
const OTHERS = {
  3987: 'Wall light, black', 4412: 'Extension cable, 3 m', 4655: 'Linen lampshade, large', 4792: 'Replacement bulb, warm white (pack of 2)',
  4830: 'Hugo Marchand, 46 EUR', 4844: 'Sofia Lindqvist', 4862: 'Nadia Benali', 4907: 'Bastien Leroy, 212.50 EUR',
  5077: 'Jonas Weber', 5163: '4 bulbs, 18 EUR', 6101: 'Tomás Echeverría-Larrañaga de la Fuente', 6103: 'refunded twice',
  6111: 'batch of refunds', 6112: 'batch of refunds', 6113: 'batch of refunds', 6114: 'batch of refunds', 6115: 'batch of refunds', 6116: 'batch of refunds',
};

const DIRS = ['registry/react', 'docs/blocks', 'docs/examples', 'agent', 'canvas', 'chat', 'client', 'core', 'genui', 'kinetic', 'motion', 'observe', 'presence', 'states', 'themes', 'demo'];
const FILES = ['README.md', 'CONVENTIONS.md', 'DESIGN.md', 'registry/README.md', 'docs/start.html', 'docs/start.js'];

function sources() {
  const out = [...FILES];
  for (const dir of DIRS) {
    for (const f of readdirSync(new URL(dir, ROOT), { recursive: true })) {
      // Files starting with "_" are private test pages and helpers, not something a reader sees.
      if (/\.(js|mjs|tsx|html|md)$/.test(f) && !/(^|\/)_/.test(f)) out.push(`${dir}/${f}`);
    }
  }
  return out.map((path) => ({ path, text: readFileSync(new URL(path, ROOT), 'utf8') }));
}

// How the kit writes an order: "#4821", "commission 1188", "No. 2614", "Sub. 3092", "INV-7740", "BNK-5307-R1", "order: 4821", "/orders/4821", a table row "id: '4821'".
const NUMBER = /(?:#|\b(?:orders?|commission|box|subscription|sub\.|no\.)\s+#?|\border['"]?:\s*['"]?#?|\/orders\/|\b(?:INV|BNK|RF|ORD)[-\u2011]|[{\s"]id"?:\s*['"])(\d{4})\b(?!-)|\b(?:BNK|RF|ORD)-(\d{4})(?=-)/gi;
const TICKET = /\b(tickets?|case|file|request|slip)\b[^#]{0,20}$/i;

/** Every order number in a text, with the line it is on. "#99xx" and "#98xx" are support tickets. */
export function orderMentions(text) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(NUMBER)) {
      const number = m[1] || m[2];
      if (/^9[89]/.test(number) || TICKET.test(line.slice(0, m.index))) continue;
      out.push({ number, line, at: i + 1, index: m.index });
    }
  });
  return out;
}

/** What is wrong with the orders in these files: one sentence per problem. */
export function storyProblems(files) {
  const problems = new Set();
  const known = Object.values(ORDERS);
  const elsewhere = new Map();
  for (const { path, text } of files) {
    for (const { number, line, at, index } of orderMentions(text)) {
      const own = known.find((o) => o.number === number);
      // The words around the number, up to the next record, so a table of orders on one line is read row by row.
      const from = Math.max(line.lastIndexOf('{', index), index - 90, 0);
      const close = line.indexOf('}', index);
      const near = line.slice(from, Math.min(close < 0 ? line.length : close, index + 90));
      for (const other of known) {
        if (other === own || !other.product.test(near) || near.includes(other.number)) continue;
        if (own?.product.test(near)) continue;
        if (!own && other === ORDERS.base) continue; // the lamp shop sells other lamps, under other numbers
        problems.add(`${path}:${at} #${number} is ${own ? own.what : OTHERS[number] || 'another order'}, but the text is about ${other.what} (#${other.number})`);
      }
      if (own === ORDERS.base && /ceramic|matte|floor lamp/i.test(near)) problems.add(`${path}:${at} #4821 is the brass desk lamp`);
      if (!own && !OTHERS[number]) elsewhere.set(number, (elsewhere.get(number) || new Set()).add(path));
    }
  }
  for (const [number, paths] of elsewhere) if (paths.size > 1) problems.add(`#${number} is in ${[...paths].join(', ')} but not in the table of orders`);
  return [...problems];
}

// How the kit writes money: "84 €", "84,00 €", "€84", "84 EUR", "84 euros", "amount: 84", "amount='84'".
const MONEY = /(?:€\s?|\bamount['"]?\s*[:=]\s*\{?['"]?)(\d+(?:[.,]\d{1,2})?)|(\d+(?:[.,]\d{1,2})?)(?:\s|&nbsp;|\\u00a0)?(?:€|EUR\b|euros?\b)/g;
const amountsIn = (text) => [...text.matchAll(MONEY)].map((m) => Number((m[1] || m[2]).replace(',', '.')));

/** Lines that write a brand's own order next to money, but never next to the amount of that order.
 *  The base brand is left out: its order is the kit's worked example, told with limits, fees and part refunds on the same line. */
export function amountProblems(files) {
  const problems = new Set();
  for (const { path, text } of files) {
    for (const { number, line, at } of orderMentions(text)) {
      const own = Object.values(ORDERS).find((o) => o.number === number);
      const amounts = own && own !== ORDERS.base ? amountsIn(line) : [];
      if (amounts.length && !amounts.includes(own.amount)) problems.add(`${path}:${at} #${number} is ${own.what}, but the line says ${amounts.join(', ')}`);
    }
  }
  return [...problems];
}

test('the table itself: one number per order', () => {
  const all = [...Object.values(ORDERS).map((o) => o.number), ...Object.keys(OTHERS)];
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(Object.keys(ORDERS).sort(), brands.map((b) => b.id).sort(), 'every brand has its order');
  for (const [id, o] of Object.entries(ORDERS)) {
    assert.ok(o.amount > 0, `${id}: the order pins its amount`);
    assert.ok(o.what.endsWith(`${o.amount} EUR`), `${id}: ${o.what}`);
  }
});

test('one order number, one order, in every kit and docs source', () => {
  assert.deepEqual(storyProblems(sources()), []);
});

test('a canonical order costs the same everywhere it is written with its price', () => {
  assert.deepEqual(amountProblems(sources()), []);
  const p = (text) => amountProblems([{ path: 'x.html', text }]).length;
  assert.equal(p("{ label: 'Applying it to invoice INV-7740', detail: 'Credit of €37' }"), 1);
  assert.equal(p("amount: 9.8, currency: 'EUR', order: 'order #5307'"), 1);
  assert.equal(p('<p>Order #5307: 9,80 € back to your card</p>'), 1);
  assert.equal(p("{ label: 'Applying it to invoice INV-7740', detail: 'Credit of €84' }"), 0);
  assert.equal(p('Order #5307, 8,00 € of 15,50 €'), 0);
});

test('the check does catch a number used twice', () => {
  const p = (text) => storyProblems([{ path: 'x.html', text }]).length;
  assert.equal(p('Found order #4821: 2 bags of Chili Puffs'), 1);
  assert.equal(p("value: 'Night balm, lavender', source: 'From box #4821'"), 1);
  assert.equal(p('reference="Order #4821 · ceramic lamp, sand"'), 1);
  assert.equal(p('reference="Commission 4821 · cardholder"'), 1);
  assert.equal(p('Found order #5307: 2 bags of Chili Puffs'), 0);
  assert.equal(p('Ticket #9912: Chili Puffs arrived flat'), 0);
  assert.equal(storyProblems([{ path: 'a', text: 'order #7001' }, { path: 'b', text: 'order #7001' }]).length, 1);
});

test('each brand keeps its number in the kinetic scene and in its desk sample', () => {
  for (const b of brands) {
    const o = ORDERS[b.id];
    assert.equal(worlds[b.id].order, o.label, `${b.id}: scene`);
    assert.equal(worlds[b.id].amount, o.amount, `${b.id}: scene amount`);
    assert.deepEqual(amountsIn(worlds[b.id].sentence), [o.amount], `${b.id}: the sentence says "${worlds[b.id].sentence}"`);
    assert.equal(worlds[b.id].items[0].price, o.amount, `${b.id}: price of the item the sentence names`);
    assert.ok(b.desk.order.includes(o.number), `${b.id}: desk sample says ${b.desk.order}`);
    assert.match(b.desk.item + ' ' + b.desk.title, o.product, `${b.id}: desk sample item`);
    assert.equal(b.desk.amount, o.amount, `${b.id}: desk sample amount`);
    // No use case of one brand shows another brand's number.
    for (const c of Object.values(CASES[b.id] || {})) {
      for (const other of Object.values(ORDERS)) if (other !== o) assert.ok(!c.order.includes(other.number), `${b.id}: ${c.order}`);
    }
  }
  assert.match(brands.find((b) => b.id === 'base').desk.item, /^brass desk lamp$/i);
});

test('client screens show the number of the brand they wear', () => {
  const src = readFileSync(new URL('client/screens.js', ROOT), 'utf8');
  const parts = src.split(/\n {4}id: '/).slice(1);
  assert.ok(parts.length >= 11);
  for (const part of parts) {
    const brand = /brand: '(\w+)'/.exec(part)[1];
    for (const { number } of orderMentions(part)) assert.equal(number, ORDERS[brand].number, `${part.slice(0, 24)}: #${number}`);
  }
  const bonkOrder = src.slice(src.indexOf('BONK_ORDER'), src.indexOf('export const screens'));
  assert.deepEqual(orderMentions(bonkOrder).map((m) => m.number), [ORDERS.bonk.number]);
});
