import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readMood, moodWorld, moodMotion, keyWords, MOODS } from '../kinetic/moods.js';

const w = {
  sentence: '[Refund] [8 euros] for the [squashed] [Chili Puffs] and [text me] when it’s done',
  roles: ['action', 'amount', 'defect', 'item', 'notify'], doneMsg: 'Done.',
};

test('key words come back by role', () => {
  assert.deepEqual(keyWords(w), { action: 'Refund', amount: '8 euros', defect: 'squashed', item: 'Chili Puffs', notify: 'text me' });
});

test('every mood keeps all five key words and its own roles order', () => {
  for (const id of Object.keys(MOODS)) {
    const m = moodWorld(w, id);
    const k = keyWords(m);
    assert.equal(Object.keys(k).length, 5, id);
    assert.equal(k.amount, '8 euros', id);
  }
});

test('relaxed is the world unchanged', () => assert.equal(moodWorld(w, 'relaxed'), w));

test('reading the mood', () => {
  assert.equal(readMood('Refund my 8 euros now, quick').id, 'hurried');
  assert.equal(readMood('The Chili Puffs came squashed AGAIN. This is ridiculous!!').id, 'annoyed');
  assert.equal(readMood('Could you refund them please? I was so disappointed').id, 'letdown');
  assert.equal(readMood('Hi, the Chili Puffs arrived a bit squashed, could you sort it out when you have a moment? Thanks').id, 'relaxed');
  assert.ok(readMood('AGAIN!!').cues.length >= 1);
});

test('motion bends with the mood and never mutates the input', () => {
  const p = { flight: 600, squash: 0.2, stretch: 0.2, tilt: 10, lift: 0.4, overshoot: true };
  const t = { dur1: 100, dur2: 200, dur3: 300, easeOut: 'ease-out', spring: 'x', gentle: 'g' };
  const fast = moodMotion(p, t, 'hurried');
  assert.ok(fast.t.dur3 < 300 && fast.p.flight < 600);
  const soft = moodMotion(p, t, 'letdown');
  assert.ok(soft.t.dur3 > 300 && soft.p.overshoot === false && soft.t.spring === 'g');
  const curt = moodMotion(p, t, 'annoyed');
  assert.equal(curt.p.tilt, 0);
  assert.equal(p.flight, 600);
});
