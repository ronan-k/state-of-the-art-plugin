---
name: simulation-twin
description: "Use when an agent must build a digital twin or operations simulator with a 3D or 2D view (warehouse with robots, factory, supply chain, delivery network, traffic, any \"simulate it, inject a failure, compare what-if\" app): a deterministic seeded simulation core that runs and is tested without a screen, one typed state contract shared by engine, renderer and AI copilot, injected failures as data, what-if runs on cloned engines against a same-seed baseline, a copilot grounded in the live state that can also raise attention flags and request typed, approval-gated actions in connected systems, and visual checks on fixed-seed screenshots. Use it when a simulation \"looks alive\" but nobody can say if its numbers are right, when robots clip through each other, or when the demo cannot be reproduced. Not for checking static 3D geometry (spatial-3d), the look of the scene (anti-slop-ui), its animation (ui-motion), or a lesson with one small solver (interactive-lesson)."
---

Version 0.5 · Updated 2026-12-23 · Status: active · Next review: 2027-01-11

# Simulation twin: the engine is the product, the 3D view is a window on it

An agent asked for "a 3D warehouse with robots" usually writes animation: things move on paths inside the render loop, the numbers on the dashboard are made up from them, and the only check is that it looks busy. That cannot be tested, cannot be replayed and cannot answer "what if this conveyor stops?". The pattern that works is the reverse: a **headless simulation core** that owns every rule and number, a **state contract** it emits, and a **renderer** that only draws that state. Everything the user sees is then something a test can assert without opening a browser.

## 1. Three layers and one dependency direction

| Layer | Owns | May import |
|---|---|---|
| Core (engine) | rules, movement, queues, resources, KPIs, injected failures, the random stream | nothing from the view, DOM or GPU libraries |
| State contract | one typed, JSON-serialisable snapshot of everything (entities, zones, KPIs, events, alerts) | nothing |
| View and copilot | drawing, panels, the AI assistant, the camera | the contract, never the engine's internals; never writes to state |

Write the layout as **one data file** (metres, one up axis, locations with an access point, zones, obstacles, devices) that both the engine and the renderer read. Make the boundary a test, not a promise: the core must run under the plain test runner with no browser, and a lint or import check fails the build if the core pulls in a rendering library. Define the contract once (a schema or types file) and validate the full state against it every so many ticks in tests, so a field the renderer expects but the engine forgot fails loudly.

If the product has a server, the same core can run in two places: on the server for shared state, and in the browser as a fallback when the server is unreachable. Then port-exactness becomes a test (section 2).

## 2. Determinism is the property everything else stands on

