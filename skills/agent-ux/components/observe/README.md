# Observe

What a team needs to see about agent runs after the fact and across many runs: the operator's and the
builder's view. The supervisor's live view is in `agent/`.

```html
<script type="module" src="../observe/index.js"></script>
<vg-trace></vg-trace>
<script type="module">
  import { makeDataset } from '../observe/sample-data.js';
  const data = makeDataset();
  document.querySelector('vg-trace').trace = data.traceOf(data.featuredRunId);
</script>
```

Every chart is hand-drawn SVG, sized from the host's width, and has a text or table equivalent in the
same component. Marks that carry a value are focusable and show the same tooltip on hover and on focus
(`Escape` hides it). All colours, fonts, radii and borders come from tokens, so a brand pack restyles
the library without touching it. Live demo: `docs/index.html?lib=observe` (one page per part, `docs/c.html?c=<tag>`).

## Components

### `<vg-trace>`: one run as a waterfall

| | |
|---|---|
| Props | `trace` `{ id, goal?, startedAt?, spans: [{ id, parentId, kind: 'run'\|'step'\|'model'\|'tool'\|'wait', name, label, tier?, startMs, endMs, status: 'ok'\|'failed'\|'retried'\|'cancelled'\|'skipped', tokens?: {in,out}, cost?, error?, attrs? }] }` · `selected` span id · `currency` (ISO code, default `EUR`) · `waits` `auto`\|`compress`\|`scale` |
| Events | `vg-span-select` `{ id, span, traceId }` (`id: null` when the panel is closed) |
| Slots | none |
| Keyboard | Rows are a treegrid. `↑` `↓` move, `→` opens a row or goes to its first child, `←` closes it or goes to its parent, `Home` `End`, `Enter`/`Space` select, `+` zooms in on the focused span, `-` zooms out, `0` shows the whole run. Zoom and pan are also buttons. |

Tool calls take the colour of their risk tier, named with the labels of `agent/_tiers.js`. Time the run
spent waiting for a person (`kind: 'wait'`) is hatched in a neutral tone and labelled "waiting for you"; failed and retried spans carry a glyph and a word as well
as a colour. `span.attrs` may hold `input`, `output`, `attempt`, `decision`, `argsBefore`/`argsAfter`;
the detail panel shows them as a value tree.

When waiting is at least half of the run (`waits="auto"`), each wait is drawn as a short break so the
agent's own work gets the width. The axis then carries break marks and the sentence "3 waits cut short:
1 min 58 s not drawn"; the "Cut waits short" button puts the waits back to scale. Durations in the
"Took" column are always the real ones.

`trace-from-run.js` (no DOM) builds this shape from a kit run event log:
`traceFromRun(events, { runId })`. Plan review, approvals, questions and pauses become `wait` spans;
a retried step becomes one span per attempt.

### `<vg-run-table>`: past runs

| | |
|---|---|
| Props | `runs` `[{ id, goal, agent?, customer?, status: 'done'\|'failed'\|'timeout'\|'stopped'\|'running', startedAt, durationMs, steps, approvals: {asked, edited, cancelled}, undone, cost: {model, tools} }]` · `selected` · `status` filter · `query` · `sort` · `dir` · `range` `{ start, end, label }` · `compact` · `heading` · `currency` |
| Events | `vg-run-select` `{ id, run }` · `vg-run-filter` `{ status, query, sort, dir, range, count }` |
| Slots | none |
| Keyboard | Column headers are buttons that set `aria-sort`. Each row's goal is a button: `Tab` to it, `Enter`/`Space` selects the run. |

Rows render in chunks (60, then 120 per frame), so 500 runs do not block the page.

### `<vg-cost-chart>`: spend over time

| | |
|---|---|
| Props | `runs` (uses `startedAt`, `cost: {model, tools}`, `agent`) · `budget` per day · `period` `day`\|`week` · `by` `category`\|`agent` · `days` (30) · `now` · `currency` (ISO code) · `heading` · `selected` (start of the selected bar) · `table` (show the table) |
| Events | `vg-cost-view` `{ period, by }` · `vg-cost-bucket` `{ start, end, label, total, runs }` |
| Slots | none |
| Keyboard | `←` `→` `Home` `End` move between bars, `Enter`/`Space` selects a bar. Period and split are radio groups. |

