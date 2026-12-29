// Transport: thin adapters that turn a byte/text stream into store dispatches, and a mapping
// between kit run events and AG-UI events. DOM-free (uses fetch and ReadableStream only).
//
// NOTE: the AG-UI half is written from memory of the AG-UI event names. Verify it against the
// current spec before depending on it (see genui/README.md).

const TERMINAL_TYPES = new Set(['run.finished', 'run.stopped', 'run.failed']);

/* ---------- line parsing: NDJSON and SSE in one parser ---------- */

/**
 * createLineParser(onEvent, onError) -> { push(text), flush() }
 * Accepts newline-delimited JSON (`{"type":…}\n`) and SSE (`data: {…}\n\n`, multi-line data,
 * comments, `event:`/`id:`/`retry:` fields). Chunks may split anywhere, even inside a line.
 * A line that is not valid JSON goes to onError and parsing continues.
 */
export function createLineParser(onEvent, onError = () => {}) {
  let buffer = '';
  let data = [];
  let lastEventId = null;

  const parse = (text) => {
    try {
      const value = JSON.parse(text);
      if (value && typeof value === 'object' && !Array.isArray(value)) onEvent(value);
      else onError(new Error('Stream item is not an event object'), text);
      return true;
    } catch {
      return false;
    }
  };

  const flushData = () => {
    if (!data.length) return;
    const lines = data;
    data = [];
    const joined = lines.join('\n');
    if (joined === '[DONE]') return;
    if (parse(joined)) return;
    // Servers that send one JSON document per data line without a blank line between events.
    if (lines.length > 1 && lines.every((l) => parse(l))) return;
    onError(new Error('Could not parse stream data as JSON'), joined);
  };

  const line = (raw) => {
    const l = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
    if (l === '') return flushData();
    if (l.startsWith(':')) return; // SSE comment / keep-alive
    if (l.startsWith('data:')) {
      data.push(l.slice(5).replace(/^ /, ''));
      return;
    }
    if (l.startsWith('id:')) { lastEventId = l.slice(3).trim(); return; }
    if (l.startsWith('event:') || l.startsWith('retry:')) return;
    flushData();
    if (!parse(l)) onError(new Error('Could not parse stream line as JSON'), l);
  };

  return {
    push(text) {
      buffer += text;
      let at;
      while ((at = buffer.indexOf('\n')) !== -1) {
        line(buffer.slice(0, at));
        buffer = buffer.slice(at + 1);
      }
    },
    flush() {
      if (buffer) { line(buffer); buffer = ''; }
      flushData();
    },
    get lastEventId() { return lastEventId; },
  };
}

async function* chunksOf(readable) {
  if (typeof readable?.getReader === 'function') {
    const reader = readable.getReader();
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) return;
        yield value;
      }
    } finally {
      try { reader.releaseLock(); } catch { /* already released */ }
    }
  } else if (readable && typeof readable[Symbol.asyncIterator] === 'function') {
    yield* readable;
  } else if (readable && typeof readable[Symbol.iterator] === 'function') {
    yield* readable;
  } else {
    throw new TypeError('connectStream: expected a ReadableStream or an (async) iterable');
  }
}

const dispatcher = (store) => (typeof store === 'function' ? store : (e) => store.dispatch(e));

/**
 * connectStream(readable, store, { onError, map }) -> { done: Promise<{ events, sawEnd }>, close(), lastEventId }
 * `readable`: a ReadableStream (or async iterable) of Uint8Array or string chunks.
 * `store`: a run store, or any function taking an event.
 * `map`: optional (event) => event | event[] | null, e.g. `fromAgUi` for an AG-UI server.
 */
