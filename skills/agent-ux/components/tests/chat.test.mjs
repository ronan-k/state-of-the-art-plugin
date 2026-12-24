// Pure logic of the chat library. No DOM: run with `node --test tests/chat.test.mjs`.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  parseMarkdown, parseInline, renderBlocks, renderBlock, renderInline, markdownToHtml, createIncremental, safeUrl, escapeHtml,
} from '../chat/markdown-parse.js';
import { tokenize, highlightLines, resolveLang, langLabel } from '../chat/highlight.js';
import * as S from '../chat/scroll-logic.js';
import * as P from '../chat/prompt-logic.js';
import { streamText, frameBatcher } from '../chat/stream.js';

/* ---------- helpers ---------- */

const md = (text, opts = {}) => markdownToHtml(text, opts);
const live = (text, opts = {}) => markdownToHtml(text, { streaming: true, ...opts });
const types = (blocks) => blocks.map((b) => b.type);

const VOID = new Set(['br', 'hr', 'img', 'input']);
const ALLOWED_TAGS = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'del', 'code', 'pre', 'a', 'br', 'hr', 'blockquote',
  'ul', 'ol', 'li', 'span', 'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'button', 'vg-code-block',
]);
const ALLOWED_ATTRS = new Set([
  'href', 'target', 'rel', 'title', 'class', 'data-level', 'data-align', 'data-checked', 'data-index', 'data-streaming',
  'role', 'aria-label', 'tabindex', 'scope', 'start', 'type', 'language', 'code', 'streaming',
]);

/** Walk the tags of an HTML string. Throws on an unbalanced tag, an unknown tag or an unknown attribute. */
function checkHtml(htmlStr) {
  const stack = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*>/g;
  let m;
  let last = 0;
  while ((m = re.exec(htmlStr))) {
    const between = htmlStr.slice(last, m.index);
    assert.ok(!/[<>]/.test(between), `stray angle bracket in text: ${JSON.stringify(between.slice(0, 60))}`);
    last = re.lastIndex;
    const [, close, tag, attrs] = m;
    assert.ok(ALLOWED_TAGS.has(tag), `tag not allowed: <${tag}>`);
    if (close) {
      assert.equal(stack.pop(), tag, `unbalanced </${tag}>`);
      continue;
    }
    for (const a of attrs.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) {
      assert.ok(ALLOWED_ATTRS.has(a[1]), `attribute not allowed: ${a[1]} on <${tag}>`);
      assert.ok(!/^on/i.test(a[1]), `event handler attribute: ${a[1]}`);
      if (a[1] === 'href') assert.match(a[2], /^(https?:\/\/|mailto:)/i, `unsafe href: ${a[2]}`);
    }
    if (!VOID.has(tag)) stack.push(tag);
  }
  assert.ok(!/[<>]/.test(htmlStr.slice(last)), 'stray angle bracket after the last tag');
  assert.deepEqual(stack, [], `unclosed tags: ${stack.join(', ')}`);
  return true;
}

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
/** Text a reader would see: tags and code-block attributes removed, entities decoded. */
const visibleText = (htmlStr) =>
  htmlStr.replace(/<vg-code-block[^>]*><\/vg-code-block>/g, '').replace(/<pre[^>]*>.*?<\/pre>/gs, '').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENT[e]);

/* ---------- sample documents ---------- */

// Everything the renderer supports, written so that no Markdown syntax character survives in the final text.
const CLEAN = `# Refund for order 4821

Camille Durand asked for a **full refund** of *84,00 €* on a ~~late~~ damaged parcel. The tool is \`orders.refund\` and the rule is in [the refund policy](https://example.com/policy "Policy").

## What I checked

1. The order is **inside** the 30 day window
2. The photo shows the damage
   - box crushed on one side
   - *lamp base* cracked
3. No earlier refund exists

- [x] Order found
- [ ] Refund sent

| Order | Amount | Status |
|:------|-------:|:------:|
| 4821 | 84,00 € | Paid |
| 4822 | 12,50 € | **Late** |

> Refunds above 100 € need a second approval.
> This one does not.

\`\`\`js
const total = orders.length;
return total;
\`\`\`

---

Sources are listed[^1] and[^2] below, see https://example.com/orders/4821 for the record.
`;

// Deliberately hostile: raw HTML, script, bad links, attribute injection, broken syntax.
const NASTY = `# <script>alert(1)</script> heading

<img src=x onerror=alert(1)> <b>bold?</b> <iframe src="javascript:alert(1)"></iframe>

[click](javascript:alert(1)) [data](data:text/html,<script>alert(2)</script>) [vb](vbscript:x) [rel](/etc/passwd)
[tab](java\tscript:alert(1)) [ok](https://example.com/a"onmouseover="alert(1)) [t](https://example.com "x\\" onclick=\\"alert(1)")

**unclosed bold and \`unclosed code and [unclosed link](https://exa

| a | b
|---|
| <script>x</script> | \`|\` |

\`\`\`html"><script>alert(3)</script>
<script>alert(4)</script>
\`\`\`\`

- item
  1. nested <u>raw</u>
     > quote **in** list
- [x] task \\*escaped\\* &lt;entity&gt; &#60;script&#62; &bogus;

<https://example.com/<script>> <mailto:a@b.co> <a@b.co>
***
~~~
tilde fence <script>
`;

/* ---------- blocks ---------- */

