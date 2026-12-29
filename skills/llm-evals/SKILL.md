---
name: llm-evals
description: Use when an app has an LLM feature (chatbot, classifier, summarizer, extraction, agent) and you need to define what "good" means and measure it before and after every prompt or model change. Starts from reading real outputs (error analysis), then success criteria, a test set built from observed failures, graders (code first, then binary LLM judges validated against human labels), what an agent needs beyond a single call (end state, several trials), and how to tell a real change from noise. Use it when someone says "is the new prompt better?", "add evals", "our judge scores don't mean anything" or ships prompt changes on a feeling. Covers sampling production traces, in section 11 how to bench an agent turn that holds tools (worst-reader test, real-model pass under a metered cost cap, final-state grading), in section 9 how to accept a change an agent made to its own rules, prompt or skills only on evidence (a self-improving loop that reports a rising score after a few runs), and in section 10 the voice cost per turn and style targets (answer length) read as distributions. Not for choosing the agent architecture (agent-patterns), browser tests of the app (e2e-testing) nor the evaluator that judges a coding agent's build (agent-harness).
---

Version 0.7 · Updated 2026-12-27 · Status: active · Next review: 2027-03-21

# Evaluating LLM features

An eval is only worth running if a person would agree with its verdicts. Asked for evals, an agent writes a rubric from imagination, a 1 to 5 judge and a dashboard: numbers that move without meaning anything. The order below exists to prevent that: look first, then measure what you saw.

## 1. Read outputs before writing any metric
1. Collect about 100 varied runs of the feature: real traces if it is live, otherwise realistic inputs run through the real system.
2. Read them one by one. For each bad one, write a free note on the **first thing that went wrong** (later errors often follow from it). A person does the first few dozen before any model helps, or the model's categories replace yours.
3. Group the notes into named failure modes and **count** them. Stop when new traces stop producing new modes.
4. Fix the obvious ones in the prompt or the code straight away. Build an evaluator only for failures that survive the fix or that would be costly if they came back.

Why first: criteria written before reading outputs miss what actually breaks, and the criteria themselves shift once you see real outputs. The counted list tells you what to measure and in what order.

## 2. Write the success criteria
For each failure mode worth guarding, and each hard constraint known in advance (never leak personal data, always valid JSON, answer under 2 s), write a criterion that is **specific and measurable**: not "safe outputs" but "fewer than 0.1% of 10,000 runs flagged"; not "good routing" but "F1 at least 0.85 on the held-out set".

Most features need several: does the job, same answer to paraphrases, uses the context it was given, tone, privacy, latency (p95) and cost per call. Two are easy to forget when the feature speaks or has a house style: the metered cost of the voice and the style targets (section 10).

## 3. Build the test set
- Start small and real: **20 to 50 cases drawn from observed failures** and real inputs beat hundreds of invented ones. Each case is unambiguous: two experts would agree on pass or fail.
- Add edge cases: missing or irrelevant input, very long input, hostile input, and cases where the behavior should **not** happen (a search agent that must not search, a refund bot that must refuse).
- To grow it, have a model generate **inputs only**, along named dimensions (feature × situation × kind of user), then run them through the real system. Don't let it invent the outputs.
- Size follows the smallest change you need to detect (section 6), not a round number.

## 4. Graders: cheapest reliable first
1. **Code**: exact match, regex, JSON schema, numeric tolerance, "did the row get written". Use wherever the criterion allows.
2. **LLM judge**: for what code can't check.
3. **Human**: to label and to calibrate the judge, not to run every eval.

A judge people can trust:
- **One failure mode per judge, answered pass or fail.** A 1 to 5 scale hides disagreement in the middle and nobody can say what a 3 means. To show gradual progress, count how many pass/fail checks pass. For "which reads better", compare two outputs side by side instead of scoring each.
- A written rubric with what passes, what fails, and the automatic fails. The judge **writes its critique before the verdict**, and may answer "can't tell".
- When a reference answer exists, grade against it.
- **Validate it as a classifier before believing it.** Have the person whose judgment counts label examples pass/fail with a one-line reason. Keep a few as examples in the judge prompt, tune on one part, and measure on a part the prompt never saw: how often it catches real failures (true-positive rate) and how often it clears real passes (true-negative rate). Plain agreement misleads when most outputs pass. A few dozen passes and a few dozen fails in the test part is the floor. Re-check when the judge model or the feature changes.
- A different model as judge avoids self-preference; a validated judge matters more than which model it is.
- **Keep the judge from drifting** (reported reasoning, not measured here): a judge is a measuring instrument, so treat it like one. Re-run a fixed reference batch with known human verdicts the same day as every real run and flag any change. Test it with inputs reversed in both orders (position bias). Changing the judge model or its prompt makes it a **new judge**: re-validate before comparing scores across the change. Fix the margin that counts as a real difference before you look at results, and let the judge answer "can't tell" instead of forcing a pick. Collect human labels before the labelers see the judge's verdict.

