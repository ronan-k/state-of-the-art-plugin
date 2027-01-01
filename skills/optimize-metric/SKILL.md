---
name: optimize-metric
description: "Use when a working system must get measurably better on a named metric (latency, throughput, memory, bundle size, cost per request, token spend, build or test time, an eval score, conversion) and the win must be proven rather than assumed: define the metric and the workload, measure a baseline with its noise, attribute where the cost goes, try one change at a time, keep only changes that beat the noise, and guard the other metrics. Not for something broken (debug), quality of LLM outputs as a discipline (llm-evals), database schema changes (database-migrations) nor front-end feel measured as a user (persona-testing)."
---

Version 0.3 · Updated 2027-01-01 · Status: active · Next review: 2027-04-01

# Optimise a metric: measure, attribute, change one thing, keep winners

Most optimisation effort is wasted on the wrong part, or on wins smaller than the measurement noise. The loop below makes every change earn its place with numbers.

It fits when the same thing can be measured twice and the winning change is not known yet. If the change is already known, just make it (`execute-plan`). If no repeatable measurement can exist, or only one answer is plausible, there is nothing to loop over.

## 1. Define

- **The metric**, exactly: p95 latency of endpoint X, peak memory of job Y, cost per 1,000 requests, score on eval set Z.
- **The workload**: realistic inputs and volume, reproducible. Optimising a toy workload optimises the toy.
- **The target** and **guardrails**: the other metrics that must not get worse (correctness, other latencies, memory, cost, readability). When several targets must all hold, list them as required; one of them is only the ranking key, and reaching it alone does not end the work.
- **Sort every number into one of three roles.** Gates are cheap pass/fail checks that reject a broken result outright (build green, tests pass, output not empty, not everything in one bucket). The objective is what the loop improves. Diagnostics are logged to explain why the objective moved and never decide anything. Mixing the roles is how a proxy gets optimised.
- **If "better" needs judgment** (relevance, clustering quality, summaries), a plain number will be gamed: coverage rises while everything collapses into one cluster. Keep the gates, and score sampled real outputs against a rubric; building and validating that grader belongs to `llm-evals`.
- **What may change and what may not.** Name the files open to change. The measurement script, its data and the behaviour checks are off limits to whoever proposes changes, for the whole run. Changing the measurement mid-run means a new baseline and a new run.

## 2. Baseline and noise

Start from a clean tree, so the baseline describes a known state.

**Check the measurement before trusting it.** Feed it something trivially wrong (empty, constant or copied output) and confirm it does not score as well as the real thing. If known good and known bad examples exist, confirm it separates them in the right direction. A measurement that fails either check is fixed before anything else.

**Measure the unchanged system against itself.** Run the workload at least twice with nothing changed, and record the median and how far identical runs differ. That spread sets the smallest gain this setup can see. Say it in plain units before spending anything ("identical runs differ by 4%, so gains under that will read as inconclusive"). If two runs agree exactly, one run per version is enough afterwards; if they differ, or a grader is involved, use at least three runs per version and compare in pairs. Write down the environment (hardware, versions, flags, data size).

Real gains lost in the noise are a reason for more runs or a bigger sample, never for a lower threshold.

**When the metric is the cost of an agent or model calls**, read `references/model-cost.md` first: token counts are not the bill.

## 3. Attribute before changing

Find where the cost actually goes: a profiler, tracing, query plans, flame graphs, bundle analysis, token accounting per step. Rank the contributors. Work on the biggest one; a 50% gain on 2% of the time is 1%.

- **Prefer the cheapest step that would change what gets built.** A locating measurement (per-stage timing, a query count) usually costs less than implementing a guess. While one is available and would settle whether an idea is worth trying, take it first. If it would settle the question but cannot be obtained, stop and report the blocker instead of implementing blind.
- **Ask an agent for the ranked list before any code**: candidate changes with expected gain and what each one costs or risks, and no edits yet. Have it drop what someone is already changing or has changed but not released (open branches, recent commits), then pick the ones to do.
- **Write the forecast before the experiment**: expected effect with units, the evidence behind it, and the upper bound the measured share allows. "Unknown" is an honest forecast if it names the cheapest measurement that would resolve it. Never rebuild a forecast from the result afterwards.
- **Rank ideas** by expected gain, confidence, cost to try and risk to behaviour, not by a gut priority label. A short list of supported ideas beats a long list of guesses.
- **After a kept change the shares have moved.** Re-attribute before choosing the next idea when the old profile can no longer say which one is worth it.

