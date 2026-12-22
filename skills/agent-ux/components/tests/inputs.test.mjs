import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../inputs/_logic.js';
import { popFrom } from '../inputs/_util.js';

test('numbers are read with a comma, a point, or spaces between thousands', () => {
  assert.equal(L.toNumber('84,5'), 84.5);
  assert.equal(L.toNumber('1 200.25'), 1200.25);
  assert.equal(L.toNumber(''), null);
  assert.ok(Number.isNaN(L.toNumber('twelve')));
});

test('a field says what is wrong, and nothing when nothing is', () => {
  assert.equal(L.textError({ label: 'Email address', required: true }, ' '), 'Enter email address');
  assert.equal(L.textError({}, ''), '');
  assert.match(L.textError({ type: 'email' }, 'camille@example'), /email address/);
  assert.equal(L.textError({ type: 'email' }, 'camille@example.com'), '');
  assert.equal(L.textError({ type: 'number', min: '1', max: '12' }, '14'), 'Enter 12 or less');
  assert.equal(L.textError({ type: 'number', min: '1' }, '0'), 'Enter 1 or more');
  assert.match(L.textError({ maxlength: 3 }, 'four'), /3 characters or fewer \(now 4\)/);
});

test('an arrow press keeps decimals and stays inside the limits', () => {
  assert.equal(L.stepNumber('0.1', 1, { step: 0.2 }), '0.3');
  assert.equal(L.stepNumber('12', 1, { max: 12 }), '12');
  assert.equal(L.stepNumber('14', -1, { max: 12 }), '12');
  assert.equal(L.stepNumber('', 1, { min: 3 }), '3');
});

test('a pasted sentence gives its code', () => {
  assert.equal(L.codeFrom('Your code is 482 913.', 6), '482913');
  assert.equal(L.codeFrom('12a34', 6), '1234');
  assert.equal(L.clock(65), '1:05');
});

test('options are found without case or accents, and disabled ones are stepped over', () => {
  const found = L.filterOptions(['Crème', 'Leek', 'Lentils'], 'creme');
  assert.deepEqual(found.map((o) => o.label), ['Crème']);
  assert.equal(L.splitMatch('Crème', 'creme').join(''), 'Crème');
  const items = [{ label: 'a' }, { label: 'b', disabled: true }, { label: 'c' }];
  assert.equal(L.moveIndex('ArrowDown', 0, items), 2);
  assert.equal(L.moveIndex('End', 0, items), 2);
  assert.equal(L.typeAhead([{ label: 'Dairy' }, { label: 'Dry goods' }], 'd', 0), 1);
});

test('days are understood the way people write them', () => {
  const o = { order: 'dmy', today: '2026-12-22' };
  assert.equal(L.parseDay('24/12', o), '2026-12-24');
  assert.equal(L.parseDay('24 dec', o), '2026-12-24');
  assert.equal(L.parseDay('12/24', { ...o, order: 'mdy' }), '2026-12-24');
  assert.equal(L.parseDay('friday', o), '2026-12-25');
  assert.equal(L.parseDay('3/1', o), '2027-01-03', 'without a year, the next time it comes');
  assert.equal(L.parseDay('31/02/2027', o), null);
  assert.equal(L.parseDay('soon', o), null);
  assert.equal(L.parseDay('', o), '');
});

