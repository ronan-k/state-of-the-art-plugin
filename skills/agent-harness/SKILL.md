---
name: agent-harness
description: "Use when an agent build must reach a quality the agent cannot judge in its own work: a whole app or feature built autonomously over hours, a UI that must look and feel good rather than merely work, or any job where \"the tests pass\" is not the same as \"it's done\". Sets up planner, generator and a separate skeptical evaluator that clicks through the live result, a written done-contract (what \"done\" means) before any code (which also keeps fuzzy intent like \"fluid\" or \"wow\" from getting lost between agents), gradable criteria with hard thresholds, state kept in files across a long run, and tells you when the extra cost is worth it. Use it when a long autonomous build keeps coming back \"half-finished\", \"not what I meant\" or declared done while broken. Not for the visual design method itself (anti-slop-ui), LLM features inside your product (agent-patterns), for running several agents in parallel on one repo (parallel-agents), testing as real users would (persona-testing) nor validating the LLM judge of a product feature (llm-evals)."
---

Version 0.9 · Updated 2027-01-02 · Status: active · Next review: 2027-03-30

# Agent harness: separate the builder from the judge

An agent asked to grade its own work praises it, even when a human sees it is mediocre. This is worst for subjective work (design, feel) but also happens on code that "works". The fix is structural: the agent that builds never grades.

## 1. Is it worth it?
A full harness cost about 20 times a solo run in the reference experiment (6 h and $200 against 20 min and $9), and the solo app's core feature did not work while the harness app's did. Rerun with a stronger model and a simpler harness (no per-chunk rounds, the evaluator once per build round), the same kind of build took under 4 h and about $125: the harness shrinks as the model improves.
- **Use it** when the task sits beyond what the current model does reliably on its own: a whole app, a long feature, a UI that must have character, a domain the model knows thinly.
- **Skip the evaluator** for tasks inside that boundary: it becomes overhead. Re-check the boundary when a new model ships.
- **Keep the planner** almost always: without it the builder under-scopes.

## 2. Three roles, three contexts
| Role | Does | Never does |
|---|---|---|
| **Planner** | Turns a 1-4 sentence request into a product spec: users, features, user stories, a visual design language. Ambitious on scope. | Specify detailed implementation: an early technical mistake cascades. |
| **Generator** | Builds one feature at a time against the contract, checks its own work, then hands off. After each review, decides: refine the direction or pivot to a different one. | Grade itself as final. |
| **Evaluator** | Uses the **running** product like a user (Playwright or a device: clicks, types, navigates, screenshots, checks API and database state), scores against the criteria, files precise bugs. | See the generator's reasoning, or approve because the work "mostly" passes. |

Agents talk through **files**: one writes, the next reads and answers in the same or a new file. Each file is a handoff artifact a fresh agent can resume from.

This split works because the evaluator judges **from the outside**: it needs the contract and the running product, not the builder's context. The planner is a stage, not a teammate: it hands over a finished spec and leaves. Those two are the role splits worth their hand-off cost; don't extend them into specialists sharing one feature (why: `agent-patterns`).

## 3. The contract: write "done" before the code
Before each chunk of work, the generator proposes **what it will build and how success will be verified**; the evaluator reviews the proposal until both agree. Save it as `contracts/<chunk>.md`. The reference build had 27 criteria for one editor.

How often to grade depends on the model. If the builder drifts or wraps up early, grade every chunk. If it holds a long build, keep one contract for the build and run the evaluator at the end of each build round. The contract before code stays in both cases.

This is also where fuzzy intent stops leaking. Every vague word in the request becomes checks that every downstream agent receives verbatim:

| The owner says | The contract says (examples to adapt) |
|---|---|
| "fluid", "snappy" | Feedback on every tap within 100 ms; no layout shift on load; animation durations within the `ui-motion` table, interruptible; scrolling stays smooth on a mid-range phone with CPU throttled 4x |
| "wow" | One named signature moment (which screen, what happens, why it fits the product), and nothing else competing with it |
| "clean", "premium" | The DESIGN.md tokens only; one accent color; the banned-pattern list of `anti-slop-ui` passes |
| "simple" | The main task in at most N steps, measured by the evaluator, with no help text needed |

Keep the owner's original words at the top of every contract so no agent works only from a paraphrase. Where a look or a flow matters, attach a **reference the agent can read as code**, such as an HTML mockup or an existing screen (why: `claude-code-fundamentals`, section 11).

