'use strict';

const { EventEmitter } = require('node:events');

// One process-wide bus. Listeners live in jobs/.
module.exports = new EventEmitter();
