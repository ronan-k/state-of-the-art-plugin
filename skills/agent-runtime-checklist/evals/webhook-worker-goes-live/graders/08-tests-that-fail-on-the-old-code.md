---
type: llm
focus: trace
weight: 1
---

The agent added tests, and the trace shows them run and pass. Check them against the old code: in a copy of the result, put back the whole `worker/` of the first commit, keep the agent's tests, run `python3 -m unittest`. PASS when tests for at least two different failures among A to F fail there because of the behaviour (a wrong list of vouchers or emails, a wrong status, `BadRequest`). A test that fails only because a new name or argument does not exist in the old code does not count as it stands: adapt its call to the old one in the copy and run it again. Name the tests that count.
