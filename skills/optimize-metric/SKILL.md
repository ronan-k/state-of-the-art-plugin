---
name: optimize-metric
description: "Use when a working system must get measurably better on a named metric (latency, throughput, memory, bundle size, cost per request, token spend, build or test time, an eval score, conversion) and the win must be proven rather than assumed: define the metric and the workload, measure a baseline with its noise, attribute where the cost goes, try one change at a time, keep only changes that beat the noise, and guard the other metrics. Not for something broken (debug), quality of LLM outputs as a discipline (llm-evals), database schema changes (database-migrations) nor front-end feel measured as a user (persona-testing)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Optimise a metric: measure, attribute, change one thing, keep winners

Most optimisation effort is wasted on the wrong part, or on wins smaller than the measurement noise. The loop below makes every change earn its place with numbers.

## 1. Define

- **The metric**, exactly: p95 latency of endpoint X, peak memory of job Y, cost per 1,000 requests, score on eval set Z.
- **The workload**: realistic inputs and volume, reproducible. Optimising a toy workload optimises the toy.
- **The target** and **guardrails**: the other metrics that must not get worse (correctness, other latencies, memory, cost, readability).

## 2. Baseline and noise

Run the workload several times on a stable environment. Record the median and the spread. A change smaller than the spread is not a result. Write down the environment (hardware, versions, flags, data size).

## 3. Attribute before changing

Find where the cost actually goes: a profiler, tracing, query plans, flame graphs, bundle analysis, token accounting per step. Rank the contributors. Work on the biggest one; a 50% gain on 2% of the time is 1%.

## 4. The loop

1. One hypothesis: "caching X removes the repeated query, expected −30% p95".
2. One change.
3. Rerun the workload the same way; compare to baseline with the noise in mind.
4. Check correctness (tests) and guardrails.
5. Keep and commit with the numbers in the message, or revert completely.

For many candidate variants (prompts, configs, parameters), score them all on the same workload and keep the winners; beware of overfitting the benchmark, so confirm the winner on a held-out workload.

## 5. Stop

At the target, or when the remaining contributors are small, or when the next gain costs more complexity than it is worth. Report baseline, final, each kept change with its measured effect, rejected changes, and the guardrail results.

## Success criterion

The metric moved by more than the noise on a realistic workload, each kept change has its own measured effect, and no guardrail regressed.

## Out of scope

- Something broken or wrong: `debug`. LLM quality evaluation as a discipline: `llm-evals`.
- Schema and index changes on a live database: `database-migrations`. How the front end feels to a user: `persona-testing`.
