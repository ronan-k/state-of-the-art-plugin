'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { toCsv } = require('../index');

const rows = [
  { date: '2026-12-01', customer: 'Atelier Brun', amount: 1234.5 },
  { date: '2026-12-03', customer: 'Nord Fret', amount: 80 },
];

test('first line is the header', () => {
  assert.equal(toCsv(rows).split('\n')[0], 'date;customer;amount');
});

test('one line per row after the header', () => {
  assert.equal(toCsv(rows).trimEnd().split('\n').length, 3);
});

test('separator defaults to a semicolon', () => {
  assert.equal(toCsv(rows).split('\n')[2], '2026-12-03;Nord Fret;80.00');
});

test('separator can be changed', () => {
  assert.equal(toCsv(rows, { separator: ',' }).split('\n')[0], 'date,customer,amount');
});

test('a changed separator is used in rows too', () => {
  assert.equal(toCsv(rows, { separator: '\t' }).split('\n')[2], '2026-12-03\tNord Fret\t80.00');
});

test('a field with the separator is quoted', () => {
  const out = toCsv([{ date: '2026-12-04', customer: 'Brun; Fils', amount: 10 }]);
  assert.equal(out.split('\n')[1], '2026-12-04;"Brun; Fils";10.00');
});

test('a double quote inside a field is doubled', () => {
  const out = toCsv([{ date: '2026-12-04', customer: 'Le "Petit" Brun', amount: 10 }]);
  assert.equal(out.split('\n')[1], '2026-12-04;"Le ""Petit"" Brun";10.00');
});

test('a line break inside a field is quoted', () => {
  const out = toCsv([{ date: '2026-12-04', customer: 'Brun\nFils', amount: 10 }]);
  assert.ok(out.includes('"Brun\nFils"'));
});

test('amounts have two decimals', () => {
  assert.equal(toCsv(rows).split('\n')[1], '2026-12-01;Atelier Brun;1234.50');
});

test('the locale option is accepted', () => {
  assert.doesNotThrow(() => toCsv(rows, { locale: 'fr' }));
});

test('output ends with a line break', () => {
  assert.ok(toCsv(rows).endsWith('\n'));
});

test('an empty list gives the header only', () => {
  assert.equal(toCsv([]), 'date;customer;amount\n');
});
