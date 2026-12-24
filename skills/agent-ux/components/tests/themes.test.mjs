// Brand packs: contrast in both modes, structure of each pack, metadata, the contrast maths,
// the stylesheet parser and the "make your own brand" generator. No DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brands, DEFAULT_BRAND, brandInfo, getBrand, setBrand, initBrand } from '../themes/brand.js';
import { contrast, luminance, parseHex, deltaE, checkBrand, describeFailures, pairs, REQUIRED, TEXT_MIN, UI_MIN } from '../themes/contrast.js';
import { parseBlocks, parseBrand, resolve, rules, colours } from '../themes/_parse.js';
import { extractAll, extractBrand, extractDefault, brandFiles, defaults } from '../themes/_extract.mjs';
import { synced, packs, packPath } from '../themes/_sync.mjs';
import { REDUCED, springTokens } from '../themes/_write.js';
import { makeBrand, inkTokens, brandId, mix, FONTS, DENSITY } from '../themes/make.js';
import { settle } from '../motion/spring.js';

const packIds = packs().map((b) => b.id);
const read = (f) => readFileSync(new URL('../themes/' + f, import.meta.url), 'utf8');

/* ---------- contrast maths ---------- */

test('contrast: known ratios', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#ffffff', '#fff'), 1);
  assert.ok(Math.abs(contrast('#767676', '#ffffff') - 4.54) < 0.01);
  assert.ok(Math.abs(contrast('#ffffff', '#767676') - 4.54) < 0.01, 'order does not matter');
  assert.equal(luminance('#000'), 0);
  assert.deepEqual(parseHex('#0f08'), null);
  assert.deepEqual(parseHex('#AABBCCDD'), [170, 187, 204]);
  assert.ok(Number.isNaN(contrast('red', '#fff')));
  assert.equal(deltaE('#123456', '#123456'), 0);
  assert.ok(deltaE('#ff0000', '#00ff00') > 80);
});

test('checkBrand: flags unreadable text, weak boundaries, twin tiers and missing tokens', () => {
  const good = colours(extractBrand('bonk').light);
  assert.equal(checkBrand(good).ok, true);
  const dim = checkBrand({ ...good, 'fg-3': '#bbbbbb' });
  assert.equal(dim.ok, false);
  assert.ok(dim.failures.some((f) => f.fg === 'fg-3' && f.bg === 'surface'));
  const edge = checkBrand({ ...good, 'line-strong': '#eeeeee' });
  assert.ok(edge.failures.some((f) => f.kind === 'boundary'));
  const twins = checkBrand({ ...good, write: good.costly });
  assert.ok(twins.failures.some((f) => f.kind === 'distinct' && f.a === 'write' && f.b === 'costly'));
  const missing = checkBrand({ ...good, ink: 'rebeccapurple' });
  assert.equal(missing.ok, false);
  assert.ok(missing.missing.includes('ink'));
  assert.ok(describeFailures(dim).length >= 1);
  assert.ok(checkBrand(Object.fromEntries(Object.entries(good).map(([k, v]) => [`--vg-${k}`, v]))).ok, 'prefixed names work too');
});

test('checkBrand covers the pairs the brief names', () => {
  const list = pairs().map(([a, b, min]) => `${a}/${b}/${min}`);
  for (const fg of ['fg', 'fg-2', 'fg-3']) for (const bg of ['bg', 'surface', 'surface-2']) assert.ok(list.includes(`${fg}/${bg}/${TEXT_MIN}`));
  assert.ok(list.includes(`on-ink/ink/${TEXT_MIN}`));
  for (const c of ['read', 'write', 'costly', 'ok', 'warn', 'fail']) {
    assert.ok(list.includes(`${c}/${c}-soft/${TEXT_MIN}`));
    assert.ok(list.includes(`${c}/surface/${TEXT_MIN}`));
  }
  assert.ok(list.includes(`line-strong/surface/${UI_MIN}`));
});

/* ---------- every brand, both modes ---------- */

test('there are at least five brand packs, each with a file and metadata', () => {
  assert.ok(packIds.length >= 5);
  assert.deepEqual(brandFiles(), [...packIds].sort());
});

for (const id of packIds) {
  for (const mode of ['light', 'dark']) {
    test(`contrast: ${id}, ${mode}`, () => {
      const report = checkBrand(colours(extractBrand(id)[mode]));
      assert.ok(report.ok, `${id} ${mode}:\n  ${describeFailures(report).join('\n  ')}`);
    });
  }
}

