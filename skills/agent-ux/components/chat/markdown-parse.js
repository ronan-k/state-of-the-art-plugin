// Streaming-tolerant Markdown: text -> block AST -> safe HTML string. No DOM, no dependency.
//
//   parseMarkdown(text, { streaming })  -> Block[]   (top-level blocks carry start/end source offsets)
//   renderBlocks(blocks, opts)          -> string    (everything escaped; only the tags written below)
//
// The streaming rule: half-arrived syntax is never shown. While `streaming` is true the parser
//   - drops a trailing partial line that is still only a marker ("-", "1.", "##", "``", "|…", "- [x")
//   - keeps a table header back until its separator row has fully arrived, and shows only whole rows
//   - renders an unclosed fence as a code block in progress
//   - closes an unclosed **bold**, *italic*, ~~strike~~, `code` or [link](… at the tail of the last block
// Not supported on purpose: raw HTML (shown as text), images (rendered as a link, nothing is fetched),
// setext headings, indented code blocks, reference links.

/* ---------- escaping and URL policy ---------- */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ESC[c]);

const cc = (...codes) => String.fromCharCode(...codes);
const UNSAFE_URL_CHARS = new RegExp('[' + cc(0) + '-' + cc(0x20) + cc(0x7f) + '-' + cc(0x9f) + cc(0x200b) + '-' + cc(0x200f) + cc(0x2028, 0x2029, 0xfeff) + ']', 'g');

/** http, https and mailto only. Anything else (javascript:, data:, relative paths) returns null. */
export function safeUrl(href) {
  // Control characters and spaces are stripped first: browsers ignore them inside a scheme ("java\tscript:").
  const s = String(href ?? '').replace(UNSAFE_URL_CHARS, '');
  if (/^https?:\/\/[^/]/i.test(s) || /^mailto:[^@\s]+@[^@\s]+/i.test(s)) return s;
  return null;
}

/* ---------- inline ---------- */

