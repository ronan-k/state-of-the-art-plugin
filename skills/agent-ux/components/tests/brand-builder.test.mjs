// The brand builder's logic (docs/brand-core.js): the pack it writes, the address it shares, contrast. No DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brands, DEFAULT_BRAND } from '../themes/brand.js';
import { rules, parseBlocks, parseBrand } from '../themes/_parse.js';
import { checkBrand, describeFailures } from '../themes/contrast.js';
import { defaults, extractBrand, extractDefault } from '../themes/_extract.mjs';
import { synced } from '../themes/_sync.mjs';
import { springTokens } from '../themes/_write.js';
import * as core from '../docs/brand-core.js';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ids = brands.map((b) => b.id);
const packs = Object.fromEntries(ids.filter((id) => id !== DEFAULT_BRAND).map((id) => [id, read(`themes/${id}.css`)]));
const bases = core.readBases({ tokens: read('tokens/tokens.css'), motion: read('motion/motion.css'), packs });
const names = (css) => new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--vg-[\w-]+)\s*:/g)].map((m) => m[1]));
const seeded = (n) => () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296; };
const busy = {
  from: 'fern', name: 'Tide & Co', light: { bg: '#eef4f6', ink: '#0b5e7a', costly: '#8f4310' }, dark: { surface: '#0e2028' },
  head: 'slab', body: 'humanist', weight: 700, track: 0.02, heads: 'uppercase', labels: 'lowercase', radius: 4, border: 2.5, shadow: 'hard', speed: 1.25, ease: 'overprint', choreo: 'atlas',
};

/* ---------- the pack ---------- */