The value axis starts at zero. The budget is a labelled dashed line, scaled to the period. Series are
greys; ink is used only for the selected bar, because the ink belongs to the agent.

### `<vg-latency-chart>`: how long things take

| | |
|---|---|
| Props | `values` (ms) · `groups` `[{ id, label, tier?, values }]` · `heading` · `unit` (`run`) · `note` · `groupsHeading` · `groupUnit` (`call`) · `table` |
| Events | none |
| Slots | none |
| Keyboard | `←` `→` `Home` `End` move between bins; each announces its range and count. |

Median and 95th percentile are drawn as markers and written as a sentence. The slowest 1.5% go into a
final "longer" bin so one outlier does not flatten the chart. The small multiples share one log scale.

### `<vg-eval-scorecard>`: an eval suite for one version

| | |
|---|---|
| Props | `suite` `{ name, graders: [{ id, short, label }], cases: [{ id, title, input }], results: { [version]: { [caseId]: { output, grades: { [graderId]: { pass, reason } } } } } }` · `version` · `baseline` · `cell` (`"caseId:graderId"`) |
| Events | `vg-eval-cell` `{ caseId, graderId, caseTitle, graderLabel, input, output, pass, reason, change, baseline }` · `vg-eval-compare` `{ caseId, caseTitle, input, a: {label, text}, b: {label, text} }` |
| Slots | none |
| Keyboard | The matrix is one tab stop. Arrow keys move between cells, `Home`/`End` go to the row's ends, `Enter`/`Space` opens the grade. |

Grades are pass or fail, each with a reason: there is no averaged score. Cells show `P` or `F`, with an
arrow when the grade changed against the baseline on the same case. Regressions and fixes are listed
by case name.

### `<vg-compare>`: two outputs, one verdict

| | |
|---|---|
| Props | `caseId` · `caseTitle` · `input` · `a` `{ label, text }` · `b` `{ label, text }` · `verdict` `a`\|`b`\|`same` · `blind` (hide the labels until a verdict is given) · `highlight` (mark differences, default on) |
| Events | `vg-compare-verdict` `{ verdict, caseId, a, b }` |
| Slots | none |
| Keyboard | While focus is inside: `1` A is better, `2` B is better, `3` about the same, `D` switches the difference marking. The verdict is a radio group, so arrow keys work too. Shortcuts are ignored while typing in a field or with a modifier held. |

`diff.js` (no DOM): `diffWords(a, b, { maxCells })` returns `{ ops: [{ type: 'equal'|'insert'|'delete', text }], bounded }`.
It is an LCS over words; above `maxCells` it falls back to one delete and one insert and sets `bounded`.
Differences are marked without green or red (strike for A, underline for B): a difference is not a verdict.

### `<vg-feedback-inbox>`: complaints, turned into cases

| | |
|---|---|
| Props | `items` `[{ id, kind: 'down'\|'why'\|'undo', reason, text, about?, by, at, runId, spanId?, evalCaseId? }]` · `only` `all`\|`open`\|`done` · `heading` · `runHref` (link prefix) |
| Events | `vg-feedback-open` `{ item, runId, spanId }` (cancelable: the link is followed unless prevented) · `vg-feedback-to-eval` `{ item }` (cancelable: prevent it to keep the item open until your backend confirms) |
| Slots | none |
| Keyboard | Groups are native disclosure buttons; links and buttons in tab order. |

### `<vg-tool-health>`: one row per tool

| | |
|---|---|
| Props | `calls` `[{ tool, tier, ms, status: 'ok'\|'failed'\|'timeout', at, approval?: 'approved'\|'edited'\|'refused'\|'expired'\|'auto', called? }]` · `flagAt` (share of approvals edited that raises the flag, default 0.25) · `minApprovals` (8) · `heading` |
| Events | none |
| Slots | none |
| Keyboard | A table. Every figure is text; the sparkline is focusable and reads out its range. |