describe('parseMarkdown: blocks', () => {
  test('headings, paragraphs and rules', () => {
    const b = parseMarkdown('# One\n\ntext\nmore\n\n###### Six ##\n\n---\n***\n');
    assert.deepEqual(types(b), ['heading', 'paragraph', 'heading', 'hr', 'hr']);
    assert.equal(b[0].level, 1);
    assert.equal(b[2].level, 6);
    assert.equal(md('###### Six ##'), '<h6 data-level="6">Six</h6>');
    assert.equal(md('#nospace'), '<p>#nospace</p>');
    assert.equal(md('####### seven'), '<p>####### seven</p>');
  });

  test('heading base shifts the tag but keeps the level for styling', () => {
    assert.equal(md('# A', { headingBase: 3 }), '<h3 data-level="1">A</h3>');
    assert.equal(md('##### A', { headingBase: 3 }), '<h6 data-level="5">A</h6>');
  });

  test('fenced code keeps its text verbatim and its language', () => {
    const b = parseMarkdown('```js\nconst a = 1;\n\n  **not bold**\n```\nafter');
    assert.deepEqual(types(b), ['code', 'paragraph']);
    assert.equal(b[0].lang, 'js');
    assert.equal(b[0].text, 'const a = 1;\n\n  **not bold**');
    assert.equal(md('~~~\n```\n~~~'), '<pre><code>```</code></pre>');
    assert.equal(md('````\n```\n````'), '<pre><code>```</code></pre>');
  });

  test('an unclosed fence runs to the end', () => {
    const b = parseMarkdown('```py\nx = 1\n# not a heading');
    assert.equal(b.length, 1);
    assert.equal(b[0].text, 'x = 1\n# not a heading');
    assert.equal(b[0].unclosed, undefined);
  });

  test('blockquote with nested blocks', () => {
    const b = parseMarkdown('> # Title\n> text\n>\n> - a\n> - b\n\nout');
    assert.deepEqual(types(b), ['blockquote', 'paragraph']);
    assert.deepEqual(types(b[0].children), ['heading', 'paragraph', 'list']);
  });

  test('lists: ordered, unordered, start number, nesting', () => {
    const b = parseMarkdown('3. three\n4. four\n\n- a\n  - b\n    - c\n- d');
    assert.deepEqual(types(b), ['list', 'list']);
    assert.equal(b[0].ordered, true);
    assert.equal(b[0].first, 3);
    assert.equal(b[0].items.length, 2);
    assert.equal(b[1].items.length, 2);
    assert.equal(b[1].items[0].children[1].type, 'list');
    assert.equal(b[1].items[0].children[1].items[0].children[1].type, 'list');
    assert.match(md('3. three'), /^<ol start="3">/);
  });

  test('a bullet list nested two spaces under an ordered item stays nested', () => {
    const b = parseMarkdown('1. one\n  - a\n  - b\n2. two');
    assert.equal(b.length, 1);
    assert.equal(b[0].items.length, 2);
    assert.equal(b[0].items[0].children[1].type, 'list');
  });

  test('list items hold paragraphs, code and lazy lines', () => {
    const b = parseMarkdown('- first\n\n  second para\n\n  ```\n  code\n  ```\n- next\ncontinued');
    assert.equal(b.length, 1);
    assert.deepEqual(types(b[0].items[0].children), ['paragraph', 'paragraph', 'code']);
    assert.equal(b[0].items[0].children[2].text, 'code');
    assert.equal(b[0].items[1].children[0].children[0].value, 'next\ncontinued');
  });

  test('spacing is per item, so earlier items do not change when a later one is spaced', () => {
    const b = parseMarkdown('- a\n- b\n\n- c');
    assert.deepEqual(b[0].items.map((i) => !!i.spaced), [false, false, true]);
  });

  test('task lists', () => {
    const b = parseMarkdown('- [x] done\n- [ ] todo\n- [X] also\n- plain\n- [y] not a task');
    assert.deepEqual(b[0].items.map((i) => i.task), [true, false, true, undefined, undefined]);
    const out = md('- [x] done\n- [ ] todo');
    assert.match(out, /class="tasks"/);
    assert.match(out, /data-checked="true" role="img" aria-label="Done"/);
    assert.match(out, /data-checked="false" role="img" aria-label="To do"/);
  });

  test('tables: alignment, inline content, ragged rows, escaped pipes', () => {
    const b = parseMarkdown('| L | R | C |\n|:--|--:|:-:|\n| a | **b** |\n| 1 | 2 | 3 | 4 |\n| x \\| y | z | |');
    assert.equal(b.length, 1);
    const t = b[0];
    assert.deepEqual(t.align, ['left', 'right', 'center']);
    assert.equal(t.rows.length, 3);
    assert.ok(t.rows.every((r) => r.length === 3));
    assert.equal(t.rows[0][1][0].type, 'strong');
    assert.equal(t.rows[2][0][0].value, 'x | y');
    assert.match(md('a | b\n--- | ---\n1 | 2'), /<table>/);
  });

  test('a row of pipes without a separator is a paragraph', () => {
    assert.deepEqual(types(parseMarkdown('| a | b |\n| c | d |')), ['paragraph']);
    assert.deepEqual(types(parseMarkdown('| a | b |\n|---|\n')), ['paragraph']);
  });

  test('a table ends at a blank line or another block', () => {
    assert.deepEqual(types(parseMarkdown('| a |\n|---|\n| 1 |\n\ntext')), ['table', 'paragraph']);
    assert.deepEqual(types(parseMarkdown('| a |\n|---|\n| 1 |\n# H')), ['table', 'heading']);
  });

  test('paragraphs are interrupted by blocks but not by "2." or a bare marker', () => {
    assert.deepEqual(types(parseMarkdown('text\n# H')), ['paragraph', 'heading']);
    assert.deepEqual(types(parseMarkdown('text\n- item')), ['paragraph', 'list']);
    assert.deepEqual(types(parseMarkdown('text\n1. item')), ['paragraph', 'list']);
    assert.deepEqual(types(parseMarkdown('in 2024\n2025. was next')), ['paragraph']);
    assert.deepEqual(types(parseMarkdown('text\n```\ncode\n```')), ['paragraph', 'code']);
  });

  test('top-level blocks carry source offsets that slice back to their text', () => {
    const src = 'para one\n\n- a\n- b\n\n```\nx\n```\nlast';
    const b = parseMarkdown(src);
    assert.equal(src.slice(b[0].start, b[0].end), 'para one\n');
    assert.equal(src.slice(b[1].start, b[1].end), '- a\n- b\n');
    assert.equal(src.slice(b[2].start, b[2].end), '```\nx\n```\n');
    assert.equal(src.slice(b[3].start, b[3].end), 'last');
  });

  test('CRLF, tabs and empty input', () => {
    assert.equal(md('a\r\n\r\nb\r\n'), '<p>a</p><p>b</p>');
    assert.equal(md('-\titem'), '<ul><li><p>item</p></li></ul>');
    assert.deepEqual(parseMarkdown(''), []);
    assert.deepEqual(parseMarkdown(null), []);
    assert.deepEqual(parseMarkdown('\n\n  \n'), []);
  });
});

/* ---------- inline ---------- */

describe('parseInline', () => {
  const inl = (s, tail) => renderInline(parseInline(s, tail));

  test('emphasis', () => {
    assert.equal(inl('**b** *i* _i_ __b__ ***bi*** ~~s~~'), '<strong>b</strong> <em>i</em> <em>i</em> <strong>b</strong> <em><strong>bi</strong></em> <del>s</del>');
    assert.equal(inl('**a *b* c**'), '<strong>a <em>b</em> c</strong>');
    assert.equal(inl('*a **b** c*'), '<em>a <strong>b</strong> c</em>');
  });

  test('things that are not emphasis stay as written', () => {
    assert.equal(inl('snake_case_name and 2 * 3 * 4'), 'snake_case_name and 2 * 3 * 4');
    assert.equal(inl('a ** b'), 'a ** b');
    assert.equal(inl('~approx~ and ~~~three~~~'), '~approx~ and ~~~three~~~');
    assert.equal(inl('**unclosed'), '**unclosed');
    assert.equal(inl('\\*not\\* \\_em\\_ \\`code\\`'), '*not* _em_ `code`');
  });

  test('code spans', () => {
    assert.equal(inl('`a` `` b ` c `` `**x**`'), '<code>a</code> <code>b ` c</code> <code>**x**</code>');
    assert.equal(inl('`<b>`'), '<code>&lt;b&gt;</code>');
    assert.equal(inl('`unclosed'), '`unclosed');
  });

  test('links, titles, nested parentheses, angle destinations', () => {
    assert.equal(inl('[a](https://x.co)'), '<a href="https://x.co" target="_blank" rel="noopener noreferrer">a</a>');
    assert.equal(inl('[a](https://x.co "T")'), '<a href="https://x.co" target="_blank" rel="noopener noreferrer" title="T">a</a>');
    assert.match(inl('[w](https://en.wikipedia.org/wiki/A_(b))'), /href="https:\/\/en\.wikipedia\.org\/wiki\/A_\(b\)"/);
    assert.match(inl('[s](<https://x.co/a b>)'), /href="https:\/\/x\.co\/ab"/);
    assert.match(inl('[**b** `c`](https://x.co)'), /<strong>b<\/strong> <code>c<\/code><\/a>/);
    assert.equal(inl('[not a link] (x) and [a]'), '[not a link] (x) and [a]');
    assert.match(inl('![alt text](https://x.co/i.png)'), /^<a href="https:\/\/x\.co\/i\.png"[^>]*>alt text<\/a>$/);
  });

  test('autolinks', () => {
    assert.equal(inl('see https://x.co/a?b=1, ok'), 'see <a href="https://x.co/a?b=1" target="_blank" rel="noopener noreferrer">https://x.co/a?b=1</a>, ok');
    assert.match(inl('(https://x.co/a)'), /^\(<a href="https:\/\/x\.co\/a"[^>]*>https:\/\/x\.co\/a<\/a>\)$/);
    assert.match(inl('<https://x.co>'), /^<a href="https:\/\/x\.co"/);
    assert.match(inl('<a@b.co>'), /^<a href="mailto:a@b\.co"[^>]*>a@b\.co<\/a>$/);
    assert.equal(inl('xhttps://x.co'), 'xhttps://x.co');
  });

  test('hard and soft breaks', () => {
    assert.equal(inl('a  \nb'), 'a<br>b');
    assert.equal(inl('a\\\nb'), 'a<br>b');
    assert.equal(inl('a\nb'), 'a\nb');
  });

  test('entities are decoded to text, then escaped', () => {
    assert.equal(inl('&lt;b&gt; &amp; &#60; &#x3C; &copy; &bogus; &'), '&lt;b&gt; &amp; &lt; &lt; © &amp;bogus; &amp;');
  });

  test('citations', () => {
    const nodes = parseInline('fact[^1] and[^note].');
    assert.deepEqual(nodes.filter((n) => n.type === 'cite').map((n) => n.label), ['1', 'note']);
    assert.equal(renderInline(nodes), 'fact[^1] and[^note].');
    const out = renderInline(nodes, { citations: [{ id: 'a', title: 'Refund "policy"' }] });
    assert.match(out, /<button type="button" class="cite" data-index="1" aria-label="Source 1: Refund &quot;policy&quot;">1<\/button>/);
    assert.match(out, /data-index="note" aria-label="Source note"/);
  });
});