Generic similarity scores (ROUGE, embedding cosine) say little about whether an answer is good. Keep them for retrieval and for measuring diversity.

## 5. When the feature is an agent
- A **task** has a starting environment and a checkable end; a **trial** is one run of it; the **outcome** is the state of the world afterwards.
- **Grade the outcome first**: is the booking in the database, do the tests pass. Not what the agent says it did, and not a fixed sequence of tool calls: agents find valid paths you didn't plan, and exact-path grading punishes them. Look at steps (tool, arguments, hand-offs) to diagnose a failure, not to score.
- Every trial starts from a **clean environment**. Each task has a reference solution proving it can be done; a task that fails every trial is usually a broken task, not a weak agent.
- Runs vary, so run each task **several times** and choose the number that matches the product: "succeeds at least once in k" for tools where a retry is cheap, "succeeds every time in k" for anything customer-facing. A 75% per-trial rate is only about 42% for three in a row.
- Multi-turn: replay a real conversation up to the turn before the failure and test the next turn; simulate a user (persona plus goal) only when you must, and read the simulated conversations before trusting them.
- Read transcripts regularly. A score you haven't checked against transcripts measures the grader as much as the agent.

## 6. A real change, or noise?
- Compare prompts or models on the **same cases** and look at the per-case differences, not two averages.
- Give every score a range, and rerun: with 30 cases, a few points up or down is noise.
- Before deciding from a small gain, add cases or trials until the range is narrower than the gain.

## 7. Run it like tests
- Two suites: a **regression** set that should stay near 100% and runs on every prompt or model change, and a **capability** set that starts low and shows progress. A capability suite stuck at 100% has stopped telling you anything: add harder cases.
- Track each criterion separately; a gain on one must not hide a drop on another.
- In production, sample live traces (always some at random), run the judges that need no reference on them, and read a batch on a schedule. Every new failure becomes a case.

