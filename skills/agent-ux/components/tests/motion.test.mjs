// node --test tests/motion.test.mjs — pure logic of the motion library, no DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  spring, springLinear, settle, dampingRatio, PRESETS, UI_PRESETS, createFollower,
  stagger, interpolate, clamp, lerp, cubicBezier, parseEasing, parseLinear,
} from '../motion/spring.js';
import { flipDelta, flipTransform, relativeRect, offsetRect } from '../motion/_flip.js';
import { formatNumber, numberFormatOptions, rollPlan, direction } from '../motion/_number.js';
import { splitWords, appendDiff } from '../motion/_words.js';
import { springTokens, tokenStem } from '../motion/_gen-tokens.mjs';

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);

/* ---------- basics ---------- */

test('clamp, lerp', () => {
  assert.equal(clamp(-1), 0);
  assert.equal(clamp(2), 1);
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(lerp(10, 20, 0.25), 12.5);
});

test('interpolate maps ranges, clamps by default, takes several stops', () => {
  assert.equal(interpolate(0.5, [0, 1], [0, 200]), 100);
  assert.equal(interpolate(2, [0, 1], [0, 200]), 200);
  assert.equal(interpolate(2, [0, 1], [0, 200], { clamp: false }), 400);
  assert.equal(interpolate(0.1, [0, 0.2, 1], [0, 1, 1]), 0.5);
  assert.equal(interpolate(0.6, [0, 0.2, 1], [0, 1, 1]), 1);
  assert.equal(interpolate(0.5, [0, 1], [0, 100], { ease: (t) => t * t }), 25);
  assert.equal(interpolate(3, [1, 1], [5, 9]), 9); // zero-width segment does not divide by zero
});

test('stagger grows by step and never exceeds the cap', () => {
  assert.equal(stagger(0), 0);
  assert.equal(stagger(1), 40);
  assert.equal(stagger(3, { step: 30, max: 200 }), 90);
  assert.equal(stagger(5), 200);
  assert.equal(stagger(199), 200);
  assert.equal(stagger(50, { step: 40, max: 120 }), 120);
  assert.equal(stagger(-2), 0);
  assert.equal(stagger(4, { step: 0, max: 200 }), 0); // reduced motion: step token is 0
  let prev = -1;
  for (let i = 0; i < 300; i++) { const d = stagger(i); assert.ok(d >= prev && d <= 200); prev = d; }
});

/* ---------- spring ---------- */

test('spring starts at 0 and settles at 1 in every damping regime', () => {
  for (const cfg of [PRESETS.snappy, PRESETS.gentle, PRESETS.firm, PRESETS.playful, { stiffness: 100, damping: 4 }, { stiffness: 100, damping: 80 }]) {
    const s = spring(cfg);
    assert.equal(s.position(0), 0);
    near(s.position(20), 1, 1e-6);
    near(s.velocity(20), 0, 1e-6);
  }
});

test('spring velocity is the derivative of position', () => {
  for (const cfg of [PRESETS.snappy, PRESETS.gentle, PRESETS.firm, { ...PRESETS.gentle, velocity: 4 }]) {
    const s = spring(cfg);
    for (const t of [0.01, 0.05, 0.12]) {
      const h = 1e-6;
      near(s.velocity(t), (s.position(t + h) - s.position(t - h)) / (2 * h), 1e-3);
    }
  }
});

test('initial velocity is honoured', () => {
  const s = spring({ ...PRESETS.gentle, velocity: 6 });
  assert.equal(s.velocity(0), 6);
  assert.ok(s.position(0.01) > spring(PRESETS.gentle).position(0.01));
});

test('UI presets overshoot by 2% at most; playful is the only bouncy one', () => {
  for (const name of UI_PRESETS) {
    const { overshoot } = settle(name);
    assert.ok(overshoot <= 0.02, `${name} overshoots ${overshoot}`);
  }
  assert.ok(settle('playful').overshoot > 0.1);
  assert.ok(!UI_PRESETS.includes('playful'));
  assert.ok(dampingRatio('playful') < 0.6);
  near(dampingRatio('gentle'), 1, 1e-9);
});

test('UI presets settle inside the 320 ms budget', () => {
  for (const name of UI_PRESETS) {
    const { durationMs } = settle(name);
    assert.ok(durationMs > 100 && durationMs <= 320, `${name}: ${durationMs} ms`);
  }
  // The overshooting brand knob rings, but it is capped by the same ceiling.
  assert.ok(settle('playful').durationMs <= 320, `playful: ${settle('playful').durationMs} ms`);
});

