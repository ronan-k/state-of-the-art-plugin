---
name: review-diff
description: "Use when a diff, branch or pull request must be reviewed before it lands (your own work before a PR, a teammate's or an agent's PR, or when a shipping step needs a review record): scope the review to the change, read it through risk lenses (correctness, regressions, tests, security, data, performance, standards), verify each finding before reporting, rank by severity with a concrete failure scenario, and optionally apply the fixes. Not for deciding who must review which change (review-policy), answering comments already left on a PR (address-review-feedback), challenging a document or plan (challenge-audit) nor a full security baseline of the app (web-app-security)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Review a diff: few findings, each one real

A review that lists forty style nits and misses the null dereference has failed twice: it wasted attention and gave false confidence. The aim is the short list of things that would actually break, each one proven, ranked, and fixable.

## 1. Scope

- Identify the change exactly: base and head, the files touched, the linked ticket or plan. Review the diff, plus the unchanged code it calls or that calls it; not the whole repository.
- Read the intent first (PR body, plan, ticket). A change can be correct code that does the wrong thing.
- Read the project's own standards (contributor guide, lint config, agent instruction files) and apply them; do not import your own taste.

## 2. Lenses, chosen by what the diff touches

| Lens | Look for |
|---|---|
| Correctness | logic errors, off-by-one, null and empty cases, wrong conditions, unhandled errors, race conditions, wrong units or time zones |
| Regressions | callers of changed functions, changed defaults, removed behaviour, migration and compatibility |
| Tests | does a test fail if the change is reverted? missing cases from the risky inputs; tests that assert on mocks |
| Security | input validation, authorisation on every new path, secrets, injection, unsafe deserialisation, logging of personal data |
| Data | schema and migration safety, backfills, irreversible operations, transactions |
| Performance | queries in loops, unbounded lists, missing indexes, work on the hot path |
| Standards | the project's written rules only; style the formatter would fix is not a finding |

For a large diff, give independent lenses to separate reviewers so one lens does not crowd out another, then merge and deduplicate.

## 3. Verify every finding before reporting it

For each candidate: read the surrounding code, trace the actual path, and write the concrete failure scenario (inputs or state → wrong output or crash). If you cannot write the scenario, it is a question, not a finding. Drop what the code already handles. A false positive costs the author time and costs the reviewer credibility.

## 4. Report

- Ranked: **blocking** (a bug this change introduces or worsens), **pre-existing** (real, but not caused here), **nit** (optional, at most a few).
- Each finding: file and line, one-sentence defect, the failure scenario, the suggested fix.
- Say what you did not review (generated files, a lens skipped) and what you could not verify.
- No findings is a valid result; do not invent some to look thorough.

## 5. Applying fixes

Only when asked. Apply one finding at a time, rerun the relevant tests after each, and report per finding: fixed, skipped (why), or no change needed.

## Success criterion

Every reported finding has a failure scenario the author can reproduce, and the author would not have found a more serious problem with five more minutes of reading.

## Out of scope

- Which changes need which human reviewers: `review-policy`. Comments already left on a PR: `address-review-feedback`.
- Documents, plans and specs: `challenge-audit`. The app's security baseline: `web-app-security`. Usability of a screen: `ux-challenge`.
