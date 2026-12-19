---
name: test-first
description: "Use when implementing any feature, bug fix or behaviour change in code that can be tested, before writing the implementation: write a test that fails for the right reason, the smallest code that passes it, then refactor with the tests green; what a good test asserts, when mocks lie, and when test-first does not apply (throwaway spikes, generated code, config). Not for end-to-end browser suites (e2e-testing), measuring LLM output quality (llm-evals) nor the claim that work is done (verify-before-done)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Test first: watch it fail, then make it pass

A test written after the code tends to test what the code does, not what it should do, and it has never been seen failing, so nobody knows whether it can. Writing the test first fixes both: it states the behaviour before the implementation can bias it, and its red run proves it detects the absence of that behaviour. For a coding agent this matters more than for a person: the test is the only part of "done" the agent cannot talk its way around.

## 1. The cycle

1. **Red.** Write one test for one behaviour. Run it. It must fail, and for the expected reason (assertion on the missing behaviour, not an import error or a typo). A test that passes immediately tests nothing new: fix the test.
2. **Green.** Write the smallest code that passes. No extra options, no future-proofing.
3. **Refactor.** Clean names, remove duplication, simplify, with every test green after each step.
4. Commit. Next behaviour.

Wrote code before its test? Delete the code and start from red. Keeping it "as reference" means the test will be shaped around it.

## 2. What a good test looks like

- **Behaviour, not implementation.** Assert on outputs and observable effects through the public interface. A refactor that keeps behaviour should not break tests.
- **One reason to fail.** A name that reads as a sentence about the behaviour ("rejects an expired coupon").
- **Real values from the spec.** Exact numbers, boundaries, error messages.
- **The cases that bite:** empty, one, many, boundary, invalid, duplicate, concurrent, unicode, time zones, permission denied.
- **Deterministic.** Control time, randomness and the network; no sleeps.

## 3. Mocks

Mock what you do not own and cannot run cheaply (payment provider, clock, network), at the boundary. Do not mock the unit under test or your own collaborators by default: a test where the mock does the work proves the mock works. Never add test-only methods or branches to production code. If setting up a test needs many mocks, the design is too coupled; that is feedback, not a testing problem.

## 4. When it does not apply

Throwaway spikes (`prototype`), generated code, pure configuration, and visual taste. For a bug, the test-first step is the reproduction test in `debug`. Ask before skipping it on anything that will ship.

## Rationalisations to reject

"Too simple to test" · "I'll add tests after" · "I tested it manually" · "the test would just repeat the code" · "it's only a refactor" (then the tests must already exist).

## Success criterion

Every new behaviour has a test that was seen failing for the right reason, passes now, and would fail again if the behaviour were removed.

## Out of scope

- Browser end-to-end suites: `e2e-testing`. Measuring LLM outputs: `llm-evals`. Users' unscripted paths: `persona-testing`.
- Root-causing an existing failure: `debug`. Proving the whole feature works before claiming done: `verify-before-done`.