export function connectStream(readable, store, { onError = () => {}, map } = {}) {
  const dispatch = dispatcher(store);
  let closed = false;
  let events = 0;
  let sawEnd = false;
  const deliver = (event) => {
    if (closed) return;
    const out = map ? map(event) : event;
    for (const e of Array.isArray(out) ? out : out ? [out] : []) {
      events++;
      if (TERMINAL_TYPES.has(e.type)) sawEnd = true;
      try { dispatch(e); } catch (err) { onError(err, e); }
    }
  };
  const parser = createLineParser(deliver, onError);
  const decoder = new TextDecoder();
  const done = (async () => {
    try {
      for await (const chunk of chunksOf(readable)) {
        if (closed) break;
        parser.push(typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true }));
      }
      if (!closed) parser.flush();
    } catch (err) {
      if (!closed) {
        onError(err);
        throw err;
      }
    }
    return { events, sawEnd };
  })();
  return {
    done,
    close() {
      closed = true;
      try { readable?.cancel?.(); } catch { /* locked or already closed */ }
    },
    get lastEventId() { return parser.lastEventId; },
  };
}

/** Delay before reconnect attempt n (1-based): exponential, capped, optional jitter in 0..1. */
export function backoffDelay(attempt, { baseMs = 500, maxMs = 15000, factor = 2, jitter = 0, random = Math.random } = {}) {
  const raw = Math.min(maxMs, baseMs * Math.pow(factor, Math.max(0, attempt - 1)));
  return Math.round(jitter ? raw * (1 - jitter + random() * jitter) : raw);
}

/**
 * connectSSE(url, store, options) -> { close(), state }
 * Streams `text/event-stream` (or NDJSON) with fetch, so headers and Last-Event-ID work.
 * Reconnects with backoff when the stream drops before a terminal run event; stops for good on
 * run.finished / run.stopped / run.failed, on close(), on a 4xx response, or after maxAttempts.
 *
 * options: { onError(err, info), onOpen(), onState(state), map, headers, fetch, timers,
 *            retry: { baseMs, maxMs, factor, jitter, maxAttempts } }
 * state: 'connecting' | 'open' | 'waiting' | 'closed'
 */
export function connectSSE(url, store, options = {}) {
  const {
    onError = () => {}, onOpen = () => {}, onState = () => {}, map, headers = {},
    fetch: fetchFn = globalThis.fetch,
    timers = { setTimeout: (fn, ms) => setTimeout(fn, ms), clearTimeout: (id) => clearTimeout(id) },
    retry = {},
  } = options;
  const maxAttempts = retry.maxAttempts ?? Infinity;
  let state = 'connecting';
  let attempt = 0;
  let timer = null;
  let abort = null;
  let stream = null;
  let lastEventId = null;

  const setState = (s) => { state = s; try { onState(s); } catch { /* host callback */ } };
  const finish = () => { if (state !== 'closed') setState('closed'); };

  const retryLater = (err, fatal) => {
    if (state === 'closed') return;
    attempt++;
    if (fatal || attempt > maxAttempts) {
      onError(err, { attempt, willRetry: false });
      return finish();
    }
    const delay = backoffDelay(attempt, retry);
    onError(err, { attempt, willRetry: true, delay });
    setState('waiting');
    timer = timers.setTimeout(open, delay);
  };

  async function open() {
    if (state === 'closed') return;
    setState('connecting');
    abort = typeof AbortController === 'function' ? new AbortController() : null;
    try {
      const res = await fetchFn(url, {
        headers: { Accept: 'text/event-stream', ...(lastEventId ? { 'Last-Event-ID': lastEventId } : {}), ...headers },
        signal: abort?.signal,
      });
      if (state === 'closed') return;
      if (!res.ok) {
        const err = new Error(`Stream request failed with status ${res.status}`);
        return retryLater(err, res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429);
      }
      if (!res.body) return retryLater(new Error('Stream response has no body'), true);
      setState('open');
      onOpen();
      stream = connectStream(res.body, store, { onError: (e, raw) => onError(e, { raw, willRetry: true }), map });
      const { events, sawEnd } = await stream.done;
      lastEventId = stream.lastEventId ?? lastEventId;
      if (state === 'closed') return;
      if (sawEnd) return finish();
      if (events > 0) attempt = 0; // the connection worked: start the backoff over
      retryLater(new Error('Stream ended before the run did'), false);
    } catch (err) {
      if (state === 'closed') return;
      retryLater(err, false);
    }
  }

  open();
  return {
    close() {
      if (timer != null) timers.clearTimeout(timer);
      finish();
      try { abort?.abort(); } catch { /* nothing to abort */ }
      stream?.close();
    },
    get state() { return state; },
    get attempt() { return attempt; },
  };
}

