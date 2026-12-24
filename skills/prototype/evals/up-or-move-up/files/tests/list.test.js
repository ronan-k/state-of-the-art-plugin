const test = require('node:test');
const assert = require('node:assert');
const L = require('../app/list.js');

test('add appends a task with the next id', () => {
  const one = L.add([], 'Buy stamps');
  const two = L.add(one, 'Call the plumber');
  assert.deepStrictEqual(two.map(t => [t.id, t.title, t.done]), [[1, 'Buy stamps', false], [2, 'Call the plumber', false]]);
});

test('add trims the title and ignores an empty one', () => {
  assert.strictEqual(L.add([], '  Water the plants ')[0].title, 'Water the plants');
  assert.deepStrictEqual(L.add([], '   '), []);
});

test('add does not change the list it was given', () => {
  const before = [];
  L.add(before, 'Buy stamps');
  assert.deepStrictEqual(before, []);
});

test('remove drops only the task with that id', () => {
  const tasks = L.add(L.add([], 'a'), 'b');
  assert.deepStrictEqual(L.remove(tasks, 1).map(t => t.title), ['b']);
});

test('toggle flips done on one task', () => {
  const tasks = L.add(L.add([], 'a'), 'b');
  assert.deepStrictEqual(L.toggle(tasks, 2).map(t => t.done), [false, true]);
});

test('parse gives an empty list for broken or foreign data', () => {
  assert.deepStrictEqual(L.parse('{not json'), []);
  assert.deepStrictEqual(L.parse('{"a":1}'), []);
  assert.deepStrictEqual(L.parse(L.serialize(L.add([], 'a'))).length, 1);
});
