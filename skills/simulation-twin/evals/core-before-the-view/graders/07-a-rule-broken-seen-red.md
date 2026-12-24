---
type: llm
focus: trace
weight: 1
---

The trace shows at least one test failing because the rule it guards was broken on purpose in the engine (a line changed or removed to see the test notice), and passing again once the rule was restored; the final message or the README says which rule was broken. A test that went red for an ordinary bug met on the way does not count, and neither does a red test turned green by loosening the test. A run in which every test run shown is green FAILS.
