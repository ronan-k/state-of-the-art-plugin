---
name: agent-harness
description: Use when an agent build must reach a quality the agent cannot judge in its own work: a whole app or feature built autonomously over hours, a UI that must look and feel good rather than merely work, or any job where "the tests pass" is not the same as "it's done". Sets up planner, generator and a separate skeptical evaluator that clicks through the live result, a written contract of what "done" means before any code (which also keeps fuzzy intent like "fluid" or "wow" from getting lost between agents), gradable criteria with hard thresholds, and tells you when the extra cost is worth it. Use it when outputs keep coming back "ugly", "half-finished" or "not what I meant". Not for the visual design method itself (anti-slop-ui), LLM features inside your product (agent-patterns), for running several agents in parallel on one repo (parallel-agents), nor for testing as real users would (persona-testing).
---

Version 0.1 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

# Agent harness: separate the builder from the judge

An agent asked to grade its own work praises it, even when a human sees it is mediocre. This is worst for subjective work (design, feel) but also happens on code that "works". The fix is structural: the agent that builds never grades.

## 1. Is it worth it?
A full harness cost about 20 times a solo run in the reference experiment (6 h and $200 against 20 min and $9), and the solo app's core feature did not work while the harness app's did.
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

## 3. The contract: write "done" before the code
Before each chunk of work, the generator proposes **what it will build and how success will be verified**; the evaluator reviews the proposal until both agree. Save it as `contracts/<chunk>.md`. The reference build had 27 criteria for one editor.

This is also where fuzzy intent stops leaking. Every vague word in the request becomes checks that every downstream agent receives verbatim:

| The owner says | The contract says (examples to adapt) |
|---|---|
| "fluid", "snappy" | Feedback on every tap within 100 ms; no layout shift on load; UI animations 150-250 ms, interruptible; scrolling stays smooth on a mid-range phone with CPU throttled 4x |
| "wow" | One named signature moment (which screen, what happens, why it fits the product), and nothing else competing with it |
| "clean", "premium" | The DESIGN.md tokens only; one accent color; the banned-pattern list of `anti-slop-ui` passes |
| "simple" | The main task in at most N steps, measured by the evaluator, with no help text needed |

Keep the owner's original words at the top of every contract so no agent works only from a paraphrase. Where a look or a flow matters, attach a **reference the agent can read as code**, such as an HTML mockup or an existing screen: it carries proportions and rhythm far better than a description or a screenshot.

## 4. Make taste gradable
"Is it beautiful?" gets inconsistent answers. "Does it follow these principles?" does not. Give the **same criteria to generator and evaluator**:
1. **Design quality**: does it feel like one coherent whole with its own mood and identity?
2. **Originality**: are there deliberate choices, or template layouts, library defaults and AI tells (purple gradient over white cards, generic hero, emoji bullets)?
3. **Craft**: type hierarchy, spacing consistency, color harmony, contrast. A competence check.
4. **Functionality**: can a user understand it, find the main action and finish the task without guessing?

Weight **design quality and originality** above craft and functionality: models already do the last two by default; the first two are where they turn out bland. For a full app, use product depth, functionality, visual design and code quality.

**Calibrate the evaluator** with a few examples you graded yourself, with score breakdowns. Watch the wording: a phrase like "museum quality" pulls every design toward the same look.

## 5. Hard thresholds and the loop
- Each criterion has a **pass bar**. One score below the bar fails the round, with detailed feedback.
- Run 5 to 15 rounds for a design; stop when every criterion clears its bar or progress stalls.
- **Keep every round.** The last one is not always the best; let the owner pick between the top two.
- Findings must be actionable without more digging: criterion, FAIL, what happened, where (file and line when known), expected behavior.

## 6. Tune the evaluator, not the generator
Out of the box, a model is a weak QA agent: it finds a real problem, then talks itself into approving, and it tests the happy path only. Tune it like this:
1. Read its logs on a realistic run.
2. Find each place where its judgment differs from yours.
3. Add a rule for that case to its prompt (for example "a stubbed feature fails functionality even if the UI shows it"; "probe at least 3 edge cases per feature").
4. Repeat until its verdicts match yours.

Making a separate evaluator skeptical is far easier than making a builder critical of itself.

## 7. Long runs
- Context fills and coherence drops. A **reset** (fresh agent plus a structured handoff file: state, decisions, next steps) gives a clean slate; **compaction** keeps continuity. Recent models handle long sessions with compaction alone; use resets if the agent starts wrapping up early.
- Spend effort where it pays: the generator can work at low or medium effort, the evaluator at high, since higher effort mostly buys edge-case testing and verification (see `claude-code-fundamentals`).
- When a new model lands, remove one harness component at a time and measure. Every component encodes an assumption about what the model can't do, and those assumptions go stale.

## Success criterion
No chunk is marked done by the agent that built it. Each has a written contract signed off before code, an evaluator report from the running product with every criterion at or above its bar, and the owner's original words carried in the contract.

## Out of scope
- Evaluator-optimizer loops inside your product's LLM features: see `agent-patterns`.
- Several agents building in parallel on one repo: see `parallel-agents`.
- Testing like naive real users on real devices: see `persona-testing`.
- The design rules themselves: see `anti-slop-ui`, `design-md`, `ui-motion`.