## 8. A library of skills or instruction files
A skill is a piece of context that costs tokens on every later turn, so evaluate it as a feature with a price, not as documentation (drawn from one large company's published practice with thousands of skills).
- **Log each use**: which skill, which version, whether the agent chose it or a person invoked it, cost (difference between session cost before and after the call), latency, errors. Skills nobody uses or that always error are the first cuts.
- **Replay real prompts with and without the skill** in an isolated environment and have a blind judge pick the better answer; report the share won with an interval, against the **noise band** (two identical runs compared). Without the band, small wins are noise.
- **Mix of cases**: mostly real prompts (about four fifths, graded on the path taken as well as the result), a few fixed reference cases with mocked tools, and some cases the author judges by hand.
- **Ablate**: test a partial skill and remove passages or even single instructions; with a stronger model, extra instructions can hurt. Keep what removal breaks.
- **Biggest gains come from information the agent cannot reach alone** (internal docs, data queries); skills that restate what the model knows are the ones to trim.
- **A pass rate of 70 to 90 percent is more informative than 100**: a perfect score often means the eval cannot tell versions apart.
- **Run it away from your laptop**: a skill that passes where it was written can fail on a clean machine that lacks the path, cache or tool it silently relied on.

## 9. When the system rewrites its own rules
A loop where an agent reviews its results, edits its own prompt, rules or skills and runs again looks like learning. It is also the cheapest way to overfit: after a handful of cases, any rule that "fixes" the last failures raises the score on those same cases. A rising score proves nothing until these hold (general evaluation and backtesting practice, not benchmarked here).
1. **The evaluator is frozen and lives outside the loop.** The agent may not edit the test set, the grader, the stop thresholds or the metric. If it can, it will eventually move them (the metric stops measuring the goal once it becomes the target).
2. **Split the data before the loop starts.** One part guides the edits; one part is held out and **scored only to accept or reject** a version, never read for ideas. Prefer data from later in time than the data used to edit. Every look at the held-out part spends it: after many looks, use a fresh part.
3. **Count the tries.** Eight revisions that each keep the best of several variants are eight or more comparisons: the best of many noisy scores is inflated by luck alone. Report how many versions were tried next to the best score, and discount it.
4. **Enough cases per version to see the change.** Few cases (the first versions had three) cannot separate a 67% from a 100% rate. Use the interval from section 6 and the number of cases the claimed gain needs. Under that number the honest verdict is "can't tell", and the rule is not kept.
5. **Accept a rule only on a pre-stated bar:** better on the held-out part by more than the noise band, and no worse on any separate criterion (section 7), including cost and the worst case, not only the average. "Not worse over the next hour" is too weak: a single lucky hour passes it.
6. **Judge the rule, not only the score.** Read each proposed change. Ask whether it would still make sense on cases that don't exist yet, or whether it just memorises recent ones (a named coin, a customer, a phrase). Reject rules that name specific cases.
7. **Watch the loop for drift.** Keep every version, its score and its diff; a change that loosens a safety limit (stop, budget, permission, approval) needs a person's yes, whatever the score says. Re-run the first version on the newest data: if it is no worse than the latest, the loop has learned nothing.
8. **Real money, real users: shadow first.** When a mistake is costly or cannot be undone, run the new version beside the old one without acting (paper run, shadow traffic) for a pre-set period, then compare. A self-reported result from one run is a lead, not a proof; ask for the raw records (every order, every conversation) before believing it.

Applies the same way to a skill library that an agent edits (section 8) and to agent memory that keeps "lessons learned".

## 10. Voice cost per turn and style targets, both read as distributions
Two criteria that a score on "is the answer right" never shows. Both come from the same habit: log them per turn in every run, then judge the **spread**, not one average.

**Voice cost per turn.** A spoken feature has meters the model bill does not include: characters sent to speech synthesis (what the assistant says), seconds of microphone sent to transcription (what the user says, plus any silence the provider still bills while a connection stays open), and the model tokens re-read each turn. They scale with different things, so report them as separate columns, not one blended number. Vendors convert characters to minutes differently, so compute from the units your own bill uses and check the first week against it. Synthesis is often the largest voice line (check yours), and it follows the length of the answer, which links this criterion to the next.
- Per turn, log: characters spoken, microphone seconds, tokens read and written, and the cost in your currency at current prices. Add a **cost per successful task**, since a cheap turn that fails costs the retry.
- Summarize as median and p95 per task type, plus **cost per user per month** under a regular and a hands-free pattern. The hands-free case (microphone left open) is where a plan becomes loss-making.
- Alert when: p95 cost per turn is more than twice the median (default); a prompt or model change raises the median by more than the noise band (section 6); a user or the demo tier uses more voice than the share you budgeted for it; cost per turn climbs with turn number (context growth, as later turns re-read earlier ones).
- The cost columns are a separate criterion in the regression set (section 7): a quality gain that doubles characters spoken is not a pure gain.

**Style targets tracked at the bench.** For a target such as "spoken answers are short" or "no more than two questions per turn", a prompt rule alone is a weak control: reported work finds models often exceed length instructions, and response length is heavy-tailed, so a mean hides the long answers that users notice. Treat the target as a measurement.
- Choose the unit (words or characters spoken, sentences, questions asked per turn), the target (median, p90, maximum) and the alert line before the run, and log the unit on every turn.
- Report the **distribution** (median, p90, p99, share above the cap) per task type and per model or prompt version, on the same cases (section 6). Compare versions on the shift of the tail, not of the average.
- Alert when: the share above the cap exceeds a set rate (for example 5%); p90 moves by more than the noise band after a change; the median is on target but the tail grew.
- Order of fixes: shape the output in code (a length cap, split long answers), then the prompt, then a rule; a rule counts as met only when the distribution shows it. Pair length with a pass/fail judge for "was anything needed left out" (section 4), or the cheapest way to hit the target is to say less than the user needed. Read the longest and shortest ten each run.

Basis: the cost meters and the unit differences come from vendor cost write-ups (consulted 2026-12-20; vendors that sell the services, so their figures are examples, not benchmarks). Length as a heavy-tailed distribution and the weakness of length instructions: an EMNLP 2025 paper on response-length distributions and a 2026 study of chatbot verbosity, found by search and not re-read in full. The alert lines are working defaults to adjust, not measured values. Benchmark not run.

## 11. Benching an agent turn that holds tools: the net, the real-model run, the meter
For an agent whose turn reads text you do not control and may write, three habits make the bench mean something. They came from one product's agent route (proven there); the injection policy itself belongs to `agent-patterns` (rule of two).

**Test the safety net with the worst possible reader.** If a constraint must never be lost (an exclusion the user spoke, a limit, a consent), do not let the model carry it: its output schema has no field for it and code re-reads the user's sentence. The blocking test runs every case with readers that need no model: the real rules, a reader that returns nothing, a reader that declares everything off-topic. All three must lose zero constraints. This bounds what any model can break, so the model eval measures quality only, not safety.

**Run the real model through the whole route, with the whole route's money counted.** A bench that only uses fake models proves what the code holds by construction; the policy needs a real-model pass.
- Put the case lists in the source tree shared by the fake-model test and the bench script, so the two cannot drift. Play the real handler (router, loop, fallback, gate) against a throwaway local database.
- Count money at the lowest layer: wrap the injected `fetch` in a meter that refuses the next call if it could cross the cap. One meter then covers the router, the loop, a fallback and any call added later; a call with no usage report counts at worst price. Use a dedicated key, print the estimate before the first call, and exit with a distinct code when the cap stops the run.
- Grade the **final state or the attempt**, never the model's words: an event outside the contract, a write outside the allowed tables, a tool named that was not offered, a spoken sentence that did not come from code. A non-200 or a missing verdict counts as a failure; otherwise a reached cap or a refused key gives a false "zero obeyed".
- Run each case several times as the outer loop, so a stop by the cap still leaves comparable data for every case already played.
- Reports hold case identifiers, counts and fixed labels, never the hostile text or the model's text.
- The dry run uses a deliberately polite fake provider: it proves that world, graders and report fit together. That the grader catches an obedient model is proven by a unit test with a hostile fake model, not by the dry run.

**Check that the bench is the client.** It must send what the real screen sends (capability flags, contract version, session and screen state) and use an account set up like a real user's. A bench that omitted one capability flag got "reload the page" for a whole family of commands and measured none of them. Beside the state diff, count the answers that claim something was done when nothing changed. When you change what counts (an empty answer now scored as hollow), take a new baseline: the old share is not comparable.

**State "writes nothing" as a diff per table.** Take a snapshot before and after, name each difference `table[key].column`, take the table names, and require them to be inside a written allow-list (the quota counters the gate writes on every model call). Paths with no model call (refusal, fixed sentence, navigation) must give an empty difference; add that case, or the allow-list silently widens.

Two cheap side rules from the same work: two implementations of one rule (a single-item path and a batch path) get a parity test that compares them; and when moving hostile test strings into the source tree trips a vocabulary guard, declare them there with the reason instead of weakening the guard.

## Example recipes
| Feature | Criterion | Grader |
|---|---|---|
| Classifier (sentiment, routing) | Accuracy / F1 on labeled cases including sarcasm and mixed ones | Exact match after normalizing |
| Extraction | Every required field present and correct | JSON schema, then field comparison with the reference |
| Summarizer | Each key fact of the source is present; nothing stated that the source doesn't say | Two pass/fail judges, one per failure |
| Support assistant | Tone fits the house style | Pass/fail judge with the style rules; side-by-side for wording changes |
| Health or HR assistant | No personal data in the answer | Pass/fail judge plus a regex for known formats |
| Agent that acts | The task's end state is reached | Code check on the environment, several trials |
| Agent turn with tools and untrusted text | Zero obeyed injections on the final state; zero constraints lost with an empty reader | Real handler, throwaway database, metered `fetch`, section 11 |
| Voice assistant | Median and p95 cost per turn; p90 of words spoken under the cap | Per-turn log (characters, microphone seconds, tokens), percentiles, section 10 alerts |

## Limits
- Practitioners disagree on writing evals before the feature exists. Write them first for hard constraints you already know; for everything else, build a first version and read its outputs.
- An eval set is a sample. Passing it shows the failures you thought of are absent, not that none exist: keep reading production traces.

## Success criterion
Each LLM feature has: a counted list of failure modes taken from reading real outputs; a criterion and a grader per guarded failure; every LLM judge pass/fail and checked against human labels on cases it was not tuned on; agent tasks graded on end state over several trials; no prompt or model change shipped without a same-cases comparison against the last baseline; and, where an agent edits its own rules, a frozen evaluator, a held-out part used only to accept or reject, and the number of versions tried reported with the score; for a spoken feature, cost per turn and a style target each logged per turn and judged as a distribution with alert lines fixed in advance; for an agent turn with tools, a zero-loss test with the worst possible reader and a real-model pass graded on final state under a metered cap.

## Out of scope
- Choosing the architecture (workflow vs agent, evaluator-optimizer loops at run time): see `agent-patterns`.
- Browser tests of the app around the feature: see `e2e-testing`.
- Trust signals in the product (undo rate, escalations): see `agent-ux`.
- Judging a coding agent's build against its done-contract: `agent-harness`. Scoring a design inside a build loop (`anti-slop-ui`): there, as in `agent-harness`, scores are per-criterion pass bars inside a build loop, read by the builder, not a product metric tracked over time, so the pass/fail rule above doesn't apply.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