/* ---------- AG-UI mapping (from memory: verify against the spec) ---------- */

export const AGUI = {
  RUN_STARTED: 'RUN_STARTED', RUN_FINISHED: 'RUN_FINISHED', RUN_ERROR: 'RUN_ERROR',
  STEP_STARTED: 'STEP_STARTED', STEP_FINISHED: 'STEP_FINISHED',
  TEXT_MESSAGE_START: 'TEXT_MESSAGE_START', TEXT_MESSAGE_CONTENT: 'TEXT_MESSAGE_CONTENT', TEXT_MESSAGE_END: 'TEXT_MESSAGE_END',
  TOOL_CALL_START: 'TOOL_CALL_START', TOOL_CALL_ARGS: 'TOOL_CALL_ARGS', TOOL_CALL_END: 'TOOL_CALL_END', TOOL_CALL_RESULT: 'TOOL_CALL_RESULT',
  STATE_SNAPSHOT: 'STATE_SNAPSHOT', STATE_DELTA: 'STATE_DELTA', CUSTOM: 'CUSTOM',
};

const CUSTOM_PREFIX = 'ux.';
const base = (e) => (e.ts != null ? { timestamp: e.ts } : {});

/**
 * toAgUi(uxEvent) -> AG-UI event[]   (one kit event can need several AG-UI events)
 *
 * The first event of the result carries the original under `rawEvent` (AG-UI's optional
 * pass-through field), so `fromAgUi` restores it exactly. Without rawEvent the mapping is lossy
 * where AG-UI has no field for a kit concept (tier, receipts, autonomy…): those travel as
 * CUSTOM events named `ux.<type>` and as STATE_DELTA patches.
 */