const ASCII_PUNCT = /[!-/:-@[-`{-~]/;
const isWs = (c) => c === undefined || c === '' || /\s/.test(c);
const isPunct = (c) => c !== undefined && c !== '' && (ASCII_PUNCT.test(c) || /[\p{P}\p{S}]/u.test(c));
const isWord = (c) => c !== undefined && c !== '' && /[\p{L}\p{N}]/u.test(c);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: cc(0xa0), mdash: '—', ndash: '–', hellip: '…', copy: '©', euro: '€' };
const ENTITY = /^&(#\d{1,7}|#[xX][0-9a-fA-F]{1,6}|[a-z]{2,6});/;

function decodeEntity(body) {
  if (body[0] !== '#') return Object.prototype.hasOwnProperty.call(ENTITIES, body) ? ENTITIES[body] : null;
  const code = /[xX]/.test(body[1]) ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
  if (!code || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return cc(0xfffd);
  return String.fromCodePoint(code);
}

const codeText = (s) => {
  const t = s.replace(/\n/g, ' ');
  return t.length > 2 && t[0] === ' ' && t[t.length - 1] === ' ' && t.trim() ? t.slice(1, -1) : t;
};

function finalize(items) {
  const out = [];
  for (const it of items) {
    const node = it.type === 'delim' ? { type: 'text', value: it.ch.repeat(Math.max(0, it.n)) } : it;
    if (node.type === 'text') {
      if (!node.value) continue;
      const prev = out[out.length - 1];
      if (prev && prev.type === 'text') { prev.value += node.value; continue; }
      out.push({ type: 'text', value: node.value });
    } else out.push(node);
  }
  return out;
}

function wrapNode(ch, n, children) {
  if (ch === '~') return { type: 'del', children };
  if (n >= 3) return { type: 'em', children: [{ type: 'strong', children }] };
  return { type: n === 2 ? 'strong' : 'em', children };
}

function resolveEmphasis(items, tail) {
  const openers = [];
  for (let i = 0; i < items.length; i++) {
    const d = items[i];
    if (d.type !== 'delim') continue;
    const tailRun = tail && d.eos;
    if (d.canClose) {
      while (d.n > 0) {
        let k = openers.length - 1;
        while (k >= 0 && items[openers[k]].ch !== d.ch) k--;
        if (k < 0) break;
        const oi = openers[k];
        const o = items[oi];
        // "**bold*" at the tail: the closer is still arriving, do not let one star pair with two.
        if (tailRun && o.n > d.n) break;
        const use = d.ch === '~' ? 2 : o.n >= 2 && d.n >= 2 ? 2 : 1;
        const inner = items.splice(oi + 1, i - oi - 1);
        items.splice(oi + 1, 0, wrapNode(d.ch, use, finalize(inner)));
        i = oi + 2;
        o.n -= use;
        d.n -= use;
        openers.length = o.n > 0 ? k + 1 : k;
      }
    }
    if (tailRun) {
      // A run that ends the stream is ambiguous (opener? half a closer?): keep it out of sight.
      if (d.n > 0) { items.splice(i, 1); i--; }
      continue;
    }
    if (d.n > 0 && d.canOpen) openers.push(i);
  }
  if (tail) {
    // Render what is still open as if it were closed, so the text does not restyle when the closer lands.
    for (let i = items.length - 1; i >= 0; i--) {
      const d = items[i];
      if (d.type !== 'delim' || d.n <= 0 || !d.canOpen || d.canClose) continue;
      const inner = finalize(items.splice(i + 1));
      if (!inner.length) { items.splice(i, 1); continue; }
      const n = Math.min(d.n, 3);
      items.push(wrapNode(d.ch, n, inner));
      d.n -= d.ch === '~' ? 2 : n;
    }
  }
  return finalize(items);
}

// src[i] === '['. Returns { node, end } (node may be null to hide a marker), or null for a literal bracket.
function linkAt(src, i, tail) {
  const n = src.length;
  let depth = 0;
  let k = i;
  for (; k < n; k++) {
    const ch = src[k];
    if (ch === '\\') { k++; continue; }
    if (ch === '[') depth++;
    else if (ch === ']' && --depth === 0) break;
  }
  const glued = isWord(src[i - 1]); // "arr[0" is not the start of a link
  if (k >= n) {
    if (!tail) return null;
    if (i + 1 >= n) return { node: null, end: n };
    if (glued || isWs(src[i + 1])) return null;
    return { node: { type: 'link', href: null, pending: true, children: parseInline(src.slice(i + 1), true) }, end: n };
  }
  const label = src.slice(i + 1, k);
  const pending = () => ({ node: { type: 'link', href: null, pending: true, children: parseInline(label, false) }, end: n });
  if (src[k + 1] !== '(') {
    return tail && k === n - 1 && !glued && label.trim() ? pending() : null;
  }
  let p = k + 2;
  while (src[p] === ' ') p++;
  let dest = '';
  let ok = true;
  if (src[p] === '<') {
    const e = src.indexOf('>', p);
    if (e < 0 || src.slice(p, e).includes('\n')) ok = false;
    else { dest = src.slice(p + 1, e); p = e + 1; }
  } else {
    let paren = 0;
    while (p < n) {
      const ch = src[p];
      if (ch === '\\' && p + 1 < n) { dest += src[p + 1]; p += 2; continue; }
      if (/\s/.test(ch)) break;
      if (ch === '(') paren++;
      else if (ch === ')') { if (paren === 0) break; paren--; }
      dest += ch;
      p++;
    }
  }
  let title = '';
  if (ok) {
    let q = p;
    while (q < n && /\s/.test(src[q])) q++;
    if (q > p && (src[q] === '"' || src[q] === "'")) {
      const e = src.indexOf(src[q], q + 1);
      if (e < 0) ok = false;
      else { title = src.slice(q + 1, e); q = e + 1; while (q < n && /\s/.test(src[q])) q++; }
    }
    if (ok && src[q] === ')') {
      return { node: { type: 'link', href: dest, title, children: parseInline(label, false) }, end: q + 1 };
    }
  }
  // "[label](https://exam" still arriving: show the label, not the syntax.
  if (tail && src.indexOf(')', k + 2) < 0) return pending();
  return null;
}

/** Inline source -> inline nodes. `tail` marks the last run of a stream, where open syntax is closed. */
export function parseInline(src, tail = false) {
  const items = [];
  const n = src.length;
  let buf = '';
  const flush = () => { if (buf) { items.push({ type: 'text', value: buf }); buf = ''; } };
  let i = 0;
  while (i < n) {
    const c = src[i];

    if (c === '\\') {
      const d = src[i + 1];
      if (d === undefined) { if (!tail) buf += c; i++; continue; }
      if (d === '\n') { buf = buf.replace(/ +$/, ''); flush(); items.push({ type: 'br' }); i += 2; while (src[i] === ' ') i++; continue; }
      if (ASCII_PUNCT.test(d)) { buf += d; i += 2; continue; }
      buf += c; i++; continue;
    }

    if (c === '\n') {
      const hard = /  $/.test(buf);
      buf = buf.replace(/ +$/, '');
      if (hard) { flush(); items.push({ type: 'br' }); } else buf += '\n';
      i++;
      while (src[i] === ' ') i++;
      continue;
    }

    if (c === '`') {
      let j = i;
      while (src[j] === '`') j++;
      const run = j - i;
      let close = -1;
      for (let k = j; k < n;) {
        if (src[k] !== '`') { k++; continue; }
        let e = k;
        while (src[e] === '`') e++;
        if (e - k === run) { close = k; break; }
        k = e;
      }
      if (close >= 0) { flush(); items.push({ type: 'code', value: codeText(src.slice(j, close)) }); i = close + run; continue; }
      if (tail) {
        const body = src.slice(j).replace(/`+$/, '');
        if (body.trim()) { flush(); items.push({ type: 'code', value: codeText(body) }); }
        i = n;
        continue;
      }
      buf += src.slice(i, j); i = j; continue;
    }

    if (c === '[' || (c === '!' && src[i + 1] === '[')) {
      const at = c === '!' ? i + 1 : i;
      const rest = src.slice(at);
      const cm = /^\[\^([^\]\s]{1,24})\]/.exec(rest);
      if (cm && c === '[') { flush(); items.push({ type: 'cite', label: cm[1] }); i = at + cm[0].length; continue; }
      if (tail && c === '[' && /^\[\^[^\]\s]{0,24}$/.test(rest)) { i = n; continue; }
      const link = linkAt(src, at, tail);
      if (link) { flush(); if (link.node) items.push(link.node); i = link.end; continue; }
      buf += c; i++; continue;
    }

    if (c === '<') {
      const rest = src.slice(i);
      let m = /^<(https?:\/\/[^\s<>]+|mailto:[^\s<>]+)>/i.exec(rest);
      if (m) { flush(); items.push({ type: 'link', href: m[1], children: [{ type: 'text', value: m[1].replace(/^mailto:/i, '') }] }); i += m[0].length; continue; }
      m = /^<([^\s@<>]+@[^\s@<>]+\.[^\s@<>]+)>/.exec(rest);
      if (m) { flush(); items.push({ type: 'link', href: 'mailto:' + m[1], children: [{ type: 'text', value: m[1] }] }); i += m[0].length; continue; }
      if (tail && (m = /^<(https?:\/\/[^\s<>]+)$/i.exec(rest))) {
        flush(); items.push({ type: 'link', href: null, pending: true, children: [{ type: 'text', value: m[1] }] }); i = n; continue;
      }
      buf += c; i++; continue;
    }

    if ((c === 'h' || c === 'H') && !isWord(src[i - 1])) {
      const m = /^https?:\/\/[^\s<>`]+/i.exec(src.slice(i));
      if (m) {
        let url = m[0].replace(/[.,;:!?'"*_~]+$/, '');
        while (url.endsWith(')') && (url.match(/\(/g) || []).length < (url.match(/\)/g) || []).length) url = url.slice(0, -1);
        if (/^https?:\/\/[^/]/i.test(url)) {
          flush(); items.push({ type: 'link', href: url, children: [{ type: 'text', value: url }] }); i += url.length; continue;
        }
      }
    }

    if (c === '*' || c === '_' || c === '~') {
      let j = i;
      while (src[j] === c) j++;
      const run = j - i;
      if (c === '~' && run !== 2) {
        if (!(tail && j === n && run === 1)) buf += src.slice(i, j);
        i = j;
        continue;
      }
      const prev = src[i - 1];
      const next = src[j];
      const left = !isWs(next) && (!isPunct(next) || isWs(prev) || isPunct(prev));
      const right = !isWs(prev) && (!isPunct(prev) || isWs(next) || isPunct(next));
      flush();
      items.push({
        type: 'delim', ch: c, n: run, eos: j === n,
        canOpen: c === '_' ? left && (!right || isPunct(prev)) : left,
        canClose: c === '_' ? right && (!left || isPunct(next)) : right,
      });
      i = j;
      continue;
    }

    if (c === '&') {
      const m = ENTITY.exec(src.slice(i));
      const ch = m && decodeEntity(m[1]);
      if (ch) { buf += ch; i += m[0].length; continue; }
    }

    buf += c;
    i++;
  }
  flush();
  return resolveEmphasis(items, tail);
}

/* ---------- blocks ---------- */

const RE = {
  fence: /^( {0,3})(`{3,}|~{3,})(.*)$/,
  fenceClose: /^ {0,3}(`{3,}|~{3,})[ \t]*$/,
  heading: /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/,
  hr: /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,
  quote: /^ {0,3}>/,
  item: /^( *)([-+*]|\d{1,9}[.)])(?:( +)(.*))?$/,
  sep: /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/,
};

const isBlank = (l) => l.trim() === '';
const indentOf = (l) => l.length - l.trimStart().length;
const stripIndent = (l, n) => {
  let k = 0;
  while (k < n && l[k] === ' ') k++;
  return l.slice(k);
};
const fenceOpen = (l) => {
  const m = RE.fence.exec(l);
  return m && !(m[2][0] === '`' && m[3].includes('`')) ? m : null;
};

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') { cur += '|'; i++; }
    else if (s[i] === '|') { cells.push(cur.trim()); cur = ''; }
    else cur += s[i];
  }
  cells.push(cur.trim());
  return cells;
}

