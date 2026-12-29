'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { displayName } = require('../src/customers');

test('shows the company first when there is one', () => {
  assert.equal(displayName({ name: 'Rosa Diaz', company: 'Atelier Nord' }), 'Atelier Nord (Rosa Diaz)');
});

test('shows the name alone otherwise', () => {
  assert.equal(displayName({ name: 'Rosa Diaz' }), 'Rosa Diaz');
});
