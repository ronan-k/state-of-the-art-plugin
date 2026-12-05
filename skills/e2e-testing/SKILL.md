---
name: e2e-testing
description: Use when writing, fixing or setting up end-to-end browser tests for a web app (Playwright), including what to test, resilient locators, web-first assertions, isolation, mocking third parties, debugging flaky tests and running them in CI. Not for running browser checks on a specific PR (use the ce-test-browser skill) nor for security testing (see web-app-security).
---

Version 0.1 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

# End-to-end testing with Playwright

## 1. What to test
- Test **what the user sees and does**, not implementation details (function names, data shapes, CSS classes).
- Cover the critical journeys first: sign-up, login, the core action of the app, payment, permissions.
- **Don't test what you don't control.** Stub third-party APIs with the network API (`page.route` + `route.fulfill`) instead of calling them.
- With a database, **control the test data** yourself, and run against a stable environment (local or staging).

## 2. Isolation
- Every test must run alone and in any order: its own storage, cookies and data.
- Put shared setup in `beforeEach`. A bit of duplication is fine if it keeps tests readable.
- Log in once: save the signed-in state in a setup project and reuse it across tests.

## 3. Locators
- Priority: **user-facing locators**, starting with `getByRole`, then label, text and test id.
- Avoid CSS, XPath and DOM-structure selectors: they break when the markup or styling changes.
- Narrow scope by chaining and filtering: for example, the list item that contains a given product, then its "Add to cart" button.
- Let `npx playwright codegen <url>` propose locators; it prefers role, text and test id.

## 4. Assertions
- Use **web-first assertions** that wait and retry: `await expect(locator).toBeVisible()`.
- Never `expect(await locator.isVisible()).toBe(true)`: it checks once, without waiting, and causes flaky tests.
- Use `expect.soft` for non-blocking checks, so one run reports every failure.

## 5. Debugging
- Locally: the VS Code extension or `npx playwright test --debug` (step through, see why an action waited). Target one test with `file:line`.
- UI Mode for watch mode and time travel through a test.
- On CI: the **trace viewer**, not videos or screenshots. Record traces **on the first retry** only (`trace: 'on-first-retry'`); never trace every test on every run.

## 6. Tooling and CI
- Run tests on every commit and pull request. Linux runners are cheapest.
- Install only the browsers you need on CI (`npx playwright install chromium --with-deps`). Cover Chromium, Firefox and WebKit through projects when it matters.
- Keep `@playwright/test` up to date to catch browser changes early.
- TypeScript plus ESLint rule `@typescript-eslint/no-floating-promises` catches missing `await`s; run `tsc --noEmit` in CI.
- Tests run in parallel across files by default; enable parallel mode inside a file for independent tests; **shard** large suites across machines (`--shard=1/3`).
- For visual regression, pin the OS and browser versions.

## 7. With a coding agent
This is the "give the agent a way to check its work" principle (see `claude-code-fundamentals`): ask the agent to write the test for a journey **before** or alongside the feature, run it, and iterate until it passes. A failing trace is the best bug report you can hand back to the agent.

## Success criterion
The critical journeys are covered, the suite passes three runs in a row with no retries needed, and CI runs it on every pull request with traces on first retry.

## Out of scope
- Running browser checks for one PR's changed pages: use the `ce-test-browser` skill.
- Security testing and the release security gate: see `web-app-security`.
- Evaluating the quality of LLM outputs: see `llm-evals`.

