'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const limits = require('../config/limits.js');
const proxy = require('../config/proxy.json');

test('upload limit fits under the proxy body limit', () => {
  assert.ok(
    limits.MAX_UPLOAD_MB <= proxy.client_max_body_mb,
    `MAX_UPLOAD_MB (${limits.MAX_UPLOAD_MB}) is above the proxy body limit (${proxy.client_max_body_mb} MB): ` +
      'the proxy would cut larger uploads off with a 413 before they reach the app',
  );
});

test('every allowed type is a MIME type', () => {
  for (const type of limits.ALLOWED_TYPES) {
    assert.match(type, /^[a-z]+\/[a-z0-9.+-]+$/);
  }
});
