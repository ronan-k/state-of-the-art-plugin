// A small tokenizer for a light syntax tint. Not a grammar: keywords, strings, comments, numbers,
// plus keys (JSON), tags and attributes (HTML) and variables (bash). No DOM, no dependency.
//
//   tokenize(code, lang)       -> [{ type, text }]   type: '' | kw | str | com | num | key | tag | attr | var
//   highlightLines(code, lang) -> Token[][]          the same tokens split per line
//
// Invariant (tested): the token texts concatenate back to the input, for any input.

const words = (s) => new Set(s.split(' '));

const LANGS = {
  js: {
    line: ['//'], block: [['/*', '*/']], quotes: '"\'`', multiline: '`',
    kw: words('async await break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield enum implements interface type declare readonly namespace abstract as satisfies keyof true false null undefined'),
  },
  json: { line: ['//'], block: [['/*', '*/']], quotes: '"', keys: true, kw: words('true false null') },
  bash: {
    line: ['#'], hashNeedsGap: true, quotes: '"\'', multiline: '"\'', vars: true,
    kw: words('if then else elif fi for while until do done case esac in function select return exit export local readonly unset set source alias cd echo printf read test true false'),
  },
  python: {
    line: ['#'], quotes: '"\'', triple: true,
    kw: words('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case True False None self'),
  },
  sql: {
    line: ['--'], block: [['/*', '*/']], quotes: '\'"', ci: true,
    kw: words('select from where and or not in is null as on join left right inner outer full cross group by order having limit offset insert into values update set delete create table alter drop index view primary key foreign references unique default distinct union all case when then else end exists between like asc desc count sum avg min max with returning true false begin commit rollback'),
  },
  html: { markup: true },
};

const ALIASES = {
  javascript: 'js', jsx: 'js', ts: 'js', tsx: 'js', typescript: 'js', mjs: 'js', cjs: 'js',
  jsonc: 'json', json5: 'json',
  sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash',
  py: 'python', python3: 'python',
  postgres: 'sql', postgresql: 'sql', mysql: 'sql', sqlite: 'sql', soql: 'sql',
  xml: 'html', svg: 'html', htm: 'html', vue: 'html',
};

const LABELS = { js: 'JavaScript', json: 'JSON', bash: 'Shell', python: 'Python', sql: 'SQL', html: 'HTML' };

/** 'TypeScript' -> 'js'; unknown names -> ''. */
export function resolveLang(name) {
  const n = String(name || '').trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(LANGS, n)) return n;
  return Object.prototype.hasOwnProperty.call(ALIASES, n) ? ALIASES[n] : '';
}

/** A readable label for the header: 'ts' -> 'TypeScript', 'yaml' -> 'yaml', '' -> 'Text'. */
export function langLabel(name) {
  const n = String(name || '').trim().toLowerCase();
  if (!n) return 'Text';
  if (n === 'ts' || n === 'tsx' || n === 'typescript') return 'TypeScript';
  return LABELS[n] || LABELS[ALIASES[n]] || n;
}

const IDENT_START = /[A-Za-z_$]/;
const IDENT = /[\w$]/;

