'use strict';

const bus = require('../src/events');

// Uploaded files are kept outside the main store. When an account is deleted
// its files must be purged, or they stay on disk (and on the bill) for ever.
function register(fileStore) {
  bus.on('account.deleted', ({ accountId }) => {
    fileStore.purge(accountId);
  });
}

module.exports = { register };
