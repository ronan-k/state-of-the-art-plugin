import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, casesFor, applyCase } from '../kinetic/cases.js';
import { keyWords, moodWorld, MOOD_IDS } from '../kinetic/moods.js';
import { worldFor, worlds } from '../kinetic/worlds.js';
import { brands } from '../themes/brand.js';

test('every brand offers the refund plus at least two other use cases', () => {
  assert.equal(brands.length, 9, 'six original brands plus wobble, atlas and lapcount');
  for (const { id } of brands) {
    assert.ok(worlds[id], `${id} has a refund world`);
    const list = casesFor(id);
    assert.equal(list[0].label, 'Refund');
    assert.ok(list.length >= 3, id);
  }
});

test('every case has the five roles, a money flow and its own wording', () => {
  for (const [b, cs] of Object.entries(CASES)) for (const [id, c] of Object.entries(cs)) {
    const w = applyCase(worldFor(b), b, id);
    const k = keyWords(w);
    assert.deepEqual(Object.keys(k).sort(), ['action', 'amount', 'defect', 'item', 'notify'], `${b}/${id}`);
    assert.ok(['in', 'out'].includes(w.flow), `${b}/${id}`);
    assert.equal(w.items[0].name.toLowerCase(), k.item.toLowerCase(), `${b}/${id}: the named item is the first one on screen`);
    for (const f of ['notifyLabel', 'receiptKicker', 'eta', 'greet', 'doneMsg', 'sticker', 'actionLabel']) assert.ok(w[f], `${b}/${id} ${f}`);
  }
});

test('moods rewrite non-refund cases without refund words', () => {
  for (const [b, cs] of Object.entries(CASES)) for (const id of Object.keys(cs)) for (const m of MOOD_IDS) {
    const w = moodWorld(applyCase(worldFor(b), b, id), m);
    assert.equal(Object.keys(keyWords(w)).length, 5, `${b}/${id}/${m}`);
    assert.doesNotMatch(w.sentence + w.doneMsg, /refund|came .* again/i, `${b}/${id}/${m}`);
  }
});

test('no case means the refund world', () => {
  assert.equal(applyCase(worldFor('bonk'), 'bonk', '').kind, 'refund');
});

test('every brand has its own choreography, all four hooks, and its own phone layout', async () => {
  const { CHOREO_NAMES, choreo } = await import('../kinetic/choreo.js');
  const { readFileSync } = await import('node:fs');
  const scene = readFileSync(new URL('../kinetic/scene.js', import.meta.url), 'utf8');
  const tracks = readFileSync(new URL('../kinetic/_tracks.js', import.meta.url), 'utf8');
  assert.equal(new Set(Object.values(CHOREO_NAMES)).size, brands.length, 'one distinct choreography per brand');
  for (const { id } of brands) {
    assert.ok(CHOREO_NAMES[id], `${id} is in CHOREO_NAMES`);
    const c = choreo(id);
    assert.equal(c.name, CHOREO_NAMES[id]);
    for (const hook of ['speak', 'travel', 'pay', 'stamp']) assert.equal(typeof c[hook], 'function', `${id}.${hook}`);
    if (id !== 'base') assert.ok((scene + tracks).includes(`[data-world="${id}"]`), `${id} lays its phone out in scene.js or _tracks.js`);
  }
});
