# Branch QA: scenario dimensions and report

Detail for section 7 of the main file. Checked 2026-12-21.

## Dimensions to derive scenarios from

Not every dimension applies to every change. Pick the ones the diff touches and lean toward coverage. The unit is a whole journey, not a widget.

**The journey itself.** For each flow, follow five points: how the user arrives (link, redirect, notification, deep link); what they do; what should happen; where they land (the right place, the right item in view, the right data); and what follows from it. Follow every side effect to its end: a created record shows up correctly everywhere it should, a notification reaches the right person and makes sense when read.

**Does it work.** Content and headings render. Forms accept good input and refuse bad input with a clear message. Links and buttons go where they say and nothing dead-ends. Data shown equals data saved through a full round trip (create, view, edit, view). No console error or failed request during the journey. Permission boundaries hold for the users who may and may not do the thing.

**Does it feel right.** The change fits the product's existing patterns and wording. Loading, success and transition states exist and do not surprise (rules in `ui-states-feedback`). The layout looks intended. A newcomer would know what to do without being told. Then the persona walk: for each persona, where is the small friction?

**Edges.** Empty (no data yet), boundary (very long text, zero, maximum values, special characters), error (server failure, expired session, lost network), re-entry (double submit, back button, refresh mid-flow, stale tab).

**Across the change.** Key pages at phone and desktop widths. Focus order, labels and keyboard use of any new control (rules in `accessibility`). Neighbouring journeys the change could plausibly have broken even though their code was not touched.

Order the scenarios by flow, not by file, so the run follows journeys.

## What the report carries

One file per branch, kept in the repository with paths relative to it, created when the scenarios exist and updated as the run goes.

1. **What the branch changed**, in a few lines.
2. **Personas** used, what each cares about, and where each came from (a product document, or inferred).
3. **Flows**, one diagram per journey, with branch points, side effects and end states.
4. **Scenarios and results**: one row per scenario with its flow, status, the issue, the fix and the fix commit. Every row starts as pending, which makes the table the resume point.
5. **Written rules checked**: for each product or design rule a scenario reached, honoured, contradicted (fixed or escalated) or not exercised.
6. **What was fixed**: per fix, the symptom, the root cause, the change, and the regression test (or the replay used and why no test made sense).
7. **Paper cuts by persona**, with severity and whether fixed or deferred.
8. **Console and network errors** seen, and whether resolved.
9. **Human checks**: outside-service legs covered by a stand-in, waiting for a person (say what to check), or not applicable.
10. **Decisions for the owner**: per item, what is broken, why it was not fixed autonomously, the options with trade-offs, a recommendation.
11. **Lessons** worth keeping beyond this branch.
12. **Readiness**: the verdict, the suite result, the browser used, what the local environment replaced and which claims remain unproven.

The closing message to the person is short: where the report is, and every blocked scenario with what it needs from them, or "none".