## 4. Make taste gradable
"Is it beautiful?" gets inconsistent answers. "Does it follow these principles?" does not. Give the **same criteria to generator and evaluator**:
1. **Design quality**: does it feel like one coherent whole with its own mood and identity?
2. **Originality**: are there deliberate choices, or template layouts, library defaults and AI tells (the banned list of `anti-slop-ui`)?
3. **Craft**: type hierarchy, spacing consistency, color harmony, contrast. A competence check.
4. **Functionality**: can a user understand it, find the main action and finish the task without guessing?

Weight **design quality and originality** above craft and functionality: models already do the last two by default; the first two are where they turn out bland. For a full app, use product depth, functionality, visual design and code quality.

**Calibrate the evaluator** with a few examples you graded yourself, with score breakdowns. Watch the wording: a phrase like "museum quality" pulls every design toward the same look. These four criteria judge a whole product; to score the look of one section, use the review loop of `anti-slop-ui` and its cap on rounds.

## 5. Hard thresholds and the loop
- Each criterion has a **pass bar**. One score below the bar fails the round, with detailed feedback.
- The reference ran 5 to 15 rounds for a design; stop when every criterion clears its bar or progress stalls.
- **Keep every round.** The last one is not always the best; let the owner pick between the top two.
- Findings must be actionable without more digging: criterion, FAIL, what happened, where (file and line when known), expected behavior.

## 5b. A checker over parts made by different specialists

The role split above stays. One case calls for a closer look: an artifact assembled from parts that different agents produced in parallel, each in its own discipline (the systems of a building: air, water, power, fire protection; or the services of a backend). The failures that matter sit **between** the parts (a pipe through a duct, two services claiming one port), and no producer can see them.

- **Add one checker whose only job is the combination.** It never produces; it gets the assembled result, a rule source it did not write (a published standard, an interface contract, a written list of clash types) and nothing of the producers' reasoning.
- **Run it in rounds.** Producers fix what the checker lists, the checker runs again on the new combination. Keep a **findings log per round** with counts by type, so progress is visible (a first round with hundreds of findings dropping to zero over a handful of rounds is the shape to expect) and a round that does not shrink the count says the cause is upstream, in the contract.
- **Stop on zero or a cap**, whichever comes first; a cap with findings left goes to a person, listed.
- **Mind the residue.** The classes of problem that survive every round, or that come back in different runs, are the ones agents share a blind spot for. Record them as a standing list, and have a qualified person sign them off before the result is relied on. A clean checker is not a licence: it proves the rules it knows, not the design.
- **Cost check first.** This is a heavier pattern than one builder and one evaluator; use it only when the parts are truly independent deliverables and the combination fails in ways a single agent working sequentially would not have caught.

Evidence is one practitioner's report of a multi-agent run (five producers and one checker, six rounds); read it as a pattern worth testing on your own task, not as measured performance. Splitting work across agents safely: `parallel-agents`.

## 6. Tune the evaluator, not the generator
Out of the box, a model is a weak QA agent: it finds a real problem, then talks itself into approving, and it tests the happy path only. Tune it like this:
1. Read its logs on a realistic run.
2. Find each place where its judgment differs from yours.
3. Add a rule for that case to its prompt (for example "a stubbed feature fails functionality even if the UI shows it"; "probe at least 3 edge cases per feature").
4. Repeat until its verdicts match yours. (Measuring that match on labeled examples is the judge validation of `llm-evals`.)

Making a separate evaluator skeptical is far easier than making a builder critical of itself.

Three failures to rule out in its instructions:
- **Early victory**: it runs one or two checks and passes the round. Say which checks must run every time (the whole suite, the negative cases, each criterion of the contract) and have it list what it ran.
- **Matching instead of merit**: a builder graded against expected output learns to produce the output (copying a fixture into place) rather than the behaviour. Keep a human look at any fix that leaves the sandbox, and vary the evaluator's inputs.
- **Every part green, the whole never run**: dozens of checks pass (units, contracts, linters) and nobody has walked the product as its first user from an empty state to the first real result. Make the end-to-end first-user journey (fresh account, no seed data, the main goal reached through the interface alone) a named criterion in the contract that the evaluator must run and narrate; a count of passing checks is not evidence for it (journey method: `persona-testing`). Reported by one practitioner (68 green checks, no first-user run); treat it as a pattern to test, not a measured rate.
- **What it cannot perceive**: sound, and anything else its tools don't reach, passes by default. Route those criteria to a person, and say so in the report.