test('a generated pack sets every property themes/bonk.css sets, whatever it starts from', () => {
  const want = names(packs.bonk);
  assert.ok(want.size > 80);
  for (const from of ids) {
    const b = core.build({ from, name: 'Tide' }, bases);
    for (const css of [b.css, b.scopedCss]) {
      const have = names(css);
      assert.deepEqual([...want].filter((n) => !have.has(n)), [], `from ${from}`);
      assert.doesNotMatch(css, /undefined|NaN|\[object/);
    }
  }
});

test('a pack has the same blocks as a shipped one, page-wide and scoped', () => {
  const shape = (css, id) => rules(css).map((r) => `${r.media}|${r.selector}`.replaceAll(id, 'ID').replace(/\s+/g, ' '));
  const b = core.build({ from: 'bonk', name: 'Tide' }, bases);
  assert.equal(b.id, 'tide');
  assert.deepEqual(shape(b.css, 'tide'), shape(packs.bonk, 'bonk'));
  assert.match(b.scopedCss, /^\[data-vg-brand="tide"\] \{/m);
  assert.match(b.scopedCss, /^\[data-vg-brand="tide"\]\[data-vg-theme="dark"\] \{/m);
  assert.match(b.scopedCss, /\[data-vg-brand="tide"\]:not\(\[data-vg-theme="light"\]\)/);
  assert.doesNotMatch(b.scopedCss, /:root|data-theme|data-brand/);
});

test('starting from a brand and changing nothing gives that brand, token for token', () => {
  for (const id of ids) {
    const b = core.build({ from: id, name: 'Tide' }, bases);
    const got = parseBrand(b.css, 'tide', defaults());
    const want = id === DEFAULT_BRAND ? extractDefault() : extractBrand(id);
    for (const mode of core.MODES) {
      for (const [k, v] of Object.entries(want[mode])) {
        if (id === DEFAULT_BRAND && k.startsWith('--vg-spring-')) continue; // its curve is sampled again from the same spring
        assert.equal(got[mode][k], v, `${id} ${mode} ${k}`);
      }
    }
  }
});

test('themes/_sync.mjs would leave a saved pack as it is', () => {
  const b = core.build(busy, bases);
  assert.equal(synced(b.css, { id: b.id, motion: { springs: b.springs } }), b.css);
});

test('choices reach the pack', () => {
  const b = core.build(busy, bases);
  const { base, darkAttr, darkMedia } = parseBlocks(b.css, b.id);
  assert.equal(base['--vg-ink'], '#0b5e7a');
  assert.equal(base['--vg-radius'], '4px');
  assert.equal(base['--vg-border-w'], '2.5px');
  assert.match(base['--vg-font-display'], /^Rockwell/);
  assert.match(base['--vg-shadow-raised'], /^5px 5px 0 /);
  assert.equal(base['--vg-heading-transform'], 'uppercase');
  assert.equal(base['--vg-tier-transform'], 'lowercase');
  assert.equal(base['--vg-btn-transform'], 'none', 'a button may name a person');
  assert.equal(base['--vg-dur-2'], '225ms', 'Overprint’s 180 ms, a quarter slower');
  assert.equal(darkAttr['--vg-surface'], '#0e2028');
  assert.deepEqual(darkAttr, darkMedia);
  assert.ok(base['--vg-signal'] && base['--vg-flap'], 'the flight choreography has the colours it draws with');
  assert.ok(core.build({ from: 'orvelle', choreo: 'wobble' }, bases).tokens['candy-4']);
});

test('a slower spring takes proportionally longer', () => {
  const ms = (speed) => parseFloat(springTokens(core.build({ from: 'bonk', speed }, bases).springs).durations[0][1]);
  assert.ok(Math.abs(ms(2) / ms(1) - 2) < 0.05, `${ms(1)} ms, then ${ms(2)} ms`);
});

test('the lines to register and select the pack name it', () => {
  const b = core.build({ from: 'bonk', name: 'Tide' }, bases);
  assert.match(core.snippets(b).register, /scoped\.css[\s\S]*themes\/tide\.css/);
  assert.equal(core.snippets(b).select, '<section data-vg-brand="tide">');
  assert.equal(core.snippets(b, 'page').select, '<html data-brand="tide">');
});

test('the entry for themes/brand.js is valid code and agrees with the pack', () => {
  const read1 = (text) => new Function('svg', `return [${text}]`)((body) => `<svg viewBox="0 0 24 24">${body}</svg>`)[0];
  for (const s of [busy, { from: 'orvelle', name: "L'Été \\ 24" }, ...ids.map((from) => ({ from, name: 'Tide', speed: 1.3 }))]) {
    const b = core.build(s, bases);
    const e = read1(core.brandEntry(b));
    const { base } = parseBlocks(b.css, b.id);
    assert.equal(e.id, b.id);
    assert.equal(e.name, b.name);
    assert.deepEqual(e.motion.durations.map((n) => `${n}ms`), [1, 2, 3].map((i) => base[`--vg-dur-${i}`]));
    assert.equal(e.motion.easing, base['--vg-ease-out']);
    for (const [k, t] of [['display', 'display'], ['body', 'sans'], ['mono', 'mono']]) assert.ok(base[`--vg-font-${t}`].replaceAll('"', '').startsWith(e.fonts[k]));
    assert.equal(synced(b.css, e), b.css, 'node themes/_sync.mjs leaves the pack as it is');
    // Everything a shipped entry has, in the same order.
    assert.deepEqual(Object.keys(e), Object.keys(brands[0]));
    for (const k of ['personality', 'overshoot', 'press', 'stagger', 'enter', 'why']) assert.ok(e.motion[k], k);
    assert.ok(e.motion.why.length > 40 && e.desk.amount > 0 && e.swatches.length === 2);
  }
});

test('a shipped brand’s code: its sheets, then the line that selects it', () => {
  for (const id of ids) {
    const page = core.shippedSnippet(id);
    const element = core.shippedSnippet(id, 'element');
    for (const href of `${page}${element}`.matchAll(/href="([^"]+)"/g)) assert.ok(read(href[1]).length, href[1]);
    assert.equal(page.includes(`<html data-brand="${id}">`), id !== DEFAULT_BRAND);
    assert.match(element, new RegExp(`themes/scoped\\.css[\\s\\S]*data-vg-brand="${id}"`));
    assert.ok(core.lowest(core.build({ from: id }, bases), 'dark').ratio >= core.TEXT_MIN);
  }
});

/* ---------- the address ---------- */

test('a state survives the address', () => {
  for (const s of [busy, { from: 'segfault', name: 'Été 24' }, core.randomState(bases, { name: 'R', rng: seeded(3) })]) {
    const clean = core.sanitize(s);
    assert.deepEqual(core.decodeHash('#' + core.encodeHash(clean)), clean);
  }
  assert.ok(core.encodeHash(busy).length < 400);
});

test('a hostile address gives a valid state or nothing', () => {
  assert.equal(core.decodeHash(''), null);
  assert.equal(core.decodeHash('#output'), null);
  assert.equal(core.decodeHash('from=bonk&name=' + 'x'.repeat(3000)), null);
  assert.equal(core.decodeHash('%E0%A4%A&%%%'), null);
  const s = core.decodeHash('from=__proto__&name=*%2F%7D%3Cscript%3E%3Aroot%7B&light=ink-zzzzzz.bg-ffffff.evil-000000.constructor-111111&dark=ink-red'
    + '&r=9999&b=-4&x=NaN&w=1e9&k=Infinity&h=constructor&t=url(x)&hc=expression&s=toString&e=nope&c=../x&__proto__=1&zz=1');
  assert.deepEqual(s, { from: 'bonk', name: 'scriptroot', light: { bg: '#ffffff' }, dark: {}, radius: 28, border: 1, weight: 800 });
  const { css } = core.build(s, bases);
  assert.equal(css.split('{').length, css.split('}').length);
  assert.doesNotMatch(css, /<script|url\(/);
  for (const junk of [null, undefined, 4, 'x', [], { light: 3, dark: null, radius: {}, name: {} }]) assert.equal(core.sanitize(junk).from, 'bonk');
});

test('numbers are clamped and land on the control’s step', () => {
  const s = core.sanitize({ radius: -3, border: 2.3, speed: 9, weight: 612, track: 0.0349 });
  assert.deepEqual([s.radius, s.border, s.speed, s.weight, s.track], [0, 2.5, 2, 600, 0.03]);
  assert.equal(core.sanitize({ radius: '' }).radius, undefined);
  assert.equal(core.sanitize({ radius: null }).radius, undefined);
});

test('a pack never takes the id of a shipped brand', () => {
  assert.equal(core.packId('Bonk'), 'my-bonk');
  assert.equal(core.packId('Scoped'), 'my-scoped');
  assert.equal(core.packId('Été 24'), 'ete-24');
  assert.match(core.packId('東京'), /^[a-z][a-z0-9-]*$/);
});

/* ---------- contrast ---------- */

test('contrast: known pairs', () => {
  assert.equal(core.contrast('#000000', '#ffffff'), 21);
  assert.ok(Math.abs(core.contrast('#767676', '#ffffff') - 4.54) < 0.01);
  assert.ok(Math.abs(core.contrast('#0000ff', '#ffffff') - 8.59) < 0.01);
  assert.ok(Math.abs(core.contrast('#ff0000', '#ffffff') - 4.0) < 0.01);
});

test('a pair under 4.5:1 is reported, and the fix repairs it without touching the rest', () => {
  const bad = { from: 'base', light: { ink: '#ffcc00', fg: '#999999' }, dark: { fail: '#550000' } };
  const r = core.report(core.build(bad, bases));
  assert.ok(r.failing.some((f) => f.mode === 'light' && f.text.startsWith('Signal on Surface: 1.')));
  assert.ok(r.failing.some((f) => f.mode === 'dark' && f.text.startsWith('Failed on')));
  assert.equal(r.rows.find((x) => x.fg === 'fg' && x.bg === 'surface').light.pass, false);
  const fixed = core.fixContrast(bad, bases);
  assert.deepEqual(core.report(core.build(fixed, bases)).failing, []);
  assert.equal(fixed.dark.ink, undefined);
  for (const from of ids) {
    assert.deepEqual(core.report(core.build({ from }, bases)).failing, []);
    assert.deepEqual(core.fixContrast({ from }, bases), core.sanitize({ from }), `${from} needs no fix`);
  }
});

test('the fix also copes with grounds no ink can read on', () => {
  for (const light of [{ bg: '#ffffff', surface: '#111111' }, { bg: '#777777', surface: '#888888' }, { surface: '#000000', ink: '#000000' }]) {
    assert.deepEqual(core.report(core.build(core.fixContrast({ from: 'bonk', light }, bases), bases)).failing, [], JSON.stringify(light));
  }
});

test('randomise stays inside every contrast rule, in both modes', () => {
  const seen = new Set();
  for (let i = 1; i <= 60; i++) {
    const s = core.randomState(bases, { name: 'R', rng: seeded(i * 7919) });
    seen.add(s.light.ink);
    const b = core.build(s, bases);
    for (const mode of core.MODES) {
      const check = checkBrand(b.colours[mode]);
      assert.ok(check.ok, `${core.encodeHash(s)} ${mode}: ${describeFailures(check).join('; ')}`);
    }
  }
  assert.ok(seen.size > 50, 'it does not fall back to the same colours');
});

test('controls read the base brand’s own values', () => {
  const at = (from) => core.shown(core.build({ from }, bases));
  assert.deepEqual([at('bonk').radius, at('bonk').border, at('bonk').shadow, at('bonk').heads], [12, 2, 'hard', 'uppercase']);
  assert.deepEqual([at('orvelle').radius, at('orvelle').shadow, at('fern').shadow, at('wobble').shadow], [0, 'none', 'soft', 'hard']);
  assert.match(core.curvePath('steps(2, end)'), /^M.*H.*V.*H.*V/);
  assert.match(core.curvePath('cubic-bezier(0.34, 1.56, 0.64, 1)'), /^M.*C/);
});
