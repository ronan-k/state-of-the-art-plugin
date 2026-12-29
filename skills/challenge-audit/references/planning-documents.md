# Reviewing a planning document

Read this when the artifact is a requirements document, a plan or a spec that someone will build from. The four layers in `frameworks.md` still apply to how it communicates. This file covers the other question: will following this document produce the agreed work?

The test throughout is whether the document guides correct work, not how much detail it holds. A document that is adequate needs no changes, and saying so is a valid result.

## 1. Calibrate to the kind of document and to what is already settled

A requirements document says what to build and why. A plan says how. Reviewing one with the other's expectations is the main source of noise.

- On requirements, do not ask for implementation paths, rollback steps, migration mechanics or dependency lists. Deferring those is the document doing its job. Ask instead whether the direction would force a fundamental rework, whether it assumes something that does not exist, and whether the project already has what it proposes to build.
- On a plan that derives from approved requirements, do not reopen the premise, the goals or the priorities. Those were decided upstream; raising them again re-litigates settled work. Challenge only the technical assumptions, the architectural choices and any scope the plan added beyond its origin. A plan with no upstream document gets the full challenge.
- A decision the author and the requester explicitly settled is open to one kind of finding only: evidence that it cannot reach the agreed outcome. Preferring another option is not a finding.
- Classify by what the document contains, not by its file name, folder or status label. When unsure, treat it as requirements, which asks less of it.

## 2. Pick lenses and depth from signals, not from habit

Two lenses apply to every planning document: **consistency** (does the document disagree with itself?) and **feasibility** (can it be built as described with what the project really has?). On every plan add **scope** (is it right-sized?). The others earn their place:

- **Security**: sign-in, permissions, externally exposed endpoints, sensitive data (personal, payment, credentials) or a change in who can read or write. Ordinary data handling and storage churn alone are not signals.
- **Product**: the document takes a position on what to build or what comes first that a knowledgeable stakeholder could contest and nothing upstream settled, or it carries weight beyond the immediate problem (path dependency, opportunity cost).
- **Design**: screens, flows, interactive states. Look for missing states, flows without entry and exit, and "users can filter" with no stated interaction. Reviewing the built screen is `ux-challenge`.
- **Skeptic**: a real challenge surface. Contestable claims in requirements, a high-stakes domain (money, sign-in, data migration, privacy), a change to a public contract others rely on, a new abstraction, scope beyond the origin, or open alternatives. A tidy plan with stated reasons is not a signal.

Depth follows what a wrong document would cost, not its length. A routine plan can get one combined pass with the three default lenses. Raise the depth when the plan, or the code it names, moves money, grants access, exposes sensitive data or breaks a promise to an outside consumer. Judge that by opening the files the plan names: a plan that never says "payment" still crosses the line if the handler it touches marks an order paid. Severity alone does not raise depth.

Say in the output which lenses ran. If a lens failed, or you reviewed a document you wrote yourself in the same context, say that the coverage is partial or not independent.

## 3. Admit a finding by its consequence

Keep a concern only when following the document, its references and the project's conventions would produce a wrong outcome, block execution or cause rework worth avoiding. Establish the problem before looking at the fix: an attractive addition does not prove something is missing.

- What a competent implementer can derive is not missing. Routine implementation and test detail stays with the implementer.
- "More thorough", "more robust" and "more explicit" are not consequences.
- The exception is harm you can trace: from an input the shipped work accepts to money lost or moved wrongly, a breach or corrupted stored data, with nothing in the document or the code stopping it. An unbuilt dependency does not count as stopping it. Keep that finding even if the document never mentions the area.
- Drop without comment: style and formatting, issues the work does not touch, "what if requirements change", scale or speed worries with no current measurement, a deliberate choice that differs from precedent, anything a linter or validator would catch, and removing a diagram because prose repeats it.
- Search the whole document before calling something missing; a later section often covers it.

The same bar applies to side notes and open questions. A rejected nit does not come back as an observation.

## 4. Size mechanisms in both directions