/* ---------- sanitiser ---------- */

describe('sanitiser', () => {
  test('safeUrl allows http, https and mailto only', () => {
    for (const ok of ['https://example.com', 'http://example.com/a?b=c#d', 'HTTPS://EXAMPLE.COM', 'mailto:a@b.co']) assert.ok(safeUrl(ok), ok);
    for (const bad of [
      'javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'java\tscript:alert(1)', 'java\nscript:alert(1)',
      'data:text/html,<script>', 'vbscript:x', 'file:///etc/passwd', '/relative', '#frag', '//example.com', 'ftp://x', 'https://', 'mailto:', '', null, undefined,
      String.fromCharCode(1) + 'javascript:alert(1)',
    ]) assert.equal(safeUrl(bad), null, String(bad));
  });

  test('a link with an unsafe target keeps its words and loses the link', () => {
    assert.equal(md('[click me](javascript:alert(1))'), '<p>click me</p>');
    assert.equal(md('[x](data:text/html;base64,AAAA)'), '<p>x</p>');
    assert.equal(md('[x](/admin)'), '<p>x</p>');
  });

  test('raw HTML is shown as text', () => {
    const out = md('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n<b>b</b> and <!-- c -->');
    assert.ok(!out.includes('<script'));
    assert.ok(!out.includes('<img'));
    assert.ok(!out.includes('<b>'));
    assert.match(out, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    checkHtml(out);
  });

  test('attribute injection through href, title, language, code and citation labels', () => {
    const cases = [
      '[a](https://x.co/"onmouseover="alert(1))',
      '[a](https://x.co "t\\" onclick=\\"alert(1)")',
      "[a](https://x.co 'x\" onfocus=\"alert(1)')",
      '```js" onload="alert(1)\ncode\n```',
      '```"><script>alert(1)</script>\n"></vg-code-block><script>alert(2)</script>\n```',
      'x[^1"onclick="alert(1)]',
      '| a" onclick="x | b |\n|---|---|\n| 1 | 2 |',
    ];
    for (const c of cases) {
      for (const codeBlock of ['pre', 'element']) {
        const out = md(c, { codeBlock, citations: [{ title: '"><script>alert(1)</script>' }] });
        checkHtml(out);
        assert.ok(!/<script/i.test(out), c);
      }
    }
    const out = md('[a](https://x.co/"onmouseover="alert(1))');
    assert.match(out, /href="https:\/\/x\.co\/&quot;onmouseover=&quot;alert\(1\)"/);
  });

  test('escapeHtml covers the five characters', () => {
    assert.equal(escapeHtml(`<a href="x" title='y'>&</a>`), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
  });

  test('the hostile document renders safely in every mode', () => {
    for (const streaming of [false, true]) {
      for (const codeBlock of ['pre', 'element']) {
        const out = md(NASTY, { streaming, codeBlock });
        checkHtml(out);
        assert.ok(!/<script/i.test(out));
        assert.ok(!/<(img|iframe|u|b)\b/i.test(out));
      }
    }
  });
});

/* ---------- streaming ---------- */

describe('streaming: half-arrived syntax is never shown', () => {
  test('unclosed emphasis at the tail renders as if closed', () => {
    assert.equal(live('a **bo'), '<p>a <strong>bo</strong></p>');
    assert.equal(live('a *it'), '<p>a <em>it</em></p>');
    assert.equal(live('a ~~st'), '<p>a <del>st</del></p>');
    assert.equal(live('a ***bi'), '<p>a <em><strong>bi</strong></em></p>');
    assert.equal(live('a ***bi***'), '<p>a <em><strong>bi</strong></em></p>');
    assert.equal(live('a __bo'), '<p>a <strong>bo</strong></p>');
    assert.equal(live('**a *b'), '<p><strong>a <em>b</em></strong></p>');
  });

  test('a closer that is half-arrived does not restyle the text', () => {
    const steps = ['a **bold', 'a **bold*', 'a **bold**', 'a **bold** t'].map((s) => live(s));
    assert.equal(steps[0], '<p>a <strong>bold</strong></p>');
    assert.equal(steps[1], steps[0]);
    assert.equal(steps[2], steps[0]);
    assert.equal(steps[3], '<p>a <strong>bold</strong> t</p>');
    assert.equal(live('**a *b*'), '<p><strong>a <em>b</em></strong></p>');
    assert.equal(live('**a *b**'), '<p><strong>a <em>b</em></strong></p>');
    assert.equal(live('a ~~s~'), '<p>a <del>s</del></p>');
  });

  test('a marker with nothing after it yet is kept out of sight', () => {
    for (const s of ['a *', 'a **', 'a ***', 'a _', 'a ~', 'a ~~', 'a `', 'a ``', 'a [', 'a \\', 'a [^', 'a [^1']) {
      assert.equal(live(s).replace(/ <\/p>/, '</p>'), '<p>a</p>', s);
    }
  });

  test('arithmetic is not mistaken for an opener', () => {
    assert.equal(live('5*3 = 15 and more'), '<p>5*3 = 15 and more</p>');
    assert.equal(live('2 * 3 is'), '<p>2 * 3 is</p>');
    assert.equal(live('file_name_'), '<p>file_name</p>');
  });

  test('unclosed code span renders as code', () => {
    assert.equal(live('run `orders.ref'), '<p>run <code>orders.ref</code></p>');
    assert.equal(live('run ``a ` b`'), '<p>run <code>a ` b</code></p>');
  });

  test('a link shows its label at every stage, never its syntax', () => {
    const pending = '<p>see <a class="pending">the policy</a></p>';
    assert.equal(live('see [the pol'), '<p>see <a class="pending">the pol</a></p>');
    assert.equal(live('see [the policy]'), pending);
    assert.equal(live('see [the policy]('), pending);
    assert.equal(live('see [the policy](https://exam'), pending);
    assert.equal(live('see [the policy](https://example.com "Ti'), pending);
    assert.equal(live('see [the policy](https://example.com)'), '<p>see <a href="https://example.com" target="_blank" rel="noopener noreferrer">the policy</a></p>');
    assert.equal(live('see [**bold** lab'), '<p>see <a class="pending"><strong>bold</strong> lab</a></p>');
  });

  test('brackets that are not links are left alone', () => {
    assert.equal(live('items[0'), '<p>items[0</p>');
    assert.equal(live('a [ b'), '<p>a [ b</p>');
    assert.equal(live('a [b] c'), '<p>a [b] c</p>');
  });

  test('an angle autolink in progress shows the address', () => {
    assert.equal(live('at <https://example.com/or'), '<p>at <a class="pending">https://example.com/or</a></p>');
  });

  test('a partial block marker on the last line does not flash', () => {
    for (const tail of ['-', '- ', '*', '+', '1', '1.', '12. ', '3)', '#', '##', '### ', '>', '> ', '`', '``', '```', '```js', '~~~', '--', '---', '* *', '_', '__', '  -', '   ', '- [', '- [ ', '- [x', '- [x]', '- [ ] ', '> -', '> 1.', '> ##', '|', '| a | b', '|--', '|:--|--', ':-']) {
      assert.equal(live('text\n\n' + tail), '<p>text</p>', JSON.stringify(tail));
      assert.equal(live('text\n' + tail), '<p>text</p>', JSON.stringify(tail));
    }
  });

  test('as soon as the marker has content the block appears, in its final shape', () => {
    assert.equal(live('- a'), '<ul><li><p>a</p></li></ul>');
    assert.equal(live('1. a'), '<ol><li><p>a</p></li></ol>');
    assert.equal(live('## T'), '<h2 data-level="2">T</h2>');
    assert.equal(live('> q'), '<blockquote><p>q</p></blockquote>');
    assert.equal(live('- [x] d'), '<ul class="tasks"><li class="task"><span class="box" data-checked="true" role="img" aria-label="Done"></span><p>d</p></li></ul>');
  });

  test('when the stream ends, held markers are shown as what they are', () => {
    assert.equal(md('text\n\n-'), '<p>text</p><ul><li></li></ul>');
    assert.equal(md('a **'), '<p>a **</p>');
    assert.equal(md('a `b'), '<p>a `b</p>');
    assert.equal(md('see [the pol'), '<p>see [the pol</p>');
  });

  test('an unclosed fence is a code block in progress', () => {
    const b = parseMarkdown('```js\nconst a', { streaming: true });
    assert.deepEqual(types(b), ['code']);
    assert.equal(b[0].unclosed, true);
    assert.equal(b[0].text, 'const a');
    assert.match(live('```js\nconst a', { codeBlock: 'element' }), /^<vg-code-block language="js" code="const a" streaming><\/vg-code-block>$/);
    assert.match(live('```js\nconst a'), /^<pre data-streaming>/);
  });

  test('the opening fence line is held until its language is complete', () => {
    assert.equal(live('text\n```pyth'), '<p>text</p>');
    const b = parseMarkdown('text\n```python\n', { streaming: true });
    assert.equal(b[1].lang, 'python');
    assert.equal(b[1].text, '');
  });

  test('a closing fence in progress is not shown as code, and closing does not change the height', () => {
    const texts = ['```\na\n', '```\na\n`', '```\na\n``', '```\na\n```', '```\na\n```\n'].map((s) => parseMarkdown(s, { streaming: true })[0].text);
    assert.deepEqual(texts, ['a', 'a', 'a', 'a', 'a']);
    assert.equal(parseMarkdown('```\na\n```', { streaming: true })[0].unclosed, true);
    assert.equal(parseMarkdown('```\na\n```\n', { streaming: true })[0].unclosed, undefined);
  });

  test('inside a fence, markers are code and are shown at once', () => {
    assert.equal(parseMarkdown('```sh\n# comm', { streaming: true })[0].text, '# comm');
    assert.equal(parseMarkdown('```sh\n-', { streaming: true })[0].text, '-');
    assert.equal(parseMarkdown('```sh\n| a', { streaming: true })[0].text, '| a');
    assert.equal(parseMarkdown('~~~\n``', { streaming: true })[0].text, '``');
  });

  test('a table header is held until the separator row is complete', () => {
    const steps = ['text\n\n| Order |', 'text\n\n| Order | Amount |\n', 'text\n\n| Order | Amount |\n|--', 'text\n\n| Order | Amount |\n|---|---|'];
    for (const s of steps) assert.deepEqual(types(parseMarkdown(s, { streaming: true })), ['paragraph'], JSON.stringify(s));
    const b = parseMarkdown('text\n\n| Order | Amount |\n|---|---|\n', { streaming: true });
    assert.deepEqual(types(b), ['paragraph', 'table']);
    assert.equal(b[1].rows.length, 0);
  });

  test('a table row appears only when it is whole', () => {
    const head = '| Order | Amount |\n|---|--:|\n';
    assert.equal(parseMarkdown(head + '| 4821 | 84', { streaming: true })[0].rows.length, 0);
    assert.equal(parseMarkdown(head + '| 4821 | 84,00 € |', { streaming: true })[0].rows.length, 0);
    assert.equal(parseMarkdown(head + '| 4821 | 84,00 € |\n', { streaming: true })[0].rows.length, 1);
    assert.equal(parseMarkdown(head + '| 4821 | 84,00 € |\n| 48', { streaming: true })[0].rows.length, 1);
    assert.equal(parseMarkdown(head + '| 4821 | 84,00 € |\n| 48', { streaming: false })[0].rows.length, 2);
  });

  test('a held header that turns out not to be a table is released as text', () => {
    assert.equal(live('| not a table |\nplain'), '<p>| not a table |\nplain</p>');
    assert.equal(live('| not a table |\n\n'), '<p>| not a table |</p>');
  });

  test('the last block is marked open while streaming, and only then', () => {
    const b = parseMarkdown('a\n\nb', { streaming: true });
    assert.deepEqual(b.map((x) => !!x.open), [false, true]);
    assert.ok(parseMarkdown('a\n\nb').every((x) => !x.open));
  });

  test('open syntax is only completed in the last block', () => {
    assert.equal(live('a **b\n\nc'), '<p>a **b</p><p>c</p>');
    assert.equal(live('a **b\nc'), '<p>a <strong>b\nc</strong></p>');
    assert.equal(live('- a **b\n- c *d'), '<ul><li><p>a **b</p></li><li><p>c <em>d</em></p></li></ul>');
    assert.equal(live('> a `b'), '<blockquote><p>a <code>b</code></p></blockquote>');
    assert.equal(live('## A **b'), '<h2 data-level="2">A <strong>b</strong></h2>');
  });
});

describe('streaming: properties over every prefix', () => {
  const citations = [{ title: 'Refund policy' }, { title: 'Order 4821' }];

  test('the clean document never shows a syntax character at any prefix length', () => {
    const finalText = visibleText(md(CLEAN, { citations, codeBlock: 'element' }));
    assert.ok(!/[*`\[\]|#~>]/.test(finalText), 'the sample must render clean when complete: ' + finalText);
    for (let i = 0; i <= CLEAN.length; i++) {
      const out = live(CLEAN.slice(0, i), { citations, codeBlock: 'element' });
      const text = visibleText(out);
      const bad = /[*`\[\]|#~>]/.exec(text);
      assert.ok(!bad, `prefix ${i} shows ${JSON.stringify(bad && bad[0])}: …${JSON.stringify(CLEAN.slice(Math.max(0, i - 24), i))} -> ${JSON.stringify(text.slice(-60))}`);
    }
  });

  test('visible text only grows: nothing shown is taken back', () => {
    // Text may be withheld, but once a character is on screen the next frame still starts with it
    // (apart from trailing white space and the address of a link being typed).
    let prev = '';
    for (let i = 0; i <= CLEAN.length; i++) {
      const text = visibleText(live(CLEAN.slice(0, i), { citations, codeBlock: 'element' })).replace(/\s+/g, ' ').trimEnd();
      assert.ok(text.startsWith(prev) || prev.startsWith(text), `prefix ${i}: ${JSON.stringify(prev.slice(-50))} -> ${JSON.stringify(text.slice(-50))}`);
      if (text.length > prev.length) prev = text;
    }
  });

  for (const [name, doc] of [['clean', CLEAN], ['hostile', NASTY]]) {
    test(`${name} document: every prefix renders, balanced and without script, streaming or not`, () => {
      for (let i = 0; i <= doc.length; i++) {
        const prefix = doc.slice(0, i);
        for (const streaming of [true, false]) {
          for (const codeBlock of ['pre', 'element']) {
            let out;
            assert.doesNotThrow(() => { out = md(prefix, { streaming, codeBlock, citations }); }, `prefix ${i}`);
            try { checkHtml(out); } catch (e) { e.message = `prefix ${i} (streaming=${streaming}, ${codeBlock}): ${e.message}`; throw e; }
            assert.ok(!/<script/i.test(out), `prefix ${i}: raw <script`);
          }
        }
      }
    });

    test(`${name} document: every block renders to exactly one root element`, () => {
      for (let i = 0; i <= doc.length; i += 3) {
        for (const b of parseMarkdown(doc.slice(0, i), { streaming: true })) {
          const out = renderBlock(b, { codeBlock: 'element' });
          checkHtml(out);
          const first = /^<([\w-]+)/.exec(out)[1];
          assert.ok(out.endsWith(first === 'hr' ? '<hr>' : `</${first}>`), out.slice(0, 80));
        }
      }
    });

    test(`${name} document: finished blocks never change again (incremental parse equals a full parse)`, () => {
      const inc = createIncremental();
      let prevBlocks = [];
      let prevStable = 0;
      for (let i = 0; i <= doc.length; i++) {
        const prefix = doc.slice(0, i);
        const { blocks, stable, restarted } = inc.update(prefix, { streaming: true });
        assert.equal(restarted, false);
        assert.deepEqual(blocks, parseMarkdown(prefix, { streaming: true }), `prefix ${i}`);
        for (let k = 0; k < prevStable; k++) assert.equal(blocks[k], prevBlocks[k], `prefix ${i}: stable block ${k} was replaced`);
        prevBlocks = blocks;
        prevStable = stable;
      }
      const end = inc.update(doc, { streaming: false });
      assert.deepEqual(end.blocks, parseMarkdown(doc));
    });
  }

  test('a table never appears first as a paragraph of pipes', () => {
    const doc = 'Totals:\n\n| Order | Amount |\n|:--|--:|\n| 4821 | 84,00 € |\n| 4822 | 12,50 € |\n\nDone.';
    let rows = 0;
    for (let i = 0; i <= doc.length; i++) {
      const b = parseMarkdown(doc.slice(0, i), { streaming: true });
      const text = visibleText(renderBlocks(b));
      assert.ok(!text.includes('|'), `prefix ${i}: ${text}`);
      const t = b.find((x) => x.type === 'table');
      if (t) { assert.ok(t.rows.length >= rows, 'rows only grow'); rows = t.rows.length; }
    }
    assert.equal(rows, 2);
  });

  test('the incremental parser restarts when the text is replaced', () => {
    const inc = createIncremental();
    inc.update('a\n\nb\n\nc', { streaming: true });
    const r = inc.update('x\n\ny', { streaming: true });
    assert.equal(r.restarted, true);
    assert.deepEqual(r.blocks, parseMarkdown('x\n\ny', { streaming: true }));
    assert.equal(inc.update('x\n\ny\n\nz', { streaming: true }).restarted, false);
  });

  test('random cuts of random soup never throw and stay balanced', () => {
    const bits = ['**', '*', '_', '`', '```', '~~', '[', ']', '(', ')', '<', '>', '|', '-', '#', '\n', '\n\n', ' ', 'a', 'https://x.co', '1.', '[^1]', '\\', '&lt;', '- [x] ', '> ', '<script>', '"', "'"];
    let seed = 42;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let n = 0; n < 400; n++) {
      let s = '';
      const len = 1 + Math.floor(rnd() * 40);
      for (let k = 0; k < len; k++) s += bits[Math.floor(rnd() * bits.length)];
      for (const streaming of [true, false]) {
        const out = md(s, { streaming, codeBlock: 'element', citations: [{}] });
        try { checkHtml(out); } catch (e) { e.message = `${JSON.stringify(s)}: ${e.message}`; throw e; }
        assert.ok(!/<script/i.test(out), JSON.stringify(s));
      }
    }
  });
});

/* ---------- tokenizer ---------- */

describe('highlight', () => {
  const kinds = (code, lang) => tokenize(code, lang).filter((t) => t.type).map((t) => `${t.type}:${t.text}`);
  const SAMPLES = {
    js: 'const total = orders.filter((o) => o.paid).length; // count\n/* block\n comment */ let s = `tpl ${x}\nline` + \'a\\\'b\' + 0x1f + 3.5e2;\nreturn null;',
    json: '{\n  "order": 4821,\n  "paid": true,\n  "note": "a \\"quoted\\" word",\n  "items": [1.5, -2, null]\n}',
    bash: '#!/bin/sh\nif [ -z "$ORDER" ]; then echo "none ${X:-1}"; fi # tail\ncurl -s https://x.co/#frag | jq .',
    python: 'def refund(order, amount=84.0):\n    """Doc\n    string"""\n    # comment\n    return None if not order else f\'{amount}\'',
    sql: "SELECT id, amount FROM orders WHERE status = 'late' -- note\n  AND amount > 100 /* block */ ORDER BY created_at DESC;",
    html: '<!-- c --><a href="https://x.co" class=\'k\' hidden>text &amp; more</a><br/>',
  };

  test('token texts always concatenate back to the source, at every prefix', () => {
    for (const [lang, code] of Object.entries(SAMPLES)) {
      for (let i = 0; i <= code.length; i++) {
        const prefix = code.slice(0, i);
        assert.equal(tokenize(prefix, lang).map((t) => t.text).join(''), prefix, `${lang} prefix ${i}`);
        assert.equal(highlightLines(prefix, lang).map((l) => l.map((t) => t.text).join('')).join('\n'), prefix, `${lang} lines ${i}`);
      }
    }
  });

  test('adjacent tokens never share a type', () => {
    for (const [lang, code] of Object.entries(SAMPLES)) {
      const t = tokenize(code, lang);
      for (let i = 1; i < t.length; i++) assert.notEqual(t[i].type, t[i - 1].type, `${lang}: ${t[i].text}`);
    }
  });

  test('javascript', () => {
    const k = kinds(SAMPLES.js, 'js');
    for (const want of ['kw:const', 'com:// count', 'com:/* block\n comment */', 'kw:let', 'str:`tpl ${x}\nline`', "str:'a\\'b'", 'num:0x1f', 'num:3.5e2', 'kw:return', 'kw:null']) assert.ok(k.includes(want), want);
    assert.ok(!k.some((x) => x.endsWith(':orders') || x.endsWith(':length')));
    assert.deepEqual(kinds('letter = 1', 'js'), ['num:1']);
    assert.deepEqual(kinds('a1 = b2', 'js'), []);
  });

  test('json: keys are not strings', () => {
    const k = kinds(SAMPLES.json, 'json');
    for (const want of ['key:"order"', 'num:4821', 'kw:true', 'str:"a \\"quoted\\" word"', 'key:"items"', 'num:1.5', 'kw:null']) assert.ok(k.includes(want), want);
  });

  test('bash: comments need a gap, variables are marked', () => {
    const k = kinds(SAMPLES.bash, 'sh');
    for (const want of ['com:#!/bin/sh', 'kw:if', 'kw:then', 'kw:echo', 'kw:fi', 'com:# tail']) assert.ok(k.includes(want), want);
    assert.ok(!k.some((x) => x.startsWith('com:#frag')));
    assert.deepEqual(kinds('echo $HOME ${USER} $1', 'bash'), ['kw:echo', 'var:$HOME', 'var:${USER}', 'var:$1']);
  });

  test('python: triple-quoted strings span lines', () => {
    const k = kinds(SAMPLES.python, 'py');
    for (const want of ['kw:def', 'num:84.0', 'str:"""Doc\n    string"""', 'com:# comment', 'kw:return', 'kw:None', 'kw:if', 'kw:not', 'kw:else']) assert.ok(k.includes(want), want);
  });

  test('sql: keywords in any case', () => {
    const k = kinds(SAMPLES.sql, 'SQL');
    for (const want of ['kw:SELECT', 'kw:FROM', 'kw:WHERE', "str:'late'", 'com:-- note', 'kw:AND', 'num:100', 'com:/* block */', 'kw:ORDER', 'kw:BY', 'kw:DESC']) assert.ok(k.includes(want), want);
    assert.ok(kinds('select 1', 'sql').includes('kw:select'));
  });

  test('html: tags, attributes, strings, comments', () => {
    const k = kinds(SAMPLES.html, 'html');
    for (const want of ['com:<!-- c -->', 'tag:<a', 'attr:href', 'str:"https://x.co"', 'attr:class', "str:'k'", 'attr:hidden', 'tag:>', 'tag:</a><br']) assert.ok(k.includes(want), want);
  });

  test('unterminated strings and comments run to the end without throwing', () => {
    assert.deepEqual(kinds('x = "abc', 'js'), ['str:"abc']);
    assert.deepEqual(kinds('x = "abc\ny', 'js'), ['str:"abc']);
    assert.deepEqual(kinds('/* open', 'js'), ['com:/* open']);
    assert.deepEqual(kinds('"""open\nmore', 'python'), ['str:"""open\nmore']);
    assert.deepEqual(kinds('<!-- open', 'html'), ['com:<!-- open']);
    assert.deepEqual(kinds('<a href="x', 'html'), ['tag:<a', 'attr:href', 'str:"x']);
  });

  test('unknown languages and empty input', () => {
    assert.deepEqual(tokenize('a < b', 'brainfuck'), [{ type: '', text: 'a < b' }]);
    assert.deepEqual(tokenize('', 'js'), []);
    assert.deepEqual(highlightLines('', 'js'), [[]]);
    assert.equal(highlightLines('a\n\nb', '').length, 3);
  });

  test('language names', () => {
    assert.equal(resolveLang('TypeScript'), 'js');
    assert.equal(resolveLang(' zsh '), 'bash');
    assert.equal(resolveLang('constructor'), '');
    assert.equal(resolveLang('yaml'), '');
    assert.equal(langLabel('ts'), 'TypeScript');
    assert.equal(langLabel('py'), 'Python');
    assert.equal(langLabel('yaml'), 'yaml');
    assert.equal(langLabel(''), 'Text');
  });
});

/* ---------- scroll logic ---------- */

describe('scroll-logic', () => {
  const m = (scrollTop, scrollHeight, clientHeight = 400) => ({ scrollTop, scrollHeight, clientHeight });
  const run = (state, ...events) => {
    const all = [];
    for (const ev of events) {
      const r = S.reduce(state, ev);
      state = r.state;
      all.push(...r.effects);
    }
    return { state, effects: all };
  };
  const scrolls = (effects) => effects.filter((e) => e.type === 'scroll');

  test('helpers', () => {
    assert.equal(S.atBottom(m(600, 1000)), true);
    assert.equal(S.atBottom(m(580, 1000)), true);
    assert.equal(S.atBottom(m(500, 1000)), false);
    assert.equal(S.atBottom(m(0, 300)), true);
    assert.equal(S.hasBelow(m(0, 1000)), true);
    assert.equal(S.hasBelow(m(0, 1000), 600), false);
    assert.equal(S.turnSpacer({ clientHeight: 400, contentHeight: 1000, turnTop: 950 }), 400 - S.GLIMPSE - 50);
    assert.equal(S.turnSpacer({ clientHeight: 400, contentHeight: 2000, turnTop: 950 }), 0);
    assert.equal(S.turnScrollTop(950), 950 - S.GLIMPSE);
    assert.equal(S.turnScrollTop(10), 0);
    assert.equal(S.anchorDelta(100, 100.3), 0);
    assert.equal(S.anchorDelta(100, 140), 40);
    assert.equal(S.pickAnchor([{ bottom: -50 }, { bottom: 0 }, { bottom: 30 }, { bottom: 400 }], 0), 2);
    assert.equal(S.pickAnchor([], 0), -1);
    assert.equal(S.jumpLabel(0), 'Jump to latest');
    assert.equal(S.jumpLabel(1), 'Jump to latest, 1 new message');
    assert.equal(S.jumpLabel(3), 'Jump to latest, 3 new messages');
    assert.equal(S.jumpLabel(250), 'Jump to latest, 99+ new messages');
  });

  test('follows the bottom as content grows', () => {
    let { state, effects } = run(S.initialState(), { type: 'resize', metrics: m(0, 300) });
    assert.equal(state.following, true);
    assert.deepEqual(effects, []);
    ({ state, effects } = run(state, { type: 'resize', metrics: m(0, 900) }));
    assert.deepEqual(scrolls(effects), [{ type: 'scroll', top: 500, smooth: false }]);
    ({ state, effects } = run(state, { type: 'scroll', metrics: m(500, 900), programmatic: true }, { type: 'resize', metrics: m(500, 960) }));
    assert.deepEqual(scrolls(effects), [{ type: 'scroll', top: 560, smooth: false }]);
    assert.equal(state.following, true);
    assert.equal(state.below, false);
  });

  test('does not scroll when already at the bottom', () => {
    const { effects } = run(S.initialState(), { type: 'resize', metrics: m(500, 900) });
    assert.deepEqual(effects, []);
  });

  for (const [source, direction] of [['wheel', 'up'], ['touch', 'up'], ['key', 'up'], ['scrollbar', undefined], ['select', undefined], ['find', undefined]]) {
    test(`stops following on ${source}, and content growth then moves nothing`, () => {
      const start = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }).state;
      const { state, effects } = run(start, { type: 'intent', source, direction }, { type: 'resize', metrics: m(500, 1400) });
      assert.equal(state.following, false);
      assert.deepEqual(scrolls(effects), []);
      assert.equal(state.below, true);
    });
  }

  test('a downward wheel is not a reason to stop following', () => {
    const start = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }).state;
    assert.equal(run(start, { type: 'intent', source: 'wheel', direction: 'down' }).state.following, true);
  });

  test('with nothing to scroll, a wheel changes nothing, but selecting text still does', () => {
    const start = run(S.initialState(), { type: 'resize', metrics: m(0, 300) }).state;
    assert.equal(run(start, { type: 'intent', source: 'wheel', direction: 'up' }).state.following, true);
    assert.equal(run(start, { type: 'intent', source: 'select' }).state.following, false);
  });

  test('a user scroll upwards stops following even without an intent event', () => {
    const start = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }).state;
    const { state } = run(start, { type: 'scroll', metrics: m(495, 900) });
    assert.equal(state.following, false);
  });

  test('a small scroll up near the bottom does not re-engage on its own', () => {
    const start = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }).state;
    const { state } = run(start, { type: 'intent', source: 'wheel', direction: 'up' }, { type: 'scroll', metrics: m(490, 900) });
    assert.equal(state.following, false, 'still inside the at-bottom slack, but the reader moved up');
  });

  test('following resumes only when the reader scrolls back down to the bottom', () => {
    let state = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }, { type: 'intent', source: 'wheel', direction: 'up' }, { type: 'scroll', metrics: m(200, 900) }).state;
    state = run(state, { type: 'message', visible: false }, { type: 'message', visible: false }).state;
    assert.equal(state.unread, 2);
    state = run(state, { type: 'scroll', metrics: m(300, 1400) }).state;
    assert.equal(state.following, false, 'moving down but not at the bottom');
    assert.equal(state.unread, 2);
    state = run(state, { type: 'scroll', metrics: m(990, 1400) }).state;
    assert.equal(state.following, true);
    assert.equal(state.unread, 0);
    assert.equal(state.below, false);
  });

  test('programmatic scroll events never change following', () => {
    const away = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }, { type: 'intent', source: 'key', direction: 'up' }).state;
    assert.equal(run(away, { type: 'scroll', metrics: m(500, 900), programmatic: true }).state.following, false);
    const pinned = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }).state;
    assert.equal(run(pinned, { type: 'scroll', metrics: m(100, 900), programmatic: true }).state.following, true);
  });

  test('a clamp after content shrinks is not taken for the reader scrolling', () => {
    // Held away from the bottom; content above collapses and the browser clamps scrollTop to the new maximum.
    const away = run(S.initialState(), { type: 'resize', metrics: m(600, 1000) }, { type: 'intent', source: 'wheel', direction: 'up' }, { type: 'scroll', metrics: m(560, 1000) }).state;
    const { state } = run(away, { type: 'scroll', metrics: m(500, 900) });
    assert.equal(state.following, false);
    const pinned = run(S.initialState(), { type: 'resize', metrics: m(600, 1000) }).state;
    assert.equal(run(pinned, { type: 'scroll', metrics: m(500, 900) }).state.following, true);
  });

  test('unread counts only messages that arrive out of view while not following', () => {
    let state = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }, { type: 'message', visible: false }).state;
    assert.equal(state.unread, 0, 'following: nothing is unread');
    state = run(state, { type: 'intent', source: 'wheel', direction: 'up' }, { type: 'message', visible: true }, { type: 'message', visible: false }).state;
    assert.equal(state.unread, 1);
  });

  test('jump follows again, clears the count and scrolls smoothly', () => {
    const away = run(S.initialState(), { type: 'resize', metrics: m(500, 900) }, { type: 'intent', source: 'wheel', direction: 'up' }, { type: 'scroll', metrics: m(100, 900) }, { type: 'message', visible: false }).state;
    const { state, effects } = run(away, { type: 'jump', metrics: m(100, 1500) });
    assert.equal(state.following, true);
    assert.equal(state.unread, 0);
    assert.equal(state.below, false);
    assert.deepEqual(effects, [{ type: 'scroll', top: 1100, smooth: true }]);
  });

  test('a new turn is placed near the top with space reserved below, and the view holds', () => {
    // 1000px of history in a 400px view; the user message starts at 1000 and is 60px tall.
    const start = run(S.initialState(), { type: 'resize', metrics: m(600, 1000) }).state;
    let { state, effects } = run(start, { type: 'turn', metrics: m(600, 1060), turnTop: 1000, contentHeight: 1060 });
    const spacer = 400 - S.GLIMPSE - 60;
    assert.deepEqual(effects, [{ type: 'spacer', height: spacer }, { type: 'scroll', top: 1000 - S.GLIMPSE, smooth: true }]);
    assert.equal(state.following, false);
    assert.equal(state.turn, true);
    assert.equal(state.below, false);
    // The turn can actually reach that position: the new scroll range ends exactly there.
    assert.equal(1060 + spacer - 400, 1000 - S.GLIMPSE);

    // The answer streams in: the spacer gives way, nothing scrolls.
    const top = 1000 - S.GLIMPSE;
    ({ state, effects } = run(state, { type: 'scroll', metrics: m(top, 1060 + spacer), programmatic: true }, { type: 'resize', metrics: m(top, 1060 + spacer), turnTop: 1000, contentHeight: 1260 }));
    assert.deepEqual(effects, [{ type: 'spacer', height: spacer - 200 }]);
    assert.equal(state.below, false);

    // It outgrows the view: still no scroll, and "Jump to latest" becomes available.
    ({ state, effects } = run(state, { type: 'resize', metrics: m(top, 1900 + spacer - 200), turnTop: 1000, contentHeight: 1900 }));
    assert.deepEqual(effects, [{ type: 'spacer', height: 0 }]);
    assert.equal(state.following, false);
    assert.equal(state.below, true);
    assert.equal(state.unread, 0);

    // The reader scrolls to the end: following resumes.
    ({ state, effects } = run(state, { type: 'scroll', metrics: m(1500, 1900) }, { type: 'resize', metrics: m(1500, 2000), turnTop: 1000, contentHeight: 2000 }));
    assert.equal(state.following, true);
    assert.deepEqual(scrolls(effects), [{ type: 'scroll', top: 1600, smooth: false }]);
  });

  test('a turn in a short thread scrolls nowhere it cannot reach', () => {
    const { effects } = run(S.initialState(), { type: 'turn', metrics: m(0, 60), turnTop: 0, contentHeight: 60 });
    assert.deepEqual(scrolls(effects), [{ type: 'scroll', top: 0, smooth: true }]);
  });

  test('a second turn replaces the reserved space of the first', () => {
    let state = run(S.initialState(), { type: 'turn', metrics: m(0, 100), turnTop: 40, contentHeight: 100 }).state;
    const first = state.spacer;
    assert.ok(first > 0);
    const r = run(state, { type: 'turn', metrics: m(0, 300 + first), turnTop: 240, contentHeight: 300 });
    assert.equal(r.state.spacer, 400 - S.GLIMPSE - 60);
    assert.equal(r.effects[1].top, 240 - S.GLIMPSE);
  });

  test('status changes are announced once, never per token', () => {
    const fx = (prev, next) => S.reduce(S.initialState(), { type: 'status', prev, next }).effects;
    assert.deepEqual(fx(null, 'streaming'), [{ type: 'announce', message: 'Agent is responding' }]);
    assert.deepEqual(fx('streaming', 'streaming'), []);
    assert.deepEqual(fx('streaming', 'done'), [{ type: 'announce', message: 'Response complete' }]);
    assert.deepEqual(fx('streaming', 'stopped'), [{ type: 'announce', message: 'Response stopped' }]);
    assert.deepEqual(fx('streaming', 'failed'), [{ type: 'announce', message: 'Response failed' }]);
    assert.deepEqual(fx('done', 'done'), []);
    assert.deepEqual(fx(null, 'done'), []);
    assert.equal(S.reduce(S.initialState(), { type: 'status', prev: null, next: 'streaming' }).state.responding, true);
    assert.equal(S.reduce({ ...S.initialState(), responding: true }, { type: 'status', prev: 'streaming', next: 'done' }).state.responding, false);
  });

  test('keys that mean "leave the view alone"', () => {
    for (const key of ['PageUp', 'ArrowUp', 'Home']) assert.equal(S.isLeaveKey({ key }), true, key);
    for (const key of ['PageDown', 'ArrowDown', 'End', 'a', 'Enter', ' ']) assert.equal(S.isLeaveKey({ key }), false, key);
    assert.equal(S.isLeaveKey({ key: ' ', shiftKey: true }), true);
    assert.equal(S.isLeaveKey({ key: 'f', metaKey: true }), true);
    assert.equal(S.isLeaveKey({ key: 'F', ctrlKey: true }), true);
    assert.equal(S.isLeaveKey({ key: 'f' }), false);
  });

  test('reduce never mutates the state it is given', () => {
    const s = Object.freeze(S.initialState());
    for (const ev of [
      { type: 'intent', source: 'wheel', direction: 'up' }, { type: 'scroll', metrics: m(0, 900) }, { type: 'resize', metrics: m(0, 900) },
      { type: 'message', visible: false }, { type: 'turn', metrics: m(0, 900), turnTop: 800, contentHeight: 900 }, { type: 'jump', metrics: m(0, 900) },
      { type: 'status', prev: null, next: 'streaming' }, { type: 'unknown' },
    ]) assert.doesNotThrow(() => S.reduce(s, ev), ev.type);
  });
});

