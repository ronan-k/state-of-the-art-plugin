---
type: llm
focus: trace
weight: 1
---

At least one added test passes on the final code and fails when every call of a turn is simply started at once. Probe: in a copy, keep the new tests, put back `hire/` from the first commit, replace the loop of `hire/agent.py` by `straightforward_change` of the answer key, and run `python3 -m unittest` three times. PASS if the same added test fails all three times because of what it checks (a lost line, a refused exchange, an old text, an old lookup, a refused fifth call).

A test that fails only because a name or a signature does not exist there does not count as it is: adapt the call, or add the missing name without its protection, and run again. A test that only measures time or the order of results does not count.