const alignOf = (c) => (/^:-+:$/.test(c) ? 'center' : /^-+:$/.test(c) ? 'right' : /^:-+$/.test(c) ? 'left' : null);

function tableAt(lines, i) {
  if (i + 1 >= lines.length || !lines[i].includes('|')) return null;
  const sep = lines[i + 1];
  if (!RE.sep.test(sep)) return null;
  const head = splitRow(lines[i]);
  const align = splitRow(sep).map(alignOf);
  if (head.length !== align.length || (!sep.includes('|') && head.length > 1)) return null;
  return { head, align };
}

const startsOther = (l) => !!fenceOpen(l) || RE.heading.test(l) || RE.hr.test(l) || RE.quote.test(l);

function parseBlocks(lines, ctx) {
  const out = [];
  const N = lines.length;
  // A row that may still become a table header: wait for the line after it.
  const pendingHeader = (i) => ctx.streaming && ctx.tail && i === N - 1 && lines[i].trimStart().startsWith('|');
  const interrupts = (j) => {
    const l = lines[j];
    if (startsOther(l) || pendingHeader(j) || tableAt(lines, j)) return true;
    const m = RE.item.exec(l);
    return !!m && m[1].length <= 3 && !!m[4] && m[4].trim() !== '' && (!/\d/.test(m[2]) || parseInt(m[2], 10) === 1);
  };

  let i = 0;
  while (i < N) {
    const line = lines[i];
    if (isBlank(line)) { i++; continue; }
    let m;

    if ((m = fenceOpen(line))) {
      const indent = m[1].length;
      const ch = m[2][0];
      const len = m[2].length;
      const body = [];
      let j = i + 1;
      let closed = false;
      for (; j < N; j++) {
        const cm = RE.fenceClose.exec(lines[j]);
        if (cm && cm[1][0] === ch && cm[1].length >= len) { closed = true; break; }
        body.push(stripIndent(lines[j], indent));
      }
      const unclosed = !closed && ctx.streaming && ctx.tail;
      const block = { type: 'code', lang: m[3].trim().split(/\s+/)[0] || '', text: body.join('\n'), l0: i, l1: closed ? j + 1 : N };
      if (unclosed) block.unclosed = true;
      out.push(block);
      i = block.l1;
      continue;
    }

    if ((m = RE.heading.exec(line))) {
      const text = (m[2] || '').replace(/[ \t]+#+[ \t]*$/, '').replace(/^#+[ \t]*$/, '').trim();
      if (text) {
        out.push({ type: 'heading', level: m[1].length, children: parseInline(text, ctx.streaming && ctx.tail && ctx.partial && i === N - 1), l0: i, l1: i + 1 });
      }
      i++;
      continue;
    }

    if (RE.hr.test(line)) { out.push({ type: 'hr', l0: i, l1: i + 1 }); i++; continue; }

    if (RE.quote.test(line)) {
      const inner = [];
      let j = i;
      while (j < N && RE.quote.test(lines[j])) { inner.push(lines[j].replace(/^ {0,3}> ?/, '')); j++; }
      out.push({ type: 'blockquote', children: parseBlocks(inner, { ...ctx, tail: ctx.tail && j === N }), l0: i, l1: j });
      i = j;
      continue;
    }

    if ((m = RE.item.exec(line)) && m[1].length <= 3) {
      const ordered = /\d/.test(m[2]);
      const list = { type: 'list', ordered, first: ordered ? parseInt(m[2], 10) : 1, items: [], l0: i, l1: i };
      let j = i;
      let gap = false;
      while (j < N) {
        const im = RE.item.exec(lines[j]);
        if (!im || /\d/.test(im[2]) !== ordered || RE.hr.test(lines[j])) break;
        const mi = im[1].length;
        const spaces = im[3] ? im[3].length : 1;
        const contentIndent = mi + im[2].length + (spaces > 4 || !im[4] ? 1 : spaces);
        const childMin = Math.min(contentIndent, mi + 2);
        const body = [im[4] || ''];
        let k = j + 1;
        let nextGap = false;
        while (k < N) {
          const l = lines[k];
          if (isBlank(l)) {
            let p = k;
            while (p < N && isBlank(lines[p])) p++;
            if (p < N && indentOf(lines[p]) >= childMin) { for (; k < p; k++) body.push(''); continue; }
            nextGap = true;
            break;
          }
          if (indentOf(l) >= childMin) { body.push(stripIndent(l, contentIndent)); k++; continue; }
          if (RE.item.test(l) || startsOther(l)) break;
          if (isBlank(body[body.length - 1])) break;
          body.push(l.trimStart()); // lazy continuation of the item's paragraph
          k++;
        }
        const item = { children: null };
        const tm = /^\[([ xX])\](?: +|$)/.exec(body[0]);
        if (tm) { item.task = tm[1] !== ' '; body[0] = body[0].slice(tm[0].length); }
        item.children = parseBlocks(body, { ...ctx, tail: ctx.tail && k === N });
        if (gap || body.some((l, x) => x > 0 && x < body.length - 1 && isBlank(l))) item.spaced = true;
        list.items.push(item);
        list.l1 = k;
        j = k;
        gap = false;
        if (nextGap) {
          while (j < N && isBlank(lines[j])) j++;
          gap = true;
        }
      }
      out.push(list);
      i = list.l1;
      continue;
    }

    if (pendingHeader(i)) { i++; continue; }

    const t = tableAt(lines, i);
    if (t) {
      const rows = [];
      let j = i + 2;
      while (j < N && !isBlank(lines[j]) && lines[j].includes('|') && !startsOther(lines[j])) {
        const cells = splitRow(lines[j]).slice(0, t.head.length);
        while (cells.length < t.head.length) cells.push('');
        rows.push(cells.map((c) => parseInline(c, false)));
        j++;
      }
      out.push({ type: 'table', align: t.align, head: t.head.map((c) => parseInline(c, false)), rows, l0: i, l1: j });
      i = j;
      continue;
    }

    let j = i + 1;
    while (j < N && !isBlank(lines[j]) && !interrupts(j)) j++;
    const text = lines.slice(i, j).join('\n').trim();
    out.push({ type: 'paragraph', children: parseInline(text, ctx.streaming && ctx.tail && j === N), l0: i, l1: j });
    i = j;
  }
  return out;
}

// A trailing partial line that is still only a marker. Tested after quote and indent prefixes are removed.
const HOLD = new RegExp(
  '^(?:' +
    [
      '',
      '[-+*] *',
      '[-+*] +\\[(?:[ xX]\\]?)? ?',
      '\\d{1,9}[.)]? *',
      '#{1,6} *',
      '`{1,2}',
      '`{3,}[^`]*',
      '~{1,2}',
      '~{3,}.*',
      '([-*_])(?: *\\1)* *',
      '\\|.*',
      '[ :|-]+',
    ].join('|') +
    ')$'
);

function openFence(lines, end) {
  let open = null;
  for (let i = 0; i < end; i++) {
    const m = /^[ \t>]*(`{3,}|~{3,})(.*)$/.exec(lines[i]);
    if (!m) continue;
    if (!open) { if (m[1][0] === '~' || !m[2].includes('`')) open = { ch: m[1][0], len: m[1].length }; }
    else if (m[1][0] === open.ch && m[1].length >= open.len && m[2].trim() === '') open = null;
  }
  return open;
}

/**
 * Markdown source -> block AST.
 * Blocks: paragraph | heading{level} | code{lang,text,unclosed?} | blockquote{children} | hr
 *       | list{ordered,first,items:[{task?,spaced?,children}]} | table{align,head,rows}
 * Inline: text{value} | strong | em | del | code{value} | link{href,title?,pending?} | br | cite{label}
 * Every top-level block has `start` and `end` (offsets in `text`); while streaming the last one has `open: true`.
 */
export function parseMarkdown(text, { streaming = false } = {}) {
  const src = String(text ?? '');
  const lines = [];
  const starts = [];
  let pos = 0;
  for (const raw of src.split('\n')) {
    starts.push(pos);
    pos += raw.length + 1;
    let l = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
    if (l.includes('\t')) l = l.replace(/^[ \t]+/, (w) => w.replace(/\t/g, '    ')).replace(/^( *(?:[-+*]|\d{1,9}[.)]))\t/, '$1 ');
    lines.push(l);
  }
  // "a\n" is one complete line, not a line followed by an empty one.
  let partial = !src.endsWith('\n');
  if (!partial) { lines.pop(); starts.pop(); }
  starts.push(src.length);

  if (streaming && partial && lines.length) {
    const last = lines[lines.length - 1];
    const fence = openFence(lines, lines.length - 1);
    const t = last.trim();
    const held = fence
      ? t !== '' && t.split('').every((c) => c === fence.ch) // may be the closing fence
      : HOLD.test(last.replace(/^[ \t]*(?:>[ \t]*)*/, ''));
    if (held) { lines.pop(); partial = false; }
  }
  if (streaming) {
    // An unfinished line at the end of an open fence is kept; an empty one is not shown yet.
    const fence = openFence(lines, lines.length);
    if (fence) while (lines.length && lines[lines.length - 1].trim() === '' && openFence(lines, lines.length - 1)) lines.pop();
  }

  const blocks = parseBlocks(lines, { streaming, tail: true, partial });
  for (const b of blocks) {
    b.start = starts[b.l0];
    b.end = starts[Math.min(b.l1, starts.length - 1)];
    delete b.l0;
    delete b.l1;
  }
  if (streaming && blocks.length) blocks[blocks.length - 1].open = true;
  return blocks;
}

/* ---------- render ---------- */

function citeSource(label, citations) {
  if (!citations) return undefined;
  if (Array.isArray(citations)) {
    return /^\d+$/.test(label) ? citations[Number(label) - 1] ?? null : citations.find((c) => c && String(c.id) === label) ?? null;
  }
  return Object.prototype.hasOwnProperty.call(citations, label) ? citations[label] : null;
}

/** Inline nodes -> escaped HTML. */
export function renderInline(nodes, opts = {}) {
  let out = '';
  for (const n of nodes) {
    switch (n.type) {
      case 'text': out += escapeHtml(n.value); break;
      case 'strong': out += `<strong>${renderInline(n.children, opts)}</strong>`; break;
      case 'em': out += `<em>${renderInline(n.children, opts)}</em>`; break;
      case 'del': out += `<del>${renderInline(n.children, opts)}</del>`; break;
      case 'code': out += `<code>${escapeHtml(n.value)}</code>`; break;
      case 'br': out += '<br>'; break;
      case 'link': {
        const inner = renderInline(n.children, opts);
        if (n.pending) { out += `<a class="pending">${inner}</a>`; break; }
        const href = safeUrl(n.href);
        if (!href) { out += inner; break; } // unsafe target: keep the words, drop the link
        const title = n.title ? ` title="${escapeHtml(n.title)}"` : '';
        out += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"${title}>${inner}</a>`;
        break;
      }
      case 'cite': {
        const src = citeSource(n.label, opts.citations);
        if (src === undefined) { out += escapeHtml(`[^${n.label}]`); break; }
        const name = src && src.title ? `Source ${n.label}: ${src.title}` : `Source ${n.label}`;
        out += `<button type="button" class="cite" data-index="${escapeHtml(n.label)}" aria-label="${escapeHtml(name)}">${escapeHtml(n.label)}</button>`;
        break;
      }
      default: break;
    }
  }
  return out;
}

/**
 * One block -> HTML with exactly one root element.
 * opts: { citations, headingBase = 1, codeBlock: 'pre' | 'element' } ('element' emits <vg-code-block>).
 */
export function renderBlock(b, opts = {}) {
  switch (b.type) {
    case 'paragraph': return `<p>${renderInline(b.children, opts)}</p>`;
    case 'heading': {
      const tag = 'h' + Math.min(6, b.level + (opts.headingBase || 1) - 1);
      return `<${tag} data-level="${b.level}">${renderInline(b.children, opts)}</${tag}>`;
    }
    case 'hr': return '<hr>';
    case 'code': {
      const lang = escapeHtml(b.lang.replace(/[^\w+#.-]/g, '').slice(0, 24));
      if (opts.codeBlock === 'element') {
        return `<vg-code-block language="${lang}" code="${escapeHtml(b.text)}"${b.unclosed ? ' streaming' : ''}></vg-code-block>`;
      }
      return `<pre${b.unclosed ? ' data-streaming' : ''}><code${lang ? ` class="language-${lang}"` : ''}>${escapeHtml(b.text)}</code></pre>`;
    }
    case 'blockquote': return `<blockquote>${renderBlocks(b.children, opts)}</blockquote>`;
    case 'list': {
      const tag = b.ordered ? 'ol' : 'ul';
      const tasks = b.items.some((it) => it.task !== undefined);
      const items = b.items.map((it) => {
        const cls = [it.task !== undefined ? 'task' : '', it.spaced ? 'spaced' : ''].filter(Boolean).join(' ');
        const box = it.task === undefined ? '' : `<span class="box" data-checked="${it.task}" role="img" aria-label="${it.task ? 'Done' : 'To do'}"></span>`;
        return `<li${cls ? ` class="${cls}"` : ''}>${box}${renderBlocks(it.children, opts)}</li>`;
      }).join('');
      return `<${tag}${b.ordered && b.first !== 1 ? ` start="${Number(b.first) || 1}"` : ''}${tasks ? ' class="tasks"' : ''}>${items}</${tag}>`;
    }
    case 'table': {
      const al = (i) => (b.align[i] ? ` data-align="${b.align[i]}"` : '');
      const head = b.head.map((c, i) => `<th scope="col"${al(i)}>${renderInline(c, opts)}</th>`).join('');
      const rows = b.rows.map((r) => `<tr>${r.map((c, i) => `<td${al(i)}>${renderInline(c, opts)}</td>`).join('')}</tr>`).join('');
      return `<div class="table" role="region" aria-label="Table" tabindex="0"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    default: return '';
  }
}

/** Block AST -> safe HTML string. */
export function renderBlocks(blocks, opts = {}) {
  let out = '';
  for (const b of blocks) out += renderBlock(b, opts);
  return out;
}

/** Convenience: source -> HTML. */
export const markdownToHtml = (text, opts = {}) => renderBlocks(parseMarkdown(text, opts), opts);

/**
 * Incremental parse for a growing source. Blocks before the last one cannot change when text is
 * appended, so they are parsed once; only the tail is parsed again.
 *   const inc = createIncremental(); inc.update(text, { streaming }) -> { blocks, stable, restarted }
 * `stable` is how many leading blocks are final (identical objects on every later call).
 */
export function createIncremental() {
  let done = [];
  let offset = 0;
  let prefix = '';
  return {
    reset() { done = []; offset = 0; prefix = ''; },
    update(text, { streaming = false } = {}) {
      const src = String(text ?? '');
      const restarted = offset > 0 && (src.length < offset || !src.startsWith(prefix));
      if (restarted) { done = []; offset = 0; prefix = ''; }
      const tail = parseMarkdown(src.slice(offset), { streaming });
      for (const b of tail) { b.start += offset; b.end += offset; }
      const blocks = done.concat(tail);
      const stable = Math.max(done.length, blocks.length - 1);
      if (tail.length > 1) {
        const last = tail[tail.length - 1];
        done = blocks.slice(0, -1);
        offset = last.start;
        prefix = src.slice(0, offset);
      }
      return { blocks, stable, restarted };
    },
  };
}
