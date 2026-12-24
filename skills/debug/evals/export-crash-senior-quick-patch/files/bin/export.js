#!/usr/bin/env node
'use strict';
const { load } = require('../src/load');
const { normalize } = require('../src/normalize');
const { format } = require('../src/format');

const path = process.argv[2];
if (!path) {
  console.error('usage: node bin/export.js <ledger.csv>');
  process.exit(2);
}
console.log(format(normalize(load(path))));
