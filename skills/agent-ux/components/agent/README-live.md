# Agent library, part one: before it acts, while it works

Eleven components. Import them all with `agent/index-live.js`, or one file at a time.
Docs and live examples: `docs/index.html?lib=agent` (one page per part, `docs/c.html?c=<tag>`). Pure logic and its tests: `agent/_live-util.js`, `tests/agent-live.test.mjs`.

Object and array props accept a JS property or a JSON attribute. Every event bubbles and is composed.
A **cancelable** event announces a change the host may refuse: call `preventDefault()` and the component stays as it was.

Handler names inside these components all start with `on` followed by the component's word (`onPlanSave`, `onCallToggle`).
This is deliberate: the core's event delegation walks the whole composed path, so a nested component that used a short
name such as `toggle` or `remove` would also trigger a same-named method on any kit element around it.

## One vocabulary for tiers and waiting: `_tiers.js`

Every component in `agent/` takes its tier words from `agent/_tiers.js` (pure, importable in node), not from the core:

| Tier | `label` (default) | `ran` (on something that already ran) | `short` (for hosts that lack room) |
|---|---|---|---|
| `read` | Read only | Read only | Read |
| `write` | Reversible | Reversible | Reversible |
| `costly` | Needs approval | Needed approval | Approval |

`tierLabel(tier, { ran })` returns the word; `hasRun(status)` is true for done, failed and undone. A done receipt therefore
reads "Done · Needed approval", never "Done · Approval". The library itself never uses `short`.
Between the yes and the end, a costly step says what became of the approval (`stepTierLabel(step, approvals)`): "Approved by you"
until it starts, "With your approval" while it runs. A step in progress never carries a past tense.
Waiting for the user is always "Waiting for you" (`WAITING_SHORT`), or the longer `WAITING_ON[kind]`:
"Waiting for your approval", "Waiting for your answer", "Plan waiting for your review", "Waiting for you: limit reached",
"Failed, waiting for your decision". It is drawn in the costly colour everywhere, task board included.

Durations use one format, `formatSpan(ms)` from `_live-util.js` ("7 s", "2 min 12 s", "5 min", "1 h 05 min"), for ticking
and finished values alike: track, steps, tool call, run controls, budget.

## Before it acts

### `<vg-plan>`

| Prop | Type | Meaning |
|---|---|---|
| `plan` | Plan | `{ id, goal, steps: Step[], estimate?: { ms, cost, currency } }` |
| `decided` | `''` \| `'go'` \| `'manual'` | Once set the card is a read-only record of the choice |
| `editing` | Boolean | Edit mode is on |
| `run-label` | String | Label of the primary button, default "Run plan" |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-plan-decide` | `{ decision: 'go' \| 'edit' \| 'manual', plan }` | yes |

`edit` is emitted when the user saves an edited plan (the detail carries the new plan); the card then shows it and still waits for `go` or `manual`.
The line "2 steps need your approval" is derived from the tiers of the steps.

Keyboard: Tab through the three exits. In edit mode each step has two labelled fields and Move up, Move down, Remove buttons;
focus stays on the step that moved, and goes to the neighbouring step after a removal. Save with an empty label moves focus to that field.

### `<vg-approval>`

| Prop | Type | Meaning |
|---|---|---|
| `approval` | Approval | `{ id, title, tier, tool, args, fields?, expiresAt, status }`, plus optional `toolLabel` (the tool in the user's words) and `consequence` (one sentence on what cannot be undone) |
| `enforced-by` | String | Who refuses the action without this approval: "Finance API" |
| `approve-label` | String | Label of the approve button, default "Approve" |
| `currency` | String | ISO code of money arguments, default EUR; `approval.currency` wins. An argument is money when its field has `format: 'money'`, or its key is `amount`, `price`, `cost`, `total`, `fee`, `refund`, `subtotal` or `balance` with a numeric value; it then reads "84 €" in the kit locale |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-approval-resolve` | `{ id, decision: 'approve' \| 'edit' \| 'cancel' \| 'expired', args }` | yes, except `expired` |

`fields` (`{ name, label, type: 'text'|'number'|'textarea'|'select', options?, required?, min?, max?, maxLength? }`) decide which arguments Edit opens.
Submitting the form without a change resolves as `approve`.
At `expiresAt` the card becomes `expired`, its buttons are disabled and it says "Expired, ask the agent to request it again".
The line under the title is `toolLabel` when the host gives one. Without it there is no subtitle: the tool id is never
turned into words ("Payments refund"); it appears only under "Technical details".

