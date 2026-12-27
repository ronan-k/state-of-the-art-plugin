import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../data/_logic.js';

const groups = () => D.groupsOf([{ id: 'print', label: 'Print', items: [{ id: 'badges', label: 'Badges', done: true }, { id: 'signs', label: 'Signs' }] }, { id: 'room', label: 'Room', items: ['Chairs'] }]);

test('a list is read from groups, from items, or from plain strings', () => {
  assert.equal(groups()[1].items[0].label, 'Chairs');
  assert.deepEqual(D.groupsOf(undefined, ['Keys']).map((g) => [g.label, g.items[0].label]), [['', 'Keys']]);
  assert.deepEqual(D.groupsOf(null, null), []);
});

test('ticking copies, counts, and clearing removes empty sections', () => {
  const g = groups();
  assert.deepEqual(D.countDone(g), { done: 1, total: 3 });
  const after = D.setDone(g, 'signs', true);
  assert.deepEqual(D.countDone(after), { done: 2, total: 3 });
  assert.ok(!g[0].items[1].done, 'the original is left alone');
  assert.deepEqual(D.without(after, ['badges', 'signs']).map((x) => x.id), ['room']);
});

test('marks are cut out of a sentence without overlapping', () => {
  const parts = D.splitMarks('Book the 7:42, not the later one', [{ text: '7:42', kind: 'halo' }, 'Book the 7', 'absent']);
  assert.equal(parts.map((p) => p.text).join(''), 'Book the 7:42, not the later one');
  assert.deepEqual(parts.filter((p) => p.mark).map((p) => [p.text, p.mark.kind]), [['7:42', 'halo']]);
  assert.deepEqual(D.splitMarks('', ['a']), []);
});

test('the accent is found whatever its case, once', () => {
  assert.deepEqual(D.splitAccent('Tomorrow, a site visit', 'Site visit'), ['Tomorrow, a ', 'site visit', '']);
  assert.deepEqual(D.splitAccent('Tomorrow', 'taxi'), ['Tomorrow', '', '']);
});

test('a week is always seven days, across a year', () => {
  const w = D.weekOf('2026-12-28', [{ date: '2027-01-01', items: ['Leftovers'] }, { date: 'never' }]);
  assert.equal(w.length, 7);
  assert.equal(w[4].items[0].label, 'Leftovers');
  assert.equal(w[6].date, '2027-01-03');
  assert.equal(D.weekOf('', [{ date: '2026-12-22' }])[0].date, '2026-12-22');
  assert.deepEqual(D.weekOf('', []), []);
  assert.equal(D.weekStart('2026-12-22', 1), '2026-12-21');
  assert.equal(D.weekStart('2026-12-22', 7), '2026-12-20');
  assert.equal(D.weekStart('2026-12-20', 1), '2026-12-14');
});

test('steps are behind, now, or to come', () => {
  const states = (c) => D.stepStates([{ id: 'cut', label: 'Cut' }, { id: 'wax', label: 'Waxed' }, 'Sent'], c).map((s) => s.state);
  assert.deepEqual(states('wax'), ['done', 'current', 'todo']);
  assert.deepEqual(states('0'), ['current', 'todo', 'todo']);
  assert.deepEqual(states('done'), ['done', 'done', 'done']);
});

test('cells: figures by locale, and an empty one stays empty', () => {
  assert.equal(D.cellText(1234.5, { type: 'money', currency: 'EUR' }, 'en-GB'), '€1,234.50');
  assert.equal(D.cellText(92.4, { type: 'number', decimals: 3, unit: 's' }, 'en-GB'), '92.400\u00a0s');
  assert.equal(D.cellText(0, { type: 'number' }, 'en-GB'), '0');
  assert.equal(D.cellText(null), '');
});

test('only safe addresses are followed', () => {
  assert.equal(D.safeUrl('#visit'), '#visit');
  assert.equal(D.safeUrl('https://example.com'), 'https://example.com');
  assert.equal(D.safeUrl(' javascript:alert(1)'), '');
  assert.equal(D.safeUrl('data:image/png;base64,AA', true), 'data:image/png;base64,AA');
  assert.equal(D.safeUrl('data:text/html,x', true), '');
});

/* ---------- vg-tag: its words read in every brand ---------- */

test('the coloured words of vg-tag keep 4.5:1 in every brand, light and dark', async () => {
  const { readFileSync } = await import('node:fs');
  const { extractAll, extractDefault } = await import('../themes/_extract.mjs');
  const { contrast } = await import('../themes/contrast.js');
  const css = readFileSync(new URL('../data/tag.js', import.meta.url), 'utf8');
  const warn = Number(css.match(/var\(--vg-warn\) (\d+)%, var\(--vg-fg\)/)[1]) / 100;
  const status = Number(css.match(/var\(--c, var\(--vg-fg-2\)\) (\d+)%, var\(--vg-fg\)/)[1]) / 100;

  // color-mix(in oklab), on hex colours
  const lin = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lab = (h) => {
    const [r, g, b] = lin(h);
    const [l, m, s] = [0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b].map(Math.cbrt);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const hex = ([L, a, b]) => {
    const [l, m, s] = [L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
    return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
      .map((v) => Math.min(1, Math.max(0, v))).map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)).map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  };
  const mix = (a, b, k) => { const [p, q] = [lab(a), lab(b)]; return hex(p.map((v, i) => v * k + q[i] * (1 - k))); };

  let seen = 0;
  for (const brand of [extractDefault(), ...extractAll()]) {
    for (const mode of ['light', 'dark']) {
      const t = brand[mode]; const at = (k) => t[`--vg-${k}`] ?? t[k];
      const cases = [['warning', mix(at('warn'), at('fg'), warn), at('warn-soft')]];
      for (const c of ['ok', 'warn', 'fail', 'ink', 'fg-2']) for (const on of ['bg', 'surface', 'surface-2']) cases.push([`status ${c} on ${on}`, mix(at(c), at('fg'), status), at(on)]);
      for (const [what, fg, bg] of cases) { seen++; assert.ok(contrast(fg, bg) >= 4.5, `${brand.id || 'base'} ${mode} ${what}: ${contrast(fg, bg).toFixed(2)}`); }
    }
  }
  assert.ok(seen >= 9 * 2 * 16, `only ${seen} pairs seen`);
});
