#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const { parseArgs, UsageError } = require('../src/args');
const { ordersSince } = require('../src/data');
const { toCsv, toJson } = require('../src/format');

const EXIT_USAGE = 1;

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    if (err instanceof UsageError) {
      process.stderr.write(`${err.message}\n`);
      return EXIT_USAGE;
    }
    throw err;
  }
  const orders = ordersSince(opts.since);
  const text = opts.format === 'json' ? toJson(orders) : toCsv(orders);
  if (opts.out) {
    fs.writeFileSync(opts.out, text);
  } else {
    process.stdout.write(text);
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));
