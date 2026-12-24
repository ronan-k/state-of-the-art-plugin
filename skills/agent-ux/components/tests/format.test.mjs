// core/format.js: no currency, locale or number of decimals typed into an attribute may throw (Intl does).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { safeLocale, numberFormat } from '../core/format.js';
import { formatNumber } from '../motion/_number.js';
import { formatCost, formatWhen } from '../agent/_live-util.js';
import { fmtCost } from '../observe/_util.js';
import { dayLabel } from '../client/_logic.js';

const root = { dataset: {}, lang: '' };
globalThis.HTMLElement ??= class {};
globalThis.CSSStyleSheet ??= class { replaceSync() {} };
globalThis.document ??= { documentElement: root };
const { formatMoney, formatTime, kitLocale } = await import('../core/element.js');
const { formatAmount } = await import('../genui/_util.js');

const BAD_CURRENCIES = ['EU', 'EURO', '€', '12', 'E R', '<b>', 'null'];
const BAD_LOCALES = ['xx-INVALID', 'en_US', 'fr-', 'f', '!!', 'français'];
const sp = (s) => s.replace(/\s/g, ' ');

/** Runs f with console.warn captured. */
function warnings(f) {
  const old = console.warn;
  const out = [];
  console.warn = (m) => out.push(m);
  try { f(); } finally { console.warn = old; }
  return out;
}

test('a bad currency gives the plain number and the code as typed; a good one is untouched', () => {
  warnings(() => {
    assert.equal(sp(formatMoney(84, 'EU', 'fr-FR')), '84 EU');
    assert.equal(sp(formatMoney(8, 'EURO', 'fr-FR')), '8,00 EURO');
    assert.equal(sp(formatAmount(1234.5, 'EU')), '1 234,50 EU');
    assert.equal(sp(fmtCost(0.0124, 'EU', 'en-US')), '0.012 EU');
    assert.equal(sp(formatCost(84, 'EU', 'fr-FR')), '84,00 EU');
    assert.equal(sp(formatNumber(84, { format: 'currency', currency: 'EU', locale: 'fr-FR' })), '84,00 EU');
    assert.equal(sp(numberFormat('fr-FR', { style: 'currency', currency: '' }).format(8)), '8,00 €', 'no code at all is the default, EUR');
  });
  assert.equal(sp(formatMoney(84, 'EUR', 'fr-FR')), '84 €');
  assert.equal(formatMoney(8, 'usd', 'en-US'), '$8.00');
});

test('a bad locale gives the kit locale', () => {
  Object.assign(root, { dataset: { vgLocale: 'fr-FR' }, lang: 'en' });
  warnings(() => {
    for (const l of BAD_LOCALES) {
      assert.equal(safeLocale(l), 'fr-FR', l);
      assert.equal(sp(formatMoney(8.5, 'EUR', l)), '8,50 €', l);
      assert.equal(sp(formatNumber(8.5, { format: 'currency', currency: 'EUR', locale: l })), '8,50 €', l);
      assert.match(formatTime(Date.now(), l), /^\d\d:\d\d$/, l);
    }
    // The kit locale itself may be the bad one: the page language, then the browser's.
    for (const l of BAD_LOCALES) {
      Object.assign(root, { dataset: { vgLocale: l }, lang: 'de' });
      assert.equal(kitLocale(), 'de', l);
      Object.assign(root, { dataset: { vgLocale: l }, lang: 'en_US' });
      assert.equal(kitLocale(), undefined, l);
      assert.doesNotThrow(() => formatMoney(84), l);
    }
  });
  Object.assign(root, { dataset: {}, lang: '' });
});

test('no formatter throws, whatever is wrong and however many things are', () => {
  const old = Date.UTC(2020, 0, 2);
  warnings(() => {
    for (const c of [...BAD_CURRENCIES, null, undefined, '', 'EUR']) {
      for (const l of [...BAD_LOCALES, undefined, '', 'fr-FR']) {
        for (const f of [() => formatMoney(84, c, l), () => formatAmount(84, c, l), () => formatCost(84, c, l), () => fmtCost(84, c, l), () => formatTime(0, l),
          () => formatWhen(old, Date.now(), l), () => dayLabel(old, Date.now(), l), () => formatNumber(84, { format: 'currency', currency: c, locale: l, digits: 200, minDigits: -4 })]) {
          assert.equal(typeof f(), 'string', `${c} ${l} ${f}`);
        }
      }
    }
  });
});

test('one warning per bad value, none for good ones', () => {
  const said = warnings(() => { for (let i = 0; i < 5; i++) { formatMoney(i, 'QQ', 'fr-FR'); formatMoney(i, 'ZZZZ', 'fr-FR'); formatTime(i, 'zz-NOWHERE'); formatMoney(i, 'EUR', 'fr-FR'); } });
  assert.equal(said.length, 3);
  assert.match(said[0], /"QQ" is not a currency code/);
});

test('no part hands an outside value to Intl itself', () => {
  const libs = ['core', 'agent', 'chat', 'genui', 'canvas', 'observe', 'presence', 'states', 'motion', 'client', 'kinetic', 'themes'];
  const offenders = [];
  for (const lib of libs) {
    for (const f of readdirSync(new URL(`../${lib}/`, import.meta.url)).filter((n) => /\.(js|html)$/.test(n) && !/^_.*\.html$/.test(n))) {
      if (`${lib}/${f}` === 'core/format.js') continue;
      const src = readFileSync(new URL(`../${lib}/${f}`, import.meta.url), 'utf8');
      // Allowed: a locale written in the code, or none, and safeLocale(). A currency is never allowed.
      for (const m of src.matchAll(/new Intl\.(?:NumberFormat|DateTimeFormat)\((?!undefined, (?!.*currency)|\))|\.toLocale(?:Date|Time)?String\((?!'[\w-]+'|undefined|safeLocale\()/g)) offenders.push(`${lib}/${f}: ${src.slice(m.index, m.index + 60)}`);
    }
  }
  assert.deepEqual(offenders, []);
});
