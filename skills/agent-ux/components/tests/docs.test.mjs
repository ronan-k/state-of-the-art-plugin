// The library site's data: built from the sources, never typed twice, never stale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { addedDays, build, choices, parseProps, parseEvents, parseExamples, mdBlocks } from '../docs/build.mjs';
import { searchParts, brief, htmlSnippet, htmlWithProps, literal, addCommand, MANAGERS } from '../docs/code.js';
import { PAGES, findAll, newParts } from '../docs/find.js';
import { keepStill, shift } from '../docs/quiet.js';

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

test('every prop and event in a part’s source is in its data', () => {
  // Read line by line, on purpose not with the scanner of docs/build.mjs: the two have to agree.
  for (const tag of Object.keys(index.parts)) {
    const part = files[`parts/${tag}.json`];
    const src = readFileSync(join(ROOT, part.file), 'utf8');
    const cls = src.match(new RegExp(`define\\(\\s*'${tag}'\\s*,\\s*(\\w+)`))[1];
    // One class is declared inside a function: its lines start two spaces in.
    const pad = src.match(new RegExp(`^( *)(?:export )?class ${cls}\\b`, 'm'))?.[1] ?? '';
    const flat = pad ? src.replace(new RegExp(`^${pad}`, 'gm'), '') : src;
    const own = flat.split(/^(?=(?:export )?class )/m).find((t) => new RegExp(`^(?:export )?class ${cls}\\b`).test(t));
    assert.ok(own, `${tag}: class ${cls} not found in ${part.file}`);
    const code = own.replace(/^\s*(?:\/\/|\/?\*).*$/gm, '');
    const declared = [];
    const props = code.match(/^ {2}static props = \{(.*)\};$|^ {2}static props = \{\n([\s\S]*?)^ {2}\};/m);
    if (props) for (const m of (props[1] ?? props[2]).matchAll(props[1] ? /(\w+): (?=\{|[A-Z])/g : /^ {4}(\w+):/gm)) declared.push(m[1]);
    assert.deepEqual(part.props.map((p) => p.name), declared, `${tag}: props`);
    const names = new Set(part.events.map((e) => e.name));
    const fired = code.split('\n').filter((l) => /\bemit\(|new CustomEvent\(/.test(l)).flatMap((l) => [...l.matchAll(/(?:emit|CustomEvent)\([^,]*?'(vg-[a-z0-9-]+)'/g)].map((m) => m[1]));
    for (const name of fired) assert.ok(names.has(name), `${tag} fires ${name}, its data does not say so`);
    // A name handed to a method that emits it: every vg- name the part writes as a call's argument is an event.
    if (/\bemit\([a-z]\w*,/.test(code)) assert.ok(names.size > 0, `${tag} emits through a variable and has no event in its data`);
  }
  const count = (tag) => [files[`parts/${tag}.json`].props.length, files[`parts/${tag}.json`].events.map((e) => e.name)];
  assert.deepEqual(count('vg-email-draft'), [8, ['vg-email-change', 'vg-email-send']]);
  assert.deepEqual(count('vg-eval-scorecard'), [4, ['vg-eval-cell', 'vg-eval-compare']]);
  assert.deepEqual(count('vg-trust-metrics'), [2, ['vg-autonomy-review']]);
  assert.deepEqual(count('vg-failure')[1], ['vg-run-resume', 'vg-run-retry', 'vg-handoff']);
});

test('the scanner reads past nested templates, apostrophes and regular expressions', () => {
  const src = "x: html`${a ? html`the agent's draft {` : ''}`, y: 4 / 2, z: /[/'\"}]/g, ";
  const props = parseProps(`static props = { ${src} last: { type: Number, attr: false } };`);
  assert.equal(props.at(-1).name, 'last');
  assert.equal(props.at(-1).attr, '');
});

test('parseEvents follows a name passed to the method that emits, and sees events that do not bubble', () => {
  const ev = parseEvents(`
  act(event, detail) {
    if (this.emit(event, detail, { cancelable: true })) this.done = true;
  }
  retry() { this.act('vg-retry', { from: [1, 2] }); }
  pick(id) { return this.dispatchEvent(new CustomEvent('vg-pick', { detail: { id }, cancelable: true })); }
`);
  assert.deepEqual(ev, [{ name: 'vg-retry', cancelable: true }, { name: 'vg-pick', cancelable: true, bubbles: false }]);
});

/* ---------- search ---------- */

test('every part has search words, and they find it', () => {
  for (const p of Object.values(index.parts)) {
    assert.ok(p.k.trim().split(/\s+/).length >= 2, `${p.tag} has no search words (k) in docs/parts.meta.json`);
    assert.ok(searchParts(index, p.k.split(' ')[0]).includes(p), `${p.tag} is not found by its own word “${p.k.split(' ')[0]}”`);
  }
});

test('searchParts: a word for the job finds the part, a tag finds itself first', () => {
  const tags = (q) => searchParts(index, q).map((p) => p.tag);
  assert.ok(tags('undo').includes('vg-receipt'));
  assert.equal(tags('<vg-plan>')[0], 'vg-plan');
  assert.equal(tags('AG01')[0], index.libs[0].parts[0]);
  assert.equal(tags('').length, Object.keys(index.parts).length);
  assert.deepEqual(tags('zzzz'), []);
});

test('everyday words find every part that does the job', () => {
  const want = {
    money: 'approval receipt budget cost-chart customer-receipt permission-ask kinetic-scene', approve: 'approval plan permission-ask email-draft confirm',
    consent: 'approval permission-ask', undo: 'receipt timeline did-for-you checkpoint toaster kinetic-scene', voice: 'voice-mode kinetic-voice voice-bar waveform',
    mic: 'voice-mode voice-bar', waiting: 'waiting progress async activity', loading: 'skeleton progress waiting async', error: 'error failure async form toaster',
    failure: 'failure error tool-call', chat: 'message thread prompt-input assistant-sheet', file: 'attachment prompt-input artifact', table: 'data-table run-table audit-log',
    search: 'run-table timeline audit-log',
  };
  for (const [word, tags] of Object.entries(want)) {
    const found = searchParts(index, word).map((p) => p.tag);
    for (const t of tags.split(' ')) assert.ok(found.includes(`vg-${t}`), `“${word}” does not find vg-${t}`);
  }
});

test('the palette lists parts, then blocks, then pages, and every address exists', () => {
  const names = (q) => Object.fromEntries(findAll(index, q).map((g) => [g.label, g.rows.map((r) => r.name)]));
  assert.deepEqual(Object.keys(names('')), ['Parts', 'Blocks', 'Pages']);
  assert.equal(names('').Parts.length, Object.keys(index.parts).length);
  assert.equal(names('').Blocks.length, index.blocks.length);
  assert.equal(names('voice').Blocks[0], 'Voice mode');
  for (const q of ['brand', 'brands', 'theme', 'themes']) for (const page of ['Brand builder', 'The eight brands']) assert.ok(names(q).Pages.includes(page), `“${q}” does not find ${page}`);
  for (const q of ['make', 'colour', 'color', 'own', 'builder']) assert.ok(names(q).Pages.includes('Brand builder'), `“${q}” does not find the brand builder`);
  assert.equal(names('changelog').Pages[0], 'What changed');
  assert.deepEqual(findAll(index, 'zzzz'), []);
  const start = readFileSync(join(ROOT, 'docs/start.html'), 'utf8');
  for (const g of findAll(index, '').slice(1)) for (const r of g.rows) {
    const [page, hash] = r.href.split('#');
    assert.ok(existsSync(join(ROOT, 'docs', page)), r.href);
    if (page === 'start.html' && hash) assert.ok(start.includes(`aria-controls="${hash}"`), `${r.href}: no such tab`);
  }
  assert.equal(findAll(index, '').at(-1).rows.filter((r) => r.href.startsWith('start.html#')).length, start.match(/role="tab"/g).length, 'every tab of Start is listed');
});

test('every page of the site is in the data, the palette and llms.txt', () => {
  const pages = readdirSync(join(ROOT, 'docs')).filter((f) => f.endsWith('.html') && !['c.html', 'frame.html'].includes(f)).map((f) => f.replace('.html', ''));
  assert.deepEqual([...index.pages].sort(), pages.sort());
  assert.deepEqual(PAGES.map((p) => p.page).sort(), pages.sort());
  const llms = readFileSync(join(ROOT, 'docs/llms.mjs'), 'utf8');
  for (const p of pages) assert.ok(llms.includes(`](${p}.html)`), `docs/llms.mjs does not list ${p}.html`);
});

/* ---------- new parts ---------- */

test('a part is new for a week, unless most of the library is', () => {
  const day = (n) => new Date(Date.UTC(2026, 11, 22) - n * 86400000).toISOString().slice(0, 10);
  const kit = (...ages) => ({ parts: Object.fromEntries(ages.map((n, i) => [`vg-${i}`, { tag: `vg-${i}`, added: n === null ? '' : day(n) }])) });
  const now = Date.UTC(2026, 11, 22, 12);
  assert.deepEqual([...newParts(kit(0, 7, 8, 40, null, 90, 90), now)], ['vg-0', 'vg-1']);
  assert.equal(newParts(kit(1, 2, 3), now).size, 0, 'a young kit marks nothing');
});

test('addedDays says null where git cannot answer', () => {
  assert.equal(addedDays(join(ROOT, 'no-such-folder'), ['agent']), null);
  const days = addedDays(ROOT, ['agent']);
  if (days) assert.match(days['agent/plan.js'], /^\d{4}-\d\d-\d\d$/);
});

/* ---------- what the pages copy ---------- */

test('the brief for an agent names the tag, what it is, its props, its events and an example', () => {
  for (const tag of Object.keys(index.parts)) {
    const part = files[`parts/${tag}.json`];
    const text = brief(index, part);
    assert.ok(text.startsWith(`# <${tag}> (${part.name})`), tag);
    assert.ok(text.includes(part.d), `${tag}: description`);
    const section = (name) => text.split(`\n## ${name}`)[1].split('\n## ')[0];
    for (const p of part.props) assert.ok(section('Props').includes(`\`${p.name}\` (${p.type}`), `${tag}: prop ${p.name}`);
    if (part.events.length) assert.match(section('Events'), /`vg-[a-z-]+`/, `${tag}: events`);
    else assert.ok(section('Events').trim(), `${tag}: says it has no events`);
    assert.match(section('Example'), /```html\n[\s\S]+```/, `${tag}: example`);
    assert.ok(!/`undefined`|\[object/.test(section('Props') + section('Events')), tag);
  }
  const failure = brief(index, files['parts/vg-failure.json']);
  assert.match(failure, /vg-run-resume/);
});

test('every part installs from the registry with a React component', () => {
  for (const tag of Object.keys(index.parts)) {
    const { install } = files[`parts/${tag}.json`];
    assert.ok(install?.item && install.component && install.target, `${tag} has no registry item with a wrapper`);
  }
});

test('addCommand writes the shadcn line of each package manager', () => {
  assert.deepEqual(MANAGERS.map((m) => addCommand(m, 'https://x.test/a.json')), [
    'npx shadcn@latest add https://x.test/a.json', 'pnpm dlx shadcn@latest add https://x.test/a.json',
    'yarn dlx shadcn@latest add https://x.test/a.json', 'bunx --bun shadcn@latest add https://x.test/a.json',
  ]);
});

test('copied code keeps what its script reaches by id, and its imports start at the kit’s root', () => {
  for (const tag of Object.keys(index.parts)) {
    const part = files[`parts/${tag}.json`];
    for (const ex of part.examples) {
      const code = htmlSnippet(part, ex);
      assert.doesNotMatch(code, /['"]\.\.\/[a-z]+\//, `${tag}#${ex.id} imports from outside the kit`);
      for (const m of code.matchAll(/getElementById\('([\w-]+)'\)/g)) {
        assert.ok(new RegExp(`id="${m[1]}"|id = ['"\`]${m[1]}|id: '${m[1]}'`).test(code), `${tag}#${ex.id}: the script reaches #${m[1]}, the copied markup has none`);
      }
    }
  }
});

/* ---------- the props playground ---------- */

const PART = {
  tag: 'vg-x', file: 'agent/x.js', events: [], slots: [],
  props: [
    { name: 'label', attr: 'label', type: 'String' }, { name: 'maxRows', attr: 'max-rows', type: 'Number', default: '3' },
    { name: 'open', attr: 'open', type: 'Boolean' }, { name: 'wrap', attr: 'wrap', type: 'Boolean', default: 'true' },
    { name: 'plan', attr: 'plan', type: 'Object' }, { name: 'tone', attr: 'tone', type: 'String', default: "'calm'" },
  ],
  install: { component: 'VgX', target: 'components/agent-ux/x.tsx', handlers: ['onOpen'] },
};

test('htmlWithProps writes plain props as attributes of the first element only', () => {
  const code = '<!-- <vg-x label="no"> -->\n<vg-x id="a" label="One > two" open></vg-x>\n<vg-x label="b"></vg-x>';
  assert.equal(htmlWithProps(PART, code, {}), code);
  assert.equal(htmlWithProps(PART, code, { label: 'A "b" & c', maxRows: 5, open: false, wrap: false }),
    '<!-- <vg-x label="no"> -->\n<vg-x id="a" label="A &quot;b&quot; &amp; c" max-rows="5" wrap="false"></vg-x>\n<vg-x label="b"></vg-x>');
  assert.equal(htmlWithProps(PART, '<vg-x\n  id="a"></vg-x>', { open: true }), '<vg-x\n  id="a"\n  open></vg-x>');
  assert.equal(htmlWithProps(PART, '<vg-x tone="loud"></vg-x>', { tone: '' }), '<vg-x tone=""></vg-x>');
});

test('htmlWithProps sets rich props, and what the example’s script sets, after that script', () => {
  const out = htmlWithProps(PART, "<vg-x id=\"a\"></vg-x>\n<script type=\"module\">\n  a.label = 'x';\n</script>", { label: 'y', plan: { id: 1, note: '</script>' } });
  assert.match(out, /<vg-x id="a"><\/vg-x>/);
  assert.ok(out.endsWith('<script type="module">\n  const el = document.querySelector("vg-x");\n  el.label = "y";\n  el.plan = { id: 1, note: "<\\/script>" };\n</script>'), out);
});

test('literal prints data that reads back the same', () => {
  const v = { id: 'a', 'kebab-key': [1, null, true, { deep: 'x'.repeat(90) }], none: [], text: 'line\n"q"' };
  assert.deepEqual(new Function(`return ${literal(v)}`)(), v);
});

test('choices reads the values a comment lists', () => {
  assert.deepEqual(choices('Force a state: loading | ready'), { values: ['loading', 'ready'], open: false });
  assert.deepEqual(choices("'' | 'resuming' | 'failed'. Set by the part"), { values: ['', 'resuming', 'failed'], open: false });
  assert.deepEqual(choices('observe | ask, or your own sentence'), { values: ['observe', 'ask'], open: true });
  assert.equal(choices('A sentence, no list'), null);
});

test('the eight brands: where the picker sits under the screen, it follows it in the page too', () => {
  const css = readFileSync(join(ROOT, 'docs/themes.css'), 'utf8');
  const js = readFileSync(join(ROOT, 'docs/themes.js'), 'utf8');
  const narrow = css.match(/@media \(max-width: (\d+)px\) \{\n(?:  .*\n)*?  \.th-show \.th-stage \{ order: -1;/)?.[1];
  assert.ok(narrow, 'the screen comes first on a narrow page');
  assert.ok(js.includes(`matchMedia('(max-width: ${narrow}px)')`), 'the script and the stylesheet turn at the same width');
  assert.match(js, /if \(narrow\.matches\) stage\.after\(pick, now\); else stage\.before\(pick, now\);/);
});

/* ---------- previews do not move the page ---------- */

/** A window with just what docs/quiet.js touches; `calls` lists what reached the browser's own methods. */
function standIn() {
  const calls = [];
  const heard = {};
  class Element { scrollIntoView() { calls.push('scrollIntoView'); } getBoundingClientRect() { return this.rect; } getRootNode() { return {}; } }
  class HTMLElement extends Element { focus() { calls.push('focus'); } }
  const win = {
    Element, HTMLElement, document: { body: {}, documentElement: {} },
    getComputedStyle: () => ({ overflowY: 'auto', overflowX: 'visible' }),
    addEventListener: (type, fn) => { heard[type] = fn; },
    focus() { calls.push('window.focus'); },
  };
  return { win, calls, heard, make: (props) => Object.assign(new HTMLElement(), props) };
}

test('a card or a thumbnail never takes focus, whatever its example does', () => {
  const { win, calls, heard, make } = standIn();
  keepStill(win, { preview: true });
  const el = make({ rect: { top: 0, bottom: 10, left: 0, right: 10 } });
  heard.pointerdown?.({ isTrusted: true });
  el.focus();
  el.scrollIntoView();
  win.focus();
  assert.deepEqual(calls, []);
});

test('the main preview takes focus only once someone has pressed something in it', () => {
  const { win, calls, heard, make } = standIn();
  keepStill(win);
  const el = make({ rect: { top: 0, bottom: 10, left: 0, right: 10 } });
  el.focus();
  heard.pointerdown({ isTrusted: false }); // an example that plays a press is not a person
  el.focus();
  assert.deepEqual(calls, []);
  heard.pointerdown({ isTrusted: true });
  el.focus();
  el.scrollIntoView();
  assert.deepEqual(calls, ['focus', 'scrollIntoView']);
});

test('held, scrollIntoView still scrolls the list the row is in', () => {
  const { win, make } = standIn();
  keepStill(win, { preview: true });
  const list = make({ rect: { top: 100, bottom: 200, left: 0, right: 100 }, scrollHeight: 400, clientHeight: 100, scrollWidth: 100, clientWidth: 100, scrollTop: 0 });
  make({ rect: { top: 250, bottom: 270, left: 0, right: 100 }, parentElement: list }).scrollIntoView({ block: 'nearest' });
  assert.equal(list.scrollTop, 70);
  assert.equal(shift(110, 120, 100, 200, 'nearest'), 0);
  assert.equal(shift(110, 120, 100, 200, 'start'), 10);
  assert.equal(shift(140, 160, 100, 200, 'center'), 0);
});

test('the frame is held before any part or example is imported', () => {
  const src = readFileSync(join(ROOT, 'docs/frame.js'), 'utf8');
  assert.ok(src.indexOf('keepStill(window') > 0 && src.indexOf('keepStill(window') < src.indexOf('await Promise.all(imports'));
});