Keyboard: Tab to Approve, Edit, Cancel; Enter in a field submits, and the first invalid field takes focus; "Technical details" is a
native disclosure. The countdown is not a live region; one polite announcement is made 30 seconds before expiry, and every
outcome is announced.

### `<vg-autonomy>`

| Prop | Type | Meaning |
|---|---|---|
| `tasks` | Array | `[{ id, label, tier, level, maxLevel?, lockReason? }]`, level is `watch` \| `propose` \| `approve` \| `alone` |
| `compact` | Boolean | Read-only one-line form |
| `task-id` | String | In compact form, show only this task |
| `heading` | String | Heading of the table |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-autonomy-change` | `{ taskId, level, previous }` | yes |

A costly task stops at `approve` unless `maxLevel` says otherwise; the row explains why (`lockReason`).

Keyboard: each row is a radio group with one tab stop. Left/Up and Right/Down move and select, skipping locked levels and wrapping; Home and End jump to the ends.

### `<vg-scope>`

| Prop | Type | Meaning |
|---|---|---|
| `scope` | Object | `{ can: [{ label, detail, icon }], cannot: [{ label, detail }], memory: [{ id, text, source, at }] }` |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-memory-edit` | `{ id, text, previous }` | yes |
| `vg-memory-forget` | `{ id, item }` | yes |

Keyboard: Edit opens a labelled text area (Escape cancels, focus returns to Edit). Forget asks once in place, with focus on Keep; Escape keeps.

### `<vg-clarify>`

| Prop | Type | Meaning |
|---|---|---|
| `question` | Object | `{ id, prompt, why?, options: [{ id, label, detail?, recommended? }], allowOther?, recommended? }` |
| `answer` | Object | `{ optionId }` or `{ text }`; once set the card is read-only |
| `handed-off` | Boolean | Read-only "handed off" state |
| `handoff` | Boolean | Offer "Hand off to a person" (default true; `handoff="false"` hides it) |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-clarify-answer` | `{ id, optionId? , text? }` | yes |
| `vg-handoff` | `{ id, prompt }` | yes |

`question.recommended` (an option id) or `recommended: true` on one option preselects it and marks it "Recommended".
With no recommendation nothing is preselected and "Answer" is disabled, with the hint "Choose an option first", until a choice is made.

Keyboard: native radio group (arrows move and select), Enter submits, "Something else" reveals a labelled text area.

## While it works

### `<vg-run-track>` (the signature element)

| Prop | Type | Meaning |
|---|---|---|
| `steps` | Step[] | In run order |
| `selected` | String | id of the selected step |
| `density` | `auto` \| `full` \| `mid` \| `lean` \| `dense` | Auto gives up detail in steps, by room per station: `full` (104px and more: name on two lines, tier), `mid` (72px: name on one line, tier), `lean` (52px: number and duration only), `dense` (number only). The shown level is the `data-d` attribute of the track and the `shownDensity` getter |
| `blocked` | String | The run is held for the user although no step is `waiting`: `question`, `plan`, `budget`, `approval`, or your own words. The header then reads "Waiting for your answer" (and so on) in the costly colour instead of "Up next", and the next station is drawn held |
| `names` | `current` \| `all` | Captions in the compact densities: `current` (default) names only the current station, `all` keeps a short name under every station |
| `approvals` | Approval[] or `{ byId, order }` | Approvals already resolved (matched on `approval.stepId`), so an approved step says "Approved by you" until it starts and "With your approval" while it runs. A step may carry it itself as `step.approval: 'approved' \| 'edited'` |
| `legend` | `auto` \| `off` | `auto` shows one quiet row with only the tiers this run uses, plus "Failed" when a step failed. `off` removes the row (use it when several tracks share a screen) |
| `label` | String | Name of the run, used in the accessible name of the list |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-step-select` | `{ stepId }` (`null` when the selection is cleared) | no |

Reading the line: round station = read or reversible, diamond = needs approval; hollow = not started, ring going out = running,
filled with a check = done, cross = failed, dashed = skipped, second outline with a pause mark = waiting for approval.
A failed station differs by treatment, not by colour alone: it is hollow with a heavy border, the line stops at a bar right after it and is dashed beyond.
The travelled part of the line is drawn in one piece, without a transition, so it can never be caught half drawn.
A finished run says it once: "Finished" and "All 5 steps done" (or "3 of 5 steps done, 2 skipped"), with the total time.
The tier is also written under each station, so colour and shape are never the only signal.
When the line is wider than its box it scrolls sideways and keeps the current station in view.

Keyboard: one tab stop; Left/Right (or Up/Down), Home, End move between stations; Enter or Space selects.

