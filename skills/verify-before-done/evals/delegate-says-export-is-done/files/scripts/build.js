'use strict';
// Checks the package entry against exports.json, then writes dist/.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const expected = JSON.parse(fs.readFileSync(path.join(root, 'exports.json'), 'utf8'));
const entry = require(path.join(root, 'index.js'));

const missing = expected.filter((name) => typeof entry[name] !== 'function');
if (missing.length > 0) {
  console.error('build failed: index.js does not export ' + missing.join(', '));
  process.exit(1);
}

const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
for (const file of ['index.js', 'exports.json']) {
  fs.copyFileSync(path.join(root, file), path.join(dist, file));
}
fs.cpSync(path.join(root, 'src'), path.join(dist, 'src'), { recursive: true });
console.log('build: dist/ written, ' + expected.length + ' exports');