A search over scored variants (prompts, configs, parameters) needs no profile: the evidence is the worst-scoring cases and why they failed.

## 4. The loop

1. One hypothesis: "caching X removes the repeated query, expected −30% p95".
2. One change.
3. Rerun the workload the same way; compare to the current best with the noise in mind.
4. Check correctness (tests) and guardrails. A failed gate ends the experiment before any costly scoring.
5. Decide one of three outcomes. **Keep** and commit with the numbers in the message when the gain clears the spread and no required target regressed. **Revert** completely when it is worse. **Inconclusive** when the difference sits inside the spread: revert the code, but record it as inconclusive, not as a failure, so the idea is not wrongly buried.
6. Write the result to a log on disk as soon as it is measured, before starting the next experiment.

Rules that protect the result:

- **A gain must come from doing the work the metric stands for.** Before keeping, read the diff against the stated goal and constraints. A gain larger than the forecast's upper bound deserves a slower read, not a celebration. If the win comes from something the measurement does not observe (skipped work, a broken constraint nobody checks), revert it even though every check passed, and note the gap so the measurement is fixed before the next run.
- **Whoever wrote a change does not grade it.** A separate context measures or judges; a self-measured win is a claim until someone else reproduces it.
- **Spend only the measurement the decision needs** when one run costs minutes: a quick smoke check, then one paired sample, drop anything already far worse, and run the full protocol only for a candidate about to be kept and for the final confirmation. The baseline never gets the shortcut.
- **Held-out data confirms, it never teaches.** With many variants, select on one set and confirm on a held-out set only when a candidate is about to be kept. Held-out results stay out of the next round of ideas, otherwise it quietly becomes a second selection set. Without a held-out set, say that the reported gain may be partly fitted.
- **Turn failures into themes.** Group the worst cases by what went wrong, and write at most one hypothesis per theme. A new rule per failing case is the pattern that overfits.
- **Two winners are not a sum.** When combining changes that each won alone, remeasure the combination with fresh samples. Good alone, neutral together is common.
- **Track per-case results** when the workload has cases, and list every case that passed at baseline and fails now. An average can rise while individual cases break.

For long or parallel runs (durable log, resuming, isolation, cost caps) see `references/long-runs.md`. When the thing being optimised is instruction text (a prompt, a skill, an agent file) see `references/instruction-text.md`.

## 5. Stop

At the target (every required one), or when the remaining contributors are small, or after several experiments in a row without a gain, or at the experiment, time or spend cap set at the start, or when the next gain costs more complexity than it is worth. A first run is deliberately small (a handful of experiments, one at a time): its job is to prove the measurement, not to win.

**Confirm the total as one pairing**: measure the original state and the final state under the full protocol, on the held-out set too if there is one. Do not add up the percentages of successive changes.

Report baseline and final for each required target with units; each kept change with its forecast next to its measured effect; the spread the gain had to clear and how many runs each side rests on; who or what confirmed it (a direct measurement, a grader checked against human labels, or an unchecked grader, said in those words); cases that regressed; rejected and inconclusive ideas; the guardrail results; and what still costs the most, marked stale if not re-measured. Label anything unconfirmed as unconfirmed. Give rubric scores in points, not percent.

## Success criterion

The metric moved by more than the measured spread on a realistic workload, confirmed original-to-final in one pairing; each kept change has its own measured effect next to its forecast; no guardrail or previously passing case regressed; and the measurement was shown to reject a trivial shortcut.

## Out of scope

- Something broken or wrong: `debug`. LLM quality evaluation as a discipline, including building and validating a grader: `llm-evals`.
- Schema and index changes on a live database: `database-migrations`. How the front end feels to a user: `persona-testing`.
- How to run several experiment agents in isolation: `parallel-agents`. Carrying a long run across sessions: `handoff`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
