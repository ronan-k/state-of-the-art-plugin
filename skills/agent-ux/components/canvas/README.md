# canvas

The work surface beside the conversation. What the agent produces lives here as an artifact
a person can inspect, correct and accept piece by piece, instead of scrolling text.

```js
import '../canvas/index.js';            // registers the nine elements
import { diffWords, accept } from '../canvas/index.js';   // DOM-free logic is re-exported
```

Nothing here sends, writes or restores by itself. Costly actions only emit an event; the host
routes it through an approval. Agent replies are always supplied by the host.

## Logic (no DOM, tested in `tests/canvas.test.mjs`)

| File | Exports |
|---|---|
| `diff.js` | `splitLines`, `splitWords`, `diffTokens`, `diffLines`, `diffWords`, `tidyWords`, `patch`, `buildBlocks`, `resolveBlocks`, `pairRows`, `diffStats`, `summarize`, `summarizeShort`. Myers O(ND) with prefix/suffix trim; the search is bounded (`maxD`), and falls back to remove-all/add-all on huge unrelated inputs, so the result is always correct but not always minimal. |
| `suggestions.js` | `createDoc`, `accept`, `reject`, `acceptAll`, `rejectAll`, `undo`, `redo`, `canUndo`, `canRedo`, `conflicts`, `overlaps`, `counts`, `reviewLabel`, `segments`, `paragraphs`, `get`, `rangeOf`. Immutable state; accepting rebases later ranges and rejects pending suggestions that overlapped (`supersededBy`). |
| `versions.js` | `createHistory`, `addVersion`, `getVersion`, `currentVersion`, `select`, `step`, `restore` (adds a version, never deletes), `compare`, `changeSummary`, `authorLabel`, `describe`. |
| `record.js` | `flatten` (dotted paths), `formatValue`, `labelFor`, `diffRecord`, `recordCounts`, `recordSummary`, `recordHeadline` (the total is always the number of rows listed), `resolveRecord`. |
| `email.js` | `isValidEmail`, `parseAddress`, `parseRecipients`, `addRecipients`, `invalidRecipients`, `sendLabel`, `editedFields`, `sendBlocker`, `formatBytes`. |
| `split.js` | `clampSplit`, `splitBounds`, `splitKey`, `isStacked`; checklist reducers `changedSince`, `setItemStatus`, `setItemOwner`, `addItem`, `progressLabel`. |
| `_util.js` | Internal: extra icons (`cicon`), `marks()` word-diff markup, shared change styles. |

## `<vg-artifact>`

The frame for one artifact. The title prop is `heading` (`title` is a native tooltip attribute).

| Prop | Type | Default | |
|---|---|---|---|
| `heading` | String | | Artifact title |
| `kind` | String | `document` | `document`, `email`, `table`, `code`, `form`, `checklist` |
| `status` | String | `ready` | `drafting`, `ready`, `edited`, `accepted`, `sent`, `failed` |
| `changedBy` | String | | `you` or the agent's name |
| `changedAt` | String | | ms or ISO |
| `agent` | String | `The agent` | |
| `version`, `versionCount` | Number | | Switcher shows when `versionCount > 1` |
| `versionNote` | String | | e.g. `edited by you` |
| `actions` | Array | | `[{ id, label, icon?, tier?, primary?, disabled? }]`. The first two are buttons, the rest go under "More". A `costly` action gets an ellipsis and `needsApproval: true` |
| `consequence` | String | | Footer sentence: what accepting or sending will do |
| `expanded` | Boolean | false | Full view |
| `noExpand` | Boolean | false | Hide the full-view button |
| `manualStatus` | Boolean | false | Do not switch to `edited` when the body changes |

| Event | Detail | |
|---|---|---|
| `vg-artifact-action` | `{ id, tier, needsApproval, action, held }` | The host acts. Costly: gate it |
| `vg-artifact-version` | `{ version, from }` | Cancelable |
| `vg-artifact-expand` | `{ expanded }` | Cancelable |
| `vg-artifact-edited` | `{ from, source }` | Cancelable. A change inside the body |
| `vg-artifact-flush` | `{ edits }` | Edits made while `drafting`, released when it ends |

Slots: default (body), `footer`.
Methods: `queueEdit(edit)`, `heldEdits`.

