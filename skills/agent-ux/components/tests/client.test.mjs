// Pure logic of the client library. No DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dayLabel, groupByDay, undoLeft, formatLeft, tokenize, stationStates, stepStates, initials, fillTimeline, fillAt, chipsAt, toMs,
} from '../client/_logic.js';

const NOW = new Date(2026, 11, 19, 10, 40).getTime();
const MIN = 60000;

test('day labels: today, yesterday, then a dated weekday', () => {
  assert.equal(dayLabel(NOW - 5 * MIN, NOW), 'Today');
  assert.equal(dayLabel(NOW - 20 * 60 * MIN, NOW), 'Yesterday');
  assert.match(dayLabel(new Date(2026, 11, 14, 9).getTime(), NOW), /14 December/);
});

test('groupByDay sorts newest first and drops items without a time', () => {
  const items = [
    { id: 'a', at: NOW - 30 * MIN },
    { id: 'b', at: NOW - 20 * 60 * MIN },
    { id: 'c', at: NOW - 5 * MIN },
    { id: 'd' },
  ];
  const g = groupByDay(items, NOW);
  assert.deepEqual(g.map((x) => x.label), ['Today', 'Yesterday']);
  assert.deepEqual(g[0].items.map((i) => i.id), ['c', 'a']);
  assert.deepEqual(groupByDay([], NOW), []);
});

test('undo window: remaining time, never negative, absent window is zero', () => {
  assert.equal(undoLeft(NOW + 10 * MIN, NOW), 10 * MIN);
  assert.equal(undoLeft(NOW - MIN, NOW), 0);
  assert.equal(undoLeft('', NOW), 0);
  assert.equal(undoLeft(String(NOW + MIN), NOW), MIN);
});

test('formatLeft reads like a person', () => {
  assert.equal(formatLeft(0), '');
  assert.equal(formatLeft(30000), 'under a minute');
  assert.equal(formatLeft(24 * MIN), '24 min');
  assert.equal(formatLeft(125 * MIN), '2 h 05');
  assert.equal(formatLeft(120 * MIN), '2 h');
  assert.equal(formatLeft(1440 * MIN), '1 day');
  assert.equal(formatLeft(6 * 1440 * MIN), '6 days');
});

test('tokenize marks multi-word key phrases, ignoring case and punctuation', () => {
  const t = tokenize('My Chili Puffs showed up squashed. Refund them', ['chili puffs', 'squashed', 'refund']);
  assert.deepEqual(t.filter((w) => w.key).map((w) => w.word), ['Chili', 'Puffs', 'squashed.', 'Refund']);
  assert.equal(t.length, 8);
  assert.deepEqual(tokenize('', ['x']), []);
});

test('stations and steps get a status each', () => {
  const s = stationStates([{ label: 'a' }, { label: 'b' }, { label: 'c' }], 1);
  assert.deepEqual(s.map((x) => x.status), ['done', 'current', 'upcoming']);
  assert.deepEqual(stationStates([{ label: 'a' }], 0, true).map((x) => x.status), ['done']);
  const st = stepStates(['one', 'two'], 1);
  assert.deepEqual(st.map((x) => [x.label, x.status]), [['one', 'done'], ['two', 'active']]);
  assert.deepEqual(stepStates(['one'], 1).map((x) => x.status), ['done']);
});

test('initials', () => {
  assert.equal(initials('Inès Marchal'), 'IM');
  assert.equal(initials('Inès'), 'IN');
  assert.equal(initials(''), '?');
});

test('fill timeline: fields fill in order, then everything is done', () => {
  const fields = [{ name: 'a', value: 'abcd' }, { name: 'b', value: 'xy' }];
  const tl = fillTimeline(fields, 10, 100);
  assert.deepEqual(tl.map((s) => [s.start, s.end]), [[100, 140], [240, 260]]);
  assert.deepEqual(fillAt(tl, fields, 50), { index: 0, chars: 0, moving: true });
  assert.equal(fillAt(tl, fields, 120).chars, 3);
  assert.equal(fillAt(tl, fields, 200).index, 1);
  assert.equal(fillAt(tl, fields, 1000).index, 2);
});

test('voice chips appear once their word is heard', () => {
  const acts = [{ label: 'a', at: 2 }, { label: 'b', at: 5 }];
  assert.equal(chipsAt(acts, 1).length, 0);
  assert.equal(chipsAt(acts, 2).length, 1, 'a chip at 2 shows with the 2nd word, not the 3rd');
  assert.equal(chipsAt(acts, 4).length, 1);
  assert.equal(chipsAt(acts, 5).length, 2);
  assert.equal(chipsAt(acts, 99).length, 2);
});

test('toMs accepts ms, numeric strings and ISO dates', () => {
  assert.equal(toMs(5), 5);
  assert.equal(toMs('42'), 42);
  assert.equal(toMs('2026-12-19T00:00:00Z'), Date.UTC(2026, 11, 19));
  assert.ok(Number.isNaN(toMs('')));
});

test('voice mode: every token it reads has a default, and no two brands compose it alike', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const kit = read('../tokens/tokens.css');
  for (const [, name] of read('../client/voice-mode.js').matchAll(/var\((--vg-voice-[a-z-]+)/g)) assert.ok(kit.includes(`  ${name}: `), name);
  const ids = ['bonk', 'orvelle', 'segfault', 'fern', 'overprint', 'wobble', 'atlas', 'lapcount'];
  const of = (css) => new Map([...css.matchAll(/^  (--vg-voice-[a-z-]+): ([^;]+);/gm)].map((m) => [m[1], m[2]]));
  const brands = ids.map((id) => [id, of(read(`../themes/${id}.css`))]);
  brands.forEach(([a, x], i) => brands.slice(i + 1).forEach(([b, y]) => {
    const apart = ['mark-order', 'mark-flow', 'disc-w', 'disc-radius', 'said-align', 'said-bg', 'key-h', 'key-in', 'btn-flex'].filter((k) => x.get(`--vg-voice-${k}`) !== y.get(`--vg-voice-${k}`));
    assert.ok(apart.length >= 3, `${a} and ${b} differ only by ${apart}`);
  }));
});