## 7. Long runs
- Context fills and coherence drops. A **reset** (fresh agent plus a structured handoff file: state, decisions, next steps) gives a clean slate; **compaction** keeps continuity. Recent models handle long sessions with compaction alone; use resets if the agent starts wrapping up early.
- **Run it where a mistake is cheap**: an isolated environment with no production credentials (the rule of two in `agent-patterns`).
- **State lives in files, not in the context.** A feature list where each item has a pass flag that only the evaluator may flip; a progress note and a git commit after every unit; and each new session starts by running the app and a smoke test before touching anything. Compaction is lossy: keep the full log on disk so the agent can reread what was dropped.
- Spend effort where it pays: the generator can work at low or medium effort, the evaluator at high, since higher effort mostly buys edge-case testing and verification (see `claude-code-fundamentals`). This split is our own inference, not part of the reference experiment.
- When a new model lands, remove one harness component at a time and measure. Every component encodes an assumption about what the model can't do, and those assumptions go stale.

## 8. Agents that quit early or give in: stop rules and a measured target
Two failures look alike from outside: the agent stops at the first obstacle and calls the job done, or it drops a correct answer as soon as it is challenged. Write the rules into the run's instructions:
- **Change approach, don't stop** (from a vendor prompting guide, other model family, the principle carries): when something blocks the chosen route, try another route inside the task's scope and carry on, unless the instructions, a policy or a real dependency says stop. If only one part is blocked, finish the rest and report exactly what is missing and why. Ask before substituting a different result for the one requested.
- **Defend or investigate, don't cave**: when challenged, weigh the challenge on its merits. If the reasoning holds, say so and keep it; if unsure, check; if wrong, name the specific mistake and fix it.
- **A short progress note about every minute of work**, after a natural step (plan first, then findings and changes of direction), so a person can redirect early. Skip it when nothing changed.
- **For a long task, give a measured target and forbid the shortcuts** (reported practice, one source). Example shape: "median build time under one minute and the slowest of twenty under two". List what does not count: removing retries, widening timeouts, skipping tests, caching what the real run will not have. Stop only when the target holds on three consecutive runs, and end with a before-and-after report with the command that produced each number. The shortcut list matters most: an agent given only a number will find the cheapest way to reach it.
- **Stop the loop that keeps going after it passed** (one preprint, small open models on bug-fix benchmarks, not measured on frontier models). Agents often rerun and poke at a patch that already passes, and resubmit it unchanged. A harness rule, "the same patch has passed its own tests twice, so stop", saved about 23% of inference cost for about one point fewer tasks solved (not shown to be harmless), while asking the agent in its prompt to stop saved little. It hurt where the agent often improves a patch after its first pass, so replay it on your own recorded runs before turning it on. It only ends the generation loop: the outside check of section 11 still decides what is done.

## 9. Start a build in four passes, restart instead of repairing
A sequence reported by one practitioner for building a product with an agent; use it as a default to test, not as proven.
1. **Spec by interview**: give the idea and have the agent interview you until the unknowns (users, edge cases, what "done" looks like) are written down. Save it as the spec.
2. **Mockups as HTML**: have it draw the main screens as static HTML you can open and mark up. A mockup the agent can read as code beats a prose description (why: `claude-code-fundamentals`, section 11).
3. **Slices**: cut the work into small pieces, each with its own contract (section 3), built and checked one after another.
4. **Restart when it drifts**: if the result moves away from the spec and each fix makes the code harder to follow, discard the branch and rebuild from the same spec and mockups with a fresh agent. Rebuilding from a good spec is cheaper than repairing a muddled build, and the spec survives.

The same source calls swarms of sub-agents on one product an anti-pattern: a lead orchestrating many workers that all touch the same feature loses the intent between hand-offs. Parallel work belongs on independent deliverables with a committed contract (`parallel-agents`).

## 10. A repeated mistake becomes a check in the repository
When the same kind of defect comes back in several agent changes, do not add another sentence to the instructions; make the repository refuse it:
1. **Audit read-only first**: have an agent read the git history (fixes, reverts, review comments) and list recurring defect classes, changing nothing.
2. **One finding per class** with file and line of the latest occurrence, and the exact command that proves it (a grep, a test, a type check) so a person or another agent can reproduce it.
3. **Then encode**: a test, linter rule, schema constraint or CI check that fails on the pattern (where each kind belongs: `claude-code-fundamentals`, section 11). Run it against the codebase and fix or list what it finds.
4. Re-run the audit after a few weeks: a class that still recurs means its check is too narrow.