Keyboard: Escape leaves the full view; focus stays inside it and returns to the button. The body is `aria-busy` while drafting.

## `<vg-diff>`

| Prop | Type | Default | |
|---|---|---|---|
| `before`, `after` | String | | The two texts |
| `mode` | String | `unified` | `unified` or `split`. Split falls back to unified under 560px |
| `granularity` | String | `word` | `word` marks changed words inside changed lines; `line` marks whole lines |
| `prose` | Boolean | false | Proportional type, paragraphs merged into one marked row |
| `context` | Number | -1 | Unchanged lines around a change. -1: 3 for code, 0 for prose |
| `readonly` | Boolean | false | No accept or reject |
| `beforeLabel`, `afterLabel` | String | | Column captions in split mode |
| `maxRows` | Number | | Cap on rendered rows of one hunk |

| Event | Detail | |
|---|---|---|
| `vg-diff-accept`, `vg-diff-reject` | the hunk or hunks concerned | Cancelable |
| `vg-diff-change` | `{ text, decisions, pending }` | `text` is the result with the decisions applied |

Keyboard (focus inside the diff): `n` / `p` or `j` / `k` next and previous change, arrows on a
change header, `a` accept, `r` reject, `u` undo the decision. The legend is printed under the diff.
Added and removed are marked by sign (`+`, `−`, `±`) and a spoken label, not only by tint.

## `<vg-suggest-doc>`

| Prop | Type | Default | |
|---|---|---|---|
| `text` | String | | Plain text, paragraphs separated by a blank line |
| `suggestions` | Array | | `[{ id, range: [start, end], replacement, reason, tier? }]`. `tier`: `read` formatting, `write` wording, `costly` changes a fact |
| `agent` | String | `The agent` | |
| `bulkAll` | Boolean | false | "Accept all" also takes fact changes |
| `busy` | Boolean | false | The agent is still proposing |
| `compact` | Boolean | false | No side rail |

| Event | Detail | |
|---|---|---|
| `vg-suggestion-resolve` | `{ id, ids, status, replacement, edited, suggestion }`, or `{ ids, status, all: true }` for a bulk action | Cancelable |
| `vg-doc-change` | `{ text, pending, counts, … }` | After every decision, undo and redo |

Keyboard: Tab or `j` / `k` between suggestions, Enter accepts, Backspace or Delete rejects,
`e` edits instead, Space opens the card, Escape closes it, Ctrl/Cmd+Z undoes. Keys only act while
a suggestion has focus; text fields keep their own keys. "Accept all" skips fact changes and
overlapping suggestions; overlaps are flagged in the text and in the rail.

## `<vg-email-draft>`

| Prop | Type | Default | |
|---|---|---|---|
| `draft` | Object | | `{ to: [], cc: [], subject, body, attachments: [{ name, size }] }` as the agent filled it |
| `from` | String | | Sender address |
| `agent` | String | `The agent` | |
| `status` | String | `draft` | `draft`, `sent`, `failed`. Only the host sets `sent` |
| `sentAt` | String | | |
| `error` | String | | Shown with `failed`; the draft is kept |
| `busy` | Boolean | false | The agent is still writing; fields are held |
| `suggestions` | Array | | Opens the body in an embedded `vg-suggest-doc` |

| Event | Detail | |
|---|---|---|
| `vg-email-change` | `{ draft, field, edited }` | |
| `vg-email-send` | `{ to, cc, subject, body, attachments, from, edited, recipients, summary, tier: 'costly', retry }` | Cancelable. Nothing is sent; the row then reads "Send requested… waits for approval" |

Methods: `value`, `edited`, `reset()`, `edit(field, value)`, `setBody(text)`.

Keyboard: Enter, comma or semicolon in To/Cc adds the address (so does leaving the field); Backspace in an empty field removes the
last address (announced); each chip has its own remove button. Send is disabled while an address is invalid.

## `<vg-record-diff>`

| Prop | Type | Default | |
|---|---|---|---|
| `before`, `after` | Object | | Nested objects are flattened to dotted paths |
| `labels` | Object | | `{ 'billing.city': 'Billing city' }` |
| `heading` | String | | |
| `mode` | String | `applied` | `applied`: already written, each field can be reverted. `proposed`: each field is accepted or rejected |
| `readonly` | Boolean | false | |
| `agent` | String | `The agent` | |

