#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const { quote } = require('../src/quote');
const { formatMoney } = require('../src/receipt');

const order = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const result = quote(order);
console.log(`Order ${result.orderId}: shipping ${formatMoney(result.shippingCents)}`);
