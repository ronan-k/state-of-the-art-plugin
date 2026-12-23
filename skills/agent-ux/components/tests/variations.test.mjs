import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';

const variants = new Map();
const dir = new URL('../variations/data/', import.meta.url);
const ROLE = /^--(accent|accent-ink|ink|muted|line|surface|sunken|alert|alert-ink|ok|warn|r|ease)$/;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const { default: s } = await import(new URL(f, dir));
  for (const it of s.items) variants.set(`${s.id}/${it.id}`, new Set(it.variants.map((v) => v.id)));
  test(`variations/${f}: contract`, () => {
    assert.equal(`${s.id}.js`, f);
    assert.equal(new Set(s.items.map((i) => i.id)).size, s.items.length);
    for (const it of s.items) {
      const at = `${s.id}/${it.id}`;
      assert.ok(it.name && it.spec, at);
      assert.equal(it.variants[0].id, 'actuel', at);
      for (const x of it.montre || []) assert.match(x, /^(clic|survol) \S/, `${at}: montre`);
      assert.ok(it.variants.length >= 7, `${at}: ${it.variants.length} variants`);
      assert.equal(new Set(it.variants.map((v) => v.id)).size, it.variants.length, at);
      for (const v of it.variants) {
        const w = `${at}/${v.id}`;
        assert.ok(v.name && v.idea && v.html && v.css, w);
        const all = v.html + v.css + (v.js || '');
        assert.doesNotMatch(v.css, /#[0-9a-f]{3,8}\b(?![^{}]*\{)|\brgba?\(|\bhsla?\(/i, `${w}: raw colour`);
        assert.doesNotMatch(all, /https?:\/\/(?!www\.w3\.org)|<script|:host|\son[a-z]+="|document\.(querySelector|getElementById)|showModal/, w);
        for (const [, name] of v.css.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(ROLE.test(name) || all.includes(`${name}:`) || all.includes(`'${name}'`), `${w}: ${name} is not defined`);
      }
    }
  });
}

test('variations/export: two choices on one page cannot clash', async () => {
  const { scoped } = await import('../variations/export.js');
  const x = scoped('boutons/principal', {
    html: '<b class="a">x</b>',
    css: '.a { animation: t 1s, tt 2s; content: "}"; }\n@keyframes t { to { rotate: 1turn; } }\n@keyframes tt { to { opacity: 0; } }\n@media (min-width: 1px) { .a { color: red; } }',
    js(root) { return root.activeElement; },
  });
  assert.match(x.css, /@keyframes v-boutons-principal-t \{/);
  assert.match(x.css, /animation: v-boutons-principal-t 1s, v-boutons-principal-tt 2s/);
  assert.match(x.css, /^@scope \(\.v-boutons-principal\) to \(.*\) \{\n:scope \{\n  \.a \{/m);
  assert.match(x.module, /^export function vBoutonsPrincipal\(root\)/m);
  assert.doesNotMatch(x.js, /root\.activeElement/);
  assert.match(x.html, /^<div class="v-boutons-principal">/);
});

test('variations/ensembles.js: complete, real and far apart', async () => {
  const { ENSEMBLES, VITRINE } = await import('../variations/ensembles.js');
  const keys = [...variants.keys()];
  for (const e of ENSEMBLES) {
    assert.ok(e.id && e.name && e.idea);
    assert.deepEqual(Object.keys(e.choix).sort(), [...keys].sort(), `${e.id}: keys`);
    for (const k of keys) assert.ok(variants.get(k).has(e.choix[k]), `${e.id}: ${k}/${e.choix[k]} does not exist`);
    assert.ok(keys.filter((k) => e.choix[k] === 'actuel').length <= 5, `${e.id}: too many 'actuel'`);
  }
  ENSEMBLES.forEach((a, i) => ENSEMBLES.slice(i + 1).forEach((b) => {
    const same = keys.filter((k) => a.choix[k] === b.choix[k]).length;
    assert.ok(same / keys.length <= 0.2, `${a.id} and ${b.id} share ${same} picks`);
  }));
  for (const k of VITRINE) {
    assert.ok(variants.has(k), k);
    assert.ok(new Set(ENSEMBLES.map((e) => e.choix[k])).size >= 4, `${k}: sets look alike`);
  }
});

test('variations/conseils.js: one real advice per element, with its reason', async () => {
  const { default: c } = await import('../variations/conseils.js');
  assert.deepEqual(Object.keys(c).sort(), [...variants.keys()].sort());
  for (const [k, [id, why]] of Object.entries(c)) {
    assert.ok(variants.get(k).has(id), `${k}/${id} does not exist`);
    assert.ok(why.length > 15 && why.length < 100, `${k}: reason`);
  }
});

test('variations/ensembles.js: « En vingt choix » asks for twenty real elements', async () => {
  const { ESSENTIEL } = await import('../variations/ensembles.js');
  assert.equal(new Set(ESSENTIEL).size, 20);
  for (const k of ESSENTIEL) assert.ok(variants.has(k), k);
});

test('variations/export: the folder of a whole set has an index, a preview and one set of files per element', async () => {
  const { folder, zip } = await import('../variations/export.js');
  const { ENSEMBLES } = await import('../variations/ensembles.js');
  const picks = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
    const { default: s } = await import(new URL(f, dir));
    for (const it of s.items) picks.push({ key: `${s.id}/${it.id}`, section: s.label, name: it.name, note: it.id === 'principal' ? 'Plus haut' : '', v: it.variants.find((v) => v.id === ENSEMBLES[0].choix[`${s.id}/${it.id}`]) });
  }
  const files = folder(picks, { light: { '--ink': '#000' }, dark: { '--ink': '#fff' } });
  for (const p of picks) assert.ok(files[`${p.key}.html`] && files[`${p.key}.css`], p.key);
  assert.ok(files['LISEZ-MOI.md'].length < 40000, 'the index stays short enough to read in one go');
  assert.match(files['LISEZ-MOI.md'], /elle passe avant le code :\*\* Plus haut/);
  for (const [k, t] of Object.entries(files)) if (k.endsWith('.js')) assert.doesNotThrow(() => new Function(t.replace(/^export /m, '')), k);
  const { default: src } = await import('node:fs').then((m) => ({ default: m.readFileSync(new URL('../variations/export.js', import.meta.url), 'utf8') }));
  for (const [, k] of src.slice(src.indexOf('const ROLES'), src.indexOf('];', src.indexOf('const ROLES'))).matchAll(/'([a-z]+\/[a-z-]+)'/g)) assert.ok(variants.has(k), `ROLES: ${k}`);
  const z = zip({ 'é/a.txt': 'été', 'b.txt': '' });
  const v = new DataView(z.buffer);
  assert.equal(v.getUint32(0, true), 0x04034b50);
  assert.equal(v.getUint16(z.length - 12, true), 2);
});

test('tools/variations-get.mjs: the index is up to date and a version prints', async () => {
  const { execFileSync } = await import('node:child_process');
  const { readFileSync } = await import('node:fs');
  const tool = new URL('../tools/variations-get.mjs', import.meta.url).pathname;
  const md = readFileSync(new URL('../../components-variations.md', import.meta.url), 'utf8');
  for (const [k, ids] of variants) for (const id of ids) assert.ok(md.split('\n').find((l) => l.startsWith(`- \`${k}\` `))?.includes(`\`${id}\``), `${k}/${id} missing: run node tools/variations-get.mjs --index`);
  assert.match(execFileSync('node', [tool, 'boutons/principal', 'encre'], { encoding: 'utf8' }), /<div class="v-boutons-principal">/);
});