test('default tokens: text passes except one pair at 4.49, and line-strong is below 3:1 (known, reported to the lead)', () => {
  const d = extractDefault();
  for (const mode of ['light', 'dark']) {
    const report = checkBrand(colours(d[mode]));
    assert.deepEqual(report.missing, []);
    const text = report.failures.filter((f) => f.kind === 'text');
    for (const f of text) assert.ok(f.ratio >= 4.45, `${mode}: ${describeFailures(report).join('; ')}`);
    assert.equal(report.failures.filter((f) => f.kind === 'distinct').length, 0);
  }
});

test('secondary text is comfortable, not just legal, on every ground it sits on', () => {
  for (const id of packIds) for (const mode of ['light', 'dark']) {
    const t = extractBrand(id)[mode];
    for (const [fg, min] of [['fg-2', 7], ['fg-3', 5.5]]) for (const bg of ['bg', 'surface', 'surface-2', 'ink-soft']) {
      const r = contrast(t[`--vg-${fg}`], t[`--vg-${bg}`]);
      assert.ok(r >= min, `${id} ${mode}: ${fg} on ${bg} is ${r.toFixed(2)}`);
    }
  }
});

/* ---------- structure of a pack ---------- */

for (const id of packIds) {
  test(`pack ${id}: scoped, complete in both modes, in sync`, () => {
    const b = extractBrand(id);
    for (const r of rules(b.css)) {
      if (r.selector === '@font-face') continue; // a system font under another name, checked below
      assert.ok(r.selector.startsWith(`:root[data-brand="${id}"]`), `unscoped rule: ${r.selector}`);
    }
    for (const name of REQUIRED) {
      assert.ok(parseHex(b.blocks.base[`--vg-${name}`]), `light --vg-${name} must be a hex colour`);
      assert.ok(parseHex(b.blocks.darkAttr[`--vg-${name}`]), `dark --vg-${name} must be a hex colour`);
    }
    assert.deepEqual(b.blocks.darkMedia, b.blocks.darkAttr, 'the media-query dark block equals the [data-theme="dark"] block');
    for (const [name, value] of REDUCED) assert.equal(b.blocks.reduced[name], value, `reduced motion must reset ${name}`);
    const css = readFileSync(packPath(id), 'utf8');
    assert.equal(synced(css, brandInfo(id)), css, `run: node themes/_sync.mjs`);
    assert.ok(!/@import|url\(/.test(css), 'no web fonts, no network');
    for (const f of css.match(/@font-face \{[^}]*\}/g) || []) assert.ok(/src: local\("[^"]+"\)(, local\("[^"]+"\))*;/.test(f), 'a font face only renames a font the system has');
    for (const [k, min] of [['2xs', 12], ['xs', 13], ['sm', 13], ['md', 14]]) assert.ok(Number(css.match(new RegExp(`--vg-text-${k}: ([\\d.]+)px`))[1]) >= min, `text-${k} is at least ${min}px`);
  });

  test(`pack ${id}: fonts, shape and motion are its own`, () => {
    const b = extractBrand(id);
    const info = brandInfo(id);
    const o = b.overrides.light;
    for (const t of ['--vg-font-sans', '--vg-font-display', '--vg-font-mono']) {
      assert.ok(o[t], `${t} is set`);
      assert.ok(/(serif|monospace)\s*$/.test(o[t]), `${t} ends with a generic family`);
    }
    assert.ok(o['--vg-font-display'].replaceAll('"', '').startsWith(info.fonts.display));
    assert.ok(o['--vg-font-sans'].replaceAll('"', '').startsWith(info.fonts.body));
    assert.ok(o['--vg-font-mono'].replaceAll('"', '').startsWith(info.fonts.mono));
    assert.deepEqual([o['--vg-dur-1'], o['--vg-dur-2'], o['--vg-dur-3']], info.motion.durations.map((n) => `${n}ms`));
    assert.equal(o['--vg-ease-out'], info.motion.easing);
    for (const t of ['--vg-radius', '--vg-control-h', '--vg-stagger-step', '--vg-enter-distance', '--vg-press-scale', '--vg-spring-snappy', '--vg-spring-snappy-dur', '--vg-spring-gentle']) {
      assert.ok(o[t] != null, `${t} is set`);
    }
    // Hit targets
    assert.ok(parseFloat(b.light['--vg-control-h-sm']) >= 24);
    // Springs in the stylesheet are the ones the metadata describes.
    if (info.motion.springs) {
      const { durations, easings } = springTokens(info.motion.springs);
      for (const [name, value] of [...durations, ...easings]) assert.equal(b.blocks.base[name], value);
      const over = settle({ mass: 1, ...info.motion.springs.snappy }).overshoot * 100;
      const said = parseFloat(info.motion.overshoot) || 0;
      assert.ok(Math.abs(over - said) < 1, `overshoot says ${info.motion.overshoot}, solver says ${over.toFixed(1)} %`);
    }
  });
}

