// node --test tests/layers.test.mjs
// Pure logic of the layers library. No DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  calmEase, cascadeDelay, scoreCommand, searchCommands, markMatches, moveIndex, typeahead, createDrain,
  clockText, spokenClock, dragCloses, placeFloat, onScale, levelBars, initials, safeHref,
} from '../layers/_logic.js';

test('a panel slides on the brand curve without its bounce', () => {
  assert.equal(calmEase('cubic-bezier(0.34, 1.56, 0.64, 1)'), 'cubic-bezier(0.34, 1, 0.64, 1)');
  assert.equal(calmEase('cubic-bezier(0.28, 1.9, 0.5, 0.86)'), 'cubic-bezier(0.28, 1, 0.5, 1)');
  assert.equal(calmEase('cubic-bezier(0.25, 0.25, 0.6, 1)'), 'cubic-bezier(0.25, 0.25, 0.6, 1)');
  assert.equal(calmEase('steps(2, end)'), 'steps(2, end)');
  assert.equal(calmEase(''), 'ease-out');
});

test('the cascade is capped at the fifth block', () => {
  assert.deepEqual([0, 1, 4, 5, 40].map((i) => cascadeDelay(i, 55)), [0, 55, 220, 220, 220]);
});

const items = [
  { id: 'a', label: 'Publish the results', group: 'Actions' },
  { id: 'b', label: 'Inès Martin', hint: 'Bib 418', group: 'Runners' },
  { id: 'c', label: 'Results of Annecy', group: 'Races' },
  { id: 'd', label: 'Find a lap', group: 'Actions', keywords: 'lost chip' },
];

test('search ignores accents, needs every word, and puts the best match first', () => {
  assert.equal(searchCommands(items, 'ines')[0].items[0].id, 'b');
  assert.deepEqual(searchCommands(items, 'results').map((g) => g.group), ['Races', 'Actions']);
  assert.equal(searchCommands(items, 'chip')[0].items[0].id, 'd');
  assert.equal(scoreCommand(items[0], 'publish annecy'), 0);
  assert.deepEqual(searchCommands(items, 'zzz'), []);
  assert.equal(searchCommands(items, '').flatMap((g) => g.items).length, 4);
  assert.deepEqual(searchCommands(undefined, 'a'), []);
});

test('matches are marked in the original text', () => {
  assert.deepEqual(markMatches('Inès Martin', 'ines'), [{ text: 'Inès', hit: true }, { text: ' Martin', hit: false }]);
  assert.deepEqual(markMatches('Lap', ''), [{ text: 'Lap', hit: false }]);
  assert.equal(markMatches('Straße 12', '12').at(-1).text, '12');
});

test('arrows wrap, Home and End jump', () => {
  assert.equal(moveIndex(2, 'ArrowDown', 3), 0);
  assert.equal(moveIndex(0, 'ArrowUp', 3), 2);
  assert.equal(moveIndex(-1, 'ArrowUp', 3), 2);
  assert.equal(moveIndex(1, 'End', 3), 2);
  assert.equal(moveIndex(0, 'ArrowDown', 0), -1);
});

test('typeahead: a repeated letter walks through its matches', () => {
  const l = ['Paste', 'From a link', 'Photo', 'Print'];
  assert.equal(typeahead(l, 'p', 0), 2);
  assert.equal(typeahead(l, 'pp', 2), 3);
  assert.equal(typeahead(l, 'pr', 0), 3);
  assert.equal(typeahead(l, 'x', 0), -1);
});

test('a delay that is held does not run', () => {
  let t = 0;
  const d = createDrain(10000, () => t);
  t = 4000;
  d.pause();
  d.pause();
  t = 60000;
  assert.equal(d.left(), 6000);
  d.resume();
  t = 63000;
  assert.equal(d.left(), 3000);
  assert.ok(Math.abs(d.ratio() - 0.3) < 1e-9);
  t = 99999;
  assert.equal(d.left(), 0);
});

test('clocks, written and spoken', () => {
  assert.equal(clockText(90), '1:30');
  assert.equal(clockText(3700), '1:01:40');
  assert.equal(clockText(-3), '0:00');
  assert.equal(spokenClock(61), '1 minute 1 second');
  assert.equal(spokenClock(0), '0 seconds');
});

test('a drawer closes on distance or on speed, not when pushed back', () => {
  assert.equal(dragCloses({ delta: 30, size: 400, speed: 0 }), false);
  assert.equal(dragCloses({ delta: 30, size: 400, speed: 0.9 }), true);
  assert.equal(dragCloses({ delta: 200, size: 400, speed: 0 }), true);
  assert.equal(dragCloses({ delta: 200, size: 400, speed: -0.6 }), false);
  assert.equal(dragCloses({ delta: -10, size: 400, speed: 2 }), false);
});

test('a floating panel stays in the window', () => {
  const view = { width: 390, height: 700 };
  const under = placeFloat({ anchor: { left: 300, right: 380, top: 10, bottom: 42 }, panel: { width: 240, height: 200 }, view });
  assert.deepEqual([under.side, under.x, under.y], ['bottom', 142, 48]);
  const over = placeFloat({ anchor: { left: 10, right: 90, top: 640, bottom: 672 }, panel: { width: 240, height: 200 }, view });
  assert.deepEqual([over.side, over.x, over.y], ['top', 10, 434]);
  const long = placeFloat({ anchor: { left: 10, right: 90, top: 100, bottom: 132 }, panel: { width: 240, height: 2000 }, view });
  assert.ok(long.y + long.maxHeight <= view.height);
});

test('scale, bars, initials', () => {
  assert.deepEqual([onScale(62, 0, 100), onScale(200, 0, 100), onScale(5, 3, 3)], [62, 100, 0]);
  assert.ok(levelBars(0).every((h) => h > 0));
  assert.equal(levelBars(1)[2], 1);
  assert.ok(levelBars(1)[0] < levelBars(1)[1]);
  assert.deepEqual(['Camille Durand', 'Noé', ''].map(initials), ['CD', 'NO', '']);
});

test('a link never runs code', () => {
  assert.equal(safeHref('/orders'), '/orders');
  assert.equal(safeHref('https://a.example/x'), 'https://a.example/x');
  assert.equal(safeHref('java\nscript:alert(1)'), '');
  assert.equal(safeHref('data:text/html,x'), '');
});

test('every part has examples, exactly one of them for the gallery card', () => {
  const dir = new URL('../layers/', import.meta.url);
  const tags = readdirSync(dir).filter((f) => /^[a-z].*\.js$/.test(f) && f !== 'index.js').map((f) => `vg-${f.slice(0, -3)}`);
  assert.equal(tags.length, 16);
  for (const tag of tags) {
    const src = readFileSync(new URL(`../docs/examples/${tag}.html`, import.meta.url), 'utf8');
    const heads = src.match(/<vg-example [^>]*>/g);
    assert.ok(heads.length >= 2 && heads.length <= 5, `${tag}: ${heads.length} examples`);
    assert.equal(heads.filter((h) => / card[ >]/.test(h)).length, 1, `${tag}: one card`);
  }
});
