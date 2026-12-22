# GenUI

The protocol layer (run store, mock agent, transport) and the UI an agent drives (surfaces, forms,
tables, host cards). No dependencies, no build step.

```js
import {
  // protocol (DOM-free)
  createRunStore, reduce, replay, initialState,
  selectPendingApproval, selectPendingQuestion, selectCurrentStep, selectProgress, selectNeedsUser, selectEvents,
  createMockAgent, createFakeClock, normalizeScript, fillTemplate,
  connectSSE, connectStream, createLineParser, backoffDelay, toAgUi, fromAgUi, createAgUiDecoder,
  validateSurface, applyDataPatch, resolvePointer, resolveSurface, CATALOG, LIMITS,
  // ready-made scenario
  refundDeskScript, refundDeskGoal, exampleSurfaces,
} from '../genui/index.js';   // also registers every element below
```

Each module can also be imported alone (`run-store.js`, `mock-agent.js`, `transport.js`,
`surface-spec.js` have no DOM and no imports from `core/`).

## Wiring in ten lines

```js
const store = createRunStore();
const agent = createMockAgent({ script: refundDeskScript, autonomy: 'approve' });
agent.on(store.dispatch);                       // events -> state
store.subscribe((state) => {                    // state -> props of your components
  plan.steps = state.steps;
  approvalEl.approval = selectPendingApproval(state);
});
agent.start(refundDeskGoal);

// Trusted host code only: these are the user's decisions.
approvalEl.addEventListener('vg-approve', (e) => agent.approve(e.detail.id, 'approve'));
approvalEl.addEventListener('vg-edit',    (e) => agent.approve(e.detail.id, 'edit', e.detail.args));
questionEl.addEventListener('vg-answer',  (e) => agent.send({ type: 'question.answer', id: e.detail.id, optionId: e.detail.optionId }));
receiptEl.addEventListener('vg-undo',     (e) => { if (!agent.undo(receiptId).ok) e.preventDefault(); });
```