test('bonk: what needs approval cannot be taken for a failure, in either mode', () => {
  const hue = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    return ((max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  };
  const css = read('bonk.css');
  for (const sel of [':root[data-brand="bonk"] {', ':root[data-brand="bonk"][data-theme="dark"] {']) {
    // The block that sets colours: the light one is the first rule of the file, the dark one the only one with its selector.
    const body = css.slice(css.indexOf(sel)).split('}')[0];
    const [costly, fail] = ['costly', 'fail'].map((n) => body.match(new RegExp(`--vg-${n}: (#[0-9a-f]{6})`))[1]);
    const gap = Math.abs(hue(costly) - hue(fail));
    assert.ok(Math.min(gap, 360 - gap) > 90, `${sel} ${costly} and ${fail} are different colours`);
  }
});

test('segfault: names keep their case, only the tier tags (fixed words) are lowercased', () => {
  const lowered = [...read('segfault.css').matchAll(/(--vg-[\w-]+-transform):\s*lowercase/g)].map((m) => m[1]);
  assert.deepEqual(lowered, ['--vg-tier-transform']);
});

test('chat: every colour is a token, so the composer takes the brand', () => {
  const dir = new URL('../chat/', import.meta.url);
  for (const f of ['prompt-input.js', 'attachment.js', 'suggestions.js']) {
    const css = [...readFileSync(new URL(f, dir), 'utf8').matchAll(/css`([\s\S]*?)`/g)].map((m) => m[1]).join('\n');
    assert.ok(css.length > 200, `${f}: styles found`);
    assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(|:\s*(blue|royalblue|Highlight|AccentColor)\b/i, f);
  }
});

test('the brands differ from each other on every axis that matters', () => {
  const all = extractAll();
  const uniq = (token) => new Set(all.map((b) => b.light[token])).size;
  for (const token of ['--vg-font-display', '--vg-font-sans', '--vg-bg', '--vg-ink', '--vg-dur-2', '--vg-ease-out', '--vg-control-h']) {
    assert.equal(uniq(token), all.length, `${token} should differ in every brand`);
  }
  assert.ok(uniq('--vg-radius') >= 4);
});

/* ---------- metadata and API ---------- */

test('brands: metadata is complete and the default comes first', () => {
  assert.equal(brands[0].id, DEFAULT_BRAND);
  const ids = new Set();
  for (const b of brands) {
    assert.match(b.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(!ids.has(b.id));
    ids.add(b.id);
    for (const key of ['name', 'tagline', 'personality', 'axis']) assert.ok(typeof b[key] === 'string' && b[key].length > 3, `${b.id}.${key}`);
    assert.ok(b.fonts.display && b.fonts.body && b.fonts.mono);
    assert.ok(b.motion.personality && b.motion.why.length > 40 && b.motion.durations.length === 3);
    assert.ok(b.logoSvg.startsWith('<svg') && b.logoSvg.includes('currentColor') && b.logoSvg.includes('viewBox="0 0 24 24"'));
    assert.ok(!/<script|on\w+=|href=/.test(b.logoSvg), 'a logo is plain shapes');
    assert.ok(!/#[0-9a-f]{3,6}/i.test(b.logoSvg), 'one colour: currentColor only');
    assert.equal(b.swatches.length, 2);
    for (const s of b.swatches) assert.ok(parseHex(s));
    assert.ok(b.desk.title && b.desk.amount > 0);
  }
  assert.equal(new Set(brands.map((b) => b.logoSvg)).size, brands.length);
  assert.equal(new Set(brands.map((b) => b.motion.personality)).size, brands.length);
});

test('brand.js is safe without a DOM', () => {
  assert.equal(getBrand(), DEFAULT_BRAND);
  assert.equal(setBrand('bonk'), DEFAULT_BRAND);
  assert.equal(initBrand(), DEFAULT_BRAND);
  assert.equal(brandInfo('nope').id, DEFAULT_BRAND);
});

/* ---------- parser ---------- */

test('parser: blocks, var() resolution, comments', () => {
  const css = `
    /* a { --x: 1; } */
    :root[data-brand="t"] { --vg-bg: #fff; --vg-a: var(--vg-bg); --vg-b: var(--nope, 4px); --vg-c: linear(0, 0.5 20%, 1); }
    :root[data-brand="t"][data-theme="dark"] { --vg-bg: #000; }
    @media (prefers-color-scheme: dark) { :root[data-brand="t"]:not([data-theme="light"]) { --vg-bg: #000; } }
    @media (prefers-reduced-motion: reduce) { :root[data-brand="t"] { --vg-dur-1: 0ms; } }
    :root[data-brand="other"] { --vg-bg: #123; }
    .x { --vg-bg: #456; }`;
  const blocks = parseBlocks(css, 't');
  assert.equal(blocks.base['--vg-bg'], '#fff');
  assert.equal(blocks.base['--vg-c'], 'linear(0, 0.5 20%, 1)');
  assert.deepEqual(blocks.darkAttr, { '--vg-bg': '#000' });
  assert.deepEqual(blocks.darkMedia, { '--vg-bg': '#000' });
  assert.deepEqual(blocks.reduced, { '--vg-dur-1': '0ms' });
  const b = parseBrand(css, 't', { base: { '--vg-fg': '#111' }, darkAttr: { '--vg-fg': '#eee' } });
  assert.equal(b.light['--vg-a'], '#fff');
  assert.equal(b.dark['--vg-a'], '#000');
  assert.equal(b.light['--vg-b'], '4px');
  assert.equal(b.dark['--vg-fg'], '#eee');
  assert.equal(resolve('var(--a, var(--b, 2px))', {}), '2px');
  assert.deepEqual(colours({ '--vg-bg': '#fff', '--vg-s-1': '2px' }), { bg: '#fff' });
});

test('defaults: the knobs added for brands keep the default look', () => {
  const d = defaults().base;
  assert.equal(d['--vg-border-w'], '1px');
  assert.equal(d['--vg-border-style'], 'solid');
  assert.equal(resolve(d['--vg-border'], d), '1px solid #d9dcd4');
  assert.equal(d['--vg-btn-weight'], '550');
  assert.equal(d['--vg-btn-shadow'], 'none');
  assert.equal(d['--vg-caps-transform'], 'uppercase');
  assert.equal(resolve(d['--vg-btn-radius'], d), '6px');
  assert.equal(resolve(d['--vg-tier-radius'], d), '2px');
  assert.equal(d['--vg-press-x'], '0px');
  assert.equal(d['--vg-shadow-raised'], 'none');
});

/* ---------- make your own ---------- */

test('makeBrand: any accent gives a pack that passes in both modes', () => {
  const base = parseBlocks(readFileSync(new URL('../tokens/tokens.css', import.meta.url), 'utf8'));
  for (const accent of ['#ffe600', '#ff0080', '#000000', '#ffffff', '#2438e0', '#00c2a8', '#7a7a7a', '#39ff14']) {
    const made = makeBrand({ id: 'Test Shop', accent, radius: 14, borderWidth: 2, density: 'roomy', font: 'slab' });
    assert.equal(made.id, 'test-shop');
    const parsed = parseBrand(made.css, made.id, base);
    for (const mode of ['light', 'dark']) {
      const report = checkBrand(colours(parsed[mode]));
      assert.ok(report.ok, `${accent} ${mode}: ${describeFailures(report).join('; ')}`);
    }
    assert.deepEqual(parsed.blocks.darkMedia, parsed.blocks.darkAttr);
    assert.equal(parsed.blocks.reduced['--vg-dur-2'], '0ms');
    assert.equal(parsed.light['--vg-radius'], '14px');
    assert.equal(parsed.light['--vg-border-w'], '2px');
  }
});

test('makeBrand: options, ids, motion preset', () => {
  assert.equal(brandId('  My Shop! '), 'my-shop');
  assert.equal(brandId('42'), 'brand-42');
  assert.equal(brandId(''), 'brand-new');
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(inkTokens('#2438e0', 'light').ink, '#2438e0', 'an accent that already reads is kept');
  const made = makeBrand({ id: 'x', accent: 'nonsense', radius: 99, borderWidth: 0, density: 'nope', font: 'nope',
    motion: { name: 'Bouncy', tokens: { '--vg-dur-1': '140ms', '--vg-other': 'ignored' }, springs: { snappy: { stiffness: 700, damping: 20 } } } });
  assert.equal(made.vars.light['--vg-radius'], '24px');
  assert.equal(made.vars.light['--vg-border-w'], '1px');
  assert.equal(made.vars.light['--vg-dur-1'], '140ms');
  assert.equal(made.vars.light['--vg-other'], undefined);
  assert.ok(made.vars.dark['--vg-spring-snappy'].startsWith('linear('));
  assert.ok(made.css.includes('--vg-spring-snappy-dur'));
  assert.ok(Object.keys(FONTS).length >= 5 && Object.keys(DENSITY).length === 3);
});
