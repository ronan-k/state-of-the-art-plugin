// Pure logic of the prompt input: suggestion triggers, filtering, file checks. No DOM.

/**
 * Is the caret inside a "/command" or "@mention" token?
 * "/" only counts at the start of a line; "@" after any whitespace.
 * -> { trigger: '/' | '@', query, start, end } or null
 */
export function findTrigger(text, caret) {
  const before = String(text ?? '').slice(0, caret);
  const m = /(^|\s)([/@])([^\s/@]*)$/.exec(before);
  if (!m) return null;
  const start = m.index + m[1].length;
  if (m[2] === '/' && start > 0 && before[start - 1] !== '\n') return null;
  return { trigger: m[2], query: m[3], start, end: caret };
}

/**
 * Commands that match a trigger. A command is { trigger: '/' | '@', value, label?, hint? }.
 * Prefix matches come first, then matches anywhere in value or label.
 */
export function filterCommands(commands, trigger, query, limit = 8) {
  const q = String(query || '').toLowerCase();
  const pool = (commands || []).filter((c) => c && (c.trigger || '/') === trigger);
  if (!q) return pool.slice(0, limit);
  const text = (c) => `${c.value || ''} ${c.label || ''}`.toLowerCase();
  const starts = pool.filter((c) => String(c.value || '').toLowerCase().startsWith(q));
  const rest = pool.filter((c) => !starts.includes(c) && text(c).includes(q));
  return starts.concat(rest).slice(0, limit);
}

/** Replace the token under the caret with the chosen command. -> { text, caret } */
export function applyCommand(text, token, command) {
  const insert = `${token.trigger}${command.value} `;
  const src = String(text ?? '');
  const next = src.slice(0, token.start) + insert + src.slice(token.end).replace(/^ /, '');
  return { text: next, caret: token.start + insert.length };
}

/** Next active index in a listbox that wraps around. */
export function moveActive(index, delta, count) {
  if (!count) return -1;
  return (index + delta + count) % count;
}

/** 0 B, 840 B, 12 KB, 2.4 MB */
export function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  const mb = b / (1024 * 1024);
  if (mb < 1024) return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

/** 'image' | 'pdf' | 'sheet' | 'text' | 'file' from a MIME type or a file name. */
export function fileKind(type, name = '') {
  const t = String(type || '').toLowerCase();
  const ext = (String(name).split('.').pop() || '').toLowerCase();
  if (t.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg'].includes(ext)) return 'image';
  if (t === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (t.includes('spreadsheet') || t === 'text/csv' || ['csv', 'xls', 'xlsx'].includes(ext)) return 'sheet';
  if (t.startsWith('text/') || ['txt', 'md', 'json', 'log'].includes(ext)) return 'text';
  return 'file';
}

/** The short label shown on a chip: "PDF", "PNG", "CSV". */
export function fileExt(name, type = '') {
  const parts = String(name || '').split('.');
  if (parts.length > 1 && parts[parts.length - 1].length <= 5) return parts.pop().toUpperCase();
  const sub = String(type).split('/')[1];
  return sub ? sub.toUpperCase().slice(0, 5) : 'FILE';
}

function accepted(file, accept) {
  const rules = String(accept || '').split(',').map((r) => r.trim().toLowerCase()).filter(Boolean);
  if (!rules.length) return true;
  const type = String(file.type || '').toLowerCase();
  const name = String(file.name || '').toLowerCase();
  return rules.some((r) => {
    if (r.startsWith('.')) return name.endsWith(r);
    if (r.endsWith('/*')) return type.startsWith(r.slice(0, -1));
    return type === r;
  });
}

/**
 * Sort files into accepted and rejected, with a plain reason for each rejection.
 * opts: { accept: 'image/*,.pdf', maxSize: bytes, maxFiles, existing: count already attached }
 */
export function validateFiles(files, { accept = '', maxSize = 0, maxFiles = 0, existing = 0 } = {}) {
  const ok = [];
  const rejected = [];
  for (const file of files) {
    if (!accepted(file, accept)) {
      rejected.push({ file, reason: `${file.name} is not an accepted file type.` });
    } else if (maxSize && file.size > maxSize) {
      rejected.push({ file, reason: `${file.name} is ${formatBytes(file.size)}. The limit is ${formatBytes(maxSize)}.` });
    } else if (maxFiles && existing + ok.length >= maxFiles) {
      rejected.push({ file, reason: `${file.name} was not added. The limit is ${maxFiles} files.` });
    } else ok.push(file);
  }
  return { ok, rejected };
}

/** A rough token count for a hint (about 4 characters per token). Never used for billing. */
export const estimateTokens = (text) => Math.ceil(String(text ?? '').trim().length / 4);

/** The hint under the input. -> { text, over } */
export function lengthHint(text, maxLength = 0) {
  const len = String(text ?? '').length;
  if (maxLength && len > maxLength) return { text: `${len - maxLength} characters over the limit of ${maxLength}`, over: true };
  if (maxLength && len >= maxLength * 0.8) return { text: `${len} / ${maxLength}`, over: false };
  if (!len) return { text: '', over: false };
  return { text: `About ${estimateTokens(text)} tokens`, over: false };
}

/**
 * Where the hint goes and what it says. -> { place: 'row' | 'sub', kind: 'keys' | 'tokens' | 'count' | 'busy', text, spoken }
 * 'row' sits beside Send and is dropped when the box is narrow, so it only carries what the reader can do
 * without (the keys, a token estimate). 'sub' is a line of its own for what must be read: the agent is busy,
 * the limit is near or passed. `spoken` is always the full sentence, for assistive tech.
 */
export function hintView({ text = '', hint = { text: '', over: false }, busy = false } = {}) {
  const keys = 'Enter to send, Shift+Enter for a new line';
  const empty = !String(text).length;
  if (hint.over) return { place: 'sub', kind: 'count', text: hint.text, spoken: hint.text };
  const counting = /^\d+ \/ \d+$/.test(hint.text);
  if (busy) {
    const t = empty ? 'The agent is working. Keep typing to queue the next message.' : `Enter adds this to the queue${hint.text ? ` · ${hint.text}` : ''}`;
    return { place: 'sub', kind: 'busy', text: t, spoken: t };
  }
  if (counting) return { place: 'sub', kind: 'count', text: hint.text, spoken: `${hint.text} characters. ${keys}` };
  if (empty) return { place: 'row', kind: 'keys', text: keys, spoken: keys };
  return { place: 'row', kind: 'tokens', text: hint.text, spoken: `${hint.text}. ${keys}` };
}