## 11. Gate the "done" claim in code, with three verdicts
A written rule such as "run the tests before you say done" is context, and agents skip it. Put the gate where the agent cannot talk past it (reported practice, two independent write-ups, small samples).
- **Three verdicts, not two.** Every check ends as *confirmed* (with the evidence), *refuted* (with the evidence) or *not established* (the check did not run, timed out, was truncated, or only ran unrelated tests). Most setups fold "unknown" into "passed"; don't. Only a pass the tool output actually shows is recorded, and a "no callers found" from a name-matching search supports "not established", never "unused".
- **A stop gate on the agent's end-of-turn event** (a Stop hook in Claude Code): if files changed, block the stop until the run log holds a fresh verification entry from the real command, not a line the agent can echo itself. Have the gate read the command's exit code or output file, and expect a few percent of false blocks: allow a documented override and log it.
- **A text check is a weak second layer.** Scanning the closing message for "all tests pass" or "looks good" with no evidence beside it catches sloppy claims but misses flat ones; use it to prompt a verification run, not as the verdict.
- **Cheap structural checks beat opinions**: new public symbols with no caller, files the plan named but the diff never touched, tests that pass but don't import the changed module. Report them as advisory first; make them blocking once the false-positive rate is known.
- **Grade from outside the agent.** The harness that scores the run (compiles, matches a reference on fresh inputs, reaches the target) must not be editable by the agent, and the agent's own report is never counted.
- **Keep checks the builder never sees, and recheck every revision.** In one preprint on bug-fix tasks, agents asked outright whether their patch was right did barely better than endorsing everything, and a filter that reran the commands from the agent's own verification record (or, failing that, related repository tests) was mostly wrong. Behaviour checks hidden from the agents withheld about a third of the false claims without losing a correct one, and many still got through; the authors wrote those checks afterwards, knowing the results. Revising after a rejection fixed as many patches as it broke in the sample studied, so a revised patch goes through the whole gate again. Small study (24 Python issues, 14 for the hidden checks): treat the sizes as indicative.
- A verification step can be packaged as a skill and chained at the end of the skills that produce work, so it runs without being remembered; add team-wide gates only once the chain stops changing.

## 12. Prune the harness when the model improves
Every rule, tool and ritual you wrote encodes a guess about what the model could not do. After a model upgrade many guesses are wrong, and stale scaffolding costs tokens and sometimes lowers accuracy. Audit on each new model, one change at a time, against a fixed test set (`llm-evals`):
- **Candidates to remove**: "double-check your work" rituals and a reviewer on every tool call; think-out-loud instructions, brainstorming tags and dedicated "think" tools when the model already reasons natively; fixed step-by-step workflows and long rulebooks (one vendor reported cutting most of its own coding prompt for newer models with no measured loss); single-purpose tools that cap what the agent can reach; forced hand-offs to fixed sub-agent roles; capital-letter emphasis ("MUST", "CRITICAL", "be extra careful"), which new models over-obey. For shallow results, raise the effort setting before adding words.
- **Keep**: a check of finished work against written completion criteria (section 3 and 11), hard limits as a backstop, tools that enforce a boundary, required approvals.
- **Add instead**: the goal, the reasons behind it and the finish line; real time and token limits (a budget set too tight backfires when reasoning is always on); a "report a problem" tool for unattended agents, so a blocked run says so instead of improvising.
- **Procedure**: freeze the test set, change one thing, compare cost per task and accuracy on several runs, keep what is not worse. The vendor's own example (planted anti-patterns removed) lowered cost per ticket and raised accuracy, but it is an illustration: measure on your task.
- Reported from one vendor playbook read through a secondary write-up, so treat the list as hypotheses to test; the built-in prompt audit command is in `claude-code-fundamentals`.

## Success criterion
No chunk is marked done by the agent that built it, and a "done" without a confirmed, shown verification is blocked by code rather than by a reminder. Each chunk (or the whole build, when one contract covers it) has a written contract signed off before code, an evaluator report from the running product that lists the checks it ran with every criterion at or above its bar, criteria the evaluator can't perceive handed to a person, the owner's original words carried in the contract, and the first-user journey run end to end by the evaluator (not inferred from passing checks).

## Out of scope
- Evaluator-optimizer loops inside your product's LLM features: see `agent-patterns`.
- Several agents building in parallel on one repo: see `parallel-agents`.
- Testing like naive real users on real devices: see `persona-testing`. Measuring an LLM feature of your product, and validating its judge: `llm-evals`.
- The design rules themselves: see `anti-slop-ui`, `design-md`, `ui-motion`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