export function toAgUi(event) {
  if (!event || typeof event.type !== 'string') return [];
  const b = base(event);
  const { type, runId, ts, ...payload } = event;
  const custom = () => [{ type: AGUI.CUSTOM, name: CUSTOM_PREFIX + type, value: payload, ...b }];
  const delta = (ops) => [{ type: AGUI.STATE_DELTA, delta: ops, ...b }];
  let out;
  switch (type) {
    case 'run.started':
      out = [{ type: AGUI.RUN_STARTED, threadId: event.threadId ?? runId, runId, ...b }];
      break;
    case 'run.finished':
      out = [{ type: AGUI.RUN_FINISHED, threadId: event.threadId ?? runId, runId, result: event.summary ?? null, ...b }];
      break;
    case 'run.failed':
      out = [{ type: AGUI.RUN_ERROR, message: String(event.error ?? 'Run failed'), ...(event.code ? { code: event.code } : {}), ...b }];
      break;
    case 'step.started':
      out = [{ type: AGUI.STEP_STARTED, stepName: String(event.stepId), ...b }];
      if (event.tool) {
        const toolCallId = String(event.stepId);
        out.push({ type: AGUI.TOOL_CALL_START, toolCallId, toolCallName: event.tool, ...b });
        if (event.args !== undefined) out.push({ type: AGUI.TOOL_CALL_ARGS, toolCallId, delta: JSON.stringify(event.args), ...b });
        out.push({ type: AGUI.TOOL_CALL_END, toolCallId, ...b });
      }
      break;
    case 'step.finished':
      out = [];
      if (event.result !== undefined || event.error !== undefined) {
        out.push({
          type: AGUI.TOOL_CALL_RESULT, messageId: `result-${event.stepId}`, toolCallId: String(event.stepId), role: 'tool',
          content: JSON.stringify(event.error !== undefined ? { error: event.error } : event.result), ...b,
        });
      }
      out.push({ type: AGUI.STEP_FINISHED, stepName: String(event.stepId), ...b });
      break;
    case 'text.delta':
      out = [{ type: AGUI.TEXT_MESSAGE_CONTENT, messageId: event.messageId, delta: event.delta, ...b }];
      break;
    case 'text.done':
      out = [{ type: AGUI.TEXT_MESSAGE_END, messageId: event.messageId, ...b }];
      break;
    case 'plan.proposed':
      out = delta([{ op: 'add', path: '/plan', value: event.plan }]);
      break;
    case 'receipt.created':
      out = delta([{ op: 'add', path: '/receipts/-', value: event.receipt }]);
      break;
    case 'budget.updated':
      out = delta([{ op: 'add', path: '/budget', value: { spent: event.spent, limit: event.limit, currency: event.currency } }]);
      break;
    case 'approval.requested':
      // Interrupt: the run hands control to the user. (AG-UI interrupt draft, from memory.)
      out = [{ type: AGUI.RUN_FINISHED, threadId: runId, runId, outcome: 'interrupt', interrupt: { id: event.approval?.id, reason: 'approval', payload: event.approval }, ...b }];
      break;
    case 'question.asked':
      out = [{ type: AGUI.RUN_FINISHED, threadId: runId, runId, outcome: 'interrupt', interrupt: { id: event.question?.id, reason: 'question', payload: event.question }, ...b }];
      break;
    default:
      out = custom();
  }
  // Mark where the original lives; companions say so, so fromAgUi does not emit it twice.
  out[out.length - 1].rawEvent = event;
  for (let i = 0; i < out.length - 1; i++) out[i].rawEvent = { uxPartOf: type };
  return out;
}

const parseJson = (text) => {
  try { return JSON.parse(text); } catch { return text; }
};

/**
 * createAgUiDecoder({ runId }) -> { decode(agUiEvent) -> uxEvent[] }
 * Stateful, because AG-UI spreads one tool call over START / ARGS / END / RESULT and names the
 * run only once. Use one decoder per stream.
 */