test('the overshoot is a brand knob: off by default, opt-in by name', () => {
  const sheet = readFileSync(new URL('../motion/motion.css', import.meta.url), 'utf8');
  assert.ok(sheet.includes('--vg-spring-playful: var(--vg-spring-gentle);'));
  assert.ok(sheet.includes('--vg-spring-playful-dur: var(--vg-spring-gentle-dur);'));
  assert.ok(!/--vg-spring-playful:\s*(linear|cubic-bezier)\(/.test(sheet), 'the playful token carries no curve of its own');
  assert.match(sheet, /\[data-overshoot\][^{]*\{\s*--vg-spring-playful: var\(--vg-brand-overshoot\);/);
  assert.ok(settle('playful').overshoot < 0.15);
});

test('after durationMs the spring stays within restDelta of 1', () => {
  for (const name of Object.keys(PRESETS)) {
    const { durationMs } = settle(name);
    const s = spring(name);
    for (let ms = durationMs; ms < durationMs + 400; ms += 7) assert.ok(Math.abs(1 - s.position(ms / 1000)) <= 0.001);
  }
});

test('duration is monotonic with damping', () => {
  // Overdamped: more damping is slower, strictly.
  let prev = 0;
  for (const damping of [60, 70, 80, 100, 130, 170]) {
    const { durationMs } = settle({ stiffness: 900, damping });
    assert.ok(durationMs > prev, `damping ${damping}: ${durationMs} ms after ${prev} ms`);
    prev = durationMs;
  }
  // Underdamped: more damping rings for less time.
  prev = Infinity;
  for (const damping of [6, 12, 24, 36, 48]) {
    const { durationMs } = settle({ stiffness: 900, damping });
    assert.ok(durationMs < prev, `damping ${damping}: ${durationMs} ms after ${prev} ms`);
    prev = durationMs;
  }
});

test('stiffer springs settle faster at the same damping ratio', () => {
  const at = (k) => settle({ stiffness: k, damping: 2 * Math.sqrt(k) }).durationMs;
  assert.ok(at(400) > at(900) && at(900) > at(2500));
});

test('springLinear gives a valid CSS linear() with times strictly increasing', () => {
  for (const name of Object.keys(PRESETS)) {
    const { css, durationMs, points } = springLinear(name);
    assert.match(css, /^linear\(0, (?:-?\d+(?:\.\d+)? \d+(?:\.\d+)?%, )+1\)$/, css);
    const stops = parseLinear(css.slice(7, -1));
    assert.ok(stops, 'parses');
    assert.equal(stops[0][0], 0);
    assert.equal(stops[0][1], 0);
    assert.equal(stops.at(-1)[0], 1);
    assert.equal(stops.at(-1)[1], 1);
    for (let i = 1; i < stops.length; i++) assert.ok(stops[i][0] > stops[i - 1][0], `${name}: stop ${i} goes back in time`);
    assert.ok(points.length >= 6 && points.length <= 32, `${name}: ${points.length} stops`);
    assert.ok(Number.isInteger(durationMs) && durationMs > 0);
  }
});

test('the linear() curve stays within 1% of the true spring', () => {
  for (const name of Object.keys(PRESETS)) {
    const { css, durationMs } = springLinear(name);
    const f = parseEasing(css);
    const s = spring(name);
    for (let i = 1; i < 200; i++) {
      const t = i / 200;
      assert.ok(Math.abs(f(t) - s.position((t * durationMs) / 1000)) < 0.01, `${name} at ${t}`);
    }
  }
});

test('non-overshooting presets produce values that never decrease', () => {
  for (const name of ['gentle', 'firm']) {
    const { points } = springLinear(name);
    for (let i = 1; i < points.length; i++) assert.ok(points[i][1] >= points[i - 1][1]);
  }
});

test('springLinear accepts raw parameters and an initial velocity', () => {
  const a = springLinear({ stiffness: 900, damping: 60, mass: 1 });
  assert.equal(a.css, springLinear('gentle').css);
  const heavy = springLinear({ stiffness: 900, damping: 60, mass: 4 });
  assert.ok(heavy.durationMs > a.durationMs);
  const pushed = springLinear({ stiffness: 900, damping: 60, mass: 1, velocity: 90 });
  assert.ok(pushed.overshoot > 0);
  assert.throws(() => springLinear('wobbly'));
});

test('motion.css carries exactly the curves and durations the solver produces', () => {
  const sheet = readFileSync(new URL('../motion/motion.css', import.meta.url), 'utf8');
  const t = springTokens();
  for (const line of [...t.easings.split('\n'), ...t.durations.split('\n')]) assert.ok(sheet.includes(line.trim()), `motion.css is missing: ${line.trim().slice(0, 60)}`);
  for (const name of Object.keys(PRESETS)) assert.match(sheet, new RegExp(`${tokenStem(name)}: cubic-bezier\\(`), `${name} has a cubic-bezier fallback`);
  assert.ok(sheet.includes('@supports (transition-timing-function: linear(0, 1))'));
});

test('cubicBezier and parseEasing', () => {
  const f = cubicBezier(0.2, 0.8, 0.2, 1);
  assert.equal(f(0), 0);
  assert.equal(f(1), 1);
  assert.ok(f(0.3) > 0.3); // ease-out is ahead of linear
  near(parseEasing('cubic-bezier(0.2, 0.8, 0.2, 1)')(0.3), f(0.3));
  near(parseEasing('linear')(0.4), 0.4);
  near(parseEasing('linear(0, 0.5 20%, 1)')(0.1), 0.25);
  near(parseEasing('linear(0, 0.5, 1)')(0.75), 0.75);
  assert.equal(parseEasing('steps(4)'), null);
  assert.equal(parseEasing('cubic-bezier(1, 2)'), null);
  assert.equal(parseLinear('0'), null);
  assert.deepEqual(parseLinear('0, 0.25, 0.5 50%, 1'), [[0, 0], [0.25, 0.25], [0.5, 0.5], [1, 1]]);
});

/* ---------- follower ---------- */

test('follower converges on its target and reports done', () => {
  const f = createFollower({ value: 0 });
  f.set(100);
  assert.equal(f.done, false);
  let frames = 0;
  while (!f.done && frames < 600) { f.step(1000 / 60); frames++; }
  assert.equal(f.value, 100);
  assert.equal(f.velocity, 0);
  assert.ok(frames < 120, `${frames} frames`);
});

test('follower never overshoots from rest', () => {
  const f = createFollower({ value: 0, target: 1 });
  let prev = 0;
  for (let i = 0; i < 200; i++) {
    const v = f.step(8);
    assert.ok(v >= prev - 1e-12 && v <= 1 + 1e-12);
    prev = v;
  }
});

test('follower is frame-rate independent', () => {
  const a = createFollower({ value: 0, target: 50 });
  const b = createFollower({ value: 0, target: 50 });
  a.step(96);
  for (let i = 0; i < 12; i++) b.step(8);
  near(a.value, b.value, 1e-9);
  near(a.velocity, b.velocity, 1e-9);
});

test('follower keeps its velocity when interrupted', () => {
  const f = createFollower({ value: 0, target: 100 });
  for (let i = 0; i < 6; i++) f.step(16);
  const before = f.velocity;
  const at = f.value;
  assert.ok(before > 0);
  f.set(-50); // turn around mid-flight
  assert.equal(f.velocity, before); // no kink at the moment of retargeting
  assert.equal(f.value, at);
  const next = f.step(4);
  assert.ok(next > at, 'still carried forward by its momentum for a moment');
  for (let i = 0; i < 400 && !f.done; i++) f.step(16);
  assert.equal(f.value, -50);
});

test('follower jump teleports and stops', () => {
  const f = createFollower({ value: 0, target: 10 });
  f.step(16);
  f.jump(42);
  assert.equal(f.value, 42);
  assert.equal(f.velocity, 0);
  assert.equal(f.done, true);
  assert.equal(f.step(0), 42);
});

/* ---------- numbers ---------- */

test('formatNumber: currency, compact, percent, decimals', () => {
  assert.equal(formatNumber(1284.5, { format: 'currency', currency: 'EUR', locale: 'en-IE' }), '€1,284.50');
  assert.equal(formatNumber(84, { format: 'currency', currency: 'EUR', locale: 'fr-FR' }).replace(/\s/g, ' '), '84,00 €');
  assert.equal(formatNumber(84, { format: 'currency', currency: 'USD', locale: 'en-US', digits: 0 }), '$84');
  assert.equal(formatNumber(12400, { format: 'compact', locale: 'en-US' }), '12K');
  assert.equal(formatNumber(1250000, { format: 'currency', currency: 'USD', compact: true, locale: 'en-US' }), '$1.3M');
  assert.equal(formatNumber(0.425, { format: 'percent', locale: 'en-US' }), '43%');
  assert.equal(formatNumber(0.425, { format: 'percent', locale: 'en-US', digits: 1 }), '42.5%');
  assert.equal(formatNumber(3, { locale: 'en-US', minDigits: 2 }), '3.00');
  assert.equal(formatNumber(1234567, { locale: 'en-US' }), '1,234,567');
});

test('formatNumber: values that are not numbers, bad options', () => {
  assert.equal(formatNumber(NaN), '—');
  assert.equal(formatNumber(null), '—');
  assert.equal(formatNumber(''), '—');
  assert.equal(formatNumber('12', { locale: 'en-US' }), '12');
  assert.equal(formatNumber(5, { format: 'currency', currency: 'not-a-code', locale: 'en-US' }).replace(/\s/g, ' '), '5.00 not-a-code'); // falls back, does not throw
  assert.deepEqual(numberFormatOptions({ format: 'decimal', minDigits: 3, digits: 1 }), { maximumFractionDigits: 3, minimumFractionDigits: 3 });
  assert.deepEqual(numberFormatOptions({ format: 'percent', digits: '' }), { style: 'percent' });
});

test('direction', () => {
  assert.equal(direction(1, 2), 1);
  assert.equal(direction(2, 1), -1);
  assert.equal(direction(2, 2), 0);
  assert.equal(direction(undefined, 2), 0);
});

const rolling = (plan) => plan.filter((p) => p.roll).map((p) => `${p.from}>${p.ch}`);

test('rollPlan: only the digits that changed roll, in the direction of the change', () => {
  const up = rollPlan('€1,284.50', '€1,291.50', 1);
  assert.equal(up.map((p) => p.ch).join(''), '€1,291.50');
  assert.deepEqual(rolling(up), ['8>9', '4>1']);
  assert.ok(up.filter((p) => p.roll).every((p) => p.roll === 1));
  const down = rollPlan('120', '119', -1);
  assert.deepEqual(rolling(down), ['2>1', '0>9']);
  assert.ok(down.filter((p) => p.roll).every((p) => p.roll === -1));
});

test('rollPlan: aligned from the right, so a new leading digit is a new column', () => {
  const plan = rollPlan('99', '100', 1);
  assert.deepEqual(rolling(plan), ['>1', '9>0', '9>0']);
  assert.deepEqual(plan.map((p) => p.key), ['r2', 'r1', 'r0']);
  // rolling starts at the units: order counts from the right
  assert.deepEqual(plan.map((p) => p.order), [2, 1, 0]);
  // fewer digits: the leftover column simply goes
  assert.deepEqual(rolling(rollPlan('100', '99', -1)), ['0>9', '0>9']);
});

test('rollPlan: separators and signs never roll; trailing symbols keep digits aligned', () => {
  const plan = rollPlan('84,00 €', '1 284,00 €', 1);
  assert.equal(plan.filter((p) => !p.digit).every((p) => p.roll === 0), true);
  assert.deepEqual(rolling(plan), ['>1', '>2']);
  const sym = rollPlan('12K', '1.3M', 1);
  assert.deepEqual(rolling(sym), ['>1', '2>3']);
  assert.equal(sym.at(-1).roll, 0); // K -> M swaps in place
});

test('rollPlan: no direction or no previous text means nothing rolls', () => {
  assert.equal(rollPlan('', '42', 1).some((p) => p.roll), false);
  assert.equal(rollPlan('41', '42', 0).some((p) => p.roll), false);
  assert.equal(rollPlan('42', '42', 1).some((p) => p.roll), false);
  assert.deepEqual(rollPlan('7', '', 1), []);
});

test('rollPlan: digits of other scripts count as digits', () => {
  assert.deepEqual(rolling(rollPlan('١٢', '١٣', 1)), ['٢>٣']);
});

/* ---------- FLIP ---------- */

const R = (left, top, width = 100, height = 40) => ({ left, top, width, height });

test('flipDelta: the invert transform takes the element back to where it was', () => {
  const d = flipDelta(R(10, 100), R(10, 148));
  assert.deepEqual({ dx: d.dx, dy: d.dy, moved: d.moved, resized: d.resized }, { dx: 0, dy: -48, moved: true, resized: false });
  assert.equal(flipTransform(d), 'translate(0px, -48px)');
  const side = flipDelta(R(220, 16), R(10, 64));
  assert.equal(flipTransform(side), 'translate(210px, -48px)');
});

test('flipDelta: applying the delta to the last rect gives the first rect back', () => {
  const first = R(33.5, 12.25, 180, 44);
  const last = R(80, 400, 360, 88);
  const d = flipDelta(first, last);
  near(last.left + d.dx, first.left);
  near(last.top + d.dy, first.top);
  near(last.width * d.sx, first.width);
  near(last.height * d.sy, first.height);
});

test('flipDelta: nothing moved, sub-pixel noise, zero-size targets', () => {
  const still = flipDelta(R(10, 10), R(10.2, 10.3));
  assert.equal(still.moved, false);
  assert.equal(still.dx, 0);
  assert.equal(flipTransform(still), 'none');
  const empty = flipDelta(R(0, 0, 100, 40), R(0, 0, 0, 0));
  assert.equal(empty.sx, 1);
  assert.equal(Number.isFinite(empty.sy), true);
});

test('flipTransform: scale only on request', () => {
  const d = flipDelta(R(0, 0, 200, 40), R(0, 60, 400, 80));
  assert.equal(flipTransform(d), 'translate(0px, -60px)');
  assert.equal(flipTransform(d, { scale: true }), 'translate(0px, -60px) scale(0.5, 0.5)');
  assert.equal(flipTransform(flipDelta(R(0, 0, 200, 40), R(0, 0, 100, 40)), { scale: true }), 'scale(2, 1)');
});

test('relativeRect and offsetRect: scroll does not change a cached position; a transform in flight does', () => {
  const host = { left: 40, top: 300 };
  const child = { left: 40, top: 348, width: 500, height: 40 };
  const rel = relativeRect(child, host);
  assert.deepEqual(rel, { left: 0, top: 48, width: 500, height: 40 });
  // page scrolled by 120px: both move, the relative rect is the same
  assert.deepEqual(relativeRect({ ...child, top: 228 }, { ...host, top: 180 }), rel);
  // interrupted mid-flight, 20px short of its place: the next FLIP starts from there
  const visual = offsetRect(rel, 0, -20);
  assert.equal(flipDelta(visual, { ...rel, top: 96 }).dy, -68);
});

/* ---------- stream text ---------- */

const texts = (tokens) => tokens.map((t) => t.text);

test('splitWords: words and whitespace, nothing lost', () => {
  const s = 'Refunded  order #4821\nto Camille\tDurand. ';
  const tokens = splitWords(s);
  assert.equal(texts(tokens).join(''), s);
  assert.deepEqual(texts(tokens), ['Refunded', '  ', 'order', ' ', '#4821', '\n', 'to', ' ', 'Camille', '\t', 'Durand.', ' ']);
  assert.deepEqual(tokens.map((t) => t.space), [false, true, false, true, false, true, false, true, false, true, false, true]);
});

test('splitWords: leading whitespace, empty and whitespace-only input', () => {
  assert.deepEqual(splitWords(''), []);
  assert.deepEqual(splitWords(null), []);
  assert.deepEqual(splitWords('   '), [{ text: '   ', space: true }]);
  assert.deepEqual(texts(splitWords(' ok')), [' ', 'ok']);
  assert.deepEqual(texts(splitWords('refun')), ['refun']); // half a word is still a token
});

test('splitWords: unicode stays whole', () => {
  const s = 'Remboursé 84,00 € à Zoë 👩‍👩‍👧 — c’est fait';
  const tokens = splitWords(s);
  assert.equal(texts(tokens).join(''), s);
  assert.ok(texts(tokens).includes('👩‍👩‍👧')); // a ZWJ sequence is never cut
  assert.ok(texts(tokens).includes('Remboursé'));
  assert.ok(texts(tokens).includes('c’est'));
  assert.deepEqual(tokens.find((t) => t.text === ' '), { text: ' ', space: true }); // no-break space is kept as written
  const combining = 'café ok';
  assert.deepEqual(texts(splitWords(combining)), ['café', ' ', 'ok']);
});

test('splitWords: scripts without spaces are cut into words, punctuation stays attached', () => {
  const s = '注文を返金しました。 OK';
  const tokens = splitWords(s);
  assert.equal(texts(tokens).join(''), s);
  assert.ok(tokens.length > 3, 'the sentence is not one token');
  assert.ok(tokens.some((t) => t.text.endsWith('。') && t.text.length > 1));
  assert.ok(!texts(tokens).includes('。'));
  // without a segmenter it degrades to one token per run
  assert.deepEqual(texts(splitWords(s, { segmenter: null })), ['注文を返金しました。', ' ', 'OK']);
});

test('splitWords: markup is text', () => {
  assert.deepEqual(texts(splitWords('<b>hi</b> <img src=x>')), ['<b>hi</b>', ' ', '<img', ' ', 'src=x>']);
});

test('appendDiff: continues, or starts over', () => {
  assert.deepEqual(appendDiff('Checking', 'Checking order'), { reset: false, delta: ' order' });
  assert.deepEqual(appendDiff('Checking', 'Checking'), { reset: false, delta: '' });
  assert.deepEqual(appendDiff('Checking order', 'Refunded'), { reset: true, delta: 'Refunded' });
  assert.deepEqual(appendDiff('', 'A'), { reset: false, delta: 'A' });
  assert.deepEqual(appendDiff(undefined, undefined), { reset: false, delta: '' });
});
