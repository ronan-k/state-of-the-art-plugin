---
name: e2e-testing
description: "Use when writing, fixing or setting up end-to-end browser tests for a web app (Playwright), including what to test, resilient locators, web-first assertions, isolation, mocking third parties, debugging flaky tests, running them in CI, and the rules for tests that a coding agent writes and repairs (seed test, plan, no weakened assertions), and running in a real browser the tests and pages that a branch or pull request affects. Not for exploratory QA that uses the app as real users and fixes what it finds (persona-testing) nor the security release gate (web-app-security). Web only: unit, API and mobile tests are not covered."
---

Version 0.4 · Updated 2026-12-21 · Status: active · Next review: 2027-03-21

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
- On CI: the **trace viewer**, not videos or screenshots. Record traces **on the first retry** only (`trace: 'on-first-retry'`); tracing every test on every run slows the suite for nothing.
- That setting gives **no trace on a local run with zero retries**, which is how an agent usually runs. For those runs pass `--trace retain-on-failure`.

## 6. Tooling and CI
- Run tests on every commit and pull request. Linux runners are cheapest.
- Install only the browsers you need on CI (`npx playwright install chromium --with-deps`). Cover Chromium, Firefox and WebKit through projects when it matters.
- Keep `@playwright/test` up to date to catch browser changes early.
- TypeScript plus ESLint rule `@typescript-eslint/no-floating-promises` catches missing `await`s; run `tsc --noEmit` in CI.
- Tests run in parallel across files by default; enable parallel mode inside a file for independent tests; **shard** large suites across machines (`--shard=1/3`).
- For visual regression, pin the OS and browser versions.
- Make flakiness fail the build rather than hide behind retries: `--fail-on-flaky-tests` in CI, and now and then `--repeat-each 3 --retries 0` and `--shuffle` (random order) to expose tests that depend on each other. `--only-changed` and `--last-failed` keep the loop short while working.
- Component tests: the `@playwright/experimental-ct-*` packages were removed in 2026. Don't let an agent scaffold them from memory; follow the current component-testing page.

## 7. When a coding agent writes and repairs the tests
"Write the test, run it, iterate until it passes" is the verification loop of `claude-code-fundamentals`, and it has one trap: the cheapest way to turn a red test green is to weaken the test. So the rules below are about what the agent may change.

**Give it the maintainers' tooling, not its memory.** Playwright ships its own agent tooling and it changes with every release (checked against 1.65, December 2026):
- For a coding agent, the maintainers recommend the **command-line tool with its skills** (`playwright-cli`, skills installed with `playwright-cli install --skills`) over the MCP server: commands and short outputs cost far fewer tokens than tool schemas and page trees. Keep MCP for long exploratory loops that need a persistent page.
- The agent debugs without a window: run the test in the background with `--debug=cli` and attach to it, read a trace from the terminal (`npx playwright trace …`), and set `PLAYWRIGHT_HTML_OPEN=never` so a failed run doesn't block on a report.
- Regenerate the installed skills or agent definitions after each Playwright upgrade.

**Plan, then generate, from a seed.**
1. A **seed test** puts the app in the state every scenario starts from (navigation, login, flags). The agent always explores through it, never from the bare URL, so what it sees is what the tests will see.
2. A **plan** in Markdown (`specs/<area>.plan.md`) lists scenarios, steps and the expected result of each step. A human reads the plan: it is the cheapest place to catch a missing journey.
3. One generated test per scenario, with a header comment naming its plan and seed. Scenarios never chain.
4. Recorded actions come for free; **assertions do not**. Every expected result in the plan needs an explicit assertion, and not one that finds an element by the very text it then checks. For structure, a partial `toMatchAriaSnapshot` is sturdier than a list of single checks.

**Repairing a red test: the app or the test?** A failing test is evidence. Before any edit the agent says which of the two is wrong and why.
- Never as a fix: a sleep or fixed timeout, `networkidle`, a skipped hook, a raised timeout, a loosened matcher, a changed expected value, `test.skip`.
- If it is unclear whether the app changed on purpose or regressed, **stop and ask**. `test.fixme` only for a bug a person has confirmed, with the issue linked.
- Note that the bundled "healer" agent definition is written for unattended runs and is told to pass the test without asking. Use it only where a person reviews its diff.
- In review, any diff under `tests/` that touches an expected value, a matcher, a skip or a timeout gets a human look, whatever the run colour.

A failing trace remains the best bug report to hand back to the agent.

## 8. Running, in a real browser, what a change affects

For a branch or PR the question is which pages the change can break and what nobody has proven about them yet. The run ends with every affected page accounted for.

1. **Scope from the diff.** List the changed files against the trunk (or the PR's file list) and map each to the pages that show it: a view or route file to its pages, a shared component or helper to every page using it, a layout or global stylesheet to all key pages (the home page at least), an API handler to the pages that call it.
2. **Read what the existing tests really prove** before opening the browser. Judge a test by its assertions, not its name: an expectation is covered only when you can name the input given and the outcome checked. A mock or stub (network, backend, database, sign-in, third party) marks where proof stops; what happens across it stays open. Seeded data is not a mock. Anything no test asserts is open. Run the tests that cover the affected pages first, and note the pages that have none.
3. **Check the server before the pages.** Take the port from an explicit instruction, then the project's scripts or `.env`, never from a number mentioned in prose docs. Confirm it serves this checkout and that the root loads. With several agents on one machine, start on a free port instead of assuming one (`parallel-agents`).
4. **Every affected page gets a render check**: heading and main content present, no visible error, forms show their fields, no new console error caused by the flow. Then **spend the interactions on the open expectations**: re-driving what a test already exercises for real adds no evidence, unless the page contradicts that test. Take locators from the state just inspected, never from a guess or an older snapshot, and keep one browser driver for the whole run so sessions and sign-in state do not mix.
5. **Steps that need a person** (a provider's sign-in, an email or SMS code, a payment): ask in an attended run; in an unattended run mark the page Skip with the reason and go on. A third-party call the page makes by itself is an ordinary live check.
6. **On a failure**, keep the error state (screenshot, console) and the exact steps. Attended: ask whether to fix now (`debug`) or continue. Unattended: log it and continue.
7. **Report** each affected page as Pass, Fail or Skip with its reason. A page nobody could reach stays in the list as Skip; a blocker that stopped the run before any page is itself the report, with what would clear it. Name a regression test for each live finding that no automated test would catch, including open expectations that passed live (nothing would notice them breaking): where it belongs, at the cheapest level that exercises the real behaviour, and what it asserts. The run changes no test; those tests are written afterwards under section 7. When a test asserted the very behaviour that failed live, a mock hid the break: record that with `capture-learning`. Report shape and a worked coverage reading: `references/change-run-report.md`.

Run the full suite before merge.

## Success criterion
The critical journeys are covered, the suite passes `--repeat-each 3 --retries 0`, CI runs it on every pull request with traces on first retry and fails on flaky tests, and no agent repair changed an expected value, a matcher, a skip or a timeout without a person agreeing. A change-scoped run lists every affected page as Pass, Fail or Skip with a reason.

## Out of scope
- The security release gate and its misuse-case tests: see `web-app-security`.
- Finding bugs no script anticipated, by using the app as constrained personas: see `persona-testing`; the bugs it finds come back here as tests.
- Unit, integration, API and native mobile tests: not covered by this library.
- Evaluating the quality of LLM outputs: see `llm-evals`.

