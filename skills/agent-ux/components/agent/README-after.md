# Agent library, part 2: after it acted, and outside the transcript

```html
<script type="module" src="agent/index-after.js"></script>
```

`index-after.js` registers every tag below plus `<vg-receipt>`. Pure logic (grouping, counts, readings,
formatters) lives in `_after-util.js` and is tested by `tests/agent-after.test.mjs`.
Object and array props accept a JS property or a JSON attribute. All events bubble and are composed;
a **cancelable** event applies its change only if no listener called `preventDefault()`.

## `<vg-timeline>` Activity timeline

| Prop | Type | Default | |
|---|---|---|---|
| `receipts` | `Receipt[]` | `[]` | `{ id, action, target, tier, status, at, agent, href?, undoUntil?, noUndoReason?, attempted?, edited? }` |
| `pending` | `Pending[]` | `[]` | What waits for the user that no receipt records: `[{ kind: 'approval' \| 'question' \| 'plan' \| 'failure', label: 'Camille Durand: approval needed' }]` |
| `filters` | `auto` \| `always` \| `never` | `auto` | Search field and filter chips. `auto` shows them from 8 receipts |
| `since` | ms or ISO string | | When the user left. Everything after it is one group, "While you were away". |
| `gap` | number | `30` | Minutes without activity that start a new group |
| `chunk` | number | `50` | Receipts rendered at first and per "Show more" |
| `order` | `newest` \| `oldest` | `newest` | |
| `label` | string | `Activity` | Heading |

| Event | Detail | |
|---|---|---|
| `vg-undo` | `{ id, receipt, action, target }` | Bubbled from the receipt, with the receipt added. Cancelable: prevent it and the receipt stays Done. |
| `vg-open` | `{ href }` | Bubbled from the receipt. Cancelable. |
| `vg-timeline-filter` | `{ statuses, tiers, query }` | After any filter change |

The summary states what waits first: "Waiting for you: <label>" for one pending item, "N things are waiting for you" with
the list for more. The green "Nothing needs your attention" shows only when `pending` is empty and no receipt is failed
or running; it is also said in the empty state. Tier chips and tags use the vocabulary of `_tiers.js` (see README-live.md).

Receipt fields, also props of `<vg-receipt>` (`attempted`, `edited`, both strings):
- `attempted`: what was tried, for a failed receipt, e.g. "Refund order #4907: refused, the card has expired". It replaces
  the past-tense `action` as the title. Without it a failed receipt reads "Not done: <action>".
- `edited`: what the operator changed before approving, e.g. "amount (€): 84 → 60". Shown as "Edited by you: amount (€): 84 → 60".
  An array of strings is joined with commas.

A done receipt's left edge is the soft tint of its tier; only a failed receipt has a red edge.

Keyboard: filter chips are toggle buttons (`aria-pressed`), Space or Enter. Escape in the search field clears it.
"Show 50 more" moves focus to the first receipt it added. Result counts are announced.

## `<vg-evidence>` Evidence behind a result

| Prop | Type | Default | |
|---|---|---|---|
| `evidence` | object | | `{ claim, facts: [{ text, sourceIds }], assumptions: [{ text }], sources: Source[] }` |
| `limit` | number | `4` | Facts shown before "Show more" |
| `rerunning` | boolean | `false` | Set by the component when a re-run is accepted; the host sets it back |

| Event | Detail | |
|---|---|---|
| `vg-evidence-challenge` | `{ text, claim }` | Cancelable. Sent from the inline form; an empty text is refused in place. |
| `vg-evidence-rerun` | `{ claim }` | Cancelable |

Keyboard: in the challenge field, Escape cancels and returns focus to Challenge; Ctrl or Cmd + Enter sends.
A fact whose `sourceIds` match no source is marked "No source".

## `<vg-source>` One source

| Prop | Type | Default | |
|---|---|---|---|
| `source` | `Source` | | `{ id, title, url?, kind: 'doc'\|'web'\|'record'\|'file'\|'tool', snippet?, retrievedAt? }` |
| `index` | number | `0` | Citation number shown in front; 0 hides it |
| `compact` | boolean | `false` | One-line row, no snippet |
| `bare` | boolean | `false` | No frame (inside a popover or a list that already has one) |

| Event | Detail | |
|---|---|---|
| `vg-source-open` | `{ source }` | Cancelable: prevent it to route the link yourself |