(The event names on the right-hand components are whatever `agent/` defines; only the `agent.*`
calls are this library's.)

## Run store (`run-store.js`)

| Function | Returns |
|---|---|
| `createRunStore({ logCap = 2000 })` | `{ getState(), dispatch(event) -> state, subscribe(fn(state, event)) -> unsubscribe, reset() }`. `dispatch` is bound. `reset()` notifies with `event === null`. |
| `reduce(state, event)` | New state. Pure, never throws, never mutates. |
| `replay(events, upTo = events.length)` | State after the first `upTo` events (time travel). |
| `initialState({ logCap })` | Idle state. |
| `selectPendingApproval(state)` | Oldest pending `Approval` or `null`. |
| `selectPendingQuestion(state)` | Oldest unanswered question or `null`. |
| `selectCurrentStep(state)` | Running `Step` or `null`. |
| `selectProgress(state)` | `{ total, done, failed, skipped, running, waiting, pending, settled, ratio }`. |
| `selectNeedsUser(state)` | `{ kind: 'approval', approval }`, `{ kind: 'question', question }`, `{ kind: 'plan', plan }` or `null`. |
| `selectEvents(state)` | The logged events, oldest first. |

State:

```js
{
  runId, status,            // idle | planning | awaiting-plan | running | paused | awaiting-approval | awaiting-answer | stopped | finished | failed
  paused, pauseReason,      // paused wins over the awaiting-* statuses; selectNeedsUser still answers while paused
  goal, autonomy,
  plan, planAwaiting, planDecision,
  steps,                    // Step[] with live status, args (as edited), result, error, reason, startedAt, durationMs
  currentStepId,
  approvals: { byId, order },   // Approval + status: pending | approved | edited | cancelled | expired, + stepId
  questions: { byId, order },   // question + status: pending | answered | closed, answer: { optionId, text }
  messages,                 // Message[]; text assembled from text.delta; status streaming | done | stopped | failed
  receipts, budget,         // budget: { spent: { ms, cost }, limit, currency } | null
  surfaces,                 // one per surface id (a second surface.shown with the same id replaces it)
  summary, stopped: { reason, partial }, error, failure: { done, notDone },
  startedAt, endedAt,
  log: [{ n, event, ignored? }], logCap, seq, logDropped, ignored
}
```

- A slice keeps its identity when an event did not touch it (`prev.steps === next.steps`).
- Unknown, malformed, other-run and no-effect events are logged with `ignored: 'unknown-type' | 'malformed' | 'other-run' | 'no-effect'` and change nothing else.
- `run.started` resets everything except the log.
- When a run stops or fails, open steps become `skipped`, pending approvals `cancelled`, pending questions `closed`, streaming text `stopped`/`failed`.
- Extensions to the events in CONVENTIONS.md, all optional: `plan.proposed.awaitsDecision` (boolean; default: autonomy is `propose`), `step.started.tool/args` (args as finally executed), `step.finished.reason` (why skipped), `approval.stepId`, `text.delta.role`. A `step.started` for a step the plan never announced adds that step.

## Mock agent (`mock-agent.js`)

```js
const agent = createMockAgent({ script, autonomy = 'approve', speed = 1, clock });
```

| Member | Meaning |
|---|---|
| `start(goal)` | `{ ok, runId }`. Refused (`already-running`) while a run is active. |
| `on(fn)` | Listen to events; returns unsubscribe. |
| `send(command)` | The wire. See commands below. |
| `approve(id, decision = 'approve', args?)` | **The capability.** `decision`: `approve`, `edit` (with `args`), `cancel`. |
| `pause()` / `resume()` | Hold and release the timeline. |
| `stop(reason = 'user')` | Emits `run.stopped { reason, partial: { kept: [{ stepId, label, receiptId? }], discarded: [{ stepId, label, why }] } }`. |
| `undo(receiptId)` | Emits `receipt.updated { id, patch: { status: 'undone' } }` inside the window. |
| `untrusted()` | `{ on, send, state }` without `approve`: for code that must not decide for the user. |
| `state` | `{ runId, status, paused, autonomy, currentStepId, pendingApprovals, pendingQuestion, spent, limit }` (no token). |

Every call returns `{ ok: true, … }` or `{ ok: false, reason }`.

Commands for `send`:

```js
{ type: 'plan.decide', planId?, decision: 'go' | 'edit' | 'manual', plan?: { steps: [{ id }] } }   // edit: drop/reorder steps, never add
{ type: 'approval.resolve', id, token, decision: 'approve' | 'edit' | 'cancel', args? }             // token required
{ type: 'question.answer', id, optionId?, text? }                                                   // text only if allowOther
{ type: 'receipt.undo', id }   { type: 'run.pause' }   { type: 'run.resume' }   { type: 'run.stop', reason? }
```

Reasons: `unknown-approval`, `bad-token`, `token-used`, `expired`, `run-ended`, `bad-decision`,
`invalid-args`, `field-not-editable`, `not-awaiting-plan`, `unknown-plan`, `unknown-step`, `invalid-plan`,
`unknown-question`, `bad-answer`, `unknown-receipt`, `already-undone`, `not-undoable`, `undo-expired`,
`not-active`, `already-paused`, `not-paused`, `already-running`, `unknown-command`, `bad-command`.

### Approval enforcement

- The agent issues a random one-time token per approval request and keeps it in a closure. It is in no event and not in `state`.
- A costly step runs only after `approval.resolve` with that token. `approve()` supplies it; `send()` without it gets `bad-token`.
- A token works once. A rejected edit (`invalid-args`, `field-not-editable`, `bad-decision`) does not spend it.
- `edit` may only change the fields listed in the step's `approval.fields`, with values of the right type and range. The merged args are what the step executes, what `step.started.args` reports and what the receipt quotes.
- Expiry is a real timer (`approval.expiresInMs`, default `approvalExpiryMs`, 60 s). It is not scaled by `speed` and not held by `pause()`. On expiry: `approval.resolved { decision: 'expired' }`, the step is skipped.
- Cancel or expiry: the step is skipped, then the run continues (`onCancel: 'continue'`, default) or stops (`onCancel: 'stop'`, reason `approval-cancelled` / `approval-expired`).

#### When expiry is checked

A pause can put time between the decision and the start of the action: approved in time, paused, resumed after `expiresAt`.
The mock can do either of two things:

| `recheckExpiryAtStart` | Expiry is checked | Approved in time, resumed after expiry |
|---|---|---|
| `false` (default) | When the person decides | The action runs. The expiry limits how long the person has to answer. |
| `true` | When the person decides, and again when the action starts | The action does not run. `approval.resolved { decision: 'expired' }` is emitted for the approved request, then a new `approval.requested` with a new id, a new expiry and the args as last edited. The run waits for that answer. |

In both cases an action that has already started is not interrupted by the expiry. Which behaviour a real server should
have, and why, is for its integrator or owner to decide; the mock does not recommend one.

### Autonomy

| Level | Behaviour |
|---|---|
| `watch` | Emits the plan, then `run.finished { planOnly: true }`. No step ever starts. |
| `propose` | Waits for `plan.decide` on every plan. Costly steps still ask for approval. |
| `approve` | Runs read and write steps, waits on every costly step. |
| `alone` | Same, except costly steps whose `taskType` (or `tool`) is in `script.preApproved` run without asking. |

### Other behaviour

- `pause()` holds the remaining time of the current step or text chunk. A decision given while paused takes effect on `resume()`.
- Budget: each finished step adds its `durationMs` and `cost`; `budget.updated` follows. At the limit, with work left, the agent emits `run.paused { reason: 'budget' }` and a question with options `continue` (raises the limit by `budget.raiseBy` or by the original limit) and `stop`. `resume()` cannot bypass it.
- A failing step (`fail`) emits `step.finished { status: 'failed' }` then `run.failed { error, done, notDone }` (labels), unless `fail.fatal === false`.
- `createFakeClock(start = 0)` -> `{ now(), setTimeout, clearTimeout, advance(ms), runAll(), pending }`. Pass it as `clock`; `advance` fires due timers in order. `runAll()` also lets approvals expire.

### Script format

A script is `{ steps, ...options }` or just the `steps` array.

| Option | Default | Meaning |
|---|---|---|
| `agent` | `'Agent'` | Name written on receipts. |
| `planMs` | 400 | Delay before `plan.proposed`. |
| `chunkMs`, `chunkWords` | 40, 3 | Text streaming pace. |
| `approvalExpiryMs` | 60000 | Default approval lifetime. |
| `recheckExpiryAtStart` | `false` | `true`: an approval must still be valid when its action starts, otherwise the action asks again. See "When expiry is checked". |
| `estimate` | none | `{ ms, cost, currency }` copied onto the plan. |
| `budget` | none | `{ limit: { cost?, ms? }, currency, raiseBy? }`. |
| `preApproved` | `[]` | Task types `alone` may run without approval. |
| `summary` | step count | Template string, or `({ steps, answers }) => string` where `steps[id] = { status, args, result }`. Streamed as the last message and sent in `run.finished`. |

Step entry:

| Field | Meaning |
|---|---|
| `id` | Default `s1`, `s2`… |
| `label`, `tool`, `tier` | Required label and tool; tier `read` (default), `write`, `costly`. |
| `targets`, `args`, `reason` | Copied to the plan step. |
| `durationMs`, `cost` | Default 600 ms, 0. |
| `result` | Object returned by the tool. |
| `text` | Streamed after the step. |
| `receipt` | `{ action, target, href?, undoMs?, noUndoReason? }`. `undoMs` sets `undoUntil`. |
| `approval` | `{ title?, fields?: [{ name, label, type: text\|number\|textarea\|select, min?, max?, options? }], expiresInMs? }`. Used when the step is costly. |
| `taskType` | Matched against `preApproved`. |
| `onCancel` | `'continue'` (default) or `'stop'`. |
| `requires` | Step ids that must be `done`, otherwise this step is skipped. |
| `fail` | `{ error, fatal? }`. |
| `surface` | A surface spec, emitted as `surface.shown` after the step. |
| `question` | Asked before the step. An entry with `question` and no `tool` is a question on its own. |

Question: `{ id?, prompt, options: [{ id, label, detail?, skipSteps?: [stepId], stop?: true }], allowOther? }`.
`skipSteps` and `stop` stay inside the agent; events carry `id`, `label`, `detail` only.

Templates: any string in `args`, `result`, `text`, `receipt`, `approval.title` and a string `summary` may
quote `{argName}` (this step's args, after edits), `{stepId.argName}`, `{stepId.result.field}` and
`{answers.questionId}`. Unknown placeholders are left as written.

### Complete example: the refund desk

This is `refundDeskScript` from `genui/demo-script.js`, as shipped.

```js
export const refundDeskGoal = 'Camille Durand says her lamp arrived cracked (ticket #9912). Sort it out.';

export const refundDeskScript = {
  agent: 'Refund agent',
  estimate: { ms: 9000, cost: 0.08, currency: 'EUR' },
  budget: { limit: { cost: 0.5 }, currency: 'EUR' },
  approvalExpiryMs: 60000,
  preApproved: [], // e.g. ['email'] lets autonomy "alone" send the email without asking
  steps: [
    {
      id: 'history', label: 'Read order history', tool: 'orders.search', tier: 'read',
      targets: ['Camille Durand'], args: { customer: 'Camille Durand', limit: 12 },
      reason: 'To find the order this ticket is about',
      durationMs: 900, cost: 0.01,
      result: { orders: 12, match: 'order #4821', total: 84, currency: 'EUR', deliveredAt: '2026-12-09' },
      text: 'Found order #4821: a desk lamp, 84,00 €, delivered on 9 December. The ticket says it arrived cracked.',
    },
    {
      id: 'policy', label: 'Check refund policy', tool: 'policy.lookup', tier: 'read',
      targets: ['Refund policy v7'], args: { topic: 'Damaged on arrival' },
      durationMs: 700, cost: 0.01,
      result: { eligible: true, window: '30 days', rule: 'Damaged on arrival: full refund, no return needed under 100 €' },
    },
    {
      question: {
        id: 'compensation',
        prompt: 'The policy allows a full refund without a return. How should Camille be compensated?',
        options: [
          { id: 'refund', label: 'Refund to her card', detail: '84,00 €, arrives in 3 to 5 days' },
          { id: 'replace', label: 'Send a replacement instead', detail: 'No refund; I only label the ticket', skipSteps: ['refund', 'email'] },
        ],
        allowOther: true,
      },
    },
    {
      id: 'label', label: 'Label ticket as “Damaged item”', tool: 'tickets.label', tier: 'write',
      targets: ['Ticket #9912'], args: { ticket: 9912, label: 'Damaged item' },
      durationMs: 500, cost: 0.01,
      result: { labels: ['Damaged item'] },
      receipt: { action: 'Labelled ticket as “{label}”', target: 'Ticket #9912', href: '#ticket-9912', undoMs: 90000 },
    },
    {
      id: 'refund', label: 'Refund order #4821', tool: 'payments.refund', tier: 'costly', taskType: 'refund',
      targets: ['Camille Durand', 'order #4821'],
      args: { order: 4821, amount: 84, currency: 'EUR', reason: 'Damaged on arrival' },
      approval: {
        title: 'Refund {amount} € to Camille Durand',
        fields: [
          { name: 'amount', label: 'Amount (€)', type: 'number', min: 1, max: 84 },
          { name: 'reason', label: 'Reason shown to the customer', type: 'text' },
        ],
        expiresInMs: 60000,
      },
      onCancel: 'continue',
      durationMs: 1200, cost: 0.02,
      result: { refundId: 'rf_20931', amount: '{amount}', status: 'accepted' },
      receipt: { action: 'Refunded order #4821', target: 'Camille Durand · {amount} €', href: '#refund-rf_20931', noUndoReason: 'Refunds can be reversed by Finance only' },
    },
    {
      id: 'email', label: 'Email Camille Durand', tool: 'email.send', tier: 'costly', taskType: 'email',
      targets: ['camille.durand@example.com'],
      requires: ['refund'],
      args: {
        to: 'camille.durand@example.com',
        subject: 'Your refund for order #4821',
        body: 'Hello Camille, we are sorry the lamp arrived cracked. We have refunded {refund.amount} € to your card; it should arrive within 3 to 5 days. You can keep or recycle the lamp.',
      },
      approval: {
        title: 'Email Camille Durand: “{subject}”',
        fields: [
          { name: 'subject', label: 'Subject', type: 'text' },
          { name: 'body', label: 'Message', type: 'textarea' },
        ],
      },
      durationMs: 600, cost: 0.02,
      result: { messageId: 'msg_7741', delivered: true },
      receipt: { action: 'Emailed Camille Durand', target: '“{subject}”', noUndoReason: 'Sent emails can’t be recalled' },
    },
  ],
  summary: ({ steps }) => {
    const parts = ['Ticket #9912 is labelled “Damaged item”.'];
    if (steps.refund?.status === 'done') parts.push(`Order #4821 is refunded: ${steps.refund.args.amount} € to Camille Durand’s card.`);
    else parts.push('No refund was made.');
    parts.push(steps.email?.status === 'done' ? 'She has been told by email.' : 'No email was sent.');
    return parts.join(' ');
  },
};
```

What it does under `approve`: reads the history and streams a sentence, checks the policy, asks
the question, labels the ticket (receipt with a 90 s undo), asks approval for the refund (amount
and reason editable, 60 s), runs it, asks approval for the email (which quotes the amount actually
refunded), then streams the summary. If the refund is cancelled or expires, the email is skipped
(`requires`). Answering `replace` skips both.

## Transport (`transport.js`)

| Function | Notes |
|---|---|
| `connectStream(readable, store, { onError, map })` | `readable`: ReadableStream or async iterable of bytes or strings, NDJSON or SSE. Returns `{ done: Promise<{ events, sawEnd }>, close(), lastEventId }`. `store` may be a store or a function. |
| `connectSSE(url, store, { onError(err, info), onOpen, onState, map, headers, fetch, timers, retry: { baseMs = 500, maxMs = 15000, factor = 2, jitter = 0, maxAttempts } })` | fetch-based. Reconnects with backoff and `Last-Event-ID` until a terminal run event, `close()`, a 4xx (except 408, 429) or `maxAttempts`. Returns `{ close(), state, attempt }`; state `connecting`, `open`, `waiting`, `closed`. |
| `createLineParser(onEvent, onError)` | `{ push(text), flush(), lastEventId }`. |
| `backoffDelay(attempt, options)` | Delay in ms. |
| `toAgUi(event)` | **Array** of AG-UI events. |
| `fromAgUi(event)` | **Array** of kit events (stateless). |
| `createAgUiDecoder({ runId })` | `{ decode(event) -> kit events }`, stateful; use one per real AG-UI stream. |

`map` connects the two: `connectSSE(url, store, { map: createAgUiDecoder().decode })`.

### AG-UI mapping: unverified

**Written from memory of the AG-UI event names. Verify against the current spec before depending on it.**
In particular the interrupt shape (`RUN_FINISHED` with `outcome: 'interrupt'`), the `rawEvent` field and
the `TOOL_CALL_RESULT` fields are recollections, not checked.

| Kit | AG-UI |
|---|---|
| `run.started` | `RUN_STARTED` |
| `run.finished` | `RUN_FINISHED` (`result` = summary) |
| `run.failed` | `RUN_ERROR` (`message`) |
| `step.started` | `STEP_STARTED`, plus `TOOL_CALL_START` / `TOOL_CALL_ARGS` / `TOOL_CALL_END` when the event carries `tool` |
| `step.finished` | `TOOL_CALL_RESULT` (when there is a result or error), `STEP_FINISHED` |
| `text.delta` / `text.done` | `TEXT_MESSAGE_CONTENT` / `TEXT_MESSAGE_END` |
| `plan.proposed`, `receipt.created`, `budget.updated` | `STATE_DELTA` (`/plan`, `/receipts/-`, `/budget`) |
| `approval.requested`, `question.asked` | `RUN_FINISHED` with `outcome: 'interrupt'` |
| everything else | `CUSTOM` named `ux.<type>` |

`toAgUi` stores the original event in `rawEvent`, so `toAgUi` then `fromAgUi` is lossless (tested).
From a server that sends plain AG-UI the mapping is lossy: tier, autonomy, step status other than
done/failed and durations have no AG-UI field.

## Surface spec (`surface-spec.js`)

```js
{
  id: 'compensation', title: 'How should Camille be compensated?', root: 'root',
  components: [
    { id: 'root', type: 'card', title: 'Order #4821 arrived damaged', children: ['pick', 'actions'] },
    { id: 'pick', type: 'choice', name: 'compensation', label: 'Compensation', required: true,
      options: [{ id: 'refund', label: 'Refund to her card', detail: '84,00 €' }, { id: 'credit', label: 'Store credit' }] },
    { id: 'actions', type: 'button-row', actions: [{ id: 'confirm', label: 'Use this option', primary: true }, { id: 'later', label: 'Decide later' }] },
  ],
  data: { order: { total: '84,00 €' } },
}
```

| Type | Props (`*` required, `~` also accepts `{ "path": "/pointer" }`) |
|---|---|
| `text` | `text`*~, `tone`: default, muted, strong |
| `heading` | `text`*~, `level`: 2, 3, 4 |
| `list` | `items`*~ (strings), `ordered` |
| `key-value` | `items`*~: `[{ label, value~ }]` |
| `table` | `columns`*: `[{ key, label, type?: text\|number\|money\|date, currency?, sum? }]`, `rows`*~, `caption`, `name`, `selectable`, `rowKey` |
| `card` | `children`* (ids), `title`~. The only container. |
| `divider` | none |
| `badge` | `kind`*: tier, status; `value`*~ (tier: read, write, costly; status: pending, running, waiting, done, failed, skipped, undone, info); `label` |
| `choice` | `label`*, `options`*: `[{ id, label, detail? }]`, `name`, `multiple`, `required`, `value` |
| `form` | `fields`*: `[{ name, label, type, required?, hint?, options?, min?, max?, step?, maxLength?, autocomplete?, value? }]`, `name`, `label`. Field types: text, email, number, textarea, select, date, checkbox |
| `button-row` | `actions`*: 1 or 2 of `{ id, label, primary? }`, at most one primary |
| `image` | `src`* (https, or base64 png/jpeg/gif/webp data URL), `alt`*, `width`, `height` |
| `progress` | `value`*~, `label`*, `max` |

| Function | Returns |
|---|---|
| `validateSurface(spec, { imageHosts? })` | `{ ok, errors: [{ code, path, message }], warnings: string[] }` |
| `applyDataPatch(data, patch)` | `{ ok, data, errors }`. Ops: `set` (also `add`, `replace`), `append`, `remove`, each `{ op, path, value }`. Atomic, immutable. |
| `resolvePointer(data, '/a/b/0')` | Value or `undefined`. |
| `resolveSurface(spec, data?)` | Tree `{ id, type, ...props, children }` with bindings resolved. |
| `checkImageUrl(src, options)`, `hostileReason(string)` | Error text / `'markup'`, `'script'` or `null`. |

Error codes: `unknown-type`, `unknown-prop`, `missing-prop`, `bad-type`, `bad-value`, `bad-id`,
`duplicate`, `too-many` (over 200 components, 2 actions, 500 rows…), `too-deep` (over 6 levels),
`too-long`, `bad-ref`, `cycle`, `shared-child`, `orphan`, `url-not-allowed`, `markup`, `script`,
`forbidden-key` (`__proto__`, `prototype`, `constructor`), `bad-binding`, `bad-patch`.

Strings are refused when they contain a tag (`<b`, `</`, `<!`), an HTML entity, an inline event
handler or a `javascript:` / `vbscript:` / `data:text/html` URL. Rendering escapes everything in any
case. Known false positive: text such as `a<b` with no space is refused.

## Elements

### `<vg-surface>`

| Prop | Type | Meaning |
|---|---|---|
| `spec` | Object | The surface description. |
| `image-hosts` | Array | Allowed image hosts (https). Empty: any https host. |
| `fallback-text` | String | Shown when the spec is refused. |
| `submitted` | Boolean, reflected | True once an action was sent. |

| Event | Detail |
|---|---|
| `vg-surface-submit` (cancelable) | `{ surfaceId, actionId, data }`. `preventDefault()` keeps the surface editable. |
| `vg-surface-invalid` | `{ surfaceId, errors }` |

Methods: `patchData(patch)`, `collect()` -> `{ data, lines }`, `reset()`; getters `validation`, `data`.

- `data` is keyed by each component's `name` (or id): choice -> option id or ids; form -> `{ field: value }`; selectable table -> row keys.
- The primary action (or a lone action) validates and carries the data. A secondary action sends `data: {}`.
- `vg-choice-change`, `vg-form-*` and `vg-table-*` from inside a surface do not leave it.
- Keyboard: native controls; after a failed submit focus goes to the form's error summary or the choice group; after a submit, to the read-only summary.

### `<vg-choice>`

| Prop | Type | Meaning |
|---|---|---|
| `label`, `name`, `hint` | String | Legend, key, help text. |
| `options` | Array | `[{ id, label, detail? }]` |
| `multiple`, `required`, `disabled` | Boolean | |
| `value` / `values` | String / Array | Selected id (single) / ids (multiple). |

Event: `vg-choice-change { name, value }`. Methods: `validate()` -> boolean, `focusFirst()`; getters
`selected`, `selectedLabels`.

Keyboard: native radio group (arrows move and select) or checkboxes (Space).

### `<vg-form>`

| Prop | Type | Meaning |
|---|---|---|
| `fields` | Array | See the `form` row above. |
| `values` | Object | Initial values by name. |
| `label`, `name`, `submit-label` | String | |
| `embedded` | Boolean | No button, no submit on Enter. |
| `disabled` | Boolean | |

Events: `vg-form-submit { name, values }`, `vg-form-invalid { name, errors: [{ name, label, message }] }`.
Methods: `submit()`, `validate({ focus })` -> `{ ok, errors }`, `getValues()`, `describe()`, `reset()`, `focusError()`.
Also exported: `fieldError(field, raw)`, `parseNumber(raw)`.
Fields are required only with `required: true`; the others are marked "(optional)". Numbers use a
text input with `inputmode="decimal"` and accept a comma.

### `<vg-data-table>`

| Prop | Type | Meaning |
|---|---|---|
| `columns` | Array | `[{ key, label, type?, currency?, sortable?: false, sum? }]` |
| `rows` | Array | Row objects. |
| `row-key` | String | Default `id`. |
| `caption`, `empty-text` | String | |
| `selectable` | Boolean | |
| `selected` | Array | Selected keys. |
| `sort-key`, `sort-dir` | String | `asc`, `desc`. |
| `max-height` | Number | px; 0 grows with the rows. Default 360. |
| `chunk` | Number | Rows per slice. Default 60. |

Events: `vg-table-sort { key, dir }`, `vg-table-select { keys, rows }`. Getter `selectedKeys`.

Keyboard: header buttons sort (asc, desc, none); checkboxes select; the scroll box is focusable and
scrolls with the arrow keys; edge buttons scroll sideways.

### `<vg-host-card>`

| Prop | Type | Meaning |
|---|---|---|
| `heading`, `app` | String | The job, and where the card comes from. |
| `state` | String, reflected | `idle`, `working`, `done`, `failed`. |
| `status-text` | String | The status line. |
| `actions` | Array | `[{ id, label, primary?, danger? }]`, two at most. |
| `facts` | Array | `[{ label, value }]`: key/value lines drawn above the slot, in the same look as `<vg-approval>`'s argument list. |
| `tier` | String | `read`, `write`, `costly`: tier of the primary action. Shows the tier mark and the coloured edge. Once `done`, a costly mark reads "Needed approval", never "Needs approval". |
| `consequence` | String | What pressing the primary action costs. A `costly` card without one says "This cannot be undone from here once it runs." |
| `enforced-by` | String | Who refuses the action without approval; adds the "Enforced by ..." line under the actions. |
| `dev` | Boolean | Development aid: write rule violations in the card. |

Slot: default, the card body. Events: `vg-card-action { id }`, `vg-card-violation { violations }`.
Property `violations` (strings). A third action, a second text input, tabs or a scrolling region
in the slot are recorded in `violations` and announced by the event; the card **never writes to the
console** (it used to `console.warn`); set `dev` to see them in the card. Only the third action is actually removed. Actions are inert while
`working` and hidden when `done`. The consequence and enforcement lines show only while an action
is still on offer.

`genui/mcp-app-example.html` shows such a card as an MCP App would embed it. Its `ui://`
declaration and postMessage method names are **written from memory and unverified**.

### `<vg-run-inspector>`

| Prop | Type | Meaning |
|---|---|---|
| `store` | Object (property) | A run store. |
| `height` | Number | Pane height in px. Default 300. |
| `follow` | Boolean | Keep the newest event in view. Default true. |

Event: `vg-inspect { state, index, live }` when the slider moves or "Live" is pressed.

Keyboard: Up/Down/Home/End move through the log; the slider is a native range input.
If the log was capped (`logDropped > 0`) replay is partial and the header says so.

### `<vg-run-debug>`

A plain view of a whole run state for docs and debugging; not the product UI.
Props: `store` or `state` (properties). Event: `vg-debug-command` with
`{ type: 'approve', id, decision, args? }`, `{ type: 'answer', id, optionId?, text? }`,
`{ type: 'plan', decision }` or `{ type: 'undo', id }`.

## Files

`_icons.js` holds one extra glyph (`sort`) the core set lacks. `_util.js` fixes the print format of
machine data for this library: `formatAmount` ("84,00 €", always two decimals; core `formatMoney`
rounds to whole units from 10 up, so it is not used for amounts that will be refunded),
`formatClockTime` ("14:02", the core `formatTime` with the kit locale) and `formatBudget`.
