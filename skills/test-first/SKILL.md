---
name: test-first
description: "Use when implementing any feature, bug fix or behaviour change in code that can be tested, before writing the implementation: write a test that fails for the right reason, the smallest code that passes it, then refactor with the tests green; what a good test asserts, when mocks lie, and when test-first does not apply (throwaway spikes, generated code, config). Not for end-to-end browser suites (e2e-testing), measuring LLM output quality (llm-evals) nor the claim that work is done (verify-before-done)."
---

Version 0.3 · Updated 2026-12-22 · Status: active · Next review: 2027-01-20

# Test first: watch it fail, then make it pass

A test written after the code tends to test what the code does, not what it should do, and it has never been seen failing, so nobody knows whether it can. Writing the test first fixes both: it states the behaviour before the implementation can bias it, and its red run proves it detects the absence of that behaviour. For a coding agent this matters more than for a person: the test is the only part of "done" the agent cannot talk its way around.

## 1. The cycle

1. **Red.** Write one test for one behaviour. Run it. It must fail, and for the expected reason (assertion on the missing behaviour, not an import error or a typo). An error is not a red: fix it and rerun until the assertion itself fails. A test that passes immediately tests nothing new: fix the test.
2. **Green.** Write the smallest code that passes. No extra options, no future-proofing. If it stays red, change the code, not the test, unless the test misread the requirement.
3. **Refactor.** Clean names, remove duplication, simplify, with every test green after each step. No new behaviour here: that needs its own red.
4. Commit. Next behaviour.

Green means the project's whole suite, not the file you just wrote, and a clean output: a new warning or stray error line is a finding. A task that names one test file bounds what you deliver, not what you run. Report by name any failure the full run shows, including ones you did not cause.

Wrote code before its test? Delete the code and start from red. Keeping it "as reference" means the test will be shaped around it. The same goes for exploration: explore freely, then throw the exploration away and rebuild from a failing test.

## 2. What a good test looks like

Before writing the body, name the production change that would make this test fail, and check that change is a bug rather than a decision. If you cannot name one, the test protects nothing: redesign it around an observable behaviour.

- **Behaviour, not implementation.** Assert on outputs and observable effects through the public interface. A refactor that keeps behaviour should not break tests.
- **One reason to fail.** A name that reads as a sentence about the behaviour ("rejects an expired coupon"). An "and" in the name means two tests.
- **Expected values worked out by hand.** Literals and hand-checked fixtures from the spec, ideally a table of input and wanted output. An expectation built with the code under test or its helpers is true whatever that code does.
- **No change detectors.** A test that only an intentional decision can break (a constant's value, private structure, exact wording nobody depends on) fires on every redesign and sleeps through bugs. Test the behaviour that depends on the decision: "the sixth attempt never happens", not "the limit equals 5".
- **Run it, do not read it.** Checking that a script or config contains a given line proves the file is the file. Run it on controlled input and assert output, side effects or exit code.
- **Your contract, not the framework's.** Test what your code promises at its edges (the query it emits, the payload it returns), not that the library does its documented job. Getters, constructors and plain forwarding earn a test only when they validate, default, derive or cause an effect.
- **The cases that bite:** empty, one, many, boundary, invalid, duplicate, concurrent, unicode, time zones, permission denied.
- **Deterministic.** Control time, randomness and the network; no sleeps.

Write only the tests the behaviour needs. A test added to satisfy process or a coverage number costs maintenance forever and catches nothing.

## 3. Mocks

Mock what you do not own and cannot run cheaply (payment provider, clock, network), at the boundary. Do not mock the unit under test or your own collaborators by default: a test where the mock does the work proves the mock works. If setting up a test needs many mocks, the design is too coupled; that is feedback, not a testing problem.

- **Know what you are replacing.** List the real method's side effects before mocking it. Replace only the slow or external layer beneath the ones your test relies on; a mock placed too high silently removes a write that the assertion needed. When unsure, run against the real thing once and watch what happens.
- **Never assert on the mock itself.** If the assertion would fail only because the mock was removed, it says nothing about your code. Unmock or delete the assertion.
- **Make doubles strict where it is the contract.** Assert arguments, call counts or order when they matter, and give each branch (success, error, malformed) its own fixture so the wrong branch cannot satisfy the test.
- **Fake data has the full real shape.** Include every documented field, not only those the test reads; partial fakes pass here and break at integration.
- **Mock setup larger than the test logic** is the signal to switch to an integration test with real components.
- **No test-only methods or branches in production code.** Cleanup that only tests call lives in test utilities.

## 4. Before calling the tests finished

Run a mutation check in your head: for each realistic wrong version of the code (wrong constant or argument, wrong branch taken, missing state change, empty or default return, missing guard for zero, empty, unauthorised or malformed input), at least one test must go red. A mutation nothing catches is unprotected behaviour or a tautological test. When one is in doubt, make the mutation for real, watch the red, and revert: one mutation at a time, from a committed state, restored from version control and never from a hand-made backup copy. The smells that usually accompany a failed check are in [references/test-smells.md](references/test-smells.md).

## 5. When stuck

- **Do not know how to test it:** write the call you wish existed and its assertion first; the test designs the interface.
- **Test is complicated or setup is huge:** the interface is too complicated. Simplify the design before adding helpers; hard to test means hard to use.
- **Legacy code with no tests:** cover the behaviour you are about to touch first, then change it.

## 6. When it does not apply

Throwaway spikes (`prototype`), generated code, pure configuration, prose for people, and visual taste. For a bug, the test-first step is the reproduction test in `debug`. Ask before skipping it on anything that will ship.

## Rationalisations to reject

"Too simple to test" · "I'll add tests after" · "I tested it manually" (no record, cannot be rerun) · "the test would just repeat the code" · "it's only a refactor" (then the tests must already exist) · "deleting hours of work is wasteful" (the hours are spent either way; the choice is code you can trust or not) · "this case is different" · "I'm being pragmatic" (debugging in production is the slow path).

## Success criterion

Every new behaviour has a test that was seen failing for the right reason, passes now with the whole suite green, and would fail again if the behaviour were removed or realistically mutated.

## Out of scope

- Browser end-to-end suites: `e2e-testing`. Measuring LLM outputs: `llm-evals`. Users' unscripted paths: `persona-testing`.
- Root-causing an existing failure: `debug`. Proving the whole feature works before claiming done: `verify-before-done`.
- Testing an instruction file for agents by the behaviour of the agent that reads it: `write-skill`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
