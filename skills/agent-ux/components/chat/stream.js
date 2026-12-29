// Stream utilities. No DOM required: both work in node for tests.

const sleep = (ms, signal) =>
  new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const t = setTimeout(done, ms);
    function done() {
      signal?.removeEventListener('abort', done);
      clearTimeout(t);
      resolve();
    }
    signal?.addEventListener('abort', done, { once: true });
  });

/**
 * Simulate a token stream for demos and tests: yields `text` in small pieces.
 *   for await (const delta of streamText(answer, { chunk: [2, 6], interval: 30, signal })) el.append(delta);
 * chunk: characters per piece, a number or [min, max]. interval: ms between pieces, a number or a
 * function returning one (so a slider can change the speed mid-stream). Aborting ends the stream quietly.
 */
export async function* streamText(text, { chunk = [2, 6], interval = 30, signal, random = Math.random } = {}) {
  const src = String(text ?? '');
  const [min, max] = Array.isArray(chunk) ? chunk : [chunk, chunk];
  let i = 0;
  while (i < src.length) {
    if (signal?.aborted) return;
    const size = Math.max(1, Math.round(min + (max - min) * random()));
    let end = Math.min(src.length, i + size);
    // Never cut a surrogate pair in two.
    const code = src.charCodeAt(end - 1);
    if (end < src.length && code >= 0xd800 && code <= 0xdbff) end++;
    yield src.slice(i, end);
    i = end;
    if (i < src.length) await sleep(typeof interval === 'function' ? interval() : interval, signal);
  }
}

/**
 * Coalesce many calls into one per animation frame.
 *   const push = frameBatcher((deltas) => el.append(deltas.join('')));
 *   push('He'); push('llo');      // fn(['He', 'llo']) once, on the next frame
 *   push.flush();                 // run now        push.cancel();  // drop what is pending
 * Falls back to a timer where there is no requestAnimationFrame, or while the page is hidden
 * (hidden pages do not get frames, and a stream should not stall behind a background tab).
 */
export function frameBatcher(fn) {
  let queue = [];
  let frame = null;
  let timer = null;
  const clear = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    if (timer !== null) clearTimeout(timer);
    frame = timer = null;
  };
  const run = () => {
    clear();
    if (!queue.length) return;
    const batch = queue;
    queue = [];
    fn(batch);
  };
  const push = (value) => {
    queue.push(value);
    if (frame !== null || timer !== null) return;
    const useFrame = typeof requestAnimationFrame === 'function';
    if (useFrame) frame = requestAnimationFrame(run);
    // The timer is the whole schedule without frames, and a safety net when the page goes hidden.
    timer = setTimeout(run, useFrame ? 250 : 16);
  };
  push.flush = () => { clear(); run(); };
  push.cancel = () => { clear(); queue = []; };
  Object.defineProperty(push, 'pending', { get: () => queue.length });
  return push;
}
