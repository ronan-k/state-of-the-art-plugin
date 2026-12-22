import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REC, MARKER, take, tracks, clock, rails, atOneSpeed } from '../kinetic/_tracks.js';

const toks = [{ text: 'Refund', key: true }, { text: '32 euros', key: true }, { text: 'for' }, { text: 'lap 7', key: true }];
const roles = ['verb', 'amount', 'item'];

test('a take: words follow each other, inside the recorded part, before the marker', () => {
  const { segs, ms } = take(toks, roles);
  assert.deepEqual(segs.map((s) => s.role), ['verb', 'amount', '', 'item']);
  segs.reduce((end, s) => { assert.ok(s.x >= end); return s.x + s.w; }, 0);
  assert.ok(segs.at(-1).x + segs.at(-1).w <= REC && REC < MARKER);
  assert.ok(ms > 0);
});

test('each key word gets one clip, on the lane of its tier, and its text is escaped', () => {
  const html = tracks([{ text: '<b>', key: true }, ...toks.slice(1)], roles, { verb: 'costly', amount: 'write', item: 'read' });
  assert.equal(html.match(/class="lc-clip"/g).length, 3);
  assert.ok(html.includes('&lt;b&gt;') && !html.includes('><b></span>'));
  const costly = html.slice(html.indexOf('lc-lane" data-tier="costly"'));
  assert.ok(costly.includes('data-take="verb"'));
});

test('the counter reads minutes, seconds, hundredths, and never goes below zero', () => {
  assert.equal(clock(0, 2500), '00:00.00');
  assert.equal(clock(REC, 2500), '00:02.50');
  assert.equal(clock(REC, 61000), '01:01.00');
  assert.equal(clock(-5, 2500), '00:00.00');
});

test('the way to a target turns only at right angles', () => {
  for (const left of [900, 100]) {
    const way = rails({ x: 200, y: 50 }, { left, x: left + 40, y: 400 }, 800);
    way.slice(1).forEach((q, i) => assert.ok(q.x === way[i].x || q.y === way[i].y));
  }
});

test('one constant speed: time is proportional to distance on every leg', () => {
  const { offsets, ms } = atOneSpeed([{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 300, y: 100 }], 2);
  assert.deepEqual(offsets, [0, 0.75, 1]);
  assert.equal(ms, 200);
});
