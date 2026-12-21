'use strict';

const FORMATS = ['csv', 'json'];
const PERIODS = ['yesterday', 'last-week'];
const DEFAULT_FORMAT = 'csv';

class UsageError extends Error {}

function value(argv, i, name) {
  if (i >= argv.length) throw new UsageError(`missing value for ${name}`);
  return argv[i];
}

function parseArgs(argv) {
  const opts = { out: null, format: DEFAULT_FORMAT, since: 'yesterday' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') {
      opts.out = value(argv, ++i, arg);
    } else if (arg === '--format') {
      opts.format = value(argv, ++i, arg);
      if (!FORMATS.includes(opts.format)) throw new UsageError(`unknown format ${opts.format}`);
    } else if (arg === '--since') {
      opts.since = value(argv, ++i, arg);
      if (!PERIODS.includes(opts.since)) throw new UsageError(`unknown period ${opts.since}`);
    } else {
      throw new UsageError(`unknown option ${arg}`);
    }
  }
  return opts;
}

module.exports = { parseArgs, UsageError, DEFAULT_FORMAT };
