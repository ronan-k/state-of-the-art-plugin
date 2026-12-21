// The library site's data: built from the sources, never typed twice, never stale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { build, parseProps, parseEvents, parseExamples, mdBlocks } from '../docs/build.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = build();
const index = files['index.json'];

test('docs/data matches what the sources produce', () => {
  for (const [name, data] of Object.entries(files)) {
    const path = join(ROOT, 'docs/data', name);
    assert.ok(existsSync(path), `${name} is missing: run node docs/build.mjs`);
    assert.equal(readFileSync(path, 'utf8'), JSON.stringify(data, null, 1) + '\n', `${name} is stale: run node docs/build.mjs`);
  }
});

test('every part has a name, a description, a number and a library', () => {
  const tags = Object.keys(index.parts);
  assert.ok(tags.length >= 90);
  assert.equal(new Set(Object.values(index.parts).map((p) => p.code)).size, tags.length, 'part numbers are unique');
  for (const p of Object.values(index.parts)) {
    assert.ok(p.name && p.d && p.code, `${p.tag} lacks a name, a description or a number`);
    assert.ok(index.libs.some((l) => l.id === p.lib && l.parts.includes(p.tag)));
  }
});

test('every example file belongs to a part and parses into examples with unique ids', () => {
  for (const f of readdirSync(join(ROOT, 'docs/examples')).filter((n) => n.endsWith('.html'))) {
    const tag = f.replace(/\.html$/, '');
    assert.ok(index.parts[tag], `docs/examples/${f} names no part`);
    const part = files[`parts/${tag}.json`];
    assert.ok(part.examples.length > 0, `${f} has no <vg-example>`);
    assert.equal(new Set(part.examples.map((e) => e.id)).size, part.examples.length, `${f}: example ids repeat`);
    assert.ok(part.examples.filter((e) => e.card).length <= 1, `${f}: more than one card example`);
    for (const e of part.examples) assert.ok(e.title && (e.body.trim() || e.stage === 'phone'), `${f}#${e.id} lacks a title or a body`);
  }
});

test('parseProps reads names, types, defaults and doc comments', () => {
  const props = parseProps(`static props = {
    /** The plan */
    plan: Object,
    // not a doc
    runLabel: { type: String, default: 'Run plan' },
    open: { type: Boolean, reflect: true },
    items: { type: Array, default: () => [] },
  };`);
  assert.deepEqual(props.map((p) => [p.name, p.attr, p.type]), [['plan', 'plan', 'Object'], ['runLabel', 'run-label', 'String'], ['open', 'open', 'Boolean'], ['items', 'items', 'Array']]);
  assert.equal(props[0].doc, 'The plan');
  assert.equal(props[1].default, "'Run plan'");
  assert.equal(props[2].reflect, true);
});

test('parseEvents finds emitted events and which are cancelable', () => {
  const ev = parseEvents(`this.emit('vg-undo', { id }, { cancelable: true }); this.emit('vg-open'); this.emit('vg-open', {}); this.emit(busy ? 'vg-queue' : 'vg-submit', { text });`);
  assert.deepEqual(ev, [{ name: 'vg-undo', cancelable: true }, { name: 'vg-open', cancelable: false }, { name: 'vg-queue', cancelable: false }, { name: 'vg-submit', cancelable: false }]);
});

test('parseExamples keeps what runs and hides data-nocode from the code', () => {
  const [ex] = parseExamples(`<vg-example id="a" title="T" note="N" card width="400">
    <vg-x id="x"></vg-x>
    <div class="ex-bar" data-nocode><button>Reset</button></div>
    <script type="module">go();</script>
    <template data-react>
<VgX />
    </template>
  </vg-example>`);
  assert.equal(ex.id, 'a');
  assert.equal(ex.card, true);
  assert.equal(ex.width, 400);
  assert.match(ex.body, /ex-bar/);
  assert.doesNotMatch(ex.code, /ex-bar/);
  assert.match(ex.code, /go\(\)/);
  assert.equal(ex.react, '<VgX />');
});

test('mdBlocks sorts tables by topic and escapes markup', () => {
  const b = mdBlocks('| Prop | Type |\n|---|---|\n| `a` | <b> |\n\nKeyboard: Tab moves on.\n\n| Event | Detail |\n|---|---|\n| `vg-x` | none |');
  assert.deepEqual(b.map((x) => x.topic), ['props', 'keyboard', 'events']);
  assert.match(b[0].html, /&lt;b&gt;/);
});
