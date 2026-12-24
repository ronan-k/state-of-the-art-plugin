// Word-level diff by longest common subsequence. DOM-free, bounded in time and memory.
//
//   diffWords('Refund 84 € today', 'Refund 60 € today')
//   -> { ops: [{ type: 'equal', text: 'Refund ' }, { type: 'delete', text: '84' },
//              { type: 'insert', text: '60' }, { type: 'equal', text: ' € today' }], bounded: false }

/** Split text into words, runs of white space and single punctuation marks. Joining the tokens gives the text back. */
export function tokenize(text) {
  return String(text ?? '').match(/\p{N}+(?:[.,]\p{N}+)+|[\p{L}\p{N}\p{M}_]+(?:['’\-][\p{L}\p{N}\p{M}_]+)*|\s+|[^\s\p{L}\p{N}\p{M}_]/gu) || [];
}

function push(ops, type, text) {
  if (!text) return;
  const last = ops[ops.length - 1];
  if (last && last.type === type) last.text += text;
  else ops.push({ type, text });
}

/**
 * Diff two texts word by word.
 * The table of the LCS is (n+1)×(m+1) cells after the common start and end are set aside; when that would
 * exceed `maxCells` the middle is reported as one deletion and one insertion and `bounded` is true, so a
 * pair of very long, very different texts costs a fixed amount of work instead of freezing the page.
 */
export function diffWords(a, b, { maxCells = 1_000_000 } = {}) {
  const A = tokenize(a);
  const B = tokenize(b);
  const ops = [];
  let start = 0;
  while (start < A.length && start < B.length && A[start] === B[start]) start++;
  let endA = A.length;
  let endB = B.length;
  while (endA > start && endB > start && A[endA - 1] === B[endB - 1]) {
    endA--;
    endB--;
  }
  push(ops, 'equal', A.slice(0, start).join(''));
  const n = endA - start;
  const m = endB - start;
  let bounded = false;
  if (n === 0 || m === 0) {
    push(ops, 'delete', A.slice(start, endA).join(''));
    push(ops, 'insert', B.slice(start, endB).join(''));
  } else if ((n + 1) * (m + 1) > maxCells) {
    bounded = true;
    push(ops, 'delete', A.slice(start, endA).join(''));
    push(ops, 'insert', B.slice(start, endB).join(''));
  } else {
    const w = m + 1;
    const t = new Uint32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        t[i * w + j] = A[start + i] === B[start + j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    // Deletions are flushed before insertions so a replaced word reads "old, new".
    let del = '';
    let ins = '';
    const flush = () => {
      push(ops, 'delete', del);
      push(ops, 'insert', ins);
      del = '';
      ins = '';
    };
    while (i < n && j < m) {
      if (A[start + i] === B[start + j]) {
        flush();
        push(ops, 'equal', A[start + i]);
        i++;
        j++;
      } else if (t[(i + 1) * w + j] >= t[i * w + j + 1]) del += A[start + i++];
      else ins += B[start + j++];
    }
    while (i < n) del += A[start + i++];
    while (j < m) ins += B[start + j++];
    flush();
  }
  push(ops, 'equal', A.slice(endA).join(''));
  return { ops: tidy(ops), bounded };
}

// "a [del x][eq space][del y] b" reads better as "a [del x y] b": absorb lone white space between two
// changes of the same kind when the other side changed around it too.
function tidy(ops) {
  const out = [];
  for (const op of ops) {
    const last = out[out.length - 1];
    if (last && last.type === op.type) last.text += op.text;
    else out.push({ ...op });
  }
  return out;
}

/** Number of words removed and added (white space and punctuation are not counted). */
export function diffStats(ops) {
  const words = (s) => (s.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
  let removed = 0;
  let added = 0;
  for (const op of ops) {
    if (op.type === 'delete') removed += words(op.text);
    else if (op.type === 'insert') added += words(op.text);
  }
  return { removed, added, same: removed === 0 && added === 0 && !ops.some((o) => o.type !== 'equal') };
}

/** The two sides of a side-by-side view: A keeps equal + delete, B keeps equal + insert. */
export function sides(ops) {
  return {
    a: ops.filter((o) => o.type !== 'insert').map((o) => ({ text: o.text, changed: o.type === 'delete' })),
    b: ops.filter((o) => o.type !== 'delete').map((o) => ({ text: o.text, changed: o.type === 'insert' })),
  };
}
