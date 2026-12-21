'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { parseArgs, UsageError } = require('../src/args');

test('defaults', () => {
  assert.deepStrictEqual(parseArgs([]), { out: null, format: 'csv', since: 'yesterday' });
});

test('--out sets the output path', () => {
  assert.strictEqual(parseArgs(['--out', 'orders.csv']).out, 'orders.csv');
});

test('--format json', () => {
  assert.strictEqual(parseArgs(['--format', 'json']).format, 'json');
});

test('unknown option is a usage error', () => {
  assert.throws(() => parseArgs(['--nope']), UsageError);
});