The link opens in a new tab with `rel="noopener noreferrer"`. Only `http(s)`, `mailto` and same-page addresses
are followed; anything else is shown as text with "Link not opened".

## `<vg-citation>` Inline citation marker

| Prop | Type | Default | |
|---|---|---|---|
| `index` | number | `1` | Number in the marker |
| `source` | `Source` | | Shown in the popover as a `<vg-source>` |
| `open` | boolean | `false` | Popover shown (reflected) |

| Event | Detail |
|---|---|
| `vg-citation-toggle` | `{ open, index, source }` |

Keyboard: the marker is a button. Enter, Space or click toggles; keyboard focus opens; Escape closes and keeps
focus on the marker; Tab moves into the card's link; leaving the marker and card closes. The popover uses the
top layer (`popover="manual"`) and is placed under the marker, or above when there is no room. It starts 12px left of its
marker and stays inside the block of text the citation sits in (its parent element) and inside the viewport; the
position follows scrolling and resizing while it is open (`placeCard()`).

## `<vg-failure>` Failure as a state

| Prop | Type | Default | |
|---|---|---|---|
| `failure` | object | | `{ title, error: string \| { message, detail?, code? }, done: [labels], notDone: [labels], canResume, canRetry, canHandoff?, retryFrom?, retryLabel? }` |
| `state` | `''` \| `resuming` \| `retrying` \| `handed-off` | `''` | Set by the component when the host accepts an action; the host resets it |

| Event | Detail | |
|---|---|---|
| `vg-run-resume` | `{ fromStep, label }` | Cancelable. `fromStep` is the first step not done. |
| `vg-run-retry` | `{ fromStep, label }` | Cancelable. `fromStep` is the step the retry starts from (see below); it was always 1 before. |
| `vg-handoff` | `{ title, done, notDone, error }` | Cancelable |

The retry button says what it will do (`retryPlan(failure)`): "Retry step 4" when finished steps are kept and Resume is
not offered; "Start over from step 1" when Resume is offered beside it; "Retry from step 1" or "Retry" when nothing ran.
The host can decide: `retryFrom` (1-based step, clamped to the failed step) and `retryLabel` (the exact button text).

`error.message` is the cause in plain words; `error.code` and `error.detail` go in the "Technical detail" disclosure.

## `<vg-checkpoint>` Restore point

| Prop | Type | Default | |
|---|---|---|---|
| `checkpoint-id` | string | | Sent back in the event |
| `label` | string | | "Before sending replies" |
| `at` | ms or ISO string | | |
| `restores` | number | `0` | How many things restoring puts back |
| `unit` | string | `file` | What is restored: file, record, draft |
| `discards` | number | `0` | Later steps thrown away |
| `detail` | string | | Replaces the computed summary |
| `status` | `available` \| `current` \| `restored` | `available` | |

| Event | Detail | |
|---|---|---|
| `vg-checkpoint-restore` | `{ id, label, restores, discards }` | Cancelable. Fired after the inline confirmation. |

Keyboard: Restore opens the confirmation in place and focuses "Keep as is"; Escape backs out; focus returns to Restore.

## `<vg-handoff>` Hand-off to a person

| Prop | Type | |
|---|---|---|
| `handoff` | object | `{ to: { name, role? }, reason, context: [{ id, label, detail?, included?, required? }], status: 'draft'\|'requested'\|'picked-up'\|'cancelled', requestedAt?, pickedUpBy?, pickedUpAt? }` |

| Event | Detail | |
|---|---|---|
| `vg-handoff-context` | `{ included: [ids] }` | A checklist item was ticked or unticked |
| `vg-handoff-request` | `{ to, reason, included }` | Cancelable. Status becomes `requested`. |
| `vg-handoff-cancel` | `{ to }` | Cancelable. Status becomes `cancelled`. |

The host moves it to `picked-up` by assigning a new `handoff` object. Checklist items are native checkboxes;
`required` items are always sent and cannot be unticked.

## `<vg-taskboard>` Tasks outside the transcript

| Prop | Type | Default | |
|---|---|---|---|
| `tasks` | array | `[]` | `{ id, title, owner: { name, kind: 'agent'\|'person' }, status: 'queued'\|'running'\|'needs-you'\|'done'\|'failed', updatedAt, progress?, tier? }` |
| `selected` | string | | Id of the selected task (reflected) |
| `limit` | number | `8` | Rows per group before "Show more" |
| `label` | string | `Tasks` | Heading |