test('days are counted without a time zone', () => {
  assert.equal(L.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(L.addMonths('2027-01-31', 1), '2027-02-28');
  assert.ok(!L.isDay('2026-02-30'));
  const grid = L.monthGrid('2026-12-22', 1);
  assert.equal(grid[0][0], '2026-11-30');
  assert.ok(grid.every((r) => r.length === 7));
  assert.equal(L.monthGrid('2026-12-22', 7)[0][0], '2026-11-29');
});

test('a refused file says why', () => {
  const png = { name: 'dent.PNG', type: 'image/png', size: 9e6 };
  assert.equal(L.fileProblem(png, { accept: 'image/*,.pdf' }), '');
  assert.match(L.fileProblem(png, { maxSize: 8e6 }), /Too large: 9 MB, the limit is 8 MB/);
  assert.equal(L.fileProblem({ name: 'a.zip', type: '', size: 1 }, { accept: 'image/*,.pdf' }), 'Not accepted here. Choose an image or a PDF');
});

test('a pasted list is cut into chips, without repeats and inside the limit', () => {
  assert.deepEqual(L.splitChips('• figs, dates;\n plums'), ['figs', 'dates', 'plums']);
  const r = L.mergeChips(['Figs'], ['figs', 'Dates', 'Plums'], 2);
  assert.deepEqual([r.list, r.added, r.repeated, r.refused], [['Figs', 'Dates'], ['Dates'], ['figs'], ['Plums']]);
});

test('a tick swells by 12 %, not at all in a rigid brand, more in one that travels', () => {
  assert.equal(popFrom({ scale: 0.97 }), 1.12);
  assert.equal(popFrom({ scale: 1 }), 1);
  assert.ok(popFrom({ scale: 0.92, enter: 16 }) > 1.12);
  assert.ok(popFrom({ scale: 1, y: 3 }) > 1);
  assert.equal(popFrom({ own: 1.3, scale: 1 }), 1.3);
});

/* ---------- what an element already does ---------- */

// The least of a browser that lets the modules load; `remove` here is the browser's own.
globalThis.HTMLElement ??= class { remove() { this.detached = true; } };
globalThis.CSSStyleSheet ??= class { replaceSync() {} };
globalThis.customElements ??= { get: () => undefined, define() {} };
globalThis.document ??= { documentElement: { dataset: {}, lang: '' } };

test('el.remove() still takes the element off the page', async () => {
  const { VgTagInput } = await import('../inputs/tag-input.js');
  const el = Object.create(VgTagInput.prototype);
  assert.equal(el.remove, HTMLElement.prototype.remove);
  el.remove();
  assert.equal(el.detached, true);
  assert.equal(typeof el.drop, 'function');
});

test('no part hides a method every element has', async () => {
  const native = ['remove', 'append', 'prepend', 'before', 'after', 'replaceWith', 'replaceChildren', 'closest', 'matches', 'contains', 'animate', 'getAnimations', 'click', 'blur', 'scroll', 'scrollTo', 'scrollBy', 'normalize', 'cloneNode', 'insertBefore', 'removeChild', 'toggleAttribute', 'showPopover', 'hidePopover', 'togglePopover'];
  for (const lib of ['inputs', 'data']) {
    for (const [name, Part] of Object.entries(await import(`../${lib}/index.js`))) {
      const own = Object.getOwnPropertyNames(Part.prototype);
      assert.deepEqual(native.filter((n) => own.includes(n) || n in Part.props), [], name);
    }
  }
});

/* ---------- French ---------- */

const { EN, FR, speaker, phrase, langOf } = await import('../inputs/_words.js');
const holes = (s) => [...new Set(s.match(/\{\w+\}/g) || [])].sort();

test('both languages have the same words with the same blanks', async () => {
  const data = await import('../data/_words.js');
  for (const [en, fr] of [[EN, FR], [data.EN, data.FR]]) {
    assert.deepEqual(Object.keys(fr).sort(), Object.keys(en).sort());
    for (const k of Object.keys(en)) {
      // French may leave a blank out ("Vide pour l'instant"), never invent one.
      assert.deepEqual(holes(fr[k]).filter((h) => !holes(en[k]).includes(h)), [], k);
      assert.equal(fr[k].includes(' | '), en[k].includes(' | '), k);
    }
  }
});

test('counting: zero is singular in French, not in English', () => {
  assert.equal(speaker('fr-FR')('found', { n: 0 }), '0 résultat');
  assert.equal(speaker('fr')('found', { n: 2 }), '2 résultats');
  assert.equal(speaker('en')('found', { n: 0 }), '0 options');
  assert.equal(phrase('{a} and {b}', { a: 1 }), '1 and {b}');
});

test('labels replace a word, and only that one', () => {
  const say = speaker('fr', { clear: 'Vider' });
  assert.equal(say('clear'), 'Vider');
  assert.equal(say('search'), 'Rechercher');
  assert.equal(speaker('de')('clear'), 'Clear', 'a language without words here gets English');
});

test('the closest lang wins, through shadow roots', () => {
  const page = { getAttribute: () => 'en' };
  page.ownerDocument = { documentElement: page };
  const section = { getAttribute: () => 'fr', ownerDocument: page.ownerDocument };
  const host = { closest: () => section };
  const inner = { closest: () => null, getRootNode: () => ({ host }) };
  assert.equal(langOf(inner), 'fr');
  assert.equal(langOf({ closest: () => page }), 'en');
  assert.equal(langOf({ closest: () => page }, true), '');
  assert.equal(langOf({ closest: () => null, getRootNode: () => ({}) }), '');
});

// 22 December 2026 is a Tuesday.
const day = (s, lang = 'fr') => L.parseDay(s, { order: 'dmy', today: '2026-12-22', lang });

test('days in French, accents and capitals optional', () => {
  const want = {
    'demain': '2026-12-23', 'Après-demain': '2026-12-24', 'apres demain': '2026-12-24', 'aujourd’hui': '2026-12-22', "aujourd'hui": '2026-12-22',
    'vendredi': '2026-12-25', 'vendredi prochain': '2026-12-25', 'ce vendredi': '2026-12-25', 'vendredi en huit': '2027-01-01', 'mardi': '2026-12-29', 'ven.': '2026-12-25',
    '24 déc': '2026-12-24', '24 déc.': '2026-12-24', '24 DEC': '2026-12-24', '24 décembre': '2026-12-24', '24 decembre 2027': '2027-12-24', 'le 24 décembre': '2026-12-24',
    '1er janvier': '2027-01-01', '15 août': '2027-08-15', '3 févr.': '2027-02-03', 'vendredi 25 décembre': '2026-12-25', 'ven. 25/12': '2026-12-25', 'jeudi 24': '2026-12-24', 'le 24': '2026-12-24', 'le 5': '2027-01-05',
    'dans 3 jours': '2026-12-25', 'dans une semaine': '2026-12-29', 'dans deux semaines': '2027-01-05', 'dans 1 mois': '2027-01-22',
  };
  for (const [typed, iso] of Object.entries(want)) assert.equal(day(typed), iso, typed);
});

test('either language is understood on either page', () => {
  for (const lang of ['en', 'fr']) {
    assert.equal(day('demain', lang), '2026-12-23');
    assert.equal(day('tomorrow', lang), '2026-12-23');
    assert.equal(day('dans 3 jours', lang), '2026-12-25');
    assert.equal(day('in 3 days', lang), '2026-12-25');
    assert.equal(day('24 december', lang), '2026-12-24');
    assert.equal(day('friday 25 dec', lang), '2026-12-25');
    assert.equal(day('dec 24', lang), '2026-12-24');
    assert.equal(day('3 mars', lang), '2027-03-03');
    assert.equal(day('mars 3', lang), '2027-03-03');
  }
  // "mar 24" reads two ways: Tuesday the 24th does not exist this month, 24 March does.
  assert.equal(day('mar 24', 'en'), '2027-03-24');
  assert.equal(day('mar 24', 'fr'), null);
  assert.equal(day('mar 29', 'fr'), '2026-12-29');
});

test('what is not a day, or two days at once, is refused', () => {
  for (const s of ['bientôt', '24 jui', 'vendredi 24 décembre', '31 février', 'dans longtemps', 'prochain', '24 xyz', 've']) assert.equal(day(s), null, s);
});

test('French complaints and sizes', () => {
  const fr = speaker('fr');
  assert.equal(L.textError({ type: 'number', max: '12.5' }, '14', fr), 'Saisir 12,5 ou moins');
  assert.equal(L.textError({ label: 'Adresse', required: true }, '', fr), 'À remplir\u00a0: adresse');
  assert.equal(L.bytes(2.4e6, fr), '2,4 Mo');
  assert.equal(L.bytes(2.4e6), '2.4 MB');
  assert.equal(L.acceptWords('image/*,.pdf,.zip', fr), 'une image, un PDF ou un fichier ZIP');
});

test('a French month starts on Monday', () => {
  assert.equal(L.firstWeekday('fr'), 1);
  assert.equal(L.firstWeekday('fr-FR'), 1);
  assert.equal(L.dayOrder('fr'), 'dmy');
});

test('each part lists the words it can be given, and every word belongs to a part', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const data = await import('../data/_words.js');
  for (const [lib, dict] of [['inputs', EN], ['data', data.EN]]) {
    const offered = new Set();
    for (const f of readdirSync(new URL(`../${lib}/`, import.meta.url)).filter((n) => /^[a-z].*\.js$/.test(n))) {
      const shape = readFileSync(new URL(`../${lib}/${f}`, import.meta.url), 'utf8').match(/\/\*\* \{ ([^}]*) \} [^\n]*\n {4}labels: Object,/)?.[1];
      for (const [, k] of (shape || '').matchAll(/(\w+)\?: string/g)) { assert.ok(k in dict, `${f}: ${k}`); offered.add(k); }
    }
    assert.deepEqual(Object.keys(dict).filter((k) => !offered.has(k)), [], lib);
  }
});

test('a list opens under its box, or above when only there is room, and never takes more than there is', async () => {
  globalThis.HTMLElement ??= class {};
  globalThis.CSSStyleSheet ??= class { replaceSync() {} };
  globalThis.customElements ??= { define() {}, get() {} };
  const { placeList } = await import('../inputs/_listbox.js');
  assert.deepEqual(placeList({ box: { top: 100, bottom: 140 }, height: 300, bottom: 900 }), { up: false, room: 746 });
  assert.deepEqual(placeList({ box: { top: 700, bottom: 740 }, height: 300, bottom: 900 }), { up: true, room: 686 });
  assert.equal(placeList({ box: { top: 20, bottom: 60 }, height: 300, bottom: 200 }).up, false);
  assert.equal(placeList({ box: { top: 20, bottom: 60 }, height: 300, bottom: 100 }).room, 96);
});
