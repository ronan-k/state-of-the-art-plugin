import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quad, arcControl, flightFrames, landingFrames, personality, tokenize, overshoots } from '../kinetic/_path.js';

test('arc starts and ends at the endpoints and bows upward', () => {
  const a = { x: 0, y: 100 };
  const b = { x: 200, y: 100 };
  const c = arcControl(a, b, 0.5);
  assert.deepEqual(quad(a, c, b, 0), a);
  assert.deepEqual(quad(a, c, b, 1), b);
  assert.ok(quad(a, c, b, 0.5).y < 100, 'midpoint is above the line');
});

test('flight frames run from rest to the target offset', () => {
  const f = flightFrames({ x: 10, y: 10 }, { x: 110, y: 60 }, { steps: 10 });
  assert.equal(f.length, 11);
  assert.equal(f[0].offset, 0);
  assert.equal(f.at(-1).offset, 1);
  assert.match(f[0].transform, /^translate\(0px, 0px\)/);
  assert.match(f.at(-1).transform, /^translate\(100px, 50px\)/);
});

test('a rigid flight never stretches', () => {
  const f = flightFrames({ x: 0, y: 0 }, { x: 300, y: 0 }, { stretch: 0, tilt: 0 });
  for (const k of f) assert.match(k.transform, /scale\(1, 1\)$/);
});

test('no landing squash when the amount is zero', () => {
  assert.ok(landingFrames(0).every((k) => k.transform === 'scale(1, 1)'));
  assert.equal(landingFrames(0.2).length, 4);
});

test('personality reads overshoot and steps from brand tokens', () => {
  const bonk = personality({ dur3: 480, easeOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)', spring: 'linear(0, 1.2 20%, 1)' });
  assert.ok(bonk.overshoot);
  assert.ok(bonk.stretch > 0.2);
  const calm = personality({ dur3: 320, easeOut: 'cubic-bezier(0.2, 0, 0, 1)', spring: 'cubic-bezier(0.2, 0, 0, 1)' });
  assert.equal(calm.overshoot, false);
  const term = personality({ dur3: 200, easeOut: 'steps(4, end)' });
  assert.equal(term.stepped, true);
  assert.equal(term.stretch, 0);
  assert.ok(term.flight >= 420);
});

test('tokenize marks bracketed words as actionable', () => {
  assert.deepEqual(tokenize('Refund [8 €] for the [squashed]'), [
    { text: 'Refund', key: false }, { text: '8 €', key: true }, { text: 'for', key: false },
    { text: 'the', key: false }, { text: 'squashed', key: true },
  ]);
});

test('overshoot detection reads the curve, not the function name', () => {
  assert.equal(overshoots('cubic-bezier(0.34, 1.56, 0.64, 1)'), true);
  assert.equal(overshoots('cubic-bezier(0.22, 0.8, 0.26, 1)'), false);
  assert.equal(overshoots('linear(0, 0.5 20%, 0.99 60%, 1)'), false);
  assert.equal(overshoots('linear(0, 0.7 10%, 1.2745 19.65%, 1)'), true);
  assert.equal(overshoots('steps(2, end)'), false);
});

/* ---------- <vg-kinetic-scene paused> ---------- */

globalThis.HTMLElement ??= class { attachShadow() { return {}; } };
globalThis.CSSStyleSheet ??= class { replaceSync() {} };
globalThis.customElements ??= { get: () => undefined, define() {} };
const { VgKineticScene } = await import('../kinetic/scene.js');

/** A scene without a page: only what restart(), onToggle() and the `paused` prop touch. */
function scene(paused) {
  const anim = (playState) => ({ playState, play() { this.playState = 'running'; }, pause() { this.playState = 'paused'; }, cancel() {} });
  const el = Object.create(VgKineticScene.prototype);
  const anims = [anim('running'), anim('finished')];
  Object.assign(el, { played: 0, anims, _started: true, once: true, mood: '', _v: { paused } });
  Object.defineProperty(el, 'paused', { get() { return this._v.paused; }, set(v) { if (v !== this._v.paused) { this._v.paused = v; this.changed('paused', v); } } });
  Object.defineProperty(el, 'shadowRoot', { value: { getAnimations: () => anims } });
  el.update = () => {};
  el._setPlayButton = () => {};
  el.$ = () => ({ classList: { add() {} } });
  el._tokens = () => ({ dur1: 120, dur2: 200, dur3: 320, easeOut: 'ease-out', spring: 'ease-out', gentle: 'ease-out' });
  el._play = async () => { el.played++; };
  return el;
}

test('a paused scene holds: restart() keeps `paused` and plays nothing until it is released', async () => {
  globalThis.matchMedia ??= () => ({ matches: false });
  globalThis.document ??= {};
  document.documentElement ??= { classList: { contains: () => false } };
  globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 0);
  const el = scene(true);
  await el.restart();
  await el.restart();
  assert.equal(el.paused, true);
  assert.equal(el.played, 0);
  el.paused = false;
  assert.equal(el.played, 1, 'released: the story starts');
  const auto = scene(false);
  await auto.restart();
  assert.equal(auto.played, 1, 'without paused it plays at once');
  const again = scene(true);
  await again.onReplay();
  assert.deepEqual([again.paused, again.played], [false, 1], 'Replay asks to play');
});

test('pausing at run time freezes the moves under way and resuming leaves finished ones alone', () => {
  const el = scene(false);
  el.paused = true;
  assert.deepEqual(el.anims.map((a) => a.playState), ['paused', 'finished']);
  el.onToggle();
  assert.equal(el.paused, false);
  assert.deepEqual(el.anims.map((a) => a.playState), ['running', 'finished']);
});