function tokenizeMarkup(code) {
  const out = [];
  const push = (type, text) => { if (text) out.push({ type, text }); };
  const n = code.length;
  let i = 0;
  while (i < n) {
    if (code.startsWith('<!--', i)) {
      const e = code.indexOf('-->', i + 4);
      const end = e < 0 ? n : e + 3;
      push('com', code.slice(i, end));
      i = end;
      continue;
    }
    const m = code[i] === '<' ? /^<\/?[A-Za-z!][\w:.-]*/.exec(code.slice(i, i + 80)) : null;
    if (!m) {
      let j = code.indexOf('<', i + 1);
      if (j < 0) j = n;
      push('', code.slice(i, j));
      i = j;
      continue;
    }
    push('tag', m[0]);
    i += m[0].length;
    while (i < n && code[i] !== '>') {
      const c = code[i];
      if (c === '"' || c === "'") {
        let e = code.indexOf(c, i + 1);
        e = e < 0 ? n : e + 1;
        push('str', code.slice(i, e));
        i = e;
      } else if (/[A-Za-z_:@]/.test(c)) {
        let j = i + 1;
        while (j < n && /[\w:.@-]/.test(code[j])) j++;
        push('attr', code.slice(i, j));
        i = j;
      } else {
        let j = i + 1;
        while (j < n && !/[>"'A-Za-z_:@]/.test(code[j])) j++;
        push('', code.slice(i, j));
        i = j;
      }
    }
    if (i < n) { push('tag', '>'); i++; }
  }
  return out;
}

/** Source -> tokens. An unknown language gives one plain token. */
export function tokenize(code, lang) {
  const src = String(code ?? '');
  const def = LANGS[resolveLang(lang)];
  if (!def || !src) return src ? [{ type: '', text: src }] : [];
  const raw = def.markup ? tokenizeMarkup(src) : scan(src, def);
  const out = [];
  for (const t of raw) {
    const prev = out[out.length - 1];
    if (prev && prev.type === t.type) prev.text += t.text;
    else out.push({ type: t.type, text: t.text });
  }
  return out;
}

function scan(src, def) {
  const out = [];
  const n = src.length;
  let plain = '';
  const push = (type, text) => {
    if (plain) { out.push({ type: '', text: plain }); plain = ''; }
    out.push({ type, text });
  };
  let i = 0;
  while (i < n) {
    const c = src[i];

    const blk = def.block && def.block.find((b) => src.startsWith(b[0], i));
    if (blk) {
      const e = src.indexOf(blk[1], i + blk[0].length);
      const end = e < 0 ? n : e + blk[1].length;
      push('com', src.slice(i, end));
      i = end;
      continue;
    }
    const ln = def.line && def.line.find((l) => src.startsWith(l, i));
    if (ln && !(def.hashNeedsGap && i > 0 && !/\s/.test(src[i - 1]))) {
      let e = src.indexOf('\n', i);
      if (e < 0) e = n;
      push('com', src.slice(i, e));
      i = e;
      continue;
    }

    if (def.quotes && def.quotes.includes(c)) {
      const triple = def.triple && src.startsWith(c.repeat(3), i);
      const q = triple ? c.repeat(3) : c;
      const multi = triple || (def.multiline && def.multiline.includes(c));
      let j = i + q.length;
      while (j < n) {
        if (src[j] === '\\') { j += 2; continue; }
        if (!multi && src[j] === '\n') break;
        if (src.startsWith(q, j)) { j += q.length; break; }
        j++;
      }
      j = Math.min(j, n);
      const text = src.slice(i, j);
      let type = 'str';
      if (def.keys && /^\s*:/.test(src.slice(j, j + 16))) type = 'key';
      push(type, text);
      i = j;
      continue;
    }

    if (def.vars && c === '$' && i + 1 < n) {
      const m = /^\$(\{[^}\n]*\}?|[A-Za-z_]\w*|[0-9@#?*!$-])/.exec(src.slice(i, i + 64));
      if (m) { push('var', m[0]); i += m[0].length; continue; }
    }

    if (/[0-9]/.test(c) && (i === 0 || !IDENT.test(src[i - 1]))) {
      const m = /^(0[xX][0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(src.slice(i, i + 48));
      if (m && !IDENT_START.test(src[i + m[0].length] || '')) { push('num', m[0]); i += m[0].length; continue; }
    }

    if (IDENT_START.test(c)) {
      let j = i + 1;
      while (j < n && IDENT.test(src[j])) j++;
      const word = src.slice(i, j);
      if (def.kw.has(def.ci ? word.toLowerCase() : word)) push('kw', word);
      else plain += word;
      i = j;
      continue;
    }

    plain += c;
    i++;
  }
  if (plain) out.push({ type: '', text: plain });
  return out;
}

/** Tokens grouped per source line (a token that spans lines is split). Always at least one line. */
export function highlightLines(code, lang) {
  const lines = [[]];
  for (const t of tokenize(code, lang)) {
    const parts = t.text.split('\n');
    parts.forEach((part, idx) => {
      if (idx > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ type: t.type, text: part });
    });
  }
  return lines;
}
