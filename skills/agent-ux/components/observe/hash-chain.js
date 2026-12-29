// A chain of short hashes for the audit log: each entry's hash covers its own content and the hash of
// the entry before it, so changing, removing or reordering an old entry changes every hash after it.
//
// THIS IS A PRESENTATION AID, NOT SECURITY. The hash is a fast non-cryptographic one (53 bits); anyone
// who can rewrite the log can recompute the chain. Real tamper evidence needs a cryptographic hash and
// a head kept somewhere the writer cannot reach (a signed checkpoint, a write-once store). DOM-free.

/** Deterministic 53-bit string hash (cyrb53), as 14 hex digits. Same input, same output, on every engine. */
export function hashString(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const n = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return n.toString(16).padStart(14, '0');
}

/** JSON with object keys in sorted order, so the same entry always serialises the same way. */
export function stableStringify(v) {
  if (v === undefined) return 'null';
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`;
  return `{${Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => `${JSON.stringify(k)}:${stableStringify(v[k])}`).join(',')}}`;
}

export const GENESIS = '0'.repeat(14);
const META = new Set(['hash', 'prev', 'seq']);

/** The content of an entry that the hash covers: everything except the chain fields themselves. */
export function entryContent(entry) {
  const out = {};
  for (const k of Object.keys(entry)) if (!META.has(k)) out[k] = entry[k];
  return out;
}

/** Hash of one entry given the hash before it. */
export function hashEntry(entry, prev = GENESIS) {
  return hashString(prev + '\n' + stableStringify(entryContent(entry)));
}

/** Append-only: returns new entries (oldest first) each with seq, prev and hash. The input is not changed. */
export function chain(entries, prev = GENESIS) {
  let p = prev;
  return entries.map((e, i) => {
    const hash = hashEntry(e, p);
    const out = { ...e, seq: i + 1, prev: p, hash };
    p = hash;
    return out;
  });
}

/** Add one entry to an existing chain. */
export function append(chained, entry) {
  const last = chained[chained.length - 1];
  const prev = last ? last.hash : GENESIS;
  return [...chained, { ...entry, seq: chained.length + 1, prev, hash: hashEntry(entry, prev) }];
}

/**
 * Recompute a stored chain (oldest first).
 * -> { ok, brokenAt, checked, head, states }  states[i]: 'ok' | 'changed' (content no longer matches its hash)
 *    | 'unlinked' (its prev is not the hash before it) | 'after' (fine itself, but after a break)
 */
export function verifyChain(chained, genesis = GENESIS) {
  let prev = genesis;
  let brokenAt = -1;
  const states = chained.map((e, i) => {
    let state = 'ok';
    if (e.prev !== prev) state = 'unlinked';
    else if (hashEntry(e, e.prev) !== e.hash) state = 'changed';
    if (state !== 'ok' && brokenAt === -1) brokenAt = i;
    else if (state === 'ok' && brokenAt !== -1) state = 'after';
    prev = e.hash;
    return state;
  });
  return { ok: brokenAt === -1, brokenAt, checked: chained.length, head: chained.length ? chained[chained.length - 1].hash : genesis, states };
}

/** The eight digits shown in the interface. */
export const shortHash = (h) => String(h || '').slice(0, 8);