export function createAgUiDecoder({ runId = null } = {}) {
  let currentRun = runId;
  let openStep = null; // stepName of the STEP_STARTED we are inside
  const calls = new Map(); // toolCallId -> { name, args, standalone }
  const results = new Map(); // stepId -> parsed TOOL_CALL_RESULT content

  const ev = (type, a, payload) => ({ type, runId: currentRun, ...(a.timestamp != null ? { ts: a.timestamp } : {}), ...payload });

  function decode(a) {
    if (!a || typeof a.type !== 'string') return [];
    const raw = a.rawEvent;
    if (raw && typeof raw === 'object') {
      if (typeof raw.uxPartOf === 'string') return []; // companion of an event restored below
      if (typeof raw.type === 'string' && raw.type.includes('.')) {
        if (raw.runId != null) currentRun = raw.runId;
        return [raw];
      }
    }
    switch (a.type) {
      case AGUI.RUN_STARTED:
        currentRun = a.runId ?? a.threadId ?? currentRun;
        return [ev('run.started', a, { goal: a.goal ?? '', autonomy: a.autonomy ?? null })];
      case AGUI.RUN_FINISHED: {
        if (a.outcome === 'interrupt' && a.interrupt) {
          const { reason, payload, id } = a.interrupt;
          if (reason === 'question') return [ev('question.asked', a, { question: { id, ...payload } })];
          return [ev('approval.requested', a, { approval: { id, ...payload } })];
        }
        const summary = typeof a.result === 'string' ? a.result : a.result?.summary ?? null;
        return [ev('run.finished', a, { summary })];
      }
      case AGUI.RUN_ERROR:
        return [ev('run.failed', a, { error: a.message ?? 'Run failed', ...(a.code ? { code: a.code } : {}), done: [], notDone: [] })];
      case AGUI.STEP_STARTED:
        openStep = a.stepName;
        return [ev('step.started', a, { stepId: a.stepName })];
      case AGUI.STEP_FINISHED: {
        const result = results.get(a.stepName);
        results.delete(a.stepName);
        if (openStep === a.stepName) openStep = null;
        const failed = result && typeof result === 'object' && 'error' in result;
        return [ev('step.finished', a, {
          stepId: a.stepName,
          status: failed ? 'failed' : 'done',
          ...(failed ? { error: result.error } : result !== undefined ? { result } : {}),
        })];
      }
      case AGUI.TOOL_CALL_START: {
        const standalone = openStep == null;
        calls.set(a.toolCallId, { name: a.toolCallName, args: '', standalone, stepId: standalone ? a.toolCallId : openStep });
        // A tool call outside any step becomes its own step, so it still shows up.
        return standalone ? [ev('step.started', a, { stepId: a.toolCallId, tool: a.toolCallName, label: a.toolCallName })] : [];
      }
      case AGUI.TOOL_CALL_ARGS: {
        const c = calls.get(a.toolCallId);
        if (c) c.args += a.delta ?? '';
        return [];
      }
      case AGUI.TOOL_CALL_END:
        return [];
      case AGUI.TOOL_CALL_RESULT: {
        const c = calls.get(a.toolCallId);
        const content = typeof a.content === 'string' ? parseJson(a.content) : a.content;
        if (c?.standalone) {
          calls.delete(a.toolCallId);
          const failed = content && typeof content === 'object' && 'error' in content;
          return [ev('step.finished', a, { stepId: a.toolCallId, status: failed ? 'failed' : 'done', ...(failed ? { error: content.error } : { result: content }) })];
        }
        results.set(c?.stepId ?? a.toolCallId, content);
        calls.delete(a.toolCallId);
        return [];
      }
      case AGUI.TEXT_MESSAGE_START:
        return []; // the store opens a message on its first delta
      case AGUI.TEXT_MESSAGE_CONTENT:
        return [ev('text.delta', a, { messageId: a.messageId, delta: a.delta ?? '' })];
      case AGUI.TEXT_MESSAGE_END:
        return [ev('text.done', a, { messageId: a.messageId })];
      case AGUI.STATE_DELTA: {
        const out = [];
        for (const op of Array.isArray(a.delta) ? a.delta : []) {
          if (op.op !== 'add' && op.op !== 'replace') continue;
          if (op.path === '/plan') out.push(ev('plan.proposed', a, { plan: op.value }));
          else if (op.path === '/receipts/-') out.push(ev('receipt.created', a, { receipt: op.value }));
          else if (op.path === '/budget') out.push(ev('budget.updated', a, { ...op.value }));
        }
        return out;
      }
      case AGUI.STATE_SNAPSHOT: {
        const snap = a.snapshot || {};
        const out = [];
        if (snap.plan) out.push(ev('plan.proposed', a, { plan: snap.plan }));
        for (const receipt of snap.receipts || []) out.push(ev('receipt.created', a, { receipt }));
        if (snap.budget) out.push(ev('budget.updated', a, { ...snap.budget }));
        return out;
      }
      case AGUI.CUSTOM:
        if (typeof a.name === 'string' && a.name.startsWith(CUSTOM_PREFIX)) {
          return [ev(a.name.slice(CUSTOM_PREFIX.length), a, { ...(a.value || {}) })];
        }
        return [];
      default:
        return [];
    }
  }
  return { decode };
}

/**
 * fromAgUi(agUiEvent) -> uxEvent[]
 * Stateless one-shot form of the decoder: fine for events produced by toAgUi (they carry
 * rawEvent) and for self-contained AG-UI events. For a real AG-UI stream use createAgUiDecoder().
 */
export function fromAgUi(event, options) {
  return createAgUiDecoder(options).decode(event);
}