| Event | Detail | |
|---|---|---|
| `vg-task-select` | `{ id, task }` | Cancelable |

Groups are ordered Needs you, Failed, Running, Queued, Done; most recently updated first inside a group.

Keyboard: one row is in the tab order (roving tabindex). Up and Down move between rows across groups, Home and End
jump to the first and last, Enter or Space selects. The selected row carries `aria-current`.

## `<vg-subagent>` and `<vg-subagent-group>`

| Prop (`vg-subagent`) | Type | Default | |
|---|---|---|---|
| `agent` | object | | `{ id, role, task, status: 'queued'\|'running'\|'waiting'\|'done'\|'failed', step?, stepIndex?, stepCount?, startedAt?, elapsedMs?, tokens?, cost?, currency?, error?, steps?: [{ label, status, durationMs? }] }` |
| `compact` | boolean | `false` | One-line row; the row is the toggle |
| `open` | boolean | `false` | Last steps shown (reflected) |
| `last` | number | `5` | How many of the last steps to list |

| Prop (`vg-subagent-group`) | Type | Default | |
|---|---|---|---|
| `agents` | array | `[]` | Same objects; each renders as a compact row |
| `label` | string | `Sub-agents` | What was delegated |

| Event | Detail |
|---|---|
| `vg-subagent-toggle` | `{ id, open }` |

Elapsed time ticks every second while `status` is `running` and `startedAt` is set; pass `elapsedMs` for a fixed value.

## `<vg-queue>` Messages sent while the agent was busy

| Prop | Type | |
|---|---|---|
| `items` | array | `[{ id, text }]` in sending order |
| `busy-with` | string | Shown in the heading: "matching the bank refunds" |

| Event | Detail | |
|---|---|---|
| `vg-queue-change` | `{ items, reason: 'move'\|'edit'\|'remove'\|'send-now', id, from?, to? }` | Cancelable for move, edit and remove |
| `vg-queue-send-now` | `{ id, text }` | Cancelable. The item leaves the queue when accepted. |

Keyboard: every control is a button. Move up and down keep focus on the moved item. In the edit field Enter saves,
Shift + Enter adds a line, Escape cancels. Saving an empty message removes it. After a removal focus goes to the neighbour.

## `<vg-context-meter>` Context window usage

| Prop | Type | Default | |
|---|---|---|---|
| `usage` | object | | `{ total, categories: { system, tools, conversation, files } }` in tokens |
| `threshold` | number | `0.8` | Share of the window from which compacting is offered |
| `compacting` | boolean | `false` | Set when the host accepts; the host sets it back with the new `usage` |

| Event | Detail | |
|---|---|---|
| `vg-context-compact` | `{ used, total, conversation }` | Cancelable |

Levels: below the threshold, at or above it (warning), 95% and above (full).

Accessibility: the bar is `role="meter"` with `aria-valuetext` such as "171k of 200k tokens used, 86%". The breakdown
table is in a native disclosure.

## `<vg-trust-metrics>` Trust measures

| Prop | Type | Default | |
|---|---|---|---|
| `metrics` | object | | `{ period, runs, plans: { proposed, acceptedUnchanged, trend? }, undo: [{ type, actions, undone }], undoTrend?, escalations: { total, succeeded, trend? }, stops: { runs, stopped, trend? }, why: { runs, requests, trend? } }` Trends are numbers, oldest first. |
| `flag-at` | number | `0.15` | Undo share from which a task type is flagged (with at least 5 actions) |

| Event | Detail |
|---|---|
| `vg-autonomy-review` | `{ type, actions, undone }` from the Review button of a flagged type |

Each measure shows a figure, a sparkline, the good direction and a plain reading. Missing sections are skipped.

Accessibility: the figure is `aria-hidden`, because the reading says the same thing in words.

## Helpers in `_after-util.js`

`originOf(url)`, `safeHref(url)`, `formatTokens(n)`, `groupReceipts()`, `filterReceipts()`, `filterCounts()`,
`timelineSummary(receipts, now, pending)`, `normalizePending()`, `showFilters(mode, count)`, `receiptWording()`, `editedNote()`, `retryPlan()`, `placeCard()`, `tierLabel()`, `awaySummary()`, `groupSummary()`, `noMatchLabel()`, `groupTasks()`, `contextBreakdown()`,
`trustRows()`, `trendReading()`, `sparkPoints()`, `undoFlag()`, `restoreSummary()`, `moveItem()` and the shared
stylesheet `afterStyles()`.