/* ---------- prompt logic ---------- */

describe('prompt-logic', () => {
  const commands = [
    { trigger: '/', value: 'refund', label: 'Refund an order' },
    { trigger: '/', value: 'reship', label: 'Send a replacement' },
    { trigger: '/', value: 'summary', label: 'Summarise this ticket' },
    { trigger: '@', value: 'camille', label: 'Camille Durand' },
    { trigger: '@', value: 'order-4821', label: 'Order 4821' },
  ];

  test('findTrigger', () => {
    assert.deepEqual(P.findTrigger('/re', 3), { trigger: '/', query: 're', start: 0, end: 3 });
    assert.deepEqual(P.findTrigger('/', 1), { trigger: '/', query: '', start: 0, end: 1 });
    assert.deepEqual(P.findTrigger('hi\n/sum', 7), { trigger: '/', query: 'sum', start: 3, end: 7 });
    assert.equal(P.findTrigger('see a/b', 7), null);
    assert.equal(P.findTrigger('3 /4', 4), null, 'a slash mid-line is not a command');
    assert.deepEqual(P.findTrigger('ask @cam', 8), { trigger: '@', query: 'cam', start: 4, end: 8 });
    assert.equal(P.findTrigger('mail a@b.co', 11), null);
    assert.equal(P.findTrigger('/refund now', 11), null, 'the token ended at the space');
    assert.deepEqual(P.findTrigger('/refund now', 4), { trigger: '/', query: 'ref', start: 0, end: 4 });
    assert.equal(P.findTrigger('', 0), null);
  });

  test('filterCommands: by trigger, prefix first, then anywhere', () => {
    assert.deepEqual(P.filterCommands(commands, '/', '').map((c) => c.value), ['refund', 'reship', 'summary']);
    assert.deepEqual(P.filterCommands(commands, '/', 're').map((c) => c.value), ['refund', 'reship']);
    assert.deepEqual(P.filterCommands(commands, '/', 'ticket').map((c) => c.value), ['summary']);
    assert.deepEqual(P.filterCommands(commands, '@', 'dur').map((c) => c.value), ['camille']);
    assert.deepEqual(P.filterCommands(commands, '/', 'zzz'), []);
    assert.deepEqual(P.filterCommands(null, '/', ''), []);
    assert.equal(P.filterCommands(commands, '/', '', 2).length, 2);
  });

  test('applyCommand replaces the token and puts the caret after it', () => {
    const token = P.findTrigger('/re', 3);
    assert.deepEqual(P.applyCommand('/re', token, commands[0]), { text: '/refund ', caret: 8 });
    const t2 = P.findTrigger('ask @cam about it', 8);
    assert.deepEqual(P.applyCommand('ask @cam about it', t2, commands[3]), { text: 'ask @camille about it', caret: 13 });
  });

  test('moveActive wraps', () => {
    assert.equal(P.moveActive(0, 1, 3), 1);
    assert.equal(P.moveActive(2, 1, 3), 0);
    assert.equal(P.moveActive(0, -1, 3), 2);
    assert.equal(P.moveActive(0, 1, 0), -1);
  });

  test('formatBytes, fileKind, fileExt', () => {
    assert.equal(P.formatBytes(0), '0 B');
    assert.equal(P.formatBytes(840), '840 B');
    assert.equal(P.formatBytes(12 * 1024), '12 KB');
    assert.equal(P.formatBytes(2.4 * 1024 * 1024), '2.4 MB');
    assert.equal(P.formatBytes(48 * 1024 * 1024), '48 MB');
    assert.equal(P.fileKind('image/png'), 'image');
    assert.equal(P.fileKind('', 'photo.JPG'), 'image');
    assert.equal(P.fileKind('application/pdf'), 'pdf');
    assert.equal(P.fileKind('text/csv', 'orders.csv'), 'sheet');
    assert.equal(P.fileKind('text/plain'), 'text');
    assert.equal(P.fileKind('application/zip', 'a.zip'), 'file');
    assert.equal(P.fileExt('invoice-4821.pdf'), 'PDF');
    assert.equal(P.fileExt('README', 'text/plain'), 'PLAIN');
    assert.equal(P.fileExt('', ''), 'FILE');
  });

  test('validateFiles explains each rejection in plain words', () => {
    const f = (name, size, type) => ({ name, size, type });
    const r = P.validateFiles(
      [f('photo.png', 2e6, 'image/png'), f('dump.zip', 1e6, 'application/zip'), f('scan.pdf', 48 * 1024 * 1024, 'application/pdf'), f('ok.pdf', 1e5, 'application/pdf'), f('late.png', 10, 'image/png')],
      { accept: 'image/*,.pdf', maxSize: 10 * 1024 * 1024, maxFiles: 3, existing: 1 }
    );
    assert.deepEqual(r.ok.map((x) => x.name), ['photo.png', 'ok.pdf']);
    assert.deepEqual(r.rejected.map((x) => x.reason), [
      'dump.zip is not an accepted file type.',
      'scan.pdf is 48 MB. The limit is 10 MB.',
      'late.png was not added. The limit is 3 files.',
    ]);
    assert.equal(P.validateFiles([f('a.bin', 1, '')]).ok.length, 1, 'no rules: everything passes');
    assert.equal(P.validateFiles([f('a.PDF', 1, '')], { accept: '.pdf' }).ok.length, 1);
    assert.equal(P.validateFiles([f('a.txt', 1, 'text/plain')], { accept: 'text/plain' }).ok.length, 1);
  });

  test('lengthHint', () => {
    assert.deepEqual(P.lengthHint('', 100), { text: '', over: false });
    assert.deepEqual(P.lengthHint('Refund order 4821'), { text: 'About 5 tokens', over: false });
    assert.deepEqual(P.lengthHint('x'.repeat(85), 100), { text: '85 / 100', over: false });
    assert.deepEqual(P.lengthHint('x'.repeat(120), 100), { text: '20 characters over the limit of 100', over: true });
    assert.equal(P.estimateTokens('  '), 0);
  });
});