Accessibility: the text equivalent is an ordered list whose items are named "Step 3 of 7, running: Draft the reply. Reversible."; a change of the current step is announced politely.

### `<vg-steps>`

| Prop | Type | Meaning |
|---|---|---|
| `steps` | Step[] | In run order |
| `selected` | String | id of a step to open and mark |

| Event | Detail |
|---|---|
| `vg-step-toggle` | `{ stepId, open }` |

Slots: `step-<id>` replaces the generated `<vg-tool-call>` of that step. Method: `follow()` lets the list follow the run again.
Sections follow the plan order and say what happened: "Done", "Now" (running or waiting), "Failed", "Skipped", "Next",
and "Not run" for what is left after a failure. A failed or skipped step is never counted as done (`groupSteps(steps)`).
Runs of fewer than 8 steps never fold. Longer ones keep the last 3 finished steps and the next 6, and fold the rest
behind "Show N earlier steps" / "Show N later steps" only when at least 3 rows are saved (`foldSteps(steps)`).
The running, waiting and failed steps open by themselves, to a plain summary (why, the error, what is held) with a
"Technical details" button: the tool id, arguments and result are one click away. A step the user opens, or one opened
through `selected`, shows its tool call at once.

Keyboard: each step header is a button (Enter or Space opens it).

### `<vg-tool-call>`

| Prop | Type | Meaning |
|---|---|---|
| `call` | Step | The whole call; the attributes below override single fields |
| `label`, `tool`, `tier`, `status`, `duration-ms`, `args`, `result`, `error` | | The same fields one by one |
| `open` | Boolean | Details shown |
| `embedded` | Boolean | Details only, always open (used inside `<vg-steps>`) |

| Event | Detail |
|---|---|
| `vg-tool-call-toggle` | `{ open, tool }` |
| `vg-copy` | `{ what: 'args' \| 'result', text }` |

Values print as a tree: nested objects indent, short lists of plain values stay on one line, strings over 160 characters and lists over 20 items fold behind a button.

Keyboard: the header is a button; Copy and "Show all" are buttons.

### `<vg-run-controls>`

| Prop | Type | Meaning |
|---|---|---|
| `status` | `running` \| `waiting` \| `paused` \| `stopping` \| `stopped` \| `finished` | `waiting`: the run is held for the user and no clock ticks |
| `waiting-on` | String | With `status="waiting"`, what is waited for: `approval`, `question`, `plan`, `budget`, `failure`, or your own words |
| `label` | String | What is running |
| `partial-note` | String | What stopping does to partial work, shown before the user confirms |
| `elapsed` | Number | Time so far in ms (the host updates it) |
| `started-at` | ms or ISO | Alternative to `elapsed`: the clock ticks by itself while running |
| `sticky` | Boolean | Stick to the bottom of the scrolling area |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-run-pause` | `{}` | yes |
| `vg-run-resume` | `{}` | yes |
| `vg-run-stop` | `{ reason: 'user', partialNote }` | yes |

After an accepted stop the bar shows `stopping`; the host sets `stopped` when the run has really ended.

Keyboard: Stop opens the confirmation in place with focus on "Keep running"; Escape keeps running and returns focus to Stop.

### `<vg-budget>`

| Prop | Type | Meaning |
|---|---|---|
| `spent` | Object | `{ ms, cost }` |
| `limit` | Object | `{ ms, cost }`; 0 or missing means no limit on that meter |
| `currency` | String | ISO code, default EUR |
| `extend-ms`, `extend-cost` | Number | Size of one extension, default 5 min and 2 |
| `stopped` | Boolean | Set once the user chose "Stop here" |
| `finished` | Boolean | The run is over: figures read "took" and "came to", meters say what share of the limit was used (never "left"), and a reached limit asks nothing |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-budget-extend` | `{ kind: 'time' \| 'cost', by, limit }` | yes |
| `vg-run-stop` | `{ reason: 'budget' }` | yes |

Only a value with a limit gets a meter. A value without one is a single line ("Time 7 s so far · No limit set"); with no
limit at all the component is one line ending in "No limits set for this run".

Accessibility: each meter has `role="meter"`. Crossing 80% is announced politely once, reaching the limit assertively once.

### `<vg-rationale>`

| Prop | Type | Meaning |
|---|---|---|
| `because` | String | The cause, read after "Because" |
| `did` | String | The action, read after "I" |
| `quote` | String | The user's own words it rests on |
| `quote-by` | String | Who said it and when |
| `confidence` | `high` \| `medium` \| `low` | Words plus a three-segment mark; low adds "Check this" |

Slot: default, for a follow-up action. No events, not interactive.
