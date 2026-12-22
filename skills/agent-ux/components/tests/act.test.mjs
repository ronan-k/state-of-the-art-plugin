import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manners, schedule, poseAt, pointAt, progress, legs, scrollDelta, findPhrases, pieces, spoken, stepsOf, easeFn, overshoot, flyFrames, hopsFor, gateAt, MAX_DOTS } from '../act/_math.js';

const plain = manners({ dur3: 320, easeOut: 'cubic-bezier(0.2, 0.8, 0.2, 1)', springDur: 227, step: 40 });
const stepped = manners({ dur3: 140, easeOut: 'steps(2, end)', enter: 13 });

test('the default brand keeps the figures of the inventory', () => {
  assert.equal(plain.glow, 240);
  assert.equal(plain.fly, 260);
  assert.equal(plain.settle, 260);
  assert.equal(plain.step, 60);
  assert.equal(plain.rise, 3);
  assert.equal(plain.ring, 1400);
});

test('the brand changes the manner through its curves alone', () => {
  const bouncy = manners({ dur3: 480, easeOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)', enter: 20 });
  assert.ok(bouncy.over && bouncy.arc > plain.arc && bouncy.rise > plain.rise);
  assert.ok(stepped.stepped && stepped.arc === 0 && stepped.cell === 13);
  assert.equal(manners({ dur3: 700, easeOut: 'ease-out', enter: 0 }).rise, 0, 'no travel, no rise');
  assert.ok(manners({ dur3: 700 }).fly <= 620);
});

test('steps() is understood, overshoot measured', () => {
  assert.deepEqual(stepsOf('steps(3, end)'), { n: 3, start: false });
  assert.equal(stepsOf('ease'), null);
  const f = easeFn('steps(2, end)');
  assert.deepEqual([f(0), f(0.49), f(0.5), f(1)], [0, 0, 0.5, 1]);
  assert.ok(overshoot('cubic-bezier(0.34, 1.56, 0.64, 1)') > 0.05);
  assert.equal(overshoot('cubic-bezier(0.2, 0.8, 0.2, 1)'), 0);
});

test('the dot starts on the source, ends on the target, bows upward', () => {
  const a = { x: 0, y: 200 };
  const b = { x: 300, y: 200 };
  assert.deepEqual(pointAt(a, b, 0), a);
  assert.deepEqual(pointAt(a, b, 1), b);
  assert.ok(pointAt(a, b, 0.5).y < 170);
  assert.equal(pointAt(a, b, 0.5, { arc: 0 }).y, 200);
});

test('past the end it bounces back instead of running through the target', () => {
  const a = { x: 0, y: 200 };
  const b = { x: 300, y: 200 };
  const p = pointAt(a, b, 1.1);
  assert.ok(p.x < 300 && p.y < 200);
});

test('a stepped dot stands on a grid whose origin is the target', () => {
  const b = { x: 301, y: 77 };
  for (const p of [0.2, 0.5, 0.8]) {
    const q = pointAt({ x: 10, y: 500 }, b, p, { arc: 0, cell: 13 });
    assert.ok(Math.abs((q.x - b.x) % 13) < 1e-9 && Math.abs((q.y - b.y) % 13) < 1e-9);
  }
  const seen = new Set();
  for (let t = 0; t < 1; t += 0.01) seen.add(progress({ t, from: 0, to: 1 }, stepped, null, 6));
  assert.equal(seen.size, 6);
});

test('three dots at most, the next targets every 60 ms', () => {
  const { items, length } = schedule(Array.from({ length: 6 }, () => ({ dist: 100 })), plain);
  assert.equal(items.filter((i) => i.dot).length, MAX_DOTS);
  assert.deepEqual(items.slice(3).map((i, k) => i.land - items[2 + k].land), [60, 60, 60]);
  assert.equal(items[1].launch - items[0].launch, 60);
  assert.equal(length, items[5].land);
});

test('targets land in the order they were given, whatever their distance', () => {
  const { items } = schedule([{ dist: 2000 }, { dist: 10 }], plain);
  assert.ok(items[1].land >= items[0].land);
});

test('the pose: source lit, target dimmed, then the dot, then nothing left', () => {
  const [s] = schedule([{ dist: 100 }], plain).items;
  assert.deepEqual(poseAt(s, 0, plain), { glow: 0, dim: 0, fly: null });
  const lit = poseAt(s, s.launch - 1, plain);
  assert.ok(lit.glow > 0.99 && lit.dim === 1 && lit.fly === null);
  assert.ok(poseAt(s, s.launch + 10, plain).fly.t > 0);
  assert.deepEqual(poseAt(s, s.land, plain), { glow: 0, dim: 0, fly: null });
});

test('a costly dot stops short of its target and goes on from there', () => {
  const [s] = schedule([{ dist: 100, costly: true }], plain).items;
  const ease = (t) => t;
  const at = (t) => progress(poseAt(s, t, plain).fly, plain, ease, 1);
  assert.equal(at(s.gate), gateAt(100));
  assert.ok(gateAt(1000) > gateAt(100) && gateAt(1000) < 1);
  assert.ok(Math.abs(at(s.gate + 1) - gateAt(100)) < 0.01, 'no jump after the yes');
  assert.equal(poseAt(s, s.gate, plain).glow, 1, 'the word stays lit while it waits');
});

test('targets that do not fit on one screen are taken in turn; a costly one is alone', () => {
  const b = (top, more) => ({ top, bottom: top + 40, group: 'g', alone: false, ...more });
  assert.deepEqual(legs([b(0), b(100), b(900), b(950)], 500), [[0, 1], [2, 3]]);
  assert.deepEqual(legs([b(0), b(50, { alone: true }), b(100)], 500), [[0], [1], [2]]);
  assert.deepEqual(legs([b(0), b(50, { group: 'other' })], 500), [[0], [1]]);
  assert.deepEqual(legs([], 500), []);
});

test('the page scrolls only when it must', () => {
  assert.equal(scrollDelta(100, 140, 800), 0);
  assert.equal(scrollDelta(1000, 1040, 800), 620);
  assert.ok(scrollDelta(-300, -260, 800) < 0);
  assert.equal(scrollDelta(900, 2900, 800), 876, 'taller than the view: its top');
});

test('phrases are found whole, once, in the order of the sentence', () => {
  const t = 'Swimming on Saturday, sat is not Saturday';
  assert.deepEqual(findPhrases(t, ['Saturday', 'swimming', 'sat']).map((f) => t.slice(f.start, f.end)), ['Swimming', 'Saturday', 'sat']);
  assert.equal(pieces(t, ['saturday']).map((p) => p.text).join(''), t);
  assert.deepEqual(pieces('', ['x']), []);
  assert.deepEqual(pieces('déjà vu', ['jà']), [{ text: 'déjà vu', i: -1 }], 'accents are letters');
  assert.deepEqual(findPhrases('a (b', ['(b', '']).length, 1);
});

test('one honest sentence at the end', () => {
  assert.equal(spoken([{ status: 'done', label: 'Milk' }, { status: 'done', label: 'Eggs' }]), 'Done: Milk, Eggs.');
  assert.equal(spoken([{ status: 'done' }, { status: 'failed' }]), 'Done: 1 change. 1 could not be done.');
  assert.equal(spoken([{ status: 'back', label: 'Milk' }, { status: 'done', label: 'Sitter' }], true), 'Taken back: Milk. 1 cannot be taken back.');
  assert.equal(spoken([{ status: 'skipped' }]), 'Nothing was changed.');
});

test('a chip’s flight starts at the word and ends at rest', () => {
  for (const m of [{ ...plain, travel: easeFn('ease') }, { ...stepped, travel: easeFn('steps(3, end)') }]) {
    const f = flyFrames({ x: 0, y: 0 }, { x: 200, y: 100 }, m);
    assert.equal(f[0].offset, 0);
    assert.equal(f.at(-1).offset, 1);
    assert.match(f.at(-1).translate, /^-?0\.0px -?0\.0px$/);
    assert.equal(f.at(-1).opacity, 1);
  }
  assert.ok(hopsFor(5000, 13) <= 10);
});