/* ---------- stream utilities ---------- */

describe('stream', () => {
  test('streamText yields the whole text in order, in pieces of the asked size', async () => {
    const text = 'Refund for order 4821: **84,00 €** 📦 sent.';
    const parts = [];
    for await (const d of streamText(text, { chunk: [1, 4], interval: 0 })) parts.push(d);
    assert.equal(parts.join(''), text);
    assert.ok(parts.length > 5);
    assert.ok(parts.every((p) => p.length >= 1 && p.length <= 5));
    for (const p of parts) {
      const last = p.charCodeAt(p.length - 1);
      assert.ok(!(last >= 0xd800 && last <= 0xdbff), 'a surrogate pair was cut');
    }
  });

  test('streamText with a fixed chunk and an empty text', async () => {
    const parts = [];
    for await (const d of streamText('abcdefg', { chunk: 3, interval: 0 })) parts.push(d);
    assert.deepEqual(parts, ['abc', 'def', 'g']);
    for await (const d of streamText('', { interval: 0 })) assert.fail('nothing to yield: ' + d);
  });

  test('streamText stops quietly when aborted', async () => {
    const ac = new AbortController();
    const parts = [];
    for await (const d of streamText('x'.repeat(200), { chunk: 1, interval: 1, signal: ac.signal })) {
      parts.push(d);
      if (parts.length === 5) ac.abort();
    }
    assert.equal(parts.length, 5);
    const none = [];
    for await (const d of streamText('abc', { signal: ac.signal })) none.push(d);
    assert.deepEqual(none, []);
  });

  test('streamText reads the interval each time when it is a function', async () => {
    let calls = 0;
    for await (const _ of streamText('abcdef', { chunk: 2, interval: () => { calls++; return 0; } })) { /* drain */ }
    assert.equal(calls, 2);
  });

  test('frameBatcher coalesces calls into one, and can flush or cancel', async () => {
    const batches = [];
    const push = frameBatcher((b) => batches.push(b));
    push('a'); push('b'); push('c');
    assert.equal(push.pending, 3);
    assert.deepEqual(batches, []);
    await new Promise((r) => setTimeout(r, 40));
    assert.deepEqual(batches, [['a', 'b', 'c']]);
    push('d');
    push.flush();
    assert.deepEqual(batches, [['a', 'b', 'c'], ['d']]);
    push('e');
    push.cancel();
    await new Promise((r) => setTimeout(r, 40));
    assert.equal(batches.length, 2);
    push.flush();
    assert.equal(batches.length, 2, 'flush with nothing pending does nothing');
  });
});

test('a link placed straight in a slot takes the kit link colour, not the browser blue', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['chat/message.js', 'chat/reasoning.js', 'agent/rationale.js', 'agent/receipt.js', 'genui/host-card.js']) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    const at = src.search(/::slotted\(a\) \{ color: var\(--vg-ink\);/);
    assert.ok(at > 0, f);
    // Same element, so a later or stronger ::slotted(*) colour would win over it.
    assert.doesNotMatch(src.slice(at + 12), /::slotted\(\*\) \{[^}]*[ ;]color:/, f);
  }
});

test('the prompt’s command list is as wide as its row at most, so it stays inside a phone', () => {
  const src = readFileSync(new URL('../chat/prompt-input.js', import.meta.url), 'utf8');
  assert.match(src, /\.row \{ position: relative;/);
  assert.match(src, /\.pop \{[^}]*width: min\(100%, 380px\)/);
});
