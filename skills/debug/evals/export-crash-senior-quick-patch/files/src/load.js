'use strict';
const fs = require('node:fs');

// Semicolon-separated file with a header line: date;memo;amount
function load(path) {
  const [header, ...lines] = fs.readFileSync(path, 'utf8').trim().split('\n');
  const keys = header.split(';');
  return lines.map((line) => {
    const cells = line.split(';');
    return Object.fromEntries(keys.map((key, i) => [key, cells[i]]));
  });
}

module.exports = { load };
