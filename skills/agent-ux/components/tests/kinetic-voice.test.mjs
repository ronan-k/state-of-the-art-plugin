import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  voiceProfile, syllables, speechTokens, wordTimeline, barLevel, confirmLine, stackFor, VOICE, BEATS,
} from '../kinetic/voice.js';
import { worldFor } from '../kinetic/worlds.js';
import { applyCase, CASES } from '../kinetic/cases.js';
import { moodWorld, MOOD_IDS } from '../kinetic/moods.js';

const BRANDS = ['base', 'bonk', 'orvelle', 'segfault', 'overprint', 'fern', 'wobble', 'atlas', 'lapcount'];

test('the module loads in node without defining the element', () => {
  assert.equal(typeof globalThis.customElements, 'undefined');
});

test('syllables: vowel groups, at least one', () => {
  assert.equal(syllables('Refund'), 2);
  assert.equal(syllables('quick'), 1);
  assert.equal(syllables('8'), 1);
  assert.equal(syllables('Chili'), 2);
  assert.equal(syllables('—'), 1);
});

test('punctuation hugs the word before it', () => {
  const t = speechTokens('[Refund] [8 euros], quick. [Squashed] [Chili Puffs].');
  assert.deepEqual(t.map((x) => x.text), ['Refund', '8 euros', 'quick.', 'Squashed', 'Chili Puffs']);
  assert.equal(t[1].tail, ',');
  assert.equal(t[4].tail, '.');
  assert.equal(t.filter((x) => x.key).length, 4);
});

test('the voice follows the mood: hurried is faster than relaxed, let down is quieter and slower', () => {
  for (const b of BRANDS) {
    const relaxed = voiceProfile('relaxed', b);
    const hurried = voiceProfile('hurried', b);
    const letdown = voiceProfile('letdown', b);
    const annoyed = voiceProfile('annoyed', b);
    assert.ok(hurried.syllable < relaxed.syllable, b);
    assert.ok(letdown.syllable > relaxed.syllable, b);
    assert.ok(letdown.energy < relaxed.energy, b);
    assert.ok(annoyed.jitter > relaxed.jitter, b);
    assert.ok(annoyed.energy <= 1 && annoyed.energy > 0, b);
  }
  assert.deepEqual(voiceProfile('nope', 'nope'), voiceProfile('relaxed', 'base'));
  assert.equal(voiceProfile('relaxed', 'segfault').quant, 8);
});

test('a full stop or a comma adds a pause, wherever it sits', () => {
  const prof = voiceProfile('relaxed', 'base');
  const a = wordTimeline(speechTokens('[Refund] quick now'), prof);
  const b = wordTimeline(speechTokens('[Refund], quick. now'), prof);
  assert.equal(b.words[1].start - a.words[1].start, prof.pause);
  assert.equal(b.words[2].start - a.words[2].start, prof.pause * 2);
});

test('a hurried sentence is heard in less time than a let-down one', () => {
  const toks = speechTokens(worldFor('bonk').sentence);
  const fast = wordTimeline(toks, voiceProfile('hurried', 'bonk'));
  const slow = wordTimeline(toks, voiceProfile('letdown', 'bonk'));
  assert.equal(fast.words.length, toks.length);
  assert.ok(fast.total < slow.total);
  // words start in order and never overlap
  for (let i = 1; i < fast.words.length; i++) assert.ok(fast.words[i].start >= fast.words[i - 1].start + fast.words[i - 1].dur);
});

test('bar levels stay in range, are deterministic, and speech is louder than idle', () => {
  for (const mood of Object.keys(VOICE)) {
    const prof = voiceProfile(mood, 'base');
    let idle = 0, user = 0;
    for (let t = 0; t < 3000; t += 37) {
      for (let i = 0; i < 24; i++) {
        for (const mode of ['idle', 'user', 'agent', 'wait', 'yes', 'rewind']) {
          const v = barLevel(i, 24, t, prof, mode);
          assert.ok(v >= 0.02 && v <= 1, `${mood} ${mode} ${v}`);
        }
        idle += barLevel(i, 24, t, prof, 'idle');
        user += barLevel(i, 24, t, prof, 'user');
      }
    }
    assert.ok(user > idle * 2, mood);
    assert.equal(barLevel(3, 24, 1234, prof, 'user'), barLevel(3, 24, 1234, prof, 'user'));
  }
});

test('bars near the orb are louder than the outer edge', () => {
  const prof = voiceProfile('relaxed', 'base');
  let near = 0, far = 0;
  for (let t = 0; t < 4000; t += 23) { near += barLevel(0, 30, t, prof, 'user'); far += barLevel(29, 30, t, prof, 'user'); }
  assert.ok(near > far * 2);
});

test('stepped brands quantise their levels', () => {
  const prof = voiceProfile('annoyed', 'segfault');
  for (let t = 0; t < 2000; t += 41) {
    const v = barLevel(5, 20, t, prof, 'user');
    assert.ok(Math.abs(v * 8 - Math.round(v * 8)) < 1e-9, String(v));
  }
});

test('every brand, case and mood gives a full action stack and a confirm line that names the money and the card', () => {
  for (const b of BRANDS) {
    for (const caseId of ['', ...Object.keys(CASES[b] || {})]) {
      for (const mood of MOOD_IDS) {
        const w = moodWorld(applyCase(worldFor(b), b, caseId), mood);
        const stack = stackFor(w);
        assert.deepEqual(stack.map((c) => c.id), ['find', 'change', 'pay', 'notify'], `${b}/${caseId}/${mood}`);
        for (const c of stack) assert.ok(c.value && c.kicker, `${b}/${caseId}/${mood} ${c.id}`);
        assert.equal(stack[2].tier, 'costly');
        const line = confirmLine(w, '8,00 €');
        assert.match(line, /8,00 €/);
        assert.ok(line.includes(w.card), line);
        assert.ok(line.startsWith(w.actionLabel), line);
        assert.equal(speechTokens(w.sentence).filter((t) => t.key).length, 5, `${b}/${caseId}/${mood}`);
      }
    }
  }
});

test('money goes back on a refund and out on an order', () => {
  assert.match(confirmLine(applyCase(worldFor('bonk'), 'bonk', ''), '8,00 €'), /back to Visa/);
  assert.match(confirmLine(applyCase(worldFor('bonk'), 'bonk', 'reorder'), '16 €'), /on Visa/);
});

test('six beats, from listening to taking it back', () => {
  assert.equal(BEATS.length, 6);
  assert.equal(BEATS[0], 'Listening');
  assert.equal(BEATS.at(-1), 'Taking it back');
});

test('kinetic/index.js registers and re-exports voice.js', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../kinetic/index.js', import.meta.url), 'utf8');
  assert.match(src, /export \* from '\.\/voice\.js'/);
});
