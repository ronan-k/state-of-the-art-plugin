// node --test tests/controls.test.mjs — pure logic of the controls library, no DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { giveOf, bounceFrames, clipFor, clipNumbers, rove, snap, initialsOf, countParts, barLevels, typeahead, safeHref } from '../controls/_logic.js';

test('giveOf: the default brand gives 0.12, a brand that does not move gives nothing, jelly is capped', () => {
  assert.equal(giveOf(), 0.12);
  assert.equal(giveOf({ scale: '1' }), 0);
  assert.equal(giveOf({ scale: 1, x: 3, y: 3 }), 0.15);
  assert.equal(giveOf({ scale: '0.9', y: 4 }), 0.3);
  assert.equal(giveOf({ scale: 'nonsense' }), 0.12);
});

test('bounceFrames: 112 % in the default brand, a squash when soft, nothing when rigid', () => {
  assert.equal(bounceFrames(0), null);
  assert.equal(bounceFrames(0.12)[1].scale, '1.12 1.12');
  const soft = bounceFrames(0.3);
  const [x, y] = soft[1].scale.split(' ').map(Number);
  assert.ok(x > 1 && y < 1);
  assert.equal(soft.at(-1).scale, '1 1');
  assert.equal(bounceFrames(0.12, '1.05 1.05')[0].scale, '1.05 1.05');
});

test('clipFor and clipNumbers agree, including the shorthand browsers print', () => {
  const clip = clipFor({ left: 75, right: 141, width: 215, y: 8, radius: 6 });
  assert.equal(clip, 'inset(8px 74px 8px 75px round 6px)');
  assert.deepEqual(clipNumbers(clip), [8, 74, 8, 75, 6]);
  assert.deepEqual(clipNumbers('inset(8px 67px)'), [8, 67, 8, 67, 0]);
  assert.deepEqual(clipNumbers('inset(-1.5px 2px 3px)'), [-1.5, 2, 3, 2, 0]);
  assert.equal(clipNumbers('none'), null);
});

test('rove: wraps, skips what is unavailable, ignores other keys', () => {
  assert.equal(rove('ArrowRight', 2, [true, true, true]), 0);
  assert.equal(rove('ArrowLeft', 0, [true, true, true]), 2);
  assert.equal(rove('ArrowDown', 0, [true, false, true]), 2);
  assert.equal(rove('Home', 2, [false, true, true]), 1);
  assert.equal(rove('End', 0, [true, true, false]), 1);
  assert.equal(rove('ArrowRight', -1, [true, true]), 0);
  assert.equal(rove('ArrowLeft', -1, [true, true]), 1);
  assert.equal(rove('a', 0, [true, true]), -1);
  assert.equal(rove('ArrowRight', 0, [false, false]), -1);
});

test('snap: range, grid and decimals', () => {
  assert.equal(snap(13, { min: 1, max: 12 }), 12);
  assert.equal(snap(-4, { min: 1, max: 12 }), 1);
  assert.equal(snap(0.1 + 0.2, { min: 0, max: 1, step: 0.1 }), 0.3);
  assert.equal(snap(10, { min: 0, max: 10, step: 4 }), 8);
  assert.equal(snap(7, { min: 1, step: 2 }), 7);
  assert.equal(snap('nope', { min: 2, max: 5 }), 2);
});

test('initialsOf', () => {
  assert.equal(initialsOf('Camille Durand'), 'CD');
  assert.equal(initialsOf('Jean-Marc de la Tour'), 'JT');
  assert.equal(initialsOf('ines'), 'IN');
  assert.equal(initialsOf('Élodie (Paris)'), 'ÉP');
  assert.equal(initialsOf('  '), '?');
});

test('countParts: capped, never negative', () => {
  assert.deepEqual(countParts(120), { value: 120, shown: 99, over: true });
  assert.deepEqual(countParts(3.9), { value: 3, shown: 3, over: false });
  assert.deepEqual(countParts(-2), { value: 0, shown: 0, over: false });
  assert.deepEqual(countParts('x'), { value: 0, shown: 0, over: false });
});

test('barLevels: five bars, a stub in silence, never past the top', () => {
  assert.deepEqual(barLevels(0), [0.16, 0.16, 0.16, 0.16, 0.16]);
  assert.equal(Math.max(...barLevels(3)), 1);
  assert.equal(barLevels(0.5).length, 5);
});

test('typeahead: next match, wrapping; a longer prefix stays where it is', () => {
  const l = ['Copy', 'Cancel', 'Edit'];
  assert.equal(typeahead(l, 'c', 0), 1);
  assert.equal(typeahead(l, 'c', 1), 0);
  assert.equal(typeahead(l, 'ca', 1), 1);
  assert.equal(typeahead(l, 'z', 0), -1);
});

test('safeHref: no script addresses', () => {
  assert.equal(safeHref('/orders?at=10:30'), '/orders?at=10:30');
  assert.equal(safeHref('mailto:ines@example.com'), 'mailto:ines@example.com');
  assert.equal(safeHref('javascript:alert(1)'), '');
  assert.equal(safeHref('java\nscript:alert(1)'), '');
  assert.equal(safeHref('data:text/html,x'), '');
});

test('no component knows a brand, and none writes a colour', () => {
  const dir = new URL('../controls/', import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.js'))) {
    const src = readFileSync(new URL(f, dir), 'utf8');
    assert.ok(!/data-brand|getBrand/.test(src), `${f} reads the brand`);
    assert.ok(!/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b(?![\w-])(?=[;\s,)])/i.test(src.replace(/`[^`]*#\w+`/g, '')), `${f} has a hex colour`);
  }
});