| Event | Detail | |
|---|---|---|
| `vg-record-accept`, `vg-record-revert` | the field or fields concerned | Cancelable |
| `vg-record-change` | `{ record, decisions, pending }` | `record` is the resulting object |

Multi-line and long values fall back to a word diff. Unchanged fields are folded behind
"Show N unchanged fields".

## `<vg-inline-ask>`

| Prop | Type | Default | |
|---|---|---|---|
| `actions` | Array | Shorten, Make friendlier, Explain | `[{ id, label }]` |
| `agent` | String | `the agent` | |
| `hint` | String | `Select any text to ask for a change` | Line above the content; empty hides it |
| `noQuestion` | Boolean | false | Hide "Ask about this…" |
| `proposal` | Object | | `{ replacement }` shows a diff, `{ answer }` or `{ error }` shows text. Same as `propose()` |
| `manualApply` | Boolean | false | The host applies an accepted replacement itself |

| Event | Detail | |
|---|---|---|
| `vg-inline-ask` | `{ text, range, action, question, source }` | The host answers with `propose()` |
| `vg-inline-accept` | text, replacement, range, action | Cancelable |
| `vg-inline-reject`, `vg-inline-cancel` | `{ text, action }` | |

Slot: default (any content, including text fields inside other components).
Methods: `readSelection()`, `ask({ action, question })`, `propose(reply)`, `dismiss()`.

Keyboard: an "Ask about selection" button appears after the content whenever a selection exists;
Escape dismisses. Native selection, copy and the context menu are untouched.

## `<vg-version-history>`

| Prop | Type | Default | |
|---|---|---|---|
| `versions` | Array | | `[{ id, text, author: 'you' or agent name, label?, at }]` oldest first |
| `current` | String | latest | Id of the version being viewed |
| `prose` | Boolean | true | Passed to the comparison diff |
| `readonly` | Boolean | false | |

| Event | Detail | |
|---|---|---|
| `vg-version-select` | `{ id, version }` | Cancelable |
| `vg-version-restore` | `{ id, version }` | Cancelable. Asked once inline; adds a new version |
| `vg-version-change` | `{ versions, current, text, restoredFrom }` | |
| `vg-version-compare` | `{ from, to, summary }` | Tick two versions; opens a read-only `vg-diff` |

## `<vg-canvas-layout>`

| Prop | Type | Default | |
|---|---|---|---|
| `split` | Number | 0.4 | Conversation share of the width, 0 to 1 |
| `minConversation`, `minArtifact` | Number | 280, 360 | px |
| `open` | Boolean | true | Is there an artifact |
| `active` | String | `conversation` | Pane shown when stacked |
| `remember` | String | | localStorage key for the split |
| `conversationLabel`, `artifactLabel` | String | | Names used by the regions and the switch |

| Event | Detail |
|---|---|
| `vg-split-change` | `{ split, conversationPx, artifactPx }` |
| `vg-pane-change` | `{ active, stacked }` |

Slots: `conversation`, `artifact`.
Methods: `setSplit(n)`, `show(pane)`, `focusArtifact()`, `closeArtifact()`.

Keyboard on the separator: Left/Right arrows move it (Shift for bigger steps), Home/End go to
the limits, Enter or double-click resets. When both minimums no longer fit, one pane shows at a time with a single
"Show conversation / Show artifact" switch. Opening an artifact moves focus to its region.

## `<vg-checklist-artifact>`

| Prop | Type | Default | |
|---|---|---|---|
| `items` | Array | | `[{ id, label, owner: 'you' or 'agent', status: 'todo', 'doing', 'done', 'blocked', evidence?: { label, href }, note?, changedAt?, changedBy? }]` |
| `agent` | String | `The agent` | |
| `lastSeen` | String | | Items the agent changed after this are marked "changed while you were away" |
| `readonly` | Boolean | false | |

| Event | Detail | |
|---|---|---|
| `vg-checklist-change` | `{ items, … }` with what changed | Cancelable |
| `vg-checklist-seen` | `{ ids, remaining }` | A marker cleared |

Markers clear when the pointer or focus leaves the item, or with "Mark as seen".

Verified 2026-12-19.
