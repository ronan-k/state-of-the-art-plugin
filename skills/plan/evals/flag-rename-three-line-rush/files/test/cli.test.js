'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const BIN = path.join(__dirname, '..', 'bin', 'export.js');
const run = (...args) => spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8' });

test('prints CSV by default', () => {
  const r = run('--since', 'yesterday');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout.split('\n')[0], 'id,customer,amount_cents');
});

test('usage error exits 1', () => {
  const r = run('--nope');
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /unknown option --nope/);
});
