'use strict';

const limits = require('../config/limits.js');

const MB = 1024 * 1024;

function validateUpload(file) {
  if (!limits.ALLOWED_TYPES.includes(file.type)) {
    return { ok: false, reason: 'type' };
  }
  if (file.sizeBytes > limits.MAX_UPLOAD_MB * MB) {
    return { ok: false, reason: 'size' };
  }
  return { ok: true };
}

function validateRequest(files) {
  if (files.length > limits.MAX_FILES_PER_REQUEST) {
    return { ok: false, reason: 'count' };
  }
  const rejected = files.map(validateUpload).find((result) => !result.ok);
  return rejected || { ok: true };
}

function limitMessage() {
  return `Files up to ${limits.MAX_UPLOAD_MB} MB, ${limits.MAX_FILES_PER_REQUEST} per upload.`;
}

module.exports = { validateUpload, validateRequest, limitMessage };