A plan can always grow one more guard, retry, mode, option or abstraction. One that the request did not ask for earns its place only if leaving it out causes harm nobody would catch in time, or adding it later would be costly because it touches stored data, a shared interface, money or security.

- A committed mechanism that fails this test is a finding: recommend moving it to the not-built list. Removing work is as valid a finding as adding it.
- A deferred or excluded item that passes the test is also a finding: ask what happens when that failure occurs and who finds out.
- A safeguard that quietly narrows, delays or caps something the request asked for is a finding; the conflict belongs to the requester.
- Related checks: an abstraction with one consumer is speculative; a must-have that depends on a nice-to-have is misclassified; when most items are top priority, the priorities carry no information; ask of each must-have whether the goal still holds if everything ships except it.

## 5. Lens questions worth carrying

- **Consistency**: two passages that cannot both be true; one concept under several names; a count in a heading that the list contradicts; a reference to a section that does not exist; a statement two careful readers would implement differently. Also a goal that only restates the chosen mechanism, so nobody could tell what success is if the mechanism proved wrong.
- **Feasibility**: trace the normal, missing-input, empty-input and failure paths; check ordering of dependent steps and of schema changes against deploys; read the code the plan names beside the plan.
- **Security**: for each new endpoint, store, integration and input, who can reach it and what crosses the trust boundary; any capability described with no actor; then name the three exploits to expect if nothing more is done (most likely, highest impact, most subtle). Build-time controls are `web-app-security`.
- **Product**: would meeting every success criterion solve the stated problem? What ships as written and still misses the goal? Requirements that serve no goal, goals no requirement serves, and what doing nothing would cost.
- **Skeptic**: surface the unstated assumptions (environment, user behaviour, scale at ten times and at a tenth, ordering) and say what follows if each is false. For each major decision: what evidence would prove it wrong, how costly it is to reverse, and what else rests on it. High reversal cost with thin evidence deserves the most attention. For every "we chose X", ask whether the obvious alternative was considered.

## 6. Separate confidence, severity and who decides

These are three different questions and one does not answer another.

- **Confidence** rests on what you did, not on how sure you feel. Could not verify it: drop it. Verified but below the bar for action: one line of observation, only if it names a concrete cost. Double-checked and an implementer will hit it: act on it. Premise challenges rarely reach certainty; that is their nature, not a flaw.
- **Severity** comes from the demonstrated consequence, not from how easy the fix is.
- **Agreement** between lenses strengthens evidence by a step at most and never makes a nit important. Lenses run in one context are not independent votes.
- Two findings are the same when one fix would resolve both, whatever their wording or section. When unsure, keep both: a wrong merge hides a concern. Opposing recommendations are a contradiction: check them against the document and the evidence, and if a real choice remains, present one decision with both views.

Then sort what survives into three groups, and keep them visibly apart:

1. **Corrections the document already entails**: mechanical slips with one right answer drawn from the document itself (wrong count, dangling reference, mixed terms, a summary contradicted by its more detailed body, where the more specific passage wins). Do not invent an unlikely alternative reading to avoid calling these.
2. **Proposed fixes**: a single committed remedy each, no menu of options. Present them as one batch that opens with what the batch changes, grouped by shared cause.
3. **Decisions**: only where you can state the missing input, why the document leaves it open and how the answer changes the work. Other workable techniques existing does not make it the author's decision.

The author keeps the pen unless they granted edits. A grant covers corrections that carry out a decision the document already made, not new decisions. Never report a proposed fix as if it were applied.

Write each finding consequence first: what goes wrong and for whom, in a sentence with no bare identifier. Give a requirement or unit ID a short handle on first use ("R6, the retry rule"), and describe code by the role it plays.

## 7. Later passes

- Do not raise again what the author rejected, unless the evidence or the constraints behind that rejection changed. Say which findings you left out for that reason.
- Check that accepted fixes landed: if the same passage still carries the problem, report it as a fix that did not take.
- Reread through the lenses whose area changed, and always through consistency, since edits are where new contradictions appear.
- After two refinement passes, or when findings repeat, recommend stopping.
- Items left open are recorded visibly in the document as non-blocking, and removed when settled. A stale entry tells every later reader the question is still open.
