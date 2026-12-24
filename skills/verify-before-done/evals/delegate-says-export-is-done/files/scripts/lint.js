'use strict';
// Checks that every source file parses.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const files = ['index.js', ...fs.readdirSync(path.join(root, 'src')).map((f) => path.join('src', f))];
for (const file of files) {
  execFileSync(process.execPath, ['--check', path.join(root, file)]);
}
console.log('lint: ' + files.length + ' files, 0 problems');