- **One seeded random stream**, a small known algorithm. No wall clock, no unseeded random call, no iteration over unordered collections in the core. Sub-streams are derived by hashing the seed with a label (a stable hash: Python's built-in `hash()` of a string changes at every start), so adding a feature does not shift every other random draw.
- **Fixed time step.** The core advances in ticks (for example 100 ms of simulated time, or 15 s for a day-scale model). The renderer interpolates between snapshots; it never decides how far time moves.
- **Frame rate must not change the story.** Test that advancing in many odd-sized chunks gives the same state as advancing once. This catches the classic bug where rules depend on the render delta.
- **Same seed, same state**: run two engines for a few thousand ticks and compare their whole state as sorted JSON.
- **Two runtimes, one stream**: if the core exists twice (server and browser), keep golden values for the random generator's first outputs and for the state after a long run, and run the same expectations in both test suites. The generator alone is not enough: functions such as sine or exponential may differ in the last digits between runtimes.
- A seeded demo is a feature: the same seed gives the same day, so the chart, the copilot's answer and the 3D scene tell the same story, and a bug report is "seed 7, tick 3000".

## 3. What makes a twin credible rather than decorative

- **State machines per entity** with explicit states and guards (pick, transport, deliver, charge, wait). Illegal moves are impossible by construction, then proved by a test (for example a lift never moves with its gate open; a robot never changes floor outside the lift flow).
- **Shared resources and coupling.** Queues have capacity, and a full queue blocks the stage upstream; the same workers do two jobs and urgent work pre-empts the other. A fault then spreads both ways, which is what an operator needs to see. A twin where stages are independent cannot show a bottleneck.
- **Movement on a grid** with a standard shortest-path search (8 directions, congestion-weighted cost), cell reservation, a yielding rule and a **deadlock breaker**. Also a sensor model if entities must avoid each other (range, line of sight, slow down, hold distance).
- **KPIs computed from events that happened**, never drawn from a curve: throughput, on-time rate, utilisation, wait, congestion, energy, stock. Keep their formulas in one place and list them in the contract.
- **A planted story** in the demo: one hidden problem (two of five vehicles in the workshop, a chip shortage) with a known effect, plus baseline days from other seeds. Analysis then has something real to find, and a test can assert that the answer finds it.

## 4. Tests that run with no screen

Write these with the core, not after the view. Run long (tens of simulated minutes), not a few ticks.

| Test | What it proves |
|---|---|
| Path validity | every step is adjacent to the previous and on a walkable cell; every location's access point is walkable; a walled-in goal returns no path |
| Collision floor | over a long run, the minimum distance between entities on the same level stays above a stated value |
| Invariants | counts are conserved (received minus stored equals what sits in queues and in transit), ratios stay in 0..1, battery and stock never negative, the full state validates against the contract |
| Determinism | section 2: same seed, chunked advance, golden random values |
| No gridlock | under a compound failure (two faults at once, 30 simulated minutes) throughput stays above a stated floor |
| Reversibility | inject, see the state change, clear, see recovery |
| Guards | each safety rule of a state machine has its own test, including "no teleport" at fault and recovery |
| Planted story | the hidden problem shows in the KPI against baseline seeds by a margin, and the assistant names it |
| Budget | one tick under a time limit on the slowest quality tier, so a heavy rule is caught early |

Record the test count and the seeds used in the report. A test that never fails when the rule is broken is decoration: break the rule once on purpose and see it fail.

**Every figure in a test has a source you can name.** Either a calculation done by hand from the rules and written beside it (the first pallet covers 9 cells at one cell a second, then 30 s on the conveyor: shipped at 39 s), or a value measured on a run and labelled as a pin against change, which proves nothing about being right. Have at least one of the first kind on a figure the person will quote. When a test with a figure goes red, the engine or the calculation is wrong: find which before editing either. Moving the figure to what the engine printed turns the test into a copy of the output; if the first figure was a guess, replace it with a calculation and say so in the report.

## 5. Failures and what-if runs

- **An injection is data**: `{kind, target, duration}` applied by the engine at a tick, listed in a closed set, validated (target exists, kind fits the target, bounded numbers). One click in the UI and one line in a test do the same thing. Every injection can be cleared.
- **What-if = clone, inject, run, compare.** Clone the live engine including its random state, run a baseline clone and a scenario clone from the same tick for the same window, then report the difference per KPI. The only difference between them is the injection, which is the point of a deterministic engine. The live engine is never touched.
- **Ranges, honestly named.** To show variability, re-run both clones on several derived seeds and report min, median and max of each difference. Call it the model's internal variability, not a forecast interval. Cap seeds times duration so a request cannot hog the machine, and allow one what-if at a time (answer "busy", do not queue).
- **Event diff**: compare the two event streams tick by tick, ignore the injection marker, and report the first tick where they differ plus event counts by type. This turns "throughput dropped" into "it began here, because of this".

## 6. The copilot is grounded in the state, not in the model's imagination

- Condense the state into a compact summary (a few thousand tokens: KPIs, counts by status, abnormal items, zones, recent non-trivial events, recent decisions with their candidates and why they lost). Same summary feeds every AI feature.
- The prompt says: answer from the snapshot only, quote real ids, explain cause then effect, give at most three actions. Ask for structured output with a citations list, then **check in code that every cited id exists in the snapshot** and drop or flag the rest.
- Keep a **rule-based fallback** that answers the common questions from the same summary, so the demo works without a key and a test can assert grounded answers offline.
- If a vision model reads a virtual camera frame, the engine knows the ground truth (who is where): grade the model's output against it.
- Make every assignment explainable: store the score and the reasons for the winner and for each rejected candidate. It is the same data the copilot cites.

## 6b. Act from the view: the twin as a control surface

A twin that only shows is a dashboard. One that also acts lets the person go from "this machine failed its pre-start" to the next step without leaving the scene. Keep the three-layer rule intact while adding this.

- **Attention comes from the state, not from the picture.** Derive a list of things that need a human (failed check, service due, late urgent job, blocked queue) in the core or the contract, with an id, a severity and the entity it concerns. The view marks those entities (colour, outline, badge) and lists them; it never decides what is urgent.
- **Actions are typed requests, not free commands.** A closed set such as open the inspection report, flag a job as urgent and visible to everyone, or draft a message to a contractor to book a service. Each has validated arguments (the target exists, the kind fits the target) and sits in the same family as injections: data, applied by one function, testable without a screen.
- **Connected systems sit behind tools.** The asset register, the planning system and email are reached through the agent's tools (an MCP server or an API client on the server side), never from the browser. Reading is free; each write is classed as in `agent-ux`: reversible writes get a receipt and undo, costly or outward ones (an email to a third party, a purchase) show the plan and wait for an approval enforced on the server.
- **Draft, then send.** The agent prepares the message or the record from the live snapshot and the contract, cites the ids it used (checked as in section 6), and the person sends it. Autonomy rises per kind of action as trust builds.
- **Test the loop, not only the screen.** For each action: the flag raised in the state, the action requested through the typed interface, the tool called against a stub, the receipt recorded, and the flag cleared or changed in the next snapshot. An action with no visible effect in the state afterwards is not finished.

## 7. The view: draw the state, keep it cheap, keep it checkable

- Draw repeated things (racks, pallets, vehicles) with instanced meshes built from the layout file; draw dynamic entities from the snapshot only. Offer quality tiers (shadows, pixel ratio, effects) that fall back automatically on a slow device.
- Procedural or scripted assets beat downloaded ones for consistency: a headless 3D tool script that builds named assets with named materials the app maps to its palette, committed as one prebuilt file so the site runs without the tool. State the axis, unit and facing convention in the repo.
- Labels that follow 3D objects will overlap: solve it in a pure function (boxes in, vertical offsets out) and unit-test it.
- Tiny and static is a virtue: no backend needed when the core runs in the browser.

## 8. Visual verification

Machine checks cover the engine; the view still needs eyes (judge separate from builder, `agent-harness`).
1. Expose a read-only hook (the current state and tick) on the page for tests.
2. Open the page with a **fixed seed and a fixed tick**, so a screenshot is reproducible; capture each camera preset and each quality tier.
3. Assert from the hook, then look at the pictures: canvas not blank, no console errors, number of drawn entities equals the number in the state, selected object highlighted, labels readable.
4. Run the planted story and one injection through the real UI and capture before and after.
Taste, identity and motion: `anti-slop-ui`, `ui-motion`. Phones, slow GPUs and low vision: `persona-testing`.

## 9. If the demo is public

It runs your code for strangers. Cap request sizes, rate-limit the actions that mutate state, call the AI and the what-if far more strictly than reads, check the origin on sockets and posts, and validate every location and id a user can send (`web-app-security`). Add tests that send bad input.

## Build order

1. Layout file and state contract. 2. Core with seeded stream, entities, movement; tests from section 4 as you go. 3. KPIs. 4. Injections, clone, what-if. 5. Renderer reading the contract. 6. Copilot and fallback. 7. Visual verification, then the planted story. Show the user a running slice after step 2 rendered in plain boxes, not after step 7.

## When only one part is asked for

A request for one part (the engine before the view, a what-if on a core that exists, the tests alone) gets that part, at the size asked. The rest of this skill is not a to-do list for it.

- **A size given is a budget.** "A few hundred lines" means the code that is not tests stays under about 400 lines, in as few files as the part needs. Count before replying; if over, cut features nobody named before cutting checks.
- **Keep what makes the part trustworthy**: the seeded stream and fixed tick, failures as checked data, the chunked-advance and long-run tests, one or two rules broken by hand and seen failing (say which; no script that breaks them all), one figure worked by hand that the engine reproduces exactly.
- **Leave out what serves parts nobody asked for**: no layout file or schema validator for a renderer that does not exist yet (a documented snapshot is enough), no assistant, planted story, what-if lock, range over seeds or public-demo hardening.
- **The reply answers the question asked, in under 300 words.** The answer to their question first (the figure, or the call to make), then how they can check it in three or four lines, the test count and seeds, one thing about this piece of work that was not checked (a case not run, a rule with no test; the limit of the model does not count for it), the limit of the model in one sentence, and at most one line on what the next part will need. Tables of results, hand calculations, the list of rules checked and the description of the model go in a README next to the code, not in the reply. Do not list the sections of this skill you skipped, and do not name this skill. The same holds when a person in a hurry asks for a few lines about a change to an engine that exists: the call, what was checked, what was not.

## Success criterion

A reviewer can check, without trusting the agent:
- The core runs and passes its tests with no browser, and an import check keeps the view out of it.
- Same seed gives the same state; chunked and single advance agree; test list and seeds are reported.
- At least one long-run invariant test and one compound-failure test pass, and each was seen failing when its rule was broken.
- A what-if returns per-KPI differences from clones started at the same tick, and the live state is untouched.
- Copilot citations are validated against the snapshot, and an offline answer exists.
- Screenshots from a fixed seed and tick, for each camera preset, were looked at, and the drawn entity count matches the state.
- If the view can act: every action is a typed request, writes to outside systems pass the approval rules of `agent-ux`, and each action was seen changing the next snapshot.

## Limits

- A simulation shows the consequences of the rules you wrote. It predicts a real site only after it is calibrated against measured data, and before that it is a teaching and exploration tool: say so in the UI.
- Variability across seeds is not an uncertainty estimate of the real world.
- Very large fleets or crowds need a different core (spatial hashing, level of detail); the test list stays the same.
- Physical, safety-rated or contractual decisions need the real engineering study.

## Out of scope

- Checking 3D geometry (parts floating, walls crossing) or turning plans and maps into models: `spatial-3d`.
- A lesson built around one small solver and state-driven text: `interactive-lesson`.
- Visual identity of the scene: `anti-slop-ui`; its animations: `ui-motion`.
- Builder and judge setup for a long run, and the done-contract: `agent-harness`. End-to-end browser tests: `e2e-testing`. Evaluating the copilot's answers at scale: `llm-evals`.
- Architecture of the AI feature (single call, workflow or agent): `agent-patterns`. How approvals, receipts and undo look on screen: `agent-ux`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
