// The kit-wide locale rule (CONVENTIONS.md, component rule 10): a part's own `locale` prop,
// else <html data-vg-locale>, else <html lang>. Core is imported with the few browser globals
// it touches at load time stubbed, so kitLocale() runs against a fake <html>.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { formatNumber } from '../motion/_number.js';

const root = { dataset: {}, lang: '' };
globalThis.HTMLElement ??= class {};
globalThis.CSSStyleSheet ??= class { replaceSync() {} };
globalThis.document ??= { documentElement: root };
const { kitLocale } = await import('../core/element.js');

test('kitLocale: data-vg-locale wins over lang, lang is the fallback, nothing gives undefined', () => {
  Object.assign(root, { dataset: { vgLocale: 'fr-FR' }, lang: 'en' });
  assert.equal(kitLocale(), 'fr-FR');
  Object.assign(root, { dataset: {}, lang: 'en-US' });
  assert.equal(kitLocale(), 'en-US');
  Object.assign(root, { dataset: {}, lang: '' });
  assert.equal(kitLocale(), undefined);
});

test('vg-number follows the kit locale: <html lang="en" data-vg-locale="fr-FR"> prints 84,00 €', () => {
  const src = readFileSync(new URL('../motion/number.js', import.meta.url), 'utf8');
  assert.match(src, /locale: this\.locale \|\| kitLocale\(\)/, 'vg-number resolves an empty locale with kitLocale()');
  assert.doesNotMatch(src, /documentElement\.lang/, 'vg-number must not read <html lang> on its own');
  Object.assign(root, { dataset: { vgLocale: 'fr-FR' }, lang: 'en' });
  const own = ''; // no locale attribute on the element
  const text = formatNumber(84, { format: 'currency', currency: 'EUR', locale: own || kitLocale() });
  assert.equal(text.replace(/\s/g, ' '), '84,00 €');
});

test('no part reads <html lang> directly: they all go through kitLocale()', () => {
  const libs = ['agent', 'chat', 'genui', 'canvas', 'observe', 'presence', 'states', 'motion', 'client', 'kinetic', 'themes'];
  const offenders = [];
  for (const lib of libs) {
    for (const f of readdirSync(new URL(`../${lib}/`, import.meta.url)).filter((n) => n.endsWith('.js'))) {
      const src = readFileSync(new URL(`../${lib}/${f}`, import.meta.url), 'utf8');
      if (/documentElement\.lang\b/.test(src)) offenders.push(`${lib}/${f}`);
    }
  }
  assert.deepEqual(offenders, []);
});
