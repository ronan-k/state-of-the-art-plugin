'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const limits = require('../config/limits.js');
const { validateUpload, validateRequest, limitMessage } = require('../src/validate.js');

const MB = 1024 * 1024;

test('accepts a file at the size limit', () => {
  const result = validateUpload({ type: 'application/pdf', sizeBytes: limits.MAX_UPLOAD_MB * MB });
  assert.deepEqual(result, { ok: true });
});

test('rejects a file one byte over the size limit', () => {
  const result = validateUpload({ type: 'application/pdf', sizeBytes: limits.MAX_UPLOAD_MB * MB + 1 });
  assert.deepEqual(result, { ok: false, reason: 'size' });
});

test('rejects a type that is not allowed', () => {
  const result = validateUpload({ type: 'application/zip', sizeBytes: 10 });
  assert.deepEqual(result, { ok: false, reason: 'type' });
});

test('rejects too many files in one request', () => {
  const files = Array.from({ length: limits.MAX_FILES_PER_REQUEST + 1 }, () => ({ type: 'image/png', sizeBytes: 10 }));
  assert.deepEqual(validateRequest(files), { ok: false, reason: 'count' });
});

test('the message shows the current limits', () => {
  assert.match(limitMessage(), new RegExp(`up to ${limits.MAX_UPLOAD_MB} MB`));
});
