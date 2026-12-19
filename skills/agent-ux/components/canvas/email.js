// Email draft logic. DOM-free.

// Practical address check: one @, a dotted domain, no spaces or stray punctuation. Not RFC 5322 on purpose:
// it should catch a slip of the keyboard, not argue with a mail server.
const LOCAL = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const DOMAIN = /^(?:[A-Za-z0-9¡-￿](?:[A-Za-z0-9¡-￿-]{0,61}[A-Za-z0-9¡-￿])?\.)+[A-Za-z¡-￿]{2,}$/;

export function isValidEmail(address) {
  const s = String(address ?? '').trim();
  if (!s || s.length > 254) return false;
  const at = s.lastIndexOf('@');
  if (at < 1 || s.indexOf('@') !== at) return false;
  const local = s.slice(0, at), domain = s.slice(at + 1);
  return local.length <= 64 && LOCAL.test(local) && DOMAIN.test(domain);
}

/** "Camille Durand <camille.durand@example.com>" -> { name, address }. A bare address has an empty name. */
export function parseAddress(entry) {
  const s = String(entry ?? '').trim();
  const m = s.match(/^(.*?)\s*<([^<>]*)>$/);
  if (m) return { name: m[1].replace(/^["']|["']$/g, '').trim(), address: m[2].trim() };
  return { name: '', address: s };
}

/** Split what a person typed or pasted ("a@x.com; Bo <b@y.org>, c@z.net") into entries. */
export function parseRecipients(input) {
  if (Array.isArray(input)) return input.map((s) => String(s).trim()).filter(Boolean);
  const chunks = [];
  let cur = '', depth = 0, quoted = false;
  for (const ch of String(input ?? '')) {
    if (ch === '"') quoted = !quoted;
    if (ch === '<') depth++;
    if (ch === '>') depth = Math.max(0, depth - 1);
    if (!quoted && !depth && (ch === ',' || ch === ';' || ch === '\n')) { chunks.push(cur); cur = ''; } else cur += ch;
  }
  chunks.push(cur);
  const entries = [];
  for (const one of chunks.map((s) => s.trim()).filter(Boolean)) {
    // "a@x.com b@y.org" pasted with spaces: split only when every part is an address.
    const parts = one.split(/\s+/);
    if (parts.length > 1 && parts.every(isValidEmail)) entries.push(...parts); else entries.push(one);
  }
  return entries;
}

/** Add entries to a list, skipping addresses already there (case-insensitive). */
export function addRecipients(list, input) {
  const seen = new Set((list || []).map((e) => parseAddress(e).address.toLowerCase()));
  const out = [...(list || [])];
  for (const e of parseRecipients(input)) {
    const key = parseAddress(e).address.toLowerCase();
    if (!seen.has(key)) { seen.add(key); out.push(e); }
  }
  return out;
}

/** Which recipients cannot be sent to. */
export function invalidRecipients(...lists) {
  return lists.flat().filter((e) => !isValidEmail(parseAddress(e).address));
}

/** "Send to 1 person: camille.durand@example.com" — the real addresses, never a count alone. */
export function sendLabel(to = [], cc = [], max = 3) {
  const all = [...to, ...cc].map((e) => parseAddress(e).address);
  if (!all.length) return 'No recipient yet';
  const more = all.length - max;
  return `Send to ${all.length} ${all.length === 1 ? 'person' : 'people'}: ${all.slice(0, max).join(', ')}${more > 0 ? ` and ${more} more` : ''}`;
}

const LISTS = new Set(['to', 'cc']);
const norm = (f, v) => (LISTS.has(f) ? (v || []).map((x) => String(x).trim().toLowerCase()).join('\n') : String(v ?? ''));

/** Fields where the current draft differs from what the agent wrote: ['subject', 'body']. */
export function editedFields(agentDraft = {}, current = {}, fields = ['to', 'cc', 'subject', 'body']) {
  return fields.filter((f) => norm(f, agentDraft?.[f]) !== norm(f, current?.[f]));
}

/** Why the draft cannot be sent yet, or '' when it can. */
export function sendBlocker({ to = [], cc = [], body = '' } = {}) {
  if (!to.length) return 'Add a recipient to send';
  const bad = invalidRecipients(to, cc);
  if (bad.length === 1) return `Fix 1 address before sending: ${parseAddress(bad[0]).address || bad[0]}`;
  if (bad.length) return `Fix ${bad.length} addresses before sending`;
  if (!String(body).trim()) return 'The message is empty';
  return '';
}

/** 1536 -> "1.5 KB" */
export function formatBytes(bytes) {
  const b = Number(bytes);
  if (bytes == null || bytes === '' || !Number.isFinite(b) || b < 0) return '';
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(b < 10240 ? 1 : 0)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}
