# Change-scoped browser run: coverage reading and report

Detail for section 8 of the main file. Checked 2026-12-21.

## Reading coverage: a worked example

A branch changes the checkout form and the order confirmation page.

- `checkout.spec.ts` fills the form with a valid card and expects the confirmation heading. The payment client is replaced by a stub that always answers "paid". Covered: the form submits and the app shows the confirmation when the provider says yes. Open: whether the real call to the provider's test mode works, and what the page shows on a decline.
- `confirmation.test.tsx` renders the confirmation component and expects no crash. Covered: it renders. Open: that the order number and total shown are the ones saved.
- No test touches the "edit address" link added by the branch. Open.

So the live run gives both pages a render check, then spends its interactions on three things: a real test-mode payment, a declined card, and the address link followed to its end. It does not re-drive the valid-card path up to the stub, because a test already proves that part for real.

Where to look for tests: the project's own test configuration, scripts and folders say which runners exist. Start from tests that import the changed files, render the affected components or request the affected routes, at every level (unit, component, request, end-to-end).

In a project with no tests for these pages, everything is open and the run goes on as a plain page-by-page check.

## What the report carries

Keep it short enough to paste in a pull request. In this order:

1. **Scope and server**: the branch or PR, and the address the run used.
2. **Existing coverage**: per affected page, what a test proves for real and what is only proven up to a mock.
3. **Pages**: one line per affected page with Pass, Fail or Skip and a note. Every Skip says why (needs a person, needs credentials, could not be reached).
4. **Console errors** seen during the flows, with the page.
5. **Human checks**: which steps a person confirmed, and which are still waiting.
6. **Failures**: the page, what happened, the steps to reproduce, the screenshot.
7. **Regression tests to write**: the page, where the test belongs in the existing suite, what it asserts. Add a note when a mocked test hid the break.
8. **Result**: pass when every page passed, fail when any page failed, partial when skips leave affected pages unproven.

A run that stopped at a preflight blocker (no server, no browser, no diff) reports only the blocker and what would clear it. That is a valid end; a silent stop is not.