A tool whose requests people keep editing is flagged with a sentence, not only a colour. Each trend
line has its highest and lowest value beside it and a caption under the table saying what it covers.

### `<vg-autonomy-ledger>`: who changed the agent's room to act

| | |
|---|---|
| Props | `entries` `[{ id, taskType, at, from?, to: 'watch'\|'propose'\|'approve'\|'alone', by, note, evidence?: { runs, actions?, undone?, approvals?, edited? } }]` · `taskTypes` `[{ id, label, tier? }]` · `from` · `to` (time range) · `selected` · `heading` |
| Events | `vg-ledger-select` `{ id, entry }` |
| Slots | none |
| Keyboard | `←` `→` move between change markers on the lines, `Enter`/`Space` selects one and highlights its table row. |

### `<vg-audit-log>`: consequential actions, append-only

| | |
|---|---|
| Props | `entries`, oldest first `[{ id, seq, at, decision: 'approved'\|'edited'\|'refused'\|'expired'\|'auto', by, agent, tool, action, target, argsBefore, argsAfter?, runId, spanId?, receiptId?, outcome?, prev, hash }]` · `decision` · `tool` · `query` · `pageSize` (30) · `heading` · `fileName` · `runHref` |
| Events | `vg-audit-filter` `{ decision, tool, query, count }` · `vg-audit-export` `{ format: 'csv'\|'json', filename, count, text }` (cancelable: prevent it to handle the file yourself) · `vg-audit-open` `{ entry, runId, spanId }` (cancelable) |
| Slots | none |
| Keyboard | Filters are toggle buttons, a select and a search field. Each hash is focusable and shows the full hash, the previous one and the state of the link. |

Export builds the file in the page (a `Blob` and a temporary link): nothing is sent over the network.
CSV cells that start with `=`, `+`, `-` or `@` are prefixed with an apostrophe so a spreadsheet does not run them.

**The hash chain is a presentation aid, not cryptographic security.** `hash-chain.js` uses a small
non-cryptographic hash (cyrb53) so the interface can show that entry N was built from entry N−1 and
make a later edit visible as a broken link. Anyone who can rewrite the log can recompute the hashes.
For real tamper evidence, compute and verify signatures or a Merkle log on a server you trust, and pass
those hashes in as `prev` and `hash`.

`hash-chain.js` (no DOM): `chain(entries)`, `append(chained, entry)`, `verifyChain(chained)` →
`{ ok, brokenAt, checked, head, states }`, `hashEntry`, `hashString`, `shortHash`.

## Money, time and tier names

Money goes through core `formatMoney` and so follows `<html data-vg-locale>`; amounts under ten cents
keep three decimals (`0,088 €`), since a span costs fractions of a cent. Clock times go through core
`formatTime` (24-hour). Tier tags use `tierLabel()` from `agent/_tiers.js`: "Read only", "Reversible",
"Needs approval", and "Needed approval" on a call that already ran.

## Data

`sample-data.js` builds the refund-desk dataset from a seeded generator: `makeDataset(seed = 1218)` →
`{ runs, traceOf(id), calls, audit, autonomy, evalSuite, feedback, budget, featuredRunId, now }`.
Amounts in its texts are written `€84.00`; pass `{ price(amount, hasCents) }` as the second argument to
have them written in your locale (the docs page does).
The same seed gives the same data; nothing uses `Math.random`. `featuredEvents()` is the event log of
the featured run, for `traceFromRun`.

## Files that are not components

| File | What it holds |
|---|---|
| `_base.js` | `VgObserveElement`: width tracking, hover and focus tooltips, arrow keys between marks; shared styles |
| `_util.js` | Formatting, ticks, percentiles, histograms, sorting and filtering, scorecard and tool-health aggregation, CSV |
| `_palette.js` | Four neutral series colours mixed from tokens, checked for contrast and separation in light and dark by the tests |
| `trace-layout.js` | Time to x, zoom window, lanes, totals, tree keyboard model |

These helpers live here because `core/` is shared and this library does not change it.

Tests: `node --test tests/observe.test.mjs`.
